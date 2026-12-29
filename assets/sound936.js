(function(){
'use strict';
const by=id=>document.getElementById(id);
function get(k,d){try{return localStorage.getItem('uc.'+k)??d}catch{return d}}
function set(k,v){try{localStorage.setItem('uc.'+k,String(v))}catch{}}
const volume=k=>Math.max(0,Math.min(1,Number(get(k,k==='musicVolume936'?'35':k==='clickVolume1007'?'50':'70'))/100||0));
const player=new Audio();player.loop=true;player.preload='auto';
const tracks=new Set(['intro','map','core','clan','battle','wandering','space-atmosphere']);
let welcomePlayed989=false,welcomeActive989=false,welcomeTimer989=null;
const welcomeAudio989=new Audio('./assets/urban-conquest-welcome.mp3');welcomeAudio989.preload='auto';
let unlocked=false,current='',wanted='',wantedAt=0,pending=null,retryAt=0,serial=0;
// Menu soundtrack is web-only; retain existing Android and gameplay audio.
const webMenu158=location.hostname!=='appassets.androidplatform.net';
const menuButton158=by('menuMusic158');
if(menuButton158)menuButton158.hidden=!webMenu158;
function context(){if(by('story926')?.open)return 'intro';if(by('world')?.classList.contains('fight96'))return 'battle';if(webMenu158&&!by('launch92')?.hidden)return 'menu-epic';if(typeof page81==='undefined'||page81<0)return 'intro';const k=get('ambientTrack939','space-atmosphere');return tracks.has(k)?k:'map'}
function enabled(key=context()){return unlocked&&!document.hidden&&(key==='menu-epic'?menuRequested160:get('music936','no')==='yes')}
function pause(){if(!player.paused||pending){serial++;pending=null;player.pause()}}
function play(){if(pending||!player.paused||Date.now()<retryAt)return;const id=++serial;try{const p=player.play();pending=p||null;Promise.resolve(p).then(()=>{if(id===serial){pending=null;retryAt=0;if(!enabled()||context()!==current)sync(true)}}).catch(()=>{if(id===serial){pending=null;retryAt=Date.now()+2500;failed160()}})}catch{retryAt=Date.now()+2500;failed160()}}
let fade158=0;
function targetVolume158(key){return (key==='menu-epic'?.30:volume('musicVolume936'))*(welcomeActive989?.22:1)}
function cancelFade158(){clearInterval(fade158);fade158=0}
function fadeTo158(target,done){cancelFade158();const start=player.volume,t0=performance.now();fade158=setInterval(()=>{const t=Math.min(1,(performance.now()-t0)/320);player.volume=start+(target-start)*t;if(t===1){cancelFade158();done?.()}},25)}
function sync(immediate=false){
 const key=context();if(key!=='menu-epic'&&menuRequested160){menuRequested160=false;menuUI158()}
 const now=performance.now();if(wanted!==key){wanted=key;wantedAt=now;cancelFade158()}
 if(!enabled(key)){cancelFade158();pause();return}
 const v=targetVolume158(key);
 if(current!==key){
  const change=()=>{if(context()!==key||!enabled(key))return;pause();current=key;retryAt=0;player.src=key==='menu-epic'?'./assets/menu-epic.mp3':'./assets/audio974/'+key+'.mp3';player.volume=key==='menu-epic'?0:v;play();if(key==='menu-epic')fadeTo158(v)};
  if(current==='menu-epic'&&!player.paused&&!immediate){if(!fade158)fadeTo158(0,change);return}
  cancelFade158();change();return
 }
 if(!fade158&&Math.abs(player.volume-v)>.001)player.volume=v;
 if(player.error&&Date.now()>=retryAt){player.load();retryAt=0;}
 play()
}
let menuRequested160=false;
function menuUI158(){
 if(!menuButton158)return;
 const on=menuRequested160&&current==='menu-epic'&&!player.paused;
 const symbol=on?'⏸':'▶';
 const icon=menuButton158.querySelector('span');
 if(icon.textContent!==symbol)icon.textContent=symbol;
 menuButton158.setAttribute('aria-pressed',String(on));
 menuButton158.dataset.on=String(on);
 const it=document.documentElement.lang==='it';
 menuButton158.setAttribute('aria-label',on?(it?'Pausa musica':'Pause music'):(it?'Riproduci musica':'Play music'));
}
function failed160(){
 if(current==='menu-epic'){menuRequested160=false;cancelFade158();menuUI158()}
}
menuButton158?.addEventListener('click',()=>{
 if(context()!=='menu-epic')return;
 menuRequested160=!menuRequested160;
 unlocked=true;retryAt=0;sync(true);menuUI158()
});
for(const event of ['playing','pause','play'])player.addEventListener(event,menuUI158);
player.addEventListener('error',failed160);
new MutationObserver(menuUI158).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
menuUI158();
player.addEventListener('error',()=>{retryAt=Date.now()+5000;pending=null;});
function settings(){by('music936').checked=get('music936','no')==='yes';by('ambientTrack939').value=get('ambientTrack939','space-atmosphere');by('musicVolume936').value=Math.round(volume('musicVolume936')*100);by('effectVolume936').value=Math.round(volume('effectVolume936')*100);if(by('clickVolume1007'))by('clickVolume1007').value=Math.round(volume('clickVolume1007')*100);by('vibrate936').checked=get('vibrate936',get('effects924','no'))==='yes'}
by('music936').addEventListener('change',()=>{set('music936',by('music936').checked?'yes':'no');unlocked=true;retryAt=0;sync(true)});
by('vibrate936').addEventListener('change',()=>set('vibrate936',by('vibrate936').checked?'yes':'no'));
by('ambientTrack939').addEventListener('change',()=>{set('ambientTrack939',by('ambientTrack939').value);sync(true)});
for(const id of ['musicVolume936','effectVolume936','clickVolume1007'])by(id)?.addEventListener('input',()=>{set(id,by(id).value);if(id==='musicVolume936')sync()});
function unlock(){const first=!unlocked;unlocked=true;if(first||player.paused)sync(first)}
document.addEventListener('pointerup',unlock,{passive:true});document.addEventListener('click',unlock,{passive:true});document.addEventListener('keydown',unlock,{passive:true});
document.addEventListener('visibilitychange',()=>sync());
window.addEventListener('pagehide',()=>{cancelFade158();pause()});window.addEventListener('pageshow',()=>sync());
setInterval(()=>{if(!document.hidden&&unlocked)sync()},650);
const menuObserver158=new MutationObserver(()=>{if(unlocked)sync()});for(const id of ['launch92','story926','world']){const el=by(id);if(el)menuObserver158.observe(el,{attributes:true,attributeFilter:['hidden','open','class']})}
const laserSrc='data:audio/mpeg;base64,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';
const laserAudio=new Audio(laserSrc);laserAudio.preload='auto';
// Short non-musical Web Audio transients, triggered by the existing fire controls.
const sounds149={
 plasma:['sine',510,65,.32,1],railgun:['sawtooth',1800,90,.13,1],
 ion:['triangle',155,1280,.21,1],arc:['square',880,166,.075,2],
 quantum:['triangle',1120,340,.085,3],photon:['sine',1730,760,.06,4],
 gravity:['sine',220,36,.4,1],fusion:['sawtooth',330,58,.21,2],
 nova:['triangle',920,52,.37,1],singularity:['sine',60,480,.42,1]
};
let synth149;
function laser(id){
 const gain=volume('effectVolume936');
 if(get('effects924','no')!=='yes'||document.hidden||!gain)return;
 if(sounds149[id])try{
  const ctx=synth149??=new AudioContext();
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  const [wave,from,to,duration,count]=sounds149[id];
  for(let i=0;i<count;i++){
   const osc=ctx.createOscillator(),env=ctx.createGain(),t=ctx.currentTime+i*.065;
   osc.type=wave;osc.frequency.setValueAtTime(from,t);osc.frequency.exponentialRampToValueAtTime(to,t+duration);
   env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(gain*(wave==='square'||wave==='sawtooth' ? .055 : .13),t+.005);
   env.gain.exponentialRampToValueAtTime(.0001,t+duration);
   osc.connect(env);env.connect(ctx.destination);osc.start(t);osc.stop(t+duration+.01);
   osc.onended=()=>{osc.disconnect();env.disconnect()}
  }
  return
 }catch{}
 try{laserAudio.pause();laserAudio.currentTime=0;laserAudio.volume=gain;laserAudio.play().catch(()=>{})}catch{}
}

const conquestAudio=new Audio('./assets/conquest.mp3');conquestAudio.preload='auto';
function conquest(){if(get('effects924','no')!=='yes'||document.hidden||volume('effectVolume936')===0)return;try{conquestAudio.pause();conquestAudio.currentTime=0;conquestAudio.volume=volume('effectVolume936');conquestAudio.play().catch(()=>{})}catch{}}
// Universfield - Computer Mouse Click 352734 (trimmed user-provided sample)
const menuClickAudio=new Audio('data:audio/mpeg;base64,//NIxAAaK9jAAADOeOKwkcUMOIFiA4RRFYjIy4pkaOn///6Kijw1EoMBIJZh5h6f/Z26nMWPM9GMU412PMVn1QdGwwEgljioa7fVCo8MCwmYei/9Lv+znmTzCoqEkPCcHg+ioqMiuzmHpb/////7P0U4sLBuYgs//8QBBQ4QEQDF3IwiA8IRwHg6AODtlPG5//NIxBof080wC0U4AP////+eeinj7mkxwnG5NzBwaGHuZ5jMI4lnnoNGQbnoIgPBILE0QaGeo3ZG1PPc8fG54+5jQfk/9BoNBoQVBoJY3LsgiCQNCCfRShxpMcKnFhHEsgpwPAeDQgpNv//////jgPCyqvGgI73cbYHFfhaMAcz1IBcsDBFAGjnmieB6GAQB//NIxB0jdBYUAZOgAEL3iPP75TOADJwyAIM//oJh4RYg2z//EGCtysAUjEIBYA2///8iw4BlBLQvuAcTH4qCkP/9/ZuH4haeBnwovDUxD8A6QDQCBNonM7//9v/xQggwDSCg7ob+Hzj0OAnG/////////dAaZMMMguTQ1RAOAu20ep2m02uo1Wo1Gw/5u8kA//NIxBIh08cGX4toAjT0igsMgR9Q8fPAowiwSi2nluoTEeQwA+WqagpAgjnTLhPdJNTqQ6ZKlIeBgYqWzJJPeprOxmXDqY8/6fQfVN0S+S5QL7p/12V9a1vM003QN1FxBF1//stet/9y4pFzY0WaLfq////0P6C00U/6BKJ0EDYlDOqeGyvH0sZ7HleR+UGE//NIxA0gOzqMAY9oAPeITQmpqpMumVzQd5qSRgVG6Kz1IurPHy9cwPovVrSNE0KjJa2rZetBEwKBTOImyy6tM19LUasamqKSia9InH3dJa/2RdI6pZduqpJJWr6lM1df9JKk5k6aTuzVqWpJa1L6Kmb//zJReTAIoBRcXDQMjNXVGmz0Op2YzGeg0AoEFYwd//NIxA8cYt7+X4U4AthiHUAGxJRdUPaGzHHi2rxuXMID5Q39T1UmY5Qsn5MxmzCc9/behAYcg2eqM2ZvziAsmEFmT5h///2FhjNMIDcucyqn9P/+Y9SbmKpxCg4n20fu2hwvKDTRwoCEVZrEYkKhxXa9nc7bs3psHQIDAYA37a8pB09tEi+0o+bN2IQPD0da//NIxCAiAlLSX49YAE4tYbGpmTTDcUnWvq4XHcPLHSax1ulvtWHlEdrd5gXP9nbt8o8Xu4PfKTTZc8buuedk1/HXzNSigi6a1Jh0W3i/Vo8p7/mrtXQhzSoKuKxphL7NsRZZCmwkHZkFRYLmXnvtr9ZCLk1qCIOAP/zGAgICAilKUBEsGAlVVr/4ZhYWa/lf//NIxBsjW9Zo8cJAAFVVvlV//9VJFRVtSRU1a5VRUVDkFIAEACDYeoqKipq/8qqqrM1/s2ULHWoqDUGosdqSKrXDMzFCwNgbCpq///+zMyqqqqqrNszNcKq8MULC1QULCxzX//////7N+zNTFCzMzMvqoqDUBUBUGx3KgqCqg6pMQU1FMy4xMDCqqqqqqqqq');menuClickAudio.preload='auto';
const clickPool1007=[menuClickAudio,...Array.from({length:3},()=>{const a=new Audio(menuClickAudio.src);a.preload='auto';return a})];let clickIndex1007=0;
function menuClick(force=false){if((!force&&get('effects924','no')!=='yes')||document.hidden||volume('clickVolume1007')===0)return;try{const a=clickPool1007[clickIndex1007++%clickPool1007.length];a.currentTime=0;a.volume=volume('clickVolume1007');a.play().catch(e=>console.warn('Menu audio:',e.name))}catch(e){console.warn('Menu audio:',e.name)}}
document.addEventListener('click',e=>{if(!e.isTrusted)return;const t=e.target.closest?.('button,[role="button"],input[type="checkbox"],input[type="radio"],input[type="range"],select,summary');if(!t||t.disabled||t.getAttribute('aria-disabled')==='true'||t.id==='hit7'||t.closest('#arena96,#atlas'))return;if(t.id==='sound924'){menuClick(true);return}menuClick()},true);
function finishWelcome989(){clearTimeout(welcomeTimer989);welcomeTimer989=null;welcomeActive989=false;sync()}
function stopWelcome989(){welcomeAudio989.pause();finishWelcome989()}
function welcome989(){
 if(welcomePlayed989||document.hidden||get('effects924','no')!=='yes'||volume('effectVolume936')===0)return;
 welcomePlayed989=true;welcomeActive989=true;sync();welcomeTimer989=setTimeout(stopWelcome989,18000);
 try{welcomeAudio989.currentTime=0;welcomeAudio989.volume=volume('effectVolume936');welcomeAudio989.play().catch(finishWelcome989)}catch{finishWelcome989()}
}
welcomeAudio989.addEventListener('ended',finishWelcome989);welcomeAudio989.addEventListener('error',finishWelcome989);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&welcomeActive989)stopWelcome989()});
by('sound924').addEventListener('change',()=>{if(!by('sound924').checked&&welcomeActive989)stopWelcome989()});
window.ucSound936={settings,laser,conquest,welcome:welcome989,resetWelcome(){stopWelcome989();welcomePlayed989=false},vibration:()=>get('vibrate936',get('effects924','no'))==='yes',effectVolume:()=>volume('effectVolume936')};settings();
})();
