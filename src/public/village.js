import { drawVillage, grow } from './bethlehem.js';

const el=id=>document.getElementById(id);
const joining=location.pathname==='/light';
const code=new URLSearchParams(location.search).get('circle');
const round=code!==null;
const query=round?'?circle='+encodeURIComponent(code):'';
const joinURL=new URL('/light'+query,location.origin).href;
const fields=el('pledge').querySelector('fieldset');
const legend=[...el('legend').children];
const features=['fires','homes','river','travellers'];
const effects=['A campfire was kindled.','A new house rose on the hill.','The Jordan sparkles.','A traveller arrived.'];
let last,timer,reading=null,saving=false,lastErrorWasSave=false;

drawVillage(el('scene'));
document.body.classList.toggle('joining',joining);
el('edition').textContent=round?'Celebration · Live gathering':'Celebration · Weekly village';
el('weekly').hidden=!round;
el('watch').href='/village'+query;
el(joining?'phone':'projector').hidden=false;
if(joining){
  document.title='Carry the Light · The Pilgrim’s Path';
}else{
  el('start').hidden=false;
  el('full').hidden=!document.fullscreenEnabled;
  el('join').href=el('qr').href=el('link').value=joinURL;
  if(!round||/^[1-9]\d?-[a-f0-9]{24}$/.test(code)){
    if(!window.qrcode){
      el('qr').hidden=true;
      el('link').hidden=false;
      el('projector').querySelector('p').textContent='Share this link and choose one act of kindness.';
    }else{
      const image=window.qrcode(0,'M');
      image.addData(joinURL);
      image.make();
      el('qr').innerHTML=image.createSvgTag({cellSize:4,margin:16,scalable:true});
    }
  }
}
el('copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText(joinURL);
    el('copy').textContent='Copied!';
    setTimeout(()=>el('copy').textContent='Copy join link',2000);
  }catch{
    el('link').hidden=false;
    el('link').select();
  }
};
el('start').onclick=()=>el('setup').showModal();
el('setup').querySelector('form').onsubmit=e=>{
  if(e.submitter?.value==='cancel')return;
  e.preventDefault();
  const id=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
  location.assign('/village?circle='+Number(el('target').value)+'-'+id);
};
el('full').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{el('full').hidden=true}
};
document.onfullscreenchange=()=>el('full').textContent=document.fullscreenElement?'Exit full screen':'Full screen';
el('motion').onclick=()=>{
  const paused=document.body.classList.toggle('paused');
  el('motion').textContent=paused?'Resume motion':'Pause motion';
  el('motion').setAttribute('aria-pressed',String(paused));
};

function update(data){
  const {total,goal,mine,group}=data;
  grow(data,last);
  const reached=total>=goal;
  el('total').textContent=total;
  el('goal').textContent=' / '+goal+' lanterns';
  el('progress').max=goal;
  el('progress').value=Math.min(goal,total);
  const changed=features.findIndex(key=>last&&data[key]>last[key]);
  const remaining=goal-total;
  const message=reached?'The Star of Bethlehem shines!':
    changed>=0?effects[changed]:remaining+' more to light the Star of Bethlehem.';
  if(el('moment').textContent!==message)el('moment').textContent=message;
  el('scene').setAttribute('aria-label',`Village with ${total} lanterns. ${message}`);
  legend.forEach((item,i)=>item.classList.toggle('earned',data[features[i]]>0));
  el('scope').textContent=(round?'Gathering lanterns only.':`Weekly total includes ${group} group quest ${group===1?'lantern':'lanterns'}.`)+
    ' Scenery reflects shared practice milestones. No names are shown.';
  if(joining){
    el('pledge').hidden=!!mine;
    el('thanks').hidden=!mine;
    const selected=[...fields.querySelectorAll('input')].find(input=>input.value===mine);
    if(selected)el('promise').textContent=selected.parentElement.textContent;
    if(last&&last.mine!==mine){
      if(mine)el('thanks').querySelector('h2').focus();
      else el('pledge').reset();
    }
  }
  last=data;
}

function schedule(){
  clearTimeout(timer);
  if(!document.hidden)timer=setTimeout(()=>refresh(),joining?3000:1600);
}
async function refresh(choice){
  const write=choice!==undefined;
  if(saving||(!write&&reading))return;
  // Discard a late poll when a phone submits or withdraws its lantern.
  if(write){
    saving=true;
    fields.disabled=el('undo').disabled=true;
    if(reading)reading.abort();
  }
  const controller=new AbortController();
  if(!write)reading=controller;
  const timeout=setTimeout(()=>controller.abort(),10000);
  try{
    const options=write?{method:'POST',headers:{'Content-Type':'application/json','X-Pathway':'practice'},
      body:JSON.stringify({choice})}:{};
    const response=await fetch('/api/village'+query,{...options,signal:controller.signal,cache:'no-store'});
    const data=await response.json();
    if(!response.ok)throw Error(data.error||'Village unavailable.');
    if(!write&&saving)return;
    update(data);
    el('network').textContent='Live';
    el('network').className='live';
    if(write||!lastErrorWasSave||data.mine!==null)el('error').hidden=true;
  }catch(err){
    if(!write&&saving)return;
    el('network').textContent='Reconnecting';
    el('network').className='';
    lastErrorWasSave=write;
    el('error').textContent=(write?'Could not confirm your lantern. Please try again. ':'')+
      (err.name==='Error'?err.message:'Checking the connection…');
    el('error').hidden=false;
  }finally{
    clearTimeout(timeout);
    if(write)saving=false;
    else reading=null;
    fields.disabled=el('undo').disabled=!last||saving;
    schedule();
  }
}
el('pledge').onsubmit=e=>{
  e.preventDefault();
  refresh(new FormData(el('pledge')).get('choice'));
};
el('undo').onclick=()=>refresh(null);
document.addEventListener('visibilitychange',()=>{
  clearTimeout(timer);
  if(!document.hidden)refresh();
});
refresh();
