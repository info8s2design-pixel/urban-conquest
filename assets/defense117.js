window.shopConfirm176=function({name,level=0,fee,balance,detail,valid=()=>true,accept,warning,verb,tower=false}){
 if(document.getElementById('shopConfirm176')||!valid())return Promise.resolve(false);
 return new Promise(resolve=>{
 const en=document.documentElement.lang==='en',tr=(it,eng)=>en?eng:it;
 const money=n=>Number(n).toLocaleString(en?'en-US':'it-IT')+' Ti';
 const dlg=document.createElement('dialog');dlg.id='shopConfirm176';
 dlg.setAttribute('aria-labelledby','title176');
 const add=(tag,txt,cls='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=txt;dlg.append(el);return el};
 if(warning)dlg.className='warn177';
 add('div',warning?tr('ATTENZIONE','WARNING'):(tower?tr('TORRE · ','TOWER · '):tr('ARSENALE · ','ARSENAL · '))+(level?tr('POTENZIAMENTO','UPGRADE'):tr('ACQUISTO','PURCHASE')),'cap176');
 if(tower){
  const emblem=add('div','','spire177');
  emblem.innerHTML='<svg viewBox="0 0 96 76" width="92" height="72" aria-hidden="true"><defs><linearGradient id="steel177"><stop stop-color="#29324b"/><stop offset=".4" stop-color="#b3c2d5"/><stop offset=".55" stop-color="#526077"/><stop offset="1" stop-color="#151a28"/></linearGradient></defs><g stroke="currentColor" fill="#080d19"><ellipse cx="48" cy="63" rx="43" ry="9"/><ellipse cx="48" cy="60" rx="34" ry="7"/><path fill="url(#steel177)" d="M21 60L34 44 38 17 45 9 48 2 51 9 58 17 62 44 75 60 48 65Z"/><path d="M37 58L43 38 48 8 53 38 59 58 48 61Z"/><ellipse cx="48" cy="26" rx="28" ry="5" fill="none"/><path fill="currentColor" d="M48 26L52 44 48 54 44 44Z"/></g></svg>'
 }
 add('h2',name).id='title176';
 if(warning)add('p',warning,'detail176');
 if(level){
  add('p',tr('Dal livello ','From level ')+level+tr(' al livello ',' to level ')+(level+1),'level176');
  if(detail)add('p',detail,'detail176')
 }
 if(!warning)for(const [label,value] of [[tr('Saldo attuale','Current balance'),balance],[tr('Costo','Cost'),fee],[tr('Saldo dopo la conferma','Remaining balance'),balance-fee]]){
  const row=add('div','','row176'),num=document.createElement('strong');num.textContent=money(value);row.append(label,num)
 }
 const cancel=add('button',tr('Annulla','Cancel'),'cancel176');
 const ok=add('button',verb||(level?tr('Potenzia','Upgrade'):tr('Acquista','Buy'))+' · '+money(fee),'ok176');
 cancel.type=ok.type='button';cancel.autofocus=true;
 let done=false;
 function finish(yes){
  if(done)return;done=true;dlg.close();dlg.remove();
  const proceed=!!(yes&&valid());resolve(proceed);if(proceed)accept?.()
 }
 ok.disabled=!warning&&!(balance>=fee&&fee>=0);
 cancel.onclick=()=>finish(false);ok.onclick=()=>finish(true);
 dlg.oncancel=e=>{e.preventDefault();finish(false)};
 dlg.onclose=()=>{done=true;resolve(false);dlg.remove()};
 dlg.onkeydown=e=>e.stopPropagation();
 document.body.append(dlg);dlg.showModal()
 })
};
window.ask177=(name,warning,verb,valid)=>window.shopConfirm176({name,warning,verb,valid});
window.tr177=(it,en)=>document.documentElement.lang==='en'?en:it;
window.leaveBattle177=async next=>{
 const current=fight7;
 if(await ask177(tr177('Abbandonare la battaglia?','Leave battle?'),tr177('Lo scontro in corso verrà interrotto.','Your current battle will end.'),tr177('Abbandona','Leave battle'),()=>!!current&&fight7===current&&!onlineBusy91)){
  end7('Battaglia interrotta.');next()
 }
};
window.towerConfirm177=(level,fee,balance)=>shopConfirm176({tower:true,name:tr177('Torre ','Tower · ')+teams[faction],level,fee,balance,detail:tr177('Difesa base · Colpi necessari per espugnarla ','Base defense · Hits required to capture ')+(level+2)+' → '+(level+3)});

window.ucDefense117=(()=>{
 const tr=(it,en)=>document.documentElement.lang==='en'?en:it;
 const catalog={
  energy_barrier:['Energy Barrier',600,50,'Assorbimento','Absorption'],
  defense_turret:['Defense Turret',1200,10,'Mira avversaria ogni terzo colpo','Enemy aim every third shot'],
  emp_jammer:['EMP Jammer',1800,6,'Mira avversaria','Enemy aim'],
  regeneration_core:['Regeneration Core',2500,15,'Ripristino tra impulsi','Recovery between shots'],
  guardian_drone:['Guardian Drone',3500,70,'Intercettazione automatica','Automatic interception'],
  aegis_fortress:['Aegis Fortress',5000,90,'Scudo avanzato','Advanced shield']
 };
 const cost=[0,500,750,1250,2000],roman=['','I','II','III','IV','V'];
 const value=(id,lv)=>lv?catalog[id][2]*(9+lv)/10:0;
 const stats=(id,lv)=>{const x=catalog[id];return tr(x[3],x[4])+' '+(x[2]<=10?'−':'+')+value(id,lv).toLocaleString(tr('it','en'))+'%'};
 const from=units=>Object.fromEntries(units.map(x=>[x.kind,x.lv]));
 const shield=(s,cap=3000)=>Math.min(cap,['energy_barrier','guardian_drone','aegis_fortress'].reduce((n,id)=>n+Math.round(value(id,s[id])*10),0));
 const factor=g=>{const s=g?.def117||{};return 1-Math.min(20,value('emp_jammer',s.emp_jammer)+((g.initial116-g.n+1)%3===0?value('defense_turret',s.defense_turret):0))/100};
 const msg=id=>({
 attack:tr('Torre sotto attacco','Tower under attack'),shield:tr('Scudo danneggiato','Shield damaged'),breach:tr('Difese compromesse','Defenses breached'),lost:tr('Torre persa · unità recuperate','Tower lost · units returned'),weak:tr('Torre vulnerabile','Vulnerable tower'),
 proximity118:tr('Raggiungi la torre con GPS valido.','Reach the tower with a valid GPS fix.'),busy117:tr('Battaglia attiva. Riprova dopo lo scontro.','Active battle. Retry afterwards.'),funds117:tr('Titanio insufficiente','Insufficient titanium'),owner117:tr('Permesso negato','Permission denied'),full117:tr('Slot esauriti','No slots left'),level117:tr('Livello cambiato o massimo','Level changed or maximum reached'),detach117:tr('Rimuovi prima il dispositivo','Remove the device first'),tower117:tr('Torre non disponibile','Tower unavailable')
 })[id]||tr('Operazione non confermata. Aggiorna.','Action unconfirmed. Refresh.');
 function local({a,k,u,item,expected,prev}){
  const units=structuredClone(d.units117||[]),t=state8.cells[k],mine=t?.owner===faction,unit=units.find(x=>x.id===u);
  let price=0;
  if(a!=='read'){
   if(fight7)throw Error('busy117');
   if(a==='buy'&&catalog[item]&&!unit){price=catalog[item][1];units.push({id:u,kind:item,lv:1,own:true,sector:null})}
   else if(a==='upgrade'&&unit&&!unit.sector&&expected===unit.lv&&expected<5){price=cost[unit.lv++]}
   else if(a==='remove'&&mine&&unit?.sector===k)unit.sector=null;
   else if(a==='install'&&mine&&unit&&!unit.sector){
    if(prev){const old=units.find(x=>x.id===prev&&x.sector===k);if(!old)throw Error('tower117');old.sector=null}
    const here=units.filter(x=>x.sector===k);
    if(here.length>=Math.min(t.level,5)||here.some(x=>x.kind===unit.kind))throw Error('full117');
    unit.sector=k
   }else throw Error('owner117');
   if(price>d.ti)throw Error('funds117');
   const next={...d,ti:d.ti-price,units117:units};
   localStorage.setItem('uc.fort07',JSON.stringify(next));Object.assign(d,next)
  }
  const summary={};for(const [id,x] of Object.entries(state8.cells))if(x.owner===faction)summary[id]=[x.level,units.filter(v=>v.sector===id).length];
  return {units,titanium:d.ti,allow:mine,mine,level:t?.level,summary,alerts:[]}
 }
 const current=()=>{if(typeof fresh7!=='function'||!fresh7())return null;const k=key8(fix7.xy);return window.onlineMode91?k:(state8.cells[k]?.owner===faction?k:null)};
 const onsite=a=>['install','remove','open','close'].includes(a);
 const call=async args=>{if(onsite(args.a)&&(!args.k||args.k!==current()))throw Error('proximity118');return window.onlineMode91?ucOnline91.defenses117(args,onsite(args.a)?fix913():null):local(args)};
 const place=k=>state8.cells[k]?.name&&!String(state8.cells[k].name).includes(k)?state8.cells[k].name:tr('Torre territoriale','Territorial tower');
 const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
 const button=(label,fn,disabled=false)=>{const b=el('button',label);b.type='button';b.disabled=disabled;b.onclick=fn;return b};
 const meter122=lv=>{const m=el('div','','shopMeter116');for(let i=1;i<=5;i++){const mark=el('i');mark.dataset.on=String(i<=lv);m.append(mark)}return m};
 const image=id=>{const i=el('img');i.src='./assets/tower-defense-117-assets/'+id+'-'+teams[faction].toLowerCase()+'.webp';i.alt=catalog[id][0];return i};
 function range(host){
  const select=el('select');select.setAttribute('aria-label',tr('Difesa da simulare','Defense preview'));select.add(new Option(tr('Nessuna difesa','No defense'),''));
  for(const [id,[name]] of Object.entries(catalog))select.add(new Option(name,id));
  const preview=el('div','','arsenalArt973');preview.hidden=true;
  select.onchange=()=>{preview.hidden=!select.value;if(select.value)preview.replaceChildren(image(select.value))};
  host.append(select,preview);return select
 }
 function mount(shell,towerKey=null){
  const root=el('div','','def117');root.hidden=true;shell.append(root);const feedback=el('p','','defFeedback124');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
  let k=towerKey===current()?towerKey:null,prev=null,busy=false,tab='',state;
  const online=!!window.onlineMode91,who=online&&ucOnline91.profile()?.id;
  const valid=()=>root.isConnected&&(towerKey?shell.open:($('panel92').open&&!$('detail92').hidden))&&online===!!window.onlineMode91&&(!online||who===ucOnline91.profile()?.id);
  let lastGPS='',pendingTab=false;const gpsKey=()=>[faction,current(),gpsBlock94()].join('|');
  async function run(a='read',u=null,item=null,expected=null){
   if(busy||!valid())return;if(onsite(a)&&(!towerKey||towerKey!==current()||goal7?.sector!==towerKey||!shell.open)){feedback.textContent=msg('proximity118');return}busy=true;root.setAttribute('aria-busy','true');root.inert=true;feedback.textContent=tr('Operazione in corso…','Working…');if(!feedback.isConnected)root.prepend(feedback);if(a==='read'){const next=towerKey===current()?towerKey:null;if(next!==k){prev=null;selected=null;choosing=false}k=next;lastGPS=gpsKey();}
   try{
    let r;try{r=await call({a,k:onsite(a)||a==='read'?k:null,u,item,expected,prev})}catch(e){if(a!=='read'||e.message!=='tower117')throw e;r=await call({a:'read'});}if(!valid())return;
    if(a==='buy'||a==='upgrade'){k=towerKey===current()?towerKey:null;state=k?await call({a:'read',k}).catch(e=>{if(e.message==='tower117')return r;throw e}):r;if(!valid())return;}else state=r;if(a!=='read'){prev=null;selected=null;choosing=false}const balance=shell.querySelector('.meta116 strong');if(balance)balance.textContent='◆ '+r.titanium+' Ti';feedback.textContent=({buy:tr('Difesa acquistata','Defense purchased'),upgrade:tr('Difesa potenziata','Defense upgraded'),install:tr('Difesa assegnata alla torre','Defense assigned to tower'),remove:tr('Difesa riportata nell’inventario','Defense returned to inventory'),open:tr('Supporto clan attivato','Clan support enabled'),close:tr('Supporto clan disattivato','Clan support disabled')})[a]||'';draw()
   }catch(e){if(valid()){if(state){if(a==='read'||onsite(a)){k=null;state={...state,allow:false,mine:false};lastGPS=''}feedback.textContent=msg(e.message);draw();root.prepend(button(tr('Aggiorna','Refresh'),()=>run()))}else root.replaceChildren(el('p',msg(e.message)),button(tr('Aggiorna','Refresh'),()=>{k=null;run()}))}}
   finally{root.inert=false;root.removeAttribute('aria-busy');busy=false;if(pendingTab){pendingTab=false;if(!root.hidden&&valid())run()}}
  }
  let view=towerKey?'tower':'shop',choosing=false,selected=null;
  const descriptions={
   energy_barrier:['Assorbe parte degli attacchi.','Absorbs part of incoming attacks.'],
   defense_turret:['Disturba la mira ogni terzo colpo.','Disrupts aim every third shot.'],
   emp_jammer:['Riduce la precisione del nemico.','Reduces enemy aim accuracy.'],
   regeneration_core:['Ripristina protezione durante lo scontro.','Restores protection during combat.'],
   guardian_drone:['Intercetta gli attacchi in arrivo.','Intercepts incoming attacks.'],
   aegis_fortress:['Fornisce uno scudo avanzato.','Provides an advanced shield.']
  };
  const towerBack185=towerKey?shell.querySelector('.towerBack185'):null;
  if(towerBack185)towerBack185.onclick=()=>{
   if(busy)return;
   if(choosing){choosing=false;prev=null}else selected=null;
   draw();
  };
  function draw(){
   if(towerBack185)towerBack185.hidden=!choosing&&!selected;
   const {units,summary,alerts,allow,mine,level,titanium}=state;
   root.replaceChildren(feedback);
   const here=units.filter(x=>k&&x.sector===k),slots=Math.min(5,level||0),localOK=!!(towerKey&&k===towerKey&&allow&&current()===k&&goal7?.sector===k&&shell.open&&!fight7);
   const free=units.filter(x=>x.own&&!x.sector);
   const gps=el('small',gpsBlock94()||(tr('GPS valido','Valid GPS')+' · ±'+Math.ceil(fix7.acc)+' m'),'gpsStatus119');gps.style.color=fresh7()?'#49fa94':'#facc15';
   if(view==='tower'){
    const header=el('div','','defHeader121');header.append(el('strong',tr('Torre nel settore attuale','Tower in current sector')),gps,button(tr('Aggiorna posizione','Refresh position'),()=>run()));root.append(header);
    if(!localOK)root.append(el('p',tr('Rientra nel poligono della torre con GPS valido per gestire le difese.','Return to the tower sector with a valid GPS fix to manage defenses.')));
    else{
     const net=bonus970(k)?.defense||0;
     root.append(el('strong',teams[faction]+' · LV '+level));
     const metrics=el('div','','defMetrics121');
     for(const [label,val] of [[tr('Slot occupati','Occupied slots'),here.length+'/'+slots],[tr('Slot liberi','Free slots'),String(Math.max(0,slots-here.length))],[tr('Rete','Network'),net+'%']]){const m=el('div');m.append(el('small',label),el('strong',val));metrics.append(m)}root.append(metrics);
     root.append(el('small',tr('Resistenza ','Resistance ')+(2+level+shield(from(here))/1000).toFixed(2)));
     const grid=el('div','','defSlots121');
     for(let i=0;i<5;i++){
      const x=here[i],b=button('',()=>{if(x){selected=x.id;choosing=false;prev=null}else{selected=null;prev=null;choosing=true}draw()},i>=slots);
      b.className='defSlot121';b.dataset.slot=String(i+1);
      if(x)b.append(image(x.kind),el('strong',catalog[x.kind][0]),el('small','LV '+roman[x.lv]));
      else b.append(el('strong',i<slots?'+':'–'),el('small',i<slots?tr('Slot libero','Free slot'):tr('Bloccato','Locked')));
      grid.append(b)
     }root.append(grid);
     if(here.length<slots)root.append(button(tr('+ Installa una difesa','+ Install a defense'),()=>{choosing=true;prev=null;selected=null;draw()}));
     const chosen=here.find(x=>x.id===selected);
     if(chosen){const actions=el('div','','defHeader121');actions.append(el('strong',catalog[chosen.kind][0]),el('small',stats(chosen.kind,chosen.lv)));if(mine||chosen.own)actions.append(button(tr('Rimuovi','Remove'),async()=>{if(await ask177(catalog[chosen.kind][0],tr('Rimuovere questa difesa dalla torre?','Remove this defense from the tower?'),tr('Rimuovi','Remove'),valid))run('remove',chosen.id)}),button(tr('Sostituisci','Replace'),()=>{prev=chosen.id;choosing=true;draw()}));actions.append(button(tr('Chiudi','Close'),()=>{selected=null;choosing=false;prev=null;draw()}));root.append(actions)}
     if(choosing){const picker=el('div','','defPicker121');picker.append(el('strong',tr('Scegli dall’inventario','Choose from inventory')));const eligible=free.filter(x=>!here.some(y=>y.kind===x.kind&&y.id!==prev));if(!eligible.length)picker.append(el('p',free.length?tr('Le difese disponibili sono già presenti sulla torre.','Available defense types are already installed on this tower.'):tr('Nessuna difesa libera. Acquistane una nello Shop oppure rimuovine una da una torre.','No spare defenses. Buy one in the Shop or remove one from a tower.')),button(tr('Chiudi','Close'),()=>shell.close()));for(const x of eligible){const b=button('',()=>run('install',x.id),!prev&&here.length>=slots);b.append(image(x.kind),el('strong',catalog[x.kind][0]+' · '+roman[x.lv]),el('small',stats(x.kind,x.lv)));picker.append(b)}picker.append(button(tr('Annulla','Cancel'),()=>{choosing=false;prev=null;draw()}));root.append(picker)}
     if(online&&mine)root.append(button(state.open?tr('Supporto clan: attivo · Disattiva','Clan support: on · Disable'):tr('Supporto clan: disattivo · Attiva','Clan support: off · Enable'),()=>run(state.open?'close':'open')));
     const tip=el('aside','','defHeader121');tip.append(el('strong','TACTICAL ASSISTANT'),el('small',here.length===slots?tr('Tutti gli slot sono occupati.','All slots are occupied.'):tr('Hai '+(slots-here.length)+' slot liberi. Combina scudo, disturbo e ripristino.','You have '+(slots-here.length)+' free slots. Combine shielding, jamming and recovery.')));root.append(tip)
    }
    for(const [,type,key] of alerts.slice(0,4))root.append(el('small',msg(type)+' · '+place(key)));
    return
   }
   const grid=el('div','','arsenalGrid973 defCards122');root.append(grid);
   if(view==='inventory'&&!units.some(x=>x.own))root.append(el('p',tr('Inventario vuoto. Acquista una difesa nello Shop.','Empty inventory. Buy a defense in the Shop.')));
   for(const [id,[name,price]] of Object.entries(catalog)){
    const own=units.filter(x=>x.own&&x.kind===id);if(view==='inventory'&&!own.length)continue;
    const card=el('article','','arsenalCard973');card.dataset.defense=id;card.dataset.active=String(own.some(x=>x.sector));
    const art=el('div','','arsenalArt973');art.append(image(id));card.append(el('small',tr('DIFESA','DEFENSE'),'arsenalType973'),art,el('strong',name+' ×'+own.length));if(view==='shop')card.append(el('small',tr('Livello iniziale I / V','Starting level I / V'),'shopLevel116'),meter122(1),el('small',tr(...descriptions[id])),el('small',stats(id,1)));
    if(view==='shop'){card.append(button(tr('Acquista','Buy')+' · '+price+' Ti',()=>{window.shopConfirm176({name,fee:price,balance:titanium,valid,accept:()=>run('buy',crypto.randomUUID(),id)})},titanium<price));if(titanium<price)card.append(el('small',tr('Mancano ','Need ')+(price-titanium)+' Ti','defShort124'))}
    else for(const x of own){card.append(el('small',tr('Livello ','Level ')+roman[x.lv]+' / V','shopLevel116'),meter122(x.lv),el('small',stats(id,x.lv)),el('small',x.sector?tr('Installato','Installed')+' · '+place(x.sector):tr('Disponibile','Available')));if(x.sector&&x.lv<5)card.append(el('small',tr('Rimuovi dalla torre per potenziare','Remove from tower to upgrade')));if(!x.sector&&x.lv<5)card.append(button(tr('Potenzia','Upgrade')+' · '+cost[x.lv]+' Ti',()=>{window.shopConfirm176({name,level:x.lv,fee:cost[x.lv],balance:titanium,detail:stats(id,x.lv+1),valid,accept:()=>run('upgrade',x.id,null,x.lv)})},titanium<cost[x.lv]));}
    grid.append(card)
   }
  }
  const timer=setInterval(()=>{if(!root.isConnected||!valid()){clearInterval(timer);return}if(document.hidden||root.hidden||busy||!towerKey)return;if(!shell.open){clearInterval(timer);return}if(goal7?.sector!==towerKey||fight7){shell.close();return}const now=gpsKey();if(now!==lastGPS){run();return}const gps=root.querySelector('.gpsStatus119');if(gps)gps.textContent=gpsBlock94()||(tr('GPS valido','Valid GPS')+' · ±'+Math.ceil(fix7.acc)+' m')},2000);return id=>{if(tab===id)return;tab=id;root.hidden=towerKey?id!=='tower':!['inventory','defenses'].includes(id);view=towerKey?'tower':id==='inventory'?'inventory':'shop';if(!root.hidden){if(busy)pendingTab=true;else run()}}
 }
 function sync(){
  const b=$('defTower117'),k=goal7?.sector;
  b.hidden=!!fight7||!k||k!==current()||state8.cells[k]?.owner!==faction;
  if(!b.hidden){b.translate=false;b.textContent=tr('Gestisci difese','Manage defenses');b.onclick=()=>open(k)}
 }
 function open(k){if(!k||k!==current()||goal7?.sector!==k||fight7||state8.cells[k]?.owner!==faction)return;let dialog=$('defDialog122');if(dialog?.open)return;if(dialog)dialog.remove();dialog=el('dialog','','defDialog122');dialog.id='defDialog122';const head=el('header');const close=button('×',()=>dialog.close());close.setAttribute('aria-label',tr('Chiudi gestione difese','Close defense management'));const back185=button('',()=>{});back185.className='towerBack185';back185.hidden=true;back185.append($('radarBack138').querySelector('svg').cloneNode(true));back185.setAttribute('aria-label',tr('Indietro','Back'));head.append(el('strong',tr('Gestione difese','Defense management')),back185,close);dialog.append(head);document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();mount(dialog,k)('tower');}
 function fx(host,id,team){
  if(!catalog[id]||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const box=el('div','','field117 '+id);box.style.color=paint8(team);host.append(box);
  if(id==='guardian_drone'){const img=image(id);img.src=img.src.replace(teams[faction].toLowerCase()+'.webp',teams[team].toLowerCase()+'.webp');box.append(img)}
  const anim=box.animate(id==='guardian_drone'?[{transform:'translateX(-22vw)'},{transform:'translateX(22vw)',opacity:0}]:[{opacity:0,transform:'scale(.7)'},{opacity:.8},{opacity:0,transform:'scale(1.3)'}],{duration:540});anim.onfinish=()=>box.remove();setTimeout(()=>box.remove(),650)
 }
 function shot(g){
  const ids=Object.keys(catalog).filter(id=>g.def117?.[id]);
  if(ids.length)fx($('arena96'),ids[(g.initial116-g.n)%ids.length],owner8(goal7.sector))
 }
 function damage(g,hit){
  const s=g.def117||{},cap=g.online?(s.cap125||2000):3000,armor=shield(s,cap),heal=Math.max(0,Math.min(g.damage117||0,Math.round(value('regeneration_core',s.regeneration_core)*10),cap-armor-(g.healed117||0)));
  g.healed117=(g.healed117||0)+heal;
  g.damage117=(g.damage117||0)-heal+(hit?(g.initial116-g.n<=g.bonus.double?2000:1000):0);
  g.h=Math.max(0,Math.min(g.needed,Math.floor((g.damage117-armor)/1000)))
 }
 async function tips(add){
  const r=await call({a:'read'}),row=Object.entries(r.summary).filter(([, [lv,n]])=>n<Math.min(5,lv)).sort((a,b)=>a[1][1]-b[1][1])[0];
  if(row){const [id,[lv,n]]=row;add(n?55:96,msg('weak')+' '+place(id)+' · '+(Math.min(5,lv)-n)+tr(' slot liberi. ',' free slots. ')+(lv<3?tr('Installa una barriera','Install a barrier'):tr('Combina scudo e disturbo','Combine shield and jamming')))}
 }
 let last=0,stamp=0;
 async function notify(){
  if(!window.onlineMode91||Date.now()-stamp<30000||fight7)return;
  stamp=Date.now();const uid=ucOnline91.profile()?.id;
  try{const r=await call({a:'read'});if(uid!==ucOnline91.profile()?.id||!window.onlineMode91)return;
   const event=r.alerts[0];if(event&&event[0]>last){last=event[0];flash8(msg(event[1])+' · '+place(event[2]))}
  }catch{}
 }
 return {mount,range,fx,shot,factor,damage,tips,sync,notify,open,from,shield,guide:()=>tr('Difese · Raggiungi una torre con GPS valido per installare o sostituire una copia. Uno slot per livello fino a cinque. Il proprietario può autorizzare il clan online.','Defenses · Reach a tower with a valid GPS fix to install or replace a unit. One slot per level up to five. Owners can authorize clan support online.')}
})();
