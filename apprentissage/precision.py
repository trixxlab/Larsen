"""Larsen Précision. Cent passes de vérification des événements produits par Scène.
Les matrices de Scène restent fixes. Le nouveau réseau apprend une correction
du score des candidats en privilégiant la capture et les attaques rapides.
"""
import os
os.environ['OPENBLAS_NUM_THREADS']='2'
os.environ['OMP_NUM_THREADS']='2'
from pathlib import Path
import numpy as np
import sys,json,time,math,hashlib
src=Path(sys.argv[1])
dst=Path(sys.argv[2])
dst.mkdir(exist_ok=True,parents=True)
seed=64317
rng=np.random.default_rng(seed)
def load(split):
    d=json.loads((src/(split+'.json')).read_text())
    x=np.fromfile(src/(split+'.dat'),'<f4').reshape(d['total'],d['width'])
    assert np.isfinite(x).all()
    meta=[]
    for row in d['rows']:
        # Scène est apparié d'abord. Un repère ne peut être réutilisé pour
        # apprendre une seconde attaque à proximité.
        t,keep,near,run=np.array(row['events']).T
        gold=np.array(row['target'])
        close=np.diff(gold)<=.1000001
        fast=np.r_[close,False]|np.r_[False,close]
        used=set()
        y=np.zeros(len(t));speed=y.copy()
        pairs=[]
        for i,k in enumerate(t):
            j=gold.searchsorted(k)
            for h in (j-1,j):
                if 0<=h<len(gold) and abs(gold[h]-k)<=.045:
                    pairs.append((-keep[i],abs(gold[h]-k),i,h))
        for _,delta,i,h in sorted(pairs):
            if y[i] or h in used:continue
            y[i]=1;speed[i]=fast[h];used.add(h)
        meta.append(np.column_stack([y,keep,near,run,speed,np.full(len(t),row['name']=='prive')]))
    return x,np.vstack(meta).astype('f')
X,T=load('train')
Z,V=load('validation')
y,keep,near,run,fast,priv=T.T
alpha=(1+3.8*priv)*(1+.40*fast+.25*(1-y)*keep)
alpha/=alpha.mean()
mu=X.mean(0,dtype=np.float64).astype('f')
sd=np.maximum(X.std(0,dtype=np.float64),.004).astype('f')
def norm(x):return np.clip((x-mu)/sd,-4,4)
def bias(x):return np.clip((x[:,0]-.46)*2.5,-1,1.6)[:,None]
base,dev=bias(X),bias(Z)
X=norm(X);Z=norm(Z)
n,d=X.shape
def mat(a,b):return (rng.normal(size=(a,b))*math.sqrt(2/a)).astype('f')
w=[mat(d,64),np.zeros(64,'f'),mat(64,24),np.zeros(24,'f'),mat(24,1)*.025,np.zeros(1,'f')]
def sigmoid(x):return 1/(1+np.exp(-np.clip(x,-24,24)))
def forward(x,o,train=False,params=None):
    a,b,c,e,g,h=w if params is None else params
    u=np.maximum(0,x@a+b)
    if train:u*=((rng.random(u.shape)<.78)/.78).astype('f')
    v=np.maximum(0,u@c+e)
    if train:v*=((rng.random(v.shape)<.86)/.86).astype('f')
    return u,v,sigmoid(o+v@g+h)
def stats(p,m):
    y,k,near,run,fast,pr=m.T
    chosen=np.where(k>0,p>=np.where(near,.33,.48),(p>=.67)&(near>0))
    def score(sub):
        tp=(y*chosen*sub).sum();fp=((1-y)*chosen*sub).sum()
        preserved=(fast*chosen*sub).sum();f0=(fast*k*sub).sum()
        return dict(f1=float(2*tp/(tp+fp+(y*sub).sum())),fp=int(fp),tp=int(tp),speed=int(preserved-f0),
                    logloss=float(-np.mean((y*np.log(p+1e-7)+(1-y)*np.log(1-p+1e-7))[sub])))
    return score(pr>0),score(pr==0)
def save(file,params,epoch):
    np.savez(dst/file,**{'w'+str(i):p for i,p in enumerate(params)},mu=mu,std=sd,epoch=epoch)
batch=512;clock=time.perf_counter();step=0;best=-1e9
M=[np.zeros_like(p) for p in w];R=[np.zeros_like(p) for p in w]
avg=[p.copy() for p in w]
log=dict(seed=seed,epochs=[],batch=batch,shape=[d,64,24,1],personal=int(priv.sum()),train=n,
         validation=len(V),weight=float(alpha[priv>0].sum()/alpha.sum()),input=hashlib.sha256((src/'train.dat').read_bytes()).hexdigest())
print('Exemples',X.shape,'capture',int(priv.sum()),'validation',Z.shape,flush=True)
for epoch in range(1,101):
    rate=.00006+.00125*min(1,epoch/4)*(.5+.5*math.cos(math.pi*max(0,epoch-4)/96))
    order=rng.permutation(n);seen=private=0;loss=0
    for start in range(0,n,batch):
        ix=order[start:start+batch]
        step+=1;seen+=len(ix);private+=int(priv[ix].sum())
        x=X[ix].copy()
        x+=rng.normal(0,.045,x.shape).astype('f')
        x*=((rng.random(x.shape)<.94)/.94).astype('f')
        u,v,p=forward(x,base[ix],True)
        target=y[ix,None]
        scale=alpha[ix,None]
        loss-=float((scale*(target*np.log(p+1e-7)+(1-target)*np.log(1-p+1e-7))).sum())
        g=(p-target)*scale/len(ix)
        gv=(g@w[4].T)*(v>0)/.86
        gu=(gv@w[2].T)*(u>0)/.78
        grads=[x.T@gu,gu.sum(0),u.T@gv,gv.sum(0),v.T@g,g.sum(0)]
        for a,b,c,k in zip(w,M,R,grads):
            b*=.9;b+=.1*k;c*=.999;c+=.001*k*k
            a*=1-rate*.04
            a-=rate*math.sqrt(1-.999**step)/(1-.9**step)*b/(np.sqrt(c)+1e-8)
        for av,p0 in zip(avg,w):av*=.982;av+=.018*p0
    assert private==log['personal'] and seen==n and np.isfinite(loss)
    q=forward(Z,dev,params=avg)[2][:,0]
    v,c=stats(q,V)
    # Validation seule. Éviter les réseaux surconfiants et pénaliser une
    # baisse de rappel dans les solos.
    value=.72*(v['f1']-.12*v['logloss'])+.28*(c['f1']-.12*c['logloss'])+.001*min(v['speed'],0)
    if value>best:
        best=value;choice=epoch;save('choix.npz',avg,epoch)
    log['epochs'].append(dict(epoch=epoch,passage=epoch+100,examples=seen,personal=private,updates=step,lr=rate,loss=loss/n,
                              capture=v,catalogue=c,score=value,choice=choice))
    (dst/'journal.json').write_text(json.dumps(log,indent=1),encoding='utf-8')
    print('%03d %.4f val %.4f FP %d delta rapide %d meilleur %d %.1f s'%(epoch,loss/n,v['f1'],v['fp'],v['speed'],choice,time.perf_counter()-clock),flush=True)
save('final.npz',avg,epoch)
