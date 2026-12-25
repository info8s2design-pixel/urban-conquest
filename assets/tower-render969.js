// Indexed, single-mesh GLB subset produced by models/build.py. One draw per tower.
const towers969=(()=>{
 const cache=new Map(),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function load(T,key){
  if(cache.has(key))return cache.get(key);
  const bytes=Uint8Array.from(atob(towerFiles969[key]),c=>c.charCodeAt(0)),buf=bytes.buffer,h=new DataView(buf);
  if(h.getUint32(0,true)!==0x46546c67||h.getUint32(8,true)!==bytes.length)throw Error('GLB 969');
  const end=20+h.getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(bytes.subarray(20,end)));
  function read(i){const a=doc.accessors[i],off=end+8+doc.bufferViews[a.bufferView].byteOffset;return a.componentType===5123?new Uint16Array(buf,off,a.count):new Float32Array(buf,off,3*a.count)}
  const g=new T.BufferGeometry(),pos=[],norm=[],ids=[],rgb=[],idx=[];
  for(const p of doc.meshes[0].primitives){
   const offset=pos.length/3,points=read(p.attributes.POSITION),mt=doc.materials[p.material];
   for(const i of read(p.indices))idx.push(offset+i);
   pos.push(...points);norm.push(...read(p.attributes.NORMAL));
   for(let j=0;j<points.length;j+=3){ids.push(p.material);rgb.push(...mt.pbrMetallicRoughness.baseColorFactor.slice(0,3))}
  }
  for(const [name,list,count] of [['position',pos,3],['normal',norm,3],['alloy',rgb,3],['kind',ids,1]])g.setAttribute(name,new T.Float32BufferAttribute(list,count));
  g.setIndex(idx);g.computeBoundingSphere();g.userData.shared969=true;cache.set(key,g);return g
 }
 const vertexShader=`
 attribute float kind;attribute vec3 alloy;
 varying vec3 N,P,C;varying float K;
 void main(){P=position;N=normal;C=alloy;K=kind;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `;
 const fragmentShader=`
 varying vec3 N,P,C;varying float K;
 uniform vec3 eye,tint;uniform float beat,neutral;
 void main(){
 vec3 n=normalize(N),v=normalize(eye),l=normalize(vec3(-.48,.78,.62));
 if(dot(n,v)<0.)n=-n;
 float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
 float ao=smoothstep(-.25,1.1,P.y)*.65+.35;
 vec3 r=reflect(-v,n);
 float panel=pow(max(0.,dot(r,l)),24.)+pow(max(0.,dot(r,normalize(vec3(.8,.21,-.54)))),11.);
 float strip=pow(max(0.,1.-abs(r.y-.32)),9.);
 vec3 base=mix(C,vec3(dot(C,vec3(.3,.6,.1))),neutral);
 vec3 light=base*(.21+max(0.,dot(l,n))*.93+.27*n.y)+vec3(.55,.73,1.)*(panel*.94+strip*.32);
 light+=tint*(rim*.43+.19*max(0.,dot(n,normalize(vec3(.7,.3,-.74)))));
 light*=ao;
 if(K>2.5){float plasma=.5+.5*sin(P.y*8.+beat*3.+n.x*2.);light=tint*(1.15+beat*.4+plasma*.55)+vec3(.12+rim*.84+.25*plasma);}
 gl_FragColor=vec4(pow(clamp(light,0.,1.),vec3(.4545)),1.);
 }`;
 function create(T,f,lv){
  const valid=f>=0&&f<4,key=(valid?f:0)*3+(lv>=7?2:lv>=4?1:0);
  const uniforms={tint:{value:new T.Color(valid?[0x08cfff,0xff400a,0x24ff70,0xb142ff][f]:0xc2dae5)},neutral:{value:valid?0:1},eye:{value:new T.Vector3(5,2,8)},beat:{value:0}};
  const mat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide});
  const group=new T.Mesh(load(T,key),mat);
  group.userData.tick969=(t,hit=0)=>{uniforms.beat.value=quiet?0:Math.sin(t*.003)*.8+hit};
  return {group,uniforms}
 }
 return {create,quiet}
})();
