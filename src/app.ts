import express from 'express';
import { village } from './village.ts';
import { createScribe } from './scribe.ts';
import { createHash, randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { and, eq, gt, isNull, lte, or } from 'drizzle-orm';
import { care, journal, sessions } from './schema.ts';
import type { Db } from './db.ts';
import { getDirectory, canLead, canSee, careLead, fourWeeks, youthGroup, localDate, type Directory } from './pco.ts';

const qrScript=createRequire(import.meta.url).resolve('qrcode-generator');
const digest=(token:string)=>createHash('sha256').update(token).digest('hex');
const validWelcome=(choice:unknown):choice is number=>typeof choice==='number' && Number.isInteger(choice) && choice>=0 && choice<3;
type Person = Directory['list'][number];
const profile = (p:Person)=>({id:p.id,name:p.name,first:p.first,leader:canLead(p),pastor:p.id===careLead});
const validStep=(i:unknown):i is number=>typeof i==='number' && Number.isInteger(i) && i>=0 && i<6;
const groupFor=(p:Person)=>p.groups.find(g=>!youthGroup(g));
const month=()=>localDate(Date.now()).slice(0,7);
function week(){
  const date=new Date(localDate(Date.now())+'T00:00:00Z');
  date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);
  return date.toISOString().slice(0,10);
}
function lantern(p:Person){
  return 'lantern:'+week()+':'+(groupFor(p)?.id??'welcome');
}

async function state(db:Db,p:Person) {
  const currentLantern=lantern(p);
  const [entries,requests,lights]=await Promise.all([
    db.select().from(journal).where(eq(journal.person,p.id)),
    db.select().from(care).where(eq(care.person,p.id)),
    db.select({person:journal.person}).from(journal).where(eq(journal.item,currentLantern))
  ]);
  const contribution=entries.find(r=>r.item===currentLantern);
  const choice=Number(contribution?.value);
  const marks=(kind:string)=>entries.filter(r=>r.item.startsWith(kind+':')).map(r=>Number(r.item.split(':')[1]));
  const responses=Object.fromEntries(requests.filter(r=>r.ref.startsWith('help:')).map(r=>[r.ref.split(':')[2],r.status]));
  return {
    me:{...profile(p),groups:p.groups,teams:p.teams,registrations:p.registrations},
    responses,requests:Object.keys(responses).map(Number),
    earned:marks('badge'),solved:marks('verse'),
    team:entries.find(r=>r.item==='badge:8')?.value||p.teams[0]||'Hospitality',
    quest:{name:groupFor(p)?.name??'Celebration welcome team',count:lights.length,joined:!!contribution,
      period:currentLantern,choice:validWelcome(choice)?choice:null}
  };
}

async function dashboard(db:Db,d:Directory,leader:Person){
  const stored=await db.select().from(care);
  const assigned=new Map(stored.map(r=>[r.ref,r]));
  const now=Date.now(), period=month();
  const people=d.list.filter(p=>canSee(leader,p));
  const row=(person:Person,ref:string,reason:string,step?:number)=>{
    const task=assigned.get(ref);
    const owner=task?.owner;
    return {ref,reason,step,name:person.name,first:person.first,id:person.id,
      status:task?.status||'Open',due:task?.due,owner:owner?d.byId.get(owner)?.name:null,mine:owner===leader.id,
      groups:person.groups.map(g=>g.name),teams:person.teams};
  };
  const requests=stored.filter(t=>t.ref.startsWith('help:') && people.some(p=>p.id===t.person))
    .map(t=>row(d.byId.get(t.person)!,t.ref,'Asked for help',Number(t.ref.split(':')[2])));
  const review=people.filter(p=>!p.child && (p.groups.length||p.teams.length||p.latest) && p.latest<now-fourWeeks)
    .map(p=>row(p,'review:'+p.id+':'+period,p.latest?p.signal+' · '+localDate(p.latest):'No recorded activity in practice data'));
  const youth=people.filter(p=>p.groups.some(youthGroup) && (!p.youthCheck||localDate(p.youthCheck).slice(0,7)!==period))
    .map(p=>row(p,'youth:'+p.id+':'+period,p.youthCheck?'Last RIZN check-in · '+localDate(p.youthCheck):'No RIZN check-in on record'));
  for(const queue of [requests,review,youth])queue.sort((a,b)=>(a.due||'z').localeCompare(b.due||'z'));
  return {requests,review,youth,period};
}

export function createApp(db:Db, load:()=>Promise<Directory>=getDirectory, scribe=createScribe()) {
  const app=express();
  app.disable('x-powered-by');
  app.use((_req,res,next)=>{
    res.set('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    res.set('Referrer-Policy','no-referrer');
    res.set('X-Content-Type-Options','nosniff');
    next();
  });
  app.use(express.static(fileURLToPath(new URL('./public/',import.meta.url))));
  app.get(['/village','/light'],(_req,res)=>res.sendFile(fileURLToPath(new URL('./public/village.html',import.meta.url))));
  app.get('/qr.js',(_req,res)=>res.sendFile(qrScript));
  app.use('/api',express.json({limit:'4kb'}),async(req,res)=>{
    res.set('Cache-Control','no-store');
    const err=(code:number,error:string)=>res.status(code).json({error});
    const invalid=()=>err(400,'Choose a valid practice action.');
    const get=req.method==='GET';
    if(!get && (req.method!=='POST'||!req.is('application/json')||req.get('X-Pathway')!=='practice')){invalid();return}
    if(req.path==='/village'){
      await village(db,req,res,week());
      return;
    }
    const token=req.headers.cookie?.match(/(?:^|;\s*)pilgrim=([a-f0-9-]+)/)?.[1]??'';
    const body=req.body||{};
    if(!get && req.path==='/logout'){
      if(token)await db.delete(sessions).where(eq(sessions.digest,digest(token)));
      res.clearCookie('pilgrim',{path:'/'});res.json({ok:true});return;
    }
    const directory=await load();
    if(get && req.path==='/people'){
      const q=String(req.query.q??'').trim().toLowerCase().slice(0,100);
      const list=directory.list.filter(p=>!p.child && (p.name.toLowerCase().includes(q)||p.id===q||
        directory.addresses.get(p.id)?.toLowerCase()===q));
      list.sort((a,b)=>Number(b.id===careLead)-Number(a.id===careLead)||a.name.localeCompare(b.name));
      res.json(list.slice(0,16).map(profile));return;
    }
    if(!get && req.path==='/signin'){
      const p=directory.byId.get(body.id);
      if(!p||p.child){invalid();return}
      const key=randomUUID(),life=8*3600_000;
      await db.transaction(async tx=>{
        await tx.delete(sessions).where(or(lte(sessions.expires,new Date()),eq(sessions.digest,digest(token))));
        await tx.insert(sessions).values({digest:digest(key),person:p.id,expires:new Date(Date.now()+life)});
      });
      res.cookie('pilgrim',key,{httpOnly:true,sameSite:'lax',path:'/',secure:process.env.NODE_ENV==='production',maxAge:life});
      res.json(await state(db,p));return;
    }
    const [session]=token?await db.select().from(sessions)
      .where(and(eq(sessions.digest,digest(token)),gt(sessions.expires,new Date()))):[];
    const p=session?directory.byId.get(session.person):null;
    if(!p || p.child){
      if(get && req.path==='/me'){res.json(null);return}
      err(401,'Choose a practice profile to continue.');return;
    }
    if(get && req.path==='/me'){res.json(await state(db,p));return}
    if(!get && req.path==='/scribe'){
      if(!Number.isInteger(body.topic)||Object.keys(body).length!==1){invalid();return}
      const rows=await db.select({item:journal.item}).from(journal).where(eq(journal.person,p.id));
      const earned=rows.filter(r=>r.item.startsWith('badge:')).map(r=>Number(r.item.slice(6)));
      const result=await scribe(body.topic,earned);
      if(!result){invalid();return}
      res.json(result);return;
    }
    if(req.path==='/care'){
      if(!canLead(p)){err(403,'Choose a practice leader profile.');return}
      const panel=await dashboard(db,directory,p);
      if(get){res.json(panel);return}
      const task=[...panel.requests,...panel.review,...panel.youth].find(t=>t.ref===body.ref);
      if(!task || !['Open','Assigned','Follow up','Resolved'].includes(body.status)){invalid();return}
      const values={status:body.status,due:body.status==='Follow up'?localDate(Date.now()+7*86400000):null,owner:body.status==='Open'?null:p.id};
      const available=or(isNull(care.owner),eq(care.owner,p.id));
      const updated=task.ref.startsWith('help:')?
        await db.update(care).set(values).where(and(eq(care.ref,task.ref),available)).returning():
        await db.insert(care).values({ref:task.ref,person:task.id,...values}).onConflictDoUpdate({
          target:care.ref,set:values,setWhere:available
        }).returning();
      if(!updated.length){err(409,'This follow-up has changed. Refresh the list.');return}
      res.json(await dashboard(db,directory,p));return;
    }
    if(get||req.path!=='/action'){err(404,'Unknown action');return}
    const {kind,index,on}=body;
    if(typeof on!=='boolean'){invalid();return}
    if(kind==='help' && validStep(index)){
      const ref='help:'+p.id+':'+index;
      if(on)await db.insert(care).values({ref,person:p.id,status:'Open'}).onConflictDoNothing();
      else await db.delete(care).where(eq(care.ref,ref));
    }else{
      let item:string,value='yes';
      if(kind==='badge' && Number.isInteger(index) && index>=0 && index<10){
        item='badge:'+index;
        if(index===8 && on){
          if(![...p.teams,'Hospitality','Guest Experience','Celebration Kids','Production','Another team'].includes(body.team)){invalid();return}
          value=body.team;
        }
      }else if(kind==='lantern'){
        item=lantern(p);
        // Older clients sent only the contribution. Keep those lights counted.
        if(on && body.choice!==undefined){
          if(!validWelcome(body.choice)){invalid();return}
          value=String(body.choice);
        }
      }else if(kind==='verse' && Number.isInteger(index) && index>=0 && index<3 && on && body.answer===[1,0,2][index]){
        item='verse:'+index;
      }else{invalid();return}
      if(on)await db.insert(journal).values({person:p.id,item,value}).onConflictDoNothing();
      else await db.delete(journal).where(and(eq(journal.person,p.id),eq(journal.item,item)));
    }
    res.json(await state(db,p));
  });
  app.use((_req,res)=>{
    res.status(404).sendFile(fileURLToPath(new URL('./public/inn.html',import.meta.url)));
  });
  app.use((error:unknown,_req:express.Request,res:express.Response,_next:express.NextFunction)=>{
    console.error(error instanceof Error && error.message.startsWith('Practice PCO')?error.message:'Request failed');
    res.status(503).json({error:'Could not reach the practice service. Please try again.'});
  });
  return app;
}
