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
}
function selected128(){
 const key=goal7?.sector,owner=key?owner8(key):-1;
 source7('selected97',key&&gridOn7?[feat7('Polygon',[hex97(key)],{t:colors[owner]||'#fff'})]:[])
}
function pin7(){
 if(!ready7)return
 source7('range',fix7?[feat7('Polygon',[ring7(fix7.xy,40,64)])]:[])
 source7('player',fix7?[feat7('Point',fix7.xy)]:[])
 if(!goal7)hide166();else if(fix7&&dist7(fix7.xy,goal7.xy)>range166()){goal7=null;hide166();manual83=false}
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
function enter7(){
 theme95();change6(0);live7=true;P6.hidden=true;W7('world').hidden=false
 read7();if(atlas7){atlas7.resize();rebuild8();return}
 try{
 atlas7=new maplibregl.Map({container:'atlas',style:style7(),center:[0,20],zoom:2,minZoom:2,maxZoom:20,pitch:0,bearing:0,attributionControl:false,renderWorldCopies:true,fadeDuration:0})
 atlas7.on('load',setup7);atlas7.on('idle',check7);atlas7.on('move',locate7)
 atlas7.on('movestart',()=>{clearTimeout(mapSettle1003);W7('world').classList.add('mapMoving1003')});atlas7.on('moveend',()=>{W7('world').classList.remove('mapMoving1003');settleMap1003()});
 atlas7.on('dragstart',pause82);atlas7.on('zoomstart',e=>{if(e.originalEvent)pause82()})
 atlas7.on('dragend',pause82)
 atlas7.on('moveend',()=>{clearTimeout(window.geoSync925);if(window.onlineMode91)window.geoSync925=setTimeout(refreshOnline91,900)})
 atlas7.on('click',e=>{if(fight7)return;const drop=atlas7.getLayer('supplyIcon956')&&atlas7.queryRenderedFeatures(e.point,{layers:['supplyIcon956']})[0];
   const poi=all8().map(p=>({...p,d:atlas7.project(p.xy).dist(e.point)})).sort((a,b)=>a.d-b.d)[0]
   if(drop?.properties?.key){
     const tower=state8.cells[drop.properties.key];
     if(tower&&atlas7.project(tower.xy).dist(e.point)<=12){
       const sector=drop.properties.key;
       return target7({sector,name:tower.name,xy:tower.xy,key:tower.xy.map(n=>n.toFixed(5)).join(',')})
     }
     return openSupply956(drop.properties.key)
   }
   const sector=mapTower967?.pick169(e.point)||
     (atlas7.getLayer('spires8')&&atlas7.queryRenderedFeatures(e.point,{layers:['spires8']})[0]?.properties?.sector967);
   const cell=sector&&state8.cells[sector];
   if(cell)return target7({sector,name:cell.name,xy:cell.xy,key:cell.xy.map(n=>n.toFixed(5)).join(',')});
   if(poi&&poi.d<25)target7(poi);else target7({name:'Punto osservato',xy:e.lngLat.toArray(),inspect:true})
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
function target7(t){
 const en=document.documentElement.lang==='en';
 if(!fix7||dist7(fix7.xy,t.xy)>range166()){
  flash8(!fix7?(en?'Enable GPS':'Attiva il GPS'):(en?'Drone out of range':'Drone fuori portata')+' · '+range166()+' m · Shop › '+(en?'Devices':'Dispositivi'));return false
 }
 goal7=t;fly166(t.xy);manual83=true;pin7();lastDetail94='';W7('sectorCode97').textContent=''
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
function center7(){clearTimeout(timer82);if(!fix7){info7('Attiva il GPS per centrare la mappa sulla tua posizione.');return}track7=true;manual83=false;syncFollow986();atlas7.easeTo({center:fix7.xy,zoom:17.3});if(!fight7)nearby83()}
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
  if(!fight7&&!starting151&&!window.ucLandscape1014?.waiting('battle')&&(!goal7||goal7.inspect||(!manual83&&goal7.sector!==key8(fix7.xy)))) nearby83();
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
 if(!this.map.isMoving()&&!towers969.quiet&&window.ucPerf946?.effective()!=='low'&&!this.timer969&&!document.hidden&&!fight7)this.timer969=setTimeout(()=>{this.timer969=0;if(this.ready&&live7&&!document.hidden&&!fight7)this.map.triggerRepaint()},125);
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
function strong8(){
 let c=state8.cells[goal7.sector],cost=towerPrice935(c.level)
 if(!allowed7()||c.owner!==faction||c.level>=10||cost>d.ti)return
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
 if(window.onlineMode91&&fight7&&i>1){if(!confirm('Abbandonare la battaglia?'))return;end7('Battaglia interrotta.');}
 if(window.onlineMode91&&i>1){W7('radar8').hidden=true;active81(i);return onlinePanel92(i)}
 if((i<2||(!window.onlineMode91&&i!==5&&page81===5))&&$('panel92').open)$('panel92').close();
 if(!window.onlineMode91&&!locked81())return
 if(fight7&&i>1&&!confirm('Uscire dalla battaglia in corso?'))return
 if(i===0&&fight7){if(!confirm('Abbandonare la battaglia?'))return;end7('Battaglia interrotta.')}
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
 const defenseDialog=document.getElementById('defDialog122');if(defenseDialog?.open){defenseDialog.close();return true}
 if($('panel92').open){$('panel92').close();return true}
 if($('daily83').open){$('daily83').close();return true}
 if(!$('launch92').hidden)return false
 if($('lock81').open){$('lock81').close();return true}
 if(!$('join81').hidden){main92();return true}
 if(fight7){if(confirm('Abbandonare la battaglia?')){end7('Battaglia interrotta.');go81(0)}return true}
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
 const t=state8.cells[k],p=window.ucOnline91.profile();
 if(!p||fight7||onlineBusy91||!onlineReady91||!(action==='collect'?canCollect168(k):canUpgrade168(k))||!t||t.owner!==faction)return;
 if(action==='upgrade'&&(t.ownerId!==p.id||t.level>=10||p.titanium<towerPrice935(t.level)))return;
 if(action==='collect'&&(!claimsReady975()||collected913.has(collectionKey913(k))))return;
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
 explorer166.style.transform='translate3d('+p.x+'px,'+(p.y-16*Math.sin(Math.PI*t))+'px,0)';
 if(t<1&&!f.raf)f.raf=requestAnimationFrame(()=>{f.raf=0;if(f===flight166)draw166()})
}
function explorerArt168(){return `<svg viewBox="0 0 160 100" width="100%" height="100%" fill="#111622" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
   <defs>
    <linearGradient id="alloy167" x2="0" y2="1"><stop stop-color="#f0f7ff"/><stop offset=".18" stop-color="#8994a8"/><stop offset=".5" stop-color="#303747"/><stop offset="1" stop-color="#080c16"/></linearGradient>
    <g id="wing167" stroke="#070a11" stroke-width="3">
     <path d="M66 31 37 25 9 44 20 57 57 58Z" fill="url(#alloy167)"/>
     <path d="M59 21 29 20 3 48 32 40 56 41Z" fill="url(#alloy167)"/>
     <path d="M12 43 31 27 49 27 31 32Z" fill="currentColor" stroke="none"/>
     <path d="M21 48 28 76 41 45Z" fill="url(#alloy167)"/>
     <path d="M26 50 30 63 33 49Z" fill="currentColor" stroke="none"/>
     <path d="M38 43 56 48 58 65 43 59Z" fill="#222b39"/>
     <path d="M41 49 51 52" stroke="currentColor" stroke-width="4"/>
    </g>
   </defs>
   <use href="#wing167"/><use href="#wing167" transform="translate(160 0) scale(-1 1)"/>
   <path d="M42 38 62 12 98 12 118 38 101 69 80 78 59 69Z" fill="url(#alloy167)" stroke="#050812" stroke-width="4"/>
   <path d="M45 37 64 16 96 16 115 37 97 30 63 30Z" fill="#bbc6d9"/>
   <path d="M52 39 68 24 92 24 108 39 97 67 63 67Z" fill="#101321"/>
   <circle cx="80" cy="46" r="20" stroke="url(#alloy167)" stroke-width="5"/>
   <circle cx="80" cy="46" r="13" fill="currentColor"/><circle cx="78" cy="44" r="6" fill="white"/>
   <path d="M70 72H90L84 86H76Z" fill="currentColor"/>
  </svg>`}
function fly166(xy){
 if(!fix7)return;
 if(!explorer166){
  explorer166=document.createElement('div');explorer166.id='explorer166';explorer166.setAttribute('aria-hidden','true');
  explorer166.innerHTML=explorerArt168();W7('avatar7').after(explorer166)
 }
 if(explorer166.dataset.team!==String(faction)){
  explorer166.dataset.team=String(faction);
  explorer166.style.color=colors[faction]
 }
 const from=flight166?.pos||fix7.xy;
 flight166={from,to:xy,start:performance.now(),duration:matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1600,450+dist7(from,xy)*2)};
 draw166()
}
function titanium165(map){
 const c=document.createElement('canvas');c.width=80;c.height=76;
 const g=c.getContext('2d');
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
 atlas7.addLayer({id:'supplyGlow956',type:'circle',source:'supply956',minzoom:14.6,paint:{'circle-radius':['interpolate',['linear'],['zoom'],14.6,10,17,21],'circle-color':'#ffda00','circle-opacity':.83,'circle-blur':.85}});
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
