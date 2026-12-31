'use strict';
let rankArtSeq953=0;
const launcher92=$('launch92'), panel92=$('panel92'), gps92=$('gps92');
const panes92=['settings92','online90','appSettings85','detail92'];
function alignPanels12(){
 const header=document.querySelector('#world .top7'),world=$('world');
 if(!header||world.hidden)return;
 const r=header.getBoundingClientRect(),w=world.getBoundingClientRect();
 if(r.height>0){document.documentElement.style.setProperty('--panelTop12',Math.ceil(r.bottom+10)+'px');world.style.setProperty('--radarTop12',Math.ceil(r.bottom-w.top+10)+'px')}
}
if(typeof ResizeObserver==='function'){const observer12=new ResizeObserver(alignPanels12);observer12.observe(document.querySelector('#world .top7'))}
window.addEventListener('resize',alignPanels12);
panel92.insertBefore($('online90'),$('dialogNav99'));
$('settings92').append($('appSettings85'),$('settingsNav99'));
function settingsGPS92(){
 try{gps92.checked=localStorage.getItem('uc.gps81')==='yes'}catch{}
 resume81=gps92.checked;
}
gps92.onchange=()=>{
 try{localStorage.setItem('uc.gps81',gps92.checked?'yes':'no')}
 catch{gps92.checked=false;$('appStatus85').textContent='Preferenza non salvata.'}
};
let parent185=null;
function setBack185(parent){
 parent185=parent;
 const b=$('radarBack138'),en=document.documentElement.lang==='en';
 b.hidden=!parent;
 b.title=en?'Back':'Indietro';
 b.setAttribute('aria-label',b.title);
 panel92.classList.toggle('radarBack138',!!parent);
}
function show92(id,fromRadar=false){
 setBack185(typeof fromRadar==='function'?fromRadar:fromRadar&&live7&&!fight7?()=>go81(1):null);
 if(id!=='detail92'){++intelEpoch919;++rankEpoch915;++progressEpoch98;++missionsEpoch920;++badgeEpoch923;}
 for(const name of panes92)$(name).hidden=name!==id&&name!=='appSettings85';
 $('settingsNav99').hidden=id!=='settings92';$('home92').hidden=page81===-1;$('resume99').hidden=page81===-1;$('prefs93').hidden=id==='settings92';
 $('back92').textContent='×';$('back92').setAttribute('aria-label','Chiudi pannello');
 panel92.dataset.pane941=id;syncPanelTitle941();
 const wasOpen=panel92.open;const sheet=page81>=0&&live7;alignPanels12();panel92.classList.toggle('sheet100',sheet);if(!panel92.open){if(sheet)panel92.show();else panel92.showModal();}
 panel92.scrollTop=0;$('back92').focus({preventScroll:true});animate932(wasOpen?$(id):panel92);
}
function main92(){
 if(onlineBusy91){flash8('Attendi la conferma della conquista.');return}
 if(fight7)return leaveBattle177(main92)
 if(panel92.open)panel92.close();window.ucOnline91.cancel();
 if(live7)leave7();window.ucSound936?.resetWelcome();
 if(window.onlineMode91)window.closeOnline91();
 P6.hidden=old6.hidden=dock81.hidden=$('join81').hidden=$('clan81').hidden=true;
 page81=-1;window.startGPS979=false;launcher92.hidden=false;launcher92.scrollTop=0;
 settingsGPS92();
}
function onlinePanel92(i){
 if(i===5){window.openShop116();return}
 if(i===2){openProgress98('core');return}
 if(i===3){openClan916();return}
 if(i===4){++progressEpoch98;openProfile923();return}
 const p=window.ucOnline91.profile();
 if(!p){main92();show92('online90');return}
 ++progressEpoch98;const box=$('detail92'), title=document.createElement('h2'), desc=document.createElement('p');
 title.textContent=names81[i]+' · Online';
 const towers=Object.values(state8.cells).filter(c=>c.owner===p.faction);
 desc.textContent=i===2?p.titanium+' Ti · '+p.xp+' XP · Livello '+p.level+'. I potenziamenti della base sono disponibili nella partita offline.':
 teams[p.faction]+' · '+towers.length+' torri alleate nella zona sincronizzata. I clan condivisi non sono ancora disponibili online.';
 const art=document.createElement('div');art.className='scene96 '+(i===2?'core96':'clan96');box.replaceChildren(title,art,desc);show92('detail92');
}
function restoreGPSCard1015(){
 syncing148=false;
 $('gpsStartupSkip9461').onclick=()=>cancelGPSStartup9461();
 $('gpsStartupSkip9461').textContent='Esplora la mappa senza GPS';
}
function enterOnline92(){
 if((!syncing148&&(!panel92.open||$('online90').hidden))||!window.ucOnline91.profile())return;
 restoreGPSCard1015();if(panel92.open)panel92.close();
 if(window.onlineMode91)return;
 showGPSStartup9461();
 settingsGPS92();launcher92.hidden=true;window.startGPS979=true;window.openOnline91();
}
let startupEpoch979=0,syncing148=false;
$('startupCancel979').onclick=()=>{++startupEpoch979;window.ucOnline91.cancel();panel92.classList.remove('loading93');$('startupSync979').hidden=true;restoreGPSCard1015();hideGPSStartup9461();if(panel92.open)panel92.close();$('world').hidden=true;launcher92.hidden=false};
$('net92').onclick=async()=>{
 if(!window.ucOnline91.saved()){show92('online90');window.ucOnline91.resume();return}
 const epoch=++startupEpoch979;
 try{const cached=localStorage.getItem('uc.onlineFaction979');if(cached!==null&&/^[0-3]$/.test(cached))theme95(Number(cached))}catch{}
 syncing148=true;launcher92.hidden=true;$('world').hidden=false;showGPSStartup9461();$('gpsStartupStatus9461').textContent='Sincronizzazione del profilo online…';$('gpsStartupSkip9461').textContent='Torna alla scelta modalità';$('gpsStartupSkip9461').onclick=()=> $('startupCancel979').click();
 try{await window.ucOnline91.resume()}
 finally{if(epoch===startupEpoch979){panel92.classList.remove('loading93');$('startupSync979').hidden=true;if(!window.onlineMode91){restoreGPSCard1015();hideGPSStartup9461();$('world').hidden=true;launcher92.hidden=false;show92('online90');}}}
};
$('account92').onclick=()=>show92('online90',settings93);
$('solo92').onclick=()=>{window.startGPS979=false;const box=$('detail92'),tr=(it,en)=>document.documentElement.lang==='en'?en:it;box.replaceChildren();const make=(tag,label)=>{const e=document.createElement(tag);e.textContent=label;return e};const title=make('h2',tr('Addestramento','Training')),note=make('p',tr('Prova gratuita · Nessun GPS, titanio, XP o territorio.','Free practice · No GPS, titanium, XP or territory.'));const mode=make('select','');mode.id='training148';mode.translate=false;
 for(const [key,it,en] of [['free','Poligono libero','Free range'],['rookie','Recluta · 3 droni','Recruit · 3 drones'],['veteran','Veterano · 5 droni','Veteran · 5 drones'],['elite','Élite · 8 droni','Elite · 8 drones'],['survival','Sopravvivenza · Ondate infinite','Survival · Endless waves']])mode.add(new Option(tr(it,en),key));
 const instructions=make('small',tr('Tocca un drone per sparare o trascina il mirino e premi Fuoco. Abbattilo prima che scada il tempo. In Élite e Sopravvivenza i droni rispondono al fuoco.','Tap a drone to shoot or drag the sight and press Fire. Destroy it before time runs out. In Elite and Survival drones fire back.'));
 const weapon=make('select',''),level=make('select',''),defense=make('select','');for(const [id,name] of [['pulse','Pulse'],['plasma','Plasma'],['railgun','Railgun'],['ion','Ion Cannon'],['arc','Arc Disruptor'],['quantum','Quantum Rifle'],['photon','Photon Repeater'],['gravity','Gravity Cannon'],['fusion','Fusion Launcher'],['nova','Nova Cannon'],['singularity','Singularity X']])weapon.add(new Option(name,id));for(let i=1;i<=5;i++)level.add(new Option(['','I','II','III','IV','V'][i],i));for(const [id,name] of [['',tr('Nessuna difesa','No defense')],['energy_barrier','Energy Barrier'],['defense_turret','Defense Turret'],['emp_jammer','EMP Jammer'],['regeneration_core','Regeneration Core'],['guardian_drone','Guardian Drone'],['aegis_fortress','Aegis Fortress']])defense.add(new Option(name,id));const stat=make('p','');const refresh=()=>{const v=ucTactical116.stats(weapon.value,Number(level.value));stat.textContent=tr('Mira','Aim')+' +'+v.aim+'% · '+tr('Impulsi extra','Extra shots')+' '+v.ammo+' · '+tr('Rallentamento','Slow')+' '+v.slow+'% · '+tr('Impulsi doppi','Double shots')+' '+v.double};weapon.onchange=level.onchange=refresh;refresh();const launch=make('button',tr('Avvia simulazione AR','Start AR simulation'));launch.type='button';launch.onclick=()=>{window.rangeWeapon116=weapon.value;window.rangeDefense117=defense.value;window.rangeLevel118=Number(level.value);window.openCameraDemo1011(mode.value)};const guide=make('button',tr('Guida al gioco','Game guide'));guide.onclick=()=>$('help925').click();const modeLabel=make('label',tr('Modalità','Mode'));modeLabel.htmlFor=mode.id;
 const defenseLabel=make('label',tr('Difesa','Defense'));
 mode.onchange=()=>{stat.hidden=mode.value!=='free';instructions.hidden=mode.value==='free';defenseLabel.hidden=defense.hidden=!instructions.hidden};mode.onchange();
 box.append(title,note,modeLabel,mode,instructions,make('label',tr('Arma','Weapon')),weapon,make('label',tr('Livello','Level')),level,stat,defenseLabel,defense,launch,guide);show92('detail92')};
$('options92').onclick=settings93;
$('check92').onclick=()=>{$('options92').click();$('update85').click()};
$('back92').onclick=$('resume99').onclick=()=>panel92.close();
$('radarBack138').onclick=()=>{if(!parent185||fight7||onlineBusy91)return;const back=parent185;setBack185(null);back()};
$('home92').onclick=main92;
function rememberMode93(mode){
 try{if(mode)localStorage.setItem('uc.mode93',mode);else localStorage.removeItem('uc.mode93')}catch{}
}
function resetRadar93(online){
 const filter=$('filter83');
 filter.value='all';filter.querySelector('[value=resource]').disabled=false;
 $('entries8').replaceChildren();radarList8=[];
}
function unavailable93(feature){
 $('detail92').textContent=feature+' · Disponibile solo nella partita offline. Puoi cambiare modalità dalle Impostazioni.';
 show92('detail92');
}
function settings93(){
 $('sound924').checked=effects924();window.ucSound936?.settings();window.ucPerf946?.syncUI();window.ucPerf946?.connection();
 window.ucOnline91.cancel();settingsGPS92();$('combatMode914').value=combatMode914();
 const inGame=page81>=0;
 $('online93').disabled=inGame&&window.onlineMode91;
 $('offline93').disabled=!!fight7;
 $('account92').hidden=inGame&&!window.onlineMode91;
 $('mode93').textContent=inGame?'Modalità attuale · '+(window.onlineMode91?'Online':'Offline'):'Modalità di gioco';
 show92('settings92');
}
function switch93(net){
 if(fight7)return leaveBattle177(()=>switch93(net))
 if(onlineBusy91){$('appStatus85').textContent='Attendi la conferma della conquista.';return}
 main92();$(net?'net92':'solo92').click();
}
$('combatMode914').onchange=()=>{try{localStorage.setItem('uc.combat914',$('combatMode914').value)}catch{}};
$('prefs93').onclick=$('gear93').onclick=settings93;
$('online93').onclick=()=>switch93(true);
$('offline93').onclick=()=>{$('solo92').click()};
panel92.addEventListener('close',()=>{
 if(panel92.open)return;
 ++startupEpoch979;panel92.classList.remove('loading93');$('startupSync979').hidden=true;
 
 $('onlinePassword90').value='';window.ucOnline91.cancel();
 if(page81===-1&&$('join81').hidden)launcher92.hidden=false;
 else if((window.onlineMode91||page81===5)&&live7&&(page81>1||(page81===1&&$('radar8').hidden)))active81(0);
 else if(!window.onlineMode91&&page81===5)go81(0);
});
async function launch93(){
 settingsGPS92();launcher92.hidden=false;old6.hidden=true;P6.hidden=true;
 // The last mode is recorded for compatibility, but never launched automatically.
 if(window.authReturn93){show92('online90');return}
 if(!existingPlayer926()){
  if(!storySeen926())window.addEventListener('load',()=>{if(!panel92.open&&!launcher92.hidden&&!$('story926').open&&!storySeen926())openStory926(true)},{once:true});
  const observer=new MutationObserver(()=>{
   if(!live7||dock81.hidden||!launcher92.hidden||!$('gpsStartup9461').hidden||panel92.open||fight7||page81!==0)return;
   observer.disconnect();maybeTutorial925()
  });
  for(const node of [dock81,launcher92,$('gpsStartup9461'),panel92,$('world')])observer.observe(node,{attributes:true,attributeFilter:['hidden','open']})
 }
}
let progressBusy98=false,progressView98='',progressEpoch98=0;
function openProgress98(view){
 if(view==='missions')return openMissions920();
 if(!window.onlineMode91||!window.ucOnline91.profile())return;
 active81(view==='core'?2:1);progressView98=view;const epoch=++progressEpoch98;
 const box=$('detail92');box.replaceChildren();const title=document.createElement('h2');title.textContent=view==='core'?'Nucleo':'Missioni giornaliere · Online';box.append(title);
 const status=document.createElement('p');status.textContent='Sincronizzazione con il server…';box.append(status);show92('detail92');
 window.ucOnline91.progressionLoad().then(p=>{if(epoch===progressEpoch98&&window.onlineMode91&&panel92.open&&!box.hidden)renderProgress98(p)}).catch(e=>{status.textContent='Progressione non disponibile: '+e.message;const retry=document.createElement('button');retry.textContent='Riprova';retry.onclick=()=>openProgress98(view);box.append(retry)});
}
function renderProgress98(p){
 const box=$('detail92'),view=progressView98,epoch=progressEpoch98;
 box.replaceChildren();const title=document.createElement('h2');title.textContent=view==='core'?'Nucleo':'Missioni giornaliere · Online';box.append(title);
 const art=document.createElement('div');art.className='scene96 '+(view==='core'?'core96':'battle96');box.append(art);
 if(view==='core')window.ucCore940?.attach(art,p.levels,window.ucOnline91.profile()?.faction);
 const balance=document.createElement('p');balance.className='balance98';balance.textContent=p.titanium+' Ti · '+p.xp+' XP · LV '+p.level;box.append(balance);if(view==='core')ucTactical116.assist(box);
 const status=document.createElement('p');status.setAttribute('role','status');
 const list=document.createElement('div');list.className='progress98';box.append(list,status);
 const create=(name,detail,level,label,disabled,fn)=>{
  const row=document.createElement('article'),h=document.createElement('strong'),sub=document.createElement('small'),bar=document.createElement('progress'),btn=document.createElement('button');
  h.textContent=name;sub.textContent=detail;bar.max=level[1];bar.value=level[0];btn.textContent=label;btn.disabled=disabled||progressBusy98;row.append(h,sub,bar,btn);list.append(row);
  btn.onclick=async()=>{if(progressBusy98||onlineBusy91)return;progressBusy98=true;for(const b of list.querySelectorAll('button'))b.disabled=true;status.textContent='Operazione in corso…';try{const next=await fn();if(epoch===progressEpoch98&&window.onlineMode91&&panel92.open&&!box.hidden){progressBusy98=false;renderProgress98(next)}if(window.onlineMode91)read7()}catch(e){status.textContent=e.message;btn.disabled=false}finally{progressBusy98=false;if(epoch===progressEpoch98&&panel92.open&&!box.hidden&&status.isConnected){const retry=document.createElement('button');retry.textContent='Sincronizza';retry.onclick=()=>openProgress98(view);box.append(retry)}}};
 };
 if(view==='core'){
  ['Estrattore','Scudo','Radar'].forEach((name,i)=>{const lv=p.levels[i],cost=corePrices934[lv],effect=l=>[coreGain934(l)+' Ti per conquista',coreAmmo934(l)+' impulsi base',coreRadar934(l).toLocaleString('it')+'% di aggancio'][i];create(name+' · LV '+lv+'/20',coreTier934(lv)+' · '+effect(lv)+(lv<20?' · Prossimo: '+effect(lv+1):''),[lv,20],lv===20?'MAX':'Potenzia · '+cost+' Ti',lv===20||p.titanium<cost,()=>window.ucOnline91.upgrade(['extractor','shield','radar'][i]))});
 }else{
  for(const [id,n,reward] of [['capture3',3,100],['capture5',5,200]]){const claimed=p.claims.includes(id);create('Conquista '+n+' settori',Math.min(p.captures,n)+' / '+n+' · '+reward+' Ti',[Math.min(p.captures,n),n],claimed?'Riscattata':'Riscatta '+reward+' Ti',claimed||p.captures<n,()=>window.ucOnline91.claim(id))}
  const note=document.createElement('small');note.textContent='Rinnovo a mezzanotte UTC · '+p.day;box.append(note);
 }
 if(view==='core'){window.ucCore940?.decorate(box,p,list);fieldsPanel145(box.querySelector('.coreOverview141')||box)}
 const other=document.createElement('button');other.textContent=view==='core'?'Missioni giornaliere':'Nucleo';other.onclick=()=>view==='core'?openMissions920(()=>openProgress98('core')):openProgress98('core');box.append(other);
}
let rankView915='agents',rankSort915='xp',rankEpoch915=0,rankScope921='world';
function openRankings915(){
 if(!window.onlineMode91||!window.ucOnline91.profile())return;
 ++progressEpoch98;active81(4);const epoch=++rankEpoch915,box=$('detail92');
 box.replaceChildren();
 const el=(tag,txt,cls)=>{const node=document.createElement(tag);if(txt!==undefined)node.textContent=txt;if(cls)node.className=cls;return node};
 hub916(box,true);
 const scopes=el('div',undefined,'geoScopes921');
 for(const [id,label] of [['world','Mondiale'],['country','Nazionale'],['local','Zona 25 km']]){const b=el('button',label);b.type='button';b.setAttribute('aria-pressed',String(rankScope921===id));b.onclick=()=>{rankScope921=id;openRankings915()};scopes.append(b)}
 box.append(scopes);
 if(rankScope921!=='world')return renderGeo921(box,epoch);
 const tabs=el('div',undefined,'rankTabs915');
 for(const [id,label] of [['agents','Agenti'],['factions','Fazioni']]){const b=el('button',label);b.type='button';b.setAttribute('aria-pressed',String(rankView915===id));b.onclick=()=>{rankView915=id;openRankings915()};tabs.append(b)}
 box.append(tabs);
 if(rankView915==='agents'){const sort=el('div',undefined,'rankTabs915 rankSort915');for(const [id,label] of [['xp','Per XP'],['territories','Per torri']]){const b=el('button',label);b.type='button';b.setAttribute('aria-pressed',String(rankSort915===id));b.onclick=()=>{rankSort915=id;openRankings915()};sort.append(b)}box.append(sort)}
 const status=el('p','Sincronizzazione classifica mondiale…','rankStatus915');status.setAttribute('role','status');
 const content=el('div',undefined,'rankList915');box.append(status,content);
 const reload=el('button','Aggiorna classifiche','rankReload915');reload.type='button';reload.onclick=openRankings915;box.append(reload);
 const valid=()=>epoch===rankEpoch915&&window.onlineMode91&&panel92.open&&!box.hidden&&page81===4&&content.isConnected;
 const fmt=n=>Number(n||0).toLocaleString('it-IT');
 function agent(a){const row=el('article',undefined,'rankRow915 agentRanking162'+(a.is_me?' rankMe915':''));row.style.setProperty('--rankColor',colors[a.faction]||'#b9d1df');const pos=el('strong','#'+fmt(a.position),'rankPos915');const who=el('div',undefined,'rankWho915');const crest=rankBadge953(agentRank953(a.level),a.faction);who.append(el('strong',safe916(a.agent_name)+(a.is_me?' · Tu':'')),el('small',(teams[a.faction]||'—')+' · LV '+fmt(a.level)+' · '+agentRank953(a.level)[1]));const score=el('div',undefined,'rankScore915');score.append(el('strong',fmt(rankSort915==='xp'?a.xp:a.towers)+(rankSort915==='xp'?' XP':' torri')),el('small',fmt(rankSort915==='xp'?a.towers:a.xp)+(rankSort915==='xp'?' torri':' XP')));row.append(pos,crest,who,score);return row}
 show92('detail92',openProfile923);
 window.ucOnline91.rankings(rankSort915).then(r=>{
 if(!valid())return;status.textContent=fmt(r.total_agents)+' agenti · '+fmt(r.total_territories)+' territori conquistati';
 if(rankView915==='agents'){content.append(el('h3','La tua posizione'),agent(r.me),el('h3','Top 50 mondiale'));for(const a of r.agents)content.append(agent(a));if(!r.agents.length)content.append(el('p','Nessun agente in classifica.'))}
 else {content.append(el('h3','Dominio delle fazioni'));r.factions.forEach((f,i)=>{const row=el('article',undefined,'rankFaction915');row.style.setProperty('--rankColor',colors[f.faction]||'#b9d1df');const top=el('div',undefined,'rankFactionHead915');top.append(el('strong',(i+1)+'. '+(teams[f.faction]||'—')),el('strong',fmt(f.share)+'%'));const bar=el('progress');bar.max=100;bar.value=Math.max(0,Math.min(100,Number(f.share)||0));row.append(top,bar,el('small',fmt(f.towers)+' torri · '+fmt(f.agents)+' agenti · '+fmt(f.xp)+' XP'));content.append(row)});content.append(el('small','Percentuali calcolate sui territori conquistati, non sulla superficie mondiale.'))}
 if(r.updated_at){const d=new Date(r.updated_at);if(!isNaN(d.getTime()))content.append(el('small','Aggiornato: '+d.toLocaleString('it-IT')))}
 }).catch(e=>{if(valid())status.textContent='Classifiche non disponibili. Riprova.'});
}

function emblem916(node,global=false){
 node.className='emblem916'+(global?' ranking917':'');
 node.setAttribute('role','img');
 node.setAttribute('aria-label',global?'Terra olografica con collegamenti globali':'Emblema originale Urban Conquest nei colori della fazione');
 node.replaceChildren();if(!global){node.classList.add('clanIdentity943');const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','xMidYMid meet');svg.setAttribute('aria-hidden','true');path.setAttribute('d',"M46 12 16 30V70L46 88V72L30 62V38L46 28ZM54 12 84 30V70L54 88V72L70 62V38L54 28Z");path.setAttribute('fill','currentColor');svg.append(path);node.append(svg);}
}
emblem916(document.querySelector('#clan81 .clan96'));
function hub916(box,ranking){
 const heading=document.createElement('h2');heading.textContent=ranking?'Classifiche':'Clan';
 const art=document.createElement('div');emblem916(art,ranking);
 box.replaceChildren(heading,art);

}
let clanScope184='world',clanSort184='xp';
async function clanRanks184(){
 if(!window.onlineMode91||!window.ucOnline91.profile())return;
 active81(3);
 const epoch=++rankEpoch915,box=$('detail92'),scope=clanScope184,world=scope==='world';
 const en=document.documentElement.lang==='en',tr=(it,eng)=>en?eng:it;
 const el=(tag,label='',cls='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=label;return n};
 const btn=(label,fn,cls='')=>{const b=el('button',label,cls);b.type='button';b.onclick=fn;return b};
 const tabs=(items,value,update,cls)=>{const group=el('div','',cls);for(const [v,label] of items){const b=btn(label,()=>{update(v);clanRanks184()});b.setAttribute('aria-pressed',String(v===value));group.append(b)}box.append(group)};
 box.replaceChildren(el('h2',tr('Classifiche clan','Clan rankings')));
 tabs([['world',tr('Mondiale','Global')],['country',tr('Nazionale','National')],['local',tr('Zona 25 km','Within 25 km')]],scope,v=>clanScope184=v,'geoScopes921');
 if(world)tabs([['xp',tr('Per XP','By XP')],['territories',tr('Per torri','By towers')]],clanSort184,v=>clanSort184=v,'rankTabs915');
 const status=el('p',tr('Sincronizzazione…','Syncing…'),'rankStatus915'),list=el('div','','rankList915');
 box.append(status,list,btn(tr('Aggiorna classifiche','Refresh rankings'),clanRanks184,'rankReload915'));show92('detail92',openClan916);
 const valid=()=>epoch===rankEpoch915&&window.onlineMode91&&panel92.open&&!box.hidden&&page81===3&&list.isConnected;
 const center=!world&&atlas7&&atlas7.getCenter();
 if(!world&&!center){status.textContent=tr('Apri prima la mappa.','Open the map first.');return}
 try{
 const r=world?await window.ucOnline91.clanRankings(clanSort184):await window.ucOnline91.geoRankings(scope,center.lat,center.lng);
 if(!valid())return;
 const fmt=n=>Number(n||0).toLocaleString(en?'en-US':'it-IT');
 const row=(c,pos)=>{
 const card=el('article','','rankFaction915'+(c.is_me?' rankMe915':''));
 const title=el('strong','#'+pos+' · ['+c.tag+'] '+c.name);title.translate=false;
 card.append(title,el('small',world?fmt(c.members)+tr(' membri',' members')+' · '+fmt(c.towers)+tr(' torri',' towers')+' · '+fmt(c.xp)+' XP':fmt(c.agents)+tr(' agenti',' agents')+' · '+fmt(c.towers)+tr(' torri',' towers')));
 list.append(card)};
 status.textContent=world?tr('Classifica mondiale','Global rankings'):(scope==='country'?r.country||tr('Nazionale','National'):tr('Raggio di 25 km dal centro mappa','25 km from map center'))+' · '+tr('Per torri','By towers');
 if(world&&r.me){list.append(el('h3',tr('Il tuo clan','Your clan')));row(r.me,r.me.position)}
 if(!r.clans.length){list.append(el('p',tr('Nessun clan in classifica.','No ranked clans yet.')));return}
 list.append(el('h3','Top 50'));r.clans.forEach((c,i)=>row(c,i+1));
 }catch(e){if(valid())status.textContent=tr('Classifiche non disponibili. Riprova.','Rankings unavailable. Try again.')}
}
function openClan916(){
 if(!window.onlineMode91||!window.ucOnline91.profile())return;
 ++progressEpoch98;active81(3);const epoch=++rankEpoch915,box=$('detail92');
 hub916(box,false);
 const ranks184=document.createElement('button');ranks184.type='button';ranks184.className='clanReturn992';ranks184.textContent=document.documentElement.lang==='en'?'Clan rankings':'Classifiche clan';ranks184.onclick=clanRanks184;box.append(ranks184);
 const add=(parent,tag,text='',cls='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el};
 const body=add(box,'div','','body916'),status=add(box,'p','','rankStatus915');status.setAttribute('role','status');
 const button=(parent,label,fn)=>{const b=add(parent,'button',label);b.type='button';b.onclick=fn;return b};
 show92('detail92');
 const valid=()=>epoch===rankEpoch915&&window.onlineMode91&&panel92.open&&!box.hidden&&page81===3&&body.isConnected;
 function form(create){
  body.replaceChildren();status.textContent='';
  const tabs=add(body,'div','','rankTabs915');
  for(const [label,v] of [['Crea clan',true],['Entra con tag',false]])button(tabs,label,()=>form(v)).setAttribute('aria-pressed',String(create===v));
  tabs.classList.add('clanActions992');
  const f=add(body,'form','','clanForm972');
  function input(label,example,max){
   const el=add(add(f,'label',label),'input');el.maxLength=max;el.placeholder=example;el.required=true;el.autocomplete='off';return el
  }
  const name=create?input('Nome del clan','Nebula',24):null,tag=input(create?'Tag · 2–5 lettere o numeri':'Tag o codice invito','NBL',create?5:32);
  tag.autocapitalize='characters';tag.style.textTransform='uppercase';
  add(f,'small',create?'Sarai il leader. Chi conosce il tag potrà entrare.':'Inserisci il tag condiviso dal leader.');
  add(f,'button',create?'Fonda il clan':'Entra nel clan','primary916').type='submit';
  f.onsubmit=e=>{e.preventDefault();const n=name?.value.trim()||'',t=tag.value.trim().toUpperCase();
   if(create&&!/^[\p{L}\p{N} _-]{3,24}$/u.test(n))return status.textContent='Usa da 3 a 24 caratteri, senza dati personali.';
   if(!create&&/^[A-F0-9]{32}$/.test(t))return run('accept','',t);
   if(!/^[A-Z0-9]{2,5}$/.test(t))return status.textContent='Inserisci un tag valido o un codice invito.';
   run(create?'create':'join',n,t)};
 }
 function render(c){
  body.replaceChildren();status.textContent='';
  if(!c.tag)return form(true);
  add(body,'h2','['+c.tag+'] '+c.name).setAttribute('translate','no');
  const role=r=>({leader:'Leader',deputy:'Vice leader',member:'Membro'}[r]||'Membro');
  add(body,'p',role(c.role)+' · '+c.members.length+' agenti');
  const stats=add(body,'div','','clanStats918');
  for(const [label,value] of [['XP condivisi',c.xp],['Torri controllate',c.towers],['Membri',c.members.length]]){const item=add(stats,'div');add(item,'strong',Number(value||0).toLocaleString('it-IT'));add(item,'small',label)}
  const en135=document.documentElement.lang==='en',tr135=(it,eng)=>en135?eng:it;
  const intelligence=add(body,'section','','networkRow954 clanIntel135');intelligence.translate=false;
  add(intelligence,'h3','Clan Intelligence');
  const seasonBox=add(intelligence,'div','','clanSeason135'),missionBox=add(intelligence,'div','','clanMission135');
  add(seasonBox,'small',tr135('Sincronizzazione…','Synchronizing…'));
  const current135=()=>valid()&&intelligence.isConnected;
  if(window.ucOnline91.clanSeason135)window.ucOnline91.clanSeason135().then(r=>{
   if(!current135()||r.tag!==c.tag)return;
   seasonBox.replaceChildren();add(seasonBox,'small',tr135('Stagione ','Season ')+r.season);
   const grid=add(seasonBox,'div','','clanStats918');
   for(const [label,value] of [[tr135('Punti clan','Clan points'),r.total],[tr135('Contributo personale','Personal contribution'),r.me]]){const cell=add(grid,'div');add(cell,'strong',Number(value).toLocaleString(en135?'en-GB':'it-IT')+' PT');add(cell,'small',label)}
   add(seasonBox,'h3',tr135('Contributi dei membri','Member contributions'));
   for(const [i,row] of r.members.entries()){const item=add(seasonBox,'div','','defenseHead955');add(item,'strong','#'+(i+1)+' '+safe916(row.name)+(row.me?tr135(' · Tu',' · You'):''));add(item,'small',row.points+' PT')}
   add(seasonBox,'small',tr135('I punti restano al clan rappresentato al momento dell’azione.','Points stay with the clan represented at the time of the action.'));
  }).catch(()=>{if(current135())seasonBox.textContent=tr135('Statistiche stagionali non disponibili.','Season statistics unavailable.')});
  add(missionBox,'h3',tr135('Operazione cooperativa','Cooperative operation'));
  const missionStatus=add(missionBox,'p',tr135('Territory Domination · 20 settori','Territory Domination · 20 sectors'));
  if(window.ucOnline91.missions)window.ucOnline91.missions().then(r=>{
   if(!current135()||r.clan!==c.tag)return;const task=r.missions.find(t=>t.id==='clan20');if(!task)return;
   missionStatus.textContent=tr135('Territory Domination · ','Territory Domination · ')+Math.min(task.progress,task.goal)+' / '+task.goal;
   const bar=add(missionBox,'progress');bar.max=task.goal;bar.value=Math.min(task.progress,task.goal);bar.setAttribute('aria-label',tr135('Progresso clan','Clan progress'));
   add(missionBox,'small',tr135('Ricompensa: ','Reward: ')+task.ti+' Ti · '+task.xp+' XP'+(task.claimed?tr135(' · Riscossa',' · Claimed'):''));
  }).catch(()=>{});
  button(intelligence,tr135('Apri missioni clan','Open clan missions'),()=>{missionsView920='clan';openMissions920(openClan916)}).translate=false;
  for(const m of c.members){
   const row=add(body,'div','','member916');
   const who=add(row,'strong',safe916(m.name)+(m.me?' · Tu':''));who.style.color=colors[m.faction]||'white';
   add(row,'small',role(m.role)+' · LV '+m.level+' · '+agentRank953(m.level)[1]+' · '+m.xp+' XP · '+m.towers+' torri');
   if(c.leader&&!m.me&&m.id){
    const actions=add(row,'div','','clanActions918');
    button(actions,m.role==='deputy'?'Rimuovi ruolo':'Promuovi vice',()=>run(m.role==='deputy'?'demote':'promote','','',m.id));
    button(actions,'Espelli',async()=>{if(await ask177(safe916(m.name),tr177('Questo agente verrà espulso dal clan.','This agent will be removed from your clan.'),tr177('Espelli','Remove'),current135))run('kick','','',m.id)});
    button(actions,'Trasferisci guida',async()=>{if(await ask177(safe916(m.name),tr177('Questo agente diventerà il leader del clan. Perderai la guida.','This agent will become clan leader. You will lose leadership.'),tr177('Trasferisci guida','Transfer leadership'),current135))run('transfer','','',m.id)});
   }
  }
  add(body,'p','Il tag '+c.tag+' resta valido per entrare nel clan.');
  if(c.role==='leader'||c.role==='deputy')button(body,'Genera invito monouso · 24 ore',()=>run('invite'));
  if(c.invite){const invite=add(body,'div','','invite918');add(invite,'small','Codice utilizzabile una sola volta entro 24 ore');const input=add(invite,'input');input.value=c.invite;input.readOnly=true;button(invite,'Copia codice',async()=>{try{await navigator.clipboard.writeText(c.invite);status.textContent='Codice copiato'}catch{input.select();status.textContent='Seleziona e copia il codice'}})}
  button(body,'Aggiorna membri',()=>run());
  if(!c.leader)button(body,'Lascia clan',async()=>{if(await ask177(c.tag,tr177('Vuoi lasciare il clan?','Leave this clan?'),tr177('Lascia clan','Leave clan'),current135))run('leave')});
 }
 async function run(action='read',name='',tag='',target=null){
  status.textContent='Sincronizzazione…';body.querySelectorAll('button,input').forEach(el=>el.disabled=true);
  try{const c=await window.ucOnline91.clan(action,name,tag,target);if(valid())render(c)}
  catch(e){if(!valid())return;
   const messages={invite_invalid:'Invito scaduto o già utilizzato.',invite_limit:'Troppi inviti attivi.',permission_denied:'Non hai i permessi necessari.',invalid_target:'Membro non disponibile.',tag_taken:'Tag già in uso.',unknown_tag:'Nessun clan con questo tag.',invalid_name:'Nome non valido.',already_member:'Fai già parte di un clan. Aggiorna i dati.'};
   status.textContent=e.status===404?'Servizio clan in attesa di attivazione. Le classifiche restano disponibili.':messages[e.message]||'Sincronizzazione non riuscita. Riprova.';
   body.querySelectorAll('button,input').forEach(el=>el.disabled=false);
   if(!body.querySelector('.retry916'))button(body,'Aggiorna dati',openClan916).className='retry916';
  }
 }
 run();
}
function safe916(value){return /^[\p{L}\p{N} ._-]{1,18}$/u.test(value)?value:'Agente'}

let intelEpoch919=0,intelBusy919=false;
function badge919(n){const b=$('intelCount919');b.hidden=!(n>0);b.textContent=n>99?'99+':String(n||0)}
async function pollIntel919(){
 const btn=$('intel919');btn.hidden=!window.onlineMode91;
 if(btn.hidden){badge919(0);return}
 if(document.hidden||intelBusy919||!window.ucOnline91.profile())return;
 const uid=window.ucOnline91.profile().id;intelBusy919=true;
 try{const r=await window.ucOnline91.intelligence();if(window.onlineMode91&&window.ucOnline91.profile()?.id===uid)badge919(r.unread)}catch{}finally{intelBusy919=false}
}
const npcEnd187=Date.parse('2027-02-01T00:00:00+01:00');
function syncNpc187(){
 const remaining=npcEnd187-Date.now();
 if(remaining>0){setTimeout(syncNpc187,Math.min(remaining,2147483647));return}
 document.getElementById('npcAccess187')?.remove();
 if(panel92.open&&!$('detail92').hidden&&$('detail92').querySelector('.npcInfo964'))openIntel919();
}
syncNpc187();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()>=npcEnd187)syncNpc187()});
function openNpc964(){if(Date.now()>=npcEnd187)return openIntel919();if(!window.onlineMode91||!window.ucOnline91.profile()){flash8('NPC Intelligence disponibile nella modalità online');return}openIntel919(true)}
let intelMarker179, intelTimer179;
function intelKey179(ev){
 const match=String(ev.detail||'').match(/(?:^|[^\d:-])(-?\d{1,7}:-?\d{1,7})(?![\d:])/);
 return [ev.sector_key,ev.sector,ev.cell_key,match?.[1]].find(k=>typeof k==='string'&&/^-?\d{1,7}:-?\d{1,7}$/.test(k));
}
function intelFocus179(k,button){
 const en=document.documentElement.lang==='en';
 if(!ready7||!live7||fight7||!atlas7){button.textContent=en?'Map unavailable · Retry':'Mappa non disponibile · Riprova';return}
 const xy=state8.cells[k]?.xy||sectorCenter954(k);
 if(!xy.every(Number.isFinite)||Math.abs(xy[0])>180||Math.abs(xy[1])>85.05113){button.textContent=en?'Unknown sector':'Settore non disponibile';return}
 const reachable=fix7&&dist7(fix7.xy,xy)<=range166();
 if(reachable)networkFocus954(k);
 else {
  panel92.close();$('radar8').hidden=true;active81(0);clearTimeout(timer82);track7=false;syncFollow986();
  atlas7.easeTo({center:xy,zoom:Math.max(16.7,atlas7.getZoom())});
  flash8(en?'Map preview only · Outside drone range or GPS unavailable':'Solo anteprima · Drone fuori portata o GPS non disponibile');
 }
 clearTimeout(intelTimer179);intelMarker179?.remove();
 const tag=document.createElement('div');tag.className='intelPin179';tag.textContent=(en?'Sector ':'Settore ')+k;
 intelMarker179=new maplibregl.Marker({element:tag,anchor:'bottom'}).setLngLat(xy).addTo(atlas7);
 intelTimer179=setTimeout(()=>intelMarker179?.remove(),15000);
}
function openIntel919(npcOnly=false){
 if(!window.onlineMode91||!window.ucOnline91.profile()||onlineBusy91||fight7)return;
 ++progressEpoch98;++rankEpoch915;const epoch=++intelEpoch919,box=$('detail92');box.replaceChildren();active81(0);
 const el=(tag,txt='',cls='')=>{const e=document.createElement(tag);e.textContent=txt;e.className=cls;return e};
 box.append(el('h2',npcOnly?'NPC Intelligence':'Intelligence Center'));if(npcOnly)box.append(el('p','Fazioni NPC attive ogni 30 minuti. Protezione conquista: 24 ore. Preavviso assedio: 6 ore. Rinforza la torre per respingere un assedio. Avvisi disponibili qui anche dopo la riconnessione.','npcInfo964'));
 const status=el('p','Sincronizzazione…','rankStatus915'),list=el('div','','intelList919'),controls=el('div','','rankTabs915');
 const refresh=el('button','Aggiorna'),seen=el('button','Segna come lette');controls.append(refresh,seen);if(npcOnly){seen.hidden=true;const all=el('button','Tutti gli eventi');all.onclick=()=>{openIntel919();setBack185(openNpc964)};controls.append(all)}box.append(controls,status,list);
 const valid=()=>epoch===intelEpoch919&&window.onlineMode91&&panel92.open&&!box.hidden&&list.isConnected;
 let busy=false,last=null;
 async function load(mark=false){if(busy)return;busy=true;refresh.disabled=seen.disabled=true;
 try{const r=await window.ucOnline91.intelligence(mark?last:null);if(!valid())return;badge919(r.unread);status.textContent=r.unread+' non lette · Ultimi 50 eventi';list.replaceChildren();last=r.events[0]?.id??null;
 for(const ev of r.events.filter(e=>!npcOnly||/NPC/i.test(e.detail))){const row=el('article','','intelRow919'+(ev.seen?'':' intelNew919'));const kind=({capture:'CONQUISTA',lost:'TERRITORIO PERSO',victory:'VITTORIA',attack:'ATTACCO NEMICO',battle:'BATTAGLIA',defeat:'SCONFITTA',defended:'DIFESA',upgrade:'RINFORZO',clan_join:'CLAN',clan_leave:'CLAN',clan_role:'RUOLI',clan_leader:'LEADER'})[ev.kind]||'EVENTO';row.dataset.kind=ev.kind;row.append(el('small',/Assedio NPC/i.test(ev.detail)?'ASSEDIO NPC':kind),el('strong',ev.detail),el('small',new Date(ev.created_at).toLocaleString('it-IT')));
 const key179=intelKey179(ev);
 if(key179&&(ev.kind==='lost'||/Assedio NPC/i.test(ev.detail))){
  const go=el('button',document.documentElement.lang==='en'?'Show on map':'Mostra sulla mappa');
  go.type='button';go.onclick=()=>intelFocus179(key179,go);row.append(go);
 }
 list.append(row)}
 if(!list.childElementCount)list.append(el('p',npcOnly?'Nessun avviso NPC negli ultimi 50 eventi.':'Nessun evento registrato.'));
 }catch(e){if(valid())status.textContent='Registro non disponibile: '+e.message}finally{busy=false;refresh.disabled=false;seen.disabled=last===null}}
 refresh.onclick=()=>load();seen.onclick=()=>load(true);show92('detail92',npcOnly);load();
}
setInterval(pollIntel919,30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pollIntel919()});

let missionsView920='daily',missionsEpoch920=0;
function openMissions920(origin185){
 if(!window.onlineMode91||!window.ucOnline91.profile()||fight7||onlineBusy91)return;
 ++progressEpoch98;++rankEpoch915;++intelEpoch919;const epoch=++missionsEpoch920,box=$('detail92');box.replaceChildren();active81(1);
 const el=(tag,txt='',cls='')=>{const e=document.createElement(tag);e.textContent=txt;e.className=cls;return e};
 box.append(el('h2','Mission Intelligence'));
 const art=el('div','','scene96 battle96');box.append(art);
 const tabs=el('div','','missionTabs920'),balance=el('p','','balance98'),status=el('p','Sincronizzazione…','rankStatus915'),list=el('div','','progress98');
 status.setAttribute('role','status');
 const btns=[];for(const [id,label] of [['daily','Giornaliere'],['weekly','Settimanali'],['clan','Clan']]){const b=el('button',label);b.type='button';b.setAttribute('aria-pressed',String(missionsView920===id));b.onclick=()=>{missionsView920=id;openMissions920(origin185)};btns.push(b);tabs.append(b)}
 const refresh=el('button','Aggiorna missioni'),core=el('button','Nucleo');refresh.type=core.type='button';core.onclick=()=>openProgress98('core');
 box.append(tabs,balance,status,list,refresh,core);
 const valid=()=>epoch===missionsEpoch920&&window.onlineMode91&&panel92.open&&!box.hidden&&list.isConnected;
 let busy=false;
 async function load(claim=null){
 if(busy)return;busy=true;for(const b of [...btns,refresh,core,...list.querySelectorAll('button')])b.disabled=true;
 status.textContent=claim?'Verifica ricompensa…':'Sincronizzazione…';
 try{const r=await window.ucOnline91.missions(claim);if(!valid())return;balance.textContent=r.titanium+' Ti · '+r.xp+' XP · LV '+r.level;
 list.replaceChildren();status.textContent=missionsView920==='daily'?'Rinnovo giornaliero · mezzanotte UTC':'Rinnovo settimanale · lunedì UTC';
 if(missionsView920==='clan'&&!r.clan)list.append(el('p','Entra in un clan per partecipare alle missioni collaborative.'));
 else for(const task of r.missions.filter(t=>t.group===missionsView920)){
 const row=el('article'),title=el('strong',task.label),bar=el('progress'),sub=el('small',Math.min(task.progress,task.goal)+' / '+task.goal+' · '+task.ti+' Ti'+(task.xp?' · '+task.xp+' XP':'')),b=el('button',task.claimed?'Riscattata':!task.eligible?'Contributo personale richiesto':task.progress<task.goal?'In corso':'Riscatta ricompensa');
 bar.max=task.goal;bar.value=Math.min(task.progress,task.goal);b.type='button';b.disabled=task.claimed||!task.eligible||task.progress<task.goal;b.onclick=()=>load(task.id);
 row.append(title,sub,bar,b);list.append(row)}
 if(claim){status.textContent='Ricompensa riscattata';if(window.onlineMode91)read7()}
 }catch(e){if(valid()){status.textContent='Missioni non disponibili: '+e.message;list.replaceChildren()}}
 finally{busy=false;for(const b of [...btns,refresh,core])b.disabled=false}
 }
 refresh.onclick=()=>load();show92('detail92',typeof origin185==='function'?origin185:true);load();
}

function renderGeo921(box,epoch){
 const scope=rankScope921;
 const el=(tag,txt='',cls='')=>{const e=document.createElement(tag);e.textContent=txt;e.className=cls;return e};
 const center=atlas7&&atlas7.getCenter();
 const note=el('p',scope==='country'?'Nazione del centro della mappa · confini semplificati':'Zona di gioco · raggio di 25 km dal centro della mappa','rankStatus915');box.append(note);
 const tabs=el('div','','rankTabs915');
 for(const [id,label] of [['agents','Agenti'],['factions','Fazioni']]){const b=el('button',label);b.type='button';b.setAttribute('aria-pressed',String(rankView915===id));b.onclick=()=>{rankView915=id;openRankings915()};tabs.append(b)}
 const status=el('p','Sincronizzazione…','rankStatus915'),list=el('div','','rankList915'),reload=el('button','Aggiorna classifiche');
 reload.onclick=openRankings915;box.append(tabs,status,list,reload);show92('detail92',openProfile923);
 const valid=()=>epoch===rankEpoch915&&window.onlineMode91&&panel92.open&&!box.hidden&&page81===4&&list.isConnected;
 if(!center){status.textContent='Apri la mappa prima di consultare le classifiche locali.';return}
 const fmt=n=>Number(n||0).toLocaleString('it-IT');
 function row(name,sub,score,color,me=false){const r=el('article','','rankRow915'+(me?' rankMe915':''));r.style.setProperty('--rankColor',color||'var(--team)');const who=el('div','','rankWho915');who.append(el('strong',name),el('small',sub));r.style.gridTemplateColumns='minmax(0,1fr) auto';r.append(who,el('strong',score,'rankScore915'));return r}
 window.ucOnline91.geoRankings(scope,center.lat,center.lng).then(r=>{
 if(!valid())return;
 note.textContent=scope==='country'?(r.country||'Nazione')+' · confini semplificati':(r.country?r.country+' · ':'')+'Zona di 25 km dal centro mappa';
 status.textContent=fmt(r.total_agents)+' agenti · '+fmt(r.total_territories)+' territori';
 if(rankView915==='agents'){list.append(el('h3','La tua posizione'));if(r.me)list.append(row('#'+r.me.position+' · '+safe916(r.me.agent_name),(teams[r.me.faction]||'—')+' · LV '+r.me.level,fmt(r.me.towers)+' torri',colors[r.me.faction],true));else list.append(el('p','Non controlli ancora territori in questa zona.'));list.append(el('h3','Top 50 · Torri'));for(const a of r.agents)list.append(row('#'+a.position+' · '+safe916(a.agent_name),(teams[a.faction]||'—')+' · LV '+a.level,fmt(a.towers)+' torri',colors[a.faction],a.is_me))}

 else for(const [i,f] of r.factions.entries()){const item=el('article','','rankFaction915');item.style.setProperty('--rankColor',colors[f.faction]);const head=el('div','','rankFactionHead915');head.append(el('strong',(i+1)+'. '+teams[f.faction]),el('strong',fmt(f.share)+'%'));const bar=el('progress');bar.max=100;bar.value=Number(f.share)||0;item.append(head,bar,el('small',fmt(f.towers)+' torri · '+fmt(f.agents)+' agenti'));list.append(item)}
 if(!r.total_territories)list.append(el('p','Nessun territorio conquistato nella zona.'));
 list.append(el('small','Classifiche geografiche per torri attualmente controllate. Dati geografici: Natural Earth.'));
 }).catch(e=>{if(valid())status.textContent=/country_unavailable/.test(e.message)?'Nazione non identificata: sposta la mappa verso terraferma o scegli Zona 25 km.':'Classifiche geografiche non disponibili. Riprova.'});
}

let badgeEpoch923=0;
function seasonalMedals136(host,valid){
 const en=document.documentElement.lang==='en',tr=(it,eng)=>en?eng:it;
 const el=(tag,txt='',cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;e.translate=false;return e};
 host.translate=false;host.replaceChildren(el('h3',tr('Medaglie stagionali','Seasonal medals')));
 const status=el('p',tr('Sincronizzazione…','Synchronizing…'),'rankStatus915');host.append(status);
 const palette={bronze:'#c28b56',silver:'#bac8d8',gold:'#ffd36a',champion:colors[faction]||'#bd87ff'};
 const labels={bronze:tr('Bronzo','Bronze'),silver:tr('Argento','Silver'),gold:tr('Oro','Gold'),champion:'Faction Champion'};
 function medal(r,kind){
  const card=el('article','','medal923 unlocked923 seasonMedal136');card.style.setProperty('--medal',palette[kind]);
  const icon=el('div','','medalIcon923');const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 100 110');svg.setAttribute('aria-hidden','true');
  for(const [d,fill,stroke,width] of [['M50 5 91 28V77L50 103 9 77V28Z','#11151e',palette[kind],2],['M50 14 82 32V71L50 92 18 71V32Z','none',palette[kind],1],['M50 25 72 37V65L50 79 28 65V37Z','#202432',palette[kind],1],[kind==='champion'?'M33 40 42 49 50 34 58 49 67 40 62 65H38Z':'M46 35 35 42V58L46 65V58L41 54V46L46 43ZM54 35 65 42V58L54 65V58L59 54V46L54 43Z',palette[kind],'none',0]]){const p=document.createElementNS(ns,'path');p.setAttribute('d',d);p.setAttribute('fill',fill);p.setAttribute('stroke',stroke);p.setAttribute('stroke-width',width);svg.append(p)}
  icon.append(svg);card.append(icon,el('strong',labels[kind]),el('small',tr('Stagione ','Season ')+r.season+' · '+r.points+' PT'));return card
 }
 if(!window.ucOnline91.seasonRewards136){status.textContent=tr('Medaglie non disponibili.','Medals unavailable.');return}
 window.ucOnline91.seasonRewards136().then(r=>{if(!valid()||!host.isConnected)return;status.textContent=r.rewards.length?tr('Riconoscimenti permanenti · nessun bonus di combattimento','Permanent awards · no combat bonuses'):tr('Nessuna medaglia stagionale ancora ottenuta.','No seasonal medals earned yet.');
 const grid=el('div','','badgeGrid923');for(const row of r.rewards){grid.append(medal(row,row.tier));if(row.champion)grid.append(medal(row,'champion'))}host.append(grid);
 host.append(el('small',tr('A stagione conclusa: Bronzo 100 PT · Argento 500 PT · Oro 1.500 PT. Champion: almeno 100 PT per una fazione prima in classifica (anche a pari merito).','After season close: Bronze 100 PT · Silver 500 PT · Gold 1,500 PT. Champion: at least 100 PT for a first-place faction (ties included).')));
 }).catch(()=>{if(valid()&&host.isConnected)status.textContent=tr('Medaglie stagionali non disponibili.','Seasonal medals unavailable.')});
}
function openProfile923(){
 if(!window.onlineMode91||!window.ucOnline91.profile())return;
 active81(4);++progressEpoch98;++rankEpoch915;++intelEpoch919;++missionsEpoch920;
 const box=$('detail92'),epoch=++badgeEpoch923,p=window.ucOnline91.profile();
 box.replaceChildren();
 const el=(tag,txt='',cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};
 const title=el('h2','Profilo agente');
 const account=el('button','Gestisci account');account.onclick=()=>show92('online90',openProfile923);

 const status=el('p','Sincronizzazione medaglie…','rankStatus915'),body=el('div','','badges923');
 const evolution=el('div','','profileEvolution973');const rankings=el('button','Classifiche','profileRanks182');rankings.type='button';rankings.onclick=openRankings915;box.append(title,evolution,rankings,account,status,body);show92('detail92');renderEvolution953(evolution,p);
 const valid=()=>epoch===badgeEpoch923&&window.onlineMode91&&panel92.open&&!box.hidden&&body.isConnected;
 const seasonal=el('section','','seasonRewards136');box.append(seasonal);seasonalMedals136(seasonal,valid);
 const labels={walk:'Esplorazione',capture:'Conquista',victory:'Combattimento',defense:'Difesa',resource:'Risorse',level:'Esperienza',days:'Fedeltà',founder:'Leadership',clan:'Collaborazione'};
 const symbols={walk:'↟',capture:'⚑',victory:'⚔',defense:'⛨',resource:'◆',level:'★',days:'⌛',founder:'♛',clan:'✦'};
 const rarity={bronze:'Bronzo',silver:'Argento',gold:'Oro',legendary:'Leggendario'};
 let busy=false;
 function medal(b,featured=false){
  const node=el('article','','medal923 '+b.rarity+(b.unlocked_at?' unlocked923':' locked923'));
  const icon=el('div','','medalIcon923');const src=window.ucBadgeArt933?.[b.id];if(src){const img=el('img');img.src=src;img.alt='';img.loading='lazy';img.decoding='async';icon.append(img)}else icon.innerHTML=medalGraphic927(b);
  node.append(icon,el('strong',b.label),el('small',rarity[b.rarity]||b.rarity));
  if(!featured){const bar=el('progress');bar.max=b.goal;bar.value=b.unlocked_at?b.goal:Math.min(b.progress,b.goal);node.append(bar,el('small',(b.unlocked_at?'Sbloccato · ':'')+Math.min(b.unlocked_at?b.goal:b.progress,b.goal)+' / '+b.goal+(b.category==='walk'?' km':b.category==='resource'?' Ti':'')))}
  return node
 }
 async function load(showcase=null){
  if(busy)return;busy=true;status.textContent='Sincronizzazione…';body.querySelectorAll('button,input').forEach(e=>e.disabled=true);
  try{
   const r=await window.ucOnline91.badges(showcase);if(!valid())return;
   const unlocked=r.badges.filter(b=>b.unlocked_at),selected=new Set(r.showcase||[]);
   status.textContent=unlocked.length+' / '+r.badges.length+' medaglie · '+(r.meters/1000).toLocaleString('it-IT',{maximumFractionDigits:2})+' km';
   body.replaceChildren();
   if(r.new?.length){const notice=el('div','Nuove medaglie sbloccate: '+r.new.length,'badgeNew923');body.append(notice)}
   const banner=el('div','','badgeBanner927');if(window.ucBadgeArt933?.banner){const img=el('img');img.src=window.ucBadgeArt933.banner;img.alt='';banner.append(img)}else banner.innerHTML=medalGraphic927({id:'banner',category:'level',rarity:'legendary',goal:100});body.append(banner,el('h3','Medaglie in evidenza'));
   const display=el('div','','badgeGrid923');
   for(const id of selected){const b=unlocked.find(x=>x.id===id);if(b)display.append(medal(b,true))}
   if(!selected.size)display.append(el('p','Scegli fino a tre medaglie sbloccate.','badgeEmpty933'));
   body.append(display);
   const save=el('button','Salva medaglie in evidenza','badgeSave933');save.onclick=()=>load([...selected]);body.append(save);
   for(const [category,label] of Object.entries(labels)){
    body.append(el('h3',label));const grid=el('div','','badgeGrid923');
    for(const b of r.badges.filter(x=>x.category===category)){
     const node=medal(b);if(b.unlocked_at){const choose=el('button',selected.has(b.id)?'✓ In evidenza':'Mostra');choose.onclick=()=>{if(selected.has(b.id)){selected.delete(b.id);choose.textContent='Mostra'}else if(selected.size<3){selected.add(b.id);choose.textContent='✓ In evidenza'}else status.textContent='Puoi scegliere al massimo tre medaglie.'};node.append(choose)}grid.append(node)
    }body.append(grid)
   }
  }catch(e){if(valid()){status.textContent='Medaglie non disponibili: '+e.message;body.querySelectorAll('button,input').forEach(e=>e.disabled=false)}}
  finally{busy=false}
 }
 load()
}

$('sound924').onchange=()=>{try{localStorage.setItem('uc.effects924',$('sound924').checked?'yes':'no')}catch{}if($('sound924').checked)primeAudio924()};

const extraRules147=[
 ['Conquista e risorse','In modalità online, raggiungi un settore neutrale con GPS preciso e seleziona Conquista settore. Le torri alleate permettono di raccogliere 25 Ti più il bonus di rete una volta al giorno per settore, le tue torri possono essere rinforzate.'],
 ['Agent Evolution','25 gradi fino al livello 200; il prestigio successivo è cosmetico. I livelli online e offline usano progressioni separate.'],
 ['Centro operativo','In Battaglia trovi anche Event Intelligence: dal 1 gennaio 2027 gli eventi ruotano ogni giorno alle 00:00 UTC. Completa gli obiettivi e riscuoti il titanio prima della scadenza.'],
 ['Supply Drop','Offline: casse da 50 Ti, massimo tre al giorno, rotazione ogni sei ore. Online: 25 Ti di base più il bonus di produzione della rete.'],
 ['Faction War','Il dominio territoriale resta separato dalla guerra stagionale di 30 giorni. Dal 1 gennaio 2027: conquista neutrale +10 PT, nemica +30 PT, potenziamento +5 PT. I progressi e i territori non si azzerano.'],
 ['Gioca in sicurezza','Gioca da fermo in luoghi pubblici accessibili. Non giocare guidando, attraversando strade o entrando in proprietà private. Non falsificare il GPS, automatizzare i colpi o condividere credenziali. La fotocamera non registra né invia immagini.']
];
const tr147=(it,en)=>document.documentElement.lang==='en'?en:it;
const steps147=[
 [0,'Mappa e GPS','Map and GPS','Attiva la posizione precisa. Il cerchio indica il raggio operativo. Tocca il mirino per tornare alla tua posizione. Gioca solo da fermo.','Enable precise location. The circle shows your operating radius. Tap the crosshair to return to your position. Play only while stationary.'],
 [0,'Prima conquista','First capture','Seleziona un settore neutrale. Online entra nel settore e attendi la conferma GPS. Controlla la distanza prima di toccare Conquista.','Select a neutral sector. Online, enter the sector and wait for GPS confirmation. Check the distance before tapping Capture.'],
 [0,'Torri e rinforzi','Towers and upgrades','La conquista crea una torre. Apri la scheda di una tua torre per verificare costo e rinforzi disponibili fino al livello 10.','Capturing creates a tower. Select one of your towers to check costs and available upgrades up to level 10.'],
 [1,'Reti e triangolazioni','Networks and triangles','Apri Rete territoriale. Le torri alleate adiacenti si collegano. Online, tre torri collegate a coppie formano un campo produttivo.','Open Territory Network. Adjacent allied towers link automatically. Online, three mutually linked towers form a productive field.'],
 [2,'Raccogli titanio','Collect titanium','Online, apri Campi energetici nel Nucleo. Raccogli prima di raggiungere 12 ore di produzione. La raccolta giornaliera dei settori è separata.','Online, open Energy fields in Core. Collect before you reach 12 production hours. Daily sector collection is separate.'],
 [5,'Armi e Shop','Weapons and Shop','Prova Pulse gratuitamente. Confronta le statistiche, conferma il prezzo e scegli Equipaggia. Ogni arma ha cinque livelli indipendenti.','Try Pulse for free. Compare stats, confirm the price and select Equip. Each weapon has five independent levels.'],
 [5,'Dispositivi e difese','Devices and defenses','Controlla le unità in Inventario. Installa le difese dalla scheda della torre. Ogni livello aggiunge uno slot fino a cinque.','Check your units in Inventory. Install defenses from the tower panel. Each level adds a slot up to five.'],
 [5,'Combattimento e Poligono AR','Combat and AR Range','Apri il Poligono AR in orizzontale. Prova il fuoco senza consumare risorse. In battaglia segui il bersaglio mobile e spara nella fascia di aggancio.','Open the AR Range in landscape. Practice without spending resources. In battle, track the moving target and fire inside the lock zone.'],
 [2,'Nucleo e Tactical Assistant','Core and Tactical Assistant','Confronta Estrattore, Scudo e Radar. Se possiedi il Tactical Assistant, consulta i suggerimenti nel Nucleo. Dal livello IV individua anche possibili triangolazioni.','Compare Extractor, Shield and Radar. If you own the Tactical Assistant, check Core for tips. From level IV it can also spot possible triangles.'],
 [3,'Clan e classifiche','Clans and rankings','Online, crea un clan o entra con tag o invito. Passa a Classifiche per confrontare i risultati.','Online, create a clan or join with a tag or invitation. Switch to Rankings to compare results.'],
 [1,'Missioni, eventi e stagioni','Missions, events and seasons','Controlla obiettivi e scadenze in Battaglia. Riscatta le missioni completate e consulta i punti della tua fazione nella guerra stagionale.','Check goals and deadlines in Battle. Claim completed missions and view your faction points in the seasonal war.'],
 [4,'Profilo e medaglie','Profile and medals','Apri il profilo per vedere XP, grado, medaglie e requisiti del prossimo livello. I progressi online restano separati da quelli locali.','Open your profile to view XP, rank, medals and next level requirements. Online and local progress stay separate.']
];
function rules147(){
 const rows=steps147.map(([,a,b,c,d])=>[tr147(a,b),tr147(c,d)]);
 rows.push(
 [tr147('Fazioni e obiettivi','Factions and goals'),tr147('Nexus, Inferno, Venom ed Eclipse competono per il territorio. Scegli la tua fazione prima della conquista. Difendi le torri alleate e interrompi le reti nemiche.','Nexus, Inferno, Venom and Eclipse compete for territory. Choose a faction before capturing. Defend allied towers and break enemy networks.')],
 [tr147('Bonus di rete','Network bonuses'),tr147('Torri collegate · difesa / produzione. I bonus della rete non si sommano tra loro.','Connected towers · defense / production. Network bonuses do not stack.')+' '+[2,3,5,10,20].map(n=>{const r=rates970(n);return n+'+ → '+r.defense+'% / '+r.production+'%'}).join(' · ')],
 [tr147('Produzione dei campi','Field production'),tr147('Livello medio arrotondato per difetto. Ogni torre assegna al proprietario un terzo della produzione. Contano le cinque quote migliori, anche a gioco chiuso. Se perdi una torre, conservi il maturato.','Average level rounded down. Each tower gives its owner one third of production. Your five best shares count even while away. Losing a tower preserves accrued income.')+' LV 1–2 / 3–4 / 5–6 / 7–8 / 9–10 → 2 / 4 / 6 / 8 / 10 Ti/h.'],
 ['Landmark',tr147('Cerca città e luoghi speciali nel Radar. Seleziona un landmark per verificarne rarità e bonus disponibili.','Search for cities and special places in Radar. Select a landmark to check rarity and available bonuses.')],
 [tr147('Addestramento droni','Drone training'),tr147('Dal menu principale scegli Addestramento. Trascina il mirino e premi Fuoco oppure tocca il bersaglio. I record restano sul dispositivo. Nessun premio o costo.','Select Training from the main menu. Drag the sight and press Fire or tap the target. Records stay on this device. No rewards or costs.')],
 ['Tactical Shop',ucTactical116.guide()]);
 return rows.concat(extraRules147)
}
function openTutorial925(first=false,full=false,origin185=null){
 if(fight7||onlineBusy91)return;
 const box=$('detail92'),key='uc.guide147';
 ++progressEpoch98;++rankEpoch915;++intelEpoch919;++missionsEpoch920;++badgeEpoch923;
 let step=0;
 try{const saved=Number(localStorage.getItem(key));if(!first&&Number.isInteger(saved)&&steps147[saved])step=saved}catch{}
 const el=(tag,txt='',cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};
 const button=(label,fn)=>{const b=el('button',label);b.onclick=fn;return b};
 function finish(done){try{localStorage.setItem('uc.tutorial925','yes');if(done)localStorage.removeItem(key)}catch{}panel92.close()}
 function rules(){
  box.replaceChildren(el('h2',tr147('Regolamento','Rulebook')));
  const search=el('input'),list=el('div','','tutorialRules930'),empty=el('p',tr147('Nessun risultato','No results'));
  search.type='search';search.placeholder=tr147('Cerca nel regolamento','Search rules');search.setAttribute('aria-label',search.placeholder);
  const items=rules147().map(([title,detail])=>{const item=el('details','','tutorialCard925');item.append(el('summary',title),el('p',detail));list.append(item);return item});
  search.oninput=()=>{const q=search.value.trim().toLowerCase();for(const item of items){item.hidden=!item.textContent.toLowerCase().includes(q);item.open=!!q&&!item.hidden}empty.hidden=items.some(x=>!x.hidden)};
  empty.hidden=true;box.append(search,empty,list);setBack185(draw);panel92.scrollTop=0
 }
 function draw(){
  try{localStorage.setItem(key,String(step))}catch{}
  const [target,it,en,body,english]=steps147[step],card=el('section','','tutorialCard925 guide147'),progress=el('progress');
  const label=tr147(it,en);
  box.replaceChildren(el('h2',tr147('Guida agente','Agent guide')+' · '+(step+1)+'/12'));
  progress.max=steps147.length;progress.value=step+1;progress.setAttribute('aria-label',label);
  card.dataset.target=target;card.translate=false;card.setAttribute('aria-live','polite');
  const icon=dock81.children[target].querySelector('svg').cloneNode(true);
  icon.setAttribute('viewBox','0 0 24 24');card.append(icon,el('h3',label),el('p',tr147(body,english)));
  const nav=el('div','','rankTabs915'),last=step===steps147.length-1;
  setBack185(step?()=>{step--;draw()}:origin185);
  nav.append(button(last?tr147('Fine','Finish'):tr147('Avanti','Next'),()=>{if(last)finish(true);else{step++;draw()}}));
  box.append(progress,card,nav,button(tr147('Regolamento completo','Full rulebook'),rules),button(tr147('Salta e salva','Skip and save'),()=>finish(false)));
  panel92.scrollTop=0
 }
 if(full)rules();else draw();show92('detail92',parent185)
}
function maybeTutorial925(){
 try{if(localStorage.getItem('uc.tutorial925')||localStorage.getItem('uc.tutorialSeen925'))return;localStorage.setItem('uc.tutorialSeen925','yes')}catch{return}
 setTimeout(()=>{if(live7&&!fight7&&!panel92.open&&$('gpsStartup9461').hidden&&page81===0)openTutorial925(true)},750)
}
$('tutorial925').onclick=()=>openTutorial925(false,false,settings93);
$('help925').onclick=()=>openTutorial925();
const story926=[
 ['2089','Terra','Earth','Le città sono collegate da una rete energetica.','An energy network connects the cities of Earth.'],
 ['01','Quattro fazioni','Four factions','Nexus · Inferno · Venom · Eclipse','Nexus · Inferno · Venom · Eclipse'],
 ['02','La tua città','Your city','Cerca i landmark sulla mappa reale.','Find landmarks on the real map.'],
 ['03','Una torre alla volta','One tower at a time','Conquista settori e fortifica le torri.','Capture sectors and fortify towers.'],
 ['04','Battaglia AR','AR battle','Segui il bersaglio. Scegli quando sparare.','Track your target. Time your shot.'],
 ['05','Triangolazione','Triangulation','Tre torri alleate collegate producono titanio.','Three linked allied towers produce titanium.'],
 ['06','Guerra stagionale','Seasonal war','Unisciti al tuo clan. Difendi la rete.','Join your clan. Defend the network.'],
 ['07','Evoluzione','Evolution','Potenzia il Nucleo. Sali di grado.','Upgrade your Core. Rise through the ranks.'],
 ['08','URBAN CONQUEST','URBAN CONQUEST','Agente, la città ti aspetta.','Agent, your city awaits.']
];
let timer147,auto147=false;
const reduced147=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.battery946==='yes';
function schedule147(){
 clearTimeout(timer147);
 const play=$('play147');$('story926').classList.toggle('paused147',!auto147);
 play.textContent=auto147?tr147('Pausa','Pause'):tr147('Riproduci','Play');
 if(auto147&&!document.hidden)timer147=setTimeout(()=>{if($('story926').open)stepStory926(1)},2650)
}
$('play147').onclick=()=>{auto147=!auto147;schedule147()};
document.addEventListener('visibilitychange',()=>{if($('story926').open)schedule147()});
$('storyLanguage987').addEventListener('change',()=>queueMicrotask(drawStory926));
let storyIndex926=0,storyFirst926=false,storyFromSettings926=false,storyTouch926=null;
function storySeen926(){try{return localStorage.getItem('uc.story926')==='yes'}catch{return false}}
function existingPlayer926(){try{return !!localStorage.getItem('uc.mode93')||!!window.ucOnline91.saved()||!!locked81()}catch{return false}}
function drawStory926(){
 const [chapter,it,en,body,english]=story926[storyIndex926],art=$('storyArt926');
 art.className='storyVisual926 sceneStory'+storyIndex926;
 window.ucIntro987.render(art,storyIndex926);
 const photo=art.querySelector('img');if(photo)art.style.setProperty('--scene147','url("'+photo.src+'")');
 animate932(art,'story');
 $('storyChapter926').textContent=storyIndex926===0?'2089 · '+tr147('RETE GLOBALE','GLOBAL NETWORK'):tr147('CAPITOLO ','CHAPTER ')+chapter;
 $('storyTitle926').textContent=tr147(it,en);$('storyText926').textContent=storyIndex926===1?tr147('Scegli per chi combattere.','Choose your allegiance.'):tr147(body,english);
 $('storyPrev926').disabled=storyIndex926===0;
 $('storyNext926').textContent=storyIndex926===8?tr147('Inizia','Start'):tr147('Avanti ›','Next ›');
 $('langLabel148').textContent=tr147('Italiano','English');
 $('storySkip926').textContent=tr147('Salta intro','Skip intro');
 if(storyIndex926===1){
  const strip=document.createElement('div');strip.className='teams147';
  teams.slice(0,4).forEach((team,i)=>{const chip=document.createElement('span');chip.textContent=team;chip.style.color=paint8(i);chip.style.animationDelay=(i*.27)+'s';strip.append(chip)});
  art.append(strip)
 }
 if(storyIndex926===5)art.insertAdjacentHTML('beforeend','<svg class="field147" viewBox="0 0 300 160"><path d="M150 28 40 127H260Z" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2"/><g fill="white"><circle cx="150" cy="28" r="4"/><circle cx="40" cy="127" r="4"/><circle cx="260" cy="127" r="4"/></g></svg>');
 if(storyIndex926===8){
  // Original icon geometry without the app tile.
  art.insertAdjacentHTML('beforeend',`<svg class="logo147" viewBox="0 0 100 100" aria-hidden="true">
   <defs>
    <linearGradient id="light148" x2="0" y2="1"><stop stop-color="white"/><stop offset=".38" stop-color="currentColor"/><stop offset=".62" stop-color="currentColor" stop-opacity=".66"/><stop offset="1" stop-color="#ecffff"/></linearGradient>
    <pattern id="lines148" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M0 0H2" stroke="#041431" stroke-width=".58"/></pattern>
    <clipPath id="mark148"><path d="M46 12 16 30V70L46 88V72L30 62V38L46 28ZM54 12 84 30V70L54 88V72L70 62V38L54 28Z"/></clipPath>
   </defs>
   <g clip-path="url(#mark148)">
    <rect width="100" height="100" fill="url(#light148)"/>
    <rect width="100" height="100" fill="url(#lines148)" opacity=".55"/>
    <path class="scan148" d="M0 0H100" stroke="white" stroke-width="3"/>
   </g>
   <path d="M46 12 16 30V70L46 88V72L30 62V38L46 28ZM54 12 84 30V70L54 88V72L70 62V38L54 28Z" fill="none" stroke="#eaffff" stroke-width=".58"/>
  </svg>`)
 }
 schedule147();
 const dots=$('storyDots926');dots.replaceChildren();story926.forEach((_,i)=>{const dot=document.createElement('button');dot.type='button';dot.setAttribute('aria-label',tr147('Capitolo ','Chapter ')+(i+1));dot.setAttribute('aria-current',i===storyIndex926?'step':'false');dot.onclick=()=>{storyIndex926=i;drawStory926()};dots.append(dot)});
}
function openStory926(first=false,fromSettings=false){
 if(fight7||onlineBusy91)return;
 auto147=!reduced147();storyFirst926=first;storyFromSettings926=fromSettings;storyIndex926=0;
 if(panel92.open)panel92.close();drawStory926();$('story926').showModal();$('storyNext926').focus();
}
function closeStory926(){
 clearTimeout(timer147);auto147=false;
 if(storyFirst926){try{localStorage.setItem('uc.story926','yes')}catch{}}
 $('story926').close();
 if(storyFirst926){launcher92.hidden=false;launcher92.scrollTop=0; $('net92').focus()}
 else if(storyFromSettings926)settings93();
 storyFirst926=false;storyFromSettings926=false;
}
function stepStory926(delta){if(delta>0&&storyIndex926===story926.length-1)return closeStory926();storyIndex926=Math.max(0,Math.min(story926.length-1,storyIndex926+delta));drawStory926()}
$('storySkip926').onclick=closeStory926;$('storyPrev926').onclick=()=>stepStory926(-1);$('storyNext926').onclick=()=>stepStory926(1);
$('story926').addEventListener('cancel',e=>{e.preventDefault();closeStory926()});
$('story926').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();stepStory926(e.key==='ArrowRight'?1:-1)}});
$('storyArt926').addEventListener('touchstart',e=>{storyTouch926=e.changedTouches[0].clientX},{passive:true});
$('storyArt926').addEventListener('touchend',e=>{if(storyTouch926===null)return;const dx=e.changedTouches[0].clientX-storyTouch926;storyTouch926=null;if(Math.abs(dx)>55)stepStory926(dx<0?1:-1)},{passive:true});
$('replay926').onclick=()=>openStory926();$('storySettings926').onclick=()=>openStory926(false,true);
launch93().catch(e=>{console.error(e);launcher92.hidden=false;if(panel92.open)panel92.close()});

function medalGraphic927(b){
 const color={bronze:'#c79362',silver:'#c5d9ec',gold:'#ffd36f',legendary:'#c98cff'}[b.rarity]||'#c5d9ec';
 const shapes={
 walk:'<circle r="31" fill="none" stroke="#52d9f9" stroke-width="2"/><path d="M0 -34L8 -8 34 0 8 8 0 34 -8 8 -34 0 -8 -8Z" fill="url(#metal)" stroke="#fff"/><path d="M0 -23L6 0 0 23 -6 0Z" fill="#62dfff"/>',
 capture:'<path d="M-25 30L-19 -19 -28 -19 -28 -33 -12 -33 -12 -23 -5 -23 -5 -33 5 -33 5 -23 12 -23 12 -33 28 -33 28 -19 19 -19 25 30Z" fill="url(#metal)" stroke="#d7edff"/><path d="M-5 30V12Q0 3 5 12V30M-9 -12H9" stroke="#ba8cff" stroke-width="5"/>',
 victory:'<g stroke="#e9faff" stroke-width="1.5"><path d="M-32 -36L-14 -28 30 18 20 28 -25 -16Z" fill="url(#gem)"/><path d="M32 -36L14 -28 -30 18 -20 28 25 -16Z" fill="url(#gem)"/></g><path d="M-29 12L-11 30M29 12L11 30" stroke="url(#metal)" stroke-width="7"/>',
 defense:'<path d="M0 -38L32 -24V3Q29 23 0 39Q-29 23 -32 3V-24Z" fill="url(#gem)" stroke="#e0f6ff" stroke-width="3"/><path d="M0 -27V27M-21 -10H21M-16 12L0 22 16 12" fill="none" stroke="#81edff" stroke-width="2"/>',
 resource:'<path d="M0 -40L24 -12 12 35 -12 35 -24 -12Z" fill="url(#gem)" stroke="#f4dcff" stroke-width="2"/><path d="M0 -40V35M-24 -12L0 1 24 -12" stroke="#fff" opacity=".8"/><path d="M-35 5L-20 18 -15 34 -34 26Z M35 5L20 18 15 34 34 26Z" fill="#a16bf0" stroke="#dfcaff"/>',
 level:'<path d="M0 -36L10 -12 36 -10 17 8 23 34 0 20 -23 34 -17 8 -36 -10 -10 -12Z" fill="url(#metal)" stroke="#fff" stroke-width="1.5"/><path d="M0 -36V20L36 -10 0 -3 -23 34" stroke="#fff" fill="none" opacity=".6"/>',
 days:'<path d="M-22 -32H22M-22 32H22" stroke="url(#metal)" stroke-width="7"/><path d="M-18 -26Q-18 -12 0 0Q18 12 18 26H-18Q-18 12 0 0Q18 -12 18 -26Z" fill="#193e58" stroke="#d5ecff" stroke-width="2"/><path d="M-13 25L0 10 13 25Z" fill="'+color+'"/>',
 founder:'<path d="M-35 -22L-18 -7 0 -33 18 -7 35 -22 27 24H-27Z" fill="url(#metal)" stroke="#fff" stroke-width="2"/><path d="M-25 15H25" stroke="#c387ff" stroke-width="5"/><circle cy="-3" r="6" fill="#b995ff"/>',
 clan:'<path d="M0 -35L30 -17 30 17 0 35 -30 17 -30 -17Z" fill="url(#gem)" stroke="#d5efff" stroke-width="2"/><path d="M0 -19L18 10H-18Z M0 20L-18 -9H18Z" fill="none" stroke="#e7faff" stroke-width="3"/>'
 };
 const tier=Math.max(0,Math.floor(Math.log10(Math.max(1,b.goal))));const uid='m'+String(b.id).replace(/[^a-z0-9]/gi,'');const frame=b.category==='walk'||b.category==='days'?' <circle r="48" fill="#14273d" stroke="url(#metal)" stroke-width="6"/>':'<path d="M0 -52L46 -27V27L0 52 -46 27V-27Z" fill="#14273d" stroke="url(#metal)" stroke-width="5"/>';
 return ('<svg viewBox="-66 -66 132 132" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="metal" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".32" stop-color="'+color+'"/><stop offset=".6" stop-color="#344357"/><stop offset="1" stop-color="'+color+'"/></linearGradient><linearGradient id="gem" x2="1" y2="1"><stop stop-color="#d5faff"/><stop offset=".35" stop-color="#51dfff"/><stop offset=".75" stop-color="#7449cc"/><stop offset="1" stop-color="#182a52"/></linearGradient></defs>'+frame+'<circle r="39" fill="#07192c" stroke="'+color+'" stroke-opacity=".5"/>'+ (shapes[b.category]||shapes.level)+Array.from({length:Math.min(5,tier+1)},(_,i)=>'<path d="M'+(-20+i*10)+' 47l5 8 5 -8" fill="'+color+'"/>').join('')+'<path d="M-49 14Q-63 35 -25 52M49 14Q63 35 25 52" fill="none" stroke="url(#metal)" stroke-width="5"/></svg>').replaceAll('id="metal"','id="'+uid+'metal"').replaceAll('id="gem"','id="'+uid+'gem"').replaceAll('url(#metal)','url(#'+uid+'metal)').replaceAll('url(#gem)','url(#'+uid+'gem)');
}

// Mobile title tracks the active pane, including asynchronous re-renders.
function syncPanelTitle941(){
 const id=panel92.dataset.pane941;if(!id)return;
 const pane=$(id),title=$('panelTitle941');if(!pane||!title)return;
 const first=pane.firstElementChild,heading=first?.matches('h2,h3')?first:null;
 const hub=pane.querySelector('.hub916'),clan=hub?.querySelector('[aria-pressed="true"]');
 let label=id==='settings92'?'Impostazioni':id==='online90'?'Account online':clan?(clan.textContent.trim()||'Clan'):heading?.textContent.trim()||({2:'Nucleo',3:'Clan',4:'Profilo agente'}[page81]||'Urban Conquest');
 if(title.textContent!==label)title.textContent=label;
 // Only suppress the leading duplicate, never the headings of subsections.
 for(const el of pane.querySelectorAll('.duplicateTitle941'))if(el!==heading)el.classList.remove('duplicateTitle941');
 if(heading)heading.classList.add('duplicateTitle941');
}
new MutationObserver(syncPanelTitle941).observe($('detail92'),{childList:true,subtree:true,characterData:true});

// Battle History: server-confirmed online events, separate local log.
function openBattle952(){
 if(fight7||onlineBusy91)return;
 const online=!!window.onlineMode91,uid=window.ucOnline91.profile()?.id,box=$('detail92');if(online&&!uid)return;
 ++intelEpoch919;++rankEpoch915;++progressEpoch98;box.replaceChildren();active81(0);$('radar8').hidden=true;
 const el=(tag,txt='',cls='')=>{const e=document.createElement(tag);e.textContent=txt;e.className=cls;return e};
 const names={capture:'Conquista',victory:'Vittoria',defeat:'Sconfitta',lost:'Territorio perso',attack:'Attacco ricevuto',battle:'Attacco avviato',defended:'Difesa riuscita',upgrade:'Rinforzo',resource:'Raccolta',interrupted:'Interruzione'};
 const title=el('h2','Battle History'),status=el('p','','rankStatus915'),summary=el('div','','battleSummary952'),controls=el('div','','rankTabs915'),select=el('select'),refresh=el('button','Aggiorna'),list=el('div','','intelList919');
 select.setAttribute('aria-label','Filtra operazioni');for(const [v,t] of [['all','Tutte le operazioni'],...Object.entries(names)]){const o=el('option',t);o.value=v;select.append(o)}controls.append(select,refresh);const hero=el('div','','energy970');
 box.append(title,status,hero,summary,controls,list);show92('detail92',true);
 let rows=[],busy=false;const valid=()=>list.isConnected&&panel92.open&&!box.hidden&&online===!!window.onlineMode91&&(!online||window.ucOnline91.profile()?.id===uid);
 function render(){if(!valid())return;summary.replaceChildren();for(const [label,k] of [['Vittorie','victory'],['Conquiste','capture'],['Sconfitte','defeat'],['Difese','defended']]){const cell=el('div');cell.append(el('strong',String(rows.filter(r=>r.kind===k).length)),el('small',label));summary.append(cell)}list.replaceChildren();const filtered=rows.filter(r=>select.value==='all'||r.kind===select.value);for(const r of filtered){const row=el('article','','intelRow919');row.dataset.kind=r.kind;row.append(el('small',names[r.kind]),el('strong',r.detail),el('small',new Date(r.created_at).toLocaleString('it-IT')));if(r.sector)row.append(el('small','Settore: '+r.sector));if(Number.isFinite(r.ti)&&Number.isFinite(r.xp))row.append(el('small',(r.ti>0?'+':'')+r.ti+' Ti · +'+r.xp+' XP'));list.append(row)}if(!filtered.length)list.append(el('p','Nessuna operazione per questo filtro.'))}
 async function load(){if(busy)return;busy=true;refresh.disabled=true;status.textContent='Caricamento…';try{const r=online?(await window.ucOnline91.intelligence()).events:localBattle952();if(!valid())return;rows=r.filter(e=>Object.prototype.hasOwnProperty.call(names,e.kind));status.textContent=online?'Online · Operazioni negli ultimi 50 eventi server · Ricompense non disponibili nel registro':'Offline · Ultime 200 operazioni locali';render()}catch(e){if(valid())status.textContent='Registro non disponibile: '+e.message}finally{busy=false;refresh.disabled=false}}
 select.onchange=render;refresh.onclick=load;load();
}

// Agent Evolution uses the existing XP and core progression; rank insignia are cosmetic.
function renderEvolution953(host,profile=null){
 if(!host)return;
 const online=!!profile,xp=online?Number(profile.xp)||0:d.w*100,step=online?1000:300,lv=online?Number(profile.level)||1:Math.floor(xp/step)+1;
 const ranks=agentRanks953(),rank=agentRank953(lv),next=ranks.find(r=>r[0]>lv);
 const el=(tag,txt='',cls='')=>{const e=document.createElement(tag);e.textContent=txt;e.className=cls;return e};
 host.replaceChildren();const wrap=el('div','','evolution953'),hero=el('div','','evoHero953'),bar=el('progress');
 bar.max=step;bar.value=xp%step;bar.setAttribute('aria-label','Esperienza verso il prossimo livello');
 const badge=rankBadge953(rank,online?profile.faction:faction),grade=el('strong',rank[1]);
 if(online){
  const portrait=el('div','','agentPortrait143'),identity=el('div','','agentIdentity143');
  portrait.setAttribute('aria-hidden','true');
  portrait.style.backgroundPosition=(profile.faction*100/3)+'% top';
  const name=el('h3',safe916(profile.agent_name),'profileName973');
  name.translate=false;
  const drone=explorerImage170(profile.faction);
  drone.className='agentDrone172';
  drone.style.color=colors[profile.faction];
  identity.append(drone,name,el('p',teams[profile.faction]+' · LV '+lv+' · '+xp+' XP','profileSummary973'),badge,grade);
  hero.append(portrait,identity);
 }else hero.append(el('small','AGENT EVOLUTION · OFFLINE'),badge,grade,el('small','LV '+lv+' · '+xp.toLocaleString('it-IT')+' XP'));
 hero.append(bar,el('small',(step-xp%step)+' XP al livello successivo'),el('small',next?'Prossimo grado: '+next[1]+' · LV '+next[0]:'Urban Legend · Prestigio '+Math.floor((lv-200)/25)+' · Prossimo prestigio LV '+(200+25*(Math.floor((lv-200)/25)+1))));
 const journey=el('details','','journey973');journey.append(el('summary','Percorso evolutivo'));wrap.append(hero,journey);const grid=el('div','','evoRanks953');for(const [i,group] of ['Reclutamento','Specializzazione','Comando','Élite','Leggenda'].entries()){const section=el('details','','rankGroup953');section.open=Math.floor(rank[2]/5)===i;section.append(el('summary',group+' · '+ranks.slice(i*5,i*5+5).filter(r=>r[0]<=lv).length+'/5'));const tiles=el('div','','rankTiles953');for(const r of ranks.slice(i*5,i*5+5)){const [n,label]=r,tile=el('div');tile.dataset.state=n===rank[0]?'current':n<=lv?'unlocked':'locked';tile.append(rankBadge953(r,online?profile.faction:faction),el('strong',label),el('small','LV '+n+' · '+(n===rank[0]?'Attuale':n<=lv?'Sbloccato':'Bloccato')));tiles.append(tile)}section.append(tiles);grid.append(section)}
 journey.append(grid);wrap.append(el('h3','Abilità operative'));const skills=el('div','','evoSkills953');wrap.append(skills);
 const renderSkills=levels=>{skills.replaceChildren();if(!Array.isArray(levels)||levels.length!==3){skills.append(el('small','Livelli delle abilità non disponibili. Apri Nucleo per consultarli.'));return}for(const [i,label] of ['Estrattore','Scudo','Radar'].entries()){const n=levels[i],tile=el('div'),p=el('progress');p.max=20;p.value=n;p.setAttribute('aria-label',label);tile.append(el('strong',label+' · LV '+n+'/20'),el('small',[()=>coreGain934(n)+' Ti per conquista',()=>coreAmmo934(n)+' impulsi base',()=>coreRadar934(n).toLocaleString('it-IT')+'% di aggancio'][i]()),p);skills.append(tile)}};
 if(online){const uid=profile.id;renderSkills(window.ucOnline91.progression()?.levels);window.ucOnline91.progressionLoad().then(p=>{if(wrap.isConnected&&window.ucOnline91.profile()?.id===uid)renderSkills(p.levels)}).catch(()=>{})}else renderSkills(d.l);
 const button=el('button','Potenzia nel Nucleo');button.onclick=()=>go81(2);wrap.append(button,el('small','I gradi sono riconoscimenti estetici: non modificano le regole di combattimento.'));host.append(wrap);
}

function agentRanks953(){return [[1,'Recluta'],[3,'Cadetto'],[5,'Operativo'],[8,'Caporale'],[12,'Sergente'],[16,'Specialista'],[20,'Tenente'],[25,'Capitano'],[30,'Maggiore'],[35,'Colonnello'],[40,'Comandante'],[45,'Veterano'],[50,'Stratega'],[60,'Generale'],[70,'Maresciallo'],[80,'Sentinella'],[90,'Guardiano'],[100,'Predatore'],[110,'Dominatore'],[120,'Supremo'],[135,'Titano'],[150,'Colosso'],[165,'Immortale'],[180,'Ascendente'],[200,'Urban Legend']].map((r,i)=>[...r,i])}
function agentRank953(lv){return agentRanks953().filter(r=>Number(lv)>=r[0]).at(-1)||agentRanks953()[0]}

// Original scalable rank artwork, with faction-tinted enamel and unique central symbols.
function rankBadge953(rank,f,compact=false){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),i=rank[2],tier=Math.floor(i/5),step=i%5,c=colors[f]||'#b9d1df',uid='rankArt'+(++rankArtSeq953),metal='url(#'+uid+'m)',enamel='url(#'+uid+'e)';
 svg.setAttribute('viewBox','0 0 128 128');svg.setAttribute('class','rankBadge953'+(compact?' compactRank953':''));svg.setAttribute('aria-hidden','true');
 function add(tag,attrs,parent=svg){const node=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);parent.append(node);return node}
 const defs=add('defs',{}),g=add('linearGradient',{id:uid+'m',x1:'0%',y1:'0%',x2:'90%',y2:'100%'},defs),e=add('radialGradient',{id:uid+'e',cx:'50%',cy:'28%',r:'80%'},defs);
 for(const [offset,color] of [['0%','#f4faff'],['23%','#8496ac'],['43%','#e0e9f1'],['62%','#354456'],['83%','#a6b8c8'],['100%','#26313e']])add('stop',{offset,'stop-color':color},g);
 for(const [offset,color] of [['0%',c],['38%','#263246'],['100%','#080d16']])add('stop',{offset,'stop-color':color},e);
 const alloy=[['#ffffff','#758698','#d5dfe9','#24313f','#a6b8c8'],['#eaf6ff','#607d99','#e7f2ff','#253e59','#88a9cd'],['#fff5cf','#a87835','#ffe2a0','#4c3019','#c9a05b'],['#fff1c8','#99713a','#fff2c6','#4d3540','#e4bc73'],['#fff7dd','#b48a43','#fff0b0','#594023','#f3d695']][tier];
 const face=add('linearGradient',{id:uid+'f',x1:'0%',y1:'0%',x2:'100%',y2:'100%'},defs);
 for(const [j,color] of alloy.entries())add('stop',{offset:[0,.28,.46,.73,1][j],'stop-color':color},face);
 const grain=add('pattern',{id:uid+'p',width:4,height:4,patternUnits:'userSpaceOnUse'},defs);add('path',{d:'M0 0L4 4M-2 2L2 6',stroke:'#c3d6e8','stroke-width':'.35',opacity:'.19'},grain);
 const path=(d,fill='url(#'+uid+'f)',stroke='#08111a',w=1.5)=>add('path',{d,fill,stroke,'stroke-width':w,'stroke-linejoin':'round','stroke-linecap':'round'});
 const line=(d,stroke=c,w=2)=>path(d,'none',stroke,w);
 const circle=(cx,cy,r,fill,stroke=c,w=1.5)=>add('circle',{cx,cy,r,fill,stroke,'stroke-width':w});
 const star=(x,y,r)=>path(Array.from({length:10},(_,k)=>{const a=-Math.PI/2+k*Math.PI/5,t=k%2?r*.43:r;return (k?'L':'M')+(x+Math.cos(a)*t)+' '+(y+Math.sin(a)*t)}).join('')+'Z');
 if(tier>=3){circle(64,62,52,'none',c,2);circle(64,62,56,'none','#78889a',1)}
 const wings=tier===0?Math.max(0,step-1):Math.min(4,1+tier);
 for(const side of [-1,1])for(let j=0;j<wings;j++){const x=64+side*(30+j*5),y=39+j*11;path('M'+(64+side*25)+' '+(y+4)+' L'+(x+side*23)+' '+(y-12)+' L'+(x+side*15)+' '+(y+10)+' L'+(64+side*23)+' '+(y+18)+'Z');if(!compact)line('M'+(64+side*27)+' '+(y+10)+' L'+(x+side*15)+' '+(y+1),c,1.4)}
 if(tier>=2&&!compact)for(const side of [-1,1])for(let j=0;j<6;j++){const x=64+side*(42-j*3.1),y=72+j*6.2;path('M'+x+' '+y+' Q'+(x+side*11)+' '+(y-15)+' '+(x+side*7)+' '+(y-21)+' Q'+(x-side*6)+' '+(y-13)+' '+x+' '+y+'Z',metal)}
 path('M64 3L110 28L106 82L64 124L22 82L18 28Z','#050911','#536475',1);path('M64 5L108 29L104 81L64 122L24 81L20 29Z','url(#'+uid+'f)','#d7e3ed',1.3);path('M64 5L108 29L100 33L64 13L28 33L20 29Z','#ecf5ff','none',0);path('M104 81L64 122L24 81L31 78L64 112L97 78Z','#263440','none',0);
 path('M64 12L100 33L97 78L64 112L31 78L28 33Z','#101b29',c,2);
 path('M64 20L91 36L89 75L64 101L39 75L37 36Z',enamel,'#8293a8',1.4);
 if(!compact){path('M64 20L91 36L89 75L64 101L39 75L37 36Z','url(#'+uid+'p)','none',0);line('M38 37L64 22L89 37','#e0e9f2',.7);line('M39 75L64 101L89 75',c,1.8);line('M27 33L64 10L101 33','#fff',1);line('M31 80L64 114L97 80',c,2.4)}
 const chevron=(y)=>{path('M42 '+(y+2)+'L64 '+(y-15)+'L86 '+(y+2)+'L78 '+(y+9)+'L64 '+(y-2)+'L50 '+(y+9)+'Z','#03060c','#03060c',2);path('M43 '+y+'L64 '+(y-15)+'L85 '+y+'L78 '+(y+6)+'L64 '+(y-4)+'L50 '+(y+6)+'Z');line('M43 '+y+'L64 '+(y-15)+'L85 '+y,'#f1f5fa',1.3)};
 switch(i){
 case 0:chevron(72);break;
 case 1:chevron(57);chevron(76);break;
 case 2:chevron(55);chevron(70);chevron(85);break;
 case 3:star(64,43,12);chevron(76);break;
 case 4:star(64,42,12);chevron(67);chevron(81);break;
 case 5:circle(64,60,21,'none',metal,5);circle(64,60,5,c);line('M64 30V48M64 72V90M34 60H52M76 60H94','#dfeaf4',3);break;
 case 6:{let d='';for(let j=0;j<32;j++){const a=j*Math.PI/16,r=j%4<2?25:20;d+=(j?'L':'M')+(64+Math.cos(a)*r)+' '+(60+Math.sin(a)*r)}path(d+'Z');circle(64,60,11,'#101923',c,2);break}
 case 7:path('M42 35L51 35L76 62L88 72L80 85L68 76L43 49Z');path('M86 35L77 35L52 62L40 72L48 85L60 76L85 49Z');break;
 case 8:case 9:for(const a of [0,60,120])add('ellipse',{cx:64,cy:60,rx:26,ry:10,fill:'none',stroke:'#dbe9f5','stroke-width':3,transform:'rotate('+a+' 64 60)'});circle(64,60,5,c);if(i===9)star(64,32,8);break;
 case 10:path('M36 40L64 59L92 40L79 70L64 91L49 70Z');line('M64 32V62',c,4);break;
 case 11:path('M36 43L59 52L69 33L85 42L74 47L91 56L75 76L64 93L52 75L38 64Z');path('M70 39L78 43L71 45Z',c);break;
 case 12:path('M43 85H85L80 76L68 69L78 52L69 34L49 43L40 58L51 64L61 56L58 72L43 78Z');circle(65,46,2,'#0c1320',c);break;
 case 13:path('M39 45L51 60L64 35L77 60L89 45L83 79H45Z');path('M45 83H83V89H45Z');circle(64,65,5,c);break;
 case 14:path('M40 43L52 33L64 39L76 33L88 43L94 63L82 81L64 91L46 81L34 63Z');path('M48 54L59 59L54 65Z','#0a1320',c);path('M80 54L69 59L74 65Z','#0a1320',c);path('M55 73L64 69L73 73L64 83Z','#101923',c);break;
 case 15:case 18:case 19:path('M64 30L85 41L91 60L83 83L64 96L45 83L37 60L43 41Z');path('M42 55L60 64L55 72L44 65Z',c);path('M86 55L68 64L73 72L84 65Z',c);path('M64 43L70 78L64 89L58 78Z');if(i>=18)path('M41 43L35 25L54 37L64 20L74 37L93 25L87 43Z');if(i===19)add('ellipse',{cx:64,cy:25,rx:24,ry:6,fill:'none',stroke:c,'stroke-width':3});break;
 case 16:path('M44 36H53V48H59V36H69V48H75V36H84V57L78 63V84H50V63L44 57Z');path('M42 84H86V91H42Z');path('M60 66H68V84H60Z','#101923',c);break;
 case 17:path('M37 48L57 34L83 39L94 51L78 58L90 67L77 84L60 91L49 76L39 69Z');path('M68 49L84 50L73 56Z',c);path('M66 70L82 68L75 78Z','#0a1018');break;
 case 20:for(const [x,y,h] of [[43,82,35],[64,91,62],[85,82,35]]){path('M'+x+' '+(y-h)+'L'+(x+10)+' '+(y-15)+'L'+x+' '+y+'L'+(x-10)+' '+(y-15)+'Z');line('M'+x+' '+(y-h+7)+'V'+(y-7),c,2)}break;
 case 21:path('M45 85L39 65L40 47L49 43L53 30L62 30L65 43L70 33L79 35L81 46L90 49L86 70L75 85Z');line('M51 47L50 62M64 46L63 61M77 46L76 61','#1a2636',3);break;
 case 22:line('M64 60C40 29 24 74 47 77C63 79 74 40 86 43C109 46 92 90 64 60Z','#e7eff8',8);line('M64 60C40 29 24 74 47 77C63 79 74 40 86 43C109 46 92 90 64 60Z',c,2);break;
 case 23:path('M64 92L51 72L31 39L48 49L64 61L80 49L97 39L77 72Z');path('M64 74L57 49L64 34L76 42L69 47Z');break;
 case 24:path('M34 86V62H44V47H53V70H58V36L64 22L70 36V57H78V42H88V64H94V86Z');for(const x of [44,64,83])line('M'+x+' 67V81',c,2);break;
 }
 path('M64 104L69 110L64 119L59 110Z',c,'#eaf6ff',.7);
 return svg
}
function syncAgentRank953(lv,f,key){const rank=agentRank953(lv),host=$('rankHud953');if(!host)return;const sig=rank[2]+':'+f;if(host.dataset.rank!==sig){host.replaceChildren(rankBadge953(rank,f,true));host.dataset.rank=sig;host.title=rank[1];host.setAttribute('aria-label',rank[1])}if(!key)return;try{const k='uc.rank953.'+key,prev=localStorage.getItem(k);localStorage.setItem(k,String(rank[2]));if(prev!==null&&Number(prev)<rank[2]){host.animate?.([{scale:1},{scale:1.55},{scale:1}],{duration:850});flash8('NUOVO GRADO · '+rank[1])}}catch{}}

function openNetwork954(){
 if(fight7||onlineBusy91||!live7||!ready7)return;
 const box=$('detail92'),online=!!window.onlineMode91;active81(0);$('radar8').hidden=true;box.replaceChildren();++intelEpoch919;++rankEpoch915;++progressEpoch98;
 const el=(tag,txt='',cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};
 const title=el('h2','Territory Network'),status=el('p','','rankStatus915'),summary=el('div','','battleSummary952'),controls=el('div','','rankTabs915'),refresh=el('button','Aggiorna rete'),scope=el('select'),list=el('div','','networkList954');
 for(const [v,t] of [['all','Tutta la fazione'],['connected','Reti connesse'],['bridges','Torri strategiche'],['isolated','Torri isolate'],['expansion','Espansione strategica']]){const o=el('option',t);o.value=v;scope.append(o)}scope.setAttribute('aria-label','Filtro rete territoriale');controls.append(scope,refresh);const hero=el('div','','energy970');
 box.append(title,status,hero,summary,controls,list);show92('detail92',true);
 const fields145=el('div');hero.after(fields145);const sync145=fieldsPanel145(fields145);
 const valid=()=>list.isConnected&&panel92.open&&!box.hidden&&online===!!window.onlineMode91;
 function render(){if(!valid())return;const data=network970(faction),top=data.groups[0];
 hero.replaceChildren(el('strong','⚡ ENERGY NETWORK'),el('small',top?'Rete maggiore · '+top.keys.length+' '+(top.keys.length===1?'torre':'torri')+' · '+data.strategic.size+' strategiche':'Costruisci la prima torre per iniziare.'));
 if(top)hero.append(el('small','Difesa +'+top.defense+'%　·　Titanio +'+top.production+'%','energyRates970'));
 const help=el('details');help.append(el('summary','Come funzionano i bonus'),el('small','Collega torri alleate su esagoni adiacenti. Ogni rete applica una sola fascia. Lo scudo riduce il raggio utile del nucleo. Il titanio extra si accumula anche in frazioni.'));
 for(const n of [2,3,5,10,20]){const v=rates970(n);help.append(el('small','Da '+n+' torri　·　Difesa +'+v.defense+'%　·　Ti +'+v.production+'%'))}
 hero.append(help);summary.replaceChildren();list.replaceChildren();status.textContent=online?(onlineReady91?'Online · Reti che attraversano la zona':'Online · Dati non sincronizzati: visualizzazione indicativa'):'Offline · Torri costruite nella partita locale';
 for(const [n,v] of [['Torri',data.own.size],['Collegamenti',data.links],['Reti connesse',data.groups.filter(g=>g.keys.length>1).length],['Torri isolate',data.isolated]]){const cell=el('div');cell.append(el('strong',String(v)),el('small',n));summary.append(cell)}
 const mode=scope.value;if(mode==='expansion'){list.append(el('p','Settori adiacenti senza torre, da verificare sulla mappa. I collegamenti sono potenziali e non attribuiscono bonus.'));
 for(const x of data.expansion.slice(0,30)){const row=el('article','','networkRow954'),go=el('button','Mostra sulla mappa');row.append(el('strong',x.networks>1?'Ponte strategico':'Estensione rete'),el('small','Settore '+x.key+' · '+x.links+' torri adiacenti · '+x.networks+' reti'),go);go.onclick=()=>networkFocus954(x.key);list.append(row)}if(!data.expansion.length)list.append(el('p','Conquista una torre per individuare nuove connessioni.'));return}
 const groups=data.groups.filter(g=>mode==='all'||(mode==='bridges'?g.bridges.length>0:mode==='connected'?g.keys.length>1:g.keys.length===1));for(const [i,g] of groups.entries()){const row=el('article','','networkRow954'),go=el('button','Mostra sulla mappa');row.append(el('strong',g.keys.length===1?'Torre isolata':'Rete '+(data.groups.indexOf(g)+1)),el('small',g.keys.length+' torri · '+g.links+' collegamenti · Somma livelli '+g.power),go);go.onclick=()=>networkFocus954(g.keys[0]);
 if(g.keys.length>1){
  row.insertBefore(el('strong','Difesa +'+g.defense+'%　·　Produzione +'+g.production+'%','energyRates970'),go);
  if(g.bridges.length){
   const links=el('details');links.open=mode==='bridges';
   links.append(el('summary','Torri strategiche · '+g.bridges.length),el('small','La perdita di una di queste torri divide la rete. Selezionala per localizzarla.'));
   for(const k of g.bridges){const btn=el('button',k+'　·　LV '+data.own.get(k).level+'　↗','bridge970');btn.onclick=()=>networkFocus954(k);links.append(btn)}
   row.insertBefore(links,go)
  }else row.insertBefore(el('small','Nessuna torre strategica'),go);
 }
 list.append(row)}if(!groups.length)list.append(el('p','Nessuna rete per questo filtro.'));
 }
 panelUpdate970=render;
 panel92.addEventListener('close',()=>{if(panelUpdate970===render)panelUpdate970=null},{once:true});
 scope.onchange=render;refresh.onclick=async()=>{refresh.disabled=true;try{if(online)await refreshOnline91();sync145?.();render()}finally{refresh.disabled=false}};render();
}

function openDefense955(){
 if(fight7||onlineBusy91||!live7||!ready7)return;
 const online=!!window.onlineMode91,uid=online?window.ucOnline91.profile()?.id:null;if(online&&!uid)return;
 ++intelEpoch919;++rankEpoch915;++progressEpoch98;active81(0);$('radar8').hidden=true;
 const box=$('detail92');box.replaceChildren();
 const el=(tag,txt='',cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};
 const title=el('h2','Defense Center'),status=el('p','','rankStatus915'),summary=el('div','','battleSummary952'),controls=el('div','','rankTabs915'),filter=el('select'),refresh=el('button','Aggiorna'),list=el('div','','networkList954'),events=el('div','','intelList919');
 for(const [v,t] of [['all','Tutte le torri'],['high','Vulnerabilità alta'],['medium','Vulnerabilità media'],['low','Vulnerabilità bassa'],['isolated','Torri isolate'],['max','Difesa massima']]){const o=el('option',t);o.value=v;filter.append(o)}
 filter.setAttribute('aria-label','Filtro difese');controls.append(filter,refresh);box.append(title,status,summary,controls,list,el('h3','Eventi difensivi recenti'),events);show92('detail92',true);
 const valid=()=>list.isConnected&&panel92.open&&!box.hidden&&online===!!window.onlineMode91&&(!online||window.ucOnline91.profile()?.id===uid);
 const labels={high:'Alta',medium:'Media',low:'Bassa'};
 function render(){if(!valid())return;const rows=defenseState955(state8.cells,faction,online,uid),balance=online?(window.ucOnline91.profile()?.titanium??0):d.ti;status.textContent=online?(onlineReady91?'Online · Le tue torri nell’area caricata':'Online · Dati non sincronizzati, analisi indicativa'):'Offline · Torri locali della tua fazione';
 summary.replaceChildren();list.replaceChildren();for(const [n,v] of [['Torri',rows.length],['Priorità alta',rows.filter(r=>r.risk==='high').length],['Isolate',rows.filter(r=>!r.allies).length],['Difesa LV 10',rows.filter(r=>r.level===10).length]]){const cell=el('div');cell.append(el('strong',String(v)),el('small',n));summary.append(cell)}
 list.append(el('p','Vulnerabilità stimata da livello e torri confinanti note. La barra indica il livello difensivo, non punti vita o energia residua.'));
 const selected=rows.filter(r=>filter.value==='all'||(filter.value==='isolated'?!r.allies:filter.value==='max'?r.level===10:r.risk===filter.value));
 for(const r of selected){const row=el('article','','networkRow954 defenseRow955');row.dataset.risk=r.risk;const heading=el('div','','defenseHead955'),risk=el('small','Priorità '+labels[r.risk],'defenseRisk955'),bar=el('progress');bar.max=10;bar.value=r.level;bar.setAttribute('aria-label','Livello difensivo');heading.append(el('strong','Torre · LV '+r.level+'/10'),risk);row.append(heading,el('small','Settore '+r.key),bar,el('small',r.allies+' torri alleate · '+r.enemies+' torri nemiche adiacenti note'),el('small',r.hits+' centri richiesti per espugnarla'),el('small',r.level===10?'Difesa massima':(balance>=r.cost?'Prossimo rinforzo: ':'Titanio insufficiente · costo ')+r.cost+' Ti'));
 const go=el('button','Mostra sulla mappa');go.onclick=()=>networkFocus954(r.key);row.append(go);if(online&&r.level<10){const up=el('button','Rinforza · '+r.cost+' Ti');up.disabled=!onlineReady91||onlineBusy91||balance<r.cost||!canUpgrade168(r.key);up.onclick=async()=>{if(!valid()||onlineBusy91)return;up.disabled=true;await towerOnline913('upgrade',r.key);if(valid()){render();await loadEvents()}};row.append(up)}list.append(row)}
 if(!selected.length)list.append(el('p','Nessuna torre per questo filtro.'));
 }
 async function loadEvents(){events.replaceChildren(el('p','Caricamento eventi…'));try{const data=online?(await window.ucOnline91.intelligence()).events:localBattle952();if(!valid())return;events.replaceChildren();const names={attack:'Attacco ricevuto',lost:'Territorio perso',defended:'Difesa riuscita',upgrade:'Rinforzo'};for(const ev of data.filter(e=>Object.prototype.hasOwnProperty.call(names,e.kind)).slice(0,20)){const row=el('article','','intelRow919');row.dataset.kind=ev.kind;row.append(el('small',names[ev.kind]+(online&&!ev.seen?' · Non letto':'')),el('strong',ev.detail),el('small',new Date(ev.created_at).toLocaleString('it-IT')));events.append(row)}if(!events.childElementCount)events.append(el('p','Nessun evento difensivo recente.'))}catch(e){if(valid())events.replaceChildren(el('p','Eventi non disponibili.'))}}
 filter.onchange=render;refresh.onclick=async()=>{refresh.disabled=true;try{if(online)await refreshOnline91();render();if(valid())await loadEvents()}finally{refresh.disabled=false}};render();loadEvents();
}

function openSupply956(selected=null){
 if(fight7||onlineBusy91||!live7||!ready7)return;
 const online=!!window.onlineMode91,box=$('detail92');++intelEpoch919;++rankEpoch915;++progressEpoch98;active81(0);$('radar8').hidden=true;box.replaceChildren();
 const el=(tag,txt='',cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};
 const title=el('h2','Supply Drop'),status=el('p','','rankStatus915'),summary=el('div','','battleSummary952'),refresh=el('button','Aggiorna rifornimenti'),list=el('div','','networkList954');
 box.append(title,status,summary,refresh,list);show92('detail92',true);
 const valid=()=>list.isConnected&&panel92.open&&!box.hidden&&online===!!window.onlineMode91;
 function render(){if(!valid())return;const rows=supplyDrops956();summary.replaceChildren();list.replaceChildren();
 const minutes=Math.ceil(((supplyWindow956()+1)*21600000-Date.now())/60000);
 status.textContent=online?'Online · Una raccolta per settore al giorno. Importi stimati con bonus di rete e frazioni residue.':'Offline · Casse temporanee · Rotazione ogni 6 ore · Massimo 3 riscatti al giorno';
 for(const [n,v] of [['Disponibili in zona',rows.length],[online?'Ricompensa':'Riscatti residui',online?'25–32 Ti':3-supplyLocal956().claimed.length],...[!online?['Prossima rotazione',Math.floor(minutes/60)+'h '+minutes%60+'m']:null].filter(Boolean)]){const cell=el('div');cell.append(el('strong',String(v)),el('small',n));summary.append(cell)}
 list.append(el('p','Raggiungi il settore solo da fermo, in un luogo pubblico e accessibile. È necessario un GPS preciso.'));
 if(selected)rows.sort((a,b)=>Number(b.key===selected)-Number(a.key===selected));
 for(const r of rows){const row=el('article','','networkRow954 supplyRow956'),head=el('div','','defenseHead955'),reward=el('strong','+'+r.reward+' Ti'),go=el('button','Mostra sulla mappa');head.append(el('strong',online?'Rifornimento alleato':'Cassa di rifornimenti'),reward);row.append(head,el('small','Settore '+r.key+(fix7?' · '+Math.round(dist7(fix7.xy,dropPoint165(r)))+' m':'')),go);go.onclick=()=>networkFocus954(r.key);
 if(!online){const claim=el('button','Recupera cassa');claim.disabled=!canCollect168(r.key);claim.onclick=()=>{if(!claimSupply956(r.key))flash8('Rifornimento non disponibile o GPS fuori settore');render()};row.append(claim)}else {
  const en=document.documentElement.lang==='en',take=el('button',(en?'Collect ':'Raccogli ')+r.reward+' Ti');
  take.disabled=onlineBusy91||!canCollect168(r.key);
  take.onclick=async()=>{if(onlineBusy91)return;take.disabled=true;try{await towerOnline913('collect',r.key)}finally{render()}};
  row.append(take);
  if(!canCollect168(r.key))row.append(el('small',gpsBlock94()||(en?'Move within 40 m of the crystal or enter its sector.':'Avvicinati a 40 m dal cristallo o entra nel suo settore.')))
 }
 list.append(row)}
 if(!rows.length)list.append(el('p','Nessun rifornimento disponibile nella zona. Sposta la mappa o aggiorna.'));
 }
 refresh.onclick=async()=>{refresh.disabled=true;try{if(online)await refreshOnline91();renderSupply956();render()}finally{refresh.disabled=false}};render();
}

 // Faction War: live territorial leaderboard, not a timed season or reward system.
function openEvents134(){
 const en=document.documentElement.lang==='en',tr=(it,eng)=>en?eng:it;
 if(fight7||!live7)return;
 if(!window.onlineMode91||!window.ucOnline91.profile()){flash8(tr('Event Intelligence disponibile online','Event Intelligence available online'));return}
 const uid=window.ucOnline91.profile().id; ++intelEpoch919;++rankEpoch915;++progressEpoch98;active81(0);$('radar8').hidden=true;
 const box=$('detail92'),el=(tag,txt='',cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;e.translate=false;return e};
 const title=el('h2','Event Intelligence'),status=el('p','','rankStatus915'),body=el('div','','networkList954'),refresh=el('button',tr('Aggiorna','Refresh'));
 box.replaceChildren(title,status,body,refresh);show92('detail92',true);
 const valid=()=>body.isConnected&&panel92.open&&window.onlineMode91&&window.ucOnline91.profile()?.id===uid;let busy=false;
 const events={collect:['Titanium Rush',tr('Raccogli titanio in 3 settori distinti','Collect titanium in 3 distinct sectors')],capture:['Territory Offensive',tr('Conquista 3 settori distinti','Capture 3 distinct sectors')],upgrade:['Network Expansion',tr('Potenzia 2 torri distinte','Upgrade 2 distinct towers')]};
 async function load(claim=null){if(busy)return;busy=true;refresh.disabled=true;const old=body.querySelector('button');if(old)old.disabled=true;status.textContent=tr('Sincronizzazione…','Synchronizing…');
 try{const r=await window.ucOnline91.event134(claim);if(!valid())return;body.replaceChildren();
 if(!r.active){status.textContent=tr('Primo evento: ','First event: ')+r.start+' UTC';body.append(el('p',tr('Gli eventi iniziano il 1 gennaio 2027.','Events begin January 1, 2027.')));return}
 const data=events[r.kind];if(!data)throw Error('event');
 const end=Date.parse(r.end+'T00:00:00Z'),now=Date.parse(r.now),minutes=Math.max(0,Math.ceil((end-now)/60000));status.textContent=tr('Evento globale · termina tra ','Global event · ends in ')+Math.floor(minutes/60)+'h '+minutes%60+'m';
 const item=el('article','','networkRow954 warRow957');item.style.setProperty('--warColor',colors[faction]);const head=el('div','','defenseHead955'),bar=el('progress');bar.max=r.goal;bar.value=Math.min(r.progress,r.goal);bar.setAttribute('aria-label',tr('Progresso evento','Event progress'));head.append(el('strong',data[0]),el('strong',Math.min(r.progress,r.goal)+' / '+r.goal));item.append(head,el('p',data[1]),bar,el('small',tr('Ricompensa: ','Reward: ')+r.reward+' Ti'));
 const button=el('button',r.claimed?tr('Ricompensa riscossa','Reward claimed'):tr('Riscuoti ricompensa','Claim reward'));button.disabled=r.claimed||r.progress<r.goal;button.onclick=()=>load(r.day);item.append(button);body.append(item,el('small',tr('Nuovo evento ogni giorno alle 00:00 UTC. Riscuoti prima della scadenza.','New event daily at 00:00 UTC. Claim before expiry.')));
 }catch(e){if(valid()){status.textContent=tr('Evento non disponibile. Riprova.','Event unavailable. Try again.');body.replaceChildren()}}finally{busy=false;if(valid())refresh.disabled=false}}
 refresh.onclick=()=>load();load();
}
function openSeason133(){
 if(!window.onlineMode91||!window.ucOnline91.profile()||fight7)return;
 const uid=window.ucOnline91.profile().id,en=document.documentElement.lang==='en',tr=(it,eng)=>en?eng:it;
 ++intelEpoch919;++rankEpoch915;++progressEpoch98;
 const box=$('detail92'),el=(tag,txt='',cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;e.translate=false;return e};
 const title=el('h2','Faction War · '+tr('Stagione','Season')),status=el('p','','rankStatus915'),summary=el('div','','battleSummary952'),list=el('div','','networkList954'),nav=el('div','','rankTabs915'),prev=el('button',tr('Precedente','Previous')),next=el('button',tr('Successiva','Next')),refresh=el('button',tr('Aggiorna','Refresh'));
 nav.append(prev,next,refresh);box.replaceChildren(title,status,summary,list,nav);show92('detail92',openFactionWar957);
 let selected=null,epoch=0,current=1;
 const valid=()=>list.isConnected&&panel92.open&&window.ucOnline91.profile()?.id===uid;
 async function load(n){const id=++epoch;status.textContent=tr('Sincronizzazione…','Synchronizing…');prev.disabled=next.disabled=refresh.disabled=true;
 try{const r=await window.ucOnline91.season133(n);if(!valid()||id!==epoch)return;selected=r.season;current=r.current;const start=Date.parse(r.start+'T00:00:00Z'),end=Date.parse(r.end+'T00:00:00Z'),now=Date.parse(r.now),days=Math.max(0,Math.ceil((end-now)/86400000));
 const fmt=v=>new Date(v).toLocaleDateString(en?'en-GB':'it-IT',{timeZone:'UTC'});
 status.textContent=tr('Stagione ','Season ')+selected+' · '+fmt(start)+' – '+fmt(end)+' UTC';
 summary.replaceChildren();list.replaceChildren();for(const [label,val] of [[now<start?tr('Inizia tra','Starts in'):now>=end?tr('Stato','Status'):tr('Giorni rimanenti','Days remaining'),now<start?Math.ceil((start-now)/86400000):now>=end?tr('Conclusa','Ended'):days],[tr('Contributo personale','Personal contribution'),r.me+' PT']]){const cell=el('div');cell.append(el('strong',String(val)),el('small',label));summary.append(cell)}
 const rows=r.factions.slice().sort((a,b)=>b.points-a.points||a.faction-b.faction),max=Math.max(1,...rows.map(x=>Number(x.points)));
 for(const row of rows){const item=el('article','','networkRow954 warRow957');item.style.setProperty('--warColor',colors[row.faction]);const head=el('div','','defenseHead955'),p=el('progress');p.max=max;p.value=Number(row.points);p.setAttribute('aria-label',teams[row.faction]);head.append(el('strong','#'+(1+rows.filter(x=>x.points>row.points).length)+' '+teams[row.faction]),el('strong',row.points+' PT'));item.append(head,p);list.append(item)}
 list.append(el('small',tr('Neutrale +10 · Nemico +30 · Potenziamento +5. Massimo 30 azioni premiate al giorno. Territori e progressi non si azzerano.','Neutral +10 · Enemy +30 · Upgrade +5. Up to 30 scored actions per day. Territories and progress are never reset.')));
 }catch(e){if(valid()&&id===epoch){status.textContent=tr('Stagione non disponibile','Season unavailable');summary.replaceChildren();list.replaceChildren()}}finally{if(valid()&&id===epoch){prev.disabled=selected===null||selected<=1;next.disabled=selected===null||selected>=current;refresh.disabled=false}}}
 prev.onclick=()=>load(selected-1);next.onclick=()=>load(selected+1);refresh.onclick=()=>load(selected);load(null);
}
function openFactionWar957(){
 if(fight7||onlineBusy91||!live7||!ready7)return;
 const online=!!window.onlineMode91,uid=online?window.ucOnline91.profile()?.id:null;if(online&&!uid)return;
 ++intelEpoch919;++rankEpoch915;++progressEpoch98;active81(0);$('radar8').hidden=true;
 const box=$('detail92');box.replaceChildren();const el=(tag,txt='',cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};
 const title=el('h2','Faction War'),art=el('div','','scene96 battle96'),status=el('p','','rankStatus915'),summary=el('div','','battleSummary952'),scope=el('select'),refresh=el('button','Aggiorna guerra'),controls=el('div','','rankTabs915'),bar=el('div','','warShare957'),list=el('div','','networkList954'),objective=el('div','','networkRow954');
 for(const [v,t] of (online?[['world','Mondiale'],['local','Zona 25 km'],['country','Nazionale']]:[['offline','Partita offline']])){const o=el('option',t);o.value=v;scope.append(o)}scope.setAttribute('aria-label','Area guerra');controls.append(scope,refresh);if(online){const season=el('button',document.documentElement.lang==='en'?'Seasonal war':'Guerra stagionale');season.translate=false;season.onclick=openSeason133;controls.append(season)}box.append(title,art,controls,status,summary,bar,list,objective);show92('detail92',true);
 let epoch=0;const valid=()=>list.isConnected&&panel92.open&&!box.hidden&&online===!!window.onlineMode91&&(!online||window.ucOnline91.profile()?.id===uid);
 function render(raw){if(!valid())return;const rows=teams.map((name,i)=>{const a=raw.find(x=>Number(x.faction)===i)||{};return {id:i,name,towers:Math.max(0,Number(a.towers)||0),agents:online?Math.max(0,Number(a.agents)||0):null,xp:scope.value==='world'?Math.max(0,Number(a.xp)||0):null}}).sort((a,b)=>b.towers-a.towers||a.id-b.id),total=rows.reduce((n,r)=>n+r.towers,0),mine=rows.find(r=>r.id===faction),leader=rows[0],leaders=rows.filter(r=>r.towers===leader.towers),rank=1+rows.filter(r=>r.towers>mine.towers).length;
 summary.replaceChildren();bar.replaceChildren();list.replaceChildren();objective.replaceChildren();
 for(const [n,v] of [['Torri totali',total],['Torri '+teams[faction],mine.towers],['Posizione fazione',total?'#'+rank:'—'],['Dominio',total?(100*mine.towers/total).toFixed(1)+'%':'0%']]){const cell=el('div');cell.append(el('strong',String(v)),el('small',n));summary.append(cell)}
 bar.setAttribute('aria-label','Distribuzione territoriale');for(const r of rows){const segment=el('div');segment.style.width=(total?100*r.towers/total:0)+'%';segment.style.background=colors[r.id];segment.title=r.name+' · '+r.towers+' torri';bar.append(segment)}
 list.append(el('h3',!total?'Nessun territorio conquistato':leaders.length>1?'Parità in testa: '+leaders.map(r=>r.name).join(' · '):'Fazione dominante: '+leader.name));
 for(const r of rows){const row=el('article','','networkRow954 warRow957');row.style.setProperty('--warColor',colors[r.id]);const head=el('div','','defenseHead955'),pct=total?100*r.towers/total:0,p=el('progress');p.max=100;p.value=pct;p.setAttribute('aria-label','Dominio '+r.name);head.append(el('strong','#'+(1+rows.filter(x=>x.towers>r.towers).length)+' '+r.name+(r.id===faction?' · Tu':'')),el('strong',pct.toFixed(1)+'%'));row.append(head,p,el('small',r.towers+' punti · '+r.towers+' torri'+(r.agents!==null?' · '+r.agents+' agenti':'')+(r.xp!==null?' · '+r.xp.toLocaleString('it-IT')+' XP':'')));list.append(row)}
 const above=rows.filter(r=>r.towers>mine.towers).at(-1);objective.append(el('h3','Obiettivo di fazione'),el('strong',above?'Supera '+above.name:total?(leaders.length>1?'Conquista il primato':'Mantieni il dominio'):'Conquista il primo territorio'),el('small',above?'Servono almeno '+(above.towers-mine.towers+1)+' torri aggiuntive, a punteggi avversari invariati.':'Espandi la rete conquistando settori adiacenti.'));const go=el('button','Apri Territory Network');go.onclick=()=>{openNetwork954();setBack185(openFactionWar957)};objective.append(go,el('small','Dominio territoriale: 1 torre controllata = 1 punto. I punti stagionali sono separati.'));
 }
 async function load(){const id=++epoch,area=scope.value;refresh.disabled=true;status.textContent='Sincronizzazione…';try{let raw;if(!online){raw=teams.map((_,i)=>({faction:i,towers:Object.values(state8.cells).filter(t=>t.owner===i).length}))}else if(area==='world'){raw=(await window.ucOnline91.rankings('territories')).factions}else{const c=atlas7.getCenter();raw=(await window.ucOnline91.geoRankings(area,c.lat,c.lng)).factions}if(!valid()||id!==epoch)return;status.textContent=online?'Online · '+(area==='world'?'Dominio mondiale':area==='local'?'Raggio 25 km dal centro mappa':'Dominio nazionale')+' · Torri attualmente controllate':'Offline · Solo torri salvate nella partita locale, non una guerra multiplayer';render(raw)}catch(e){if(valid()&&id===epoch){status.textContent='Dati non disponibili: '+e.message;summary.replaceChildren();bar.replaceChildren();list.replaceChildren();objective.replaceChildren()}}finally{if(id===epoch)refresh.disabled=false}}
 scope.onchange=load;refresh.onclick=load;load();
}
