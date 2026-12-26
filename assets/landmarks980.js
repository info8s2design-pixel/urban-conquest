// Landmark Intelligence: server-authoritative activation; offline remains informational.
(function(){
'use strict';
const seed=[{"id":"castel-sant-angelo","name":"Castel Sant’Angelo","latitude":41.90306,"longitude":12.46639,"sector":"-14988:56246","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Roma","country_code":"IT","active":false},{"id":"circo-massimo","name":"Circo Massimo","latitude":41.88611,"longitude":12.48556,"sector":"-14954:56218","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Roma","country_code":"IT","active":false},{"id":"colosseo","name":"Colosseo","latitude":41.89021,"longitude":12.49223,"sector":"-14950:56224","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Roma","country_code":"IT","active":false},{"id":"foro-romano","name":"Foro Romano","latitude":41.8925,"longitude":12.48528,"sector":"-14959:56228","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Roma","country_code":"IT","active":false},{"id":"pantheon","name":"Pantheon","latitude":41.89861,"longitude":12.47667,"sector":"-14973:56238","category":"historic","bonus_type":"titanium","bonus_percent":20,"city":"Roma","country_code":"IT","active":false},{"id":"piazza-navona","name":"Piazza Navona","latitude":41.89898,"longitude":12.47306,"sector":"-14978:56239","category":"iconic","bonus_type":"energy","bonus_percent":10,"city":"Roma","country_code":"IT","active":false},{"id":"piazza-popolo","name":"Piazza del Popolo","latitude":41.91083,"longitude":12.47639,"sector":"-14984:56258","category":"civic","bonus_type":"defense","bonus_percent":15,"city":"Roma","country_code":"IT","active":false},{"id":"san-pietro","name":"Basilica di San Pietro","latitude":41.90222,"longitude":12.45389,"sector":"-15000:56244","category":"cultural","bonus_type":"xp","bonus_percent":10,"city":"Città del Vaticano","country_code":"VA","active":false},{"id":"trevi","name":"Fontana di Trevi","latitude":41.90094,"longitude":12.4833,"sector":"-14968:56242","category":"iconic","bonus_type":"energy","bonus_percent":10,"city":"Roma","country_code":"IT","active":false},{"id":"vittoriano","name":"Altare della Patria","latitude":41.89472,"longitude":12.48306,"sector":"-14964:56232","category":"civic","bonus_type":"defense","bonus_percent":15,"city":"Roma","country_code":"IT","active":false}];
const types={historic:['Storico','Titanio','M3 9 12 3 21 9H3ZM5 11H8V19H5ZM10.5 11H13.5V19H10.5ZM16 11H19V19H16ZM3 20H21V22H3Z'],cultural:['Culturale','XP','M4 5H10L12 7 14 5H20V19H14L12 21 10 19H4ZM12 8V18'],civic:['Civico','Difesa','M12 3 20 6V12Q20 18 12 22Q4 18 4 12V6ZM8 12 11 15 16 9'],iconic:['Iconico','Rete energetica','M12 2 21 12 12 22 3 12ZM12 6 17 12 12 18 7 12Z']};
let rows=seed,markers=new Map(),map=null,uid='',loaded=false,pending=false,epoch=0,retryAt=0;
function reset(){epoch++;uid='';loaded=false;pending=false;retryAt=0;rows=seed;for(const m of markers.values())m.remove();markers.clear()}
function color(row){
 const t=state8.cells[row.sector];
 if(t&&Number.isInteger(t.owner)&&t.owner>=0&&t.owner<colors.length)return colors[t.owner];
 return '#e8c67d';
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
 const emblem=el('div','','landmarkEmblem980');emblem.innerHTML=icon(row.category);hero.append(emblem,el('small','LANDMARK INTELLIGENCE'),el('strong',row.name),el('small',row.city+' · '+category));
 const info=el('div','','landmarkInfo980');
 info.append(el('strong','+'+row.bonus_percent+'% '+bonus),el('small',activeBonus(row)?'Bonus abilitato dal server':'Bonus previsto · non ancora attivo'),el('p',tower?'Controllo del settore: '+teams[tower.owner]+' · Torre LV '+tower.level:'Controllo del settore non confermato'),el('small','ID '+row.sector),el('p',activeBonus(row)?'Bonus applicato alle normali azioni nel settore. Per il bonus rete occorrono almeno due torri alleate collegate. Gioca solo da fermo in aree pubbliche sicure.':'Anteprima informativa. Non serve raggiungere il monumento. Nessun premio speciale disponibile.'));
 const title=el('h2','Landmark'),close=el('button','Torna alla mappa');close.onclick=()=>document.getElementById('panel92').close();box.replaceChildren(title,hero,info,close);show92('detail92');
}
function icon(category){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+types[category][2]+'" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
function render(){
 if(!map||!live7||!ready7)return;
 const currentUID=window.onlineMode91?(window.ucOnline91?.profile()?.id||''):'';
 if(currentUID!==uid){reset();uid=currentUID}
 if(currentUID&&!loaded&&!pending&&Date.now()>=retryAt){pending=true;const e=epoch;window.ucOnline91.landmarks980().then(data=>{if(e!==epoch)return;if(Array.isArray(data)){rows=data.filter(x=>types[x.category]&&Number.isFinite(x.latitude)&&Number.isFinite(x.longitude)&&typeof x.sector==='string');loaded=true;signature8='';supplyRenderAt958=0;rebuild8();render()}}).catch(()=>{if(e===epoch)retryAt=Date.now()+30000}).finally(()=>{if(e===epoch)pending=false})}
 const bounds=map.getBounds(),zoom=map.getZoom(),visible=new Set();
 if(zoom>=12&&!fight7)for(const row of rows){
 if(!bounds.contains([row.longitude,row.latitude]))continue;
 visible.add(row.id);let marker=markers.get(row.id);
 if(!marker){const button=document.createElement('button');button.type='button';button.className='landmarkMarker980';button.setAttribute('aria-label','Landmark: '+row.name);button.title=row.name;const label=document.createElement('span');label.className='landmarkLabel980';label.textContent=row.name;button.innerHTML=icon(row.category);button.append(label);button.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();detail(rows.find(x=>x.id===row.id)||row)});marker=new maplibregl.Marker({element:button,anchor:'center'}).setLngLat([row.longitude,row.latitude]).addTo(map);markers.set(row.id,marker)}
 const el=marker.getElement();el.style.setProperty('--landmark',color(row));el.dataset.labels=String(zoom>=14.5);el.dataset.active=String(activeBonus(row));el.dataset.tower=String(activeBonus(row)&&!!state8.cells[row.sector]);
 }
 for(const [id,m] of markers)if(!visible.has(id)){m.remove();markers.delete(id)}
}
window.ucLandmarks980={bonusFor,setup(m){map=m;map.on('moveend',render);render()},render,reset};
})();
