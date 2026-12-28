window.ucShop116Enabled=true;
window.ucTactical116=(()=>{
const base={"pulse": [0, 0, 0, 0], "plasma": [15, 0, 0, 0], "railgun": [0, 0, 0, 2], "precision": [8, 0, 0, 0], "shield": [0, 2, 0, 0], "emp": [0, 0, 45, 0], "ion": [10, 1, 0, 0], "arc": [8, 0, 25, 0], "quantum": [16, 0, 12, 0], "photon": [6, 2, 0, 0], "gravity": [4, 0, 40, 0], "fusion": [9, 1, 0, 1], "nova": [12, 0, 20, 1], "singularity": [10, 0, 16, 2]};
const tr=(a,b)=>document.documentElement.lang==='en'?b:a;
function stats(id,level=1){
 const [aim,ammo,slow,double]=base[id]||base.pulse;
 const step=['emp','shield','precision'].includes(id)?0:Math.min(5,Math.max(1,level))-1;
 return {aim:aim+2*step,ammo:ammo+(ammo&&step>=4?1:0),slow:slow+ (slow&&step?2*step:0),double:double+(double&&step>=4?1:0)}
}
function guide(){return tr('Shop · Acquista con titanio, equipaggia un oggetto e potenzia ogni arma fino a V (mira e bonus specifici dell’arma). Prova le armi gratis al Poligono AR in orizzontale. Il Tactical Assistant aggiunge consigli nel Nucleo. I progressi online e offline sono separati.','Shop · Spend titanium, equip one item and upgrade each weapon to V (aim and weapon-specific bonuses). Try weapons for free at the AR Range in landscape. Tactical Assistant adds tips in Core. Online and offline progress is separate.')}
function fx(host,id='pulse'){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const [count,spread,curve,rings]=({pulse:[1,0,0,1],plasma:[2,4,0,1],railgun:[1,0,0,0],ion:[3,7,0,2],arc:[3,12,24,0],quantum:[2,8,13,3],photon:[5,5,0,0],gravity:[1,0,0,5],fusion:[4,9,7,2],nova:[8,17,0,4],singularity:[6,6,16,6]})[id]||[1,0,0,1];
 const wrap=document.createElement('div'),c=paint8(faction);
 wrap.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:20;color:'+c;
 host.append(wrap);
 for(let i=0;i<count+rings;i++){
  const el=document.createElement('i'),ring=i>=count,delay=(ring?i-count:i)*16;
  el.style.cssText='position:absolute;top:50%;left:50%;box-shadow:0 0 7px currentColor,0 0 16px currentColor;'+(ring?'width:16vmin;height:16vmin;margin:-8vmin;border:2px solid;border-radius:50%':'background:white;width:2px;height:53%;transform-origin:top;rotate:'+((i-(count-1)/2)*spread)+'deg');
  wrap.append(el);
  const inward=id==='gravity'||id==='singularity';
  el.animate(ring?[{transform:'scale('+(inward?3:.1)+')'},{transform:'scale('+(inward?.1:3)+')',opacity:0}]:[{transform:'translateY(90%)'},{transform:'skewX('+(i%2?curve:-curve)+'deg)'},{transform:'scaleY(.04)',opacity:0}],{duration:280,delay,fill:'both'})
 }
 setTimeout(()=>wrap.remove(),450)
}
async function assist(host){
 host.querySelector('.assistant116')?.remove();
 if(!window.ucShop116Enabled)return;
 const el=document.createElement('aside'),online=!!window.onlineMode91,team=faction;
 el.style.setProperty('--accent116',paint8(team));el.className='assistant116';el.translate=false;
 if(host.id==='base')host.prepend(el);else host.append(el);
 try{
  const lv=await window.assistantLevel116();
  if(!lv||!el.isConnected||online!==!!window.onlineMode91||team!==faction)return el.remove();
  const tips=[],add=(rank,label)=>tips.push({rank,label}),available=!online||onlineReady91;
  const near=available&&ready7&&atlas7&&atlas7.getZoom()>=10?targets8(atlas7.getCenter().toArray()):[];
  const free=near.find(x=>owner8(x.sector)<0);
  if(free)add(40,tr('Conquista il settore neutrale ','Capture neutral sector ')+free.sector+' · '+Math.round(free.dist)+tr(' m dal centro mappa',' m from map center'));
  if(lv>=2&&available){try{await ucDefense117.tips(add)}catch{}
   const t=defenseState955(state8.cells,team,online,online?ucOnline91.profile()?.id:null).find(t=>t.risk!=='low'&&t.level<10);
   if(t)add(t.risk==='high'?95:45,tr('Rinforza ','Reinforce ')+t.key+' · LV '+t.level+' · '+t.cost+' Ti')
  }
  if(lv>=3&&available){
   const lm=online?near.map(x=>window.ucLandmarks980?.bonusFor(x.sector)).find(Boolean):null;
   if(lm)add(55,tr('Landmark attivo ','Active landmark ')+lm.name+' · +'+lm.bonus_percent+'%');
   const drop=supplyDrops956()[0];if(drop)add(50,tr('Raccogli ','Collect ')+drop.reward+' Ti · '+drop.key)
  }
  if(lv>=4&&available){
   if(online){
    const goal=near.filter(x=>owner8(x.sector)<0).map(x=>({...x,rate:triangles145(x.sector,team,true).reduce((s,t)=>s+t.rate,0)})).sort((a,b)=>b.rate-a.rate||a.dist-b.dist)[0];
    if(goal?.rate)add(88,tr('Chiudi la triangolazione in ','Complete a triangle at ')+goal.sector+' · '+Math.round(goal.dist)+tr(' m dal centro mappa · Totale campi ',' m from map center · Field total ')+goal.rate+' Ti/h')
   }
   const n=network970(team),bridge=n.expansion.find(x=>owner8(x.key)<0);
   if(bridge)add(bridge.networks>1?90:35,tr('Collega le torri tramite ','Link towers via ')+bridge.key+' · '+bridge.links+(bridge.links===1?tr(' collegamento',' link'):tr(' collegamenti',' links')));
   if(n.strategic.size)add(80,tr('Proteggi il nodo ','Protect node ')+[...n.strategic][0])
  }
  if(lv>=5){
   const enemy=near.filter(x=>state8.cells[x.sector]?.owner>=0&&owner8(x.sector)!==team).sort((a,b)=>state8.cells[a.sector].level-state8.cells[b.sector].level)[0];
   if(enemy)add(60,tr('Valuta un attacco a ','Consider attacking ')+enemy.sector+' · LV '+state8.cells[enemy.sector].level);
   let tasks=[];
   if(online){try{tasks=(await ucOnline91.missions()).missions}catch{}}
   else{const m=daily83();tasks=tasks83.map(([id,,goal])=>({eligible:m[id].length>=goal,claimed:m.claimed.includes(id),progress:m[id].length,goal}))}
   const mission=tasks.filter(x=>!x.claimed&&x.goal>0).sort((a,b)=>Number(b.eligible&&b.progress>=b.goal)-Number(a.eligible&&a.progress>=a.goal)||b.progress/b.goal-a.progress/a.goal)[0];
   if(mission?.eligible&&mission.progress>=mission.goal)add(100,tr('Riscatta la missione completata','Claim your completed mission'));
   else if(mission?.goal&&mission.progress<mission.goal)add(65,tr('Completa la missione più avanzata','Finish your closest mission')+' · '+mission.progress+'/'+mission.goal);
   tips.sort((a,b)=>b.rank-a.rank)
  }
  if(!el.isConnected||online!==!!window.onlineMode91)return el.remove();
  const title=document.createElement('strong');title.textContent='Tactical Assistant · '+['Scout','Sentinel','Pathfinder','Strategist','Oracle'][lv-1];el.append(title);
  if(!tips.length)add(0,tr('Nessuna opportunità rilevata nei dati disponibili.','No opportunities found in the available data.'));
  for(const [i,t] of tips.entries()){const p=document.createElement('p');p.textContent=(lv===5&&!i&&t.rank?tr('Priorità · ','Priority · '):'')+t.label;el.append(p)}
  const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.startsWith(tr('it','en')));
  if(voice){const b=document.createElement('button');b.textContent=tr('Ascolta / Ferma','Listen / Stop');b.onclick=()=>{if(speechSynthesis.speaking)return speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(tips.map(t=>t.label).join('. '));u.voice=voice;u.lang=voice.lang;speechSynthesis.speak(u)};el.append(b)}
 }catch{el.remove()}
}
return {guide:()=>guide()+' '+ucDefense117.guide(),stats,assist,fx}
})();
