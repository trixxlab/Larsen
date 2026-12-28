"""Mesure locale calée sur la capture fournie (854 × 480, 30 Hz).
Le décalage de 40 ms a été estimé sur le lot d’apprentissage.
Seules les secondes d’attaque sont écrites dans le fichier de travail.
"""
from pathlib import Path
import sys,json
import numpy as np
from scipy import ndimage as ndi
from scipy.signal import find_peaks
import cv2
cv2.setNumThreads(1)
v=cv2.VideoCapture(sys.argv[1],cv2.CAP_FFMPEG,[cv2.CAP_PROP_N_THREADS,3])
assert v.isOpened() and (v.get(3),v.get(4),v.get(5))==(854,480,30)
y=np.arange(211,412,dtype=np.float32)[None,:,None]
x=np.arange(-2,3,dtype=np.float32)[:,None,None]
d=np.array([-.37,-.27,-.19,-.12,-.06,0,.06,.12,.19,.27,.37],dtype=np.float32)
u=427+(x+d)*((y-97)*.2095)
w,h=cv2.convertMaps(u.reshape(-1,len(d)),np.broadcast_to(y,u.shape).reshape(-1,len(d)),cv2.CV_16SC2)

M=np.zeros((14000,5,201),np.float32)
for begin in range(0,len(M),250):
 a=np.empty((250,5,201,len(d),3),'u1')
 for i in range(len(a)):
  ok,F=v.read()
  if not ok: raise ValueError('Capture trop courte')
  a[i]=cv2.remap(F,w,h,cv2.INTER_LINEAR).reshape(u.shape+(3,))
 center=a[:,:,:,3:8].min(4).mean(3,dtype=np.float32)
 edge=(a[:,:,:,:2].min(4).mean(3,dtype=np.float32)+a[:,:,:,-2:].min(4).mean(3,dtype=np.float32))/2
 alt=(a[:,:,:,2:3].min(4).mean(3,dtype=np.float32)+a[:,:,:,-3:-2].min(4).mean(3,dtype=np.float32))/2
 y=np.maximum(0,(center-80)/130)*np.minimum(1,np.maximum(.0,(center-edge)/75)) * np.minimum(1,np.maximum(.05,(center-alt)/40))

 M[begin:begin+250]=y
v.release()
M=ndi.gaussian_filter1d(M,2.4,axis=2)
def align(a=3125,b=96.6,ground=415):
 m=np.zeros((len(M)+16,10,5),np.float32)
 for z in range(10,130):
  y=(1/(z/(10*a)+1/(ground-b))+b)-211
  i=int(y);e=y-i
  m[z//10:z//10+len(M),z%10,:]+=M[:,:,i]*(1-e)+M[:,:,i+1]*e
 return m.reshape(-1,5)/12

s=align()
def pts(d,r,h,p=.05):
 z=np.unique(np.concatenate([find_peaks(t,distance=d,prominence=p,height=h)[0]for t in s.T]))
 z=z[(z>1500)&(z<133000)]
 v=s[z].max(1)
 keep=set();blocked=set()
 for j in np.argsort(-v):
  i=int(z[j])
  if i not in blocked:
   keep.add(i)
   blocked.update(range(i-r,i+r+1))
 z=np.array(sorted(keep))
 return z

z=pts(14,7,.14);t=z/300;v=s[z].max(1)
k=s[z].argmax(1)
r=(s[z-5,k]+s[z+5,k])/v
flat=(r>1.31)
trail=flat & (np.sum((np.abs(t[:,None]-t[flat][None,:])<.31) & (k[:,None]==k[flat][None,:]),axis=1)>1)

good=~trail
u=t[good]
Path(sys.argv[2]).write_text(json.dumps([float(q)-.04 for q in u]),encoding="utf-8")
print(len(u), "attaques")
