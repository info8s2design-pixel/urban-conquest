const fs=require('fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const game=fs.readFileSync('assets/game.js','utf8');
const env={window:{},state8:{cells:{}},faction:0,feat7:(type,coordinates,properties)=>({geometry:{coordinates},properties})};
vm.createContext(env);
vm.runInContext(fs.readFileSync('assets/energy970.js','utf8')+'\n'+game.slice(game.indexOf('function neighbors954'),game.indexOf('function sectorCenter954')),env);
const row=owner=>({owner,level:1,xy:[1,2]});
for(const [n,d,p] of [[1,0,0],[2,5,5],[3,10,10],[4,10,10],[5,15,15],[9,15,15],[10,20,20],[19,20,20],[20,30,25],[40,30,25]]){
 const st=env.state8;st.cells=Object.fromEntries(Array.from({length:n},(_,i)=>[i+':0',row(0)]));st.carry970=0;
 const g=env.bonus970('0:0');assert.equal(g.defense,d);assert.equal(g.production,p);assert.equal(g.bridges.length,Math.max(0,n-2));
 let sum=0;for(let i=0;i<100;i++){const out=env.income970('0:0');st.carry970=out.carry;sum+=out.amount}
 assert.equal(sum,25*(100+p));assert.equal(st.carry970,0)
}
let c=env.state8.cells;c['19:0'].owner=1;env.resetEnergy970();assert.equal(env.network970(0).groups.length,2);assert.equal(env.bonus970('0:0').defense,20);assert.equal(env.bonus970('20:0').defense,30);assert.equal(env.income970('19:0').amount,25);
const keys=['0:0',...env.neighbors954('0:0'),'2:0','2:-1','1:1'];
// Cross-check all possible local topologies by removing each vertex.
for(let mask=1;mask<(1<<keys.length);mask++){
 const cells=Object.fromEntries(keys.filter((k,i)=>mask&(1<<i)).map(k=>[k,row(0)]));
 const net=env.territoryNetwork954(cells,0);
 for(const k of Object.keys(cells)){const left={...cells};delete left[k];assert.equal(net.strategic.has(k),env.territoryNetwork954(left,0).groups.length>net.groups.length)}
}
const lines=Array.from({length:100},()=>env.feat7('LineString',[[0,0],[1,1]],{t:'#fff'}));
for(const [q,n] of [['low',7],['medium',42],['high',96],['ultra',168]]){
 const start=performance.now();for(let i=0;i<1000;i++)assert.equal(env.flow970(lines,q,i/1000).length,n);
 console.log(q,'ms per flow update',(performance.now()-start)/1000)
}
console.log('PASS 1023 topologies, boundary rates, split, fractional economy');
const canvas={parentNode:null,hidden:false,getContext:()=>({clearRect(){},beginPath(){},fill(){},arc(x){positions.push(x)}})},positions=[];
let clock=100,still=false,moving=false;const listeners={};
Object.assign(env,{canvas,performance:{now:()=>clock},mapLinks950:lines,atlas7:{getZoom:()=>17,isMoving:()=>moving,on:(name,fn)=>{listeners[name]=fn},getCanvasContainer:()=>null,getCanvas:()=>({clientWidth:300,clientHeight:250,after(){canvas.parentNode=null}}),project:([x])=>({x:x*100,y:50})},live7:true,ready7:true,fight7:false,document:{hidden:false},matchMedia:()=>({matches:still})});
env.window.ucPerf946={effective:()=>'low',reduced:()=>true};
vm.runInContext('flowCanvas970=canvas',env);
function render(){positions.length=0;clock+=120;env.drawFlow970();return positions[0]}
assert.notEqual(render(),render());still=true;assert.equal(render(),render());
moving=true;listeners.movestart();assert.ok(canvas.hidden);render();assert.ok(canvas.hidden);moving=false;listeners.moveend();render();assert.ok(canvas.hidden);render();assert.ok(!canvas.hidden);
env.fight7=true;render();assert.ok(canvas.hidden);env.fight7=false;render();assert.ok(!canvas.hidden);env.document.hidden=true;render();assert.ok(canvas.hidden);
let owner=0,selected;
Object.assign(env,{owner8:()=>owner,colors:['cyan','red','green','purple'],goal7:{sector:'0:0'},gridOn7:true,source7:(_,features)=>selected=features[0].properties.t,hex97:()=>[]});
vm.runInContext(game.slice(game.indexOf('function selected128()'),game.indexOf('function pin7()')),env);
for(owner of [0,1,2,3,-1]){env.selected128();assert.equal(selected,env.colors[owner]||'#fff')}
console.log('PASS map pause and resume, low power, motion preference, combat, background and ownership changes');

assert.ok(game.includes("'selectedGlow129'"));assert.ok(game.includes("layer('selectedEdge97','line','selected97',{'line-color':['get','t']"));
