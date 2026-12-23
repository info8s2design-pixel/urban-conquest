'use strict';
const launcher92=$('launch92'), panel92=$('panel92'), gps92=$('gps92');
const panes92=['settings92','online90','appSettings85','detail92'];
panel92.insertBefore($('online90'),$('back92'));
$('settings92').append($('appSettings85'));
function settingsGPS92(){
 try{gps92.checked=localStorage.getItem('uc.gps81')==='yes'}catch{}
 resume81=gps92.checked;
}
gps92.onchange=()=>{
 try{localStorage.setItem('uc.gps81',gps92.checked?'yes':'no')}
 catch{gps92.checked=false;$('appStatus85').textContent='Preferenza non salvata.'}
};
function show92(id){
 for(const name of panes92)$(name).hidden=name!==id&&name!=='appSettings85';
 $('home92').hidden=!launcher92.hidden||page81===-1;$('prefs93').hidden=id==='settings92';
 $('back92').textContent=launcher92.hidden?'Torna alla partita':'Menu principale';
 if(!panel92.open)panel92.showModal();
 panel92.scrollTop=0;
}
function main92(){
 if(onlineBusy91){flash8('Attendi la conferma della conquista.');return}
 if(panel92.open)panel92.close();window.ucOnline91.cancel();
 if(live7)leave7();
 if(window.onlineMode91)window.closeOnline91();
 P6.hidden=old6.hidden=dock81.hidden=$('join81').hidden=$('clan81').hidden=true;
 page81=-1;launcher92.hidden=false;launcher92.scrollTop=0;
 settingsGPS92();
}
function onlinePanel92(i){
 if(i===4){show92('online90');return}
 const p=window.ucOnline91.profile();
 if(!p){main92();show92('online90');return}
 const box=$('detail92'), title=document.createElement('h2'), desc=document.createElement('p');
 title.textContent=names81[i]+' · Online';
 const towers=Object.values(state8.cells).filter(c=>c.owner===p.faction);
 desc.textContent=i===2?p.titanium+' Ti · '+p.xp+' XP · Livello '+p.level+'. I potenziamenti della base sono disponibili nella partita offline.':
 teams[p.faction]+' · '+towers.length+' torri alleate nella zona sincronizzata. I clan condivisi non sono ancora disponibili online.';
 const art=document.createElement('div');art.className='scene96 '+(i===2?'core96':'clan96');box.replaceChildren(title,art,desc);show92('detail92');
}
function enterOnline92(){
 if(!panel92.open||$('online90').hidden||!window.ucOnline91.profile())return;
 panel92.close();
 if(window.onlineMode91)return;
 settingsGPS92();launcher92.hidden=true;window.openOnline91();
}
$('net92').onclick=()=>{show92('online90');window.ucOnline91.resume()};
$('account92').onclick=()=>show92('online90');
$('solo92').onclick=()=>{launcher92.hidden=true;offline92()};
$('options92').onclick=settings93;
$('check92').onclick=()=>{$('options92').click();$('update85').click()};
$('back92').onclick=()=>panel92.close();
$('home92').onclick=main92;
function rememberMode93(mode){
 try{if(mode)localStorage.setItem('uc.mode93',mode);else localStorage.removeItem('uc.mode93')}catch{}
}
function resetRadar93(online){
 const filter=$('filter83');
 filter.value='all';filter.querySelector('[value=resource]').disabled=online;
 $('entries8').replaceChildren();radarList8=[];
}
function unavailable93(feature){
 $('detail92').textContent=feature+' · Disponibile solo nella partita offline. Puoi cambiare modalità dalle Impostazioni.';
 show92('detail92');
}
function settings93(){
 window.ucOnline91.cancel();settingsGPS92();
 const inGame=page81>=0;
 $('online93').disabled=inGame&&window.onlineMode91;
 $('offline93').disabled=inGame&&!window.onlineMode91;
 $('account92').hidden=inGame&&!window.onlineMode91;
 $('mode93').textContent=inGame?'Modalità attuale · '+(window.onlineMode91?'Online':'Offline'):'Modalità di gioco';
 show92('settings92');
}
function switch93(net){
 if(onlineBusy91){$('appStatus85').textContent='Attendi la conferma della conquista.';return}
 main92();$(net?'net92':'solo92').click();
}
$('prefs93').onclick=$('gear93').onclick=settings93;
$('online93').onclick=()=>switch93(true);
$('offline93').onclick=()=>switch93(false);
panel92.addEventListener('close',()=>{
 if(panel92.open)return;
 $('onlinePassword90').value='';window.ucOnline91.cancel();
 if(page81===-1&&$('join81').hidden)launcher92.hidden=false;
});
async function launch93(){
 settingsGPS92();
 let mode;
 try{mode=localStorage.getItem('uc.mode93')}catch{}
 if(window.authReturn93){launcher92.hidden=false;show92('online90');return}
 if(!mode&&window.ucOnline91.saved())mode='online';
 if((mode==='offline'||!mode)&&locked81())return offline92();
 if(mode!=='online'){main92();return}
 if(!window.ucOnline91.saved()){main92();$('net92').click();return}
 panel92.classList.add('loading93');
 show92('online90');$('back92').textContent='Menu principale';
 try{await window.ucOnline91.resume()}
 finally{
  panel92.classList.remove('loading93');
  if(!window.onlineMode91&&page81===-1&&$('join81').hidden)launcher92.hidden=false;
 }
}
launch93();
