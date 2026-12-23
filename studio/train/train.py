# Apprentissage du réseau d'écoute (JAX, processeur seul, un peu moins d'une heure pour 12000 pas).
#   node gen.js 1 60 exercices        génère des exercices annotés (.on : sortie de hear(), .json : notes)
#   python3 train.py 12000 poids.npz exercices=.09 maison=.07 guitarset=.18 mixages=.66     dossiers au même format, avec leur part
#   python3 pack.py poids.npz ../../src/weights.js
# Poids livrés : partis de zéro, 12000 pas, avec les parts ci-dessus : exercices de gen.js, quatre morceaux de Larsen à cinq vitesses,
# prises de GuitarSet (reel.js, guitariste 05 mis de côté) et 1590 mixages annotés (mix.js : GuitarSet, Groove MIDI, NSynth, VocalSet).
# Aucun titre du commerce n'a servi à l'apprentissage.
import sys, json, time, glob, numpy as np, jax, jax.numpy as jnp, optax
from scipy.signal import find_peaks
steps,dst=int(sys.argv[1]),sys.argv[2]; JEUX=[a.split('=') for a in sys.argv[3:]]; FPS=22050/220; C,B=4,72; TL=320; rng=np.random.default_rng(1)
def load(f):
    x=np.fromfile(f,np.uint8).reshape(-1,C,B); L=json.load(open(f[:-3]+'.json')); n=len(x); on=np.zeros(n,np.float32); ho=np.zeros(n,np.float32); ch=np.full(n,-1,np.float32) # annotations : [début, hauteur, durée, accord 0/1]
    for t,_,d,c in L:
        f=t*FPS; i=int(round(f))
        for j in range(max(0,i-3),min(n,i+4)): on[j]=max(on[j],np.exp(-.5*((j-f)/1.05)**2))
        if i<n: ch[max(0,i-1):i+2]=c
        if d>.3: ho[max(0,i):int((t+d)*FPS)]=1
    return dict(k=f,x=x,on=on,ho=ho,ch=ch,T=np.array(sorted(a[0] for a in L)))
def prf(p,g,w=.045):
    i=j=m=0
    while i<len(p) and j<len(g):
        e=p[i]-g[j]
        if abs(e)<=w: m+=1; i+=1; j+=1
        elif e<0: i+=1
        else: j+=1
    P,R=m/max(1,len(p)),m/max(1,len(g)); return P,R,2*P*R/max(1e-9,P+R)
J=[([load(f) for f in sorted(glob.glob(d+'/*.on'))],float(q)) for d,q in JEUX]; te=[L.pop(0) for L,_ in J if len(L)>1]
tr=[d for L,_ in J for d in L]; w=np.array([len(d['x'])*q/sum(len(e['x']) for e in L) for L,q in J for d in L]); w/=w.sum()
def batch(n=16):
    X=np.zeros((n,TL,B,C),np.float32); Y=np.zeros((n,TL,3),np.float32)
    for i in range(n):
        d=tr[rng.choice(len(tr),p=w)]; a=rng.integers(0,len(d['x'])-TL); x=d['x'][a:a+TL].astype(np.float32)/160
        s=rng.integers(-3,4); 
        if s: x=np.roll(x,s,2); (x.__setitem__((slice(None),slice(None),slice(0,s)),0) if s>0 else x.__setitem__((slice(None),slice(None),slice(s,None)),0))
        g=np.interp(np.arange(B),np.linspace(0,B-1,6),rng.normal(0,.09,6))+rng.normal(0,.08); x=np.where(x>.01,np.maximum(0,x+g[None,None]),0)
        r=rng.random()
        if r<.3: x[:,2:]=0
        elif r<.6: x[:,2:]=np.maximum(0,x[:,2:]+rng.normal(0,.15))
        X[i]=x.transpose(0,2,1); Y[i,:,0]=d['on'][a:a+TL]; Y[i,:,1]=d['ho'][a:a+TL]; Y[i,:,2]=d['ch'][a:a+TL]
    return X+rng.normal(0,.015,X.shape).astype(np.float32),Y
D=64; DIL=[1,2,4,8,16,32,1,4,16]
def init(k):
    ks=iter(jax.random.split(k,40)); g=lambda s,f,m=1.:jax.random.normal(next(ks),s)*m*np.sqrt(2/f); p={}
    p['c1']=g((3,5,C,16),60); p['b1']=jnp.zeros(16); p['c2']=g((3,3,16,24),144); p['b2']=jnp.zeros(24); p['p']=g((8*24,D),192); p['bp']=jnp.zeros(D)
    for i,_ in enumerate(DIL): p[f't{i}']=g((3,D,D),3*D); p[f'tb{i}']=jnp.zeros(D); p[f'u{i}']=g((D,D),D,.15); p[f'ub{i}']=jnp.zeros(D)
    p['o']=g((D,3),D,.1); p['bo']=jnp.array([-2.5,-1.5,-1.]); return p
def conv(x,w,b): return jax.lax.conv_general_dilated(x,w,(1,1),'SAME',dimension_numbers=('NHWC','HWIO','NHWC'))+b
def pool(x): return jax.lax.reduce_window(x,-jnp.inf,jax.lax.max,(1,1,3,1),(1,1,3,1),'VALID')
def net(p,x,key=None,dr=.2):
    ks=jax.random.split(key,20) if key is not None else None
    def do(h,i): 
        if key is None: return h
        m=jax.random.bernoulli(ks[i],1-dr,(h.shape[0],1,h.shape[-1])); return h*m/(1-dr)
    h=pool(jax.nn.relu(conv((x-.35)*2.5,p['c1'],p['b1']))); h=pool(jax.nn.relu(conv(h,p['c2'],p['b2']))); h=h.reshape(h.shape[0],h.shape[1],-1); h=do(jax.nn.relu(h@p['p']+p['bp']),0)
    for i,d in enumerate(DIL):
        z=jax.lax.conv_general_dilated(h,p[f't{i}'],(1,),'SAME',rhs_dilation=(d,),dimension_numbers=('NHC','HIO','NHC'))+p[f'tb{i}']; z=do(jax.nn.relu(z),i+1); h=h+z@p[f'u{i}']+p[f'ub{i}']
    return h@p['o']+p['bo']
bce=lambda l,y: jnp.maximum(l,0)-l*y+jnp.log1p(jnp.exp(-jnp.abs(l)))
def loss(p,x,y,k):
    l=net(p,x,k); m=y[...,2]>=0; return (bce(l[...,0],y[...,0])*(1+2.5*y[...,0])).mean()*2+.4*bce(l[...,1],y[...,1]).mean()+.4*(bce(l[...,2],y[...,2])*m).sum()/(m.sum()+1)
opt=optax.chain(optax.clip_by_global_norm(1.),optax.adamw(optax.cosine_onecycle_schedule(steps,2.5e-3,.15),weight_decay=.02))
@jax.jit
def step(p,o,x,y,k): v,g=jax.value_and_grad(loss)(p,x,y,k); u,o=opt.update(g,o,p); return optax.apply_updates(p,u),o,v
fw=jax.jit(lambda p,x:jax.nn.sigmoid(net(p,x)))
def run(p,d):
    x=(d['x'].astype(np.float32)/160).transpose(0,2,1); n=len(x); o=np.zeros((n,3),np.float32); S=2000; P=140
    for a in range(0,n,S): z=np.zeros((S+2*P,B,C),np.float32); i0=max(0,a-P); i1=min(n,a+S+P); z[i0-(a-P):i1-(a-P)]=x[i0:i1]; r=np.asarray(fw(p,z[None]))[0,P:P+S]; o[a:a+S]=r[:n-a]
    return o
def peaks(o,th): 
    q=find_peaks(o,height=th,distance=4)[0]; q=q[(q>0)&(q<len(o)-1)]; a,b,c=o[q-1],o[q],o[q+1]; return (q+.5*(a-c)/(a-2*b+c-1e-9))/FPS
def score(p,d): o=run(p,d); return max((prf(peaks(o[:,0],t),d['T'])[::-1]+(t,)) for t in np.arange(.15,.75,.05)),o
p=init(jax.random.PRNGKey(0)); o=opt.init(p); t0=time.time(); av=None
for i in range(steps):
    x,y=batch(); p,o,v=step(p,o,x,y,jax.random.PRNGKey(i)); av=float(v) if av is None else .98*av+.02*float(v)
    if (i+1)%500==0 or i+1==steps: print(i+1,'perte %.3f'%av,'%.0fs'%(time.time()-t0),'fichiers mis de côté : F %.3f'%np.mean([score(p,d)[0][0] for d in te]),flush=True); np.savez(dst,**{k:np.asarray(v) for k,v in p.items()})
