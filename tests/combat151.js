async function combat151(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const xy=[12,42],sector=key8(xy),fix=()=>({xy,acc:6,speed:0,t:Date.now()});
 let calls=0,reason='',begins=0;
 window.ucOnline91={...ucOnline91,profile:()=>({id:'stub',faction:0,titanium:50}),beginCombat:async()=>{
  begins++;fix7.acc=75;
  return {battle_id:'one',server_now:new Date().toISOString(),started_at:new Date().toISOString(),defense_level:1,shots:8,needed:3,tolerance:12}
 },fireCombat:async()=>{calls++;if(reason)throw Error(reason);return {status:'playing',shots:7,hits:1,hit:true}}};
 launcher92.hidden=true;live7=true;window.onlineMode91=true;onlineReady91=true;faction=0;fix7=fix();goal7={sector,xy,name:'Target'};state8.cells={[sector]:{owner:1,level:1,xy}};
 $('world').hidden=false;active81(0);
 await beginOnline913();
 const session=fight7;
 check(session&&session.id==='one','Lost session on GPS jitter during start');
 await fireOnline913();check(!calls&&fight7===session,'GPS gate');
 fix7=fix();session.origin=performance.now()-1500;
 for(reason of ['Impulso troppo rapido','Posizione non valida','Sincronizzazione battaglia non valida']){
  stamp7=0;await fireOnline913();check(fight7===session&&!$('hit7').disabled,'Transient rejection');
 }
 reason='';stamp7=0;await fireOnline913();check(calls===4&&fight7.h===1,'Manual retry');
 suspendGame();check(fight7===session,'Suspension');
 resumeGame151();check(fight7===session&&begins===1,'Duplicate battle');
 if(combatMode914()==='camera'){
  for(let i=0;i<80&&cameraPending914;i++)await wait(100);
  check(cameraStream914&&$('arena96').classList.contains('camera914'),'Camera did not resume')
 }
 reason='Territorio cambiato';stamp7=0;await fireOnline913();
 check(!fight7&&$('arena96').hidden,'Server termination ignored');
 return 'PASS'
}
