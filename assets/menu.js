'use strict';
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
function show92(id){
 for(const name of panes92)$(name).hidden=name!==id&&name!=='appSettings85';
 $('settingsNav99').hidden=id!=='settings92';$('home92').hidden=page81===-1;$('resume99').hidden=page81===-1;$('prefs93').hidden=id==='settings92';
 $('back92').textContent='×';$('back92').setAttribute('aria-label','Chiudi pannello');
 const sheet=page81>=0&&live7;alignPanels12();panel92.classList.toggle('sheet100',sheet);if(!panel92.open){if(sheet)panel92.show();else panel92.showModal();}
 panel92.scrollTop=0;$('back92').focus({preventScroll:true});
}
function main92(){
 if(onlineBusy91){flash8('Attendi la conferma della conquista.');return}
 if(fight7){if(!confirm('Abbandonare la battaglia?'))return;end7('Battaglia interrotta.')}
 if(panel92.open)panel92.close();window.ucOnline91.cancel();
 if(live7)leave7();
 if(window.onlineMode91)window.closeOnline91();
 P6.hidden=old6.hidden=dock81.hidden=$('join81').hidden=$('clan81').hidden=true;
 page81=-1;launcher92.hidden=false;launcher92.scrollTop=0;
 settingsGPS92();
}
function onlinePanel92(i){
 if(i===2){openProgress98('core');return}
 if(i===3){openClan916();return}
 if(i===4){++progressEpoch98;show92('online90');return}
 const p=window.ucOnline91.profile();
 if(!p){main92();show92('online90');return}
 ++progressEpoch98;const box=$('detail92'), title=document.createElement('h2'), desc=document.createElement('p');
 title.textContent=names81[i]+' · Online';
 const towers=Object.values(state8.cells).filter(c=>c.owner===p.faction);
 desc.textContent=i===2?p.titanium+' Ti · '+p.xp+' XP · Livello '+p.level+'. I potenziamenti della base sono disponibili nella partita offline.':
 teams[p.faction]+' · '+towers.length+' torri alleate nella zona sincronizzata. I clan condivisi non sono ancora disponibili online.';
 const art=document.createElement('div');art.className='scene96 '+(i===2?'core96':'clan96');box.replaceChildren(title,art,desc);show92('detail92');
}
function enterOnline92(){
 if(!panel92.open||$('online90').hidden||!window.ucOnline91.profile())return;
 panel92.close();
 if(window.onlineMode91)return;
 settingsGPS92();launcher92.hidden=true;window.openOnline91();
}
$('net92').onclick=()=>{show92('online90');window.ucOnline91.resume()};
$('account92').onclick=()=>show92('online90');
$('solo92').onclick=()=>{launcher92.hidden=true;offline92()};
$('options92').onclick=settings93;
$('check92').onclick=()=>{$('options92').click();$('update85').click()};
$('back92').onclick=$('resume99').onclick=()=>panel92.close();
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
 window.ucOnline91.cancel();settingsGPS92();$('combatMode914').value=combatMode914();
 const inGame=page81>=0;
 $('online93').disabled=inGame&&window.onlineMode91;
 $('offline93').disabled=inGame&&!window.onlineMode91;
 $('account92').hidden=inGame&&!window.onlineMode91;
 $('mode93').textContent=inGame?'Modalità attuale · '+(window.onlineMode91?'Online':'Offline'):'Modalità di gioco';
 show92('settings92');
}
function switch93(net){
 if(fight7){if(!confirm('Abbandonare la battaglia?'))return;end7('Battaglia interrotta.')}
 if(onlineBusy91){$('appStatus85').textContent='Attendi la conferma della conquista.';return}
 main92();$(net?'net92':'solo92').click();
}
$('combatMode914').onchange=()=>{try{localStorage.setItem('uc.combat914',$('combatMode914').value)}catch{}};
$('prefs93').onclick=$('gear93').onclick=settings93;
$('online93').onclick=()=>switch93(true);
$('offline93').onclick=()=>switch93(false);
panel92.addEventListener('close',()=>{
 if(panel92.open)return;
 $('onlinePassword90').value='';window.ucOnline91.cancel();
 if(page81===-1&&$('join81').hidden)launcher92.hidden=false;
 else if(window.onlineMode91&&live7&&(page81>1||(page81===1&&$('radar8').hidden)))active81(0);
});
async function launch93(){
 settingsGPS92();
 let mode;
 try{mode=localStorage.getItem('uc.mode93')}catch{}
 if(window.authReturn93){launcher92.hidden=false;show92('online90');return}
 if(!mode&&window.ucOnline91.saved())mode='online';
 if((mode==='offline'||!mode)&&locked81())return offline92();
 if(mode!=='online'){main92();return}
 if(!window.ucOnline91.saved()){main92();$('net92').click();return}
 panel92.classList.add('loading93');
 show92('online90');
 try{await window.ucOnline91.resume()}
 finally{
  panel92.classList.remove('loading93');
  if(!window.onlineMode91&&page81===-1&&$('join81').hidden)launcher92.hidden=false;
 }
}
let progressBusy98=false,progressView98='',progressEpoch98=0;
function openProgress98(view){
 if(!window.onlineMode91||!window.ucOnline91.profile())return;
 active81(view==='core'?2:1);progressView98=view;const epoch=++progressEpoch98;
 const box=$('detail92');box.replaceChildren();const title=document.createElement('h2');title.textContent=view==='core'?'Nucleo · Online':'Missioni giornaliere · Online';box.append(title);
 const status=document.createElement('p');status.textContent='Sincronizzazione con il server…';box.append(status);show92('detail92');
 window.ucOnline91.progressionLoad().then(p=>{if(epoch===progressEpoch98&&window.onlineMode91&&panel92.open&&!box.hidden)renderProgress98(p)}).catch(e=>{status.textContent='Progressione non disponibile: '+e.message;const retry=document.createElement('button');retry.textContent='Riprova';retry.onclick=()=>openProgress98(view);box.append(retry)});
}
function renderProgress98(p){
 const box=$('detail92'),view=progressView98,epoch=progressEpoch98;
 box.replaceChildren();const title=document.createElement('h2');title.textContent=view==='core'?'Nucleo · Online':'Missioni giornaliere · Online';box.append(title);
 const art=document.createElement('div');art.className='scene96 '+(view==='core'?'core96':'battle96');box.append(art);
 const balance=document.createElement('p');balance.className='balance98';balance.textContent=p.titanium+' Ti · '+p.xp+' XP · LV '+p.level;box.append(balance);
 const status=document.createElement('p');status.setAttribute('role','status');
 const list=document.createElement('div');list.className='progress98';box.append(list,status);
 const create=(name,detail,level,label,disabled,fn)=>{
  const row=document.createElement('article'),h=document.createElement('strong'),sub=document.createElement('small'),bar=document.createElement('progress'),btn=document.createElement('button');
  h.textContent=name;sub.textContent=detail;bar.max=level[1];bar.value=level[0];btn.textContent=label;btn.disabled=disabled||progressBusy98;row.append(h,sub,bar,btn);list.append(row);
  btn.onclick=async()=>{if(progressBusy98||onlineBusy91)return;progressBusy98=true;for(const b of list.querySelectorAll('button'))b.disabled=true;status.textContent='Operazione in corso…';try{const next=await fn();if(epoch===progressEpoch98&&window.onlineMode91&&panel92.open&&!box.hidden){progressBusy98=false;renderProgress98(next)}if(window.onlineMode91)read7()}catch(e){status.textContent=e.message;btn.disabled=false}finally{progressBusy98=false;if(epoch===progressEpoch98&&panel92.open&&!box.hidden&&status.isConnected){const retry=document.createElement('button');retry.textContent='Sincronizza';retry.onclick=()=>openProgress98(view);box.append(retry)}}};
 };
 if(view==='core'){
  ['Estrattore','Scudo','Radar'].forEach((name,i)=>{const lv=p.levels[i],cost=[0,120,200,320,0][lv],effect=[(60+20*lv)+' Ti per conquista',(5+lv)+' impulsi per sfida',(10+1.5*lv).toLocaleString('it')+'% di aggancio'][i];create(name+' · LV '+lv,effect+(i?' · Bonus attivo in battaglia':''),[lv,4],lv===4?'MAX':'Potenzia · '+cost+' Ti',lv===4||p.titanium<cost,()=>window.ucOnline91.upgrade(['extractor','shield','radar'][i]))});
 }else{
  for(const [id,n,reward] of [['capture3',3,100],['capture5',5,200]]){const claimed=p.claims.includes(id);create('Conquista '+n+' settori',Math.min(p.captures,n)+' / '+n+' · '+reward+' Ti',[Math.min(p.captures,n),n],claimed?'Riscattata':'Riscatta '+reward+' Ti',claimed||p.captures<n,()=>window.ucOnline91.claim(id))}
  const note=document.createElement('small');note.textContent='Rinnovo a mezzanotte UTC · '+p.day;box.append(note);
 }
 const other=document.createElement('button');other.textContent=view==='core'?'Missioni giornaliere':'Nucleo';other.onclick=()=>openProgress98(view==='core'?'missions':'core');box.append(other);
}
let rankView915='agents',rankSort915='xp',rankEpoch915=0;
function openRankings915(){
 if(!window.onlineMode91||!window.ucOnline91.profile())return;
 ++progressEpoch98;active81(3);const epoch=++rankEpoch915,box=$('detail92');
 box.replaceChildren();
 const el=(tag,txt,cls)=>{const node=document.createElement(tag);if(txt!==undefined)node.textContent=txt;if(cls)node.className=cls;return node};
 hub916(box,true);
 const tabs=el('div',undefined,'rankTabs915');
 for(const [id,label] of [['agents','Agenti'],['factions','Fazioni']]){const b=el('button',label);b.type='button';b.setAttribute('aria-pressed',String(rankView915===id));b.onclick=()=>{rankView915=id;openRankings915()};tabs.append(b)}
 box.append(tabs);
 if(rankView915==='agents'){const sort=el('div',undefined,'rankTabs915 rankSort915');for(const [id,label] of [['xp','Per XP'],['territories','Per torri']]){const b=el('button',label);b.type='button';b.setAttribute('aria-pressed',String(rankSort915===id));b.onclick=()=>{rankSort915=id;openRankings915()};sort.append(b)}box.append(sort)}
 const status=el('p','Sincronizzazione classifica mondiale…','rankStatus915');status.setAttribute('role','status');
 const content=el('div',undefined,'rankList915');box.append(status,content);
 const reload=el('button','Aggiorna classifiche','rankReload915');reload.type='button';reload.onclick=openRankings915;box.append(reload);
 const valid=()=>epoch===rankEpoch915&&window.onlineMode91&&panel92.open&&!box.hidden&&page81===3&&content.isConnected;
 const fmt=n=>Number(n||0).toLocaleString('it-IT');
 function agent(a){const row=el('article',undefined,'rankRow915'+(a.is_me?' rankMe915':''));row.style.setProperty('--rankColor',colors[a.faction]||'#b9d1df');const pos=el('strong','#'+fmt(a.position),'rankPos915');const who=el('div',undefined,'rankWho915');who.append(el('strong',safe916(a.agent_name)+(a.is_me?' · Tu':'')),el('small',(teams[a.faction]||'—')+' · LV '+fmt(a.level)));const score=el('div',undefined,'rankScore915');score.append(el('strong',fmt(rankSort915==='xp'?a.xp:a.towers)+(rankSort915==='xp'?' XP':' torri')),el('small',fmt(rankSort915==='xp'?a.towers:a.xp)+(rankSort915==='xp'?' torri':' XP')));row.append(pos,who,score);return row}
 show92('detail92');
 window.ucOnline91.rankings(rankSort915).then(r=>{
 if(!valid())return;status.textContent=fmt(r.total_agents)+' agenti · '+fmt(r.total_territories)+' territori conquistati';
 if(rankView915==='agents'){content.append(el('h3','La tua posizione'),agent(r.me),el('h3','Top 50 mondiale'));for(const a of r.agents)content.append(agent(a));if(!r.agents.length)content.append(el('p','Nessun agente in classifica.'))}
 else {content.append(el('h3','Dominio delle fazioni'));r.factions.forEach((f,i)=>{const row=el('article',undefined,'rankFaction915');row.style.setProperty('--rankColor',colors[f.faction]||'#b9d1df');const top=el('div',undefined,'rankFactionHead915');top.append(el('strong',(i+1)+'. '+(teams[f.faction]||'—')),el('strong',fmt(f.share)+'%'));const bar=el('progress');bar.max=100;bar.value=Math.max(0,Math.min(100,Number(f.share)||0));row.append(top,bar,el('small',fmt(f.towers)+' torri · '+fmt(f.agents)+' agenti · '+fmt(f.xp)+' XP'));content.append(row)});content.append(el('small','Percentuali calcolate sui territori conquistati, non sulla superficie mondiale.'))}
 if(r.updated_at){const d=new Date(r.updated_at);if(!isNaN(d.getTime()))content.append(el('small','Aggiornato: '+d.toLocaleString('it-IT')))}
 }).catch(e=>{if(valid())status.textContent='Classifiche non disponibili. Riprova.'});
}
launch93().catch(e=>{console.error(e);launcher92.hidden=false;if(panel92.open)panel92.close()});
function emblem916(node,global=false){
 const id=global?'net916':node.closest('#clan81')?'local916':'hub916';
 node.className='emblem916';
 node.setAttribute('role','img');node.setAttribute('aria-label',global?'Rete mondiale olografica':'Stemma del clan nel centro di comando');
 let lines='';
 for(let i=0;i<15;i++)lines+='<path d="M320 137L'+(i*75-205)+' 220"/>';
 for(let y of [146,151,159,172,191,217])lines+='<path d="M0 '+y+'H640"/>';
 const metal='url(#'+id+'m)',aura='url(#'+id+'a)';
 node.innerHTML=`<svg viewBox="0 0 640 220" aria-hidden="true">
 <defs>
 <radialGradient id="${id}a"><stop stop-color="currentColor" stop-opacity=".65"/><stop offset="1" stop-color="#081124" stop-opacity="0"/></radialGradient>
 <linearGradient id="${id}m" x2=".8" y2="1"><stop stop-color="#e0fcff"/><stop offset=".23" stop-color="#465b85"/><stop offset=".45" stop-color="#121631"/><stop offset=".71" stop-color="currentColor"/><stop offset="1" stop-color="#273856"/></linearGradient>
 <pattern id="${id}p" width="48" height="28" patternUnits="userSpaceOnUse"><path d="M0 0h8l8 14-8 14H0M16 14h16l8-14h8M32 14l8 14h8" stroke="#90dfff" opacity=".18" fill="none"/></pattern>
 </defs>
 <path fill="#050d20" d="M0 0H640V220H0Z"/><path fill="url(#${id}p)" d="M0 0H640V140H0Z"/>
 <ellipse cx="320" cy="112" rx="320" ry="185" fill="${aura}"/>
 <g stroke="#62eaff" opacity=".28">${lines}</g>
 ${[0,1].map(i=>`<g transform="translate(${i*640} 0) scale(${i?-1:1} 1)">
 <path d="M0 0h95l59 52v85L0 210" fill="#0b1830" stroke="#50648d" stroke-width="3"/>
 <path d="M0 23h80l47 40v50L0 156Z" fill="#09253e" stroke="#32dfff"/>
 <path d="M0 43l95 22m-95 1 95 11M0 115l90-17" stroke="#6bdeff" stroke-width="4" stroke-dasharray="17 6 2 4"/>
 <path d="M102 0l65 53v71l-28 25M15 210l115-52" stroke="currentColor" stroke-width="5" fill="none" class="lit916"/>
 <path d="M180 63h25l23-23h22M179 106h59l24 26" stroke="#52e9ff" fill="none"/><circle cx="181" cy="63" r="4" fill="white"/></g>`).join('')}
 <ellipse cx="320" cy="190" rx="143" ry="21" fill="#070e24" stroke="${metal}" stroke-width="7"/>
 <ellipse cx="320" cy="187" rx="112" ry="14" fill="${aura}" stroke="#62eaff" stroke-width="2" class="lit916"/>
 <g class="float916">${global?`<g transform="rotate(-14 320 100)" stroke="#59e9ff" fill="none">
 <circle cx="320" cy="100" r="83" fill="#101840" stroke-width="3" class="lit916"/>
 <circle cx="320" cy="100" r="82" fill="${aura}"/>
 <g opacity=".6"><ellipse cx="320" cy="100" rx="40" ry="83"/><ellipse cx="320" cy="100" rx="69" ry="83"/>
 <path d="M237 100h166M249 57q71 27 142 0M249 143q71-27 142 0M320 17v166"/></g>
 <path fill="#75fafa" opacity=".85" d="M254 58l27-23 27 7-6 14-14 3-13 22 17 20 18 5 5 12-15 17-11 20-2-29-8-16 5-9-21-19ZM317 83l20-11 13 10 5 19 13 3-19 24-12 15-6-25-16-9ZM316 70l14-26 30 1 26 23-8 11-11-3-7 17-12-23-14-6Z"/>
 <ellipse cx="320" cy="100" rx="124" ry="25" stroke="#db9dff" stroke-width="2"/>
 <path d="M275 81Q300 15 337 84Q367 18 378 78M337 84Q327 138 291 115" stroke="white" stroke-width="2"/>
 ${[[275,81],[337,84],[378,78],[291,115]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="white" class="lit916"/>`).join('')}</g>`:`
 <path d="M320 13l82 29-8 71-22 33-52 33-52-33-22-33-8-71Z" fill="${metal}" stroke="#c2dbff" stroke-width="2"/>
 <path d="M320 25l69 25-8 59-18 28-43 29-43-29-18-28-8-59Z" fill="#090d28" stroke="currentColor" stroke-width="3" class="lit916"/>
 <path d="M320 29v132l-41-27-17-26-8-55Z" fill="#27244e"/>
 <path d="M270 65l50 23 50-23-50 67Z" fill="${metal}" stroke="#80eeff" stroke-width="2"/>
 <path d="M320 43l18 20-18 14-18-14Z" fill="currentColor" stroke="white" class="lit916"/>
 <path d="M284 108l36 32 36-32" stroke="currentColor" stroke-width="5" fill="none" class="lit916"/>`}</g></svg>`;
}
emblem916(document.querySelector('#clan81 .clan96'));
function hub916(box,ranking){
 const tabs=document.createElement('div');tabs.className='rankTabs915 hub916';
 for(const [label,selected,action] of [['Clan',!ranking,openClan916],['Classifiche',ranking,openRankings915]]){
  const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',String(selected));b.onclick=action;tabs.append(b);
 }
 const art=document.createElement('div');box.replaceChildren(tabs,art);emblem916(art,ranking);
}
function openClan916(){
 if(!window.onlineMode91||!window.ucOnline91.profile())return;
 ++progressEpoch98;active81(3);const epoch=++rankEpoch915,box=$('detail92');
 hub916(box,false);
 const add=(parent,tag,text='',cls='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el};
 const body=add(box,'div','','body916'),status=add(box,'p','','rankStatus915');status.setAttribute('role','status');
 const button=(parent,label,fn)=>{const b=add(parent,'button',label);b.type='button';b.onclick=fn;return b};
 show92('detail92');
 const valid=()=>epoch===rankEpoch915&&window.onlineMode91&&panel92.open&&!box.hidden&&page81===3&&body.isConnected;
 function form(create){
  body.replaceChildren();status.textContent='';
  const tabs=add(body,'div','','rankTabs915');
  for(const [label,v] of [['Crea clan',true],['Entra con tag',false]])button(tabs,label,()=>form(v)).setAttribute('aria-pressed',String(create===v));
  const f=add(body,'form');
  function input(label,example,max){
   const el=add(add(f,'label',label),'input');el.maxLength=max;el.placeholder=example;el.required=true;el.autocomplete='off';return el
  }
  const name=create?input('Nome del clan','Nebula',24):null,tag=input('Tag · 2–5 lettere o numeri','NBL',5);
  tag.autocapitalize='characters';tag.style.textTransform='uppercase';
  add(f,'small',create?'Sarai il leader. Chi conosce il tag potrà entrare.':'Inserisci il tag condiviso dal leader.');
  add(f,'button',create?'Fonda il clan':'Entra nel clan','primary916').type='submit';
  f.onsubmit=e=>{e.preventDefault();const n=name?.value.trim()||'',t=tag.value.trim().toUpperCase();
   if(create&&!/^[\p{L}\p{N} _-]{3,24}$/u.test(n))return status.textContent='Usa da 3 a 24 caratteri, senza dati personali.';
   if(!/^[A-Z0-9]{2,5}$/.test(t))return status.textContent='Usa 2–5 lettere A–Z o numeri.';
   run(create?'create':'join',n,t)};
 }
 function render(c){
  body.replaceChildren();status.textContent='';
  if(!c.tag)return form(true);
  add(body,'h2','['+c.tag+'] '+c.name);
  add(body,'p',(c.leader?'Leader':'Membro')+' · '+c.members.length+' '+(c.members.length===1?'agente':'agenti'));
  for(const m of c.members){
   const row=add(body,'div','','member916');
   const who=add(row,'strong',safe916(m.name)+(m.me?' · Tu':''));who.style.color=colors[m.faction]||'white';
   add(row,'small',m.leader?'Leader':'Membro');
  }
  add(body,'p','Condividi il tag '+c.tag+' per far entrare altri agenti.');
  button(body,'Aggiorna membri',()=>run());
  if(!c.leader)button(body,'Lascia clan',()=>{if(confirm('Vuoi lasciare il clan?'))run('leave')});
 }
 async function run(action='read',name='',tag=''){
  status.textContent='Sincronizzazione…';body.querySelectorAll('button,input').forEach(el=>el.disabled=true);
  try{const c=await window.ucOnline91.clan(action,name,tag);if(valid())render(c)}
  catch(e){if(!valid())return;
   const messages={tag_taken:'Tag già in uso.',unknown_tag:'Nessun clan con questo tag.',invalid_name:'Nome non valido.',already_member:'Fai già parte di un clan. Aggiorna i dati.'};
   status.textContent=e.status===404?'Servizio clan in attesa di attivazione. Le classifiche restano disponibili.':messages[e.message]||'Sincronizzazione non riuscita. Riprova.';
   body.querySelectorAll('button,input').forEach(el=>el.disabled=false);
   if(!body.querySelector('.retry916'))button(body,'Aggiorna dati',openClan916).className='retry916';
  }
 }
 run();
}
function safe916(value){return /^[\p{L}\p{N} ._-]{1,18}$/u.test(value)?value:'Agente'}
