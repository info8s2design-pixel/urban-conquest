'use strict';
// Each vertex belongs to exactly one connected component. Iterative low-link
// traversal avoids recursion limits on long chains.
function rates970(n){
 const d=n>=20?30:n>=10?20:n>=5?15:n>=3?10:n===2?5:0;
 return {defense:d,production:n>=20?25:d}
}
function articulation970(own){
 const seen=new Map(),low=new Map(),cut=new Set();let serial=0;
 function visit(k,parent){
  seen.set(k,++serial);low.set(k,serial);
  return {k,parent,edges:neighbors954(k),children:0}
 }
 for(const root of own.keys()){
  if(seen.has(root))continue;
  const stack=[visit(root,null)];
  while(stack.length){
   const u=stack[stack.length-1],k=u.k;
   if(u.edges.length){
    const v=u.edges.pop();
    if(v===u.parent||!own.has(v))continue;
    if(!seen.has(v)){u.children++;stack.push(visit(v,k))}
    else low.set(k,Math.min(low.get(k),seen.get(v)));
   }else{
    stack.pop();
    const p=stack[stack.length-1];
    if(!p){if(u.children>1)cut.add(k)}
    else{
     low.set(p.k,Math.min(low.get(p.k),low.get(k)));
     if(p.parent!==null&&low.get(k)>=seen.get(p.k))cut.add(p.k)
    }
   }
  }
 }
 return cut
}
let cachedCells970=null,byTeam970=new Map(),panelUpdate970=null;
function resetEnergy970(){
 cachedCells970=null;byTeam970.clear();
 if(panelUpdate970)queueMicrotask(panelUpdate970)
}
function network970(team){
 const cells=state8.energyCells||state8.cells;
 if(cachedCells970!==cells){byTeam970.clear();cachedCells970=cells}
 if(!byTeam970.has(team))byTeam970.set(team,territoryNetwork954(cells,team));
 return byTeam970.get(team)
}
function bonus970(k){
 const t=state8.cells[k];if(!t)return null;
 const base=network970(t.owner).lookup.get(k);const landmark=window.ucLandmarks980?.bonusFor(k);if(!landmark)return base;
 const net=base||{defense:0,production:0};const n=Number(landmark.bonus_percent)||0;const energy=landmark.bonus_type==='energy'&&net.production>0?n:0;
 return {...net,defense:net.defense+(landmark.bonus_type==='defense'?n:0)+energy,production:net.production+(landmark.bonus_type==='titanium'?n:0)+energy};
}
function income970(k){
 const allied=state8.cells[k]?.owner===faction,prod=allied?bonus970(k)?.production||0:0;
 const cents=25*(100+prod)+(allied?state8.carry970||0:0);
 return {amount:Math.floor(cents/100),carry:cents%100,allied}
}
function flow970(lines,q,t){
 const dots=[],count=Math.min(lines.length,{ultra:56,high:32,medium:14,low:7}[q]||14);
 for(let i=0;i<count;i++){
  const line=lines[i],[a,b]=line.geometry.coordinates;
  for(let j=0;j<(q==='low'?1:3);j++){
   const u=(t+i*.13+1-j*.054)%1;
   dots.push(feat7('Point',[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],{t:line.properties.t,r:4-j,opacity:.98-j*.31}))
  }
 }
 return dots
}

// Animate at screen resolution without invalidating the cartographic tiles.
let flowCanvas970,flowPhase997=0,flowLast997=0,flowMap129=null,flowResume129=0;
function bindFlow129(){if(!atlas7||flowMap129===atlas7)return;flowMap129=atlas7;atlas7.on('movestart',hideFlow997);atlas7.on('move',hideFlow997);atlas7.on('moveend',()=>{flowResume129=performance.now()+180;hideFlow997()});}
function hideFlow997(){if(flowCanvas970)flowCanvas970.hidden=true;flowLast997=0}
function drawFlow970(){
 if(document.hidden||!live7||fight7||!ready7||!atlas7||!mapLinks950.length||atlas7.getZoom()<14.6){
  if(flowCanvas970&&!flowCanvas970.hidden)hideFlow997();
  return
 }
 bindFlow129();
 const q=window.ucPerf946?.effective()||'medium',now=performance.now();
 if(atlas7.isMoving()||now<flowResume129){hideFlow997();return}
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(flowLast997&&now-flowLast997<(q==='low'?95:q==='medium'?48:30))return;
 if(flowLast997&&!still)flowPhase997=(flowPhase997+Math.min(now-flowLast997,180)/3000)%1;
 flowLast997=now;
 const host=atlas7.getCanvasContainer(),map=atlas7.getCanvas();
 if(!flowCanvas970||flowCanvas970.parentNode!==host){
  flowCanvas970=document.createElement('canvas');
  flowCanvas970.style.cssText='position:absolute;inset:0;pointer-events:none;width:100%;height:100%';
  flowCanvas970.setAttribute('aria-hidden','true');map.after(flowCanvas970)
 }
 const c=flowCanvas970,w=map.clientWidth,h=map.clientHeight;
 if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;
 const ctx=c.getContext('2d');if(!ctx)return;
 c.hidden=false;ctx.clearRect(0,0,w,h);
 const dots=flow970(mapLinks950,q,flowPhase997);
 for(const d of dots){
  const {x,y}=atlas7.project(d.geometry.coordinates),{t,r,opacity}=d.properties;
  if(x<0||x>w||y<0||y>h)continue;
  ctx.fillStyle=t;ctx.globalAlpha=.28*opacity;
  ctx.beginPath();ctx.arc(x,y,r*2.35,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=opacity;ctx.beginPath();ctx.arc(x,y,r*1.13,0,Math.PI*2);ctx.fill();
  if(r===4){ctx.fillStyle='white';ctx.beginPath();ctx.arc(x,y,1.7,0,Math.PI*2);ctx.fill()}
 }
}

// Cyclic axial neighbors. Consecutive vertices share the third edge.
function triangles145(k,team,preview=false){
 const cells=state8.energyCells||state8.cells,center=cells[k],out=[];
 if(team<0||(!preview&&center?.owner!==team))return out;
 const [q,r]=k.split(':').map(Number);
 const ring=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]].map(([x,y])=>(q+x)+':'+(r+y));
 for(let i=0;i<6;i++){
  const a=ring[i],b=ring[(i+1)%6],u=cells[a],v=cells[b];
  if(u?.owner!==team||v?.owner!==team)continue;
  const sum=(preview?1:Number(center.level))+Number(u.level)+Number(v.level);
  out.push({a,b,rate:2*Math.min(5,1+Math.floor((sum-3)/6))})
 }
 return out
}

function fieldsPanel145(host){
 const api=window.ucOnline91,uid=api?.profile?.()?.id;
 if(!window.onlineMode91||!uid||!api.fields145)return;
 const tr=(it,en)=>document.documentElement.lang==='en'?en:it;
 const el=(tag,label='')=>{const e=document.createElement(tag);e.textContent=label;return e};
 const box=el('section'),info=el('small'),meter=el('progress'),button=el('button'),notice=el('small'),help=el('details');
 box.translate=false;box.className='fields145';
 notice.setAttribute('role','status');
 meter.setAttribute('aria-label',tr('Deposito titanio','Titanium storage'));
 help.append(el('summary',tr('Produzione dei campi','Field production')),el('small',tr(
 'Tre torri alleate adiacenti a coppie formano un campo. Livello medio arrotondato per difetto: 1–2, 3–4, 5–6, 7–8, 9–10 → 2, 4, 6, 8, 10 Ti/h. Un terzo per torre posseduta. Contano le cinque quote migliori, anche a gioco chiuso. Raccogli entro 12 ore di produzione per liberare spazio. Le frazioni restano.',
 'Three mutually adjacent allied towers form a field. Average level rounded down: 1–2, 3–4, 5–6, 7–8, 9–10 → 2, 4, 6, 8, 10 Ti/h. One third per owned tower. Your five best shares accrue even while away. Collect within 12 production hours to free space. Fractions carry over.')));
 box.append(el('strong',tr('△ Campi energetici','△ Energy fields')),info,meter,button,notice,help);host.append(box);
 let busy=false;
 async function update(claim=false){
  if(busy||!box.isConnected||!window.onlineMode91||api.profile()?.id!==uid)return;
  busy=true;button.disabled=true;
  try{
   const r=await api.fields145(claim);
   if(!box.isConnected||api.profile()?.id!==uid)return;
   info.textContent=tr('Attivi','Active')+' '+r.active+'/5 · '+r.rate.toLocaleString(document.documentElement.lang)+' Ti/h · '+r.available+'/'+r.capacity+' Ti';
   meter.max=Math.max(1,r.capacity);meter.value=r.available;
   button.textContent=tr('Raccogli ','Collect ')+r.available+' Ti';button.disabled=!r.available;
   notice.textContent=r.paid?'+'+r.paid+' Ti':'';
   if(claim&&r.paid&&box.closest('.coreOverview141'))openProgress98('core');
   button.onclick=()=>update(true)
  }catch{
   info.textContent=tr('Deposito non disponibile','Storage unavailable');meter.value=0;
   button.textContent=tr('Aggiorna','Refresh');button.disabled=false;button.onclick=()=>update()
  }finally{busy=false}
 }
 update();
 const timer=setInterval(()=>{if(!box.isConnected||!panel92.open)clearInterval(timer);else if(!document.hidden)update()},60000);
 return ()=>update()
}
