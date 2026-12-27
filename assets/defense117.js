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
 const cost=[0,500,1000,1500,3000],roman=['','I','II','III','IV','V'];
 const value=(id,lv)=>lv?catalog[id][2]*(9+lv)/10:0;
 const stats=(id,lv)=>{const x=catalog[id];return tr(x[3],x[4])+' '+(x[2]<=10?'−':'+')+value(id,lv).toLocaleString(tr('it','en'))+'%'};
 const from=units=>Object.fromEntries(units.map(x=>[x.kind,x.lv]));
 const shield=s=>Math.min(2000,['energy_barrier','guardian_drone','aegis_fortress'].reduce((n,id)=>n+Math.round(value(id,s[id])*10),0));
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
 const call=args=>{if(onsite(args.a)&&(!args.k||args.k!==current()))throw Error('proximity118');return window.onlineMode91?ucOnline91.defenses117(args,onsite(args.a)?fix913():null):local(args)};
 const place=k=>state8.cells[k]?.name&&!String(state8.cells[k].name).includes(k)?state8.cells[k].name:tr('Torre territoriale','Territorial tower');
 const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
 const button=(label,fn,disabled=false)=>{const b=el('button',label);b.type='button';b.disabled=disabled;b.onclick=fn;return b};
 const image=id=>{const i=el('img');i.src='./assets/tower-defense-117-assets/'+id+'-'+teams[faction].toLowerCase()+'.webp';i.alt=catalog[id][0];return i};
 function range(host){
  const select=el('select');select.setAttribute('aria-label',tr('Difesa da simulare','Defense preview'));select.add(new Option(tr('Nessuna difesa','No defense'),''));
  for(const [id,[name]] of Object.entries(catalog))select.add(new Option(name,id));
  const preview=el('div','','arsenalArt973');preview.hidden=true;
  select.onchange=()=>{preview.hidden=!select.value;if(select.value)preview.replaceChildren(image(select.value))};
  host.append(select,preview);return select
 }
 function mount(shell){
  const root=el('div','','def117');root.hidden=true;shell.append(root);
  let k=current(),prev=null,busy=false,tab='',state;
  const online=!!window.onlineMode91,who=online&&ucOnline91.profile()?.id;
  const team=faction;const valid=()=>root.isConnected&&team===faction&&online===!!window.onlineMode91&&(!online||who===ucOnline91.profile()?.id);
  let lastGPS='';const gpsKey=()=>[current(),gpsBlock94()].join('|');
  async function run(a='read',u=null,item=null,expected=null){
   if(busy||!valid())return;busy=true;root.inert=true;if(a==='read'){const next=current();if(next!==k)prev=null;k=next;lastGPS=gpsKey();}
   try{
    let r;try{r=await call({a,k:onsite(a)||a==='read'?k:null,u,item,expected,prev})}catch(e){if(a!=='read'||e.message!=='tower117')throw e;r=await call({a:'read'});}if(!valid())return;
    if(a==='buy'||a==='upgrade'){k=current();state=k?await call({a:'read',k}).catch(e=>{if(e.message==='tower117')return r;throw e}):r;if(!valid())return;}else state=r;prev=null;const balance=shell.querySelector('.meta116 strong');if(balance)balance.textContent='◆ '+r.titanium+' Ti';draw()
   }catch(e){if(valid()){if(state){k=null;state={...state,allow:false,mine:false};draw();root.prepend(el('p',msg(e.message)))}else root.replaceChildren(el('p',msg(e.message)),button(tr('Aggiorna','Refresh'),()=>{k=null;run()}))}}
   finally{root.inert=false;busy=false}
  }
  function draw(){
   const {units,summary,alerts,allow,mine,level,titanium}=state;
   root.replaceChildren();
   root.append(el('strong',tr('Torre nel settore attuale','Tower in current sector')));
   root.append(button(tr('Aggiorna posizione','Refresh position'),()=>run()));const gps=el('small',gpsBlock94()||(tr('GPS valido','Valid GPS')+' · ±'+Math.ceil(fix7.acc)+' m'));gps.className='gpsStatus119';gps.style.color=fresh7()?'#49fa94':'#facc15';root.append(gps);
   if(!k||!allow)root.append(el('p',tr('Raggiungi una torre alleata autorizzata per gestire le difese.','Reach an authorized allied tower to manage defenses.')));
   else root.append(el('small',tr('Posizione GPS verificata','GPS position verified')));
   const here=units.filter(x=>k&&x.sector===k),slots=Math.min(5,level||0);
   if(k&&allow){
    const net=bonus970(k)?.defense||0;
    root.append(el('strong','LV '+level+' · '+here.length+'/'+slots+' slot · '+tr('Resistenza ','Resistance ')+(2+level+shield(from(here))/1000).toFixed(2)+' · '+tr('Rete ','Network ')+net+'%'));
    if(online&&mine)root.append(button(state.open?tr('Chiudi aiuti clan','Close clan support'):tr('Consenti aiuti clan','Allow clan support'),()=>run(state.open?'close':'open')));
    for(const x of here){
     root.append(el('small',catalog[x.kind][0]+' '+roman[x.lv]+' · '+stats(x.kind,x.lv)));
     if(mine||x.own)root.append(button(tr('Rimuovi','Remove'),()=>run('remove',x.id)),button(prev===x.id?tr('Annulla','Cancel'):tr('Sostituisci','Replace'),()=>{prev=prev===x.id?null:x.id;draw()}))
    }
   }else if(k&&level)root.append(el('small',tr('Il proprietario deve autorizzare il clan.','The owner must allow clan support.')));
   if(prev)root.append(el('strong',tr('Scegli una copia libera','Select a spare unit')));
   root.append(el('small',tr('Una copia per tipo e torre. Rimuovi per potenziare. Scudo e ripristino fino a 2 impulsi. Penalità mira massima 20%.','One copy per type per tower. Remove to upgrade. Shield and recovery capped at 2 shots. Aim penalty capped at 20%.')));
   for(const [,type,key] of alerts.slice(0,4))root.append(el('small',msg(type)+' · '+place(key)));
   const grid=el('div','','arsenalGrid973');root.append(grid);
   for(const [id,[name,price]] of Object.entries(catalog)){
    const own=units.filter(x=>x.own&&x.kind===id);
    if(tab==='inventory'&&!own.length)continue;
    const card=el('article','','arsenalCard973');card.dataset.defense=id;
    const art=el('div','','arsenalArt973');art.append(image(id));card.append(art,el('strong',name+' ×'+own.length),el('small',stats(id,1)));
    for(const x of own){
     const bar=el('progress');bar.max=5;bar.value=x.lv;
     card.append(el('small',roman[x.lv]+' / V · +'+(x.lv-1)*10+'% · '+stats(id,x.lv)),bar);
     if(x.sector){card.append(el('small',tr('Installato','Installed')+' · '+place(x.sector)));if(k===x.sector&&allow)card.append(button(tr('Rimuovi','Remove'),()=>run('remove',x.id)))}
     else{
      if(allow&&k)card.append(button(prev?tr('Sostituisci','Replace'):tr('Installa','Install'),()=>run('install',x.id),here.some(y=>y.kind===id&&y.id!==prev)||(!prev&&here.length>=slots)));
      if(x.lv<5){const label=tr('Potenzia','Upgrade')+' · '+cost[x.lv]+' Ti';card.append(button(label,()=>{if(confirm(name+' · '+label+'?'))run('upgrade',x.id,null,x.lv)},titanium<cost[x.lv]))}
     }
    }
    const buy=tr('Acquista','Buy')+' · '+price+' Ti';
    card.append(button(buy,()=>{if(confirm(name+' · '+buy+'?'))run('buy',crypto.randomUUID(),id)},titanium<price));grid.append(card)
   }
  }
  const timer=setInterval(()=>{if(!valid()){clearInterval(timer);return}if(root.hidden||busy)return;const now=gpsKey();if(now!==lastGPS){run();return}const gps=root.querySelector('.gpsStatus119');if(gps)gps.textContent=gpsBlock94()||(tr('GPS valido','Valid GPS')+' · ±'+Math.ceil(fix7.acc)+' m')},2000);return id=>{if(tab===id)return;tab=id;root.hidden=!['inventory','defenses'].includes(id);if(!root.hidden&&!busy)run()}
 }
 function sync(){
  const b=$('defTower117'),k=goal7?.sector;
  b.hidden=!!fight7||!k||k!==current()||state8.cells[k]?.owner!==faction;
  if(!b.hidden){b.translate=false;b.textContent=tr('Difese','Defenses');b.onclick=()=>open(k)}
 }
 function open(k){go81(5);document.querySelector('.shop116 [data-tab=defenses]')?.click();}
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
  const s=g.def117||{},armor=shield(s),heal=Math.min(g.damage117||0,Math.round(value('regeneration_core',s.regeneration_core)*10),2000-armor-(g.healed117||0));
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
