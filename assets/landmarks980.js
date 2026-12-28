// Landmark Intelligence: server-authoritative activation; offline remains informational.
(function(){
'use strict';
const seed=[{"id":"acropolis","name":"Acropoli","latitude":37.9715,"longitude":23.7257,"sector":"-4:50004","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Athens","country_code":"GR","active":false},{"id":"arc-triomphe","name":"Arc de Triomphe","latitude":48.8738,"longitude":2.295,"sector":"-31754:68344","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Paris","country_code":"FR","active":false},{"id":"big-ben","name":"Big Ben","latitude":51.5007,"longitude":-0.1246,"sector":"-36800:73337","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"London","country_code":"GB","active":false},{"id":"brandenburg","name":"Brandenburger Tor","latitude":52.5163,"longitude":13.3777,"sector":"-23577:75344","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Berlin","country_code":"DE","active":false},{"id":"castel-sant-angelo","name":"Castel Sant’Angelo","latitude":41.90306,"longitude":12.46639,"sector":"-14988:56246","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Roma","country_code":"IT","active":false},{"id":"castello-sforzesco","name":"Castello Sforzesco","latitude":45.4705,"longitude":9.1795,"sector":"-21453:62250","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Milano","country_code":"IT","active":false},{"id":"circo-massimo","name":"Circo Massimo","latitude":41.88611,"longitude":12.48556,"sector":"-14954:56218","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Roma","country_code":"IT","active":false},{"id":"cn-tower","name":"CN Tower","latitude":43.6426,"longitude":-79.3871,"sector":"-113208:59129","category":"iconic","bonus_type":"energy","bonus_percent":10,"city":"Toronto","country_code":"CA","active":false},{"id":"colosseo","name":"Colosseo","latitude":41.89021,"longitude":12.49223,"sector":"-14950:56224","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Roma","country_code":"IT","active":false},{"id":"cristo","name":"Cristo Redentore","latitude":-22.9519,"longitude":-43.2105,"sector":"-31176:-28702","category":"iconic","bonus_type":"energy","bonus_percent":10,"city":"Rio de Janeiro","country_code":"BR","active":false},{"id":"duomo-milano","name":"Duomo di Milano","latitude":45.4642,"longitude":9.1916,"sector":"-21435:62239","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Milano","country_code":"IT","active":false},{"id":"eiffel","name":"Tour Eiffel","latitude":48.8584,"longitude":2.2945,"sector":"-31740:68315","category":"iconic","bonus_type":"energy","bonus_percent":10,"city":"Paris","country_code":"FR","active":false},{"id":"foro-romano","name":"Foro Romano","latitude":41.8925,"longitude":12.48528,"sector":"-14959:56228","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Roma","country_code":"IT","active":false},{"id":"gateway-india","name":"Gateway of India","latitude":18.922,"longitude":72.8347,"sector":"65014:23451","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Mumbai","country_code":"IN","active":false},{"id":"giza","name":"Grande Piramide","latitude":29.9792,"longitude":31.1342,"sector":"13673:38261","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Giza","country_code":"EG","active":false},{"id":"gyeongbokgung","name":"Gyeongbokgung","latitude":37.5796,"longitude":126.977,"sector":"109084:49401","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Seoul","country_code":"KR","active":false},{"id":"liberty","name":"Statua della Libertà","latitude":40.6892,"longitude":-74.0445,"sector":"-105154:54280","category":"iconic","bonus_type":"energy","bonus_percent":10,"city":"New York","country_code":"US","active":false},{"id":"lincoln","name":"Lincoln Memorial","latitude":38.8893,"longitude":-77.0502,"sector":"-106896:51430","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Washington","country_code":"US","active":false},{"id":"louvre","name":"Musée du Louvre","latitude":48.8606,"longitude":2.3376,"sector":"-31697:68320","category":"cultural","bonus_type":"xp","bonus_percent":10,"city":"Paris","country_code":"FR","active":false},{"id":"merlion","name":"Merlion Park","latitude":1.2868,"longitude":103.8545,"sector":"108639:1566","category":"iconic","bonus_type":"energy","bonus_percent":10,"city":"Singapore","country_code":"SG","active":false},{"id":"met","name":"Metropolitan Museum of Art","latitude":40.7794,"longitude":-73.9632,"sector":"-105141:54425","category":"cultural","bonus_type":"xp","bonus_percent":10,"city":"New York","country_code":"US","active":false},{"id":"museum-island","name":"Museumsinsel","latitude":52.5169,"longitude":13.401,"sector":"-23554:75346","category":"cultural","bonus_type":"xp","bonus_percent":10,"city":"Berlin","country_code":"DE","active":false},{"id":"obelisco","name":"Obelisco","latitude":-34.6037,"longitude":-58.3816,"sector":"-39052:-44920","category":"iconic","bonus_type":"energy","bonus_percent":10,"city":"Buenos Aires","country_code":"AR","active":false},{"id":"opera-sydney","name":"Sydney Opera House","latitude":-33.8568,"longitude":151.2153,"sector":"181233:-43821","category":"cultural","bonus_type":"xp","bonus_percent":10,"city":"Sydney","country_code":"AU","active":false},{"id":"pantheon","name":"Pantheon","latitude":41.89861,"longitude":12.47667,"sector":"-14973:56238","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Roma","country_code":"IT","active":false},{"id":"piazza-navona","name":"Piazza Navona","latitude":41.89898,"longitude":12.47306,"sector":"-14978:56239","category":"iconic","bonus_type":"energy","bonus_percent":10,"city":"Roma","country_code":"IT","active":false},{"id":"piazza-popolo","name":"Piazza del Popolo","latitude":41.91083,"longitude":12.47639,"sector":"-14984:56258","category":"civic","bonus_type":"defense","bonus_percent":15,"city":"Roma","country_code":"IT","active":false},{"id":"piazza-signoria","name":"Piazza della Signoria","latitude":43.7696,"longitude":11.2558,"sector":"-17812:59343","category":"civic","bonus_type":"defense","bonus_percent":15,"city":"Firenze","country_code":"IT","active":false},{"id":"plaza-mayor","name":"Plaza Mayor","latitude":40.4154,"longitude":-3.7074,"sector":"-30827:53842","category":"civic","bonus_type":"defense","bonus_percent":15,"city":"Madrid","country_code":"ES","active":false},{"id":"ponte-vecchio","name":"Ponte Vecchio","latitude":43.768,"longitude":11.2531,"sector":"-17814:59340","category":"iconic","bonus_type":"energy","bonus_percent":10,"city":"Firenze","country_code":"IT","active":false},{"id":"prado","name":"Museo del Prado","latitude":40.4138,"longitude":-3.6921,"sector":"-30810:53839","category":"cultural","bonus_type":"xp","bonus_percent":10,"city":"Madrid","country_code":"ES","active":false},{"id":"prague-clock","name":"Orologio astronomico","latitude":50.087,"longitude":14.4207,"sector":"-20114:70616","category":"iconic","bonus_type":"energy","bonus_percent":10,"city":"Praha","country_code":"CZ","active":false},{"id":"rialto","name":"Ponte di Rialto","latitude":45.438,"longitude":12.3359,"sector":"-18100:62194","category":"iconic","bonus_type":"energy","bonus_percent":10,"city":"Venezia","country_code":"IT","active":false},{"id":"sagrada","name":"Sagrada Família","latitude":41.4036,"longitude":2.1744,"sector":"-25425:55432","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Barcelona","country_code":"ES","active":false},{"id":"san-marco","name":"Piazza San Marco","latitude":45.4341,"longitude":12.3388,"sector":"-18093:62187","category":"civic","bonus_type":"defense","bonus_percent":15,"city":"Venezia","country_code":"IT","active":false},{"id":"san-pietro","name":"Basilica di San Pietro","latitude":41.90222,"longitude":12.45389,"sector":"-15000:56244","category":"cultural","bonus_type":"xp","bonus_percent":10,"city":"Città del Vaticano","country_code":"VA","active":false},{"id":"table-mountain","name":"Table Mountain","latitude":-33.9628,"longitude":18.4098,"sector":"41385:-43976","category":"iconic","bonus_type":"energy","bonus_percent":10,"city":"Cape Town","country_code":"ZA","active":false},{"id":"tokyo-tower","name":"Tokyo Tower","latitude":35.6586,"longitude":139.7454,"sector":"123993:46489","category":"iconic","bonus_type":"energy","bonus_percent":10,"city":"Tokyo","country_code":"JP","active":false},{"id":"torre-pisa","name":"Torre di Pisa","latitude":43.723,"longitude":10.3966,"sector":"-18678:59264","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Pisa","country_code":"IT","active":false},{"id":"tower-bridge","name":"Tower Bridge","latitude":51.5055,"longitude":-0.0754,"sector":"-36753:73347","category":"iconic","bonus_type":"energy","bonus_percent":10,"city":"London","country_code":"GB","active":false},{"id":"trafalgar","name":"Trafalgar Square","latitude":51.508,"longitude":-0.1281,"sector":"-36811:73352","category":"civic","bonus_type":"defense","bonus_percent":15,"city":"London","country_code":"GB","active":false},{"id":"trevi","name":"Fontana di Trevi","latitude":41.90094,"longitude":12.4833,"sector":"-14968:56242","category":"iconic","bonus_type":"energy","bonus_percent":10,"city":"Roma","country_code":"IT","active":false},{"id":"vittoriano","name":"Altare della Patria","latitude":41.89472,"longitude":12.48306,"sector":"-14964:56232","category":"civic","bonus_type":"defense","bonus_percent":15,"city":"Roma","country_code":"IT","active":false}];
const types={historic:['Storico','Titanio','M3 9 12 3 21 9H3ZM5 11H8V19H5ZM10.5 11H13.5V19H10.5ZM16 11H19V19H16ZM3 20H21V22H3Z'],cultural:['Culturale','XP','M4 5H10L12 7 14 5H20V19H14L12 21 10 19H4ZM12 8V18'],civic:['Civico','Difesa','M12 3 20 6V12Q20 18 12 22Q4 18 4 12V6ZM8 12 11 15 16 9'],iconic:['Iconico','Rete energetica','M12 2 21 12 12 22 3 12ZM12 6 17 12 12 18 7 12Z']};
let filter986='all',clusterMarkers986=new Map(),searchEpoch986=0;
let rows=seed,markers=new Map(),map=null,uid='',loaded=false,pending=false,epoch=0,retryAt=0,zone='',zoneAt=0;
function reset(){for(const m of clusterMarkers986.values())m.remove();clusterMarkers986.clear();searchEpoch986++;epoch++;uid='';loaded=false;pending=false;retryAt=0;zone='';zoneAt=0;rows=seed;for(const m of markers.values())m.remove();markers.clear()}
function color(row){
 const t=state8.cells[row.sector];
 if(t&&Number.isInteger(t.owner)&&t.owner>=0&&t.owner<colors.length)return colors[t.owner];
 return '#e8c67d';
}
const rarityLabels={common:'Comune',rare:'Raro',legendary:'Leggendario'};
function rarity(row){return Object.hasOwn(rarityLabels,row.rarity)?row.rarity:(seed.some(x=>x.id===row.id)?'legendary':'common')}
function rarityIcon(row){
 const tier=rarity(row), n=tier==='legendary'?3:tier==='rare'?2:1;
 return '<span class="landmarkRings984" aria-hidden="true">'+Array.from({length:n},(_,i)=>'<i style="--ring:'+i+'"></i>').join('')+'</span>'+icon(row.category);
}
function activeBonus(row){return !!(window.onlineMode91&&loaded&&row.active===true)}
function bonusFor(sector){return rows.find(r=>r.sector===sector&&activeBonus(r))||null}
function detail(row){
 if(fight7||!live7)return;
 const box=document.getElementById('detail92'),el=(tag,txt,cls='')=>{const x=document.createElement(tag);x.textContent=txt;x.className=cls;return x};
 if(!box)return;
 ++badgeEpoch923;++progressEpoch98;++rankEpoch915;++intelEpoch919;++missionsEpoch920;
 active81(0);document.getElementById('radar8').hidden=true;
 const [category,bonus]=types[row.category],tower=state8.cells[row.sector];
 const hero=el('div','','landmarkHero980');hero.style.setProperty('--landmark',color(row));
 const emblem=el('div','','landmarkEmblem980');emblem.dataset.rarity=rarity(row);emblem.innerHTML=rarityIcon(row);hero.dataset.rarity=rarity(row);hero.append(emblem,el('small','LANDMARK INTELLIGENCE'),el('strong',row.name),el('small',row.city+' · '+category),el('small',rarityLabels[rarity(row)]+' · '+(activeBonus(row)?'Attivo':'Anteprima')));
 const info=el('div','','landmarkInfo980');
 info.append(el('strong','+'+row.bonus_percent+'% '+bonus),el('small',activeBonus(row)?'Bonus abilitato dal server':'Bonus previsto · non ancora attivo'),el('p',tower?'Controllo del settore: '+teams[tower.owner]+' · Torre LV '+tower.level:'Controllo del settore non confermato'),el('small','ID '+row.sector),el('p',activeBonus(row)?'Bonus applicato alle normali azioni nel settore. Per il bonus rete occorrono almeno due torri alleate collegate. Gioca solo da fermo in aree pubbliche sicure.':'Anteprima informativa. Non serve raggiungere il monumento. Nessun premio speciale disponibile.'));
 const title=el('h2','Landmark'),close=el('button','Torna alla mappa');close.onclick=()=>document.getElementById('panel92').close();box.replaceChildren(title,hero,info,close);show92('detail92');
}
function icon(category){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+types[category][2]+'" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
function render(){
 if(!map||!live7||!ready7||map.isMoving())return;
 const currentUID=window.onlineMode91?(window.ucOnline91?.profile()?.id||''):'';
 if(currentUID!==uid){reset();uid=currentUID}
 const center=map.getCenter(),view=map.getBounds(),zoomNow=map.getZoom();
 const west=view.getWest(),south=view.getSouth(),north=view.getNorth();let east=view.getEast();while(east<west)east+=360;
 const padX=Math.max(.005,(east-west)*.25),padY=Math.max(.005,(north-south)*.25);
 const area={west:Math.floor((west-padX)*100)/100,east:Math.ceil((east+padX)*100)/100,south:Math.floor((south-padY)*100)/100,north:Math.ceil((north+padY)*100)/100};
 const key=[area.west,area.east,area.south,area.north].join(':');
 if(currentUID&&zoomNow>=10&&!pending&&Date.now()>=retryAt&&(zone!==key||Date.now()-zoneAt>120000)){
 pending=true;const e=epoch;window.ucOnline91.landmarks980(center.lat,center.lng,area).then(data=>{if(e!==epoch)return;if(!Array.isArray(data))throw Error('Landmark catalog');const remote=data.filter(x=>types[x.category]&&Number.isFinite(x.latitude)&&Number.isFinite(x.longitude)&&typeof x.sector==='string'&&x.active===true);const merged=new Map(seed.map(x=>[x.id,x]));for(const row of remote)merged.set(row.id,row);rows=[...merged.values()];zone=key;zoneAt=Date.now();loaded=true;signature8='';supplyRenderAt958=0;rebuild8()}).catch(()=>{if(e===epoch)retryAt=Date.now()+30000}).finally(()=>{if(e===epoch){pending=false;render()}})
 }
 const bounds=map.getBounds(),zoom=map.getZoom(),visible=new Set();
 if(zoom>=12&&!fight7)for(const row of rows){
 if(filter986!=='all'&&rarity(row)!==filter986)continue;
 if(!bounds.contains([row.longitude,row.latitude]))continue;
 visible.add(row.id);let marker=markers.get(row.id);
 if(!marker){const button=document.createElement('button');button.type='button';button.className='landmarkMarker980';button.setAttribute('aria-label','Landmark: '+row.name);button.title=row.name;const label=document.createElement('span');label.className='landmarkLabel980';label.textContent=row.name;button.innerHTML=rarityIcon(row);button.append(label);button.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();detail(rows.find(x=>x.id===row.id)||row)});marker=new maplibregl.Marker({element:button,anchor:'center'}).setLngLat([row.longitude,row.latitude]).addTo(map);markers.set(row.id,marker)}
 const el=marker.getElement();el.style.setProperty('--landmark',color(row));if(el.dataset.rarity!==rarity(row)){el.dataset.rarity=rarity(row);const label=el.querySelector('.landmarkLabel980');el.innerHTML=rarityIcon(row);if(label)el.append(label)}el.dataset.labels=String(zoom>=14.5);el.dataset.active=String(activeBonus(row));el.dataset.tower=String(activeBonus(row)&&!!state8.cells[row.sector]);
 }
 for(const [id,m] of markers)if(!visible.has(id)){m.remove();markers.delete(id)}
 renderClusters986(zoom,bounds,center);
}

// Low zoom uses a verified, compact count snapshot; city zoom uses bounded live data.
// The snapshot is informational only and never authorizes gameplay.
function clusterCount986(c){return filter986==='common'?c[4]:filter986==='rare'?c[5]:filter986==='legendary'?c[6]:c[4]+c[5]+c[6]}
function renderClusters986(zoom,bounds,center){
 const shown=new Set(),overview=window.ucLandmarkOverview986;
 if(!fight7&&zoom<12&&overview){
  let cells,step;
  if(zoom<10){step=zoom<5?20:zoom<8?5:1;cells=overview.groups[step]}
  else if(window.onlineMode91&&loaded&&zone===currentZone986(bounds)){
   step=.08;const bins=new Map();for(const row of rows){if(!activeBonus(row))continue;const x=Math.floor(row.longitude/step),y=Math.floor(row.latitude/step),k=x+':'+y;let a=bins.get(k);if(!a){a=[x,y,0,0,0,0,0];bins.set(k,a)}a[2]+=row.longitude;a[3]+=row.latitude;a[rarity(row)==='legendary'?6:rarity(row)==='rare'?5:4]++}cells=[...bins.values()];for(const a of cells){const n=a[4]+a[5]+a[6];a[2]/=n;a[3]/=n}
  }else{step=1;cells=overview.groups[1]}
  const w=bounds.getWest(),s=bounds.getSouth(),n=bounds.getNorth();let e=bounds.getEast();while(e<w)e+=360;
  const display=[];for(const cell of cells||[]){const count=clusterCount986(cell);if(!count)continue;const [x,y,lon,lat]=cell;const shift=360*Math.round((center.lng-lon)/360);const l=x*step+shift,r=l+step,b=y*step,t=b+step;if(r<w||l>e||t<s||b>n)continue;const px=Math.max(w,Math.min(e,lon+shift)),py=Math.max(s,Math.min(n,lat));display.push({id:step+':'+x+':'+y+':'+shift,xy:[px,py],center:[lon+shift,lat],count})}
  display.sort((a,b)=>b.count-a.count);
  for(const item of display.slice(0,180)){
   shown.add(item.id);let marker=clusterMarkers986.get(item.id);
   if(!marker){const button=document.createElement('button');button.type='button';button.className='landmarkCluster986';button.addEventListener('click',ev=>{ev.stopPropagation();ev.preventDefault();pause82();map.easeTo({center:button._center986,zoom:Math.min(13,Math.max(map.getZoom()+2,5)),pitch:0})});marker=new maplibregl.Marker({element:button,anchor:'center'}).setLngLat(item.xy).addTo(map);clusterMarkers986.set(item.id,marker)}
   marker.setLngLat(item.xy);const button=marker.getElement();button._center986=item.center;button.dataset.rarity=filter986;button.textContent=item.count.toLocaleString('it-IT');button.title=item.count+' Landmark nella zona · ingrandisci';button.setAttribute('aria-label',button.title);
  }
 }
 for(const [id,m] of clusterMarkers986)if(!shown.has(id)){m.remove();clusterMarkers986.delete(id)}
}
function currentZone986(view){const w=view.getWest(),s=view.getSouth(),n=view.getNorth();let e=view.getEast();while(e<w)e+=360;const px=Math.max(.005,(e-w)*.25),py=Math.max(.005,(n-s)*.25);return [Math.floor((w-px)*100)/100,Math.ceil((e+px)*100)/100,Math.floor((s-py)*100)/100,Math.ceil((n+py)*100)/100].join(':')}
const countryNames986=typeof Intl.DisplayNames==='function'?new Intl.DisplayNames(['it'],{type:'region'}):null;
function countryName986(code){try{return countryNames986?.of(code)||code}catch{return code}}
function fold986(v){return String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('it')}
function openExplorer986(fromRadar=false){
 if(!map||!live7||fight7)return;
 const box=document.getElementById('detail92');if(!box)return;
 ++badgeEpoch923;++progressEpoch98;++rankEpoch915;++intelEpoch919;++missionsEpoch920;
 pause82();active81(0);document.getElementById('radar8').hidden=true;
 const el=(tag,txt='',cls='')=>{const x=document.createElement(tag);x.textContent=txt;x.className=cls;return x};
 const title=el('h2','Esplorazione globale'),intro=el('p','Cerca città, Paesi e monumenti del catalogo. Il GPS reale non cambia.','exploreHint986');
 const form=el('form','','exploreForm986'),label=el('label','Cerca nel mondo'),input=el('input');input.type='search';input.id='exploreQuery986';input.placeholder='Es. New York, Giappone, Colosseo';input.maxLength=80;label.htmlFor=input.id;
 const go=el('button','Cerca');go.type='submit';form.append(label,input,go);
 const filterLabel=el('label','Rarità Landmark'),select=el('select');select.id='exploreRarity986';filterLabel.htmlFor=select.id;for(const [v,t] of [['all','Tutti'],['common','Comuni'],['rare','Rari'],['legendary','Leggendari']]){const o=el('option',t);o.value=v;select.append(o)}select.value=filter986;select.onchange=()=>{filter986=select.value;render()};
 const results=el('div','','exploreResults986');results.setAttribute('aria-live','polite');const close=el('button','Torna alla mappa');close.type='button';close.onclick=()=>document.getElementById('panel92').close();
 function focus(lon,lat,z){if(!Number.isFinite(lon)||!Number.isFinite(lat))return;searchEpoch986++;document.getElementById('panel92').close();pause82();map.stop();map.easeTo({center:[lon,lat],zoom:z,pitch:0,bearing:0})}
 function result(label,desc,fn){const b=el('button','','exploreResult986');b.type='button';b.append(el('strong',label),el('small',desc));b.onclick=fn;results.append(b)}
 function countries(term=''){const q=fold986(term);return (window.ucLandmarkOverview986?.countries||[]).filter(r=>!q||fold986(countryName986(r.code)).includes(q)||fold986(r.code)===q)}
 function addCountries(list){for(const row of list)result(countryName986(row.code),row.total.toLocaleString('it-IT')+' Landmark · Paese',()=>focus(row.lon,row.lat,5))}
 function current(){return box.contains(results)&&document.getElementById('panel92').open}
 form.onsubmit=async ev=>{ev.preventDefault();const q=input.value.trim(),e=++searchEpoch986;results.replaceChildren();if(q.length<2){addCountries(countries());return}const matched=countries(q);addCountries(matched);const status=el('small','Ricerca in corso…');results.append(status);try{
 const online=window.onlineMode91&&window.ucOnline91?.profile()?.id;
 let found=online?await window.ucOnline91.landmarkSearch986(q):seed.filter(r=>fold986(r.name+' '+r.city).includes(fold986(q)));
 if(e!==searchEpoch986||!current())return;status.remove();if(filter986!=='all')found=found.filter(r=>rarity(r)===filter986);
 const cities=new Set();for(const r of found){if(typeof r.city!=='string'||r.city.length<3||!fold986(r.city).includes(fold986(q)))continue;const k=r.country_code+':'+r.city;if(cities.has(k))continue;cities.add(k);result(r.city,countryName986(r.country_code)+' · Zona del catalogo',()=>focus(r.longitude,r.latitude,12))}
 for(const r of found)result(r.name,[r.city,countryName986(r.country_code),rarityLabels[rarity(r)]].filter(Boolean).join(' · '),()=>focus(r.longitude,r.latitude,15.5));
 if(!matched.length&&!found.length)results.append(el('p','Nessun risultato nel catalogo.'));
 if(!online)results.append(el('small','Offline: ricerca limitata alle anteprime locali. Le quantità globali sono uno snapshot del catalogo online.'));
 }catch(err){if(e===searchEpoch986&&current())status.textContent='Ricerca online non disponibile. Riprova.'}};
 const note=el('small','I numeri sulla mappa raggruppano i Landmark per area; aumenta lo zoom per vederli singolarmente.');box.replaceChildren(title,intro,form,filterLabel,select,note,results,close);show92('detail92',fromRadar);addCountries(countries());
}

const style=document.createElement('style');style.textContent=`
.landmarkCluster986{min-width:36px!important;min-height:36px!important;padding:5px 8px!important;border-radius:999px!important;border:1px solid #e8c67d!important;background:#0a101bea!important;color:#ffe4a8!important;font:700 12px system-ui!important;box-shadow:0 0 12px #e8c67d55!important;cursor:pointer}
.landmarkCluster986[data-rarity="rare"]{border-color:#a855f7!important;color:#d8b4fe!important}
.landmarkCluster986[data-rarity="legendary"]{border-color:#ffd86a!important;box-shadow:0 0 16px #ffd86a88!important}
#world.fight96 .landmarkCluster986,#world:has(#gpsStartup9461:not([hidden])) .landmarkCluster986{visibility:hidden!important;pointer-events:none!important}
#panel92 .exploreForm986{display:grid;gap:8px;margin:12px 0}
#panel92 .exploreResults986{display:grid;gap:6px;max-height:42vh;overflow:auto;margin:10px 0}
#panel92 .exploreResult986{display:grid;gap:4px;text-align:left;width:100%;margin:0}
#panel92 .exploreHint986{font-size:13px;line-height:1.4}
.landmarkMarker980{isolation:isolate}\n.landmarkEmblem980{position:relative;isolation:isolate}
.landmarkRings984{position:absolute;inset:0;pointer-events:none;z-index:-1}
.landmarkRings984 i{position:absolute;inset:calc(-3px - var(--ring)*4px);border:1px solid var(--landmark,#e8c67d);border-radius:50%;opacity:.65}
[data-rarity="rare"] .landmarkRings984 i{box-shadow:0 0 5px var(--landmark,#e8c67d)}
[data-rarity="legendary"] .landmarkRings984 i{border-color:#e8c67d;box-shadow:0 0 7px #e8c67d}
.landmarkHero980[data-rarity="legendary"]{box-shadow:inset 0 0 18px #e8c67d33}
`;document.head.append(style);
window.ucLandmarks980={bonusFor,setup(m){map=m;map.on('moveend',render);render()},render,reset,openExplorer:openExplorer986,setFilter(v){if(['all','common','rare','legendary'].includes(v)){filter986=v;render()}}};
})();
