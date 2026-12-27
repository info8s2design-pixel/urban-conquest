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
 const dots=[],count=Math.min(lines.length,{ultra:56,high:32,medium:14}[q]||14);
 for(let i=0;i<count;i++){
  const line=lines[i],[a,b]=line.geometry.coordinates;
  for(let j=0;j<3;j++){
   const u=(t+i*.13+1-j*.054)%1;
   dots.push(feat7('Point',[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],{t:line.properties.t,r:4-j,opacity:.98-j*.31}))
  }
 }
 return dots
}

// Animate at screen resolution without invalidating the cartographic tiles.
let flowCanvas970,flowMap997=null,flowResume997=0,flowPaused997=false,flowPhase997=0,flowLast997=0;
function hideFlow997(){if(flowCanvas970)flowCanvas970.hidden=true;flowPaused997=true;flowLast997=0}
function bindFlow997(){
 if(!atlas7||flowMap997===atlas7)return;
 flowMap997=atlas7;
 atlas7.on('movestart',hideFlow997);
 atlas7.on('move',hideFlow997);
 atlas7.on('moveend',()=>{flowResume997=performance.now()+180;hideFlow997()});
}
function drawFlow970(){
 if(document.hidden||!live7||fight7||!ready7){if(flowCanvas970&&!flowCanvas970.hidden)hideFlow997();return}
 bindFlow997();
 if(atlas7&&(atlas7.isMoving()||performance.now()<flowResume997)){hideFlow997();return}

 const q=window.ucPerf946?.effective()||'medium';
 const on=ready7&&atlas7&&live7&&!document.hidden&&!fight7&&!window.ucPerf946?.reduced()&&q!=='low'&&atlas7.getZoom()>=16.5&&mapLinks950.length>0;
 if(!on){hideFlow997();return}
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
 const now=performance.now();if(!flowPaused997&&flowLast997)flowPhase997=(flowPhase997+Math.min(now-flowLast997,100)/3000)%1;flowPaused997=false;flowLast997=now;
 const dots=flow970(mapLinks950,q,flowPhase997);
 for(const d of dots){
  const {x,y}=atlas7.project(d.geometry.coordinates),{t,r,opacity}=d.properties;
  if(x<0||x>w||y<0||y>h)continue;
  ctx.fillStyle=t;ctx.globalAlpha=.2*opacity;
  ctx.beginPath();ctx.arc(x,y,r*1.9,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=opacity;ctx.beginPath();ctx.arc(x,y,r*.88,0,Math.PI*2);ctx.fill();
  if(r===4){ctx.fillStyle='white';ctx.beginPath();ctx.arc(x,y,1.7,0,Math.PI*2);ctx.fill()}
 }
}
