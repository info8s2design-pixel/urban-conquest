(function(){
'use strict';
const by=id=>document.getElementById(id);
function get(k,d){try{return localStorage.getItem('uc.'+k)??d}catch{return d}}
function set(k,v){try{localStorage.setItem('uc.'+k,String(v))}catch{}}
const volume=k=>Math.max(0,Math.min(1,Number(get(k,k==='musicVolume936'?'35':'70'))/100||0));
// Keep the outgoing track alive until the incoming track is audible.
let active=null,incoming=null,retiring=null,unlocked=false,failed='',ctx=null,master=null,fadeTimer=0,desired='',wantedSince=0;
const urls=new Map(), FADE=1.5;
function context(){if(by('story926')?.open)return 'intro';if(by('world')?.classList.contains('fight96'))return 'battle';if(typeof page81==='undefined'||page81<0)return 'intro';return get('ambientTrack939','map')}
function engine(){try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;if(!ctx){ctx=new A();master=ctx.createGain();master.gain.value=volume('musicVolume936');master.connect(ctx.destination)}if(ctx.state==='suspended')ctx.resume().catch(()=>{});return true}catch{return false}}
function release(t){if(!t)return;t.dead=true;clearTimeout(t.fadeEnd);cancelAnimationFrame(t.raf);try{t.audio.pause();t.audio.removeAttribute('src');t.audio.load();t.source?.disconnect();t.gain?.disconnect()}catch{}}
function stop(){clearTimeout(fadeTimer);release(incoming);release(retiring);release(active);incoming=retiring=active=null;desired=''}
function gain(t,v,seconds=0){if(!t)return;t.fading=seconds>0;clearTimeout(t.fadeEnd);t.fadeEnd=setTimeout(()=>{t.fading=false},seconds*1000+80);if(t.gain&&ctx){const p=t.gain.gain,now=ctx.currentTime;if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(now);else{p.cancelScheduledValues(now);p.setValueAtTime(p.value,now)}if(seconds)p.linearRampToValueAtTime(v,now+seconds);else p.setValueAtTime(v,now)}else{cancelAnimationFrame(t.raf);const from=t.audio.volume,to=v*volume('musicVolume936'),at=performance.now();function step(now){if(t.dead)return;const x=seconds?Math.min(1,(now-at)/(seconds*1000)):1;t.audio.volume=from+(to-from)*x;if(x<1)t.raf=requestAnimationFrame(step)}t.raf=requestAnimationFrame(step)}}
function track(key){if(!urls.has(key)){const raw=atob(window.ucAudioArt936[key]),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);urls.set(key,URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'})))}const audio=new Audio();audio.loop=true;audio.preload='auto';const t={audio,key,dead:false};if(ctx&&master){try{t.gain=ctx.createGain();t.gain.gain.value=0;t.source=ctx.createMediaElementSource(audio);t.source.connect(t.gain);t.gain.connect(master)}catch(e){if(t.source){try{t.source.disconnect()}catch{}}t.gain=null;t.source=null}}if(!t.gain)audio.volume=0;audio.src=urls.get(key);return t}
function enabled(){return unlocked&&get('music936','no')==='yes'&&!document.hidden}
let audioLoading=null,audioRetryAt=0;
function loadAudio946(){if(window.ucAudioArt936||audioLoading||Date.now()<audioRetryAt)return;audioLoading=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='./assets/audio-art936.js';script.onload=resolve;script.onerror=()=>{script.remove();reject(Error('Audio non disponibile'))};document.head.append(script)}).then(()=>{audioLoading=null;sync()}).catch(()=>{audioLoading=null;audioRetryAt=Date.now()+15000})}
function sync(){if(!enabled()){if(active||incoming||retiring)stop();return}if(!window.ucAudioArt936){loadAudio946();return}if(master&&ctx){const p=master.gain;p.setTargetAtTime(volume('musicVolume936'),ctx.currentTime,.04)}const key=context();if(!window.ucAudioArt936?.[key])return;
if(desired!==key){desired=key;wantedSince=performance.now();failed='';if(incoming&&incoming.key!==key){release(incoming);incoming=null}}
if(performance.now()-wantedSince<350)return;
if(retiring||incoming||active?.key===key||failed===key){if(active&&!active.gain&&!retiring&&!active.fading)active.audio.volume=volume('musicVolume936');return}
let t;try{t=track(key);incoming=t;Promise.resolve(t.audio.play()).then(()=>{if(t.dead||incoming!==t||!enabled()||context()!==key){if(incoming===t)incoming=null;release(t);return}incoming=null;retiring=active;active=t;gain(t,1,FADE);if(retiring){gain(retiring,0,FADE);fadeTimer=setTimeout(()=>{release(retiring);retiring=null;sync()},FADE*1000+60)}}).catch(()=>{if(incoming===t){incoming=null;failed=key}release(t)})}catch{if(t)release(t);incoming=null;failed=key}}
function settings(){by('music936').checked=get('music936','no')==='yes';by('ambientTrack939').value=get('ambientTrack939','map');by('musicVolume936').value=Math.round(volume('musicVolume936')*100);by('effectVolume936').value=Math.round(volume('effectVolume936')*100);by('vibrate936').checked=get('vibrate936',get('effects924','no'))==='yes'}
for(const [id,k] of [['music936','music936'],['vibrate936','vibrate936']])by(id).addEventListener('change',()=>{set(k,by(id).checked?'yes':'no');unlocked=true;failed='';engine();sync()});
by('ambientTrack939').addEventListener('change',()=>{set('ambientTrack939',by('ambientTrack939').value);failed='';sync()});
for(const id of ['musicVolume936','effectVolume936'])by(id).addEventListener('input',()=>{set(id,by(id).value);sync()});
document.addEventListener('pointerdown',()=>{unlocked=true;failed='';if(get('music936','no')==='yes'){engine();sync()}},{passive:true});
document.addEventListener('visibilitychange',()=>{failed='';if(enabled())engine();sync()});window.addEventListener('pagehide',()=>{stop();for(const url of urls.values())URL.revokeObjectURL(url);urls.clear()});
setInterval(()=>{if(!document.hidden&&(enabled()||active||incoming||retiring))sync()},150);
window.ucSound936={settings,vibration:()=>get('vibrate936',get('effects924','no'))==='yes',effectVolume:()=>volume('effectVolume936')};settings();
})();
