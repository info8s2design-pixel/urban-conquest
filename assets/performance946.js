(function(){
'use strict';
const read=(k,d)=>{try{return localStorage.getItem('uc.'+k)||d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem('uc.'+k,v)}catch{}};
let quality=read('quality946','auto'),battery=read('battery946','no')==='yes',lastSync=0,server='unknown';
if(!['auto','low','medium','high','ultra'].includes(quality))quality='auto';
const effective=()=>battery?'low':quality==='auto'?((navigator.deviceMemory&&navigator.deviceMemory<=4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)?'low':matchMedia('(pointer:coarse)').matches?'medium':'high'):quality;
const fps=()=>({low:20,medium:30,high:60,ultra:60}[effective()]);
const ratio=(max=2)=>Math.min(max,devicePixelRatio||1,{low:1,medium:1.4,high:2,ultra:2.5}[effective()]);
const reduced=()=>battery||matchMedia('(prefers-reduced-motion: reduce)').matches;
function syncUI(){const q=document.getElementById('quality946'),b=document.getElementById('battery946');if(q)q.value=quality;if(b)b.checked=battery;document.documentElement.dataset.battery946=battery?'yes':'no';document.documentElement.dataset.quality946=effective();}
function connection(){const el=document.getElementById('connection946');if(!el)return;const net=navigator.onLine!==false,online=window.onlineMode91===true;let label,status;if(!net){label='Rete assente';status='error'}else if(!online){label='Rete disponibile · Modalità locale / menu';status='neutral'}else if(server==='ok'){label='Ultima sincronizzazione · '+new Date(lastSync).toLocaleTimeString('it-IT');status='ok'}else if(server==='error'){label='Sincronizzazione non riuscita · Riprovo automaticamente';status='error'}else{label='Server in verifica…';status='neutral'}if(el.textContent!==label)el.textContent=label;el.dataset.status=status;}
function init(){syncUI();const q=document.getElementById('quality946'),b=document.getElementById('battery946');q?.addEventListener('change',()=>{quality=q.value;write('quality946',quality);syncUI();window.dispatchEvent(new Event('resize'))});b?.addEventListener('change',()=>{battery=b.checked;write('battery946',battery?'yes':'no');syncUI();window.dispatchEvent(new Event('resize'))});connection();}
window.ucPerf946={fps,ratio,reduced,effective,syncUI,connection,server:(s)=>{server=s;if(s==='ok')lastSync=Date.now();connection()}};
document.documentElement.dataset.battery946=battery?'yes':'no';document.documentElement.dataset.quality946=effective();
document.addEventListener('DOMContentLoaded',init,{once:true});window.addEventListener('online',connection);window.addEventListener('offline',connection);document.addEventListener('visibilitychange',connection);
})();
