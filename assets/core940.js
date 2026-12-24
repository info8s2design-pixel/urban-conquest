(function(){
let cleanup=null;
function attach(art,levels,faction){
 if(cleanup)cleanup();
 const button=document.createElement('button');button.type='button';button.className='coreToggle940';button.textContent='Visualizza Nucleo 3D';button.setAttribute('aria-expanded','false');
 art.after(button);
 button.onclick=()=>{
 if(button.getAttribute('aria-expanded')==='true'){if(cleanup)cleanup();return}
 if(typeof THREE==='undefined')return;
 const T=THREE,host=document.createElement('div');host.className='coreModel940';art.after(host);art.hidden=true;button.textContent='Torna alla grafica originale';button.setAttribute('aria-expanded','true');
 let ren,scene,frame=0,observer,resize946=()=>{};
 const dispose=()=>{cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener('resize',resize946);scene?.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()});ren?.dispose();ren?.forceContextLoss?.();host.remove();art.hidden=false;button.textContent='Visualizza Nucleo 3D';button.setAttribute('aria-expanded','false');cleanup=null};
 cleanup=dispose;
 try{
 ren=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});ren.setPixelRatio(window.ucPerf946?.ratio(1.5)??Math.min(1.5,devicePixelRatio||1));host.append(ren.domElement);
 scene=new T.Scene();const group=new T.Group();scene.add(group);const cam=new T.PerspectiveCamera(36,1,.1,30);cam.position.set(3.2,2.4,5.1);cam.lookAt(0,.35,0);
 const color=['#32e7ff','#ff614f','#49fa94','#c387ff'][faction]||'#c387ff',lv=levels.map(v=>Math.max(1,Math.min(20,Number(v)||1))),tier=Math.floor(lv.reduce((a,b)=>a+b,0)/15);
 const add=(geo,mat,x,y,z)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);group.add(o);return o};
 const metal=new T.MeshStandardMaterial({color:0x263850,metalness:.65,roughness:.36}),light=new T.MeshBasicMaterial({color});
 const base=add(new T.CylinderGeometry(1.3,1.5,.25,8),metal,0,-.55,0);
 add(new T.CylinderGeometry(1.22,1.32,.05,8),light,0,-.39,0);
 const gem=add(new T.OctahedronGeometry(.47+tier*.035),new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.7,metalness:.4,roughness:.2}),0,.63,0);gem.scale.y=1.4;
 const rings=[];
 for(let i=0;i<3;i++){const a=i*Math.PI*2/3;const height=.55+lv[i]*.045;add(new T.CylinderGeometry(.13,.25,height,6),metal,Math.cos(a)*1.02,-.35+height/2,Math.sin(a)*1.02);add(new T.OctahedronGeometry(.12+lv[i]*.004),light,Math.cos(a)*1.02,-.23+height,Math.sin(a)*1.02);}
 for(let j=0;j<=tier;j++){const r=add(new T.TorusGeometry(.8+j*.08,.025,6,40),light,0,.1+j*.21,0);r.rotation.x=Math.PI/2;rings.push(r)}
 scene.add(new T.HemisphereLight(0xe4f7ff,0x29405e,2));const sun=new T.DirectionalLight(0xffffff,2);sun.position.set(3,5,4);scene.add(sun);
 const resize=()=>{if(host.clientWidth&&host.clientHeight){ren.setPixelRatio(window.ucPerf946?.ratio(1.5)??Math.min(1.5,devicePixelRatio||1));cam.aspect=host.clientWidth/host.clientHeight;cam.updateProjectionMatrix();ren.setSize(host.clientWidth,host.clientHeight,false)}};resize946=resize;window.addEventListener('resize',resize946);resize();if(typeof ResizeObserver==='function'){observer=new ResizeObserver(resize);observer.observe(host)}
 let last=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function tick(t){if(!host.isConnected||!document.getElementById('panel92').open||document.getElementById('detail92').hidden){dispose();return}frame=requestAnimationFrame(tick);if(document.hidden||t-last<1000/(window.ucPerf946?.fps()||30)-1)return;last=t;if(!reduced&&!window.ucPerf946?.reduced()){group.rotation.y=t*.00035;gem.position.y=.63+.07*Math.sin(t*.002);gem.rotation.y=t*.001;rings.forEach((r,i)=>r.rotation.y=.18*Math.sin(t*.001+i))}ren.render(scene,cam)}frame=requestAnimationFrame(tick);
 }catch{dispose();button.textContent='3D non disponibile · Grafica originale'}
 };
}
window.ucCore940={attach};
})();
