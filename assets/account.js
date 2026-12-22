(function(){
'use strict';
const base='https://eslkeiphcymclrhmhwxh.supabase.co', key='sb_publishable_d8Jy-r75y0ddLZT9oi-xKQ_Gr978wYo', site='https://info8s2design-pixel.github.io/urban-conquest/';
const $=id=>document.getElementById(id), status=$('onlineStatus90'), form=$('onlineForm90'), panel=$('onlineProfile90'), email=$('onlineEmail90'), password=$('onlinePassword90');
const storageKey='uc.online.session90';let session=null,profile=null,busy=false;
try{session=JSON.parse(localStorage.getItem(storageKey)||'null')}catch{}
function save(s){session=s;try{if(s)localStorage.setItem(storageKey,JSON.stringify(s));else localStorage.removeItem(storageKey)}catch{}}
function message(s){status.textContent=s}
async function request(path,method='GET',body,token){
 const headers={apikey:key,'Content-Type':'application/json'};
 if(token)headers.Authorization='Bearer '+token;
 if(path.startsWith('/rest/'))headers.Prefer='return=representation';
 const response=await fetch(base+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(15000):undefined});
 const raw=await response.text();let data=null;try{data=JSON.parse(raw)}catch{}
 if(!response.ok){const e=new Error(data?.msg||data?.message||data?.error_description||'Errore di connessione');e.status=response.status;throw e}
 return data;
}
function accept(data){if(!data?.access_token||!data?.refresh_token)throw Error('Sessione non disponibile');save({access_token:data.access_token,refresh_token:data.refresh_token,expires_at:Math.floor(Date.now()/1000)+(data.expires_in||3600)});}
async function token(){if(!session)throw Error('Accedi prima');if(session.expires_at<Date.now()/1000+60){try{accept(await request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:session.refresh_token}))}catch(e){if(e.status===400||e.status===401){save(null);profile=null;render()}throw e}}return session.access_token}
function render(){
 form.hidden=!!session;panel.hidden=!session;
 $('onlineCreateFields90').hidden=!!profile;
 $('onlineStats90').hidden=!profile;
 if(profile){$('onlineName90').value=profile.agent_name;$('onlineFaction90').textContent=['NEXUS','INFERNO','VENOM','ECLIPSE'][profile.faction];$('onlineTi90').textContent=profile.titanium+' Ti';$('onlineXP90').textContent=profile.xp+' XP · LV '+profile.level;}
}
async function load(){const t=await token();const user=await request('/auth/v1/user','GET',undefined,t);const rows=await request('/rest/v1/profiles?id=eq.'+encodeURIComponent(user.id)+'&select=id,agent_name,faction,titanium,xp,level','GET',undefined,t);profile=rows?.[0]||null;render();message(profile?'Profilo online sincronizzato. Le conquiste restano locali in questa versione.':'Account attivo. Crea il tuo profilo online.');return user}
async function action(fn){if(busy)return;busy=true;for(const b of document.querySelectorAll('#online90 button'))b.disabled=true;try{await fn()}catch(e){message(e.message||'Operazione non riuscita')}finally{password.value='';busy=false;for(const b of document.querySelectorAll('#online90 button'))b.disabled=false;render()}}
function credentials(){const e=email.value.trim(),p=password.value;if(!e||!email.checkValidity()||p.length<8)throw Error('Inserisci email valida e password di almeno 8 caratteri.');return {email:e,password:p}}
$('onlineLogin90').onclick=()=>action(async()=>{accept(await request('/auth/v1/token?grant_type=password','POST',credentials()));await load()});
$('onlineSignup90').onclick=()=>action(async()=>{const result=await request('/auth/v1/signup?redirect_to='+encodeURIComponent(site),'POST',credentials());if(result?.access_token){accept(result);await load()}else message('Controlla la tua email, conferma l’indirizzo e torna qui per accedere. Se il servizio email non è disponibile, contatta l’amministratore.')});
$('onlineCreate90').onclick=()=>action(async()=>{const name=$('onlineName90').value.trim(),f=Number($('onlineSelect90').value);if(!name||name.length>18||!Number.isInteger(f)||f<0||f>3)throw Error('Controlla nome e fazione.');if(!confirm('Confermi la fazione online? Non potrai cambiarla.'))return;const user=await load();if(profile)return;await request('/rest/v1/profiles','POST',{id:user.id,agent_name:name,faction:f},await token());await load()});
$('onlineRename90').onclick=()=>action(async()=>{if(!profile)return;const name=$('onlineName90').value.trim();if(!name||name.length>18)throw Error('Nome agente non valido.');await request('/rest/v1/profiles?id=eq.'+encodeURIComponent(profile.id),'PATCH',{agent_name:name},await token());await load()});
$('onlineRefresh90').onclick=()=>action(load);
$('onlineLogout90').onclick=()=>action(async()=>{try{if(session)await request('/auth/v1/logout?scope=local','POST',undefined,await token())}finally{save(null);profile=null;render();message('Disconnesso. I progressi locali sono invariati.')}});
form.addEventListener('submit',e=>{e.preventDefault();$('onlineLogin90').click()});
if(location.hash.includes('access_token=')||location.hash.includes('error_description=')){history.replaceState(null,'',location.pathname+location.search);message('Conferma email: accedi con le tue credenziali.')}
render();if(session)action(load);
})();