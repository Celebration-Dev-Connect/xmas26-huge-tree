
(()=>{
const root=document.getElementById('pilgrim'), shell=root.firstElementChild;
const paths={
 village:'M2 20h20M4 20V9l6-5 6 5v11M9 20v-6h3v6M16 11h4v9M1 10l9-8 9 8',
 snow:'M12 1v22M2.47 6.5l19.06 11M2.47 17.5l19.06-11M9 3l3 3 3-3M9 21l3-3 3 3M3 10l4-1-1-4M18 19l-1-4 4-1M6 19l1-4-4-1M21 10l-4-1 1-4',
 quill:'M3 21 17 7M5 19Q3 6 21 3L19 10 15 12 18 12Q15 18 5 19Z',
 trail:'M5 19c0-4 14-3 14-7S5 12 5 8c0-2 3-3 5-3 M12 5l2-3 2 3-2 3Z M3 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 medals:'M8 14 6 22l6-3 6 3-2-8M5 9a7 7 0 1 0 14 0A7 7 0 1 0 5 9M9 9l2 2 4-4',
 group:'M2 20v-2c0-3 2-5 6-5s6 2 6 5v2 M5 7a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0M16 4c4 0 4 6 0 6 M17 13q5 1 5 6',
 door:'M3 21h18M6 21V4l11-2v19M17 6h3v15M13 13h.2',
 chat:'M4 15C-1 7 7 2 12 2s10 3 10 9-6 9-12 8l-6 3 1-6Z M9 8a3 3 0 1 1 5 2l-2 2v.5 M12 15.5h.1',
 sprout:'M12 22v-7C2 16 3 7 3 7s9 0 9 8c0-11 9-12 9-12s2 10-9 12',
 peak:'M1 20 10 4l9 16H1 M13 9l3-3 7 14h-4 M6 12l3 1 2-2 3 2',
 flag:'M5 22V3c6-4 8 4 15 0v11c-7 4-9-4-15 0',
 check:'M5 12l5 5L20 6', next:'m9 5 7 7-7 7',arrow:'M3 12h18m-8-8 8 8-8 8',
 moon:'M21 13a9 9 0 1 1-10-10 7.5 7.5 0 0 0 10 10ZM17 3v5m-2.5-2.5h5',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 muted:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 heart:'M12 21 3 12C-2 5 7-1 12 6c5-7 14-1 9 6Z', inbox:'M2 5h20v14H2zM2 5l10 8L22 5', calendar:'M3 5h18v16H3zM8 3v4m8-4v4M3 10h18M8 15l3 3 5-5'
};
const icon=(name,n=17)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const logo='<img class="insignia" alt="Celebration Church" src="/art/church.svg">';
const steps=[
 ['Next Steps','door','First steps','Drop by the Next Steps room after a service. Tell the team what brought you to Celebration.'],
 ['Alpha','chat','Big questions','Explore faith over a meal and an honest conversation. What’s one question you’d bring to Alpha?'],
 ['Freedom 1.0','sprout','New growth','Explore your identity in Christ with a small group. Ask a leader when the next Freedom group starts.'],
 ['Freedom 2.0','peak','Deeper roots','Talk with your Freedom leader about what you’d like to keep practising and what comes next.'],
 ['Co-lead','group','Side by side','Ask your Connect Group leader if you can help plan a gathering or lead part of a discussion.'],
 ['Lead a group','flag','Trail guide','Meet with the Connect Groups team to explore leading a group and what preparation you’ll need.'],
 ['Following Jesus','heart','New beginning','Remember the day you chose to follow Jesus. This moment stays in your private collection.'],
 ['Water baptism','heart','Made new','Remember your baptism and the people who were there with you.'],
 ['Serve team','heart','Helping hands','Which team did you serve with?'],
 ['Invite a friend','inbox','Open door','Remember a time you invited someone to church or Alpha, or shared a Christmas in Edmonton card.']
];
const nameOf=i=>i===4?'Co-lead a Connect Group':i===5?'Lead a Connect Group':steps[i][0];
function patch(i){
 return `<span class="roundel milestone place-${i-5}" aria-hidden="true"></span>`
}
const landmarks=[
 ['Jordan River','Joshua 3:14–17','The priests stepped into the Jordan before the people crossed. What first step could you take at Celebration?','Visit the Next Steps room after a service and introduce yourself.'],
 ['Caesarea Philippi','Matthew 16:13–16','Near Caesarea Philippi, Jesus asked his disciples who they believed he was.','Bring a question about Jesus to an Alpha dinner. What would you like to ask?'],
 ['Jericho','Joshua 6:15–20','In Joshua’s account, the walls of Jericho fell after the people walked around the city.','At Freedom 1.0, consider a barrier you’d like to work through with support.'],
 ['Bethany','John 11:38–44','In Bethany, Jesus called Lazarus out of the tomb and asked others to help remove his grave clothes.','At Freedom 2.0, name one way a trusted person could help you move forward.'],
 ['Antioch','Acts 11:25–26','Barnabas brought Saul to Antioch, where they spent a year teaching together.','Ask your Connect Group leader about planning and leading one discussion together.'],
 ['Jerusalem','Acts 2:42–47','The early church in Jerusalem gathered in homes to share meals, learn and pray.','Talk with the Connect Groups team about preparing to lead a group of your own.']
];
const roman=['I','II','III','IV','V','VI'];
// Positions follow course order. Keep these indices in sync with stored seals.
const wide=[[613,94],[382,126],[147,155],[162,313],[381,344],[613,367]];
const tall=[[273,56],[110,124],[246,208],[92,277],[245,351],[110,424]];
const routes=[
 ['M613 94 C530 48 520 158 382 126','M382 126 C274 143 306 84 147 155','M147 155 C22 142 20 339 162 313','M162 313 C218 285 254 370 312 339 Q344 325 381 344','M381 344 C478 360 486 310 551 350 Q583 370 613 367'],
 ['M273 56 C176 24 218 125 110 124','M110 124 C290 98 155 216 246 208','M246 208 C131 192 194 292 92 277','M92 277 C209 266 127 353 245 351','M245 351 C141 341 213 447 110 424']
];
function cartography(mobile){
 const points=mobile?tall:wide,w=mobile?360:768,h=mobile?540:512;
 const plates=points.slice(1).map(([x,y])=>[x,y-(mobile?32:47)]);
 const roads=routes[+mobile].map((d,i)=>`<path d="${d}" stroke="var(--trail-edge,#fce1a0)" opacity=".65" stroke-width="5"/><path d="${d}" stroke="${earned(i)?'var(--trail-done,#921525)':'var(--trail,#744422)'}" stroke-width="${earned(i)?3.3:2.5}" stroke-dasharray="${earned(i+1)&&earned(i)?'none':'5 7'}"/>`).join('');
 return `<div class="${mobile?'short':'wide'}">
 <svg class="charted" viewBox="0 0 ${w} ${h}" aria-hidden="true" preserveAspectRatio="none" fill="none" stroke-linecap="round">${roads}</svg>
 ${plates.map(([x,y],i)=>`<span aria-hidden="true" class="engraving${i===4?' holy-city':''}" style="left:${x/w*100}%;top:${y/h*100}%;background-position:${i%2*100}% ${i===4?-21:i>1?100:0}%"></span>`).join('')}
 ${points.map(([x,y],i)=>button('pick-'+i,`<span class="seal">${earned(i)?'✓':roman[i]}</span><span class="ribbon">${landmarks[i][0]}<em>${steps[i][0]}</em></span>`,'ancient-stop '+(s.focus===i?'current ':'')+(earned(i)?'sealed ':'')+(award===i?'imprint':''),`style="left:${x/w*100}%;top:${y/h*100}%" aria-label="${landmarks[i][0]}, ${nameOf(i)}${earned(i)?', completed':''}" ${pressed(s.focus===i)}`)).join('')}</div>`
}
function routeControls(i){
 const last=landmarks.length-1;
 const markers=landmarks.map((_,j)=>`<span class="${i===j?'here':''} ${earned(j)?'collected':''}">${earned(j)?'✓':''}</span>`).join('');
 return `<div class="route-nav" role="group" aria-label="Browse landmarks">
   ${button('route-prev',icon('next',16)+'Previous','route-step',i===0?'disabled':'aria-label="Previous stop, '+landmarks[i-1][0]+'"')}
   <div class="route-position"><span class="tiny">Stop ${i+1} of ${landmarks.length}</span>
     <div class="route-markers" aria-hidden="true">${markers}</div>
   </div>
   ${button('route-next','Next'+icon('next',16),'route-step',i===last?'disabled':'aria-label="Next stop, '+landmarks[i+1][0]+'"')}
 </div>`;
}
function map(){
 const i=s.focus,[place,verse,story,act]=landmarks[i],done=earned(i),n=next();
 const label=done?'Seal collected':i===n?'Suggested next step':'Explore this step';
 const scripture='https://www.biblegateway.com/passage/?search='+encodeURIComponent(verse.replace('–','-'))+'&version=KJV';
 return `<div class="atlas" role="group" aria-label="Symbolic journey from the Jordan River to Jerusalem">${cartography(false)}${cartography(true)}</div>
 ${routeControls(i)}
 <div class="journey"><div class="tiny warm">${label}</div>
 <div class="topic">${place} <i>${nameOf(i)}</i></div>
 <div class="reading">${story} <a href="${scripture}" target="_blank" rel="noopener noreferrer">${verse}</a></div>
 <div class="desc">${done?'Your '+place+' seal is in your collection.':act}</div>
 <div class="actions">${done?((n>=0?button('pick-'+n,'Explore '+steps[n][0]+icon('arrow'),'action'):button('page-1','See all badges','action'))+button('mark-'+i,'Undo completion')):button('mark-'+i,icon('check')+'Mark complete','action')+(!s.requests.includes(i)?button('ask-'+i,'Ask my leader'):'')}</div>
 ${s.requests.includes(i)?help(i):done?'':'<div class="note">Asking for help shares your name and this step with your leader.</div>'}
 ${i===1?invitation():''}</div>`
}
function siteBadge(i){
 if(i>=6)return patch(i);
 return `<span class="roundel place-${i}" aria-hidden="true"><span>${roman[i]}</span></span>`
}
function atlasAlbum(){
 const count=wide.filter((_,i)=>earned(i)).length;
 return `<div class="screen"><div class="tiny warm">${safe(me.first)}’s collection</div><div class="title">My badges</div>
 <div class="pair desc">${icon('lock',14)}My journey · ${count} of 6 places sealed</div>
 <div class="album relics">${steps.map((a,i)=>button('badge-'+i,`<span class="badge ${earned(i)?'':'empty'}">${siteBadge(i)}${earned(i)?tick:''}</span><span>${i<6?landmarks[i][0]:a[2]}${i<6?'<em>'+a[0]+'</em>':''}</span>`,'stamp',`aria-label="${i<6?landmarks[i][0]:a[2]}, ${nameOf(i)}${earned(i)?', collected':''}" ${pressed(s.album===i)}`)).join('')}</div></div>
 ${s.album<6?`<div class="panel"><div class="tiny warm">${earned(s.album)?'Seal collected':'Explore the story'}</div><div class="topic">${landmarks[s.album][0]}</div><div class="desc">${landmarks[s.album][2]}</div><div class="actions">${button('pick-'+s.album,'View '+landmarks[s.album][0]+' on map','action')}</div></div>`:detail(s.album,true)}`
}

const options=['Invite a friend to Alpha','Save a seat for someone new','Share a Christmas in Edmonton card'];
const teams=['Hospitality','Guest Experience','Celebration Kids','Production','Another team'];
const earned=i=>s.earned.includes(i), next=()=>steps.slice(0,6).findIndex((_,i)=>!earned(i));
const button=(key,txt,css='alt',extra='')=>`<button type="button" class="${css}" data-act="${key}" ${extra}>${txt}</button>`;
const pressed=b=>'aria-pressed="'+!!b+'"';
const tick=`<span class="tick">${icon('check',14)}</span>`;
const help=i=>s.requests.includes(i)?`<div class="note">Help requested for ${nameOf(i)} · ${safe(s.responses[i]||'Waiting for a leader')}. ${button('ask-'+i,'Withdraw request','')}</div>`:'';
function detail(i,album=false){
 const got=earned(i),won=award===i,n=next();
 const what=won?'Patch collected':got?'In your collection':album?'Patch to discover':n===i?'Suggested next step':'Explore this step';
 const title=won?steps[i][2]:album?steps[i][2]:nameOf(i);
 const text=won?'You marked '+nameOf(i)+' complete. Your patch is in Badges.':got&&i===8?'You served with '+s.team+'.':(album?nameOf(i)+' · ':'')+steps[i][3];
 return `<div class="detail"><div class="badge ${won?'award':''}">${patch(i)}</div><div class="copy"><div class="heading"><div class="tiny warm">${what}</div><div class="topic">${title}</div></div>
 <div class="desc">${text}</div>
 ${i===8&&!got?'<label>Serve team<select data-team>'+[...new Set([...me.teams,...teams])].map(t=>'<option '+(t===s.team?'selected':'')+'>'+safe(t)+'</option>').join('')+'</select></label>':''}
 <div class="actions">${got?((!album&&n!==-1)?button('pick-'+n,'Explore '+steps[n][0]+icon('arrow'),'action'):!album?button('page-1','See my badges','action'):'')+button('mark-'+i,'Undo completion'):button('mark-'+i,icon('check')+(album?'Add to my badges':'Mark complete'),'action')+(i<6&&!s.requests.includes(i)?button('ask-'+i,'Ask my leader'): '')}</div>
 ${!got&&i<6&&!s.requests.includes(i)?'<div class="note">Asking for help shares your name and this step with your leader.</div>':''}${help(i)}</div></div>`
}
function invitation(){
 const subject='Join me for Alpha at Celebration Church';
 const draft='Hi! Would you like to come to Alpha at Celebration Church with me? We can share a meal and talk about the big questions of life and faith. You can bring any question, or just listen. Would you like me to save you a seat?\r\n\r\nhttps://www.celebrationedmonton.com/';
 return `<details class="invite">
  <summary>Invite a friend to Alpha</summary>
  <label>Invitation preview<textarea readonly>${safe(draft)}</textarea></label>
  <div class="actions"><a class="action" href="mailto:?subject=${encodeURIComponent(subject)}&amp;body=${encodeURIComponent(draft)}">Open email draft ${icon('arrow')}</a>
  ${button('invitecopy','Copy invitation')}</div>
  <p class="note">Add a recipient and edit the message in your email app. Come back to light your lantern after inviting someone.</p>
 </details>`;
}
function quest(){
 const count=questData.count;
 return `<div class="screen"><div class="split"><div><div class="tiny warm">${safe(questData.name)}</div><div class="title">Make room at the table</div><div class="desc">This week, let’s offer eight small acts of welcome together. Light one lantern per person. Only totals are shared. <a class="text-link" href="/village">See the Living Village</a></div><div class="topic">${count>=8?'Goal reached · '+count+' welcomes':count+' of 8 lanterns lit'}</div></div>
 <div class="quest art" role="img" aria-label="${Math.min(8,count)} of 8 lanterns glowing over Bethlehem">
  <svg viewBox="0 0 800 450" aria-hidden="true"><path d="M0 32Q400 154 800 32" stroke="#643916" stroke-width="4" fill="none"/></svg>
  ${Array.from({length:8},(_,i)=>{
    const x=(73+i*93)/800,y=32+244*x*(1-x);
    return `<span class="${i<count?'lit':'unlit'}" style="left:${x*100-9}%;top:${(y-11)/4.5}%"></span>`;
  }).join('')}
 </div></div></div>
 <div class="panel">${invitation()}${s.joined?`<div class="topic">${count>=8?"Every lantern is lit!":"Your lantern is glowing."}</div>${options[s.quest]?'<p>Your act of welcome · '+options[s.quest]+'</p>':''}<div class="desc">${count>=8?"Your group reached its goal.":"Your group is one step closer."} At your next gathering, share what it felt like to welcome someone.</div><div class="actions">${button('join','Undo my contribution')}</div>`:`<div class="tiny">How did you welcome someone?</div>${options.map((o,i)=>`<label class="opt"><input type="radio" name="welcome" value="${i}" ${s.quest===i?'checked':''}>${o}</label>`).join('')}<div class="actions">${button('join','Light my lantern','action',s.quest<0?'disabled style="opacity:.5"':'')}</div><div class="note">Your group sees the total only.</div>`}</div>`
}
function chime(){
 try{ctx=ctx||new AudioContext();ctx.resume();[523,659,784,1046].forEach((f,i)=>{const t=ctx.currentTime+.1*i,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.08,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.6);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.62)})}catch{}
}

const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels=['My map','Badges','Group quest','Requests','4-week review','RIZN','Scroll','Profile','The Scribe'];
const verses=[
 ['Is it not to deal thy ',' to the hungry…',['water','bread','oil'],1,'Think of what you might break and share at a meal.','Could you share a meal with a neighbour this week?'],
 ['Then shall thy light break forth as the ','…',['morning','river','fire'],0,'When does the first light arrive?','Offer to welcome someone new on Sunday.'],
 ['Then shalt thou call, and the Lord shall ','…',['rest','walk','answer'],2,'What do you hope to hear when you call out?','Ask a friend how you can pray for them, then give them time to speak.']
];
const dialog=document.getElementById('login'),search=document.getElementById('search'),results=document.getElementById('results');
let letter=null, selectedTheme=-1;
// Private drafts are scoped to this tab, never shared through the practice directory.
const draftsKey='pilgrim-drafts';
let drafts={};
function saveDrafts(){
 try{sessionStorage.setItem(draftsKey,JSON.stringify({...drafts,person:me.id}))}catch{}
}
function clearDrafts(){
 drafts={};
 try{sessionStorage.removeItem(draftsKey)}catch{}
}
function loadDrafts(){
 try{
   const stored=JSON.parse(sessionStorage.getItem(draftsKey));
   if(stored&&stored.person===me.id){drafts=stored;return}
 }catch{}
 clearDrafts();
}
function soundEnabled(){
 try{return localStorage.getItem('pilgrim-sound')==='on'}catch{return false}
}
let me=null,questData=null,careData=null,ctx,award=-1,searchTimer,notifyTimer,busy=false,openingStop=null;
let filter='',status='All',selected='',verseIndex=0,hint='',pendingPage=null;
const blank=()=>({page:0,focus:0,album:0,quest:-1,sound:soundEnabled(),team:'Hospitality',earned:[],requests:[],responses:{},solved:[],joined:false});
let s=blank();
function notify(msg){
 const n=document.getElementById('notice');n.hidden=false;n.textContent=msg;
 clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>n.hidden=true,3500)
}
async function api(path,body){
 const r=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json','X-Pathway':'practice'},body:JSON.stringify(body)}:{});
 const json=await r.json();
 if(!r.ok){
   if(r.status===401){reset();render()}
   throw Error(json.error||'Please try again.')
 }
 return json;
}
function reset(){
 clearDrafts();
 letter=null;selectedTheme=-1;
 me=questData=careData=null;s=blank();award=-1;verseIndex=0;hint='';filter=selected='';status='All';pendingPage=null;
}
function sync(data,enter=false){
 if(me&&me.id!==data.me.id)reset();
 me=data.me;questData=data.quest;
 if(enter)loadDrafts();
 for(const k of ['earned','team','requests','responses','solved'])s[k]=data[k];
 s.joined=questData.joined;
 if(s.earned.includes(8))delete drafts.team;
 else if([...(me.teams||[]),...teams].includes(drafts.team))s.team=drafts.team;
 if(s.joined||drafts.period!==questData.period)delete drafts.welcome;
 s.quest=questData.choice??drafts.welcome??-1;
 saveDrafts();
 if(enter){s.focus=s.album=Math.max(0,next());verseIndex=Math.max(0,verses.findIndex((_,i)=>!s.solved.includes(i)))}
}
async function lookup(){
 const term=search.value;
 try{
   const list=await api('people?q='+encodeURIComponent(term));
   if(term!==search.value||!dialog.open)return;
   results.innerHTML=list.map(p=>button('signin-'+p.id,`<span>${safe(p.name)}<span class="desc">#${p.id} · ${p.pastor?'Care coordinator · Try this profile':p.leader?'Connect Group leader':'Member'}</span></span>${icon('next')}`,'row person')).join('')||'<p>No matching adult profile. Try Mary Example or 1001.</p>';
 }catch{results.innerHTML='<p>The practice directory is offline. '+button('retry','Try again','text-link')+'</p>'}
}
function openLogin(page=null){
 openingStop=!me&&page===null?s.focus:null;pendingPage=page;search.value='';results.textContent='Looking up practice profiles…';dialog.showModal();lookup();
}
function profile(){
 const section=(title,items)=>`<div class="profile-list"><b>${title}</b>${items.length?items.map(i=>'<div class="desc">'+safe(i)+'</div>').join(''):'<div class="desc">None recorded</div>'}</div>`;
 return `<div class="screen"><div class="tiny warm">Practice Planning Center · #${safe(me.id)}</div><div class="title">${safe(me.name)}</div>
 <div class="desc">${me.pastor?'Care coordinator':me.leader?'Connect Group leader':'Member'} · Fictional profile</div>
 ${section('Connect Groups',me.groups.map(g=>g.name+(g.leader?' · Leader':'')))}
 ${section('Serving teams',me.teams)}
 ${section('Registrations',me.registrations)}
 <div class="note">Registration and team membership don’t complete milestones automatically.</div>
 <div class="profile-list"><b>My requests</b>${s.requests.map(i=>'<div>'+button('pick-'+i,nameOf(i),'text-link')+' · '+safe(s.responses[i])+'</div>').join('')||'<div class="desc">No open requests</div>'}</div>
 <div class="actions">${button('login','Switch profile','action')}${button('logout','Sign out')}</div>
 <div class="note">Practice sign-in only. Saved progress belongs to this fictional profile and is visible to other people who choose it.</div></div>`
}
const quill = `<svg width="42" height="42" viewBox="0 0 48 48" aria-hidden="true">
 <path d="M11 36C6 15 27 3 43 4L40 13 32 18 38 17Q34 26 25 29L19 28 22 32Z" fill="#ffda8b"/>
 <path d="M6 42 35 11M13 34l2-13M20 27l10-3" fill="none" stroke="#7a311c" stroke-width="2" stroke-linecap="round"/>
 <path d="M6 42h29" stroke="#ffda8b" stroke-width="1.5"/>
</svg>`;
function scribe(){
 const n=next();
 const header=`<div class="scribe-seal">${quill}</div><div class="tiny warm">A journey through Scripture</div>
  <h1>The Scribe</h1>`;
 if(!letter)return `<section class="scribe">${header}
  <p class="scribe-lede">Welcome, ${safe(me.first)}. ${n<0?'You’ve collected all six seals. Take a moment to reflect on the road ahead.':'You’re exploring <b>'+nameOf(n)+'</b>. What would you like to reflect on along the way?'}</p>
  <div class="scribe-form">
   <label for="scribe-thought">Describe your week <span class="small">(optional)</span></label>
   <textarea id="scribe-thought" maxlength="240" autocomplete="off" spellcheck="false" placeholder="I’m new here and I’d like to make friends."></textarea>
   <p class="note">Your draft stays in this tab until you open the scroll or sign out. Theme suggestions run on this device.</p>
   <fieldset><legend>Choose a theme</legend>
    <div class="themes">${scribeTopics.names.map((name,i)=>button('themechoice-'+i,name,'alt',pressed(false))).join('')}</div>
   </fieldset>
   <div id="suggestion" class="note" role="status">Choose any theme to begin.</div>
   ${button('unseal','Open my scroll '+icon('arrow'),'action','disabled')}
   ${drafts.lastLetter?.next===n?button('reopen','Reopen my last scroll','text-link'):''}
   <p class="note disclosure">Only your theme, reading and suggested course go to OpenRouter for Nemotron to write your letter. If AI is unavailable, you’ll get a prepared reflection.</p>
  </div></section>`;
 const l=letter;
 const passage='https://www.biblegateway.com/passage/?search='+encodeURIComponent(l.scripture.replace('–','-'))+'&version=KJV';
 return `<section class="scribe opened">${header}
  <article class="letter" tabindex="-1" aria-label="Your reflection">
   <div class="tiny warm">A letter for ${safe(me.first)} · ${safe(l.title)}</div>
   <h2><a href="${passage}" target="_blank" rel="noopener noreferrer">Read ${safe(l.scripture)} ↗</a></h2>
   <p>${safe(l.reflection)}</p>
   <h3>For reflection</h3><p>${safe(l.question)}</p>
   <h3>A prayer</h3><p class="prayer">${safe(l.prayer)}</p>
   <h3>This week’s quest</h3><p>${safe(l.quest)}</p>
   <div class="scribe-next"><span class="tiny warm">${l.next<0?'Six seals collected':'Your next step'}</span>
    <h2>${safe(l.course)}</h2><p>${safe(l.action)}</p>
    <div class="actions">${l.next<0?button('page-1','See my badges','action'):button('pick-'+l.next,'View on map '+icon('arrow'),'action')}
    ${button('rewrite','Choose another theme')}</div>
   </div>
   <div class="note">${l.source==='openrouter'?'Written with Nemotron 3.5 Super VL via OpenRouter · Check the passage and discuss it with a trusted leader.':'Prepared reflection · Live AI writing is unavailable.'}</div>
  </article></section>`;
}
function chooseTheme(i,suggested){
 selectedTheme=i;
 drafts.topic=i;
 drafts.thought=shell.querySelector('#scribe-thought').value;
 saveDrafts();
 shell.querySelectorAll('.themes button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 shell.querySelector('[data-act="unseal"]').disabled=i<0;
 shell.querySelector('#suggestion').textContent=i<0?'Choose any theme to begin.':
   (suggested?'Suggested theme · ':'Your theme · ')+scribeTopics.names[i];
}
async function openScroll(trigger){
 const form=trigger.closest('.scribe-form');
 const field=form.querySelector('textarea'), topics=form.querySelector('fieldset');
 trigger.disabled=field.disabled=topics.disabled=true;
 trigger.textContent='Writing your scroll…';
 form.querySelector('#suggestion').textContent='Preparing a reflection for your journey…';
 try{
   const result=await api('scribe',{topic:selectedTheme});
   // Navigation remains available during generation. Never reopen a departed screen.
   if(!trigger.isConnected)return;
   letter=result;
   drafts.lastLetter=result;
   delete drafts.thought;delete drafts.topic;saveDrafts();
   render();
   shell.querySelector('.letter').focus({preventScroll:true});
   window.scrollTo(0,0);
 }catch{
   if(!trigger.isConnected)return;
   trigger.disabled=field.disabled=topics.disabled=false;
   trigger.textContent='Try again';
   form.querySelector('#suggestion').textContent='Could not open the scroll. Please try again.';
 }
}
function scrollGame(){
 const [before,after,words,correct,clue,challenge]=verses[verseIndex];
 const done=s.solved.includes(verseIndex),remaining=verses.findIndex((_,i)=>!s.solved.includes(i));
 return `<div class="verse">
 <div class="tiny warm">The Isaiah Scroll · ${s.solved.length} of 3 restored</div>
 <h2>“${before}<em>${done?words[correct]:'_____ '}</em>${after}”</h2>
 <div class="tiny">Isaiah 58:${verseIndex+7} · KJV</div>
 ${done?`<div class="panel"><div class="award-copy">${remaining<0?'✦ Scroll Keeper ✦':'Fragment restored'}</div><p class="desc">${challenge}</p>
 <div class="actions">${remaining<0?button('page-1','View my collection','action'):button('verse-'+remaining,'Next fragment →','action')}</div></div>`:
 `<div class="actions">${words.map((w,i)=>button('word-'+i,w)).join('')}</div><div class="panel">${hint?clue:'Choose the missing word.'}</div>`}
 <div class="actions">${verses.map((_,i)=>button('verse-'+i,(s.solved.includes(i)?'✓ ':'')+roman[i],i===verseIndex?'action':'alt',pressed(i===verseIndex))).join('')}</div>
 </div>`;
}
const lists=['requests','review','youth'];
function entries(){
 const rows=careData[lists[s.page-3]];
 return rows.filter(r=>(status==='All'||r.status===status||(status==='Mine'&&r.mine))&&
  [r.name,r.id,...r.groups,...r.teams,r.step!=null?nameOf(r.step):''].join(' ').toLowerCase().includes(filter.toLowerCase()))
}
function selectedRow(){
 const rows=entries();return rows.find(r=>r.ref===selected)||rows[0];
}
function careDetail(row){
 if(!row)return '<div class="desc">No matching follow-ups.</div>';
 const youth=s.page===5,help=row.step!=null;
 const msg=help?`Hi ${row.first}! I’d love to help you explore ${nameOf(row.step)}. Would you like to chat after a service this Sunday?`:
 `Hi ${row.first}, you came to mind today. How have you been? I’d love to catch up over coffee if you’re up for it.`;
 return `<div class="tiny warm">${youth?'Youth team review':help?'Member request':'Personal check-in'}</div>
 <div class="topic">${safe(row.name)}</div><div class="desc">${help?'Help with '+nameOf(row.step):safe(row.reason)}</div>
 <div class="note">${safe([...row.groups,...row.teams].join(' · '))}</div>
 <div class="summary"><b>${row.status}</b>${row.owner?'With '+safe(row.owner):'Unassigned'}${row.due?' · Due '+row.due:''}</div>
 ${youth?'<div class="desc">Verify the roster and check-in record with a screened youth leader. Follow the church’s approved family contact process.</div>':
 `<label>Suggested message<textarea readonly>${safe(msg)}</textarea></label>${button('copy','Copy draft','text-link')}<div class="note">Practice only. No message is sent.</div>`}
 <div class="actions">${row.mine?
 (row.status!=='Resolved'?button('resolve',youth?'Reviewed':'Mark resolved','action'):'')+
 (row.status!=='Follow up'?button('later','Follow up in 7 days'):'')+button('release','Release'):
 row.owner?'':button('claim',youth?'I’ll review':'I’ll follow up','action')}</div>`
}
function careRows(){
 const rows=entries(),current=selectedRow();
 return `<div class="care-list">${rows.map((r,i)=>button('person-'+i,`<span>${safe(r.name)}<span class="desc">${r.step!=null?nameOf(r.step):safe(r.reason)}</span></span><span class="status">${r.due||r.status}</span>`,'row person',pressed(current===r))).join('')}</div>
 <div class="care-detail">${careDetail(current)}</div>`;
}
function leader(){
 const page=s.page-3, rows=careData[lists[page]];
 const open=rows.filter(r=>r.status==='Open').length;
 return `<div class="screen"><div class="tiny warm">${me.pastor?'Care team':'My groups'} · ${safe(me.name)}</div>
 <div class="title">${['Requests for help','Who could use a hello?','RIZN check-ins'][page]}</div>
 <div class="desc">${['Only explicitly shared steps appear here. Other badges stay private.','No recorded group attendance, check-in or confirmed past serving plan in 28 days. Confirm the record and planned breaks before reaching out. A plan is not proof of attendance.', 'RIZN group members without a youth check-in in '+careData.period+'. Review with the youth team.'][page]}</div>
 <div class="summary"><b>${open} unassigned</b><span>${rows.filter(r=>r.mine&&r.status!=='Resolved').length} with me</span> · <span>${rows.length} total</span>${button('refresh','Refresh','text-link')}</div>
 <div class="care-tools"><input type="search" aria-label="Find person, group or team" placeholder="Find person, group or team" id="care-search" value="${safe(filter)}">
 <select id="status" aria-label="Follow-up status">${['All','Open','Mine','Assigned','Follow up','Resolved'].map(v=>'<option '+(status===v?'selected':'')+'>'+v+'</option>').join('')}</select></div>
 <div class="care-grid">${careRows()}</div></div>`
}
function render(){
 const lead=s.page>=3&&s.page<=5;
 const tabs=lead?(me.pastor?[3,4,5]:[3,4]):[0,8,1,2,6];
 const count=wide.filter((_,i)=>earned(i)).length;
 const identity=me?safe(me.first)+' · '+count+' of 6 seals':'A journey through Scripture';
 const bonus=s.page===1&&s.solved.length===3?'<div class="nudge">✦ Scroll Keeper · All three Isaiah fragments restored</div>':'';
 const body=[map,atlasAlbum,quest,leader,leader,leader,scrollGame,profile,scribe][s.page]();
 shell.innerHTML=`<div class="row top"><div class="pair">${logo}</div><div class="heading-title">The Pilgrim’s Path<small>${lead?'Leader workspace':identity}</small></div>
 <div class="pair tools"><button class="ico" type="button" data-snow aria-label="Snowfall">${icon('snow',20)}</button>
 ${button('theme',icon('moon',19)+icon('sun',19),'ico theme','aria-label="Dark mode" title="Dark mode" '+pressed(pathwayTheme.dark))}
 ${button('audio',icon(s.sound?'sound':'muted',18),'ico','aria-label="Badge sound" '+pressed(s.sound))}
 ${me?button('page-7',safe(me.first)+' ▾','account','aria-label="View my profile"'):button('login','Sign in','account')}</div></div>
 <nav class="tabs" aria-label="Pathway">${tabs.map(i=>button('page-'+i,icon(['trail','medals','group','inbox','heart','calendar','flag',null,'quill'][i])+labels[i],'tab',pressed(s.page===i))).join('')}
 <a class="tab village-link" href="/village">${icon('village')}Village</a>
 ${me?.leader?button(lead?'page-0':'page-3',lead?'Member':'Leader','tab role-tab'):''}</nav>
 ${bonus}${body}
 <div class="row foot"><span class="trail-legend">Practice data · ${lead?'Edmonton':'Symbolic route'}</span>
 <label class="appearance">Theme<select id="theme-choice"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
 ${button('login',me?'Switch profile':'Practice sign-in','text-link')}</div>`;
 pathwayTheme.syncControls();
 snowfall.sync(shell.querySelector('[data-snow]'));
 if(s.page===8&&!letter){
   if(typeof drafts.thought==='string')shell.querySelector('#scribe-thought').value=drafts.thought;
   if(Number.isInteger(drafts.topic)&&scribeTopics.names[drafts.topic])chooseTheme(drafts.topic,false);
 }
}
async function changePage(i){
 if(!me && i!==0){openLogin(i);return}
 if(i>=3&&i<=5){
   if(!me.leader||(i===5&&!me.pastor))return;
   careData=await api('care');selected=filter='';status='All';
 }else if(me)sync(await api('me').then(data=>{if(!data){reset();render();throw Error('Session expired. Choose a profile again.')}return data}));
 letter=null;selectedTheme=-1;
 s.page=i;hint='';
}
const statuses={claim:'Assigned',resolve:'Resolved',later:'Follow up',release:'Open'};
async function act(key,i){
 award=-1;
 if(key==='close'){dialog.close();return}
 if(key==='retry'){await lookup();return}
 if(key==='login'){openLogin();return}
 if(key==='signin'){
   const data=await api('signin',{id:String(i)}),page=pendingPage;
   reset();sync(data,true);if(openingStop!==null)s.focus=s.album=openingStop;dialog.close();if(page!==null)await changePage(page);
   notify('Welcome, '+me.first+'. Your practice journey is ready.');
 }else if(key==='logout'){await api('logout',{});reset()}
 else if(key==='audio'){
   s.sound=!s.sound;if(s.sound)chime();
   try{localStorage.setItem('pilgrim-sound',s.sound?'on':'off')}catch{}
   const toggle=shell.querySelector('[data-act="audio"]');
   toggle.innerHTML=icon(s.sound?'sound':'muted',18);
   toggle.setAttribute('aria-pressed',String(s.sound));return;
 }
 else if(key==='page'){await changePage(i)}
 else if(key==='pick'){s.focus=s.album=i;s.page=0}
 else if(!me && key!=='invitecopy'){openLogin();return}
 else if(key==='reopen'&&drafts.lastLetter?.next===next()){letter=drafts.lastLetter}
 else if(key==='rewrite'){letter=null;selectedTheme=-1}
 else if(key==='badge')s.album=i;
 else if(key==='verse'){verseIndex=i;hint=''}
 else if(key==='person'){selected=entries()[i].ref}
 else if(key==='refresh')careData=await api('care');
 else if(key==='copy'||key==='invitecopy'){
   const area=shell.querySelector(key==='copy'?'.care-detail textarea':'.invite textarea');
   try{await navigator.clipboard.writeText(area.value);notify('Draft copied. No message sent.')}
   catch{area.select();notify('Select Copy to copy this draft.')}return
 }else if(statuses[key]){
   const row=selectedRow();selected=row.ref;
   careData=await api('care',{ref:row.ref,status:statuses[key]});
   notify('Follow-up saved');
 }else if(key==='word'){
   if(i!==verses[verseIndex][3])hint='hint';
   else{
     sync(await api('action',{kind:'verse',index:verseIndex,answer:i,on:true}));
     if(s.sound)chime();hint='';award='scroll';
   }
 }else if(['join','ask','mark'].includes(key)){
   const kind={join:'lantern',ask:'help',mark:'badge'}[key];
   const on=key==='join'?!s.joined:key==='ask'?!s.requests.includes(i):!earned(i);
   sync(await api('action',key==='join'?{kind,on,choice:s.quest}:{kind,index:i,on,team:s.team}));
   if(on&&key==='join')award='light';
   if(on&&key==='mark'){award=i;notify(i<6?landmarks[i][0]+' sealed!':'Badge collected!')}
   if(on&&key==='ask')notify('Your practice leader can now see this request.');
   if(on&&s.sound&&key!=='ask')chime();
 }
 render();
 if(key==='reopen'){shell.querySelector('.letter').focus({preventScroll:true});window.scrollTo(0,0)}
 if(key==='rewrite'){shell.querySelector('#scribe-thought').focus({preventScroll:true});window.scrollTo(0,0)}
 if(award!==-1 && !matchMedia('(prefers-reduced-motion: reduce)').matches){
   const anchor=shell.querySelector('.imprint .seal,.award,.award-copy,.quest');
   if(anchor){
     const pos=anchor.getBoundingClientRect();
     for(let k=0;k<18;k++){
       const star=document.createElement('span');
       star.className='spark';star.setAttribute('aria-hidden','true');star.textContent=k%2?'✦':'✧';
       star.style.left=pos.left+pos.width/2+'px';star.style.top=pos.top+pos.height/2+'px';
       document.body.append(star);
       const a=k*Math.PI/9,rad=55+Math.random()*60;
       star.animate([{transform:'scale(.3)'},{transform:'translate('+Math.cos(a)*rad+'px,'+(Math.sin(a)*rad-32)+'px) rotate(130deg)',opacity:0}],{duration:800,easing:'ease-out'}).onfinish=()=>star.remove();
     }
   }
 }
 if(key==='person'&&innerWidth<690)shell.querySelector('.care-detail')?.scrollIntoView({block:'nearest'});
 if(key==='pick'||key==='badge')shell.querySelector(key==='pick'?'.journey':'.panel,.detail')?.scrollIntoView({block:'nearest'});
 if(key==='page'||key==='signin'||key==='logout')window.scrollTo(0,0);
}
// Browsing never saves progress. Keep focus in the same map or control bar after rendering.
function browse(stop,source){
 if(stop<0||stop>=landmarks.length)return;
 award=-1;
 s.focus=s.album=stop;
 render();
 const route=source.classList.contains('route-step');
 if(route){
   const same=shell.querySelector(`[data-act="${source.dataset.act}"]`);
   (same.disabled?shell.querySelector('.route-step:enabled'):same).focus({preventScroll:true});
   root.querySelector('#route-announcement').textContent=landmarks[stop][0]+', '+nameOf(stop);
 }else{
   const current=[...shell.querySelectorAll('.atlas .current')].find(b=>b.offsetWidth);
   current?.focus({preventScroll:true});
   current?.scrollIntoView({block:'nearest'});
 }
}
shell.addEventListener('keydown',e=>{
 if(busy||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
 const source=e.target.closest('.ancient-stop,.route-step');
 if(!source)return;
 const from=source.classList.contains('route-step')?s.focus:Number(source.dataset.act.split('-')[1]);
 const target={ArrowLeft:from-1,ArrowRight:from+1,Home:0,End:landmarks.length-1}[e.key];
 if(typeof target!=='number')return;
 e.preventDefault();
 browse(target,source);
});
root.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-act]');if(!b||b.disabled||busy)return;document.getElementById('notice').hidden=true;
 if(b.classList.contains('route-step')){browse(s.focus+(b.dataset.act==='route-next'?1:-1),b);return}
 if(b.dataset.act==='theme'){
   const trial=pathwayTheme.toggle();
   notify(trial?'Temporary theme until reload. Save a preference in the footer.':'Preferred theme restored.');
   return;
 }
 const [key,v]=b.dataset.act.split('-');
 if(key==='themechoice'){chooseTheme(Number(v),false);return}
 if(key==='unseal'){await openScroll(b);return}
 busy=true;
 try{
   await act(key,Number(v));
   if(!dialog.open&&e.detail===0)[...shell.querySelectorAll('[data-act]')].find(t=>t.dataset.act===b.dataset.act&&t.offsetWidth)?.focus({preventScroll:true});
 }catch(err){
   if(dialog.open)results.textContent=err.message;else notify(err.message)
 }finally{busy=false}
});
search.addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(lookup,180)});
shell.addEventListener('input',e=>{
 if(e.target.id==='scribe-thought'&&!busy)chooseTheme(scribeTopics.suggest(e.target.value),true);
 if(e.target.id==='care-search'){filter=e.target.value;selected='';shell.querySelector('.care-grid').innerHTML=careRows()}
});
shell.addEventListener('change',e=>{
 if(e.target.id==='theme-choice')pathwayTheme.select(e.target.value);
 if(e.target.id==='status'){status=e.target.value;selected='';shell.querySelector('.care-grid').innerHTML=careRows()}
 if(e.target.name==='welcome'){s.quest=Number(e.target.value);drafts.welcome=s.quest;drafts.period=questData.period;saveDrafts();const btn=shell.querySelector('[data-act="join"]');btn.disabled=false;btn.style.opacity=1}
 if(e.target.hasAttribute('data-team')){s.team=drafts.team=e.target.value;saveDrafts()}
});
render();
api('me').then(data=>{if(data&&!me){sync(data,true);render()}else if(!data&&!me)clearDrafts()}).catch(()=>notify('Practice service unavailable. Try signing in again.'));
})();
