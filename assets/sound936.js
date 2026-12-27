(function(){
'use strict';
const by=id=>document.getElementById(id);
function get(k,d){try{return localStorage.getItem('uc.'+k)??d}catch{return d}}
function set(k,v){try{localStorage.setItem('uc.'+k,String(v))}catch{}}
const volume=k=>Math.max(0,Math.min(1,Number(get(k,k==='musicVolume936'?'35':'70'))/100||0));
const player=new Audio();player.loop=true;player.preload='auto';
const tracks=new Set(['intro','map','core','clan','battle','wandering','space-atmosphere']);
let unlocked=false,current='',wanted='',wantedAt=0,pending=null,retryAt=0,serial=0;
function context(){if(by('story926')?.open)return 'intro';if(by('world')?.classList.contains('fight96'))return 'battle';if(typeof page81==='undefined'||page81<0)return 'intro';const k=get('ambientTrack939','map');return tracks.has(k)?k:'map'}
function enabled(){return unlocked&&get('music936','no')==='yes'&&!document.hidden}
function pause(){if(!player.paused||pending){serial++;pending=null;player.pause()}}
function play(){if(pending||!player.paused||Date.now()<retryAt)return;const id=++serial;try{const p=player.play();pending=p||null;Promise.resolve(p).then(()=>{if(id===serial){pending=null;retryAt=0;if(!enabled())pause()}}).catch(()=>{if(id===serial){pending=null;retryAt=Date.now()+2500}})}catch{retryAt=Date.now()+2500}}
function sync(immediate=false){
 if(!enabled()){pause();return}
 const v=volume('musicVolume936');if(Math.abs(player.volume-v)>.001)player.volume=v;
 const key=context(),now=performance.now();if(wanted!==key){wanted=key;wantedAt=now}
 if(current!==key){
  if(current&&!immediate&&now-wantedAt<900)return;
  pause();current=key;retryAt=0;player.src='./assets/audio974/'+key+'.mp3';play();return
 }
 if(player.error&&Date.now()>=retryAt){player.load();retryAt=0;}
 play()
}
player.addEventListener('error',()=>{retryAt=Date.now()+5000;pending=null;});
function settings(){by('music936').checked=get('music936','no')==='yes';by('ambientTrack939').value=get('ambientTrack939','map');by('musicVolume936').value=Math.round(volume('musicVolume936')*100);by('effectVolume936').value=Math.round(volume('effectVolume936')*100);by('vibrate936').checked=get('vibrate936',get('effects924','no'))==='yes'}
by('music936').addEventListener('change',()=>{set('music936',by('music936').checked?'yes':'no');unlocked=true;retryAt=0;sync(true)});
by('vibrate936').addEventListener('change',()=>set('vibrate936',by('vibrate936').checked?'yes':'no'));
by('ambientTrack939').addEventListener('change',()=>{set('ambientTrack939',by('ambientTrack939').value);sync(true)});
for(const id of ['musicVolume936','effectVolume936'])by(id).addEventListener('input',()=>{set(id,by(id).value);if(id==='musicVolume936')sync()});
function unlock(){const first=!unlocked;unlocked=true;if(first||player.paused)sync(first)}
document.addEventListener('pointerup',unlock,{passive:true});document.addEventListener('click',unlock,{passive:true});document.addEventListener('keydown',unlock,{passive:true});
document.addEventListener('visibilitychange',()=>sync());
window.addEventListener('pagehide',pause);window.addEventListener('pageshow',()=>sync());
setInterval(()=>{if(!document.hidden&&unlocked)sync()},650);
const laserSrc='data:audio/mpeg;base64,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';
const laserAudio=new Audio(laserSrc);laserAudio.preload='auto';
function laser(){if(get('effects924','no')!=='yes'||document.hidden||volume('effectVolume936')===0)return;try{laserAudio.pause();laserAudio.currentTime=0;laserAudio.volume=volume('effectVolume936');laserAudio.play().catch(()=>{})}catch{}}
const conquestAudio=new Audio('./assets/conquest.mp3');conquestAudio.preload='auto';
function conquest(){if(get('effects924','no')!=='yes'||document.hidden||volume('effectVolume936')===0)return;try{conquestAudio.pause();conquestAudio.currentTime=0;conquestAudio.volume=volume('effectVolume936');conquestAudio.play().catch(()=>{})}catch{}}
// Universfield - Computer Mouse Click 352734 (trimmed user-provided sample)
const menuClickAudio=new Audio('data:audio/mpeg;base64,//NIxAAXadFcVUVQAAkBqkf//qRjh86BwOAAA2OgSAAAGB6C2BTFsjJz3/////z6GGVdD3MHhIxGP3Pf9D3Qwyeeg/cweEjEZOB36g+CARB8uOBAufb6jhc+HxAcB9/nBO8ECjg+o5///0r/MGAybAoAWDIFXFgBMAuBCDdKHlI0ZBI2Ly/lw0SQNDVFZgr9//NIxCUcyw6cAYpoAMwNHU1q0Vf3Ug5mbjwWgdSTRMf+dN0EEK05qXkkyRLyRJL//TTNEEE00zRDRZq0tSVf//Ugbugbv/ra7IomKQUjf/+s/KBgXFHXlULaDVVVMTQ0ubhNBev5YqiCluSGvEVEJL7Da2SLeEujCnc1yfsZ7FcsxlYbxKas01JHPHzC3rDd//NIxDQpo3ZoAY94AOPDxBeQ6Rvj3/tNAT6vV5dU85RY7lBmr9ai1zlCoMB9SkJdQbwo6zJu+M/WdfWpKRM7yhtsZ+K4pj6394+M718Yv//n/e8MMz6sW15N1r8fOr5394tbGv8f/51//jevXVoWawq41jes6rJLpqSzKUMZVrUW7a6bQagUDDMZjMZir74J//NIxBAhHBbqX4tQAnExQ6z3MHDECdMkw4DeT/ZoiCEWzf/KDQGwQh//4LYtCwUHhb+ink888jOFgTwuBCF/+hhIrn80Wx6Is4bkBIU//9m9pJHij8kmFyBi3//6u9mv4/J2MJCYkUjOJDh4zf//932+8/+YcSHmvoYYRuP0YnKEivbkAJJkACFwUrdcMj46//NIxA4e4fquW8wwAHqtNWtacXVq0ZLl0zpKqJJEtapnHI4aEuDByIZj8Nyu5GZnP2JVVV//3n//yRmZn1OeZnP/++TMm1rz/2r+qqqJUMCg4OkO32CI8sFQaBoGgaBk7UDQKhqIgZCYK//1gqG/kSoKhsSgqCoagqGqeJLVD0FS8JinlvOfDkiwCWgkajzk//NIxBUcoYJQNGGGHbW3DkpJSUuk0O5cAqJ+rxukBIBGpUof/6wCQCPUBEsdEoBClQg2JsJsb03zvGm8RJcYV8mzTqkvjXXf5I3KIlkl8Vl+TZpz//v/+ij5ioMr8s3//8lJY8KLf/myzcpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq');menuClickAudio.preload='auto';
function menuClick(){if(get('effects924','no')!=='yes'||document.hidden||volume('effectVolume936')===0)return;try{menuClickAudio.pause();menuClickAudio.currentTime=0;menuClickAudio.volume=volume('effectVolume936')*.65;menuClickAudio.play().catch(()=>{})}catch{}}
document.addEventListener('click',e=>{if(!e.isTrusted)return;const t=e.target.closest?.('button,[role="button"],input[type="checkbox"],input[type="radio"],select');if(!t||t.disabled||t.getAttribute('aria-disabled')==='true'||t.id==='hit7'||t.id==='sound924')return;if(t.closest('#launch92,#panel92,#dock81,#tabs,#story926,#pilot,#join81,#clan81,main,#scan7,#daily83,#lock81')||t.matches('.mobileGear941,.close12'))menuClick()},true);
window.ucSound936={settings,laser,conquest,vibration:()=>get('vibrate936',get('effects924','no'))==='yes',effectVolume:()=>volume('effectVolume936')};settings();
})();
