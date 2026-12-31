const W7=id=>document.getElementById(id)
let atlas7=null,watch7=null,fix7=null,track7=true,goal7=null,turn7=0,gridOn7=true,live7=false,ready7=false,armed7=false,fight7=null,stamp7=0,raf7=0,serial7=0,won7={}
try{won7=JSON.parse(localStorage.getItem('uc.win7'))||{}}catch{}
const rad7=Math.PI/180,dist7=(a,b)=>6371008.8*2*Math.asin(Math.min(1,Math.sqrt(Math.sin((b[1]-a[1])*rad7/2)**2+Math.cos(a[1]*rad7)*Math.cos(b[1]*rad7)*Math.sin((b[0]-a[0])*rad7/2)**2)))
// Visual motion only. Raw fixes remain authoritative for map range, GPS and server actions.
function avatarMotion152(){
 let base=null,prev=null,heading=Math.PI,movingUntil=0,from=null,target=null,start=0,duration=0;
 const mix=(a,b,t)=>[a[0]+(((b[0]-a[0]+540)%360)-180)*t,a[1]+(b[1]-a[1])*t];
 function point(now){
  if(!target)return null;
  const t=duration?Math.max(0,Math.min(1,(now-start)/duration)):1;
  return mix(from,target,t*t*(3-2*t))
 }
 function reset(){base=prev=from=target=null;heading=Math.PI;movingUntil=start=duration=0}
 function accept(c,t,now){
  const xy=[c.longitude,c.latitude],acc=c.accuracy;
  if(!base){base=prev={xy,acc,t};from=target=xy;start=now;return}
  const dt=(t-prev.t)/1000, speed=c.speed, known=Number.isFinite(speed)&&speed>=0;
  if(dt>15||acc>25||prev.acc>25){base=prev={xy,acc,t};movingUntil=0;from=target=xy;duration=0;return}
  const step=dist7(prev.xy,xy),elapsed=(t-base.t)/1000;
  const d=dist7(base.xy,xy),threshold=Math.max(3,Math.max(acc,base.acc)*.85);
  const walking=known?speed>=.55&&speed<=3.5:elapsed>0&&elapsed<=15&&d>=threshold&&d/elapsed>=.45&&d/elapsed<=3.5;
  if(walking&&d>=Math.max(1.5,known?acc*.35:threshold)&&step<=Math.max(8,dt*4+acc)){
   const dx=(((xy[0]-base.xy[0]+540)%360)-180)*Math.cos(xy[1]*rad7),dy=xy[1]-base.xy[1];
   heading=Math.atan2(dx,-dy);movingUntil=now+Math.min(2400,Math.max(1100,dt*1200));base={xy,acc,t};
  }else if((known&&(speed<.35||speed>3.5))||elapsed>15){base={xy,acc,t};movingUntil=0}
  // Visual interpolation only, with bounded lag. Never change the actual GPS fix.
  from=point(now)||xy;target=xy;start=now;duration=step>Math.max(15,acc*2)?0:Math.min(450,Math.max(160,dt*350));
  prev={xy,acc,t};
 }
 return {accept,reset,point,moving:now=>now<movingUntil,angle:bearing=>heading+bearing*rad7};
}
const motion152=avatarMotion152();
window.avatarMotion152=motion152;
window.avatarAngle152=()=>{
 if(atlas7&&fix7&&flight166&&goal7&&manual83&&!fight7){
  const origin=atlas7.project(motion152.point(performance.now())||fix7.xy);
  const target=atlas7.project(flight166.to),dx=target.x-origin.x,dy=target.y-origin.y;
  if(Math.hypot(dx,dy)>1)return Math.atan2(dx,dy/0.82)
 }
 return motion152.angle(atlas7?.getBearing()||0)
};
window.avatarLocate152=()=>locate7();
window.avatarFlying174=()=>!!flight166?.raf||!!atlas7?.isMoving();
function info7(t){W7('notice7').classList.remove('detail132');W7('notice7').textContent=t}
function source7(name,features){if(atlas7&&atlas7.getSource(name))atlas7.getSource(name).setData({type:'FeatureCollection',features})}
function feat7(type,coordinates,properties={}){return {type:'Feature',geometry:{type,coordinates},properties}}
function ring7(c,r,n){let arr=[];for(let i=0;i<n;i++){let a=Math.PI*2*i/n;arr.push([c[0]+r*Math.sin(a)/111195/Math.cos(c[1]*rad7),c[1]+r*Math.cos(a)/111195])}arr.push(arr[0]);return arr}
function style7(){
 const layers=[{id:'sky',type:'background',paint:{'background-color':'#14252e'}}]
 function lay(id,type,source,paint,extra={}){layers.push({id,type,source:'planet','source-layer':source,paint,...extra})}
 const line=(id,source,c,w,extra={})=>lay(id,'line',source,{'line-color':c,'line-width':w},extra)
 lay('land','fill','landcover',{'fill-color':'#263d43','fill-opacity':.78})
 lay('park','fill','park',{'fill-color':'#294a41','fill-opacity':.7})
 lay('water','fill','water',{'fill-color':'#193d50'})
 line('streams','waterway','#487487',2)
 const major=['match',['get','class'],['motorway','primary','trunk','secondary'],1.55,['service','path','track'],.36,1]
 const width=n=>['interpolate',['exponential',1.8],['zoom'],12,['*',.65*n,major],16,['*',5*n,major],19,['*',28*n,major]]
 const roadFilter=['all',['==',['geometry-type'],'LineString'],['!=',['get','class'],'rail'],['!=',['get','brunnel'],'tunnel']]
 lay('roadGlow95','line','transportation',{'line-color':'#88c4dc','line-width':width(2.4),'line-opacity':.12,'line-blur':3},{minzoom:14,filter:roadFilter})
 line('outer','transportation','#496576',width(1.38),{filter:roadFilter})
 line('roads','transportation',['match',['get','class'],['primary','secondary','trunk','motorway'],'#97aeb9',['path','service','track'],'#677b83','#859da8'],width(1),{filter:roadFilter})
 line('rail','transportation','#88735f',1.5,{filter:['==',['get','class'],'rail']})
 lay('tunnels','line','transportation',{'line-color':'#566675','line-width':1.4,'line-dasharray':[2,3]},{filter:['==',['get','brunnel'],'tunnel']})
 lay('plots','fill','building',{'fill-color':'#344653'}, {minzoom:13})
 line('footprints','building','#617b8c',.72,{minzoom:14})
 const height=['max',0,['to-number',['get','render_height'],7]]
 lay('blocks','fill-extrusion','building',{'fill-extrusion-color':['interpolate',['linear'],height,0,'#41494f',11,'#535e65',25,'#626d74',43,'#717c83',75,'#89949b'],'fill-extrusion-height':height,'fill-extrusion-base':['max',0,['to-number',['get','render_min_height'],0]],'fill-extrusion-opacity':1,'fill-extrusion-vertical-gradient':true},{minzoom:14,filter:['!=',['get','hide_3d'],true]})
 lay('names','symbol','transportation_name',{'text-color':'#e4edf4','text-halo-color':'#080a0e','text-halo-width':1.6},{minzoom:14,layout:{'symbol-placement':'line','text-field':['coalesce',['get','name:it'],['get','name'],''],'text-font':['Noto Sans Regular'],'text-size':['interpolate',['linear'],['zoom'],14,11,17,13,19,15],'text-pitch-alignment':'viewport','symbol-spacing':320}})
 lay('places','symbol','place',{'text-color':'#e0e9f1','text-halo-color':'#080a0e','text-halo-width':2},{maxzoom:15,layout:{'text-field':['coalesce',['get','name:it'],['get','name'],''],'text-font':['Noto Sans Regular'],'text-size':14}})
 return {version:8,light:{anchor:'viewport',color:'#e0e9ff',intensity:.78,position:[1.2,225,38]},glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',sources:{planet:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},layers}
}
function grid7(){grid8()}
function flip7(){gridOn7=!gridOn7;grid7();pin7();W7('grid7').style.color=gridOn7?'cyan':'white'}
function pitch7(){let flat=atlas7.getPitch()>15;if(ready7)atlas7.setLayoutProperty('spires8','visibility',flat?'none':'visible');atlas7.easeTo({pitch:flat?0:52});W7('tilt7').textContent=flat?'3D':'2D';if(ready7){atlas7.setLayoutProperty('blocks','visibility',flat?'none':'visible');applyMapStyle950(flat?0:52)}}
function setup7(){
 ready7=true
 for(let id of ['sectors','range','player','target','selected97','capture97'])atlas7.addSource(id,{type:'geojson',data:{type:'FeatureCollection',features:[]}})
 const layer=(id,type,source,paint,before)=>atlas7.addLayer({id,type,source,paint},before)
 layer('control','fill','sectors',{'fill-color':['get','t'],'fill-opacity':['get','alpha']},'blocks')
 layer('sectorGlow97','line','sectors',{'line-color':['get','t'],'line-width':5,'line-opacity':['case',['get','claimed'],.5,0],'line-blur':3},'blocks')
 layer('borders','line','sectors',{'line-color':['get','t'],'line-width':['case',['get','claimed'],2.2,1.05],'line-opacity':['case',['get','claimed'],.95,.32]},'blocks')
 layer('aura','fill','range',{'fill-color':'#17191e','fill-opacity':0})
 layer('edge95','line','range',{'line-color':'#fff','line-width':8,'line-blur':6,'line-opacity':.68})
 layer('radius','line','range',{'line-color':'#191b20','line-width':2.6})
 layer('playerHalo97','circle','player',{'circle-color':colors[faction],'circle-radius':19,'circle-opacity':.23,'circle-blur':.6})
 layer('track','circle','player',{'circle-color':colors[faction],'circle-radius':8,'circle-stroke-width':3,'circle-stroke-color':'white'})
 layer('selectedFill97','fill','selected97',{'fill-color':['get','t'],'fill-opacity':.16})
 layer('selectedGlow128','line','selected97',{'line-color':['get','t'],'line-width':10,'line-blur':7,'line-opacity':.6})
 layer('selectedGlow129','line','selected97',{'line-color':['get','t'],'line-width':7,'line-opacity':.42,'line-blur':3})
 layer('selectedEdge97','line','selected97',{'line-color':['get','t'],'line-width':3.5,'line-opacity':1})
 layer('captureWave97','circle','capture97',{'circle-radius':20,'circle-color':'#fff','circle-opacity':0,'circle-stroke-width':3,'circle-stroke-color':['get','t'],'circle-stroke-opacity':.9})
 atlas7.on('render',()=>{if(flight166&&!flight166.raf)draw166()})
 setup8();setupSupply956();window.ucLandmarks980?.setup(atlas7);applyMapStyle950();if(fix7&&!goal7)nearby83();pin7();atlas7.on('moveend',settleMap1003)
}
function check7(){
 if(!ready7||!atlas7.isSourceLoaded('planet'))return
 let hits=atlas7.queryRenderedFeatures({layers:['roads','plots','streams','water']})
 W7('flag7').hidden=hits.length>0;W7('flag7').textContent=hits.length?'':'Cartografia non disponibile in questa vista'
}
let mapSettle1003=0,mapRefresh1003=false;
function mapMoving1003(){return !!atlas7?.isMoving()}
function settleMap1003(){
 clearTimeout(mapSettle1003);
 mapSettle1003=setTimeout(()=>{
  if(!live7||!ready7)return;
  if(mapMoving1003()){settleMap1003();return}
  grid8();rebuild8();renderSupply956();window.ucLandmarks980?.render();
  if(mapRefresh1003){mapRefresh1003=false;refreshOnline91()}
 },120)
}
function locate7(){
 if(!live7||!fix7||!atlas7)return
 const pt=atlas7.project(motion152.point(performance.now())||fix7.xy);W7('avatar7').style.transform='translate('+pt.x+'px,'+pt.y+'px)'
 if(!flight166){
  ensureDrone173();
  explorer166.hidden=!!fight7;
  explorer166.style.transform='translate3d('+(pt.x+34)+'px,'+(pt.y+31)+'px,0)'
 }
}
function selected128(){
 const key=goal7?.sector,owner=key?owner8(key):-1;
 source7('selected97',key&&gridOn7?[feat7('Polygon',[hex97(key)],{t:colors[owner]||'#fff'})]:[])
}
function pin7(){
 if(!ready7)return
 source7('range',fix7?[feat7('Polygon',[ring7(fix7.xy,40,64)])]:[])
 source7('player',fix7?[feat7('Point',fix7.xy)]:[])
 if(!fix7||!goal7)hide166();
 else if(flight166&&flight166.lastFix190!==fix7.t){
  // Only count independent fixes. A redraw or isolated GPS jump cannot recall the drone.
  const f=flight166;
  f.lastFix190=fix7.t;
  const outside=dist7(fix7.xy,f.to)>range166()+Math.min(fix7.acc,20);
  f.outside190=outside&&fresh7()?(f.outside190||0)+1:0;
  if(f.outside190>=3){goal7=null;hide166();manual83=false;flash8(document.documentElement.lang==='en'?'Drone out of range':'Drone fuori portata')}
 }
 selected128()
 locate7()
}
function hideGPSStartup9461(){W7('gpsStartup9461').hidden=true}
function revealMap979(token){
 if(W7('gpsStartup9461').hidden)return;
 W7('gpsStartupStatus9461').textContent='Posizione acquisita · Caricamento mappa…';
 let done=false;const finish=()=>{if(done)return;done=true;clearTimeout(timer);atlas7?.off('idle',finish);if(token===serial7&&live7&&fix7){hideGPSStartup9461();atlas7?.resize();if(window.onlineMode91)refreshOnline91();window.ucSound936?.welcome()}};
 const timer=setTimeout(finish,4500);atlas7.once('idle',finish);
}
function showGPSStartup9461(){W7('gpsStartupStatus9461').textContent='Ricerca del segnale satellitare…';W7('gpsStartup9461').hidden=false}
function cancelGPSStartup9461(){if(watch7!==null)stop7();hideGPSStartup9461();if(atlas7&&!fix7)atlas7.jumpTo({center:[0,20],zoom:2,pitch:0,bearing:0});remember81();info7('Esplora la mappa · Attiva GPS per giocare.')}
let lost174=null,retry174=0,lastRecovery174=-Infinity;
function notice174(){
 const flag=W7('flag7');flag.hidden=false;
 flag.textContent=document.documentElement.lang==='en'?'Graphics interrupted · Restoring map…':'Grafica interrotta · Ripristino mappa…'
}
function recover174(){
 clearTimeout(retry174);
 if(!live7||document.hidden||!atlas7)return;
 if(!lost174){
  atlas7.resize();atlas7.triggerRepaint();
  if(ready7)settleMap1003();
  return
 }
 const old=lost174;
 if(old!==atlas7)return;
 if(fight7||starting151){retry174=setTimeout(recover174,3000);return}
 const wait=15000-(performance.now()-lastRecovery174);
 if(wait>0){retry174=setTimeout(recover174,wait);return}
 lastRecovery174=performance.now();
 const view={center:old.getCenter().toArray(),zoom:old.getZoom(),pitch:old.getPitch(),bearing:old.getBearing()};
 ready7=false;lost174=null;
 clearTimeout(mapSettle1003);clearTimeout(window.geoSync925);
 window.ucLandmarks980?.reset();
 try{old.remove()}catch(err){console.warn('Map cleanup',err)}
 atlas7=null;mapTower967=null;
 signature8=gridState8=supplySignature956='';supplyRenderAt958=0;
 W7('world').classList.remove('mapMoving1003');
 createMap174(view)
}
function watchMap174(map){
 map.on('webglcontextlost',()=>{
  if(map!==atlas7)return;
  console.warn('Urban Conquest: map WebGL context lost');
  lost174=map;ready7=false;notice174();
  clearTimeout(retry174);retry174=setTimeout(recover174,5000)
 });
 map.on('webglcontextrestored',()=>{
  if(lost174!==map)return;
  clearTimeout(retry174);retry174=setTimeout(recover174,100)
 })
}
function wake174(){
 if(!live7||document.hidden)return;
 clearTimeout(retry174);retry174=setTimeout(recover174,180)
}
window.addEventListener('pageshow',wake174);
window.addEventListener('focus',wake174);
document.addEventListener('visibilitychange',wake174);
function enter7(){
 theme95();change6(0);live7=true;P6.hidden=true;W7('world').hidden=false
 read7();if(atlas7){if(lost174)wake174();else{atlas7.resize();rebuild8()}return}
 createMap174()
}
function createMap174(view={}){
 try{
 atlas7=new maplibregl.Map({container:'atlas',style:style7(),center:[0,20],zoom:2,minZoom:2,maxZoom:20,pitch:0,bearing:0,attributionControl:false,renderWorldCopies:true,fadeDuration:0,...view})
 watchMap174(atlas7)
 atlas7.on('load',()=>{if(!lost174){setup7();settleMap1003()}});atlas7.on('idle',check7);atlas7.on('move',locate7)
 atlas7.on('movestart',()=>{clearTimeout(mapSettle1003);W7('world').classList.add('mapMoving1003')});atlas7.on('moveend',()=>{W7('world').classList.remove('mapMoving1003');settleMap1003()});
 atlas7.on('dragstart',pause82);atlas7.on('zoomstart',e=>{if(e.originalEvent)pause82()})
 atlas7.on('dragend',pause82)
 atlas7.on('moveend',()=>{clearTimeout(window.geoSync925);if(window.onlineMode91)window.geoSync925=setTimeout(refreshOnline91,900)})
 atlas7.on('click',e=>{if(fight7)return;const drop=atlas7.getLayer('supplyIcon956')&&atlas7.queryRenderedFeatures(e.point,{layers:['supplyIcon956']})[0];
   if(drop?.properties?.key){
     const tower=state8.cells[drop.properties.key];
     if(tower&&atlas7.project(tower.xy).dist(e.point)<=12){
       const sector=drop.properties.key;
       return target7({sector,name:tower.name,xy:tower.xy,key:tower.xy.map(n=>n.toFixed(5)).join(',')})
     }
     if(canCollect168(drop.properties.key))hide166();
     return openSupply956(drop.properties.key)
   }
   const sector=mapTower967?.pick169(e.point)||
     (atlas7.getLayer('spires8')&&atlas7.queryRenderedFeatures(e.point,{layers:['spires8']})[0]?.properties?.sector967);
   const cell=sector&&state8.cells[sector];
   if(cell)return target7({sector,name:cell.name,xy:cell.xy,key:cell.xy.map(n=>n.toFixed(5)).join(',')});
   const xy=e.lngLat.toArray(),key=key8(xy);
   const target=all8(xy).find(p=>p.sector===key);
   if(target)return target7(target,xy);
   target7({name:'Punto osservato',xy,inspect:true})
 })
 atlas7.on('error',e=>{console.warn(e.error);W7('flag7').hidden=false;W7('flag7').textContent='Dati parziali · Controlla la rete'})
 }catch(e){info7('La mappa richiede WebGL. Aggiorna il browser o Android System WebView.');console.error(e)}
}
function poi7(){
 if(!ready7)return []
 let list=[],seen=new Set()
 for(let f of atlas7.querySourceFeatures('planet',{sourceLayer:'poi'})){
  let p=f.properties,n=p['name:it']||p.name
  if(!n||f.geometry.type!=='Point'||!['artwork','monument','memorial','fountain','statue','museum','library','viewpoint','attraction'].includes(p.subclass||p.class))continue
  let xy=f.geometry.coordinates,key=xy.map(v=>v.toFixed(5)).join(',')
  if(seen.has(key))continue;seen.add(key);list.push({name:n,xy,key})
 }
 return list
}
function near7(){
 let center=atlas7.getCenter().toArray(),list=poi7().map(p=>({...p,dist:dist7(center,p.xy)})).filter(p=>p.dist<1200).sort((a,b)=>a.dist-b.dist).slice(0,12)
 if(!list.length){info7('Nessun obiettivo mappato vicino al centro. Prova lo zoom o attiva il GPS.');return}
 let t=list[turn7++%list.length];if(target7(t)===false)return;pause82();atlas7.easeTo({center:t.xy})
}
function sectorName94(p){
 if(!/^Settore\s+-?\d+\s*[:·]\s*-?\d+$/i.test(p.name))return p.name
 if(window.onlineMode91&&!onlineReady91)return 'Settore in verifica'
 const o=owner8(p.sector)
 return o<0?'Settore neutrale':o===faction?'Settore alleato':'Settore nemico'
}
const pcGPS164=/Windows NT|Macintosh|X11|CrOS/i.test(navigator.userAgent)&&!/Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(navigator.userAgent)&&!(/Macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
const accuracy164=pcGPS164?150:40,age164=pcGPS164?120000:30000;
function gpsBlock94(){
 const tr=(it,en)=>document.documentElement.lang==='en'?en:it;
 if(!fix7)return watch7===null?tr('Attiva il GPS','Enable GPS'):tr('Ricerca GPS…','Acquiring GPS…');
 if(fix7.speed>=2.8)return tr('Fermati per giocare','Stand still to play');
 if(!Number.isFinite(fix7.t)||Date.now()-fix7.t>=age164||Date.now()-fix7.t< -5000)return tr('Posizione GPS scaduta · Aggiornamento…','GPS fix expired · Refreshing…');
 if(!(fix7.acc>0&&fix7.acc<=accuracy164))return tr('GPS poco preciso','GPS accuracy too low')+' · ±'+Math.ceil(fix7.acc)+' m / '+accuracy164+' m';
 return fresh7()?'':tr('GPS da verificare','GPS needs verification');
}
let lastDetail94=''
function sectorDetail94(){
 if(!goal7?.sector||fight7)return
 const k=goal7.sector,o=owner8(k),c=state8.cells[k],online=window.onlineMode91
 const inside=fix7&&key8(fix7.xy)===k
 const tr=(it,en)=>document.documentElement.lang==='en'?en:it;
 const status=!fresh7()?gpsBlock94():inside?tr('Sei nel settore','Inside sector'):online?tr('Fuori dal settore','Outside sector'):allowed7()?tr('Nel raggio di 40 m','Within 40 m'):tr('Fuori portata','Out of range')
 const detail=online&&!onlineReady91?tr('Verifica del controllo in corso…','Checking territory…'):
  (o<0?'Nucleo libero':label8(o)+(c?' · Torre LV '+c.level:' · Nucleo'))+' · '+status
 const name=sectorName94(goal7)
 W7('mission7').textContent=name;W7('mission7').title=name;W7('sectorCode97').textContent='ID '+k+' · '+(online?'ONLINE':'OFFLINE')
 if(detail!==lastDetail94){lastDetail94=detail;info7(detail);W7('notice7').classList.add('detail132')}
}
function remote171(t){
 return !!(fix7&&t&&dist7(fix7.xy,t.xy)>40&&(t.sector||key8(t.xy))!==key8(fix7.xy))
}
function target7(t,tap190){
 const en=document.documentElement.lang==='en';
 if(!fix7||dist7(fix7.xy,t.xy)>range166()){
  flash8(!fix7?(en?'Enable GPS':'Attiva il GPS'):(en?'Drone out of range':'Drone fuori portata')+' · '+range166()+' m · Shop › '+(en?'Devices':'Dispositivi'));return false
 }
 goal7=t;
 if(remote171(t)&&(!tap190||dist7(fix7.xy,tap190)>40)){
  fly166(t.xy);pause82();
 }else hide166();
 manual83=true;pin7();lastDetail94='';W7('sectorCode97').textContent=''
 if(!t.sector){
  W7('mission7').textContent=t.name;W7('mission7').title=t.name
  info7('Solo ispezione. Seleziona un nucleo sulla mappa.')
 }
 read7()
}
let timer82
function syncFollow986(){const b=W7('follow83');if(b){b.dataset.follow=track7&&watch7!==null?'yes':'no';b.title=track7?'Segui GPS':'Torna alla posizione GPS'}const g=W7('explore986');if(g){g.dataset.active=String(!track7);g.setAttribute('aria-pressed',String(!track7))}}
function pause82(){clearTimeout(timer82);track7=false;syncFollow986()}
function explore986(){if(!atlas7||fight7)return;pause82();atlas7.stop();atlas7.easeTo({zoom:Math.min(atlas7.getZoom(),3),pitch:0,bearing:0});info7('Esplorazione globale · GPS reale invariato')}
function center7(){clearTimeout(timer82);if(!fix7){info7('Attiva il GPS per centrare la mappa sulla tua posizione.');return}track7=true;manual83=false;hide166();syncFollow986();atlas7.easeTo({center:fix7.xy,zoom:17.3});if(!fight7)nearby83()}
function fresh7(){return !!fix7&&Number.isFinite(fix7.t)&&Date.now()-fix7.t>=-5000&&Date.now()-fix7.t<age164&&fix7.acc>0&&fix7.acc<=accuracy164&&(fix7.speed==null||(fix7.speed>=0&&fix7.speed<2.8))}
function allowed7(){return fresh7()&&goal7&&!goal7.inspect&&(dist7(fix7.xy,goal7.xy)<=40||goal7.sector===key8(fix7.xy))}
function theme95(selected=faction){
 const root=document.documentElement.style,i=Number.isInteger(selected)&&selected>=0&&selected<colors.length?selected:0;
 root.setProperty('--team',colors[i]);root.setProperty('--a',colors[i]);root.setProperty('--hue96',[-87,91,-125,0][i]+'deg');
 root.setProperty('--face',[7.4,36,64.6,94][i]+'%');
 document.documentElement.dataset.faction944=teams[i];if(typeof applyMapStyle950==='function'&&ready7)applyMapStyle950();
}
function header95(){
 const online=window.onlineMode91,p=online?window.ucOnline91?.profile():null
 const xp=online?(p?.xp??0):d.w*100
 const level=online?(p?.level??1):Math.floor(xp/300)+1
 W7('faction81').textContent=teams[faction]
 const bar=W7('level95')
 bar.firstChild.textContent='LV '+level+(typeof agentRank953==='function'?' · '+agentRank953(level)[1]:'')
 bar.querySelector('b').style.width=(online?(xp%1000)/10:(xp%300)/3)+'%'
 bar.title=xp+' XP';if(typeof syncAgentRank953==='function')syncAgentRank953(level,faction,online?p?.id:'local')
}
function read7(){
 syncSectorPanel931();renderTactical948();renderSupply956();window.ucLandmarks980?.render();
 if(!goal7?.sector)W7('sectorCode97').textContent='';
 header95()
 sectorDetail94()
 syncFollow986();
 W7('mode7').style.color=fix7?(fix7.acc<=15?'#49fa94':fix7.acc<=25?'#a3e635':fix7.acc<=50?'#facc15':'#ff614f'):'';
 W7('mode7').textContent=fix7?'±'+Math.ceil(fix7.acc)+' m':watch7!==null?'Ricerca…':'';
 W7('gps7').dataset.quality=fix7?(fresh7()?'good':'weak'):'none';W7('gps7').title=gpsBlock94()||'GPS pronto per giocare'
 W7('range7').textContent=goal7&&fix7?Math.round(dist7(fix7.xy,goal7.xy)).toLocaleString('it')+' m':''
 let b=W7('pick7');b.hidden=!goal7||goal7.inspect||!!fight7
 if(!b.hidden){b.disabled=!allowed7();b.textContent=!fresh7()?'Serve GPS recente e preciso (≤40 m)':!allowed7()?'Fuori raggio · 40 m':won7[goal7.key]?'Obiettivo conquistato':'Conquista';if(won7[goal7.key])b.disabled=true}
 read8()
}

function gps7(){
 if(watch7!==null){stop7();return}
 if(!navigator.geolocation||!isSecureContext||!atlas7){hideGPSStartup9461();info7('Per il GPS usa l’APK o apri il gioco via HTTPS con mappa disponibile.');return}
 if(!fix7&&!fight7)showGPSStartup9461();
 let token=++serial7;track7=true;manual83=false;W7('gpsText95').textContent='Ferma GPS';info7('Consenti la posizione precisa. Muovere la mappa non sposta il giocatore.')
 let accept=p=>{
  if(token!==serial7||!live7||document.hidden)return
  if(fix7&&p.timestamp<=fix7.t)return
  let c=p.coords
  if(![c.latitude,c.longitude,c.accuracy,p.timestamp].every(Number.isFinite)||c.accuracy<=0||c.longitude< -180||c.longitude>=180)return;
  if(Math.abs(c.latitude)>85.05){stop7();info7('Latitudine fuori dalla copertura della mappa.');return}
  let first=!fix7;motion152.accept(c,p.timestamp,performance.now());
  fix7={xy:[c.longitude,c.latitude],acc:c.accuracy,t:p.timestamp,speed:c.speed};trackWalk922(fix7)
  if(first){W7('avatar7').hidden=false;W7('avatar7').appendChild(V.querySelector('canvas')||document.createElement('span'));if(window.rigMode7)window.rigMode7(true);if(track7)atlas7.jumpTo({center:fix7.xy,zoom:17.25,pitch:52,bearing:0});revealMap979(token)
   info7(window.onlineMode91?'Entra in un settore neutrale per conquistarlo.':'Gioca nel tuo settore o entro 40 m dal nucleo.')}
  else if(track7&&c.accuracy<=accuracy164&&dist7(atlas7.getCenter().toArray(),fix7.xy)>Math.max(3,Math.min(10,c.accuracy*.25)))atlas7.easeTo({center:fix7.xy,duration:380})
  if(!fight7&&!starting151&&!window.ucLandscape1014?.waiting('battle')&&(!goal7||(!manual83&&(goal7.inspect||goal7.sector!==key8(fix7.xy))))) nearby83();
  if(ready7&&!W7('radar8').hidden)list8();
 pin7();read7()
 }
 const retry=e=>{if(token!==serial7)return;if(e.code!==1){if(!W7('gpsStartup9461').hidden)W7('gpsStartupStatus9461').textContent='Segnale debole · Nuovo tentativo in corso. Puoi esplorare senza GPS.';if(!pcGPS164||!fresh7())info7('Segnale GPS debole. Riprovo automaticamente…');return}
 stop7();remember81();info7(e.code===1?'Posizione negata. Consenti il GPS preciso nelle impostazioni.':'Posizione non disponibile. Riprova all’aperto.')}
 const opts={enableHighAccuracy:true,maximumAge:0,timeout:18000}
 watch7=navigator.geolocation.watchPosition(accept,retry,opts)
 let pendingFix126=false;window.refreshGPS7=setInterval(()=>{if(!document.hidden&&!pendingFix126&&(!fix7||Date.now()-fix7.t>9500)){pendingFix126=true;navigator.geolocation.getCurrentPosition(p=>{pendingFix126=false;accept(p)},err=>{pendingFix126=false;retry(err)},{...opts,timeout:9000})}},11000)
 read7()
}
function stop7(){
 hideGPSStartup9461();W7('radar8').hidden=true;if(auto8)north8();
 clearTimeout(timer82);clearInterval(window.refreshGPS7);serial7++;if(watch7!==null)navigator.geolocation.clearWatch(watch7);watch7=null;fix7=null;motion152.reset();goal7=null;hide166();manual83=false;end7('GPS disattivato.');W7('mission7').textContent='Esplora la mappa'
 let v=W7('avatar7').querySelector('canvas');if(v)V.append(v);if(window.rigMode7)window.rigMode7(false);W7('avatar7').hidden=true
 W7('gpsText95').textContent='Attiva GPS';pin7();read7()
}
function leave7(){clearTimeout(mapSettle1003);mapRefresh1003=false;W7('world').classList.remove('mapMoving1003');stop7();live7=false;window.ucLandmarks980?.reset();W7('world').hidden=true;P6.hidden=false;stats6();change6(0);window.dispatchEvent(new Event('resize'))}
function visual96(id,art){
 const el=W7(id)
 el.classList.toggle('art96',art)
 Array.from(el.nextElementSibling.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(art===(i===0))))
 if(id==='stage')W7('note').textContent=art?'':'Trascina per ruotare il modello'
 else W7('help6').textContent=art?'':'Trascina per ruotare il personaggio'
 if(!art)window.dispatchEvent(new Event('resize'))
}
let rewardTimer96
function reward96(text){
 const panel=W7('reward96')
 panel.querySelector('span').textContent=text
 panel.hidden=false;clearTimeout(rewardTimer96)
 for(const i of panel.querySelectorAll('i'))i.remove()
 for(let n=0;n<18;n++){
  const i=document.createElement('i');i.style.setProperty('--deg',n*20+'deg');panel.appendChild(i)
 }
 rewardTimer96=setTimeout(()=>panel.hidden=true,2600)
}
function end7(msg){stopTower924();window.ucLandscape1014?.release('battle');if(fight7&&!fight7.online){const kind=msg.startsWith('Tentativi finiti')?'defeat':msg.startsWith('Settore conquistato')?null:'interrupted';if(kind)recordBattle952(kind,goal7?.sector,msg,0,0);}stopAim961();stopCamera914();W7('hit7').disabled=false;W7('arena96').hidden=true;W7('world').classList.remove('fight96');if(fight7)active81(0);fight7=null;cancelAnimationFrame(raf7);W7('gpsgame').hidden=true;W7('scan7').style.display='flex';info7(msg);read7()}
function play7(){
 if(window.onlineMode91){onlineAction913();return;}
 if(!allowed7()||fight7)return
 let tower=state8.cells[goal7.sector]
 if(tower&&tower.owner===faction)return strong8()
 if(goal7.sector&&owner8(goal7.sector)===faction){state8.cells[goal7.sector]={xy:goal7.xy,name:goal7.name,owner:faction,level:1};record83('capture',goal7.sector);recordBattle952('capture',goal7.sector,'Presidio alleato costruito',0,0);store8();signature8='';gridState8='';grid8();rebuild8();read7();info7('Presidio alleato · Torre LV 1 costruita');return}
 const selected=goal7.sector;
 if(!ucLandscape1014.request('battle',()=>{if(live7&&goal7?.sector===selected)play7();if(!fight7)ucLandscape1014.release('battle')}))return;
 let needed=2+(tower?.level||1)
 let rail=W7('rail7').querySelector('i');rail.style.left=(50-radius())+'%';rail.style.width=(2*radius())+'%'
 W7('arena96').hidden=false;W7('world').classList.add('fight96');W7('reward96').hidden=true;active81(1);const kit=window.shopKit116(),shots=ammo()+needed-3+kit.bonus.ammo;fight7={...kit,def117:ucDefense117.from((d.units117||[]).filter(x=>x.sector===goal7.sector)),initial116:shots,defense970:bonus970(goal7.sector)?.defense||0,n:shots,h:0,x:0,needed};W7('gpsgame').hidden=false;W7('scan7').style.display='none';W7('hit7').textContent='Fuoco · '+fight7.n;info7('Inquadra la torre e premi Fuoco.');read7();setupCombat924();startAim961();startPreferredCamera914()
}
function hit7(){
 if(window.ucLandscape1014?.blocked('battle'))return;
 if(fight7?.online)return fireOnline913();
 if(!fight7||Date.now()<stamp7)return
 if(!allowed7())return gpsNote151()
 stamp7=Date.now()+400;ucDefense117.shot(fight7);ucTactical116.fx(W7("arena96"),fight7.arsenal);let g=fight7;
 const hit=hybrid963Hit(aim961Angles(),Math.max(3,radius()/3),hybrid963Point(performance.now()-aim961.started,aim961.level))
 g.n--;ucDefense117.damage(g,hit)
 updateCombat924();impactCombat924(hit,g.h===g.needed);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const point=W7('arena96').querySelector('i')
 point.style.background=hit?'#8fffff':'#ff793d'
 point.animate?.([{opacity:1,transform:'scale(.4)'},{opacity:0,transform:'scale(2.6)'}],{duration:340})
 }
 W7('hit7').textContent='FUOCO · '+g.n
 if(g.h===g.needed){
 return win8()
 }else if(!g.n)end7('Tentativi finiti. Riprova.')
}
let starting151=false,paused151=false;
const tr151=(it,en)=>document.documentElement.lang==='en'?en:it;
function combatNote151(message){
 if(!fight7)return flash8(message);
 W7('combatFeedback938').textContent=message;
}
function gpsNote151(){
 combatNote151(tr151('Fuoco sospeso · Verifica GPS e settore','Fire paused · Check GPS and sector'))
}
function suspendGame(){
 if(fight7||starting151||window.ucLandscape1014?.waiting('battle')){
  paused151=true;
  if(fight7&&(cameraStream914||cameraPending914))fight7.resumeAR=true;
  if(fight7)stopCamera914();
  if(watch7!==null){
   clearInterval(window.refreshGPS7);clearTimeout(timer82);serial7++;
   navigator.geolocation.clearWatch(watch7);watch7=null;resume81=true;
   if(fix7)fix7={...fix7,t:0}
  }
  return
 }
 stopCamera914();if(live7&&watch7!==null){resume81=true;stop7();active81(0)}
}
function resumeGame151(){
 if(document.hidden||!live7)return;
 const paused=paused151;paused151=false;
 if(resume81&&watch7===null)gps7();
 if(fight7&&paused){
  if(fight7.online&&performance.now()-fight7.origin>=60000)return end7(tr151('Tempo esaurito','Time up'));
  if(!tower924)startTower924();
  if(fight7.resumeAR&&!cameraPending914&&!cameraStream914){fight7.resumeAR=false;toggleCamera914()}
 }
 if(window.onlineMode91&&!fight7&&!starting151)refreshOnline91()
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)resumeGame151()})
function back(){if(!W7('radar8').hidden){W7('radar8').hidden=true;return}if(live7)leave7();else if(!old6.hidden)closeBase6();else change6(0)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!cameraPending914&&(watch7!==null||fight7||starting151||window.ucLandscape1014?.waiting('battle')))suspendGame()})
setInterval(()=>{if(live7&&!document.hidden&&!fight7)read7()},1500)
const day8=()=>{let x=new Date();return [x.getFullYear(),String(x.getMonth()+1).padStart(2,"0"),String(x.getDate()).padStart(2,"0")].join("-")}
let state8={cells:{},collected:{},day:day8()},auto8=false,head8=null,last8=0,toast8,signature8='',radarList8=[],gridState8=''
try{let stored=JSON.parse(localStorage.getItem('uc.territory8'));if(stored&&stored.cells)state8=stored}catch{}
const paint8=n=>n<0?'#e1e9f4':colors[n]
const label8=n=>n<0?'Neutrale':teams[n]
function flash8(msg){clearTimeout(toast8);W7('noti8').hidden=false;W7('noti8').textContent=msg;toast8=setTimeout(()=>W7('noti8').hidden=true,3400)}
function store8(){if(window.onlineMode91)return;resetEnergy970();try{localStorage.setItem('uc.territory8',JSON.stringify(state8))}catch{flash8('Spazio insufficiente per salvare i territori')}}
const side8=61,earth8=6378137
function axial8(xy){
 const x=xy[0]*rad7*earth8/side8,z=Math.asinh(Math.tan(xy[1]*rad7))*earth8/side8
 let q0=Math.round(x/Math.sqrt(3)-z/3),r0=Math.round(z/1.5),dist=Infinity,cell
 for(let q=q0-1;q<=q0+1;q++)for(let r=r0-1;r<=r0+1;r++){
 let t=(x-(q+r/2)*Math.sqrt(3))**2+(z-r*1.5)**2
 if(t<dist){dist=t;cell=[q,r]}}
 return cell
}
const key8=xy=>axial8(xy).join(':')
function owner8(k){
 if(window.onlineMode91)return window.onlineCells91[k]?.owner??-1;
 if(state8.cells[k])return state8.cells[k].owner
 let [q,r]=k.split(':').map(Number),v=(Math.imul(q,73856093)^Math.imul(r,19349663))>>>0
 return v%7<3?-1:(v>>>6)%4
}
if(state8.grid!==82){
 const cells={},collected={}
 for(const [k,v] of Object.entries(state8.cells)){
  const id=key8(v.xy)
  if(cells[id]){const [q,r]=k.split(':').map(Number);cells[(q*2)+':'+(r*2)]=v}
  else cells[id]=v
  if(state8.collected?.[k])collected[id]=state8.collected[k]
 }
 state8={...state8,cells,collected,grid:82}
}
for(let [k,n] of Object.entries(won7)){
 let xy=k.split(',').map(Number)
 if(xy.length===2&&xy.every(Number.isFinite)&&n>=1&&n<=4){
 let cell=key8(xy);if(!state8.cells[cell])state8.cells[cell]={owner:n-1,xy,name:'Torre v0.7',level:1}
 }}
store8()
function all8(center=atlas7.getCenter().toArray()){
 let m=new Map()
 for(let p of poi7()){
  let key=key8(p.xy)
  if(!state8.cells[key]&&(!m.has(key)||p.key<m.get(key).key))m.set(key,{...p,sector:key})
 }
 for(let [sector,o] of Object.entries(state8.cells))m.set(sector,{name:o.name,xy:o.xy,key:o.xy.map(n=>n.toFixed(5)).join(','),sector})
 const [a,b]=axial8(center)
 for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
  const q=a+i-Math.round(j/2),r=b+j,sector=q+':'+r
  if(m.has(sector))continue
  const xy=[side8*Math.sqrt(3)*(q+r/2)/earth8/rad7,Math.atan(Math.sinh(1.5*side8*r/earth8))/rad7]
  if(Math.abs(xy[1])>85.05113)continue
  m.set(sector,{sector,xy,key:xy.map(n=>n.toFixed(5)).join(','),name:'Settore '+q+' · '+r})
 }
 return Array.from(m.values())
}
function targets8(center){
 return all8(center).map(p=>({...p,dist:dist7(center,p.xy)})).filter(p=>p.dist<1400).sort((a,b)=>a.dist-b.dist)
}
function hex97(k){
 const [q,r]=k.split(':').map(Number),x=side8*Math.sqrt(3)*(q+r*.5),y=1.5*side8*r,points=[];
 for(let h=0;h<6;h++)points.push([(x+side8*Math.sin(h*Math.PI/3))/earth8/rad7,Math.atan(Math.sinh((y+side8*Math.cos(h*Math.PI/3))/earth8))/rad7]);
 points.push(points[0]);return points;
}
let captureFrame97=0;
function wave97(xy){
 if(!ready7||!xy)return;
 cancelAnimationFrame(captureFrame97);source7('capture97',[feat7('Point',xy,{t:colors[faction]})]);
 const start=performance.now(),reduced=reduced932();
 function tick(now){const t=Math.min(1,(now-start)/(reduced?150:950));
 if(!live7||t>=1){source7('capture97',[]);return}
 atlas7.setPaintProperty('captureWave97','circle-radius',12+48*t);
 atlas7.setPaintProperty('captureWave97','circle-stroke-opacity',1-t);
 captureFrame97=requestAnimationFrame(tick)}
 captureFrame97=requestAnimationFrame(tick);
}
function grid8(){
 if(!ready7)return
 if(mapMoving1003()){settleMap1003();return}
 const c=atlas7.getCenter(),[a,b]=axial8(c.toArray()),data=[],paths=[],areas145=[]
 const fingerprint=[a,b,gridOn7,atlas7.getZoom()>14.6,Object.keys(state8.cells).length,signature8].join('|')
 if(fingerprint===gridState8)return
 gridState8=fingerprint
 if(gridOn7&&atlas7.getZoom()>14.6){
  const proj=(x,y)=>[x/earth8/rad7,Math.atan(Math.sinh(y/earth8))/rad7]
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
   let r=b+j,q=a+i-Math.round(j/2),x=side8*Math.sqrt(3)*(q+r*.5),y=1.5*side8*r,points=[],k=q+':'+r,own=owner8(k),tower=state8.cells[k]
   for(let h=0;h<6;h++)points.push(proj(x+side8*Math.sin(h*Math.PI/3),y+side8*Math.cos(h*Math.PI/3)))
   points.push(points[0])
   data.push(feat7('Polygon',[points],{t:own<0?'#abb9c5':paint8(own),alpha:tower?.15:own<0?.008:.032,claimed:!!tower}))
   if(tower&&window.onlineMode91)for(const {a:left,b:right} of triangles145(k,own)){
    if(k>=left||k>=right)continue;
    const u=state8.cells[left],v=state8.cells[right];
    if(u&&v)areas145.push(feat7('Polygon',[[tower.xy,u.xy,v.xy,tower.xy]],{t:paint8(own)}))
   }
   if(tower)for(let [dx,dy] of [[1,0],[0,1],[1,-1]]){
    const second=state8.cells[(q+dx)+':'+(r+dy)]
    if(second&&second.owner===own)paths.push(feat7('LineString',[tower.xy,second.xy],{t:paint8(own)}))
   }
  }
 }
 selected128();
 source7('sectors',data);source7('arcs8',paths);source7('fields145',areas145);
 // Budget the nearest links first, regardless of grid traversal order.
 const distance=line=>{const [p,q]=line.geometry.coordinates;return ((p[0]+q[0]-2*c.lng)*Math.cos(c.lat*rad7))**2+(p[1]+q[1]-2*c.lat)**2};
 mapLinks950=paths.slice().sort((x,y)=>distance(x)-distance(y));
}
let mapTower967=null;
function setupTowerLayer967(){
 if(!atlas7||mapTower967||typeof THREE==='undefined')return;
 const T=THREE;
 const layer={id:'realTowers967',type:'custom',renderingMode:'3d',
 onAdd(map,gl){this.map=map;this.camera=new T.Camera();this.scene=new T.Scene();this.renderer=new T.WebGLRenderer({canvas:map.getCanvas(),context:gl,antialias:true});this.renderer.autoClear=false;this.renderer.setPixelRatio(1);this.models=[];this.matrix=new T.Matrix4();this.ready=true;},
 clear(){for(const o of this.models||[]){this.scene.remove(o);o.traverse(m=>{if(!m.geometry?.userData.shared969)m.geometry?.dispose();m.material?.dispose()})}this.models=[];},
 update(points){if(!this.ready)return;this.clear();const quality=window.ucPerf946?.effective()||'medium';if(!this.projectionReady||this.map.getPitch()<15||this.map.getZoom()<15.5)return;const limit=quality==='low'?6:quality==='medium'?20:quality==='ultra'?55:35;for(const p of points.filter(p=>state8.cells[p.sector]).slice(0,limit)){const t=state8.cells[p.sector],model=towers969.create(T,t.owner,t.level).group;const coord=maplibregl.MercatorCoordinate.fromLngLat(p.xy,p.alt967||0);const unit=coord.meterInMercatorCoordinateUnits(),scale=(11+2.6*t.level)/4.3*unit*(window.ucLandmarks980?.bonusFor(p.sector)?1.22:1);model.userData.sector169=p.sector;model.userData.mapTransform968=new T.Matrix4().compose(new T.Vector3(coord.x,coord.y,coord.z),new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2),new T.Vector3(scale,scale,-scale));model.visible=false;this.scene.add(model);this.models.push(model);p.render967=true;}},
 render(gl,input){if(!this.ready)return;const matrix=Array.isArray(input)||ArrayBuffer.isView(input)?input:input?.defaultProjectionData?.mainMatrix||input?.modelViewProjectionMatrix;if(!matrix)return;if(!this.projectionReady){this.projectionReady=true;signature8='';}if(!this.models.length)return;if(this.map.getPitch()<15)return;this.matrix.fromArray(matrix);this.renderer.resetState();this.renderer.setViewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);const frustum=new T.Frustum();
 for(const model of this.models){
 const now=performance.now(),a=this.map.getBearing()*Math.PI/180,p=this.map.getPitch()*Math.PI/180;
 model.material.uniforms.eye.value.set(-Math.sin(a)*Math.sin(p),Math.cos(p),Math.cos(a)*Math.sin(p));
 if(!this.map.isMoving())model.userData.tick969(now);
 this.camera.projectionMatrix.multiplyMatrices(this.matrix,model.userData.mapTransform968);if(!frustum.setFromProjectionMatrix(this.camera.projectionMatrix).intersectsSphere(model.geometry.boundingSphere))continue;
 model.visible=true;this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();this.renderer.render(this.scene,this.camera);model.visible=false;}
 if(ready7&&live7&&!this.map.isMoving()&&!towers969.quiet&&window.ucPerf946?.effective()!=='low'&&!this.timer969&&!document.hidden&&!fight7)this.timer969=setTimeout(()=>{this.timer969=0;if(this.ready&&live7&&!document.hidden&&!fight7)this.map.triggerRepaint()},125);
 },
 pick169(point){
  if(!this.ready||this.map.getPitch()<15||!this.models.length)return null;
  const canvas=this.map.getCanvas(),w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return null;
  const ray=new T.Raycaster(),inv=new T.Matrix4(),clip=new T.Matrix4();
  const x=2*point.x/w-1,y=1-2*point.y/h;
  let best=null,depth=Infinity;
  for(const model of this.models){
   clip.multiplyMatrices(this.matrix,model.userData.mapTransform968);
   inv.copy(clip).invert();
   const near=new T.Vector3(x,y,-1).applyMatrix4(inv);
   const far=new T.Vector3(x,y,1).applyMatrix4(inv);
   ray.set(near,far.sub(near).normalize());
   const hit=ray.intersectObject(model,false)[0];
   if(!hit)continue;
   const z=hit.point.applyMatrix4(clip).z;
   if(z>=-1&&z<=1&&z<depth){best=model.userData.sector169;depth=z}
  }
  return best
 },
 onRemove(){clearTimeout(this.timer969);this.clear();this.renderer?.dispose();this.ready=false;mapTower967=null;}
 };
 try{atlas7.addLayer(layer);mapTower967=layer}catch(e){mapTower967=null}
}
function rebuild8(){
 if(!ready7||!live7)return
 if(mapMoving1003()){settleMap1003();return}
 const points=atlas7.getZoom()>=14.6?targets8(atlas7.getCenter().toArray()).slice(0,70):[]
 const sig=[atlas7.getPitch()>=15,atlas7.getZoom()>=15.5].join('/')+(atlas7.getZoom()>=17?'close:':atlas7.getZoom()>=16?'detail:':'base:')+(window.ucPerf946?.effective()||'medium')+':'+points.map(p=>p.key+'~'+owner8(p.sector)+'~'+(state8.cells[p.sector]?.level||0)+'~'+(window.ucLandmarks980?.bonusFor(p.sector)?.id||'')).sort().join(';')
 if(sig===signature8)return
 signature8=sig;const blocks=[],icons=[],beacons=[],quality=window.ucPerf946?.effective()||'medium';
 for(let p of points){
  const blockStart967=blocks.length;
  let base=state8.cells[p.sector],owner=owner8(p.sector),col=paint8(owner)
  let height=0
  for(let f of atlas7.queryRenderedFeatures(atlas7.project(p.xy),{layers:['plots']}))height=Math.max(height,Math.min(90,+f.properties.render_height||0))
  p.alt967=height;
  function piece(radius,bottom,top,color,sides=8){blocks.push(feat7('Polygon',[ring7(p.xy,radius,sides)],{b:height+bottom,h:height+top,t:color}))}
  let h=base?12+4*base.level:8;
  const landmark=base&&window.ucLandmarks980?.bonusFor(p.sector);
  if(landmark){
   // Separate low-poly ceremonial pedestal and four energy pylons; kept even when the ordinary GLB is rendered.
   const special=(xy,r,b,t,c,sides=8)=>blocks.push(feat7('Polygon',[ring7(xy,r,sides)],{b:height+b,h:height+t,t:c,landmark982:true}));
   special(p.xy,7.8,0,1.3,'#22242b',8);special(p.xy,7.1,1.3,1.8,'#d7ad60',8);special(p.xy,6.6,1.8,2.4,col,8);
   for(let j=0;j<4;j++){const a=Math.PI/4+j*Math.PI/2,xy=[p.xy[0]+7*Math.cos(a)/111195/Math.cos(p.xy[1]*rad7),p.xy[1]+7*Math.sin(a)/111195];special(xy,1.35,0,4,'#30353d',6);special(xy,.95,4,8+base.level*.65,col,6);special(xy,.65,8+base.level*.65,9+base.level*.65,'#eed294',6)}
  }
  piece(5.2,0,2,'#292f38',16);piece(4.5,2,3,col,16)
  if(base){
   const lv=Math.max(1,Math.min(10,Number(base.level)||1));
   // Distant sectors and plan view use low-cost circular beacons.
   piece(3.75,3,4.5,'#182635',20);piece(3.3,4.5,5,col,20);
   piece(1.55,5,7,'#46546a',16);piece(1.2,7,8,col,16);
   if(lv>=7&&atlas7.getZoom()>=17&&quality!=='low')beacons.push(feat7('Polygon',[ring7(p.xy,1.05,6)],{b:height+h+11,h:height+h+21+lv*2,t:col}));
  }
  else {piece(.8,3,6,'#697780',12);piece(2.4,6,6.8,'#74828b',16);piece(1.7,6.8,8.2,'#b1bbc0',16);piece(1.1,8.2,9,'#d7e1e4',16)}
  for(let i=blockStart967;i<blocks.length;i++)blocks[i].properties.sector967=p.sector;
  icons.push(feat7('Point',p.xy,{t:col,k:p.sector,claimed:!!base,label:base?teams[owner]+' · LV '+base.level:'',priority:base?0:1}))
 }
 try{mapTower967?.update(points)}catch(e){mapTower967?.clear();for(const p of points)p.render967=false}
 const modeled967=new Set(points.filter(p=>p.render967).map(p=>p.sector));
 source7('build8',blocks.filter(b=>b.properties.landmark982||!modeled967.has(b.properties.sector967)));source7('icons8',icons);source7('beacons950',beacons);grid8()
}
function setup8(){
 for(let id of ['fields145','arcs8','icons8','build8','beacons950'])atlas7.addSource(id,{type:'geojson',data:{type:'FeatureCollection',features:[]}})
 const layer=(id,type,source,paint,extra={})=>atlas7.addLayer({id,type,source,paint,...extra},'aura')
 layer('triangles145','fill','fields145',{'fill-color':['get','t'],'fill-opacity':.14});
 layer('energy8','line','arcs8',{'line-color':['get','t'],'line-width':11,'line-opacity':.6,'line-blur':7})
 layer('link8','line','arcs8',{'line-color':['get','t'],'line-width':1.8,'line-opacity':.88});
 layer('halo8','circle','icons8',{'circle-color':['get','t'],'circle-radius':['case',['get','claimed'],18,10],'circle-opacity':['case',['get','claimed'],.65,.28],'circle-blur':.75})
 layer('node8','circle','icons8',{'circle-color':['get','t'],'circle-radius':['case',['get','claimed'],6,3],'circle-stroke-width':1.2,'circle-stroke-color':'white'})
 layer('spires8','fill-extrusion','build8',{'fill-extrusion-base':['get','b'],'fill-extrusion-height':['get','h'],'fill-extrusion-color':['get','t'],'fill-extrusion-opacity':1},{minzoom:15.5})
 layer('beacon950','fill-extrusion','beacons950',{'fill-extrusion-base':['get','b'],'fill-extrusion-height':['get','h'],'fill-extrusion-color':['get','t'],'fill-extrusion-opacity':.38,'fill-extrusion-vertical-gradient':false},{minzoom:17});
 atlas7.addLayer({id:'sectorNames97',type:'symbol',source:'icons8',minzoom:17,filter:['==',['get','claimed'],true],layout:{'text-field':['get','label'],'text-font':['Noto Sans Regular'],'text-size':11,'text-offset':[0,1.3],'text-anchor':'top','text-max-width':10,'symbol-sort-key':['get','priority'],'text-pitch-alignment':'viewport'},paint:{'text-color':'#f0fbff','text-halo-color':'#071321','text-halo-width':2}});
 setupTowerLayer967();atlas7.on('idle',rebuild8);atlas7.on('moveend',settleMap1003)
 atlas7.on('rotatestart',e=>{if(e.originalEvent)auto8=false})
 grid8();rebuild8()
}
function collect8(){
 if(window.onlineMode91)return towerOnline913('collect');
 if(!allowed7()||!goal7.sector||fight7)return
 let now=day8(),k=goal7.sector
 if(state8.day!==now){state8.day=now;state8.collected={}}
 if(state8.collected[k])return
 const {amount,carry,allied}=income970(k);
 if(allied)state8.carry970=carry;
 state8.collected[k]=1;recordBattle952('resource',k,'Titanio raccolto',amount,0);record83("resource",k);d.ti+=amount;save();store8();read7();flash8('Raccolti '+amount+' Ti · Un prelievo per settore al giorno')
}
function radar8(){
 if(typeof alignPanels12==='function')alignPanels12();
 W7('filter83').querySelector('[value=near]').textContent=window.onlineMode91?'Settore attuale':'Nel raggio'
 if(!ready7||fight7)return
 W7('radar8').hidden=false
 if(fix7&&dist7(fix7.xy,atlas7.getCenter().toArray())>380){
 center7();W7('entries8').textContent='Caricamento vicino alla tua posizione…';atlas7.once('idle',()=>{if(!W7('radar8').hidden)list8()})
 }else list8()
}
function list8(){
 let list=W7('entries8'),top93=list.scrollTop;list.replaceChildren()
 let center=fix7?fix7.xy:atlas7.getCenter().toArray()
 W7('from8').textContent=fix7?'Distanze dalla tua posizione GPS':'Anteprima · Distanze dal centro della mappa'
 const here82=fix7?key8(center):null,filter=W7('filter83').value;radarList8=targets8(center).filter(p=>{let o=owner8(p.sector);return filter==='all'||filter==='near'&&(window.onlineMode91?p.sector===here82:p.dist<=40||p.sector===here82)||filter==='neutral'&&o<0||filter==='enemy'&&o>=0&&o!==faction||filter==='ally'&&o===faction||filter==='resource'&&(window.onlineMode91?onlineReady91&&claimsReady975()&&o===faction&&!collected913.has(collectionKey913(p.sector)):o===faction&&(state8.day!==day8()||!state8.collected[p.sector]))}).sort((a,b)=>Number(b.sector===here82)-Number(a.sector===here82)||a.dist-b.dist).slice(0,24)
 if(!radarList8.length)list.textContent='Nessun risultato. Cambia filtro o zona.'
 for(let p of radarList8){
  let owner=owner8(p.sector),base=state8.cells[p.sector],btn=document.createElement('button')
  let icon=document.createElement('b'),title=document.createElement('span'),sub=document.createElement('small'),distance=document.createElement('em')
  icon.textContent=base?'▲':'◆';icon.style.color=paint8(owner)
  title.textContent=(p.sector===here82?'Qui · ':'')+sectorName94(p)
  sub.textContent=window.onlineMode91&&!onlineReady91?'In verifica':owner<0?'Nucleo libero':label8(owner)+(base?' · Torre LV '+base.level:' · Nucleo')
  title.append(sub);const tactical=document.createElement('small');tactical.className='tacticalRadar948';tactical.textContent=radarTactical948(p);if(tactical.textContent)title.append(tactical);distance.textContent=Math.round(p.dist)+' m'+(fix7&&(p.sector===here82||(!window.onlineMode91&&p.dist<=40))?' · Vicino':'');btn.append(icon,title,distance)
  btn.onclick=()=>{active81(0);W7('radar8').hidden=true;if(target7(p)===false)return;pause82();atlas7.easeTo({center:p.xy,zoom:Math.max(16.7,atlas7.getZoom())})}
  list.append(btn)
 }
 list.scrollTop=top93
}
function relation81(id){return id<0?'Neutrale':id===faction?'Alleato':'Nemico'}
function towerPrice935(l){return [0,60,120,240,400,650,1000,1500,2200,3200,0][l]||0}
function read8(){
 ucDefense117.sync();
 if(window.onlineMode91){window.readOnline91();return;}
 let b=W7('pick7'),earn=W7('earn8'),count=Object.values(state8.cells).filter(c=>c.owner===faction).length
 W7('balance8').textContent=d.ti+' Ti';W7('total8').textContent='OFFLINE · '+count+(count===1?' torre':' torri')
 W7('total8').style.color=colors[faction]
 earn.hidden=true
 if(fight7||!goal7?.sector)return
 let k=goal7.sector,c=state8.cells[k],o=owner8(k),friendly=c&&o===faction
 let cost=friendly?towerPrice935(c.level):0
 b.hidden=false;b.disabled=!allowed7()||!!(friendly&&(c.level>=10||cost>d.ti))
 b.textContent=gpsBlock94()||(!allowed7()?'Entra nel settore o avvicinati a 40 m':friendly?c.level>=10?'Difesa massima · LV 10':cost>d.ti?'Servono '+cost+' Ti per rinforzare':'Rinforza · '+cost+' Ti':o===-1?'Conquista settore':o===faction?'Costruisci torre':'Attacca settore · '+label8(o))
 earn.textContent='Raccogli '+income970(k).amount+' Ti';earn.hidden=!allowed7()||!!(state8.day===day8()&&state8.collected[k])
}
function win8(){
 let p=goal7,k=p.sector,c=state8.cells[k]
 if(!allowed7()||!k)return end7('Verifica posizione non riuscita')
 if(c&&c.owner===faction)return end7('Torre già alleata')
 const first=!c&&!won7[p.key]
 state8.cells[k]={xy:p.xy,name:p.name,owner:faction,level:1}
 record83("capture",k);recordBattle952(c?'victory':'capture',k,'Settore conquistato',first?gain():0,first?100:0);won7[p.key]=faction+1
 if(first){d.w++;d.ti+=gain();save()}
 store8();try{localStorage.setItem('uc.win7',JSON.stringify(won7))}catch{}
 signature8='';gridState8='';grid8();rebuild8()
 window.ucSound936?.conquest?.();wave97(p.xy);reward96(first?'+100 XP · +'+gain()+' Ti':'Torre LV 1');end7('Settore conquistato · Torre LV 1'+(first?' · +100 XP · +'+gain()+' Ti':''))
}
async function strong8(){
 let c=state8.cells[goal7.sector],cost=towerPrice935(c.level)
 if(!allowed7()||c.owner!==faction||c.level>=10||cost>d.ti)return
 const sector=goal7.sector,level=c.level,balance=d.ti;
 if(!await towerConfirm177(level,cost,balance))return;
 if(window.onlineMode91||fight7||!live7||goal7?.sector!==sector||state8.cells[sector]!==c||!allowed7()||c.owner!==faction||c.level!==level||d.ti!==balance)return;
 d.ti-=cost;c.level++;recordBattle952('upgrade',goal7.sector,'Difesa LV '+c.level,-cost,0);record83("upgrade",goal7.sector+":"+c.level);save();store8();rebuild8();read7();info7('Difesa LV '+c.level+' · Per espugnarla servono '+(2+c.level)+' centri')
}
window.heading8=value=>{
 if(!Number.isFinite(value)||!live7)return
 last8=Date.now();head8=(value+360)%360
 if(!auto8||!atlas7)return
 let delta=(head8-atlas7.getBearing()+540)%360-180
 if(Math.abs(delta)>3&&!atlas7.isMoving())atlas7.setBearing(atlas7.getBearing()+.55*delta)
 W7('compass8').textContent=Math.round(head8)+'°'
}
function orient8(e){if(e.webkitCompassHeading!=null)window.heading8(e.webkitCompassHeading);else if(e.absolute&&e.alpha!=null)window.heading8(360-e.alpha)}
async function compass8(){
 if(auto8){north8();return}
 try{
  if(window.DeviceOrientationEvent?.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')return flash8('Permesso bussola negato')
 }catch{return flash8('Bussola non disponibile')}
 auto8=true;W7('compass8').classList.add('lit8')
 window.addEventListener('deviceorientationabsolute',orient8);window.addEventListener('deviceorientation',orient8)
 flash8('Bussola attiva · Tieni il telefono in piano')
 setTimeout(()=>{if(auto8&&Date.now()-last8>2600){north8();flash8('Sensore non disponibile · Nord in alto')}},3000)
}
function north8(){
 auto8=false;window.removeEventListener('deviceorientationabsolute',orient8);window.removeEventListener('deviceorientation',orient8)
 W7('compass8').textContent='◈';W7('compass8').classList.remove('lit8');if(atlas7)atlas7.resetNorth()
}

const dock81=$('dock81'),names81=['Mappa','Battaglia','Nucleo','Clan','Profilo','Shop'],paths81=[
'<path d="M3 8l5-2 8 3 5-2v13l-5 2-8-3-5 2zM8 11v8m8-7v10"/><path d="M16 5c0 3-4 7-4 7S8 8 8 5a4 4 0 1 1 8 0Z" fill="currentColor"/><circle cx="12" cy="5" r="1.5" fill="#05172a" stroke="none"/>',
'<path d="M4 3l4 1 11 12-3 3L4 7zM14 20l6-6m-2 4 4 4M14 8l4-4 3-1-1 4-4 4M9 15l-6 7m1-8 6 6"/>',
'<path d="M12 2 7 10l5 12 5-12zM7 10h10M6 13l-4-2 4 9 6 2 6-2 4-9-4 2"/>',
'<path d="M12 2 3 5v6q0 7 9 11 9-4 9-11V5Z"/>',
'<path d="M3 16Q5 2 12 2t9 14l-2 5H5zM4 14q8-11 16 0M6 12q6 15 12 0"/>','<path d="M3 3h2l3 13h11l3-10H6M9 10h10"/><circle cx="9" cy="21" r="1"/><circle cx="18" cy="21" r="1"/>']
dock81.innerHTML=names81.map((n,i)=>'<button onclick="go81('+i+')"><svg aria-hidden="true" viewBox="0 0 24 24">'+paths81[i]+'</svg>'+n+'</button>').join('')
let page81=-1,choice81=faction,resume81=false,clan81=''
const locked81=()=>lockId81>=0
function teamCards81(){
 $('cards81').innerHTML=teams.map((n,i)=>'<button aria-pressed="'+(choice81===i)+'" style="--tone:'+colors[i]+'" onclick="select81('+i+')"><i style="background-position-x:'+i*100/3+'%"></i><span><strong>'+n+'</strong>'+['Difesa e tecnologia','Potenza e assalto','Risorse e crescita','Infiltrazione e controllo'][i]+'</span></button>').join('')
 let img=getComputedStyle(document.querySelector('#teams span')).backgroundImage
 for(const el of $('cards81').querySelectorAll('i'))el.style.backgroundImage=img
 select81(choice81)
}
function select81(i){
 if(locked81())return
 choice81=i;theme95(i)
 Array.from($('cards81').children).forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
 $('review81').textContent='Continua con '+teams[i]
}
function review81(){
 if(locked81())return
 if(!$('name81').value.trim()){$('name81').focus();$('error81').textContent='Inserisci un nome agente.';return}
 $('lockName81').textContent=teams[choice81];$('lockName81').style.color=colors[choice81];$('lock81').showModal()
}
function commit81(){
 if(locked81())return
 $('lock81').close()
 try{localStorage.setItem('uc.lock81',String(choice81))}
 catch{$('error81').textContent='Attiva il salvataggio locale per confermare la fazione.';return}
 lockId81=choice81;profile6.alias=$('name81').value.trim();$('alias6').value=profile6.alias
 style6(lockId81);start81()
}
function start81(){
 rememberMode93('offline');resetRadar93(false)
 $('join81').hidden=true;dock81.hidden=false
 $('faction81').textContent=teams[lockId81];$('faction81').style.color=colors[lockId81]
 try{clan81=localStorage.getItem('uc.clan81')||'';resume81=localStorage.getItem('uc.gps81')==='yes'}catch{}
 go81(0)
}
function clanView81(){
 $('clanTitle81').textContent=clan81||'Il tuo clan';$('clanInput81').value=clan81
 $('teamName81').textContent=teams[faction]+' · '+profile6.alias
 $('clanNote81').textContent='Il nome del clan è visibile solo su questo dispositivo.'
 $('counts81').innerHTML='<span><b>'+Object.values(state8.cells).filter(c=>c.owner===faction).length+'</b>Torri alleate</span><span><b>'+d.w+'</b>Vittorie</span><span><b>'+d.w*100+'</b>XP</span>'
}
function saveClan81(){
 const n=$('clanInput81').value.trim()
 if(!n){$('clanNote81').textContent='Scrivi un nome per il clan.';return}
 try{localStorage.setItem('uc.clan81',n);clan81=n;clanView81();$('clanNote81').textContent='Nome salvato sul dispositivo.'}catch{$('clanNote81').textContent='Salvataggio non disponibile.'}
}
function active81(i){
 const prev=page81;
 page81=i;Array.from(dock81.children).forEach((el,j)=>{if(j===i)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 if(prev!==i&&i>=0&&i<6){dock81.style.setProperty('--dockIndex932',String(i));dock81.classList.add('fluid932');if(!window.onlineMode91&&i>1&&i<5)requestAnimationFrame(()=>{if(page81===i)animate932(i===2?old6:i===3?W7('clan81'):P6,'pane')});}
}
function go81(i){
 if(window.onlineMode91&&onlineBusy91)return flash8('Operazione online in corso');
 if(fight7&&(i===0||i>1))return leaveBattle177(()=>go81(i))
 if(window.onlineMode91&&i>1){W7('radar8').hidden=true;active81(i);return onlinePanel92(i)}
 if((i<2||(!window.onlineMode91&&i!==5&&page81===5))&&$('panel92').open)$('panel92').close();
 if(!window.onlineMode91&&!locked81())return

 if(i===1&&fight7){active81(1);return}
 
 if(i===5){if(fight7)end7('Battaglia interrotta.');if(!live7)go81(0);W7('radar8').hidden=true;active81(5);return window.openShop116()}
 const fromMap=live7
 if(fromMap&&i>1){resume81=watch7!==null;leave7()}
 P6.hidden=i!==4;old6.hidden=i!==2;$('clan81').hidden=i!==3;$('radar8').hidden=true
 active81(i);window.scrollTo(0,0)
 if(i<2){
  if(!fromMap){const requestGPS=!!window.startGPS979||resume81;window.startGPS979=false;if(requestGPS&&watch7===null&&!fix7)showGPSStartup9461();enter7();if(requestGPS&&watch7===null)gps7()}
  if(i===1){
   if(ready7)radar8()
   else if(atlas7)atlas7.once('load',()=>{if(page81===1&&live7)radar8()})
  }
 }else if(i===2){draw();choose(faction,2);ucTactical116.assist($('base'));visual96('stage',true);window.dispatchEvent(new Event('resize'))}
 else if(i===3)clanView81()
 else{stats6();change6(0);visual96('view6',true);redraw6()}
}
function routeBack81(){
 const modal=document.getElementById('shopConfirm176');if(modal?.open){modal.querySelector('.cancel176').click();return true}
 const defenseDialog=document.getElementById('defDialog122');if(defenseDialog?.open){defenseDialog.close();return true}
 if($('panel92').open){$('panel92').close();return true}
 if($('daily83').open){$('daily83').close();return true}
 if(!$('launch92').hidden)return false
 if($('lock81').open){$('lock81').close();return true}
 if(!$('join81').hidden){main92();return true}
 if(fight7){leaveBattle177(()=>go81(0));return true}
 if(playing){home();return true}
 if(page81!==0||!$('radar8').hidden){go81(0);return true}
 main92();return true
}
function remember81(){
 const on=watch7!==null;resume81=on
 try{localStorage.setItem('uc.gps81',on?'yes':'no')}catch{}
}
let manual83=false;
const tasks83=[['capture','Conquista o costruisci 3 torri',3,100],['resource','Raccogli titanio in 4 settori',4,75],['upgrade','Rinforza 2 volte una torre',2,80]];
function daily83(){if(!state8.missions83||state8.missions83.day!==day8())state8.missions83={day:day8(),capture:[],resource:[],upgrade:[],claimed:[]};return state8.missions83}
function record83(type,key){let m=daily83();if(!m[type].includes(key))m[type].push(key)}
function claim83(type){if(window.onlineMode91)return;let m=daily83(),t=tasks83.find(x=>x[0]===type);if(!t||m[type].length<t[2]||m.claimed.includes(type))return;m.claimed.push(type);d.ti+=t[3];save();store8();renderDaily83();read7()}
function renderDaily83(){let m=daily83(),root=W7('dailyList83');root.replaceChildren();for(let [id,label,goal,reward] of tasks83){let a=document.createElement('article'),title=document.createElement('strong'),p=document.createElement('progress'),b=document.createElement('button');title.textContent=label+' · '+Math.min(m[id].length,goal)+'/'+goal;p.max=goal;p.value=Math.min(m[id].length,goal);b.textContent=m.claimed.includes(id)?'Riscattata':'Riscatta '+reward+' Ti';b.disabled=m.claimed.includes(id)||m[id].length<goal;b.onclick=()=>claim83(id);a.append(title,p,b);root.append(a)}}
function missions83(){if(window.onlineMode91)return openProgress98('missions');if(fight7)return;renderDaily83();W7('daily83').showModal()}
function nearby83(){if(!ready7||!fix7||fight7||!fresh7())return;let k=key8(fix7.xy),p=targets8(fix7.xy).find(x=>x.sector===k);if(p){target7(p);manual83=false}}
const unity81=location.hash.match(/^#world([0-3])$/)
if(!locked81()&&unity81){lockId81=Number(unity81[1]);try{localStorage.setItem('uc.lock81',String(lockId81))}catch{};style6(lockId81)}
function offline92(){
if(locked81())start81()
else{
 P6.hidden=true;old6.hidden=true;$('join81').hidden=false
 $('name81').value=profile6.alias
 if(d.w||Object.keys(state8.cells).length||profile6.alias!=='Agente')$('intro81').textContent='I progressi della v0.8 sono conservati. Conferma la fazione proposta o scegline un’altra prima del blocco.'
 teamCards81()
}}


window.gpsActive7=()=>live7&&!!fix7
window.onlineMode91=false;window.onlineCells91={};
let backup91=null,onlineBusy91=false,onlineReady91=false,onlineTimer91=null,onlineEpoch91=0,onlineSync91=false;
window.openOnline91=function(){
 const p=window.ucOnline91?.profile();if(!p||window.onlineMode91||fight7)return;
 backup91={state:state8,faction:faction};window.onlineMode91=true;window.ucPerf946?.server('unknown');window.onlineCells91={};
 state8={cells:window.onlineCells91,collected:{},day:day8(),grid:82};
 faction=p.faction;theme95();
 if(p.id!==droneUid166)window.ucOnline91.arsenal116().then(r=>{if(window.ucOnline91.profile()?.id===p.id)window.syncExplorer166(r,true)}).catch(()=>{});try{localStorage.setItem('uc.onlineFaction979',String(faction))}catch{}refresh6();signature8='';gridState8='';onlineReady91=false;goal7=null;hide166();onlineEpoch91++;
 W7('faction81').textContent=teams[faction]+' · ONLINE';W7('faction81').style.color=colors[faction];
 dock81.hidden=false;go81(0);if(ready7){grid8();rebuild8()}read7();
 window.ucOnline91.active(true);rememberMode93('online');resetRadar93(true);window.ucOnline91.progressionLoad().then(()=>{if(window.onlineMode91)read7()}).catch(()=>{});refreshOnline91();onlineTimer91=setInterval(refreshOnline91,25000);
};
window.closeOnline91=function(){
 if(!window.onlineMode91)return;
 window.ucOnline91.active(false);onlineEpoch91++;clearInterval(onlineTimer91);window.onlineMode91=false;window.ucPerf946?.server('unknown');onlineReady91=false;
 state8=backup91.state;faction=backup91.faction;theme95();refresh6();backup91=null;window.onlineCells91={};goal7=null;hide166();signature8='';gridState8='';
 W7('faction81').textContent=teams[faction];W7('faction81').style.color=colors[faction];
 if(ready7){grid8();rebuild8()}read7();
};
let syncAgain93=false;
async function refreshOnline91(){
 if(!window.onlineMode91||!live7||!atlas7||document.hidden||!W7('gpsStartup9461').hidden||atlas7.getZoom()<10)return;
 if(mapMoving1003()){mapRefresh1003=true;settleMap1003();return}
 if(onlineSync91){syncAgain93=true;return}
 const epoch=onlineEpoch91;onlineSync91=true;
 try{
  const c=atlas7.getCenter(),snapshot=await window.ucOnline91.nearby(c.lat,c.lng),rows=snapshot.rows;
  if(!window.onlineMode91||epoch!==onlineEpoch91)return;
  if(!Array.isArray(rows))throw Error('Dati non disponibili');
  const cells={};for(const t of rows){if(typeof t.id==='string'&&/^-?\d+:-?\d+$/.test(t.id))cells[t.id]={xy:[t.longitude,t.latitude],owner:t.faction,ownerId:t.owner_id,level:t.tower_level,name:'Settore '+t.id}}
  const changed=Object.keys(cells).length!==Object.keys(state8.cells).length||Object.entries(cells).some(([k,v])=>{const old=state8.cells[k];return !old||old.owner!==v.owner||old.ownerId!==v.ownerId||old.level!==v.level});const extra=JSON.stringify(snapshot.extensions),rebuild=changed||state8.extra970!==extra;
  if(!Array.isArray(snapshot.collected)||typeof snapshot.claim_day!=='string')throw Error('Registro raccolte non disponibile');
  const uid=window.ucOnline91.profile()?.id||'',prefix=uid+'|'+snapshot.claim_day+'|';
  for(const key of collected913)if(!key.startsWith(prefix))collected913.delete(key);
  for(const k of snapshot.collected)if(typeof k==='string')collected913.add(prefix+k);
  claimSync975=uid+'|'+snapshot.claim_day;
  state8.carry970=snapshot.carry||0;
  if(rebuild){
   const all={...cells};
   for(const [k,owner,level] of snapshot.extensions)all[k]={owner,level,xy:sectorCenter954(k)};
   state8.extra970=extra;state8.energyCells=all;resetEnergy970();
  }
  window.onlineCells91=cells;state8.cells=cells;onlineReady91=true;ucDefense117.notify();window.ucPerf946?.server('ok');supplyRenderAt958=0;if(rebuild){signature8='';gridState8='';grid8();rebuild8()}read7();
  if(!W7('radar8').hidden)list8();
 }catch(e){if(epoch===onlineEpoch91){onlineReady91=false;window.ucPerf946?.server('error');info7('Sincronizzazione online non disponibile. Riprovo automaticamente.');read7()}}
 finally{onlineSync91=false;if(syncAgain93){syncAgain93=false;refreshOnline91()}}
}
const collected913=new Set();
let claimSync975=null;
function claimsReady975(){return claimSync975===((window.ucOnline91.profile()?.id||'')+'|'+new Date().toISOString().slice(0,10));}
function refreshResource975(){supplyRenderAt958=0;renderSupply956();if(!W7('radar8').hidden)list8();}
function collectionKey913(k){return (window.ucOnline91.profile()?.id||'')+'|'+new Date().toISOString().slice(0,10)+'|'+k}
function inSector913(k){return !!(fresh7()&&k&&key8(fix7.xy)===k)}
function fix913(){return {...fix7,xy:[...fix7.xy]}}
window.readOnline91=function(){
 const p=window.ucOnline91?.profile(),b=W7('pick7'),earn=W7('earn8'),k=goal7?.sector,tower=state8.cells[k];
 W7('balance8').textContent=(p?.titanium??0)+' Ti';W7('total8').textContent='ONLINE · '+(p?teams[p.faction]:'Account richiesto');W7('total8').style.color=colors[faction];
 earn.hidden=true;b.hidden=!!fight7||!k;if(fight7||!k)return;
 const allied=tower?.owner===faction,own=!!p&&tower?.ownerId===p.id,cost=towerPrice935(tower?.level||1),ok=!!p&&onlineReady91&&!onlineBusy91&&inSector913(k),remote=!!p&&onlineReady91&&!onlineBusy91&&allied&&own&&canUpgrade168(k);
 b.disabled=remote?tower.level>=10||p.titanium<cost:!ok||allied;
 b.textContent=onlineBusy91?'Operazione in corso…':!p?'Accedi per giocare':!onlineReady91?'Sincronizzazione online…':(allied&&own?(!canUpgrade168(k)?(gpsBlock94()||(document.documentElement.lang==='en'?'Move within 40 m or enter the sector':'Avvicinati a 40 m o entra nel settore')):tower.level>=10?'Difesa massima · LV 10':p.titanium<cost?'Servono '+cost+' Ti':'Rinforza · '+cost+' Ti'):allied?'Torre alleata':gpsBlock94()||(!inSector913(k)?'Entra nel settore':!tower?'Conquista settore':'Attacca · '+label8(tower.owner)));
 earn.textContent='Raccogli '+income970(k).amount+' Ti';earn.hidden=!allied||!claimsReady975()||!onlineReady91||!canCollect168(k)||collected913.has(collectionKey913(k));earn.disabled=!p||onlineBusy91;
};
function onlineAction913(){
 if(fight7||onlineBusy91||!onlineReady91||!goal7?.sector)return;
 const t=state8.cells[goal7.sector];if(t?.owner===faction)return towerOnline913('upgrade');if(!inSector913(goal7.sector))return;if(!t)return window.captureOnline91();return beginOnline913();
}
async function towerOnline913(action,k=goal7?.sector){
 if(action==='upgrade'){
  const tower=state8.cells[k],user=window.ucOnline91.profile(),epoch=onlineEpoch91;
  if(!user||!tower||tower.ownerId!==user.id||tower.owner!==faction||fight7||onlineBusy91||!onlineReady91||!canUpgrade168(k)||tower.level>=10)return;
  const level=tower.level,balance=user.titanium,price=towerPrice935(level);
  if(balance<price||!await towerConfirm177(level,price,balance))return;
  if(!window.onlineMode91||epoch!==onlineEpoch91||state8.cells[k]?.level!==level||window.ucOnline91.profile()?.titanium!==balance)return flash8(tr177('Dati cambiati. Riprova.','Details changed. Try again.'))
 }
 const t=state8.cells[k],p=window.ucOnline91.profile();
 if(!p||fight7||onlineBusy91||!onlineReady91||!(action==='collect'?canCollect168(k):canUpgrade168(k))||!t||t.owner!==faction)return;
 if(action==='upgrade'&&(t.ownerId!==p.id||t.level>=10||p.titanium<towerPrice935(t.level)))return;
 if(action==='collect'&&(!claimsReady975()||collected913.has(collectionKey913(k))))return;
 hide166();
 const epoch=onlineEpoch91;onlineBusy91=true;read7();
 try{const result=await window.ucOnline91.towerAction(action,k,fix913());if(epoch!==onlineEpoch91)return;
 if(action==='collect'){collected913.add(collectionKey913(k));state8.carry970=result.carry970;refreshResource975();read7()}
 flash8(action==='collect'?'Raccolti '+result.reward970+' Ti':'Torre rinforzata');await refreshOnline91();
 }catch(e){if(epoch===onlineEpoch91){if(action==='collect'&&/già raccolte/i.test(e.message)){collected913.add(collectionKey913(k));refreshResource975();}flash8(e.message)}}
 finally{onlineBusy91=false;if(epoch===onlineEpoch91)read7()}
}
async function beginOnline913(){
 const k=goal7?.sector,t=state8.cells[k];if(fight7||onlineBusy91)return;
 if(!onlineReady91||!t||t.owner===faction)return flash8(tr151('Aggiorna il settore prima di attaccare','Refresh the sector before attacking'));
 if(!inSector913(k))return gpsNote151();
 if(!ucLandscape1014.request('battle',async()=>{
  // Android may resume the GPS watcher after its orientation event.
  const deadline=performance.now()+6000;
  while(live7&&goal7?.sector===k&&!fight7&&(paused151||!fresh7())&&performance.now()<deadline){
   await new Promise(resolve=>setTimeout(resolve,200))
  }
  if(live7&&!document.hidden&&!paused151&&goal7?.sector===k&&matchMedia('(orientation: landscape)').matches)await beginOnline913();
  if(!fight7&&!starting151)ucLandscape1014.release('battle')
 }))return;
 const epoch=onlineEpoch91,start=performance.now();starting151=true;onlineBusy91=true;read7();
 try{const b=await window.ucOnline91.beginCombat(k,fix913()),rtt=performance.now()-start;
 if(epoch!==onlineEpoch91||!live7||goal7?.sector!==k)return;
 // Keep the accepted session. Every shot still requires a valid fix in this sector.
 if(document.hidden)paused151=true;
 const age=Date.parse(b.server_now)-Date.parse(b.started_at);if(!Number.isFinite(age)||!Number.isFinite(b.tolerance)||!b.battle_id)throw Error('Sessione battaglia non valida');
 const f={online:true,def117:b.defense117||{},initial116:b.shots,defense970:b.defense970??(bonus970(k)?.defense||0),arsenal:b.arsenal||'pulse',bonus:b.bonus||ucTactical116.stats(b.arsenal,1),weaponLevel:b.weapon_level||1,defenseLevel:b.defense_level,id:b.battle_id,sector:k,needed:b.needed,n:b.shots,h:0,tolerance:b.tolerance,origin:performance.now()-age-rtt/2,latency:rtt/2};fight7=f;
 const rail=W7('rail7').querySelector('i');rail.style.left=(50-f.tolerance)+'%';rail.style.width=2*f.tolerance+'%';
 W7('radar8').hidden=true;W7('arena96').hidden=false;W7('world').classList.add('fight96');W7('reward96').hidden=true;active81(1);W7('gpsgame').hidden=false;W7('scan7').style.display='none';W7('hit7').textContent='Fuoco · '+f.n;W7('hit7').disabled=false;
 info7(f.arsenal.toUpperCase()+' · LV '+f.weaponLevel+(document.documentElement.lang==='en'?' · Server verified':' · Verifica server'));
 function tick(now){if(fight7!==f)return;if(now-f.origin>60000&&(!onlineBusy91||now-f.origin>75000))return end7(tr151('Tempo esaurito','Time up'));raf7=requestAnimationFrame(tick)}
 raf7=requestAnimationFrame(tick);setupCombat924();startAim961();startPreferredCamera914();
 }catch(e){if(epoch===onlineEpoch91)flash8(/Attendi prima/.test(e.message)?tr151('Attendi 15 s tra due avvii di battaglia','Wait 15 s between battle starts'):e.message)}
 finally{starting151=false;if(!fight7)ucLandscape1014.release("battle");onlineBusy91=false;if(epoch===onlineEpoch91)read7()}
}
async function fireOnline913(){
 const f=fight7;if(!f?.online||onlineBusy91||Date.now()<stamp7)return;
 if(document.hidden||paused151||!inSector913(f.sector))return gpsNote151();
 if(performance.now()-f.origin>=60000)return end7(tr151('Tempo esaurito','Time up'));
 if(performance.now()-f.origin<400)return;
 stamp7=Date.now()+450;ucDefense117.shot(fight7);ucTactical116.fx(W7("arena96"),fight7.arsenal);onlineBusy91=true;W7('hit7').disabled=true;
 try{const r=await window.ucOnline91.fireCombat(f.id,fix913(),aim961Angles(),Math.max(0,performance.now()-f.origin));if(fight7!==f)return;
 f.defense970=r.defense970??f.defense970;f.h=r.hits;f.n=r.shots;updateCombat924();impactCombat924(r.hit,r.status==='won');const point=W7('arena96').querySelector('i');point.style.background=r.hit?'#8fffff':'#ff793d';
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)point.animate?.([{opacity:1,transform:'scale(.4)'},{opacity:0,transform:'scale(2.6)'}],{duration:340});
 W7('hit7').textContent='FUOCO · '+f.n;
 if(r.status==='won'){window.ucSound936?.conquest?.();end7('Territorio conquistato');wave97(fix7?.xy);reward96(r.reward>0?'+100 XP · +'+r.reward+' Ti':'Territorio conquistato');await refreshOnline91()}
 else if(r.status==='lost')end7('Tentativi finiti. Riprova.');
 }catch(e){
  if(fight7!==f)return;
  // Never resend an uncertain shot. Keep the server clock running.
  const reason=String(e.message||'');
  if(/Impulso troppo rapido/i.test(reason))combatNote151(tr151('Attendi il prossimo impulso','Wait for the next shot'));
  else if(/Posizione non valida|Entra nel settore/i.test(reason))gpsNote151();
  else if(/Sincronizzazione battaglia/i.test(reason))combatNote151(tr151('Ritardo di rete · Riprova','Network delay · Try again'));
  else if(e instanceof TypeError||['AbortError','TimeoutError'].includes(e.name)||[408,429,502,503,504].includes(e.status))combatNote151(tr151('Connessione instabile · Colpo non confermato','Unstable connection · Shot unconfirmed'));
  else{end7(reason);await refreshOnline91()}
 }
 finally{onlineBusy91=false;W7('hit7').disabled=false;if(window.onlineMode91)read7()}
}
window.captureOnline91=async function(){
 if(!window.onlineMode91||!window.ucOnline91.profile()||onlineBusy91||!onlineReady91||!fresh7()||!goal7||goal7.sector!==key8(fix7.xy)||state8.cells[goal7.sector])return;
 const epoch=onlineEpoch91,fix={...fix7,xy:[...fix7.xy]};onlineBusy91=true;read7();
 try{const result=await window.ucOnline91.capture(fix);if(epoch===onlineEpoch91){const reward=result.reward??80;window.ucSound936?.conquest?.();wave97(fix.xy);reward96('+100 XP · +'+reward+' Ti');info7('Conquista online registrata · +'+reward+' Ti · +100 XP');onlineReady91=false;await refreshOnline91()}}
 catch(e){if(epoch===onlineEpoch91){info7('Conquista non riuscita: '+e.message);await refreshOnline91()}}
 finally{onlineBusy91=false;if(epoch===onlineEpoch91)read7();if(!window.ucOnline91.saved()&&window.onlineMode91){main92();$('net92').click()}}
};

// Camera combat is a presentation layer only; existing GPS and server rules remain authoritative.
let cameraStream914=null,cameraEpoch914=0,cameraPending914=false;
function combatMode914(){try{return localStorage.getItem('uc.combat914')==='camera'?'camera':'classic'}catch{return 'classic'}}
function stopCamera914(){
 if(!fight7)window.ucLandscape1014?.release('battle');
 if(!fight7||paused151)stopTower924();
 cameraEpoch914++;cameraPending914=false;
 if(cameraStream914){cameraStream914.getTracks().forEach(t=>t.stop());cameraStream914=null}
 const video=W7('camera914');video.pause();video.srcObject=null;video.hidden=true;
 W7('ar914').hidden=!fight7;W7('arena96').classList.remove('camera914');W7('cameraToggle914').textContent='AR';
}
async function toggleCamera914(){
 if(!fight7||!live7||document.hidden||paused151)return;
 if(cameraStream914||cameraPending914){stopCamera914();return}
 if(window.ucLandscape1014?.waiting('battle'))return;
 if(window.ucLandscape1014&&!window.ucLandscape1014.request('battle',()=>{if(!fight7||!live7)window.ucLandscape1014.release('battle');else if(!cameraStream914&&!cameraPending914)toggleCamera914()}))return;
 if(!navigator.mediaDevices?.getUserMedia){if(!fight7)window.ucLandscape1014?.release('battle');flash8('Fotocamera non disponibile. Modalità classica attiva.');return}
 const f=fight7,epoch=++cameraEpoch914;cameraPending914=true;W7('cameraToggle914').textContent='…';
 try{
  const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});
  if(epoch!==cameraEpoch914||fight7!==f||!live7||document.hidden){stream.getTracks().forEach(t=>t.stop());if(epoch===cameraEpoch914){if(document.hidden&&fight7===f)f.resumeAR=paused151=true;stopCamera914()}return}
  cameraStream914=stream;const video=W7('camera914');video.srcObject=stream;await video.play();
  if(epoch!==cameraEpoch914||fight7!==f||document.hidden||paused151){if(epoch===cameraEpoch914){if(document.hidden&&fight7===f)f.resumeAR=paused151=true;stopCamera914()}return;}
  video.hidden=false;W7('ar914').hidden=false;W7('arena96').classList.add('camera914');W7('cameraToggle914').textContent='2D';
  W7('ar914').style.setProperty('--enemy914',paint8(owner8(goal7?.sector)));if(!tower924)startTower924();
  stream.getVideoTracks().forEach(t=>t.addEventListener('ended',()=>{if(cameraStream914===stream){
   stopCamera914();
   if(fight7===f){
    if(document.hidden||paused151)f.resumeAR=true;
    else combatNote151(tr151('Fotocamera interrotta · Tocca AR','Camera interrupted · Tap AR'))
   }
  }}));
 }catch(e){if(epoch===cameraEpoch914){stopCamera914();combatNote151(tr151('Fotocamera non disponibile · Tocca AR per riprovare','Camera unavailable · Tap AR to retry'))}}
 finally{if(epoch===cameraEpoch914)cameraPending914=false}
}
function startPreferredCamera914(){
 if(combatMode914()!=='camera'){W7('ar914').hidden=false;return}
 if(document.hidden||paused151){fight7.resumeAR=true;return}
 toggleCamera914()
}

window.addEventListener('pagehide',stopCamera914);

let walkSent922=0,walkBusy922=false;
function trackWalk922(fix){
 if(!window.onlineMode91||!live7||document.hidden||walkBusy922||!window.ucOnline91.profile()||!fix||fix.acc>20||fix.acc<=0||Date.now()-fix.t>15000||(fix.speed!=null&&(fix.speed<0||fix.speed>=2.8))||Date.now()-walkSent922<12000)return;
 walkSent922=Date.now();walkBusy922=true;
 window.ucOnline91.trackWalk(fix).catch(()=>{}).finally(()=>{walkBusy922=false});
}

let tower924=null,towerFrame924=0,towerPulse924=0;
function effects924(){try{return localStorage.getItem('uc.effects924')==='yes'}catch{return false}}
function primeAudio924(){}
function setupCombat924(){
 const enemy=owner8(goal7?.sector),arena=W7('arena96');
 arena.dataset.hudFaction=String(faction);arena.style.setProperty('--enemy924',paint8(enemy));W7('enemyName924').textContent=(enemy>=0?teams[enemy]:'NEUTRALE')+' · Torre LV '+(state8.cells[goal7?.sector]?.level||1);
 W7('combatFeedback938').textContent='CERCA IL BERSAGLIO';
 updateCombat924();
}
function updateCombat924(){
 if(!fight7)return;
 const left=Math.max(0,fight7.needed-fight7.h),bar=W7('hp924');bar.max=fight7.needed;bar.value=left;W7('hpText924').textContent='Resistenza '+Math.ceil(left/fight7.needed*100)+'% · '+fight7.n+' impulsi';
 const marks=W7('combatHits938');if(marks.children.length!==fight7.needed){marks.replaceChildren();for(let i=0;i<fight7.needed;i++)marks.append(document.createElement('b'));}Array.from(marks.children).forEach((el,i)=>el.classList.toggle('done938',i<fight7.h));
}
function impactCombat924(hit,won=false){
 towerPulse924=hit?1:-1;
 cinematicImpact938(hit,won);
 const impact=W7('impact924');if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&impact.animate){impact.style.color=hit?'#8fffff':'#ff793d';impact.animate([{opacity:.95,transform:'translate(-50%,-50%) scale(.25)'},{opacity:0,transform:'translate(-50%,-50%) scale(2.4)'}],{duration:380})}
 if(window.ucSound936?.vibration()){try{navigator.vibrate?.(won?[55,45,95]:hit?45:15)}catch{}}
}
function stopTower924(){
 cancelAnimationFrame(towerFrame924);towerFrame924=0;
 if(tower924){const {renderer,scene,host}=tower924;scene.traverse(o=>{if(!o.geometry?.userData.shared969)o.geometry?.dispose();if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()}});renderer.dispose();renderer.forceContextLoss?.();renderer.domElement.remove();host.classList.remove('webgl924');tower924=null}
}
// Shared smooth faction architecture, in metres relative to a normalized local origin.
function startTower924(){
 stopTower924();const host=W7('ar914').querySelector('.target914');if(!window.THREE&&typeof THREE==='undefined')return;
 let renderer=null,scene=null;
 try{
 const T=THREE;renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(window.ucPerf946?.ratio(1.5)??Math.min(1.5,devicePixelRatio||1));renderer.setSize(240,290,false);scene=new T.Scene();const camera=new T.PerspectiveCamera(36,240/290,.1,80);camera.position.set(5,3.8,8);camera.lookAt(0,2.4,0);
 const enemy=owner8(goal7?.sector),color=paint8(enemy);
 const lv=Math.max(1,Math.min(10,Number(state8.cells[goal7?.sector]?.level)||1));
 const model=towers969.create(T,enemy,lv),actualGroup=model.group;scene.add(actualGroup);
 const actualMesh=(geo,mat,x,y,z)=>{const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);actualGroup.add(obj);return obj};
 host.append(renderer.domElement);host.classList.add('webgl924');tower924={renderer,scene,host};towerPulse924=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let last=0;const energyMat=new T.MeshBasicMaterial({color,transparent:true,opacity:.24,depthWrite:false});const shield=actualMesh(new T.TorusGeometry(1.45,.025,6,40),energyMat,0,2.25,0);shield.rotation.x=Math.PI/2;
 function frame(t){if(!tower924||tower924.renderer!==renderer||!fight7||document.hidden){stopTower924();return}towerFrame924=requestAnimationFrame(frame);if(t-last<1000/(window.ucPerf946?.fps()||30)-1)return;last=t;const pulse=Math.abs(towerPulse924);if(!reduced){actualGroup.rotation.y=t*.00045;model.uniforms.eye.value.set(5,1.4,8).applyAxisAngle(actualGroup.up,-actualGroup.rotation.y);actualGroup.scale.setScalar(1-pulse*.035)}const health=fight7?Math.max(0,1-fight7.h/fight7.needed):1;energyMat.opacity=.12+.18*health+(reduced?0:pulse*.28);if(!reduced){shield.rotation.y=Math.sin(t*.001)*.35;shield.scale.setScalar(1+(1-health)*.15+pulse*.12);}actualGroup.userData.tick969(t,pulse+health*.2);towerPulse924*=.83;renderer.render(scene,camera)}
 towerFrame924=requestAnimationFrame(frame);
 }catch(e){if(scene)scene.traverse(o=>{if(!o.geometry?.userData.shared969)o.geometry?.dispose();o.material?.dispose?.()});renderer?.dispose();host.classList.remove('webgl924');renderer?.domElement.remove();tower924=null}
}

function syncSectorPanel931(){
 const panel=W7('sectorPanel931'),pick=W7('pick7'),earn=W7('earn8');
 if(!panel||!pick||!earn)return;
 const secondary=!pick.hidden&&pick.disabled&&!earn.hidden&&/^(Difesa massima|Torre alleata)/.test(pick.textContent);
 panel.classList.toggle('secondary931',secondary);
}
(function(){
 const panel=W7('sectorPanel931'),toggle=W7('sectorToggle931');
 if(!panel||!toggle)return;
 function labels132(){
  const v=panel.dataset.expanded==='true',en=document.documentElement.lang==='en';
  toggle.translate=false;
  toggle.setAttribute('aria-label',en?(v?'Collapse sector details':'Expand sector details'):(v?'Comprimi dettagli settore':'Espandi dettagli settore'));
  toggle.querySelector('b').textContent=en?(v?'Less':'Details'):(v?'Riduci':'Dettagli')
 }
 function expand(v){
  panel.dataset.expanded=String(v);toggle.setAttribute('aria-expanded',String(v));panel.scrollTop=0;labels132()
 }
 labels132();
 new MutationObserver(()=>{labels132();if(live7&&!fight7)renderTactical948()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 toggle.addEventListener('click',()=>expand(panel.dataset.expanded!=='true'));
 let touch=null;
 toggle.addEventListener('touchstart',e=>{touch=e.changedTouches[0].clientY},{passive:true});
 toggle.addEventListener('touchend',e=>{if(touch===null)return;const delta=e.changedTouches[0].clientY-touch;touch=null;if(Math.abs(delta)>25){expand(delta<0);e.preventDefault()}},{passive:false});
 toggle.addEventListener('touchcancel',()=>{touch=null},{passive:true});
 new MutationObserver(syncSectorPanel931).observe(W7('pick7'),{attributes:true,childList:true,characterData:true,subtree:true,attributeFilter:['hidden','disabled']});
 new MutationObserver(syncSectorPanel931).observe(W7('earn8'),{attributes:true,attributeFilter:['hidden','disabled']});
})();

const fluidAnimations932=new WeakMap();
function reduced932(){return window.ucPerf946?.reduced()||matchMedia('(prefers-reduced-motion: reduce)').matches}
function animate932(node,kind='pane',delta=0){
 if(!node||node.hidden||reduced932()||!node.animate)return;
 fluidAnimations932.get(node)?.cancel();
 const frames=kind==='resize'?[{clipPath:'inset('+Math.max(0,-delta)+'px 0 0 0)',opacity:.84},{clipPath:'inset(0px 0 0 0)',opacity:1}]:kind==='story'?[{opacity:.42},{opacity:1}]:[{opacity:.55,translate:'0 -7px'},{opacity:1,translate:'0 0'}];
 try{const a=node.animate(frames,{duration:kind==='resize'?210:220,easing:'cubic-bezier(.2,.8,.2,1)'});fluidAnimations932.set(node,a)}catch{}
}
(function(){
 const radar=W7('radar8');
 if(radar)new MutationObserver(()=>{if(!radar.hidden)animate932(radar)}).observe(radar,{attributes:true,attributeFilter:['hidden']});
})();

// Cosmetic-only combat effects; no impact on timing, rewards or server state.
function cinematicImpact938(hit,won){
 const fx=W7('combatFx938'),feedback=W7('combatFeedback938');
 feedback.textContent=won?'TORRE ESPUGNATA':hit?'COLPO A SEGNO':'IMPULSO MANCATO';
 feedback.style.color=hit?'#8fffff':'#ffb086';
 if(reduced932()||!fx.animate)return;
 fx.style.setProperty('--impact938',hit?'#8fffff':'#ff915f');
 const ring=fx.querySelector('.combatRing938'),beam=fx.querySelector('.combatBeam938'),particles=fx.querySelector('.combatParticles938');
 for(const el of [ring,beam,particles])el.getAnimations?.().forEach(a=>a.cancel());
 ring.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:.85},{transform:'translate(-50%,-50%) scale(2.2)',opacity:0}],{duration:420,easing:'ease-out'});
 beam.animate([{transform:'rotate(-28deg) scaleY(.1)',opacity:.85},{transform:'rotate(-28deg) scaleY(1)',opacity:0}],{duration:200,easing:'ease-out'});
 particles.replaceChildren();for(let i=0;i<(hit?12:5);i++){const el=document.createElement('b'),a=i*2*Math.PI/(hit?12:5),r=45+(i%3)*16;particles.append(el);el.animate([{transform:'translate(0,0)',opacity:.85},{transform:'translate('+Math.cos(a)*r+'px,'+Math.sin(a)*r+'px)',opacity:0}],{duration:360+(i%3)*45,easing:'ease-out'});}
}

// Set the theme before entering the map, including the saved local profile.
theme95(typeof choice81!=='undefined'&&!locked81()&&Number.isInteger(choice81)?choice81:faction);

 // Read-only tactical estimates. The combat RPC remains authoritative.
function tacticalData948(p){
 if(!p?.sector||p.inspect)return null;
 const online=window.onlineMode91,k=p.sector,t=state8.cells[k],o=owner8(k),profile=online?window.ucOnline91.profile():null;
 if(online&&(!onlineReady91||!profile||!atlas7||atlas7.getZoom()<10))return {type:'In verifica',color:'#b5c9d6',metrics:[],note:'Attendi la sincronizzazione del settore.'};
 const lv=Math.max(1,Math.min(10,Number(t?.level)||1)),allied=o===faction,own=allied&&(!online||t?.ownerId===profile?.id),levels=online?window.ucOnline91.progression()?.levels:d.l;
 const dist=fix7?Math.round(dist7(fix7.xy,p.xy))+' m':'GPS non attivo';
 const valid=!!fix7&&fresh7()&&(online?key8(fix7.xy)===k:dist7(fix7.xy,p.xy)<=40||key8(fix7.xy)===k);
 const status=valid?'In portata':!fresh7()?gpsBlock94():online?'Entra nel settore':'Fuori portata';
 const metrics=[['Distanza',dist],['Posizione',status]];
 const base=levels?coreGain934(levels[0]):null;
 const fmt=n=>n===null?'Da sincronizzare':n+' Ti';
 let type=allied?'Alleato':o<0?'Neutrale':'Nemico',note=online?'Valori indicativi · Verifica finale del server.':'Valori della partita locale.';
 if(allied){
  if(t){metrics.push(['Difesa','LV '+lv],['Rinforzo',!own?'Solo proprietario':lv>=10?'MAX':towerPrice935(lv)+' Ti']);note='Raccolta prevista · '+income970(k).amount+' Ti, se disponibile.'}
  else {metrics.push(['Azione','Costruisci torre'],['Difesa iniziale','LV 1']);note='Presidio alleato · Nessun combattimento.'}
 }else if(online&&!t){
  metrics.push(['Azione','Conquista diretta'],['Ricompensa max',fmt(base)]);note='Nessun combattimento · Ricompensa soggetta alla verifica del server.';
 }else{
  const need=2+lv,shots=levels?coreAmmo934(levels[1])+lv-1:null;
  const reward=online?(base===null?null:base+15*(lv-1)):(!t&&!won7[p.key]?base:0);
  metrics.push(['Difesa',t?'LV '+lv:'Nucleo'],['Colpi a segno',String(need)],['Impulsi',shots===null?'Da sincronizzare':String(shots)],['Ricompensa max',fmt(reward)]);
  if(levels)metrics.push(['Aggancio',coreRadar934(levels[2]).toLocaleString('it')+'%']);
  note=online?'Ricompensa massima, non garantita · Una volta al giorno per settore.':'Ricompensa locale prevista · Solo prima conquista valida.';
 }
 const net=bonus970(k);
 if(net?.defense){
  metrics.push(['Rete',net.keys.length+' torri'],['Scudo','+'+net.defense+'%']);
  if(allied)metrics.push(['Produzione','+'+net.production+'%']);
  if(network970(o).strategic.has(k))note='Torre strategica · '+note;
 }
 return {type,color:paint8(o),metrics,note};
}
function radarTactical948(p){
 const x=tacticalData948(p);if(!x)return '';
 const m=Object.fromEntries(x.metrics);
 if(m['Colpi a segno'])return m['Colpi a segno']+' centri · '+m['Impulsi']+' impulsi · max '+m['Ricompensa max'];
 if(m['Rinforzo'])return 'Rinforzo: '+m['Rinforzo'];
 if(m['Azione'])return m['Azione']+(m['Ricompensa max']?' · max '+m['Ricompensa max']:'');
 return '';
}
var tacticalSignature948='',tacticalLoading948=false,tacticalRetry948=0;
// Presentation only. Radar and action eligibility still use the original data.
const paths132={
 field:'M12 3 2 21H22Z',
 location:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 shield:'M12 2 3 6v5q1 7 9 11 8-4 9-11V6Z M12 7v9M8 11h8',
 net:'M9 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M2 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0M16 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0M10 8l-4 7m8-7 4 7M8 18h8',
 armor:'M12 2 3 6v5q1 7 9 11 8-4 9-11V6Z M8 12l3 3 5-6',
 bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',
 stock:'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10',
 aim:'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 1v6m0 10v6M1 12h6m10 0h6'
};
function renderHud132(x,owner,en){
 const tr=(it,eng)=>en?eng:it,metrics=new Map(x.metrics),k=goal7.sector;
 const title=W7('tacticalType948'),checking=x.type==='In verifica';
 title.translate=false;
 title.textContent=checking?tr('In verifica','Checking'):owner<0?tr('Neutrale','Neutral'):teams[owner]+' · '+(owner===faction?tr('Alleato','Allied'):tr('Nemico','Enemy'));
 title.style.color=x.color;
 const stats=W7('tacticalStats948');stats.translate=false;stats.replaceChildren();
 function metric(icon,label,value){
  const cell=document.createElement('div'),name=document.createElement('small'),val=document.createElement('strong');
  cell.className='tacticalMetric948';cell.title=label+' · '+value;
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d',paths132[icon]);svg.append(path);
  name.textContent=label;val.textContent=value;cell.append(svg,name,val);stats.append(cell)
 }
 const pos=checking?'…':!fresh7()?(fix7?tr('Verifica GPS','Check GPS'):tr('GPS assente','No GPS')):metrics.get('Posizione')==='In portata'?tr('In portata','In range'):tr('Fuori raggio','Out of range');
 const net=metrics.get('Rete'),def=metrics.get('Difesa');
 metric('location',tr('Posizione','Position'),pos);
 metric('shield',tr('Difesa','Defense'),def==='Nucleo'?tr('Nucleo','Core'):def||'—');
 metric('net',tr('Rete','Network'),net?(en?net.replace('torri','towers'):net):'—');
 if(!checking&&state8.cells[k]){
  metric('armor',tr('Scudo','Shield'),metrics.get('Scudo')||'0%');
  if(owner===faction){
   metric('bolt',tr('Produzione','Production'),metrics.get('Produzione')||'0%');
   metric('stock',tr('Raccolta prevista','Est. collection'),income970(k).amount+' Ti')
   if(window.onlineMode91&&onlineReady91){
    const fields=triangles145(k,faction);
    metric('field',tr('Triangolazioni','Triangles'),String(fields.length));
    metric('bolt',tr('Totale campi','Field total'),fields.reduce((s,f)=>s+f.rate,0)+' Ti/h')
   }
  }
 }
 for(const [key,eng,icon] of [['Rinforzo','Reinforce','shield'],['Colpi a segno','Hits','aim'],['Impulsi','Shots','bolt'],['Ricompensa max','Max reward','stock'],['Aggancio','Lock-on','aim'],['Azione','Action','aim'],['Difesa iniziale','Initial defense','shield']]){
  if(!metrics.has(key)||(key==='Rinforzo'&&metrics.has('Rete')&&metrics.get('Posizione')==='In portata'))continue;
  const value=metrics.get(key);
  metric(icon,tr(key,eng),en?({'Solo proprietario':'Owner only','Da sincronizzare':'Pending','Conquista diretta':'Capture','Costruisci torre':'Build tower'}[value]||value.replace(',','.')):value)
 }
 const note=W7('tacticalNote948');note.translate=false;
 const strategic=x.note.startsWith('Torre strategica');
 note.textContent=(strategic?tr('Torre strategica · ','Strategic tower · '):'')+(checking?tr('Sincronizzazione…','Synchronizing…'):metrics.has('Ricompensa max')?(window.onlineMode91?tr('Premio soggetto a verifica, una volta al giorno.','Reward subject to verification, once per day.'):tr('Premio solo alla prima conquista valida.','Reward on first valid capture only.')):'');
}
function renderTactical948(){
 const box=W7('tactical948');if(!box)return;
 if(fight7||!goal7?.sector||goal7.inspect){box.hidden=true;tacticalSignature948='';return}
 const x=tacticalData948(goal7);if(!x){box.hidden=true;return}
 if(window.onlineMode91&&onlineReady91&&window.ucOnline91.profile()&&!window.ucOnline91.progression()&&!tacticalLoading948&&!onlineBusy91&&Date.now()>tacticalRetry948){
  tacticalLoading948=true;tacticalRetry948=Date.now()+15000;
  window.ucOnline91.progressionLoad().then(()=>{if(window.onlineMode91&&live7){renderTactical948();if(!W7('radar8').hidden)list8()}}).catch(()=>{}).finally(()=>{tacticalLoading948=false});
 }
 box.hidden=false;
 const owner=owner8(goal7.sector),en=document.documentElement.lang==='en';
 const sig=JSON.stringify([goal7.sector,owner,en,x]);if(sig===tacticalSignature948)return;
 tacticalSignature948=sig;renderHud132(x,owner,en);
}

 // Cosmetic-only map enhancements. No changes to coordinates, sectors or server rules.
var mapLinks950=[],mapStyleKey950='';
function applyMapStyle950(pitch){
 if(!ready7||!atlas7)return;
 const q=window.ucPerf946?.effective()||'medium',reduced=window.ucPerf946?.reduced()||false,c=colors[faction],is3d=(pitch??atlas7.getPitch())>15,key=[q,reduced,c,is3d].join(':');
 if(key===mapStyleKey950)return;mapStyleKey950=key;
 const paint=(id,k,v)=>{if(atlas7.getLayer(id))atlas7.setPaintProperty(id,k,v)};
 const visible=(id,on)=>{if(atlas7.getLayer(id))atlas7.setLayoutProperty(id,'visibility',on?'visible':'none')};
 for(const [id,k] of [['playerHalo97','circle-color'],['track','circle-color']])paint(id,k,c);
 paint('roadGlow95','line-opacity',q==='high'?.12:.07);paint('energy8','line-opacity',q==='low'?.22:.58);
 paint('sectorGlow97','line-opacity',['case',['get','claimed'],q==='low'?.18:.5,0]);
 visible('beacon950',is3d&&q!=='low');
 signature8='';if(live7)rebuild8();
}
window.addEventListener('resize',()=>{if(ready7&&live7)applyMapStyle950()});
setInterval(drawFlow970,40);
document.addEventListener('visibilitychange',()=>{if(document.hidden)hideFlow997()});

// Local operation history, independent of online server events.
function localBattle952(){try{const a=JSON.parse(localStorage.getItem('uc.battle952')||'[]');return Array.isArray(a)?a:[]}catch{return []}}
function recordBattle952(kind,sector,detail,ti,xp){try{const rows=localBattle952();rows.unshift({kind,sector:String(sector||''),detail,ti,xp,created_at:new Date().toISOString()});localStorage.setItem('uc.battle952',JSON.stringify(rows.slice(0,200)))}catch{}}

// Territory Network: topology derived from confirmed towers, never from unbuilt sectors.
function neighbors954(k){const [q,r]=k.split(':').map(Number);return [[1,0],[0,1],[1,-1],[-1,0],[0,-1],[-1,1]].map(([x,y])=>(q+x)+':'+(r+y))}
function territoryNetwork954(cells,team){
 const own=new Map(Object.entries(cells).filter(([k,v])=>/^-?\d+:-?\d+$/.test(k)&&v.owner===team&&Array.isArray(v.xy)&&v.xy.length===2&&v.xy.every(Number.isFinite))),seen=new Set(),groups=[];
 for(const k of own.keys()){if(seen.has(k))continue;const queue=[k];seen.add(k);let links=0,power=0;for(let i=0;i<queue.length;i++){const id=queue[i];power+=Number(own.get(id).level)||1;for(const n of neighbors954(id)){if(!own.has(n))continue;links++;if(!seen.has(n)){seen.add(n);queue.push(n)}}}groups.push({keys:queue,links:links/2,power})}
 groups.sort((a,b)=>b.keys.length-a.keys.length||b.links-a.links);const candidates=new Map();
 for(const k of own.keys())for(const n of neighbors954(k)){if(cells[n])continue;if(!candidates.has(n))candidates.set(n,new Set());candidates.get(n).add(k)}
 const groupOf=new Map();groups.forEach((v,i)=>v.keys.forEach(k=>groupOf.set(k,i)));
 const expansion=[...candidates].map(([key,adj])=>({key,links:adj.size,networks:new Set([...adj].map(k=>groupOf.get(k))).size})).sort((a,b)=>b.networks-a.networks||b.links-a.links||a.key.localeCompare(b.key));
 const strategic=articulation970(own),lookup=new Map();
 for(const g of groups){
  Object.assign(g,rates970(g.keys.length));
  g.bridges=g.keys.filter(k=>strategic.has(k));
  for(const k of g.keys)lookup.set(k,g)
 }
 return {own,groups,strategic,lookup,expansion,links:groups.reduce((n,x)=>n+x.links,0),isolated:groups.filter(x=>x.keys.length===1).length};
}
function sectorCenter954(k){const [q,r]=k.split(':').map(Number);return [side8*Math.sqrt(3)*(q+r/2)/earth8/rad7,Math.atan(Math.sinh(1.5*side8*r/earth8))/rad7]}
function networkFocus954(k){if(!ready7||!live7||fight7)return;const xy=state8.cells[k]?.xy||sectorCenter954(k);if(!xy.every(Number.isFinite)||Math.abs(xy[1])>85.05113)return;if($('panel92').open)$('panel92').close();$('radar8').hidden=true;active81(0);clearTimeout(timer82);track7=false;if(target7({sector:k,xy,key:xy.map(n=>n.toFixed(5)).join(','),name:state8.cells[k]?.name||'Settore '+k})===false)return;atlas7.easeTo({center:xy,zoom:Math.max(16.7,atlas7.getZoom())})}

// Defense Center: descriptive assessment of existing tower levels and known neighbors.
function defenseState955(cells,team,online,uid){
 const rows=[];
 for(const [key,t] of Object.entries(cells)){
  if(!/^-?\d+:-?\d+$/.test(key)||t.owner!==team||(online&&t.ownerId!==uid))continue;
  const level=Math.min(10,Math.max(1,Number(t.level)||1)),near=neighbors954(key).map(k=>cells[k]).filter(Boolean),allies=near.filter(x=>x.owner===team).length,enemies=near.filter(x=>x.owner!==team&&x.owner>=0).length;
  const risk=level<=3&&(enemies>0||allies===0)?'high':level<=5||enemies>allies||allies===0?'medium':'low';
  rows.push({key,level,allies,enemies,risk,cost:towerPrice935(level),hits:2+level});
 }
 const order={high:0,medium:1,low:2};
 return rows.sort((a,b)=>order[a.risk]-order[b.risk]||b.enemies-a.enemies||a.level-b.level||a.key.localeCompare(b.key));
}

// Offline timed drops; online uses the existing server-authoritative allied collection.
function supplyHash956(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
function supplyWindow956(){return Math.floor(Date.now()/21600000)}
function supplyLocal956(){const day=new Date().toISOString().slice(0,10);if(state8.supply956?.day!==day||!Array.isArray(state8.supply956.claimed))state8.supply956={day,claimed:[]};return state8.supply956}
function supplyDrops956(){
 if(!ready7||!atlas7)return [];
 const online=!!window.onlineMode91,center=atlas7.getCenter().toArray(),windowId=supplyWindow956(),rows=[];
 if(online){if(!onlineReady91||!claimsReady975())return [];for(const [key,t] of Object.entries(state8.cells))if(t.owner===faction&&Array.isArray(t.xy)&&dist7(center,t.xy)<1400&&!collected913.has(collectionKey913(key)))rows.push({key,xy:t.xy,reward:income970(key).amount,online:true});return rows.sort((a,b)=>dist7(center,a.xy)-dist7(center,b.xy)).slice(0,24)}
 const data=supplyLocal956();if(data.claimed.length>=3)return [];
 const [q,r]=axial8(center);
 for(let x=-7;x<=7;x++)for(let y=-7;y<=7;y++){const key=(q+x)+':'+(r+y),id=windowId+'|'+key,hash=supplyHash956(id);if(hash%19!==0||data.claimed.some(v=>v.split('|').pop()===key))continue;const xy=sectorCenter954(key);if(Math.abs(xy[1])>85.05113||dist7(center,xy)>1100)continue;rows.push({key,xy,id,reward:50,online:false})}
 return rows.sort((a,b)=>dist7(center,a.xy)-dist7(center,b.xy)).slice(0,24)
}
function canUpgrade168(k){
 const xy=state8.cells[k]?.xy;
 return !!(xy&&fresh7()&&(key8(fix7.xy)===k||dist7(fix7.xy,xy)<=40))
}
function canCollect168(k){
 return !!(k&&fresh7()&&(key8(fix7.xy)===k||dist7(fix7.xy,dropPoint165({key:k,xy:sectorCenter954(k)}))<=40))
}
function claimSupply956(key){
 if(window.onlineMode91||fight7||!canCollect168(key))return false;
 const data=supplyLocal956(),id=supplyWindow956()+'|'+key;if(supplyHash956(id)%19!==0||data.claimed.length>=3||data.claimed.some(v=>v.split('|').pop()===key))return false;
 data.claimed.push(id);try{localStorage.setItem('uc.territory8',JSON.stringify(state8))}catch{data.claimed.pop();flash8('Salvataggio non disponibile');return false}d.ti+=50;save();recordBattle952('resource',key,'Supply Drop recuperato',50,0);refreshResource975();read7();flash8('SUPPLY DROP · +50 Ti');return true
}
let explorer166=null,flight166=null,droneUid166='',droneLv166=1;
window.syncExplorer166=(r,online)=>{
 if(online&&window.onlineMode91){droneUid166=window.ucOnline91.profile()?.id;droneLv166=r.devices?.explorer_drone||1}
};
function range166(){
 const lv=window.onlineMode91?(droneUid166===window.ucOnline91.profile()?.id?droneLv166:1):d.shop116?.devices?.explorer_drone;
 return [0,250,500,1000,2000,5000][lv]||250
}
function hide166(){flight166=null;if(explorer166)explorer166.hidden=true}
function draw166(){
 if(!flight166)return;
 if(!live7||!fix7||!goal7||!atlas7){hide166();return}
 const f=flight166,t=Math.min(1,(performance.now()-f.start)/f.duration),v=t*t*(3-2*t);
 f.pos=f.from.map((x,i)=>x+(f.to[i]-x)*v);
 const p=atlas7.project(f.pos);
 explorer166.hidden=!!fight7;
 explorer166.style.transform='translate3d('+(p.x+(f.home?34*(1-v):0))+'px,'+(p.y+(f.home?31*(1-v):0)-16*Math.sin(Math.PI*t))+'px,0)';
 if(t<1&&!f.raf)f.raf=requestAnimationFrame(()=>{f.raf=0;if(f===flight166)draw166()})
}
const explorerSprites170=["data:image/webp;base64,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","data:image/webp;base64,UklGRr5AAABXRUJQVlA4WAoAAAAQAAAAPwEAuQAAQUxQSJcbAAAB0If/k2K5zVU15+yuVrBiNknGWI5RdowyJWYMmZmZQ29iCpmZHTRjyEyJmZkdWczSWqulc2aqfrXvvXd6euCc1dHz3H8iYgLo/3ds+VbzKp7Jd663imefz3+8aqd0acdNLat0Rj0bvjWZeFXBwHINbDWrung/Yi5Y0+BGZfvduGjMx3dWe39dLhrvv0OjsvHfphaNBv45DMN/jaQiM/OOT2zWqAx97Ik1i7bWuxJFn04pVrDVq0+OalSC33RdPbhgOy0UkSX7FIlpzb93XtXcqNCPO5adUioS09kVEan8MigMM7VesaL9aG5YNvlapm9XHGYedD9EoujRtqIwMx+yJJy9NTWsI5+Jqo+OLQpzwJM/UBGJPl6/IMxM676r8sr4xqX0u7DacenAogQB77xQYsv2KQYz85DrK2F0aws3LLTzgkrvwlOaC1M6qTMSEek9qyhB+YQlYbX7ZGpgRr9Y7a1M34O5AMxBqfX6aiSqKteVisBcKk37qBqG87ZvZErXVquV6uMTqCATnw8jVVU8NawQQbDm49UwlNcmUCN7dGc1rHb8rKUgW30ViSoUM75djMG/6Q7DUP44gLiBmTozCsNw9v5cjB+3R6IA0PXjYhy0QCKJKucwNzIjn9MoiuT19QrR+utKgl4SFIA2ex8iIgt3poamfI04bx5YAB77pIg6+p5oK8Cw+6Dx1yZSY3tUj6oq2g/iAmz6X1WXTd8gv+CEbgNU5fqm/qfc1K9MnQ9VKF5drwA/6FBVODr3y4mZvvV+HwBo18HUj7auNyI28vCdRwb9x5hXoaoqPdcPzq3pV5Eq4mZ2YS7MTG03C+I289v9xpDNjr3jspGxYK9Xnrh4j9VK/UTTzeoIFx4R5NV2Hzz+9/7mnMqndsDZ99zw/mHgJqc+/PmilzcmZ+mIOb2L37p6z9FBf0BHdoqj8vYm+RCt8Zopkt4amwMz01afm8uuL9U7Jmpa66C/ft1d6f5qD0occN6yahQufu4X00YH9W+T/7qqPXcMzWmbWeoys745m2bHHPCwP4Tqqh5L9b48Ya+r32oPo0p1yWlNSTTol8vCMNLqwn9fuu3getf290hEJIqi9rOa8mA+qdvHOn+Qy4AzlknCoq3rW2ncHpe/tDiMwjCsdlw0kHwH/WxpKKowmfvQKVuNLtUzPrc7krjqnH1yYB56lyoAmDP8OWfFzE0HzBBVBVTx2pi6xRSM2uW3rywNRUSiMOz4fRv5D7qkQ1UBVen8+rHzN2muXzRtbhRFoqqK58dnxkzbTfcAoPe3ZUXMaz8rMedt5brVssnZjy+IoOKMuq4dTuxHw28JAYdE0vvpNdOG162Jr0SROLT3vFJm1PaHKMXcHwfMnAk1/bxTNLFyMtXn0rg9bvi8Aqiquu4aQ5yGJtwXQeMSr85/8vxthtclbv1DFInGYV9tlREz7b9IHJYQvbURZbXZF5qMxTvW3tDmDIZte+F/lggUANT9/DrElH6NR8ShKiJRJD1znzhzw5YMJo6vLWY+q8cFQP7clhENeUBcSJDeK1qDbAbcoD7vrlFjPOGokwZzigFTzvzXrIqqwh3DR1sTU5brPiEuVXFqzyc37j0uSLPedadMKtUQMe26UJL0m+ODLJhp65mqCi+VL6ZyJrzvQgBIuHdQTTVteM6Lb2/NzB48dr9bP69CVRUeglkHMGW8wWOhqgLqBlSl/ZUrDliz7MU/+ur1S6aNrKU13nAgJp9ul4rjbXdEqoibCypdVw5nzmCTtzQGqIr0nsc1NHDqlZ90fnNGmZnZNXT7C19cFomoKpJVRGYcUqbM134oRPo+6/rwuj3HNxGzg1ouXtE967HT1ykRMdcCD7gzjBROFXlhXeYEjgdBEAw+d7nCnQSVZb8YQunb/qxIEIlmbU+1yhMOv/frSlh5YCQ7iZrWPPzR+RFURBVOs1gUzji0TDlOfioDAIZvXv7VtsMpcY2nK2HU9d6FGzcTcy3w6V2Rqkuleu1g5hgzMxGXyuWhFy1Hspcu/dlgYi/m4Kh2v8fGcI0M/cFzKzSqhl9sTTHi4dN+/2YnoE44zRXOPaGZOQfa8l3LQlURzn7oiNUDB+0+IwxDqX5x9TYDqRZo2rxQPGThAQEn0tgf7Tm6eeBpy1S9kCC67IIBNOGQwzdqSqCNPkDMLBb1XtJSA0w0/vAHl6hIFHWcUmYmat7g5L/Pj6CJSLH0JwM5H9r5Y8tGFdb1+sXbDyUibr1oRRSJQOf9dY+2whHTxJcjDxX580AXDdnvn+2LHjz0mBkiHoBLVVV04UlHvNjZ+clv1knYpV1dFlv2w6AGShue++IKqIhE8vBopmDsXjd82mtQBRBDyp6rh1JevOd0SwcHVKvz/nXWliPKNPaeaiSqsL72h/YbxTmVSqm4+dqKqCbhkSGO0kY3zYtEZOniSNTLHVOR9m8AaOW1QwcTMdPWixBDLIo+mcLpuK0pByYK1r/0iyo0LvLpDk0jtvn5v7+BQeFt5vO3CcTMlG9w8DzTVEgQkd7Zj/18hxGbvCOx+JInTl6vnMuEfZtT0Q8WJUBV7enhzAGPOPqNqojGRTNTUVWFii77w7eZA95ucQJiDw3NYI0jB+VAzVN++l5kmtj56z1+8djsqiG1mVmCvbYJFbF83DxVVZeZw61xoDrnn8ff2KNwqmr3R1dvPyiH0XfvyX7EtMa/I1WNAbB3Vg9KpY3v+kZEVRVQVWSpqgAUAFRE5NOTRgS881IXYj0/C5j8mQZe8csgMx63901fVOGpy96eHwKq2RgAVX1jaypm07FzIlFNMB+3qmj34koCVFWjufcdtFpTEHAmTbe9uhGxHzf9puI1c7Omgbu8GIqoKgqqqmpdf/5W0z7fQNUl4eK9yJ+Zg0OmH0oZMjPR2BNeaFeoD9SQcYKKvLstFbXltAUiDnOmgaoqFDAzAFBVEf3m+dPWbaZsT+28YxixDzEd0K4Kjx1HHfxOGMVQJCB8btoPO6BI+mh9P2amKa/O3CYDJgrGHfjPToMqCpkUzdyfC0Ot5y9XL7MUUFWFwxBXZ+fbF23alMmuS9pPL/sRjX1AfL7Y/xezRERUUXCVN361GKoaU5l7RksaGnFn1/uTUjFRy5Sf/GcZimsuleXnNDEXhXnEQ1D1shSJMYs5VTX84pqdh2aw/pfh17sz+9E6T0oSZj6wXEVEHRbPw8w8oOG8Lo0DwKLTWonZg5mbL1gWPj6UOAUN3/3WL6ooriVC5Z+jqUi87zKoKlAAswRAVaMFjx43KUgz8j9h+Pwk8mea8q8oQcOqugGYOztzJ4mKQ2GdFw4kZvKinaZXoxvLxOw1/rBHFilUc7F4Bli4H3FxiLntjkhVNSe4zEtUu94+f5NxrV7Nf4nC3puHpmBe/8Gwrw9QX3ggc/MHAHWjb/nFwygl0/hHqmF4AbFHedJ2xz67XKGqyNN8LBlAeN1ApiIzrf8fER/kY+ZK7pn+xn0nfWtAAvP/9IbSeVbZizgIJv/puWdWqKrCOwYAlomlh1Ol++OPzxxIKZmH/r5bpPNHMWamYNR3r/1oaQ9UkbcrJaB4ewMqNjPvNUckCZknmXmpWl9f5bPrdx4UY6ZDvonEvpyaKpiw9pgLl4nC28wMAMwslWXrQHjXBhs2U6qmU5aoYs7mDmrd6MzHF6DPDADMXJaNZQlAlx/DBSPmAZdVCmXmkRjNuHWvUUQc8E6zIlG5fbAfB0EQ0OrP+lhiDGZWCDMDsGR3Yk7DNPVjVbVXJzATtX332o+6RAHEzDcLyxKA6sPDqXi07quqQIGcHqqq4dLnfzp1MPMmH0WqOn9vL3Jt/aWouswNp/lYXgZ0Hc0Bcwoa/leJ3TWYShN/+OCCSEVjAMwXAMxiZuawLBGftxsVnzk4bHF+yAGqqrBw1v1Hb7rVK6Kq0T/H+HEQcMu1UZJl55mD/mEAp+IjV0BV5bLRO1z6ZqdBVZGYgbnM8ggva+Va4GF3RIgbUpuZOSw1AJhZDDEo0PPVU5/GZMXZZT+m5u1mQBV+iFscBZLPjxpGaUc/1weoho//fZ70wd+ysASDmQFIp/bGOlwDxEybvGsxwFKYM5vkmFsBINKYfL41MSdR07RbP45U4TQ34mbwMsByhoRL7j5wrBcHx3chLhFSWzqYIcnMkAmWHMRMtRkc3QF1uGH+gBUhOSYPjeGA3cGki2YoPF2IWxyAwQBYAQFA2//1vWbi5M0+NIe/mcHSOuKWjGzkpoFUsyP+niJtgcwAQEW6zmsO3OVpj1WgmmROuA1uK4ohrp8fNySp7WaB08zDMk0yXwCWyj7ZmGqW6YClMcsWxVPRt9culYIg4NL+nwGqSDQ/M3NY5kjnhMz96XBy7b9AYxYvBuCRaccJQe0QDbk9AixLxK0oZmYAoKrLj2guBQEPPWZ6H7wzMMAyB5AJoNJ+x5SAmYL1/hX5mMuyMzMAyENvG0I1PW1un2WHIpkZoCrvnL7FsJapty9UJJqXxcwZQzYALFtAJXx773LrRhf8p1u8LGZZAxbPBagcQrW9xpv/mwf84GUZQRU90+/9xavdUZKZmY834pkYLDsVfHLuTR/3qKpfrvkBQNf3a4ubfqNFgcHLYJbK4DRUwkj8MnbAYGZIkT2gqlpRQ6IVOSM47YNJtUW00eeGHGBmgJnB6RVPZRYDoKoJliHg5y6M08xqIVs4VS4v1xiXLhYgB7eZOZDGLJW5oIq41RezJHNYjkCBFF9uQbVG67xhWZifxTNKn+C0jJOsFjwBWL4FUqw4vVxrRLzn7L5crOAuK2omcOZWF+HU6k1tVAfLp63oSwff7OABeBQ9A/QTSFS8ti7VxcG3qBkAeKAQvnUIdQpACsXc/ZjrAq31vMELqfOrXfQb8PZbclKZ6uX2X0AVAMwMWdZUXxHMG4CZ5YRiweBWVU2AW3t/1UJ1MzhmmarCU1W1TvT19aVDPnUWnur2Uzw9juro4JtCUU1SFfjXlqVG/wH/mKgCMMRVMWsXqqvrv67iI9Uvn1hmWg8yRF0AUDzI+++viGJOVe39WbmuMH9/oai6VDHzwPGnfY4aAJCAQsRrBgWAv7XfOXWTWytIVFV9aBTVmdbf9qqqAlBVnb1jacAOD64oniUBKEptFsR8DJ8e0RYMui3y+mxLqrvjHo1E3SLdp5eYRpz8oUARzwQeAJCQnA9QD6w4qoqOh7cuBaXVXpIEVVlyRFB/aLP3RURccu9gIuIpNy5VjSEDAHAhA8SzshhqragOVel9/ehRFAS841x1qUr371upDvMx7VEkIioi8tkGFB945CeRZoPasRj6BXMtuGId5iAIgnN7kiT65wSqy213xTQWdfzIQbzlPe21gnyA+genvPHDVgqCIOC2hzVJv96J6vQWn4ioqopE4RWlGDONOPKtyNLD7bB0SKwhAKlQODit+8/rEzEHQUBTvkJSz8+b61Vw6nIRUVUReW5UjJg5+PZt3/SlMofVFIoFoEBIVMWM84YTu+ngLk3AY+Oobo+4S+Kqogt3chAz05CDXq72GQC4kOyDLKyfQqKi6+HtyhSPNd+CBJu9I9XxTd4Jw5hq9KvA4V7tZ1+rimZlZplY9gkwA5CR5QIkATmoqnx26ghKZlrnQ1Mnqhc21TM+eGHVZU8P9aLyDo+sCCM1M3h7pMwLHsghfeFUZMV9W5A3H96piU9MpLo++IaeyIHZm/sRjfnJV9WY1Q2rFW8gEwNU5auzhpN/6x1I+GwHrm+0zsvi0N5jUzA17fhwB2DIAEAKAwyWX2IxAFiRgc6Hti8Ts9dabye0n1Cuc0wHLFL3Hc1+RExjLvhakQ7xNGaGeEaWBoWwHOAHOPTzU0cSM5P3HksT7mzjOkc04KpQHO+smYp5wN7PV6xIQCGAIuQIpIBZX+89WwTEaYJLRBVQ+2Qzqn+0zqsiqirtB6UhZubJv55rgKp6GABLD89CoHCIu/wR61v4ixFEREz+Y17sQ3zZkQEz1X0+YHYYiUTRXwalcTbt8o/OmCoAxMwHcMC7fsEDMENcVasv7NVEWe7Z0WcAqr8dQFly3aEB/9MRxT+dkgnR6LOni4ioZoe8LJ3VCBLgqVj829Uo0+CyPjND32urU5bMXHdo9WfCMIrC5YdlRKXdX6yIiALm9kIhrEgolrz1wxbKdtSLMVtxKGXLVHeZf7AwDMOwekNzRkTrXj4z9DIkuBPMYsjEskIWBhTHlt+6PmW97UIDYH8dklEdZh50bXc1DMNXJ2ZGA/Z4uktgbqSB2+KZmSWZuWCZJwFIMoelseknDaLMz66qKj7dnPoPWv/FajUMF+2WGTNPvnSGueH2MIe5szNzWAESAQOQYAAshVWf3LFEmbc9qqracVqp3yAiPmB+GIY9vylnFW/Z7emKwdvDvwhuICe4AJd/zP57wXjKcZtZURRVbxlK/eqAK3vDsPrixDyIxl/6japqTimBNOZbCMsIAKJ/bh1Q5sxNF/WGYfjCJOpn13k9rFYX7J4PDbqkU9QJwIqBPFA8IOnpyZQ9M098IQrD2XtQf8s/Xlyt9PymnA+NuDMUhxbE/Mz8rAYAwAwAPtiCcqHd5odh1yUt/Q4Nuq1Sqfx7Qk406QkRVagqYGbILWsAMQAOZGNmcKZwLjmYcwnKv+yuVJ9fi/rhDd6u9s77bl60xbvqRAxARigAfACkAWBmhoxUu343kHLh4f+sVOYfwNwP0aGLezsvKeXF+85IciYBQBIA5OfOyOCfQlV77hhP+dB3pld6Lm+lfnnQLT29L0/Mi0qHzRbJCkVBmgyREVzVu1ejnINzO6uvTKZ+er3XexbukRs1HTM7EtU0cDtQn2AANOp8ZC3inEY+Wpn3Q+q3D1vQdWGQG7WcPEskCQ4UCr5WHLi1669rE+e1/YwVVwzsv4bcuuLpMflRy+H/VVUveJoZ8kKi5ZkOyb03TSTOK/hZ59OTqR/f8MVZexaAywd+KXlZ9ki0nFMg2e4dScxM+Y57dtY+HHD/xQf+96qmAgTlAz+MEtK6LM8E8wUKoy9uSAXcZ+7vBzL3YzTgVy+sWQAOmnZ+OwNVBQx5WQbZAlBVjSUqVvx146AA5Sufm0zM1J+PvnkvIs6Ng9Y/aipVEQUAq4OAuv0+2TTgAky8awfq9zc/upmZ8yFmHvmkxn1UojCKWe0DUIlERFV9dN40pgLueEyp/ytvO5qZOR9iWvdDh2qCSjT7TzNU68Xyxz+thpGoqod0H18ALu8whlYChwwrANHui8TPIPPPHX1xBT5ALcCtf5m058vfVEWSVDUKbxlQhDZaGeQ45b7u25oMoPvjl546Znh57ecNcTPEiwTEkGifblUasPlp9y3zkqjz3HIBmFYSmSn/4OSuJFV7bMqY0eVSubzv7L5YYoHgQKItOa65XCo1jTviJQ+JohfWpJWnYo58VEVEHLgsIOIgCFqOmmM+KAwsDgAKwBac2spBEASl0llV1QSZvRc1lkw7z4yJiiouYSJiZm760RciqgmIAUBeccRVVbHg2CZiZg4CPrZbEqLlP2tuNLjlou4oEhFR1csDSgz2+CiMPDwLoioSzT+xiYiYmQM+0SP8+2hqOGi1x6Mokjj+0pzAHHzvjV5VAOqHQqhIFM06oYXiHP9Jr6jGMG93ajyZdpkpUSQiiheGJxAzf/veXoOqqh+ygjOpq/vTQ5rZQcxcuiYSVQUMt7c2IMRNF/bEVPHluknETGtc+OycmGp+SPnmkcdtW2af1ocgEuub+R1qSGj1Z6JIVFWX7OAVBK0TT2p3qIcVYcmBRBz40JgXVTQmv21qSIhpz1ni6D3Kg5g5CEb+IRQfy8689NaBxMxMTmamjb502VvrU6Pa9JMuh17KHkTMQbDuk9VIFXHLOaaqah9sRN7MQen7S0VEFYsPDbhRoXFPIWb3tngRc8C7fhkWR+PLjwvSlJp/0RPFqlcN4caFDmhH7LUxaZgHXNJVKJG7hlOaYMidkYgI3tggCKhxHXS3qcJmbepHzEyTXigE4qqKz6dSujFPiojoiqOCgBsY2nYmVLHiwBTEzHxQu2oMheg+s8SpeO13RCSS+4YzNzRNP++BavjLUgpipqF3SQIK8NAoSkfbzRKJ9LOtiJka2tEPq4j+fVgaYqap77mQn3y0OTFzGj69K4qk44SAGlym7WdoFP13i1RE5ZEX97os11jll62ldNT2kESRPDCMGh5u/l0YhcuPJE615vUPdakDfn0ZILzrnHUzWO+jKJTZ06gBonVei6qVq8rpJrzaEyYgIwAGACo9L6xG6b63oBr2XtrU+BAzHzi3Wn1qJKXl8qXVSNQFeCTDU7Xy8xKn4nO7KtFrk6kxar2su/r1Zulo2zkqqpnBC59tSsyUctC9lUr7EdwIETOt/2bYcThxCqIh93khDfzD37ZQ+skfhZU/DacGmYMTl1eva2FOQ7vPV1VNQA72xSaUmmmvZdU3N6LGedQ/wpdWz6D1hlB84AV/vbKcipl/Xll0CDdOTHvPnrtrBrTldBEfZGXztqF0NPje6p/bqJEeeGX7T5qCVNxyXViEvr+2ZrHOex9vSY31Bq//bRSno+1miagHkGQOc6w4gFIz0z5fn11urJgPfXdLymDQn/Iwc9jTo7MoX3TPaGq0B91wSpCKmHZfoH5IgXjHYZwBjbhsKjXem/9iUAY86A7xM0+4VR8aQVlO2r/cgJW2GpGOmHaYC0/zd2HRHpTpyOFUb5lXgqhczoBo0L2WlcUUD7RlE3CdYV45yvrgLg/4wdnxQ+JM6iy7k3hla+LrpqrqcHqpvTS+/2Hmlazg/GpMU8FROYepP3QQcwKtbK/7DkQ8LNGBNydTv0GeK1/Bmd1RJKoxS0Zce04N+gdiWrlf+21JsDR4by1aFcpNP+8OI8lC5XelVSM85f0wzEIx5zu0aiRovqynGql6wXFP66oSmjajGkkq1eU/pFWkzINv7Umnok+NWVVCTNt8lgJQkaUH0SrU1hsrqgCSVKLo7yNXlnilgPZZ5IBPxzG8SmXc81D10/fWpZVkXjng4GehqiqQoHJ9C68krSQybTkbXsDiPWmVCvHA2yMRUcClDwylVatM20yXKBJ1GJbuR40n1zfilhuroYc9NWLVC+0+vxpGCsQqJ3MDUu+ZRv3LBVjfB5Op/+aVNuZjl1cjiQGXleoC1wqvtNHab4ehKABbshP1YyvtzDzg2koYqSr6nhheH4gbKuKAdptbjURVu46h4nM2BeS4BxOv3DGP/lc1FBG8N7n/4pW84MzOSETkuuYaqFF2J63sMzNN+VBEZNFuVC/Zj3Ng5oaAmLnlilBFHhtZR7gwzI0AMdO0OSodxzDXi/wbDiJquyeKnptA/SITcTJxvC4xM/cztM+8jlO5n/AlIqpT3B8Ne/CjDYn7E2JyMlN9ZqZ+9+DftjBz/0EN6KTNqX/gxiUoMzOtyukvuYYAAFZQOCAAJQAAEIUAnQEqQAG6AD4xFohDIiEhE+nOZCADBLK3cGBB/AMAAdoB9AHOALNIxmHHCai/5R8Tvjfhr2l96sbbuC/ffdf85/Sp/cPUA/VPp4+Yb9gP2M92f/o+un+reoB/Mf7x1pvoFfuX6cX7o/Cl/Xf+H+4HwH/rr/5tY78L/1T8bv2N8pP7n+L3m342/gf7f+6nrp48+r7Nf+HP3P+K9qX8r3r/JfUF/LP6x/uvTeew9YftvQI97/v3gGf8Hov9j/+97gf9B8+v+r4TP4//pewH/Q/8h+zvsu/+fl3+qf/l/r/gM/n/93/8Pr0exr91v//7q37M/+dCYYFAgYBjJQrEsVHKM+YAfkb1MRPIVHOTCP4N+z27GL/MvtweQz8pyCkwfwfB1iMh5jeTIiNmmP1wI9u7OoQYbU9qtHZBGTlucXu25OzOlcmuFwkhvw8MkkmWqSSNW//xH9Rtdv278P2skKm48Mhv7nJ0ZQe+P7KTwcZGnJYEFvi8SrEc66lFLojYovN2UiuryE5y0PIlSH1VFLuxIXku2BjT+zs9BfbB9sMd1nPBavrb+Faepu5Ejbqwvex1QucpSYnzrZztlS3e/W97RZa7nr/BQfa++hRdSXX6GBQZwLVYxizVJyDvCaCktYOT0aNjQLwG7fSNXs5sN9nXwNc3PNz2XqLwRvM67hWWgIbJuIJr0R/rwYSsDxiMfbHCeVIUO4Tz0g9jc+xNnjkSindrPP+z+fUFG7RwclyB2/dBavT07qE4jLNpu9WDer2WgXQXa21mfEc26brgPVp/7eSSQ4z+vV+GveBb5G2yQ0/UIMtexinrcTceD7KUaPNHc5wcaeBcuDT7CP6dynZ5vcEgXtPtvI5RVwCFrj5aXxjLF7KkQtwU816ziugsmFU+nmfjQMXKbx63vovl/z+zSyda18YtuEOGJfQ7LkXeuzd1BVU9A70qFZvylGgyMIixue97opsqaZew2+MXQuLhfXLHZbDR1UWO3CimOOw4G7sbfFF8urddogYQ0AjNpm9awyYgNL0YpT7PuEwpcmMDDnDDWXNyYVweu70Zfz6EAGuiNubhHcFnzqCX2oqz7HSlWOaA9LBpKW2Q2axsMb8l2QY9Iz2dApJlluUlLSv+c6RUy6oBGVq/8ZqK69jHUW8nrQ08NogGitu0KLh8McbH37Fy1Kjkf98zrGCO3lwGjp6V6W9Dg3DUmGBKlt5KdCWGP3Edgfj0vHtHHi+ejcwPMuwCLzqeraq43Cv6pgRO0wEpiNQgac0tgBi3aUPeszEkKsHu3qr2MSbWPnU/2EwXIw+ZVIVdovTQm3PtzEuU1tbVAKwOgo3XSVKUEgk1bYb1vUOYMaFZGvg/F9tvFdFz3Hsl0aI79zQW26aioiAhvrcKwULTHa6H/pHv3G4MNkbfS2fOgIXCGNQ5x/77gAAA/p0aFXbeHM1Q9SPI9iFJ32kzc7tJtOdm1UHNZOqBpJxOY2urXP/9fC/2AD//18gNdtQELrmhKtQAmKQJslVv7pQLtQ+BRzi0aFg06MCwDBm70JA2sH4uaXvnVcyqxtRVfCDh6n2FpH+BUwGr47gOiHDHHG0WD09LAXmozWROr6NgdwnrxhTXSCx6dHn1po8jGZhwWXMiqfrEU/Pjc54sjQMav/waDAvnc+onXjubOLhbo+7nXO0U8Xs51/E1bVT79N+CsTN7m5LaACcmYnf1EWBazulBDTopRgDUSDwwsYu8OXOdwfKX+z1EE9fSj5lNzZ2/O5GPJwLhzvJ3gNfn7C1vUiNiKj6WUdaLKBs4n2vjBTWIAbJEAWBc6W3hPAoA2K6EzzWzf7muoloX6mCMYab0IT2+shcTFjdojl0zc0/AwU778314gtYQH0YP+OePTmzaHYLWxYBvjk4m4R95SZMN2qMTGDLZaXqLyjxF0LQYBy306fBAl4Ds9uHn5B+TA72lme52grMSm/MzEkdz9z4BSbSYm49X34biDHZWPDCn3JO3vkVt2+HgfoKSIFbu6rY74+iUv5GiRGtlxRym/jVHfnD7afgEtYnn2MTZgHf/PIM/Pa+ZwfQhAN+57i/0LOQB+pOLR17Ks8jV2z/Ff1jDZzJfFvnTSJTEF4kenXwm75zx+91kZOqtmeP0wVcOZEL3SXddmFObXBBZH2LQ9s/iXd5gYh65OAtxPmRfgoTLppG3ActnPrClT8Az4SC4SbjGqaZZzu+Em/VdjSX+koG7dmPLEmdvnACMexIAUUwr1AsRPXFjgeq3gMYlgKABUaJqo/gvXwUZjqNLOkxMUFa1cAO0zk57WdwfTIDLfCgYKAM3Gz45WKwse5khDt9S1oqP8CfLEcKNlgPdoNdw6hKbHu3tc5yfca8rWKQVDAdmT4Eary+x3avP3HJvCXtQzeD6p5PJ/s1G5KrjYxVzCzScFDv+ZP5LmvKqXIE8DgMhsE+1IaH0KU7GET3/QBco+oyhJYm09SyQDOxPtzMTqQSOIueva/EuIocZYLRnazzh4c23GtQHodYZ700l+9ozNnmpfhGtUVxwlglkoYocdRMh7v9OCmlK3dwVt0InJmtYVCbbf2j8Tl1vsRlqlHbs94IwZz4FiJlBLH9C8j3QpKDSA3jbaFG55YT3h4Sp0thQhMWEKVi2duVu39Lkn02lOa8FYTUEpAQ7cyXG1bznNpXL+/meG+93hFYDQ/j48man3sYvt3j8962SiJSycKrM+vSfDdMEgkxsJKLGsDd4tjy3i++dIIp2eotF6q91PwO239+Mu1rCvipATpDDzHgVnhKrHtQ0Agi09HNyRBAvq/blct6F9KM4hizGBWhL0OA8lB2+vLw1Iu65dTqUJy9GZUe+5KTTHF4PAWpVoqO46oCPFT3syHUfhaeMhKi2GydgJxo54xZ/hI8KL8uEoZ/AyaS1y5UrNAPVForWS9eD1BVuHYfF/pTALntKP3EsyeW2CanA5j0GPT3tm/aRJgAD4FxsEb5JdU4IV1QU2GZ1IJUdGGtaC60j6lPS0Qb5kcBfR/gzU/hI5nFX/sD1RTfSCCRFh1s1RzumB04TG9EZ1daKJOd2BMISFraKjR69Cu1j3L/mseJIWZ+w0L+aT8pJhMt3AJgTF5k9k6HC7KU80CqHBqgHC0DA7WO6b6uzjoaHB8NEcxube3H2cSlqeQv1cOy8YmkxtQvbJ58IN9xKPgSpwiUnw/bnxsNCIeJXRYaA6aBHHflnMar+AUI/WCXbuc+4wqLZnbfaAC+jUQtToLthiNscmc1Wj2KbWpnUzNeDN9mPGUdscSTRYdkcQRdUoSxAGGzn7F+Z0N70QQDudMlefT45fD4Dy32gMajW3D9tWTlybTus9fmSr7J3xJMNbYhf/XNHEsF2lc3nSl3PmfjOyU3e3UEreSB5yWLnz9tJ+nwbEjY9zLKJvQW65WAkKP76AXwACZwGHXkTIv6Si0SFEYytUmd3EUZ36IhX94pWttPJ8KTRJTMHooCF2R2AoNoQoinvNgeMBFzejTzf2xFwKTHf9pprVuk2QqYE+Oh6ydqn53qwVhd+uLxOowsf5g3NY9X7/jRyz1TCzJUKQsYAVhy26WyWLpNMP01JI+Kd5DZE2+xWJfTwRFAfcCNMyx6AbE59rJpHf30xoj4vy55ElfYRiIYIAgwmfehL2mfwNn5tE/k1ON7sOtABsgp3z0Jx71yptgA8lGL0El20AJ9eoHUZaYOF4lq8VayRAXyT4MbuQPoDCfzfrvkveD4LQBpOVP9vDRitD9XqxSWKcFQnXo0Xs/vQSGqrFR3zQ0JqjVjOBwNXywIROXq2jDFKEF0THjzzcpFMcSj3z+c2i62JdjIxF/FEQd13H6c5t/jWznORIo7feuRNrKZoZzEImr+ZOfUBaEjEeo8z5AEUEowxF9vZw3zQimysRE4px2Rjvu6FD/coZSbsNmG2TaBlNGinqRxTjSUKyGl8Fq6lUA59LWdMvFRFk4lRUTuw+3OrKPc28LjQ0KaHubbWzqvktpy1oZER1ycNMoicKZkIAvKYQN2mI8xmRfCQPVbaK0dt85emHOEhFM1daISRFRHl2C5f4ehl/O6yTyrzZ5BsE34iMGVtnCHkjGMctNo1GDzKz8Jh9wb2Zwzs1FaUTkrMhmR9N1rJrciBlBRKWe07AO/sFhs9cV/aTfA7MoUXRdpwRoLW01Q13m8/kbILESYAA6DUgg22bNbrfFjlH5KAB4pJCkHOY0Vx44tsEbMQRn/oHVxFGtLWGlGaCzT/dYMbV4jLW3UAyLDh8Ikm6zxI7fxkp//iaW0oFpUftn2Y4DjsW0v16O8vM6Q+jBxZVbDv9QXOZ9OgNzpSvMLdBb0Z8d49i7Am7szbA6ial9BemRwWXVVPenpRM2+HM+MQ8xBDNcN1BtjmSgAQMq7FF7DzAyE5pRdAvXkCIXNhnDyUGxfiRxgTVFX1mL72LGzRlncaENvLAcB2z3w8DNKiPMhNIsasRGG7G4eDNlR0GSTqiBirjKRm2ZWhQYfBWY+g7Kuoo9aEpELUWK1nKWqYXH7fgJdFtvfxDz+HwfhPsVUSPSLQw7BdUn0To/1cuI1xx4LMJRF730yvm1z3/Ey+q1QMbwx/Jd5hRzpr+ZTZWtY7mnKj7ZjllL7gQ+TB75P7HmfQgWjKoWRfk2TTpIIsNnQR1amX3b+GsxvCurO5OvkZzrapMDbQ9qYoyWWPXUB+7uFSOudE1fzOznuqIpoFdye32fPmg2yNs41cIMkCGKy61mJ0pba9HnMkQWjd0X1kvS57JStK0O10D1Yl3j9P4iMBUZukHvc+zx8RduP0NcELc2P7h//MIhRBrdFm5765AeEq66rnWDbdTXXF+rcL5szu7BZmNnVjiLf4DWyQ7V3e+9kS4BcoM7y4EESy4CiqvDUMosVHhpzLvsQBQXuUmPJ0T4gtkuZgJk0wvxaN8+rirdc2XHPoljjWboJFO+6E8WDHJRXDIKiHLy7CppUWrNc4AA4c5v4UR18pE3J/yH/XbyOeEYEbDYA6qlQaq8LskBeGjJzORTaNxiNCMaHRNaJGPEBkJq411n5bhQRtvyMEsEOi4wR5LNDllEi2CAHdAcsR+jabAVCSWKV/jY4DocoP+bv6DRL3HTRhQwTq2BnY8AvdTklXJa4drTxvPFib0Ny2277eOnArpn5bfjDGhzXLuzYwpu904eLP83TiPmW4+SHkMfjGEtt29esmZAm0wByLtGGHUJCSbjWejVnOMTKSoR+Dcqberkb6mmj5rksOLR5MtE01l7ek2hmNOEtJFbEJps+VfGLdZ+zUYmN7mYqhImS6NZ4WuCJ8qxJv0137wJUMygbPhnlmLSHlHMmBGGVI4Htq/lbEwhn/Dh2Z4IJVRAoHK0tbrOpW3OK0AlHHJz6pMy/EoimXdlishS7364yHT7w4fzpROyBu8vh8ViOfr30vuAqd1XStAEDuGYRX+khIXzG6+bMeYkmpIEBa9/JKuf4TkRTPkOQsACqnObksMhIHx8tKGmYYobJ7p7fhyLOPYnWvzz475TbWNjAiOV20r/PXuRpd2ct++Hlh4EoAfua5HqRhgat3fuaAT+mPGHGIBbG9EUvy6QBuyRNBDrYGDhTyogp8mGpdb0B3kaqA9lGHjlT2OR4IAd7qdbmCRz2ZccF5RysZTtpw8vQPG+Wua/DF/AmmlF0r8bmT2OadmbFnrtiQxuOmWdzZg6OTpM5aoel6/EPBgyCnu/L2IX3Ez/1PzZSefmF7pLIM97enh3d0IGOuyW/rR+0ZdvN7GZUBl500qMUdhprejQhKBwL9qunc5f5Qj3oObVJtrPFnQHHEvYQUxu4JJoAavCgrJE4wTVqML67PUO9j5D7dp1Srdg29IBpssZSlbmL8zLcxtk+L50pxJxO3hRyWGu5bWDpHk3PuPTqGw+wKnTskqAcO84blpWYD0yM3F5jUyjGnsMOiR2AaUFSGs5r7PPFxaa4XDZDVAE8cL4P9XVgX3SJ3Yq6QoWOm9JL0Z5m9uFo7WduGDCSIvhemRghCgCKGxLiPgFf2tV5BqyvVv85Ky2Ksr/ZqD4OxobBODhdbt9yu75EnO5fEIxohyvP8GNKXTGkRckw19SeYqnll38wVqnwvmGq9EAe/pgPPychbTHGoBV3MdE3D1b4jhBo915NxkdwrIBXA4zOVDH0iAzLC8nSvwwZpkqa9MTnQ84mR5zvqp58iMpNLTx22nOkD2QQIw+/mByA12hfjysGiTAcRQbAPKZTX/TuGDUfd8BNI/2TGaKWVuf+MHegv4SwTog1Pj67KuPEt4pkJSNtIBgpprsh8Yer5J9//dYs6FjqS/fLl+7/j6uh9gCXmfOhggs0lsufYIrpJzUyVskicC1pMPAdIv73CJz7+cF8rrjvVOykxlJ3Y/+lz8H6d6A94KezaLWYSEQsaoMz2BdI+Rn8CidfukOk36rPM5HziC27Qh5DlyEJlLQocDTpiO7NcAAiIhr5sSHNbiqUfq9ZNbibHU6WDmTjlfyewgNA/uPq01speoULqXvtRe9PeEiw9iWbGL1ZAeSEk7lM86s/wqmMM3kI2oz84lCljgsS8669cjxy3zHzpaUvcIvPU8iTh7Ig6XZ4OeDbuMeiX+DXmEtHtbtIws/tUwU+PVxvrVulVrE2KnFdGwSbS2wtc5E0Q6Upr7UfvS/K8KQQhveKpwIwJ+SEYDHLJELykBQEWyADS4rY6k3UJ0MEnYv7aqcTMoYpgCmM3xAbuEyZ4rhDWzX9VwkAK23iQCoqZJIcJOhWuPc+7UVy+I+g4rPwUm1UEvRz8cL4puT3F3JR5wXyU/2xp/Hb9tjmewKUT3p4rREFPj/a036HM/NvMVVkyDMPl5n4QUcBt+hzKIgl80VN0KLjPLBoj9etGeZcD7U3QyIwF/lVvZgcnlAXqUdyVrPy/22It07wtThsWUVhcyPWOuVPlKgAIAMVpgDvFjNj2FDWCm1mUpgzT5uUAIQf6wiSbT2aFxuh3aVmnBAbOhXhMPukTU7wBYLUXnO+HWMqJhW1MOjncm79788yB9GQq/rjvweL4ZHmLk8JIwTD/oySRPJL6Q7NfS9fovzYS5gFt2Iy8OmuqUi9TQANotmi0nTXTuiDgtgp6BbrQMViMfTdIayQkJT2pn1Lo1toj96XbJaYOvG1Grh0SrmEJuFlT9bDi5cnRn+u1CH3nWAZzcd8mITNTp/aICQ3ekBFR9YEE91WGgl+XQEwlG46YDgTaI4xSklPXmDWzoW5gy/tbqv8mI+zpj9mP3IFzRbcwDBO7qV7zFyqrD7ZDYPJ8o0zB3iGfViw63e5WWwMKtopFVSONm64hsi5d4DayCbonLu/26oF0Vg/KfsysbA/cygir7zqa6d9TpYhp3b4sbZY1PlQHI0/xfn+CQUJ+u0DUDnfaGiENBwF6k2EP96/Up2WE4+KDGSh5C3uYnpdje3qY0jslWmvVe7TTqaAPsPzuOp7YIsMtMKNqz4vy1VzGwZzsIOym6uGZXiHBi0As4zzgg1pG2O7Dl1LfJUXTjpo+ezRfXOQF/zLz38UbZE7Dt6ySH6q52ZSzHEuor3lws7YSu9g1r+aACAO2S3cCAI29LZ2LPI4/ZYxrPcYwPhLG/DybRZCRW7QhlYPCFy4ODW61sL7nPa30EMyYrao6iRU468z65UiMrt/IaVZ15hVWiVsl00lG2iN417X+Gx170s+IYsceopGiXbkh5MxvopMNrX9WnptfNxvshbZOOlgz3PJMdNtxR2odg1PalBoCMnsK3/clgi4GGKU2aT+c9VhsTnXXuAPXh60qR4ZxKzqV7XjEP9EbUeQIR2dlbFTc6ax+tK/snB2NX8937GV7AfZAKr2s8PBAd1GdDomjiD35LOQwDZcpJ346B63I4KX2E2leYH+1qJz1ohwH8CPRHmxTNfRSPw1+f3vP3pYyt8kvKkV0FKN6ISnDhaCoth6GozMIXk6JZzafvYxT7Eku5QEVa9btHTaCehoJgSxbd+MnxDo+LSwHhMjxw9n+j2awJWeN0ZTtcMncBR+w45/IZBPVk4YKVfNx1NdgqNPEl0Pft+cRlGMCHW8aa+n+CR/MzYh+bd+8m7rFFawczq4LaENrp28RwZFgpuc4aQbSfN7tcfzN33LW0QXPH40OvK50sHj971eYfXQ+RANa/VCFba5+EYCuCyAzk3NCWrfh1nYlArgh+CCJvwRkRc3ejmY6VcLUFt1AxeBUUIzqvXcBqmNi1bIoX7QcMneuRuD2/ifDVX3UCsEip6n/8kg1IdRppWfAjQ3NXWBhlFBavqHb+krOHzTSE16fKsXe9Anx+6k82m8qgSzfzEEdjhiC0sVmjhdPD2PTewd1oakeiEapqpybhTWPAr6t5ybeEwU1lCpV2qiEwRaEyJQ75MPtuuDpdww0UaTceLenHW6mY6RtBxN7/SbbR1NnxYvUXG2mJYzUyURTguJIDPQAtZ537lZ7caRaOfuXxjtjucsIqzWDuerVNS82PE38lAPICXYiJ+d55KLSw0sTCvMswOKa+PAID1fqIb8jAk6LHDE6NUmNWlXRYOPDKk5lpivDa6xTqG/aFpvvvgP/iVIcfIJUfkZKJ7OJbkPVMHXwKJclypBUmO7PE9CetJjHSjRO1v9UeF/+0TAAi80zWfZEJAzgkPzIAIMEIVjmaRvdvWwiR1odmqfnHmY9fFomvHJuW9DyNI5P8NY/PkIIBX911JW9WA0+y1Ou1VAT+QnUvztETHvZYTWH6247uwgxQsrRzLUaIkpT+io+8/1Vmp1LLJZ13NZ9umdrTjZKeYmfuCv5WXCdztP7E3AeHxB+NrjXR9Z87nHByevx6DoSzy8lD9qBKrDLs0uYDX6HKwGsbfjUkX8fdtFQ13eOi89oj0rNKfxGkQ3cpZEc46qwaLxHY0YJf7nC0GowqtpfQkMq9TuJCuO+aF30Q93q3mWZBCMVegIYX/RXW2UfjxMJ7bU+GxuIitPjg++Ar+ytrLDOz1AIrv32I9QUmfXeSvwgAF9x0lSkilGpWhYimuyMBzDKRopWUExhi/ZCVdezriTsqjzOKFZywBoJSEgGhTxBUleJ5NpduEV3GWkGSuXxFM9ssGWybhyYTWzog5tPYvdvfM/gFvo6LZ0A8V48KSgnPVgv1ENowz5pz5vC9ONIbRnkJ9OnFTF5qFRq4MLdKHdXBteH4Mnder8c5I6HaEp9p9DHr2+O3bgvNCFMYDhjPG18VYqJa7OMckX62QGHmp5rbUsaEMh1dyxFmM1PQtvcE9Q/Z0fOLbQthUxzUQUx24fmBbPThQsUluaxPIqoQ71lWnj8Ndmtz2fVR/yiUz7utqLPQyut2ycmGnHwMEcz7xvGnWlrpEz1dAjJqeRmkYKQz1BSi6EYMTzmvxYqQ80iwZ/i1HTwTwXzEDcLOEjNx6u69CMmFRplc9FZXxfrmN5Z3GzEVB7YS6WR70Mpi//v/fuiNsMm13hFoRDBMuZLT8Hbj+2XwPhX5M1Rk2ZenLVT6JwCwSkmHM6F08yyCIsINEZAtCVUaJwTt2LdskDawiXrBj6vBNIOc3See4duKDXJ/DB17tQwxPUYwmJm8GaO6Hc/Y5OCFt+b8VIw+V0akpDKvqf7FZt2f6sd5eovT2EkFaypXz76hQknJ0PA/P8Xl8U6as4gIgZ7yHdqs9cvdOJn/D5aYDdtCtQLKRh2J/ao6nsCjYzcwLMGklmthBGZzcF42kvUJxvyz+w28seLpLrbr+A/yjrlo62c6FyzKEI615XLlmbed1UZU6LxkO9FXi9GzO/8mPoLnUo1U/QnR5APIJsBMENSzQXixroe20PnASB9+5g50mMd5xpFrYFpDf3HJnUkGu2PDrhNVrDIdYUr39s/GoB9coC3jjYX9X1lGhP+EmN+1qQAy6DiZzndsskT9WQ8nepwHAmyrWubYGYlPbkdQy9Q6KAII3s8oHxaRTna3vIoxSjwooAdr/QEc17G/rjgcy5Ox01IAaCMrK8u8dylKScQ8G/iDXwo1gqkQ+GArW17TJ4zpAXzfutZmplXmqtMJ2x6YuSqQIEWoNg0Qip7nljxcOHBhCc76BSLPhUAli0cicJGAC+B4aoNzS+MhiOreZFu4TzeuyRJ4ievz3FFOhHiu7H3CjnyeqIJLkjYp9kcFzmYsYoGQ58OKeCG46vAvpHOcou/QdSAWaPlFWULBNLdi8il4Qh38Fu4Au9g2vZM0dISl5gy327e2J/Px4F2eXE3+udiphdXXX8G82pud+KGrYbegQ5t0NCxIg2TTRr8yet2CAMNS6JUVzxWnV8tbGgMKh1sLNjakaTMAP/in8UfIjWRSF6/t2DvJxzMFVMiWOY6tdagiyjoGOCCT4y1Dp37LydqekAnPn3g8kD9O0qoB0DvMQKQqkFZO+CJLIEdaA9rq533csyodTq/j+iwAuZ4zf3BlCS4fYtwhGP0IvXEQxsYHbMoyLjpYQB/YdQQBFfVZPC57UcvDk/Ingo3K0tPqcKYaC9J2wt6leA8pP6CUKpHWVvsXeLJt4yT2UVCeZoyQEFWFTfVl5UH2jEjoBcRUgqgjulSMzNijGvYsnqFfqdaWkhhoWktsdAAIYM6TY+DL9TZ2ecwMzcTrIyFWJ5CZ2G3TcPg25Dw7JwASF5Nsu/Qbeivo3fdiBDkjLyMVkZaTQ1TfdlE8CA49aL3QP+mLTKWT8zHbVmbZsc8bU4aBOEwMTNaDEUtRz/aOkA96hKJh3sP8/aqa/5DxWroWF0mW9aIm/DymSXbAUeD2EUgxv9fEkabBBn4U6PG7GjUA2hlP/ez1Shbx36f/K5v5G6b2Qz0tqN5hONeIqj8+B37ylxzjVH6HERD1evdL4vG8F/+Tvsx6djQzNRqxw5c02IPbweok0H1xuNRJGi6S2A1tGCXbBlj2xqTA5g4yKdnF/obiCr1frh/bhJxkKagY1F6wxPZZtFY5ZmR8xEZGwfJcFiqK9+nF7e2S7pm2m5XLNyz5ra1Db5rC1RhIopUix00rV4z/xLVwHCRQX8K747UX+1azuVmkVeewAmVU7YbiE54Y0cY8NISijRRaPmVn3M0Q4pQtngZOlOQ0n0a+Oze6TU2ePwBEniKKJxakHgyfpYPNw+1TSm+iZdkdh++82wHudXSdsa5NVRxbmzbntd3brZvX0y6bo585BFVSy7dDI0P9tIn9dF3Dt9xgFCfkgx0TD4F61dqXRsv6H8SB+WhFD/A90nhdc5ndDaDBhI6quJ8PLrCZ3g5Gt2F3Z1kcIHAccIdQV70Z76ix2ZLB4QtSGNKj5C8Wo9H6LQSLuaRAAAAAbcfK05WIRRi9qU7Pw5b/kzQyQEoGkivMFRlLrlzueGZHUOFgyIKKkJuN+Ruc8yfeuoqDdLXhNrDEGfoy9vplI0/62/zbVjhE/1hiwFASHx1Ji56QtGxmjVy0JKKExhExtRVHbGE2aaAy8iLa/dss5pE1rF8sm6RNK5cnxvorIY+0Bh5DFcmAAt001NW+w7zkGCFj3S7dYgrw4QOVg7BG1vHNq8dfCr9NBsOF7arPQDf7BzgULVJC1VrK+diHkX/zxrnj3C+mzNyOOHFNR2MCZ8Yj5+RWx5PQ+tVo105PsJwNDvAmdN1x85+paI127yAPQqA7qcAb41WquIhXw5bO32rMEFIiAShQ0eqRliUBS2ZJ+7mTjJFLTax8unZhWun8j+g4uQiZsH35BERg3YqJQ2PME6E/r/Kf9skPSKB+GbfUdlbJ+K8/d8//jtgeZUAoNvkutFyNS5fJXg60hykEWIg8zuJScQR4Pn1Pmze6t3LPdUgQeEVGMxSkJuKdDolbGCzSc5seP3qcswwaB6MPN/YSGc/9+tGB90uhMTInI0Y24AEs1GTBpfAgSV5HIJOMD+NQko7sVvscixYJlJ+lvRlKPj/P1zEtGI39ZrPZ0RMAAAC9VBlKcYQPpDlCWACZN/SEJiI+G7TWgAUj0QlaLjyhNciTEcRrEiee/HhAXSmraXIM2TYbEKvjLKF82OuxvfSEWAvISStIeNvNufmpm82PJn19R5tXT0KrWmZS4b74ftxggLQlw0xDWgSS49NFbK++TpjvaXBYfeatp+Lqrzrb6ThzqyQK86TesHKn3nH0hrqUZ0/YPYdA/AtGojcc1meGNhLAh/NPhCf7DxSRSG6lQnVfmZRBBd8//Cyw2aW5svOWnrcHczb19+HlDn26yXrtIrMfeBRVCEzRzNIgzQSyolTgroACWk5ORixBzU4jciMkn62A0q/fbkpVK1cHUMU3XAqVZpo0b1Omysh1Jj1uBwSrrbjT0sY1g76Y//oh5KiClTrggEF/e8h31lMfFEEXV2QEEYF+qUEy1jwAN5QgLQOPxZDXT7ooKO3I6R1EbM2j0dP0GrvXu+0rr0bggBIAt7vvBaOQ/LgMMm4CmiZWuwEifPwKT9m51f4cUN1gSDoMeo2gTH08SW7bqKP/0Wn9Lr0ZFtZ4oEAgMLhiNKyjc8IXoD36ASTbdLE0YJDvHyNBP8EP9jMWH0OzUZLnjOkA3I7lrPAt4LxpLDSk7bSedcA6/bcLNX/V8uYAGzo5WlOAT1ReinWMoJQeMp4AcZ4Oje/ELtowjfUY81PDAiZ9WIFI/SuObEZtsYrFIZ2vmN9CCAAAA==","data:image/webp;base64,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","data:image/webp;base64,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"];
function explorerImage170(team){
 const img=new Image();
 img.alt='';img.draggable=false;img.src=explorerSprites170[team]||explorerSprites170[0];
 return img
}
function ensureDrone173(){
 if(!explorer166){
  explorer166=document.createElement('div');explorer166.id='explorer166';explorer166.setAttribute('aria-hidden','true');
  W7('avatar7').after(explorer166)
 }
 if(explorer166.dataset.team!==String(faction)){
  explorer166.dataset.team=String(faction);
  explorer166.replaceChildren(explorerImage170(faction));
  explorer166.style.color=colors[faction]
 }
 }
function fly166(xy){
 if(!fix7)return;
 ensureDrone173();
 const from=flight166?.pos||fix7.xy;
 flight166={home:!flight166,from,to:xy,start:performance.now(),duration:matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1600,450+dist7(from,xy)*2)};
 draw166()
}
function titanium165(map){
 const c=document.createElement('canvas');c.width=80;c.height=76;
 const g=c.getContext('2d');
 g.translate(6,5.7);g.scale(.85,.85);
 function facet(color,...p){
  g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
  g.closePath();g.fillStyle=color;g.fill()
 }
 g.shadowColor='#ffcf10';g.shadowBlur=9;
 g.fillStyle='#ffdc50';g.beginPath();g.ellipse(40,59,35,10,0,0,Math.PI*2);g.fill();
 g.shadowBlur=0;g.fillStyle='#18141c';g.beginPath();g.ellipse(40,59,32,8,0,0,Math.PI*2);g.fill();
 function shard(x,y,angle,size){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
  facet('#ffe277',-14,0,-14,-39,0,-57,14,-41,13,0);
  facet('#71839a',-12,0,-12,-38,0,-53,11,-40,11,0);
  facet('#e5f7ff',-12,-38,0,-53,2,-33);
  facet('#9eb3ce',0,-53,11,-40,2,-33);
  facet('#38465f',2,-33,11,-40,11,0,2,0);
  facet('#bbd2e8',-12,-38,2,-33,2,0,-5,0);
  facet('#ffffff',-2,-34,2,-33,2,-5);
  g.restore()
 }
 shard(30,58,-.54,.72);shard(50,58,.65,.79);shard(40,60,.06,.98);
 facet('#312a24',7,58,18,53,28,59,34,55,47,61,57,54,69,60,54,65,27,65);
 facet('#ffdf69',14,60,27,62,34,58,29,65);
 facet('#fff5b4',44,63,56,57,62,59,55,60);
 map.addImage('ti165',g.getImageData(0,0,80,76),{pixelRatio:2})
}
function dropPoint165(row){
 const c=sectorCenter954(row.key),tower=state8.cells[row.key]?.xy||row.xy;
 const corner=hex97(row.key)[tower[0]>=c[0]-1e-10?4:2];
 return c.map((v,i)=>v+.69*(corner[i]-v))
}
function setupSupply956(){
 titanium165(atlas7);
 atlas7.addSource('supply956',{type:'geojson',data:{type:'FeatureCollection',features:[]}});
 atlas7.addLayer({id:'supplyGlow956',type:'circle',source:'supply956',minzoom:14.6,paint:{'circle-radius':['interpolate',['linear'],['zoom'],14.6,8.5,17,18],'circle-color':'#ffda00','circle-opacity':.83,'circle-blur':.85}});
 atlas7.addLayer({id:'supplyIcon956',type:'symbol',source:'supply956',minzoom:14.6,layout:{'icon-image':'ti165','icon-size':['interpolate',['linear'],['zoom'],14.6,.45,17,1],'icon-padding':0,'icon-allow-overlap':true,'icon-ignore-placement':true}});
 atlas7.addLayer({id:'supplyLabel956',type:'symbol',source:'supply956',minzoom:16,layout:{'text-field':['get','label'],'text-font':['Noto Sans Regular'],'text-size':10,'text-offset':[0,1.95]},paint:{'text-color':'#ffe6a1','text-halo-color':'#080a10','text-halo-width':1}});

}
var supplySignature956='',supplyRenderAt958=0;
function renderSupply956(){if(mapMoving1003()){settleMap1003();return}if(!ready7||!atlas7?.getSource('supply956')||document.hidden||!live7)return;const now=Date.now();if(now-supplyRenderAt958<1000)return;supplyRenderAt958=now;const rows=atlas7.getZoom()<14.6?[]:supplyDrops956(),sig=rows.map(x=>x.key+':'+x.reward+':'+(x.id||'online')).join(';');if(sig===supplySignature956)return;supplySignature956=sig;source7('supply956',rows.map(x=>feat7('Point',dropPoint165(x),{key:x.key,label:x.online?x.reward+' Ti':'SUPPLY +50 Ti'})))}

// 0.9.61 relative manual aiming: no automatic lock; calibration establishes a local virtual heading.
let aim961=null;
const clamp961=(v,min,max)=>Math.max(min,Math.min(max,v));
const wrap961=v=>((v+180)%360+360)%360-180;
function aim961Angles(){return aim961?{yaw:aim961.x,pitch:aim961.y}:{yaw:90,pitch:90}}
function aim961Hit(a,t){return Math.hypot(a.yaw,a.pitch)<=t}
function hybrid963Point(ms,lv){const t=(ms-Math.min(ms,12000)*(fight7?.bonus?.slow||0)/100)*(.0015+lv*.00012);return {x:4*Math.sin(t),y:lv<3?0:3*Math.cos(t*(lv>=5?1.45:1))}}
function hybrid963Hit(a,t,p){t*=(1+(fight7?.bonus?.aim||0)/100)*ucDefense117.factor(fight7);return Math.hypot(a.yaw,a.pitch)<=t+5&&Math.hypot(a.yaw-p.x,a.pitch-p.y)<=Math.max(1.7,t*.65)/(1+(fight7?.defense970||0)/100)}
function renderAim961(){if(!aim961||!fight7)return;const a=aim961,arena=W7('arena96'),target=arena.querySelector('.target914'),tol=fight7.online?Math.max(3,fight7.tolerance/3):Math.max(3,radius()/3),dist=Math.hypot(a.x,a.y);target.style.left=(50-a.x/70*100)+'%';target.style.top=(50+a.y/70*100)+'%';target.style.visibility=Math.abs(a.x)>42||Math.abs(a.y)>42?'hidden':'visible';const point=hybrid963Point(performance.now()-(fight7.online?fight7.origin:a.started),a.level),weak=W7('weak963'),hit=hybrid963Hit(aim961Angles(),tol,point),near=dist<=tol+5;weak.style.width=weak.style.height=(24*ucDefense117.factor(fight7)*(1+(fight7.bonus?.aim||0)/100)/(1+(fight7.defense970||0)/100))+'px';weak.style.left=(50+(point.x-a.x)/70*100)+'%';weak.style.top=(50+(a.y-point.y)/70*100)+'%';weak.style.visibility=target.style.visibility;arena.dataset.aim=hit?'locked':near?'near':'search';W7('aimStatus961').textContent=hit?'NUCLEO IN MIRA':near?'CENTRA IL NUCLEO':'CERCA LA TORRE '+(Math.abs(a.x)>tol?(a.x>0?'←':'→'):(a.y>0?'↓':'↑'));W7('aimMode961').textContent=(a.sensor?'MIRA MANUALE':'TRASCINA PER MIRARE')+(fight7.defense970?' · DIF +'+fight7.defense970+'%':'');W7('aimDirection961').textContent='AZ '+Math.round(a.x)+'° · EL '+Math.round(a.y)+'°';}
function orientation961(e){if(!aim961||![e.alpha,e.beta,e.gamma].every(Number.isFinite))return;const a=aim961,R=Math.PI/180,A=e.alpha*R,B=e.beta*R,G=e.gamma*R;
 const east=-(Math.cos(A)*Math.sin(G)+Math.sin(A)*Math.sin(B)*Math.cos(G)),north=-(Math.sin(A)*Math.sin(G)-Math.cos(A)*Math.sin(B)*Math.cos(G)),up=-Math.cos(B)*Math.cos(G);
 const heading=Math.atan2(east,north)/R,elevation=Math.atan2(up,Math.hypot(east,north))/R;
 if(Math.abs(elevation)>75)return;
 if(a.alpha===null){a.alpha=heading;a.baseX=a.x;}
 a.sensor=true;a.x=wrap961(a.baseX+wrap961(heading-a.alpha));a.y=clamp961(elevation,-90,90)}
async function calibrate961(){if(!aim961)return;const a=aim961;try{if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){const result=await DeviceOrientationEvent.requestPermission();if(result!=='granted')return flash8('Sensori negati · trascina per mirare')}}catch{return flash8('Sensori non disponibili · trascina per mirare')}if(aim961!==a)return;a.alpha=null;a.beta=null;a.sensor=false;a.x=14;a.y=0;renderAim961();flash8('Tieni il telefono verticale, guarda davanti a te e ruota verso la torre')}
function stopAim961(){if(aim961)cancelAnimationFrame(aim961.frame);window.removeEventListener('deviceorientation',orientation961);aim961=null;const a=W7('arena96');if(a){delete a.dataset.aim;a.classList.remove('manual961')}}
function startAim961(){stopAim961();aim961={x:14,y:0,alpha:null,beta:null,sensor:false,drag:null,started:performance.now(),level:fight7.defenseLevel||Math.max(1,Math.min(10,state8.cells[goal7?.sector]?.level||1)),frame:0};const a=W7('arena96');a.classList.add('manual961');W7('ar914').hidden=false;W7('ar914').style.setProperty('--enemy914',paint8(owner8(goal7?.sector)));window.addEventListener('deviceorientation',orientation961);startTower924();const a0=aim961;function animate(){if(aim961!==a0||!fight7)return;const now=performance.now();if(!document.hidden&&now-(a0.lastPaint126||0)>=1000/Math.max(30,window.ucPerf946?.fps()||30)-1){a0.lastPaint126=now;renderAim961()}a0.frame=requestAnimationFrame(animate)}animate()}
(function(){const arena=W7('arena96');arena.addEventListener('pointerdown',e=>{if(!aim961||e.target.closest('button'))return;aim961.drag={id:e.pointerId,x:e.clientX,y:e.clientY};arena.setPointerCapture?.(e.pointerId)});arena.addEventListener('pointermove',e=>{const a=aim961;if(!a||!a.drag||a.drag.id!==e.pointerId)return;a.x=clamp961(a.x+(e.clientX-a.drag.x)*70/arena.clientWidth,-180,180);a.y=clamp961(a.y-(e.clientY-a.drag.y)*70/arena.clientHeight,-90,90);a.drag.x=e.clientX;a.drag.y=e.clientY;a.alpha=null;a.beta=null;renderAim961()});for(const ev of ['pointerup','pointercancel','lostpointercapture'])arena.addEventListener(ev,()=>{if(aim961)aim961.drag=null})})();

// Event presentation is advisory only. The server remains authoritative.
var eventVisual137={uid:null,data:null,end:0,retry:0,busy:false};
function eventCandidate137(owner,tower,uid,kind,team){
 if(kind==='collect')return !!tower&&owner===team;
 if(kind==='capture')return owner!==team;
 if(kind==='upgrade')return !!tower&&owner===team&&tower.ownerId===uid&&Number(tower.level)<10;
 return false;
}
function eventVisualTick137(){
 const b=W7('eventChip137'),note=W7('eventHint137');if(!b||!note)return;
 const uid=window.onlineMode91?window.ucOnline91?.profile()?.id:null;
 const s=eventVisual137;
 if(uid!==s.uid){s.uid=uid;s.data=null;s.end=0;s.retry=0;}
 const visible=!!uid&&live7&&!fight7&&!document.hidden&&!W7('world').hidden;
 if(!visible){b.hidden=note.hidden=true;return}
 if(Date.now()>=s.retry&&!s.busy&&!onlineBusy91){
  s.busy=true;s.retry=Date.now()+60000;
  window.ucOnline91.event134().then(r=>{if(s.uid!==uid)return;s.data=r;s.end=Date.now()+Math.max(0,Date.parse(r.end+'T00:00:00Z')-Date.parse(r.now));}).catch(()=>{if(s.uid===uid){s.data=null;s.end=0}}).finally(()=>{s.busy=false;});
 }
 const r=s.data;if(!r?.active||!Number.isFinite(s.end)||s.end<=Date.now()){b.hidden=note.hidden=true;return}
 const en=document.documentElement.lang==='en',names={collect:'Titanium Rush',capture:'Territory Offensive',upgrade:'Network Expansion'},icons={collect:'◆',capture:'◎',upgrade:'⬡'},name=names[r.kind];
 if(!name){b.hidden=note.hidden=true;return}
 const minutes=Math.ceil((s.end-Date.now())/60000),progress=Math.min(r.progress,r.goal)+'/'+r.goal;
 b.hidden=false;b.textContent=icons[r.kind]+' '+name+' · '+progress+' · '+Math.floor(minutes/60)+'h '+minutes%60+'m';b.title=en?'Open Event Intelligence':'Apri Event Intelligence';b.setAttribute('aria-label',b.title+' · '+b.textContent);
 const k=goal7?.sector,tower=k?state8.cells[k]:null,owner=k?owner8(k):null;
 const candidate=!!k&&!goal7.inspect&&onlineReady91&&!!atlas7&&atlas7.getZoom()>=10&&!r.claimed&&r.progress<r.goal&&eventCandidate137(owner,tower,uid,r.kind,faction);
 note.hidden=!candidate;
 if(candidate)note.textContent=icons[r.kind]+' '+(en?'Potential event objective':'Possibile obiettivo evento')+' · '+progress;
}
setInterval(eventVisualTick137,1000);
