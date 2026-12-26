(function(){
'use strict';
const catalog=[['pulse','Pulse',0,'Impulsi standard','STANDARD'],['plasma','Plasma',500,'Mira +15%','ARMA ENERGETICA'],['railgun','Railgun',1200,'Danno doppio · primi 2 impulsi','ARMA PESANTE'],['precision','Precision Module',350,'Mira +8%','MODULO OTTICO'],['shield','Energy Shield',600,'+2 impulsi','MODULO DIFESA'],['emp','EMP',800,'Nucleo −45% · 12 s','MODULO TATTICO']];
const shapes={
pulse:'<path d="M25 42 94 32 128 40 127 61 85 67 72 88 47 83 55 60 25 57Z"/><path d="m31 43 63-7 20 7-20 8-63 2Z" class="edge"/><path d="M53 51 98 45" class="energy"/><path d="M62 64 79 65 69 83 56 80Z" class="dark"/>',
plasma:'<path d="M12 43 45 34 71 35 89 26 137 32 151 42 144 59 96 65 72 58 61 84 44 80 46 58 12 61Z"/><path d="M81 33 126 36 137 44 126 55 80 53Z" class="dark"/><path d="M87 42h37M87 49h32" class="energy"/><path d="M19 48 53 42 65 47 52 54 19 55Z" class="edge"/>',
railgun:'<path d="M7 39 61 34 70 27 144 30 157 39 157 55 75 58 62 68 45 65 38 85 23 81 30 61 7 61Z"/><path d="M75 35h74v6H75ZM75 47h74v6H75Z" class="edge"/><path d="M77 43h73" class="energy"/><path d="M50 38h16v16H50Z" class="dark"/>',
precision:'<path d="M30 37 50 25 112 25 132 38 132 66 112 79 50 79 30 67Z"/><ellipse cx="106" cy="52" rx="26" ry="25" class="dark"/><ellipse cx="106" cy="52" rx="17" ry="17" class="lens"/><path d="M106 39v26M93 52h26" class="energy"/><path d="M38 43h37M38 60h37" class="edge"/>',
shield:'<path d="m80 10 43 22v31L80 96 37 63V32Z"/><path d="m80 21 32 17v21L80 82 48 59V38Z" class="dark"/><path d="m80 32 20 12v18L80 75 60 62V44Z" class="lens"/><path d="M80 34v39M62 45l36 16M98 45 62 61" class="energy"/>',
emp:'<path d="m80 13 30 15 13 26-13 28-30 13-30-13-13-28 13-26Z"/><path d="m80 25 21 11 9 18-9 19-21 10-21-10-9-19 9-18Z" class="dark"/><circle cx="80" cy="54" r="15" class="lens"/><path d="m85 39-12 16h10l-8 15 17-21H81Z" class="energy"/><path d="M45 43 34 36M115 43l11-7M47 70l-12 8M113 70l12 8" class="edge"/>'
};
function art(id){return '<svg viewBox="0 0 164 108" aria-hidden="true"><defs><linearGradient id="metal973-'+id+'" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#a1adba"/><stop offset=".35" stop-color="#465361"/><stop offset=".65" stop-color="#1b2532"/><stop offset="1" stop-color="#596575"/></linearGradient></defs><ellipse cx="82" cy="91" rx="63" ry="7" fill="#000" opacity=".55"/><g fill="url(#metal973-'+id+')" stroke="#8a99aa" stroke-width="1.1" stroke-linejoin="round">'+shapes[id]+'</g></svg>'}
let epoch=0;
window.openArsenal971=()=>{
 const box=document.getElementById('detail92'),own=++epoch;
 if(typeof show92!=='function'||!box)return;
 ++badgeEpoch923;++progressEpoch98;++rankEpoch915;++intelEpoch919;++missionsEpoch920;
 const make=(tag,txt='',cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};
 const title=make('h2','Arsenale agente'),back=make('button','‹ Profilo agente','arsenalBack973'),status=make('p','Sincronizzazione…','arsenalBalance973'),grid=make('div','','arsenalGrid973'),note=make('small','Un equipaggiamento attivo per battaglia · Bonus verificati dal server','arsenalNote973');
 back.type='button';back.onclick=()=>{++epoch;if(window.onlineMode91)openProfile923();else panel92.close()};status.setAttribute('role','status');
 box.replaceChildren(title,back,status,grid,note);show92('detail92');
 let busy=false;
 const valid=()=>own===epoch&&grid.isConnected&&panel92.open&&!box.hidden;
 async function load(action='read',item='pulse'){
 if(busy)return;busy=true;grid.querySelectorAll('button').forEach(b=>b.disabled=true);status.textContent='Sincronizzazione…';
 try{const r=await window.ucOnline91.arsenal(action,item);if(!valid())return;status.textContent='◆ '+r.titanium.toLocaleString('it-IT')+' Ti disponibili';grid.replaceChildren();
 for(const [id,name,price,desc,type] of catalog){const owned=r.owned.includes(id),active=r.equipped===id;const card=make('article','','arsenalCard973');card.dataset.active=String(active);const visual=make('div','','arsenalArt973');visual.innerHTML=art(id);const button=make('button',active?'Equipaggiato':owned?'Equipaggia':price.toLocaleString('it-IT')+' Ti');button.type='button';button.disabled=active||(!owned&&r.titanium<price);button.onclick=()=>load(owned?'equip':'buy',id);card.append(make('small',type,'arsenalType973'),visual,make('strong',name),make('small',desc,'arsenalDesc973'),button);grid.append(card)}
 }catch(e){if(!valid())return;status.textContent=e.message;grid.replaceChildren();const retry=make('button','Riprova');retry.onclick=()=>load();grid.append(retry)}finally{busy=false}}
 if(!window.onlineMode91||!window.ucOnline91?.profile()){status.textContent='Accedi alla modalità online per utilizzare l’arsenale.';return}load();
};
})();