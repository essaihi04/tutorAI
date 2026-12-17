import numpy as np,json,struct,io,sys
LIGHT=len(sys.argv)>1
from PIL import Image
from geo import weld,colors
P=np.fromfile('meshy/sP.bin','f4').reshape(-1,3).astype(float);N=np.fromfile('meshy/sN.bin','f4').reshape(-1,3);U=np.fromfile('meshy/sU.bin','f4').reshape(-1,2);F=np.fromfile('meshy/sF.bin','u4').reshape(-1,3)
W,inv=weld(P);f=inv[F];n=len(W);C0=colors(U,'meshy/tex0.jpeg').astype(float);cnt=np.bincount(inv,minlength=n)
C=np.stack([np.bincount(inv,C0[:,k],n)/cnt for k in range(3)],1)
E=np.unique(np.sort(np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1),axis=0);E=E[E[:,0]!=E[:,1]];deg=np.bincount(E.ravel(),minlength=n)
def diff(v,k,a=.5):
  v=np.asarray(v,float).copy()
  for _ in range(k):
    s=np.bincount(E[:,0],v[E[:,1]],n)+np.bincount(E[:,1],v[E[:,0]],n);v=(1-a)*v+a*s/np.maximum(deg,1)
  return v
sm=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1))
x,y,z=W.T;mx,mn=C.max(1),C.min(1);R,G,B=C.T
white=(mx>150)&(mx-mn<35);skin=(R>140)&(R-B>38)&(G>70);dark=mx<70;red=(R-G>45)&(G<70)
# --- squelette
L=[('Hips',None,(0,-.64,.0)),('Spine','Hips',(0,-.54,0)),('Spine1','Spine',(0,-.45,0)),('Spine2','Spine1',(0,-.36,0)),('Neck','Spine2',(0,-.23,0)),('Head','Neck',(0,-.17,.02))]
for s,g in (('Left',1),('Right',-1)):
  L+=[(s+'Shoulder','Spine2',(g*.13,-.27,.02)),(s+'Arm',s+'Shoulder',(g*.265,-.295,.02)),(s+'ForeArm',s+'Arm',(g*.39,-.41,.02)),(s+'Hand',s+'ForeArm',(g*.515,-.53,.03)),
   (s+'HandThumb1',s+'Hand',(g*.515,-.575,.085)),(s+'HandThumb2',s+'HandThumb1',(g*.51,-.615,.105)),
   (s+'UpLeg','Hips',(g*.135,-.735,.065)),(s+'Leg',s+'UpLeg',(g*.14,-.82,.045)),(s+'Foot',s+'Leg',(g*.145,-.905,.02)),(s+'ToeBase',s+'Foot',(g*.16,-.935,.12))]
  for fn,fz in (('Index',.066),('Middle',.03),('Pinky',-.014)):
    L+=[(f'{s}Hand{fn}1',s+'Hand',(g*.585,-.605,fz)),(f'{s}Hand{fn}2',f'{s}Hand{fn}1',(g*.615,-.65,fz)),(f'{s}Hand{fn}3',f'{s}Hand{fn}2',(g*.635,-.685,fz))]
I={b[0]:i for i,b in enumerate(L)};J=np.array([b[2] for b in L]);w=np.zeros((n,len(L)))
# tÃªte / torse
plane=-.252+(.28-z)*.325
head=(y>plane)&~red&~dark|((y>plane)&dark&(y>-.1))|(white&(z<-.15)&(y>-.3))|(skin&(abs(x)<.4)&(y>-.32)&(z>.1))
head&=~(red&(y<-.1));h=diff(head,2);h[(y>0)]=1;h[(y<-.33)&~((z<-.2)&white)]=0
tor=np.zeros((n,4))
ks=[-.64,-.54,-.45,-.36]
for i in range(4):
  up=sm((y-(ks[i]-.04))/.08) if i else np.ones(n);nx=sm((y-(ks[i+1]-.04))/.08) if i<3 else np.zeros(n);tor[:,i]=up*(1-nx)
for s,g in (('Left',1),('Right',-1)):
  a,e,wr=J[I[s+'Arm']],J[I[s+'ForeArm']],J[I[s+'Hand']];d=(wr-a);Lg=np.linalg.norm(d);d/=Lg;q=W-a;t=q@d;perp=np.linalg.norm(q-t[:,None]*d,axis=1)
  arm=(g*x>.255)&((perp<.095)|(t>Lg*.8))&(y<-.2)&(head==0)&~((g*x<.31)&(y<-.415))
  A=diff(arm*sm((t+.0)/.08),2)*(t>-.05)*np.maximum(sm((y+.43)/.05),g*x>.315);A[(g*x>.34)&(y<-.2)]=1;A*=(y<-.15)
  tE=np.linalg.norm(e-a);fo=sm((t-tE+.045)/.09);ha=sm((t-Lg+.025)/.05)
  # doigts
  dh=J[I[s+'HandMiddle3']]-wr;dh/=np.linalg.norm(dh);th=(W-wr)@dh;hand=(g*x>.48)&(y<-.5)
  thumb=hand&(g*x<.535)&(z>.06)&(y<-.575);tm=diff(thumb*sm((-.56-y)/.04),2)*hand
  fb=sm((th-.085)/.03)*hand*(1-tm);f2=sm((th-.135)/.03);f3=sm((th-.175)/.025)
  zi=np.array([.066,.03,-.014]);k=np.exp(-((z[:,None]-zi)/.013)**2)+1e-9;k=k/k.sum(1,keepdims=True)
  w[:,I[s+'Arm']]+=A*(1-fo);w[:,I[s+'ForeArm']]+=A*fo*(1-ha);hh=A*fo*ha;t2=sm((-.6-y)/.03)
  w[:,I[s+'HandThumb1']]+=hh*tm*(1-t2);w[:,I[s+'HandThumb2']]+=hh*tm*t2;w[:,I[s+'Hand']]+=hh*(1-tm)*(1-fb) if 0 else hh*np.clip(1-tm-fb,0,1)
  for i,fn in enumerate(('Index','Middle','Pinky')):
    v=hh*fb*k[:,i];w[:,I[f'{s}Hand{fn}1']]+=v*(1-f2);w[:,I[f'{s}Hand{fn}2']]+=v*f2*(1-f3);w[:,I[f'{s}Hand{fn}3']]+=v*f2*f3
  leg=(g*x>.02)&(y<-.70)*(abs(g*x-.14)<.11);lw=sm((-.735-y)/.03)*leg;kn=sm((-.80-y)/.04);an=sm((-.89-y)/.02)
  w[:,I[s+'UpLeg']]+=lw*(1-kn);w[:,I[s+'Leg']]+=lw*kn*(1-an);w[:,I[s+'Foot']]+=lw*an
  cl=sm((g*x-.1)/.14)*sm((y+.42)/.1)*.45*(1-h);w[:,I[s+'Shoulder']]+=cl*(1-A)*(1-lw)
w[:,I['Head']]+=h*(1-w.sum(1).clip(0,1));rest=(1-w.sum(1)).clip(0,1)
for i,b in enumerate(('Hips','Spine','Spine1','Spine2')):w[:,I[b]]+=rest*tor[:,i]
w/=w.sum(1,keepdims=True)
# --- visage
def soft(m,k): s=diff(m,k);return np.where(m,np.maximum(s,.97),s)
mou=white&(y>-.165)&(y<.115)&(z>.2)&(abs(x)<.44);hd=(h>.5)
def dil(m,k):
  m=m.copy()
  for _ in range(k):
    q=m.copy();q[E[m[E[:,0]],1]]=1;q[E[m[E[:,1]],0]]=1;m=q
  return m
mou=dil(mou,2)&hd&~dark&~(skin&(y>-.02)&(z>.4)&(abs(x)<.13));M=soft(mou,3)
bro=white&(y>.325)&(y<.475)&(z>.12)&(abs(x)<.315)&hd;bro&=~((y>.452)&(abs(x)<.05))
bro=dil(bro,2)&(y<.475)&~dark;Bm=soft(bro,12)*(1-sm((y-.40)/.04)*~bro)*np.where(bro,1,sm((abs(x)-.015)/.05));fore=np.zeros(n)
D={}
r=W-np.array([0,.06,.40]);D['moustacheUp']=M[:,None]*np.stack([0*x+.10*x*.3,r[:,2]*.34+.05*(abs(x)/.4)**2,-r[:,1]*.34],1)
D['moustacheTilt']=M[:,None]*np.stack([-.06*r[:,1],.10*x,0*x],1)
jw=sm((-.05-y)/.13)*sm((z+.0)/.22)*hd*(1-M)*(y<0);jw=diff(jw,10)*hd*(1-M);D['jawOpen']=jw[:,None]*np.array([0,-.05,-.012])
ck=skin*hd*np.exp(-((abs(x)-.3)/.1)**2-((y-.03)/.09)**2)*sm((z-.05)/.12);ck=diff(ck,4);D['smile']=ck[:,None]*np.stack([.02*np.sign(x),.03+0*x,.018+0*x],1)+M[:,None]*np.stack([.03*np.sign(x)*(abs(x)/.4)**2,.06*(abs(x)/.4)**2,0*x],1)
for s,g in (('Left',1),('Right',-1)):
  D['browUp'+s]=(Bm*(g*x>0))[:,None]*np.array([0,.034,-.009])
ix=np.clip((abs(x)-.06)/.24,0,1);D['browFrown']=Bm[:,None]*np.stack([-.012*np.sign(x),-.028*(1-ix)+.016*ix,.006+0*x],1)
D['browSad']=Bm[:,None]*np.stack([0*x,.035*(1-ix)-.018*ix,0*x],1)
# yeux : surface lisse Ã  la place de l'iris en relief
eyes=json.load(open('eyes.json'));base=W.copy();fit={}
Q=lambda X,Y:np.stack([np.ones_like(X),X,Y,X*X,X*Y,Y*Y],1)
def rob(X,Y,Z):
  k=np.ones(len(X),bool)
  for _ in range(6):
    c=np.linalg.lstsq(Q(X[k],Y[k]),Z[k],rcond=None)[0];e=abs(Q(X,Y)@c-Z);k=e<max(.0015,2.5*np.median(e))
  print('fit',k.sum(),len(k),np.median(e).round(5));return c
for s,e in eyes.items():
  cx,cy=e['c'];rr=np.array(e['r'])/2000;an=np.arctan2(y-cy,x-cx)%(2*np.pi);R0=np.interp(an,np.arange(73)*np.pi/36,np.r_[rr,rr[0]]);d=np.hypot(x-cx,y-cy)
  ic=(-.125,.195) if s=='R' else (.12,.195);ins=(d<R0*1.0)&(z>.12)&(z<.36)&hd&~(dark&(np.hypot(x-ic[0],y-ic[1])>.07))
  m=ins&white&(np.hypot(x-ic[0],y-ic[1])>.068)&(d<R0*.96);c=rob(x[m]-cx,y[m]-cy,z[m]);print(s,ins.sum(),m.sum(),c.round(3),np.abs(Q(x[m]-cx,y[m]-cy)@c-z[m]).max())
  q0=Q(x-cx,y-cy)@c;core=(d<R0*1.0)&(z>.12)&hd&(z<q0+.035)&(z>q0-.06)&~(dark&(np.hypot(x-ic[0],y-ic[1])>.078));print('iris',core.sum());base[core,2]=np.minimum(z[core],q0[core]-.008);fit[s]=dict(c=[cx,cy],r=rr.tolist(),q=c.tolist())
m=skin&(abs(x)<.2)&(y<-.07)&(y>-.245)&(z>.2)&(M<.2);c=rob(x[m],y[m]+.15,z[m]);print('bouche',m.sum(),c.round(3),np.abs(Q(x[m],y[m]+.15)@c-z[m]).max());fit['mouth']=c.tolist()
def nrm(V):
  fn=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]);o=np.stack([sum(np.bincount(f[:,k],fn[:,a],n) for k in range(3)) for a in range(3)],1);return o/np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-12)
n0=nrm(base)
if LIGHT:fit=json.load(open('fit.json'))
else:json.dump(fit,open('fit.json','w'))
for k,m in dict(tete=h,moustache=M,sourcils=Bm,machoire=jw,joues=ck).items():print(k,(m>.5).sum())

# --- GLB léger : positions 16 bits, normales 8 bits, formes du visage creuses, textures WebP
ch=[];bv=[];ac=[];off=0
def blob(b,t=None,st=None):
  global off
  b+=b'\0'*(-len(b)%4);bv.append(dict(buffer=0,byteOffset=off,byteLength=len(b),**({'target':t} if t else {}),**({'byteStride':st} if st else {})));ch.append(b);off+=len(b);return len(bv)-1
def add(**k):ac.append(k);return len(ac)-1
pad=lambda a:np.concatenate([a,np.zeros((len(a),1),a.dtype)],1)
q16=lambda a:np.round(np.clip(a,-1,1)*32767).astype('<i2')
o=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,o,1);ww/=ww.sum(1,keepdims=True);wq=np.round(ww*255).astype(int);wq[:,0]+=255-wq.sum(1)
p=q16(base[inv]);nq=np.round(N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)*127).astype('i1')
at=dict(POSITION=add(bufferView=blob(pad(p).tobytes(),34962,8),componentType=5122,normalized=True,count=len(p),type='VEC3',min=p.min(0).tolist(),max=p.max(0).tolist()),
 NORMAL=add(bufferView=blob(pad(nq).tobytes(),34962,4),componentType=5120,normalized=True,count=len(p),type='VEC3'),
 TEXCOORD_0=add(bufferView=blob(np.round(np.clip(U,0,1)*65535).astype('<u2').tobytes(),34962,4),componentType=5123,normalized=True,count=len(p),type='VEC2'),
 JOINTS_0=add(bufferView=blob(o[inv].astype('u1').tobytes(),34962,4),componentType=5121,count=len(p),type='VEC4'),
 WEIGHTS_0=add(bufferView=blob(wq[inv].astype('u1').tobytes(),34962,4),componentType=5121,normalized=True,count=len(p),type='VEC4'))
tg=[]
for d in D.values():
  dq=q16(d[inv]);dn=np.round(np.clip((nrm(base+d)-n0)[inv]/2,-1,1)*127).astype('i1');k=np.where((abs(dq).max(1)>6))[0];e={}
  ib_=blob(k.astype('<u2').tobytes());e['POSITION']=add(componentType=5122,normalized=True,count=len(p),type='VEC3',min=np.minimum(dq.min(0),0).tolist(),max=np.maximum(dq.max(0),0).tolist(),sparse=dict(count=len(k),indices=dict(bufferView=ib_,componentType=5123),values=dict(bufferView=blob(dq[k].tobytes()))))
  e['NORMAL']=add(componentType=5122,normalized=True,count=len(p),type='VEC3',sparse=dict(count=len(k),indices=dict(bufferView=ib_,componentType=5123),values=dict(bufferView=blob(q16((nrm(base+d)-n0)[inv][k]).tobytes()))));tg.append(e)
assert len(p)<65536
idx=add(bufferView=blob(F.astype('<u2').tobytes(),34963),componentType=5123,count=F.size,type='SCALAR')
im=[]
for path,s_,q in (('meshy/tex0.jpeg',1024,88),('meshy/tex1.png',512,75),('meshy/tex2.png',1024,82)):
  b=io.BytesIO();Image.open(path).convert('RGB').resize((s_,s_),Image.LANCZOS).save(b,'WEBP',quality=q,method=6);print(path,len(b.getvalue())//1024,'Ko');im.append(dict(bufferView=blob(b.getvalue()),mimeType='image/webp'))
nodes=[]
for i,(nm,par,pos) in enumerate(L):
  t=np.array(pos)-(np.array(L[I[par]][2]) if par else 0);nodes.append(dict(name=nm,translation=t.round(5).tolist(),**({'children':c} if (c:=[I[b[0]] for b in L if b[1]==nm]) else {})))
ib=np.tile(np.eye(4,dtype='<f4'),(len(L),1,1));ib[:,3,:3]=-J
ibm=add(bufferView=blob(ib.tobytes()),componentType=5126,count=len(L),type='MAT4')
nodes.append(dict(name='Prof',mesh=0,skin=0))
ex=['KHR_mesh_quantization','EXT_texture_webp']
g=dict(asset=dict(version='2.0',generator='Moalim rig.py',copyright='Base : Meshy AI, CC BY 4.0'),extensionsUsed=ex,extensionsRequired=ex,scene=0,scenes=[dict(nodes=[0,len(L)])],nodes=nodes,skins=[dict(joints=list(range(len(L))),inverseBindMatrices=ibm,skeleton=0)],
 meshes=[dict(name='Prof',primitives=[dict(attributes=at,indices=idx,material=0,targets=tg)],weights=[0]*len(D),extras=dict(targetNames=list(D),face=json.loads(json.dumps(fit),parse_float=lambda v:round(float(v),5))))],
 materials=[dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=1,metallicRoughnessTexture=dict(index=1)),normalTexture=dict(index=2))],
 textures=[dict(sampler=0,extensions=dict(EXT_texture_webp=dict(source=i))) for i in range(3)],samplers=[dict(magFilter=9729,minFilter=9987,wrapS=10497,wrapT=10497)],images=im,accessors=ac,bufferViews=bv,buffers=[dict(byteLength=off)])
js=json.dumps(g,separators=(',',':')).encode();js+=b' '*(-len(js)%4);bb=b''.join(ch)
out='moalim-prof-3d.glb' if LIGHT else 'prof_rig.glb'
open(out,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(bb))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(bb),0x4E4942)+bb);print(out,(28+len(js)+len(bb))//1024,'Ko',len(P),len(F))
