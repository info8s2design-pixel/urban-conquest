(function(){
'use strict';
const base='https://eslkeiphcymclrhmhwxh.supabase.co', key='sb_publishable_d8Jy-r75y0ddLZT9oi-xKQ_Gr978wYo', site='https://info8s2design-pixel.github.io/urban-conquest/';
const $=id=>document.getElementById(id), status=$('onlineStatus90'), form=$('onlineForm90'), panel=$('onlineProfile90'), email=$('onlineEmail90'), password=$('onlinePassword90');
const storageKey='uc.online.session90';let session=null,profile=null,busy=false;
try{session=JSON.parse(localStorage.getItem(storageKey)||'null')}catch{}
function save(s){session=s;try{if(s)localStorage.setItem(storageKey,JSON.stringify(s));else localStorage.removeItem(storageKey)}catch{}}
function message(s){status.textContent=s}
async function request(path,method='GET',body,bearer,retry=true){
 const headers={apikey:key,'Content-Type':'application/json'};
 if(bearer)headers.Authorization='Bearer '+bearer;
 if(path.startsWith('/rest/'))headers.Prefer='return=representation';
 const response=await fetch(base+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(15000):undefined});
 const raw=await response.text();let data=null;try{data=JSON.parse(raw)}catch{}
 if(response.status===401&&bearer&&retry&&!path.includes('/logout')){
  const fresh=await token(bearer);
  return request(path,method,body,fresh,false);
 }
 if(!response.ok){const e=new Error(data?.msg||data?.message||data?.error_description||'Errore di connessione');e.status=response.status;throw e}
 return data;
}
function accept(data,uid){if(!data?.access_token||!data?.refresh_token)throw Error('Sessione non disponibile');save({uid:data.user?.id||uid,access_token:data.access_token,refresh_token:data.refresh_token,expires_at:Math.floor(Date.now()/1000)+(data.expires_in||3600)});}
let renewing=null, timer, active=false;
function schedule(delay){
 clearTimeout(timer);
 if(!active||!session||document.hidden)return;
 timer=setTimeout(()=>token().catch(()=>schedule(30000)),delay??Math.max(1000,(session.expires_at-60)*1000-Date.now()));
}
function expire(){
 save(null);profile=null;active=false;clearTimeout(timer);render();
 message('Sessione scaduta. Accedi di nuovo.');
 if(window.onlineMode91)setTimeout(()=>{if(!session&&window.onlineMode91&&!onlineBusy91){main92();$('net92').click()}},0);
}
async function token(rejected){
 if(!session)throw Error('Accedi prima');
 if(renewing)return renewing;
 if(session.access_token!==rejected&&session.expires_at>Date.now()/1000+60)return session.access_token;
 const original=session;
 const rotate=async()=>{
  if(session!==original)throw Error('Sessione cambiata');
  let saved;
  try{saved=JSON.parse(localStorage.getItem(storageKey))}catch{}
  if(saved?.refresh_token&&saved.refresh_token!==original.refresh_token){
   if(!original.uid||saved.uid!==original.uid)throw Error('Account cambiato. Ricarica il gioco.');
   session=saved;
   if(saved.expires_at>Date.now()/1000+60)return saved.access_token;
  }
  const current=session;
  try{
   const data=await request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:current.refresh_token});
   if(session!==current)throw Error('Sessione cambiata');
   accept(data,current.uid);
   return session.access_token;
  }catch(e){if(session===current&&(e.status===400||e.status===401))expire();throw e}
 };
 renewing=(navigator.locks?navigator.locks.request(storageKey,rotate):rotate());
 try{const t=await renewing;schedule();return t}finally{renewing=null}
}
document.addEventListener('visibilitychange',()=>schedule());
window.addEventListener('online',()=>{if(active)schedule(0)});
window.addEventListener('storage',e=>{
 if(e.key!==storageKey)return;
 let next;try{next=e.newValue&&JSON.parse(e.newValue)}catch{return}
 if(!next||!session?.uid||next.uid!==session.uid){location.reload();return}
 session=next;schedule();
});
function render(){
 if(waiting)return;
 form.hidden=!!session;panel.hidden=!session; $('onlineMap91').hidden=!profile;
 $('onlineCreateFields90').hidden=!!profile;
 $('onlineStats90').hidden=!profile;
 if(profile){if(document.activeElement!==$('onlineName90'))$('onlineName90').value=profile.agent_name;$('onlineFaction90').textContent=['NEXUS','INFERNO','VENOM','ECLIPSE'][profile.faction];$('onlineTi90').textContent=profile.titanium+' Ti';$('onlineXP90').textContent=profile.xp+' XP · LV '+profile.level;}
}
let progression98=null, progressionQueue98=Promise.resolve();
function progressionCall98(name,body){
 const uid=profile?.id;
 const job=async()=>{if(!uid||profile?.id!==uid)throw Error('Account non disponibile');
 const result=await request('/rest/v1/rpc/'+name,'POST',body,await token());
 if(profile?.id!==uid)throw Error('Account cambiato');
 if(!Array.isArray(result?.levels)||result.levels.length!==3||!result.levels.every(n=>Number.isInteger(n)&&n>=1&&n<=20))throw Error('Progressione non disponibile');
 progression98={...result,uid};Object.assign(profile,{titanium:result.titanium,xp:result.xp,level:result.level});render();return result};
 const next=progressionQueue98.then(job,job);progressionQueue98=next.catch(()=>{});return next;
}
function gpsArgs913(fix){return {p_lat:fix.xy[1],p_lon:fix.xy[0],p_accuracy:fix.acc,p_fix_time:new Date(fix.t).toISOString(),p_speed:fix.speed??null}}
function combatCall913(name,body){
 const uid=profile?.id;
 const job=async()=>{if(!uid||profile?.id!==uid)throw Error('Account non disponibile');
 const result=await request('/rest/v1/rpc/'+name,'POST',body,await token(),false);
 if(profile?.id!==uid)throw Error('Account cambiato');
 if(Number.isFinite(result?.titanium)){Object.assign(profile,{titanium:result.titanium,xp:result.xp,level:result.level});progression98=null;render()}
 return result};
 const next=progressionQueue98.then(job,job);progressionQueue98=next.catch(()=>{});return next;
}
// Access stays server-controlled. Read the issued role only for presentation.
const launchTime=Date.parse('2027-02-01T00:00:00+01:00');
const recruitment='https://urbanconquest.pages.dev';
const langGate=(it,en)=>document.documentElement.lang==='en'?en:it;
// Account presentation only. Keep the original inputs and form handlers.
function setupAccount154(){
 const style=document.createElement('style');
 style.textContent=`
 html body #panel92[data-pane941="online90"][open]:not(.loading93){
  display:flex!important;flex-direction:column;align-items:stretch;width:min(94vw,610px)!important;
  box-sizing:border-box;padding:0 clamp(12px,3vw,24px) 18px!important;max-height:90dvh;overflow:auto
 }
 html body #panel92[data-pane941="online90"] #dialogNav99{order:-2!important;top:0!important;grid-template-columns:36px minmax(0,1fr) 36px!important}
 html body #panel92[data-pane941="online90"] #panelTitle941{grid-column:2!important;text-align:center!important;justify-content:center!important;font-size:clamp(12px,3.8vw,15px)!important}
 html body #panel92[data-pane941="online90"] #prefs93{grid-column:1!important}
 html body #panel92[data-pane941="online90"] #back92{grid-column:3!important}
 html body #panel92[data-pane941="online90"] #online90{
  --accent154:var(--team,#52eaff);border:none!important;background:transparent!important;box-shadow:none!important;
  width:100%;margin:0 auto!important;padding:0!important;text-align:center!important;flex:none;box-sizing:border-box
 }
 #panel92 #online90:has(#onlineForm90:not([hidden]))>strong,#panel92 #online90:has(#onlineForm90:not([hidden]))>strong+p{display:none!important}
 #panel92 #onlineForm90{max-width:440px;margin:18px auto 0}
 html body #panel92 #onlineForm90 label{display:block;text-align:center!important;font-size:12px!important;font-weight:700;letter-spacing:.13em;color:#bed3e0;margin:16px auto 7px!important}
 #onlineForm90 .field154{position:relative;display:flex;align-items:center;color:var(--accent154);margin:0}
 html body #panel92 #onlineForm90 .field154 input{width:100%!important;min-width:0;box-sizing:border-box;margin:0!important;height:52px!important;padding:0 43px!important;font:16px system-ui!important;text-align:center!important;border-radius:12px!important;background:#050b12!important;color:#f3fbff!important;border:1px solid #405662!important}
 html body #panel92 #onlineForm90 .field154 input:focus{border-color:var(--accent154)!important;box-shadow:0 0 0 2px color-mix(in srgb,var(--accent154) 20%,transparent)!important;outline:none}
 #onlineForm90 .field154>svg{position:absolute;left:14px;pointer-events:none}
 html body #panel92 #onlineForm90 #eye154{display:grid!important;place-items:center;position:absolute;right:2px;top:3px;padding:0!important;margin:0!important;width:44px!important;height:46px!important;min-width:0!important;background:transparent!important;border:0!important;box-shadow:none!important;color:var(--accent154)!important;clip-path:none!important}
 #eye154[aria-pressed=false] path:last-child{display:none}
 html body #panel92 #onlineForm90 p,html body #panel92 #launchGate div{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:20px auto 0!important;max-width:440px}
 html body #panel92 #onlineForm90 p button,html body #panel92 #launchGate button{min-width:0!important;width:100%;padding:8px 3px!important;margin:0!important;min-height:46px;font-size:clamp(12px,3.4vw,14px)!important}
 html body #panel92 #onlineStatus90{font-size:14px;margin:14px auto 0!important}
 html body #panel92 #onlineStatus90:empty{display:none}
 html body #panel92 #online90 #launchGate{border:none;padding:18px 0 0!important;text-align:center!important}
 html body #panel92 #online90 #launchGate :is(h3,strong,b,p,time){display:block!important;box-sizing:border-box;width:100%;text-align:center!important;padding:0!important;margin:8px auto!important}
 html body #panel92 #online90 #launchGate h3{font-size:clamp(19px,4vw,24px)!important;line-height:1.25;color:#fff}
 html body #panel92 #online90 #launchGate img{margin:12px auto 0}
 html body #panel92 #online90 #launchGate p{font-size:14px;max-width:36ch;line-height:1.5}
 html body #panel92 #online90 #launchGate time{letter-spacing:.04em}
 `;
 document.head.append(style);
 const svg=path=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
 for(const input of [email,password]){
  const field=document.createElement('div');field.className='field154';
  field.innerHTML=svg(input===email?'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>':'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/>');
  input.before(field);field.append(input)
 }
 const eye=document.createElement('button');eye.type='button';eye.id='eye154';eye.translate=false;
 eye.innerHTML=svg('<path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/>');
 function mask(show){
  password.type=show?'text':'password';
  eye.setAttribute('aria-pressed',String(show));
  eye.setAttribute('aria-label',show?langGate('Nascondi password','Hide password'):langGate('Mostra password','Show password'))
 }
 password.parentElement.append(eye);mask(false);
 eye.onclick=()=>mask(password.type==='password');
 $('panel92').addEventListener('close',()=>mask(false));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)mask(false)});
 new MutationObserver(()=>mask(false)).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 return ()=>mask(false)
}
const resetMask154=setupAccount154();

let waiting=null,clockGate,gatePanel;
function restrictedToken(jwt){
 try{
  const payload=jwt.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
  return JSON.parse(atob(payload)).role==='anon';
 }catch{return false}
}
function updateSignup(){
 $('onlineSignup90').textContent=Date.now()<launchTime?langGate('Preiscriviti','Pre-register'):langGate('Registrati','Register');
}
function clearGate(){
 clearInterval(clockGate);waiting=null;gatePanel?.remove();gatePanel=null;
 $('online90').removeAttribute('data-awaiting');
}
function showGate(){
 const box=$('online90'),data=waiting;
 const factions=['NEXUS','INFERNO','VENOM','ECLIPSE'],colors=['#32e7ff','#ff6945','#64ed73','#bb79ff'];
 const n=Number.isInteger(data.faction115)?data.faction115:-1;
 const faction=factions[n],color=colors[n]||colors[0];
 const agent=typeof data.agent115==='string'?data.agent115.slice(0,18):'';
 clearInterval(clockGate);gatePanel?.remove();
 box.setAttribute('data-awaiting','');
 const card=gatePanel=document.createElement('section');
 card.id='launchGate';card.translate=false;card.style.setProperty('--tone',color);
 card.innerHTML=`<style>
 #online90[data-awaiting]>:not(#launchGate){display:none!important}
 #launchGate{text-align:center;background:radial-gradient(ellipse at 50% 38%,color-mix(in srgb,var(--tone) 15%,transparent),transparent 65%);border-top:1px solid var(--tone);padding:12px 4px;overflow-wrap:anywhere}
 #launchGate strong,#launchGate b{display:block;color:var(--tone);letter-spacing:1px;font-size:13px}
 #launchGate img{display:block;margin:auto;width:100%;height:clamp(90px,22vh,200px);max-width:100%;object-fit:contain;mask-image:linear-gradient(transparent,black 12%,black 76%,transparent)}
 #launchGate h3,#launchGate p{margin:7px auto}
 #launchGate time{display:block;color:var(--tone);font:bold clamp(18px,4vw,25px) monospace;margin:10px auto}
 #launchGate div{display:flex;flex-wrap:wrap;gap:8px}
 #launchGate button{flex:1 1 125px;margin:0}
 </style><strong></strong><h3></h3><b></b><p></p><time role="timer"></time><div><button type="button"></button><button type="button"></button></div>`;
 const find=q=>card.querySelector(q);
 find('strong').textContent=langGate('PREISCRIZIONE CONFERMATA','PRE-REGISTRATION CONFIRMED');
 find('h3').textContent=langGate('Benvenuto','Welcome')+(agent?', '+agent:'');
 if(faction){
  const image=document.createElement('img');image.alt='';image.onerror=()=>image.style.visibility='hidden';
  image.src=recruitment+'/art/'+faction.toLowerCase()+'.webp';
  find('h3').before(image);find('b').textContent=faction;
 }
 find('p').textContent=langGate('Il gioco online apre il 1° febbraio 2027 alle 00:00 (ora italiana).','Online play opens on 1 February 2027 at 00:00 CET.');
 const [practice,back]=card.querySelectorAll('button');
 practice.textContent=langGate('Addestramento','Training');
 back.textContent=langGate('Torna al menu','Back to menu');
 back.onclick=()=>{clearGate();render();main92()};
 practice.onclick=()=>{back.onclick();$('solo92').click()};
 box.append(card);
 function tick(){
  const s=Math.ceil((launchTime-Date.now())/1000);
  if(s<=0){clearGate();updateSignup();render();message(langGate('Accedi di nuovo per aggiornare i permessi.','Sign in again to refresh access.'));return}
  find('time').textContent=Math.floor(s/86400)+langGate(' g ',' d ')+[Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map(v=>String(v).padStart(2,'0')).join(':');
 }
 clockGate=setInterval(tick,1000);tick();
}
updateSignup();
new MutationObserver(()=>{updateSignup();if(waiting)showGate()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
$('panel92').addEventListener('close',()=>{if(waiting){clearGate();render()}});

let entering=false;
async function load(){const t=await token();const user=await request('/auth/v1/user','GET',undefined,t);if(!user?.id)throw Error('Account non disponibile');
 if(!session||session.access_token!==t)return;
 if(restrictedToken(t)){
  waiting=user.user_metadata||{};save(null);profile=null;active=false;entering=false;clearTimeout(timer);
  message('');showGate();return;
 }
 if(session.uid!==user.id)save({...session,uid:user.id});
 const rows=await request('/rest/v1/profiles?id=eq.'+encodeURIComponent(user.id)+'&select=id,agent_name,faction,titanium,xp,level','GET',undefined,await token());profile=rows?.[0]||null;render();message(profile?'Profilo online sincronizzato. Puoi aprire la mappa multiplayer.':'Account attivo. Crea il tuo profilo online.');if(entering&&profile)enterOnline92();return user}
async function action(fn){if(busy)return;busy=true;for(const b of document.querySelectorAll('#online90 button'))b.disabled=true;try{await fn()}catch(e){if(e.status===401&&session)expire();else message(!session&&e.status===400?'Controlla le credenziali o accedi di nuovo.':session?'Sincronizzazione non riuscita. Riprova con Sincronizza. '+e.message:e.message||'Operazione non riuscita')}finally{resetMask154();password.value='';busy=false;for(const b of document.querySelectorAll('#online90 button'))b.disabled=false;render()}}
function credentials(){const e=email.value.trim(),p=password.value;if(!e||!email.checkValidity()||p.length<8)throw Error('Inserisci email valida e password di almeno 8 caratteri.');return {email:e,password:p}}
$('onlineLogin90').onclick=()=>action(async()=>{accept(await request('/auth/v1/token?grant_type=password','POST',credentials()));await load()});
$('onlineSignup90').onclick=()=>{
 if(Date.now()<launchTime){location.assign(recruitment+'/#recruit');return}
 return action(async()=>{const result=await request('/auth/v1/signup?redirect_to='+encodeURIComponent(site),'POST',credentials());if(result?.access_token){accept(result);await load()}else message('Controlla la tua email, conferma l’indirizzo e torna qui per accedere. Se il servizio email non è disponibile, contatta l’amministratore.')});
};
$('onlineCreate90').onclick=()=>action(async()=>{const name=$('onlineName90').value.trim(),f=Number($('onlineSelect90').value);if(!name||name.length>18||!Number.isInteger(f)||f<0||f>3)throw Error('Controlla nome e fazione.');if(!await ask177(teams[f],tr177('La scelta della fazione è definitiva. Non potrai cambiarla.','Your faction choice is permanent. You cannot change it later.'),tr177('Conferma fazione','Confirm faction')))return;const user=await load();if(profile)return;await request('/rest/v1/profiles','POST',{id:user.id,agent_name:name,faction:f},await token());await load()});
$('onlineRename90').onclick=()=>action(async()=>{if(!profile)return;const name=$('onlineName90').value.trim();if(!name||name.length>18)throw Error('Nome agente non valido.');await request('/rest/v1/profiles?id=eq.'+encodeURIComponent(profile.id),'PATCH',{agent_name:name},await token());await load()});
$('onlineRefresh90').onclick=()=>action(load);
$('onlineLogout90').onclick=()=>action(async()=>{if(onlineBusy91)throw Error('Conquista in corso');try{if(session)await request('/auth/v1/logout?scope=local','POST',undefined,await token())}finally{active=false;clearTimeout(timer);save(null);profile=null;rememberMode93(null);if(window.onlineMode91)main92();render();message('Disconnesso. I progressi locali sono invariati.')}});
form.addEventListener('submit',e=>{e.preventDefault();$('onlineLogin90').click()});
if(location.hash.includes('access_token=')||location.hash.includes('error_description=')){window.authReturn93=true;history.replaceState(null,'',location.pathname+location.search);message('Conferma email: accedi con le tue credenziali.')}
window.ucOnline91={
 arsenal:async(p_action='read',p_item='pulse')=>{const uid=profile?.id;if(!uid)throw Error('Profilo richiesto');const r=await request('/rest/v1/rpc/arsenal_971','POST',{p_action,p_item},await token());if(uid!==profile?.id||!Array.isArray(r?.owned))throw Error('Arsenale non disponibile');profile.titanium=r.titanium;render();return r},
 fields145:async(claim=false)=>{
  const uid=profile?.id,jwt=await token();
  if(!uid||profile?.id!==uid)throw Error('profile_required');
  const r=await request('/rest/v1/rpc/triangulation145','POST',{claim},jwt);
  if(profile?.id!==uid||!Number.isFinite(r?.titanium))throw Error('fields_unavailable');
  if(claim){profile.titanium=r.titanium;progression98=null;render()}
  return r
 },
 arsenal116:async(p_action='read',p_item='pulse',p_expected=null)=>{const uid=profile?.id;if(!uid)throw Error('Profilo richiesto');const jwt=await token();if(uid!==profile?.id)throw Error('profile_required');const r=await request('/rest/v1/rpc/arsenal_116','POST',{p_action,p_item,p_expected},jwt);if(uid!==profile?.id||!Array.isArray(r?.owned))throw Error('Arsenale non disponibile');profile.titanium=r.titanium;if(progression98?.uid===uid)progression98.titanium=r.titanium;render();return r},
 saved:()=>!!session,
 active(on){active=on;schedule()},
 resume(){if(waiting)return;updateSignup();entering=true;if(session){message('Accesso in corso…');return action(load)}else message(Date.now()<launchTime?langGate('Accedi o visita il sito di preiscrizione.','Sign in or visit the pre-registration site.'):'Accedi o crea un account per giocare online.')},
 cancel(){entering=false},
 profile:()=>profile?{...profile}:null,
 progression:()=>progression98?.uid===profile?.id?progression98:null,
 progressionLoad:()=>progressionCall98('progression_state',{}),
 upgrade:kind=>progressionCall98('buy_core_upgrade',{p_kind:kind}),
 claim:mission=>progressionCall98('claim_daily_mission',{p_mission:mission}),
 defenses117:async (args,fix)=>{
  const uid=profile?.id;if(!uid)throw Error('auth117');
  const jwt=await token();if(profile?.id!==uid)throw Error('auth117');
  const r=await request('/rest/v1/rpc/defenses118','POST',{...args,...(fix?gpsArgs913(fix):{})},jwt,false);
  if(profile?.id!==uid||!Array.isArray(r?.units))throw Error('auth117');
  if(args.a!=='read'){profile.titanium=r.titanium;progression98=null;render()}
  return r
 },
 beginCombat:(sector,fix)=>combatCall913('begin_combat_963',{p_sector:sector,...gpsArgs913(fix)}),
 fireCombat:(battle,fix,aim,elapsed)=>combatCall913('fire_combat_963',{p_battle:battle,p_yaw:aim.yaw,p_pitch:aim.pitch,p_elapsed:elapsed,...gpsArgs913(fix)}),
 towerAction:(action,sector,fix)=>progressionCall98('tower_action_913',{p_action:action,p_sector:sector,...gpsArgs913(fix)}),
 clan:async(p_action='read',p_name='',p_tag='',p_target=null)=>{const uid=profile?.id;if(!uid)throw Error('profile_required');const bearer=await token();if(uid!==profile?.id)throw Error('profile_required');const result=await request('/rest/v1/rpc/clan_918','POST',{p_action,p_name,p_tag,p_target},bearer);if(uid!==profile?.id||!result||Array.isArray(result))throw Error('profile_required');return result},
 seasonRewards136:async()=>{const uid=profile?.id;if(!uid)throw Error('profile_required');const r=await request('/rest/v1/rpc/season_rewards136','POST',{},await token());if(uid!==profile?.id||!Array.isArray(r?.rewards))throw Error('rewards_unavailable');return r},
 clanSeason135:async()=>{const uid=profile?.id;if(!uid)throw Error('profile_required');const r=await request('/rest/v1/rpc/clan_season135','POST',{},await token());if(uid!==profile?.id||!Array.isArray(r?.members))throw Error('clan_unavailable');return r},
 event134:async(p_claim=null)=>{const uid=profile?.id;if(!uid)throw Error('profile_required');const r=await request('/rest/v1/rpc/event_state134','POST',{p_claim},await token());if(uid!==profile?.id||typeof r?.active!=='boolean')throw Error('event_unavailable');profile.titanium=r.titanium;if(progression98?.uid===uid)progression98.titanium=r.titanium;render();return r},
 season133:async(p_season=null)=>{const uid=profile?.id;if(!uid)throw Error('profile_required');const r=await request('/rest/v1/rpc/season_state133','POST',{p_season},await token());if(uid!==profile?.id||!Array.isArray(r?.factions))throw Error('season_unavailable');return r},
 rankings:async(sort)=>{const uid=profile?.id;if(!uid)throw Error('Profilo richiesto');const result=await request('/rest/v1/rpc/rankings_915','POST',{p_sort:sort,p_limit:50},await token());if(profile?.id!==uid)throw Error('Account cambiato');if(!Array.isArray(result?.agents)||!Array.isArray(result?.factions)||!result.me)throw Error('Classifiche non disponibili');return result},
 intelligence:async(seen=null)=>{const uid=profile?.id;if(!uid)throw Error('Profilo richiesto');const r=await request('/rest/v1/rpc/intelligence_919','POST',{p_seen:seen},await token());if(uid!==profile?.id||!Array.isArray(r?.events))throw Error('Registro non disponibile');return r},
 missions:async(claim=null)=>{const uid=profile?.id;if(!uid)throw Error('Profilo richiesto');const r=await request('/rest/v1/rpc/missions_920','POST',{p_claim:claim},await token());if(uid!==profile?.id||!Array.isArray(r?.missions))throw Error('Missioni non disponibili');Object.assign(profile,{titanium:r.titanium,xp:r.xp,level:r.level});progression98=null;render();return r},
 clanRankings:async(sort)=>{const uid=profile?.id;if(!uid)throw Error('Profilo richiesto');const r=await request('/rest/v1/rpc/clan_rankings_184','POST',{p_sort:sort},await token());if(uid!==profile?.id||!Array.isArray(r?.clans))throw Error('Classifiche non disponibili');return r},
 geoRankings:async(scope,lat,lon)=>{const uid=profile?.id;if(!uid)throw Error('Profilo richiesto');const r=await request('/rest/v1/rpc/geo_rankings_921','POST',{p_scope:scope,p_lat:lat,p_lon:lon},await token());if(uid!==profile?.id||!Array.isArray(r?.agents)||!Array.isArray(r?.factions)||!Array.isArray(r?.clans))throw Error('Classifiche non disponibili');return r},
 trackWalk:async(fix)=>{const uid=profile?.id;if(!uid)throw Error('Profilo richiesto');const r=await request('/rest/v1/rpc/track_walk_922','POST',gpsArgs913(fix),await token(),false);if(uid!==profile?.id)throw Error('Account cambiato');return r},
 badges:async(showcase=null)=>{const uid=profile?.id;if(!uid)throw Error('Profilo richiesto');const r=await request('/rest/v1/rpc/badges_923','POST',{p_showcase:showcase},await token());if(uid!==profile?.id||!Array.isArray(r?.badges))throw Error('Medaglie non disponibili');return r},
 landmarkSearch986:async(raw)=>{const term=String(raw).normalize('NFC').replace(/[^\p{L}\p{M}\p{N} '\-]/gu,' ').trim().slice(0,80);if(term.length<2)return [];const q=new URLSearchParams({select:'id,name,city,country_code,latitude,longitude,rarity',active:'eq.true',or:'(name.ilike.*'+term+'*,city.ilike.*'+term+'*)',limit:'40',order:'name.asc,id.asc'});const rows=await request('/rest/v1/landmarks_980?'+q.toString(),'GET',undefined,await token());if(!Array.isArray(rows))throw Error('Ricerca non disponibile');return rows},
 landmarks980:async(lat,lon,area=null)=>{const span=.5;let south=area?.south??lat-span,north=area?.north??lat+span,west=area?.west??lon-span,east=area?.east??lon+span;if(![south,north,west,east].every(Number.isFinite)||north<south||east<west)throw Error('Landmark bounds');south=Math.max(-85.05,south);north=Math.min(85.05,north);const width=east-west;west=((west+180)%360+360)%360-180;east=west+width;const auth=await token(),rows=[];for(let offset=0;offset<10000;offset+=500){const query=new URLSearchParams({select:'id,name,latitude,longitude,sector,category,bonus_type,bonus_percent,city,country_code,active,rarity',active:'eq.true',order:'id.asc',limit:'500',offset:String(offset),and:'(latitude.gte.'+south+',latitude.lte.'+north+')'});if(width<360){if(east>=180)query.set('or','(longitude.gte.'+west+',longitude.lte.'+(east-360)+')');else query.set('and','(latitude.gte.'+south+',latitude.lte.'+north+',longitude.gte.'+west+',longitude.lte.'+east+')')}const page=await request('/rest/v1/landmarks_980?'+query.toString(),'GET',undefined,auth);if(!Array.isArray(page))throw Error('Landmark catalog');rows.push(...page);if(page.length<500)return rows}throw Error('Landmark viewport too dense')},
 nearby:async(lat,lon)=>{
  return request('/rest/v1/rpc/energy_area_970','POST',{p_lat:lat,p_lon:lon},await token());
 },
 capture:async(fix)=>{const result=await request('/rest/v1/rpc/capture_neutral','POST',{p_lat:fix.xy[1],p_lon:fix.xy[0],p_accuracy:fix.acc,p_fix_time:new Date(fix.t).toISOString(),p_speed:fix.speed??null},await token());if(profile){Object.assign(profile,{titanium:result.titanium,xp:result.xp,level:result.level});render();progression98=null}return result}
};
$('onlineMap91').onclick=()=>enterOnline92();
render();
})();