(function(){
'use strict';
const by=id=>document.getElementById(id);
function get(k,d){try{return localStorage.getItem('uc.'+k)??d}catch{return d}}
function set(k,v){try{localStorage.setItem('uc.'+k,String(v))}catch{}}
const volume=k=>Math.max(0,Math.min(1,Number(get(k,k==='musicVolume936'?'35':'70'))/100||0));
let audio=null,url=null,current='',unlocked=false,failed=false;
function context(){if(by('story926')?.open)return 'intro';if(by('world')?.classList.contains('fight96'))return 'battle';if(typeof page81==='undefined'||page81<0)return 'intro';return ['map','battle','core','clan','intro'][page81]||'intro'}
function stop(){if(audio){audio.pause();audio.removeAttribute('src');audio.load();audio=null}if(url){URL.revokeObjectURL(url);url=null}current=''}
function sync(){if(!unlocked||get('music936','no')!=='yes'||document.hidden){if(audio)audio.pause();return}const key=context();if(!window.ucAudioArt936?.[key])return;if(current!==key||!audio){stop();try{const bytes=Uint8Array.from(atob(window.ucAudioArt936[key]),c=>c.charCodeAt(0));url=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));audio=new Audio(url);audio.loop=true;audio.preload='auto';current=key;failed=false}catch{return}}audio.volume=volume('musicVolume936');if(audio.paused&&!failed)audio.play().catch(()=>{failed=true})}
function settings(){by('music936').checked=get('music936','no')==='yes';by('musicVolume936').value=Math.round(volume('musicVolume936')*100);by('effectVolume936').value=Math.round(volume('effectVolume936')*100);by('vibrate936').checked=get('vibrate936',get('effects924','no'))==='yes'}
for(const [id,k] of [['music936','music936'],['vibrate936','vibrate936']])by(id).addEventListener('change',()=>{set(k,by(id).checked?'yes':'no');unlocked=true;failed=false;sync()});
for(const id of ['musicVolume936','effectVolume936'])by(id).addEventListener('input',()=>{set(id,by(id).value);sync()});
document.addEventListener('pointerdown',()=>{unlocked=true;failed=false;sync()},{passive:true});
document.addEventListener('visibilitychange',()=>{failed=false;sync()});window.addEventListener('pagehide',stop);
setInterval(sync,350);
window.ucSound936={settings,vibration:()=>get('vibrate936',get('effects924','no'))==='yes',effectVolume:()=>volume('effectVolume936')};settings();
})();
