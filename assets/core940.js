/* Core Intelligence: lightweight faction-tinted SVG; no new game mechanics. */
window.ucCore940=(()=>{
const tr=(it,en)=>document.documentElement.lang==='en'?en:it;
const el=(tag,txt='',cls='')=>{const n=document.createElement(tag);n.textContent=txt;n.className=cls;n.translate=false;return n};
const names=()=>[tr('Estrattore','Extractor'),tr('Scudo','Shield'),tr('Radar','Radar')];
const effects=[lv=>coreGain934(lv),lv=>coreAmmo934(lv),lv=>coreRadar934(lv)];
const effect=(i,lv)=>effects[i](lv).toLocaleString(document.documentElement.lang==='en'?'en-GB':'it-IT')+[' Ti',tr(' impulsi',' pulses'),'%'][i];
function attach(host,levels,team){
 host.classList.add('coreFusion141');host.setAttribute('role','img');host.setAttribute('aria-label',tr('Nucleo energetico della fazione','Faction energy core'));
 host.innerHTML='<svg viewBox="0 0 320 178" aria-hidden="true"><defs><radialGradient id="coreAura141"><stop stop-color="currentColor" stop-opacity=".65"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient></defs><circle cx="160" cy="85" r="85" fill="url(#coreAura141)"/><g class="coreOrbit141" fill="none" stroke="currentColor"><circle cx="160" cy="85" r="73" stroke-dasharray="4 7" opacity=".65"/><circle cx="160" cy="85" r="62" stroke-dasharray="30 8" opacity=".6"/></g><path d="M160 33 205 59V111L160 137 115 111V59Z" fill="#080b13" stroke="currentColor" stroke-width="2"/><path d="M156 48 130 63V107L156 122V108L142 100V70L156 62ZM164 48 190 63V107L164 122V108L178 100V70L164 62Z" fill="currentColor"/><circle cx="160" cy="85" r="80" fill="none" stroke="currentColor" opacity=".2"/></svg>';
 const heading=host.previousElementSibling;
 if(heading?.matches('h2')){
  heading.translate=false;
  heading.textContent=tr('Nucleo','Core')+' · '+(teams[team]||teams[faction])+'\n'+tr('Livelli sistemi','System levels')+' · '+levels.reduce((a,b)=>a+b,0)+'/60';
 }
 host.classList.toggle('coreStill141',window.ucPerf946?.effective()==='low');
}
function decorate(box,p,list){
 const fmt=n=>Number(n).toLocaleString(document.documentElement.lang==='en'?'en-GB':'it-IT');
 const stats=el('div','','coreStats141');
 for(const [label,value] of [[tr('Titanio','Titanium'),fmt(p.titanium)+' Ti'],[tr('Esperienza','Experience'),fmt(p.xp)+' XP'],[tr('Agente','Agent'),'LV '+p.level]]){const tile=el('div');tile.append(el('small',label),el('strong',value));stats.append(tile)}
 box.querySelector('.balance98')?.replaceWith(stats);
 const descriptions=[tr('Titanio per conquista','Titanium per capture'),tr('Impulsi base in combattimento','Base combat pulses'),tr('Percentuale di aggancio','Target lock percentage')];
 Array.from(list.children).forEach((row,i)=>{
  const lv=p.levels[i],bar=row.querySelector('progress'),title=row.querySelector('strong'),sub=row.querySelector('small');
  title.textContent=names()[i]+' · LV '+lv+'/20';title.translate=false;
  sub.textContent=descriptions[i];sub.translate=false;
  const meter=el('div','','coreMeter141');meter.setAttribute('role','progressbar');meter.setAttribute('aria-label',names()[i]);meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax','20');meter.setAttribute('aria-valuenow',String(lv));
  for(let n=0;n<20;n++){const b=el('i');if(n<lv)b.className='filled';meter.append(b)}bar.replaceWith(meter);
  const comparison=el('div','','coreCompare141');comparison.append(el('span',tr('Attuale','Current')+' · '+effect(i,lv)),el('span',lv===20?'MAX':tr('Prossimo','Next')+' · '+effect(i,lv+1)));
  meter.after(comparison);
 });
 const advisor=el('aside','','coreAdvisor141');advisor.append(el('strong','Smart Upgrade'));
 const options=p.levels.map((lv,i)=>({i,lv,cost:corePrices934[lv]})).filter(x=>x.lv<20);
 const affordable=options.filter(x=>x.cost<=p.titanium).sort((a,b)=>a.cost-b.cost||a.i-b.i);
 const choice=affordable[0];
 advisor.append(el('p',choice?tr('Potenziamento accessibile meno costoso: ','Lowest-cost affordable upgrade: ')+names()[choice.i]+' · '+fmt(choice.cost)+' Ti':options.length?tr('Accumula altro titanio per potenziare i sistemi.','Collect more titanium to upgrade systems.'):tr('Tutti i sistemi al massimo.','All systems at maximum.')));
 advisor.append(el('small',tr('Estrattore: economia · Scudo: combattimento · Radar: precisione.','Extractor: economy · Shield: combat · Radar: accuracy.')));
 list.after(advisor);
 const overview=el('section','','coreOverview141');overview.append(el('h3','Territory Overview'));
 if(onlineReady91){const cells=Object.entries(state8.cells);const net=network970(faction);const data=el('div','','coreStats141');for(const [label,value] of [[tr('Torri alleate caricate','Loaded allied towers'),cells.filter(([,v])=>v.owner===faction).length],[tr('Reti fazione caricate','Loaded faction networks'),net.groups.filter(g=>g.keys.length>1).length]]){const t=el('div');t.append(el('small',label),el('strong',String(value)));data.append(t)}overview.append(data,el('small',tr('Dati della zona caricata, non totali mondiali.','Loaded area data, not worldwide totals.')))}else overview.append(el('p',tr('Dati territoriali in sincronizzazione.','Territory data synchronizing.')));
 advisor.after(overview);
 const season=el('article','','coreIntel141'),event=el('article','','coreIntel141');const ss=el('p',tr('Caricamento…','Loading…')),es=el('p',tr('Caricamento…','Loading…'));
 const sb=el('button',tr('Guerra stagionale','Seasonal war')),eb=el('button','Event Intelligence');sb.onclick=openSeason133;eb.onclick=openEvents134;
 season.append(el('strong','Season Intelligence'),ss,sb);event.append(el('strong','Event Intelligence'),es,eb);overview.after(season,event);
 const uid=window.ucOnline91.profile()?.id,valid=()=>overview.isConnected&&panel92.open&&page81===2&&window.onlineMode91&&window.ucOnline91.profile()?.id===uid;
 window.ucOnline91.season133().then(r=>{if(valid())ss.textContent=Date.parse(r.now)<Date.parse(r.start+'T00:00:00Z')?tr('Inizia il ','Starts on ')+r.start:tr('Contributo personale: ','Personal contribution: ')+fmt(r.me)+' PT'}).catch(()=>{if(valid())ss.textContent=tr('Non disponibile','Unavailable')});
 // Event state already cached by the map. Do not duplicate economy RPC polling.
 const readEvent=()=>{if(!valid())return;const r=eventVisual137.uid===uid?eventVisual137.data:null;if(r&&!r.active){es.textContent=tr('Primo evento: ','First event: ')+r.start;return}if(!r||eventVisual137.end<=Date.now()){es.textContent=tr('Apri gli eventi per verificare lo stato.','Open events to check status.');return}es.textContent=({collect:'Titanium Rush',capture:'Territory Offensive',upgrade:'Network Expansion'}[r.kind]||'Event')+' · '+r.progress+'/'+r.goal+' · '+r.reward+' Ti'};
 readEvent();
}
return {attach,decorate};
})();
