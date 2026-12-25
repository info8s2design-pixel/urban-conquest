"""Generate indexed glTF 2.0 towers, Y up. Run from repository root."""
import numpy as np,json,struct,base64,os
from math import *
V=np.array
pi2=2*pi
def axis(a):return V([cos(a),0,sin(a)])
Y=V([0,1,0])
def unit(a):return a/max(1e-10,np.linalg.norm(a))
def surface(grid,m,closed=False):
 g=V(grid);l,n,_=g.shape;dx=np.roll(g,-1,1)-np.roll(g,1,1)
 dy=(np.roll(g,-1,0)-np.roll(g,1,0)) if closed else np.gradient(g,axis=0)
 normals=np.cross(dy,dx);normals/=np.maximum(np.linalg.norm(normals,axis=2,keepdims=True),1e-10)
 v,no,ix=parts[m];off=len(v);v.extend(g.reshape(-1,3));no.extend(normals.reshape(-1,3))
 for i in range(l if closed else l-1):
  for j in range(n):
   a=off+i*n+j;b=off+i*n+(j+1)%n;c=off+(i+1)%l*n+j;d=off+(i+1)%l*n+(j+1)%n
   ix.extend([a,c,b,b,c,d])
def lathe(pro,m=1,n=24):
 surface([[axis(a*pi2/n)*r+Y*y for a in range(n)] for y,r in pro],m)
def band(y,r,h,m=1,n=28):
 k=min(.035,h*.27)
 lathe([(y-h/2,r*.83),(y-h/2,r-k),(y-h/2+k,r),(y+h/2-k,r),(y+h/2,r-k),(y+h/2,r*.83)],m,n)
def sweep(points,widths,m=1,ratio=1,n=8,closed=False,ref=Y):
 rows=[]
 for i,p in enumerate(points):
  t=unit(points[(i+1)%len(points) if closed else min(i+1,len(points)-1)]-points[i-1 if closed else max(i-1,0)])
  x=unit(np.cross(t,ref));z=np.cross(x,t);w=widths[i] if isinstance(widths,list) else widths
  rows.append([p+w*(x*cos(a*pi2/n)+z*ratio*sin(a*pi2/n)) for a in range(n)])
 surface(rows,m,closed)
def orbit(y,r,w,m=2,tilt=0,spin=0,span=pi2,start=0,n=36):
 u=axis(spin);v=axis(spin+pi/2)*cos(tilt)+Y*sin(tilt)
 sweep([Y*y+r*(u*cos(a)+v*sin(a)) for a in np.linspace(start,start+span,n,endpoint=span!=pi2)],w,m,1,6,span==pi2,np.cross(u,v))
def blade(a,knots,m=1,ratio=.52,edge=True):
 arr=[]
 for j in range(len(knots)-1):
  p,q,r,s=[V(knots[min(max(i,0),len(knots)-1)]) for i in [j-1,j,j+1,j+2]]
  for t in (0,.333,.667):arr.append(.5*(2*q+(-p+r)*t+(2*p-5*q+4*r-s)*t*t+(-p+3*q-3*r+s)*t**3))
 arr.append(V(knots[-1]))
 pts=[Y*y+axis(a+tw)*rad for y,rad,w,tw in arr]
 widths=[max(.003,x[2]) for x in arr];ref=axis(a+pi/2)
 sweep(pts,widths,m,ratio,10,False,ref)
 if edge:
  path=[]
  for i,p in enumerate(pts):
   t=unit(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)])
   path.append(p-unit(np.cross(t,ref))*widths[i])
  sweep(path,[min(.028,.22*w) for w in widths],3,1,5,False,ref)
def ball(y,r,stretch=1,m=3):
 lathe([(y+r*sin(a)*stretch,max(.002,r*cos(a))) for a in np.linspace(-pi/2,pi/2,13)],m,24)
def create(f,k):
 global parts
 parts=[([],[],[]) for _ in range(4)]
 R=1.03+.09*k
 lathe([(0,.01),(0,R*.9),(.08,R),(.22,R),(.33,R*.82),(.36,.6),(.6,.55),(.64,.01)],0)
 band(.14,R+.012,.045,3);band(.31,R*.9,.12,2);band(.43,.75,.11,1);band(.52,.68,.052,3)
 for i in range(8):
  a=i*pi/4
  orbit(.24,R+.008,.026,2,span=.54,start=a,n=7)
 for i in range(k):
  orbit(.54+i*.14,R+.08*i,.047,1);orbit(.59+i*.14,R+.08*i,.014,3)
 if f==0:
  lathe([(.48,.58),(.76,.67),(.95,.5),(1.2,.36),(2.3,.24),(2.6,.38),(2.69,.2)],1)
  for y,r in [(.94,.54),(1.12,.46),(2.35,.32),(2.55,.4)]:band(y,r,.08,2)
  for i in range(3):
   a=i*pi2/3
   blade(a,[(.32,.68,.03,0),(.86,.85,.21,0),(1.5,.71,.18,.08),(2.84,.56,.11,.14),(3.68+.21*k,.77,.004,.19)],2)
  ball(3.12,.31,.98+.4*k)
  lathe([(2.56,.14),(3.13,.09),(4.25+.14*k,.006)],3,12)
  for i in range(1+k):
   y=2.69+.38*i
   orbit(y,.91+i*.065,.075,1,.28*(-1)**i);orbit(y,.99+i*.065,.021,3,.28*(-1)**i)
  if k==2:
   for i in range(3):blade(i*pi2/3+pi/3,[(.38,.8,.01,0),(.88,1.18,.13,0),(2.28,1.03,.005,0)],1)
 if f==1:
  lathe([(.38,.72),(1.02,.52),(1.25,.78),(1.55,.71),(2.22,.44),(2.62,.12)],0)
  for i in range(5):band(.72+.18*i,.71+.035*i,.12,1 if i%2 else 2,18)
  ball(2.5,.46,1.76)
  for i in range(4):
   a=i*pi/2+.24
   blade(a,[(.33,.68,.015,0),(1.05,1,.3,0),(1.76,.66,.29,.03),(2.36,.86,.27,.12),(3.03,1.17,.155,.14),(3.8+.28*k,.88,.004,.25)],1,.84)
   blade(a+.78,[(.35,.91,.01,0),(1.26,.8,.19,0),(1.76,1.09,.135,0),(2.3+.24*k,1.28,.004,0)],2,.78)
   if k:blade(a,[(1.9,.64,.04,0),(2.74,.65,.16,.13),(3.62,.39,.01,.23)],2)
   if k==2:blade(a+.79,[(.4,1,.01,0),(.83,1.34,.16,0),(1.45,1.47,.004,0)],0)
  lathe([(2.35,.28),(3.15,.22),(3.58,.1),(4.04+.21*k,.002)],3,14)
 if f==2:
  for i in range(2):
   a=pi*i+.3
   for off,w,m in [(0,.255,1),(.26,.061,2),(-.26,.045,3)]:
    path=[axis(a+off+u*(4.7+k*.59))*(.48+.18*cos(u*6.28))+Y*(.37+3*u) for u in np.linspace(0,1,27)]
    sweep(path,[w*(1-.5*u) for u in np.linspace(0,1,27)],m,1,10)
  lathe([(.52,.21),(1.6,.09),(2.8,.18),(3.28,.08)],3,16)
  ball(3.35,.39,1.46)
  for i in range(3+k):
   a=i*pi2/(3+k)
   blade(a,[(2.46,.21,.01,0),(2.85,.78,.2,.3),(3.54,.79,.18,.73),(4.06+.21*k,.29,.004,1.05)],1,.65)
   if k:blade(a,[(.3,.69,.01,0),(.83,1.02,.15,.13),(1.66+.3*k,.84,.005,.68)],2)
  if k==2:orbit(3.41,1.01,.028,3,.52)
 if f==3:
  lathe([(.44,.62),(.7,.74),(.94,.38),(1.34,.17),(1.61,.3),(1.78,.01)],1)
  for i in range(3):band(.73+i*.25,.78-i*.14,.06,3 if i==1 else 2)
  ball(2.85,.64,1,0)
  spin=-.54
  for i in range(2):
   a=spin+pi*i
   blade(a,[(.4,.51,.015,0),(1.15,.61,.22,0),(2.14,1.22,.21,0),(3.05,1.28,.158,0),(3.88,.88,.09,0),(4.32+.14*k,.24,.003,0)],1,.87)
  orbit(2.85,.72,.066,3,pi/2,spin)
  orbit(2.85,.86,.042,2,pi/2,spin)
  if k:orbit(2.85,.97,.055,3,-.48,spin+.4)
  if k==2:
   orbit(2.85,1.09,.065,2,.56,spin)
   for i in range(2):blade(spin+pi*i,[(.49,.88,.02,0),(1.62,1.37,.13,0),(2.83,1.58,.003,0)],2)
def export(f,k):
 name=['Nexus','Inferno','Venom','Eclipse'][f]+str(k+1)
 rgb=[[.02,.53,1],[1,.082,.009],[.03,.94,.18],[.55,.075,1]][f]
 mats=[]
 for i,c in enumerate([[.018,.026,.045],[[.16,.25,.35],[.34,.079,.04],[.032,.22,.15],[.107,.064,.21]][f],[.47,.56,.68],rgb]):
  mats.append(dict(name=['Obsidian','Alloy','Titanium','Reactor'][i],pbrMetallicRoughness=dict(baseColorFactor=c+[1],metallicFactor=.73 if i!=3 else .05,roughnessFactor=.28),emissiveFactor=rgb if i==3 else [0,0,0],doubleSided=True))
 data=bytearray();views=[];acc=[];pr=[]
 def add(arr,ix=False):
  a=np.array(arr,dtype='<u2' if ix else '<f4')
  views.append(dict(buffer=0,byteOffset=len(data),byteLength=a.nbytes,target=34963 if ix else 34962));data.extend(a.tobytes());data.extend(bytes(-len(data)%4))
  acc.append(dict(bufferView=len(views)-1,componentType=5123 if ix else 5126,count=len(a),type='SCALAR' if ix else 'VEC3',min=np.atleast_1d(a.min(axis=0)).tolist(),max=np.atleast_1d(a.max(axis=0)).tolist()))
  return len(acc)-1
 for m,(v,no,ix) in enumerate(parts):pr.append(dict(attributes=dict(POSITION=add(v),NORMAL=add(no)),indices=add(ix,True),material=m))
 doc=dict(asset=dict(version='2.0',generator='Urban Conquest 969'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name=name)],meshes=[dict(primitives=pr)],materials=mats,buffers=[dict(byteLength=len(data))],bufferViews=views,accessors=acc)
 j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
 b=struct.pack('<4sIII4s',b'glTF',2,28+len(j)+len(data),len(j),b'JSON')+j+struct.pack('<I4s',len(data),b'BIN\0')+data
 open('models/'+name+'.glb','wb').write(b);print(name,len(b),sum(len(p[2])//3 for p in parts))
 return base64.b64encode(b).decode()
pack=[]
for f in range(4):
 for k in range(3):create(f,k);pack.append(export(f,k))
open('assets/towers969.js','w').write('const towerFiles969='+json.dumps(pack)+';\n')
