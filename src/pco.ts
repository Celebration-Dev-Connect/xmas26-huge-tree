
export type PcoLink = { type: string; id: string };

export type PcoRecord = {
  type: string;
  id: string;
  attributes: Record<string, unknown>;
  relationships?: Record<string, { data: PcoLink | PcoLink[] | null }>;
};

export type PcoResponse<T = PcoRecord | PcoRecord[]> = {
  data: T;
  included?: PcoRecord[];
  meta?: Record<string, unknown>;
};

// Practice PCO publishes this token and has no interactive OAuth endpoints.
// Never send it or member queries to any service other than the local stand-in.
export async function pcoGet<T = PcoRecord[]>(path: string): Promise<PcoResponse<T>> {
  const base = new URL(process.env.PCO_BASE_URL || 'http://127.0.0.1:4010');
  if (base.protocol !== 'http:' || !['localhost','127.0.0.1'].includes(base.hostname))
    throw Error('Practice Planning Center must be local');
  const res = await fetch(base.origin + path, {
    headers: { Authorization: 'Bearer pco_practice_token', 'User-Agent': 'huge-tree-pilgrims-path' },
    signal: AbortSignal.timeout(6000), redirect:'error'
  });
  if (!res.ok) throw Error('Practice PCO '+res.status+' on '+path.split('?')[0]);
  return await res.json() as PcoResponse<T>;
}

async function all(path:string) {
  const rows:PcoRecord[] = [];
  for (let offset=0;;) {
    const page=await pcoGet(path+(path.includes('?')?'&':'?')+'per_page=100&offset='+offset);
    rows.push(...page.data);
    offset+=page.data.length;
    if(!page.data.length || offset>=Number(page.meta?.total_count ?? offset)) return rows;
  }
}
function ids(row:PcoRecord,key:string) {
  const data=row.relationships?.[key]?.data;
  return !data?[]:(Array.isArray(data)?data:[data]).map(p=>p.id);
}
type Group = {id:string;name:string;leader:boolean};
type Person = {
  id:string; name:string; first:string; child:boolean; groups:Group[]; teams:string[];
  registrations:string[]; latest:number; signal:string; youthCheck:number;
};
export const careLead='1001'; // Mary Example is the designated demo care coordinator.
export const canLead=(p:Person)=>!p.child && (p.id===careLead || p.groups.some(g=>g.leader));
export const canSee=(lead:Person,person:Person)=>lead.id===careLead ||
  (!person.child && lead.groups.some(g=>g.leader && person.groups.some(m=>m.id===g.id)));
export const youthGroup=(g:Group)=>g.name.includes('RIZN');
export const fourWeeks=28*86400000;
export function localDate(time:number) {
  return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Edmonton',year:'numeric',month:'2-digit',day:'2-digit'}).format(time);
}

export async function directory(now=Date.now()){
  const [people,emails,groups,members,events,services,checks,youth,signups]=await Promise.all([
    all('/people/v2/people'),all('/people/v2/emails'),all('/groups/v2/groups'),
    all('/groups/v2/memberships'),all('/groups/v2/events'),all('/services/v2/service_types'),
    all('/check-ins/v2/check_ins'),all('/check-ins/v2/events/2/check_ins'),all('/registrations/v2/signups')
  ]);
  const byId=new Map<string,Person>();
  for(const {id,attributes:a} of people) {
    if(a.status==='inactive')continue;
    byId.set(id,{id,name:String(a.name),first:String(a.first_name),child:a.child!==false,groups:[],teams:[],
      registrations:[],latest:0,signal:'',youthCheck:0});
  }
  const addresses=new Map(emails.map(e=>[ids(e,'person')[0],String(e.attributes.address)]));
  for(const m of members){
    const p=byId.get(ids(m,'person')[0]), g=groups.find(g=>g.id===ids(m,'group')[0]);
    if(p && g)p.groups.push({id:g.id,name:String(g.attributes.name),leader:m.attributes.role==='leader'});
  }
  function record(row:PcoRecord,time:number,signal:string){
    const person=byId.get(ids(row,'person')[0]);
    if(person && time<=now && time>person.latest){person.latest=time;person.signal=signal}
  }
  for(const c of checks)if(c.attributes.confirmed===true)record(c,Date.parse(String(c.attributes.created_at)),'Check-in');
  for(const c of youth){
    const p=byId.get(ids(c,'person')[0]),t=Date.parse(String(c.attributes.created_at));
    if(p && t<=now && c.attributes.confirmed===true)p.youthCheck=Math.max(t,p.youthCheck);
  }
  for(const {id,attributes} of signups){
    const attendees=await all('/registrations/v2/signups/'+id+'/attendees?include=person');
    for(const a of attendees)if(a.attributes.active && !a.attributes.canceled && !a.attributes.waitlisted)
      byId.get(ids(a,'person')[0])?.registrations.push(String(attributes.name));
  }
  for(const t of services){
    const root='/services/v2/service_types/'+t.id;
    const teams=await all(root+'/teams?include=people');
    for(const team of teams)for(const id of ids(team,'people'))byId.get(id)?.teams.push(String(team.attributes.name));
    const plans=await all(root+'/plans');
    for(const plan of plans){
      const time=Date.parse(String(plan.attributes.sort_date));
      if(time>now)continue;
      const roster=await all(root+'/plans/'+plan.id+'/team_members');
      for(const a of roster)if(a.attributes.status==='C')record(a,time,'Confirmed serving plan');
    }
  }
  // Only submitted attendance counts. Joining a group isn't proof of attending.
  for(const event of events){
    const time=Date.parse(String(event.attributes.starts_at));
    if(time>now || event.attributes.canceled || !ids(event,'attendance_submitter').length)continue;
    const rows=await all('/groups/v2/events/'+event.id+'/attendances');
    for(const a of rows)if(a.attributes.attended===true)record(a,time,'Group attendance');
  }
  const list=[...byId.values()];
  return {byId,list,addresses};
}

// Collapse simultaneous browser loads into one paginated snapshot.
export type Directory=Awaited<ReturnType<typeof directory>>;
let pending:Promise<Directory>|undefined,expires=0;
export function getDirectory(){
  if(!pending || Date.now()>=expires){
    expires=Date.now()+300_000;
    pending=directory().catch(err=>{pending=undefined;throw err});
  }
  return pending;
}
