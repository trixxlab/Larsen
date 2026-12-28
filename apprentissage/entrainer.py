"""Adaptation de Larsen Live pour les MP3, 100 époques sur le lot complet.
Les enregistrements restent répartis par titre avant toute augmentation.
Les deux sorties estiment début et tenue. Ni hauteur ni accent ne sont des étiquettes d'accord.
"""
import os
os.environ['OPENBLAS_NUM_THREADS']='2'
os.environ['OMP_NUM_THREADS']='2'
from pathlib import Path
import numpy as np
import sys, json, time, math, hashlib
BASE=Path(__file__).resolve().parent
DIR=Path(sys.argv[1]).resolve()
OUT=Path(sys.argv[2]).resolve()
OUT.mkdir(exist_ok=True,parents=True)
LOTS=json.loads((BASE/'lots.json').read_text(encoding='utf-8-sig'))
assert len(set(sum(LOTS.values(),[])))==sum(map(len,LOTS.values()))==12
SEED=27619
rng=np.random.default_rng(SEED)
FPS=22050/220
TAPS=[-12,-6,-3,-2,-1,0,1,2,3,6,12]
EPOCHS=100
def logit(q):
 q=np.clip(q,.003,.997)
 return np.log(q/(1-q))
def sigmoid(x):return 1/(1+np.exp(-np.clip(x,-30.,30.)))
def load(key):
 meta=json.loads((DIR/(key+'.json')).read_text())
 n=meta['F']
 data=np.fromfile(DIR/(key+'.bin'),'<f4').reshape(15,n).T
 # Les 15 courbes sont celles du jeu en production. Compression des transitoires et log-odds.
 raw=data[:,:2].copy()
 x=data.copy()
 x[:,4:9]=np.log1p(x[:,4:9]*16)
 x[:,12:]=np.log1p(x[:,12:]*16)
 x=np.hstack((x,logit(raw)))
 y=np.zeros((n,2),dtype=np.float32)
 times=[]
 for t,d in meta['notes']:
  k=round(t*FPS)
  lo=max(k-4,0);hi=min(k+5,n)
  if lo>=hi:continue
  y[lo:hi,0]=np.maximum(y[lo:hi,0],np.exp(-.5*((np.arange(lo,hi)-t*FPS)/.92)**2))
  if d>.30:y[max(k,0):min(round((t+d)*FPS),n),1]=1.
  times.append(t)
 return dict(id=key,x=x,y=y,times=times,raw=raw)
def expand(s,m,dev):
 v=np.clip((s['x']-m)/dev,-5,5)
 x=np.pad(v,((12,12),(0,0)),mode='edge')
 return np.hstack([x[12+k:12+k+len(v)] for k in TAPS])
def measure(a,truth,tol=.045):
 idx=np.flatnonzero((a[1:-1]>=.42)&(a[1:-1]>a[:-2])&(a[1:-1]>=a[2:]))+1
 t=idx+.5*(a[idx-1]-a[idx+1])/(a[idx-1]-2*a[idx]+a[idx+1]-1e-10)
 pp=[]
 for f,k in zip(t,idx):
  if pp and f-pp[-1][0]<4:
   if a[k]>pp[-1][1]:pp[-1]=(f,a[k])
  else:pp.append((f,a[k]))
 j=ok=0;err=[]
 for f,_ in pp:
  t=float(f)/FPS
  while j<len(truth) and truth[j]<t-tol:j+=1
  if j<len(truth) and truth[j]<=t+tol:
   err.append(abs(truth[j]-t)*1000);ok+=1;j+=1
 return [ok/max(len(pp),1),ok/len(truth),2*ok/(len(pp)+len(truth)),np.mean(err) if ok else 100.]
def files(split):return [load(s+'-'+tag) for s in LOTS[split] for tag in ('stereo','mono','fond')]
# Les fenêtres sont identiques dans toutes les versions du même enregistrement.
# Aucun instant ou identifiant du morceau n'entre dans les variables du réseau.
zones=json.loads((BASE/'plages.json').read_text(encoding='utf-8-sig'))
def video(split):
 labels=np.array(json.loads(Path(sys.argv[3]).read_text(encoding='utf-8-sig')))
 assert np.all(np.diff(labels)>0)
 chunks=[]
 for tag in ('aac','mp3','mono'):
  s=load('prive-'+tag)
  for a,b in zones[split]:
   i,j=round(a*FPS),round(b*FPS)
   v={k:s[k][i:j].copy() for k in ['x','y','raw']}
   v['id']=tag
   v['times']=list(labels[(labels>=i/FPS)&(labels<j/FPS)]-i/FPS)
   v['y'][:,1]=-1 # le compteur ne décrit pas les durées
   for t in v['times']:
    k=round(t*FPS);lo=max(0,k-4);hi=min(j-i,k+5)
    v['y'][lo:hi,0]=np.maximum(v['y'][lo:hi,0],np.exp(-.5*((np.arange(lo,hi)-t*FPS)/1.10)**2))
   chunks.append(v)
 return chunks
train=files('train');dev=files('validation')
if len(sys.argv)>3:
 train+=video('train')
 dev+=video('validation')

xx=np.vstack([s['x'] for s in train])
mu=xx.mean(0,dtype=np.float64).astype('f')
std=np.maximum(.02,xx.std(0,dtype=np.float64).astype('f'))
del xx
X=np.vstack([expand(s,mu,std) for s in train])
Y=np.vstack([s['y'] for s in train])
importance=np.concatenate([np.full(len(s["y"]),5.8 if s["y"][0,1]<0 else 1.,dtype='f')for s in train])
importance/=importance.mean()
R=np.vstack([logit(s['raw']) for s in train])*.48
for s in dev:s['vec']=expand(s,mu,std)
def init(i,o):return (rng.normal(0,math.sqrt(2/i),(i,o))).astype('f')
n=len(Y)
print('train',X.shape,Y.shape,'validation',sum(len(q['x'])for q in dev),flush=True)
weights=[init(X.shape[1],40),np.zeros(40,'f'),init(40,24),np.zeros(24,'f'),init(24,2)*.10,np.array([-.65,-.4],'f')]
def forward(x,r):
 a=np.maximum(0,x@weights[0]+weights[1])
 b=np.maximum(0,a@weights[2]+weights[3])
 return a,b,sigmoid(b@weights[4]+weights[5]+r)
def valid(baseline=False):
 results=[]
 for s in dev:
  raw=s['raw']
  p=raw if baseline else forward(s['vec'],logit(raw)*.48)[2]
  on=measure(p[:,0],s['times'])
  fine=measure(p[:,0],s['times'],.020)
  hold=p[:,1]>=.4
  y=s['y'][:,1]
  hf=2*(hold*y).sum()/max(1.,hold.sum()+y.sum()) if y[0]>=0 else np.nan
  results.append([*on,fine[2],hf])
 return np.nanmean(results,axis=0).tolist()
hist=[]
def save(epoch):
 values=dict(epoch=epoch,mu=mu.tolist(),std=std.tolist(),taps=TAPS,params=[a.ravel().tolist() for a in weights])
 (OUT/'choix.json').write_text(json.dumps(values,separators=(',',':')),encoding='utf-8')
 np.savez(OUT/'choix.npz',**{'w'+str(i):p for i,p in enumerate(weights)},mu=mu,std=std,epoch=epoch)
M=[np.zeros_like(w)for w in weights];V=[np.zeros_like(w)for w in weights]
best=-1;step=0;batch=3072
start=time.perf_counter()
before=valid(True);print('Live',before,flush=True)
for epoch in range(1,EPOCHS+1):
 rate=.00009+.00155*min(1.,epoch/4)*(.5+.5*math.cos(math.pi*max(0,epoch-4)/96))
 perm=rng.permutation(n);loss=0;seen=0
 for i in range(0,n,batch):
  step+=1;ix=perm[i:i+batch];x=X[ix];y=Y[ix];r=R[ix];seen+=len(ix)
  # Augmentation légère de la réponse spectrale et masquage d'une fenêtre de contexte.
  gain=(1+rng.normal(0,.045,17)).astype('f')
  x.reshape(-1,17)[:]*=gain
  if rng.random()<.30:
   u=rng.choice([0,1,2,8,9,10])*17;x[:,u:u+17]=0
  a,b,p=forward(x,r)
  mask=(y>=0)
  y=np.maximum(y,0)
  scale=importance[ix,None]*mask*(1+y*np.array([2.5,0.],'f'))*np.array([2.,.34],'f')
  loss-=float((scale*(y*np.log(p+1e-7)+(1-y)*np.log(1-p+1e-7))).sum())
  g=(p-y)*scale/len(ix)
  gb=(g@weights[4].T)*(b>0)
  ga=(gb@weights[2].T)*(a>0)
  grads=[x.T@ga,ga.sum(0),a.T@gb,gb.sum(0),b.T@g,g.sum(0)]
  for w,u,v,grad in zip(weights,M,V,grads):
   u*=.9;u+=.1*grad;v*=.999;v+=.001*grad**2
   w*=1-rate*.015
   w-=rate*math.sqrt(1-.999**step)/(1-.9**step)*u/(np.sqrt(v)+1e-8)
 assert seen==n and np.isfinite(loss)
 metric=valid()
 # Score de validation fixé avant l'entraînement. Le test reste fermé.
 value=metric[2]*.64+metric[4]*.26+metric[5]*.10
 if value>best:best=value;choice=epoch;save(epoch)
 row=dict(epoch=epoch,frames=seen,steps=step,loss=loss/n,lr=rate,validation=metric,best=choice)
 hist.append(row)
 (OUT/'journal.json').write_text(json.dumps(dict(seed=SEED,batch=batch,baseline=before,epochs=hist),indent=1),encoding='utf8')
 print('%03d %.4f F45 %.4f F20 %.4f tenues %.4f choix %d %.1f s'%(epoch,loss/n,metric[2],metric[4],metric[5],choice,time.perf_counter()-start),flush=True)
np.savez(OUT/'final.npz',**{'w'+str(i):p for i,p in enumerate(weights)},mu=mu,std=std,epoch=epoch)
