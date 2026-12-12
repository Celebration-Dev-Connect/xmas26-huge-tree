// All four ink drawings share the same transparent sheet as the group quest.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const at=(x,y,body,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`;
const etching=(x,y,size)=>`<svg x="${-size/2}" y="${-size/2}" width="${size}" height="${size}" viewBox="${x} ${y} 627 627" overflow="hidden">
  <image href="/art/village-etchings.webp" width="1254" height="1254"/></svg>`;
const shine='<path d="M0 -12 2 -2 10 0 2 2 0 12 -2 2 -10 0 -2 -2Z" fill="#fffac5" stroke="#925523" stroke-width=".9"/>';

export function drawVillage(scene){
 scene.innerHTML=`<svg viewBox="0 0 1000 563" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <radialGradient id="aura"><stop stop-color="#fffbc0"/><stop offset=".45" stop-color="#ffdd69" stop-opacity=".85"/><stop offset="1" stop-color="#ff9d12" stop-opacity="0"/></radialGradient>
  <g id="lamp"><circle cy="8" r="60" fill="url(#aura)"/>${etching(0,0,99)}</g>
 </defs>
 <g transform="translate(500 130)">
  <g id="beacon">
   <circle r="127" fill="url(#aura)"/>
   <g fill="none" stroke="#814218">
    <circle r="62" stroke-width="1.5"/><circle r="58"/>
    <circle r="54" stroke-dasharray="1 3" stroke-width="4"/>
    ${repeat(48,i=>`<path transform="rotate(${i*7.5})" d="M0 64v${i%3?5:13}"/>`)}
   </g>
   ${repeat(8,i=>{
     const radius=i===4?134:i%2?73:100;
     return `<g transform="rotate(${i*45})" stroke="#60300e" stroke-linejoin="round">
       <path fill="#fff5ae" d="M0 0 -11 -18 0 -${radius} 11 -18Z"/>
       <path fill="#a96019" d="M0 0 0 -${radius} 11 -18Z"/></g>`;
   })}
   <circle r="20" fill="#f7bb47" stroke="#693612" stroke-width="2"/>
   <circle r="15" fill="#813507" stroke="#ffffca"/>${shine}
  </g>
 </g>
 <g id="homes"></g><g id="river"></g><g id="travellers"></g><g id="fires"></g><g id="lights"></g>
 </svg>`;
}

export function grow(data,previous){
 const draw=(id,points,art)=>{
   if(data[id]===previous?.[id])return;
   const group=document.getElementById(id);
   group.innerHTML=repeat(Math.min(points.length,data[id]),i=>{
     const [x,y,s]=points[i];
     return at(x,y,art,s);
   });
   if(previous && data[id]>previous[id])group.lastElementChild?.classList.add('awaken');
 };
 draw('homes',[[670,447,.79],[760,446,.72],[721,453,.86],[599,452,.89],[807,448,.66],[375,458,.8]],etching(0,627,84));
 draw('fires',[[621,499],[691,517,.85],[419,521,.82],[571,488,.68],[657,485,.64],[729,498,.62]],
   `<circle class="flame" r="40" fill="url(#aura)"/>${etching(627,0,65)}`);
 draw('river',[[180,509],[114,468,.9],[237,530,.75],[150,487],[200,539],[103,451,.6],[137,529,.7],[213,510,.75]],
   `<g class="glint">${shine}</g>`);
 draw('travellers',[[513,424,.49],[484,446,.58],[474,462,.7],[493,479,.77],[505,496,.85],[531,514],[493,526,1.1]],etching(627,627,46));
 sceneLight(data.total,data.goal,previous);
}

function sceneLight(total,goal,previous){
 document.getElementById('scene').classList.toggle('lit',total>=goal);
 const lights=document.getElementById('lights');
 const visible=Math.min(99,total);
 while(lights.childElementCount>visible)lights.lastElementChild.remove();
 // At larger gatherings, pack the sky more tightly without hiding the star.
 const crowded=total>16;
 for(let i=0;i<visible;i++){
   const n=Math.floor(i/2),side=i%2?1:-1;
   let light=lights.children[i];
   if(!light){
     lights.insertAdjacentHTML('beforeend',`<g><g class="float${previous?' arrival':''}" style="--delay:-${i%5}s"><use href="#lamp"/></g></g>`);
     light=lights.lastElementChild;
   }
   if(!previous || i>=previous.total || crowded!==(previous.total>16)){
     const x=500+side*(crowded?124+(n*3%10)*37:143+n*43);
     const y=crowded?48+((Math.floor(n/10)+n*2)%5)*47:112+(n%2)*64+Math.sin(n*1.9)*35;
     light.setAttribute('transform',`translate(${x} ${y}) scale(${crowded?.51:.98})`);
   }
 }
}
