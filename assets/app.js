(function(){
const native=location.hostname==='appassets.androidplatform.net', install=document.getElementById('install85'), status=document.getElementById('appStatus85'), update=document.getElementById('update85');
if(native){document.querySelector('link[rel=manifest]')?.remove();status.textContent='APK Android';update.onclick=()=>location.href='https://appassets.androidplatform.net/updates';return;}
let pending=null;
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(!standalone){install.hidden=false;install.onclick=async()=>{if(pending){await pending.prompt();pending=null;}else{status.textContent='Android: menu del browser → Installa app. iPhone: Safari → Condividi → Aggiungi alla schermata Home.';}};}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pending=e;install.hidden=false;});
window.addEventListener('appinstalled',()=>{install.hidden=true;status.textContent='Applicazione installata';});
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').catch(()=>{});}
update.onclick=async()=>{status.textContent='Controllo versione web…';try{const reg=await navigator.serviceWorker?.getRegistration();if(!navigator.onLine)throw Error();if(reg){const previous=navigator.serviceWorker.controller;let reloading=false;const changed=()=>{if(!reloading&&navigator.serviceWorker.controller!==previous){reloading=true;location.reload()}};navigator.serviceWorker.addEventListener('controllerchange',changed,{once:true});await reg.update();if(navigator.serviceWorker.controller!==previous){changed();return}if(!reg.installing&&!reg.waiting){navigator.serviceWorker.removeEventListener('controllerchange',changed);status.textContent='Nessun aggiornamento web disponibile.';return}status.textContent='Aggiornamento web in corso…';return}location.reload();}catch(e){status.textContent='Riprova con una connessione Internet.';}};
})();
