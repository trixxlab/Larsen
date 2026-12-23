# Enveloppe graves/aigus et tempo des musiques du menu, pour animer les enceintes : public/menu/menu-N.env (60 Hz, 2 octets par pas). Usage : python studio/enveloppes.py
import numpy as np, subprocess, sys, json
import os; D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','menu',''); SR=22050; H=60
for n in (1,2,3):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{D}menu-{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
    N=1024; T=int(len(x)/SR*H); w=np.hanning(N); y=np.pad(x,(N//2,N)); f=np.fft.rfftfreq(N,1/SR); lo=np.zeros(T); hi=np.zeros(T)
    for i in range(T):
        S=np.abs(np.fft.rfft(y[int(i*SR/H):][:N]*w)); lo[i]=np.sqrt((S[(f>35)&(f<130)]**2).sum()); hi[i]=np.sqrt((S[(f>4000)&(f<10000)]**2).sum())
    def nor(e,p):
        e=e/ (np.percentile(e,98)+1e-9); loc=np.array([e[max(0,i-90):i+90].max() for i in range(0,len(e),15)]); loc=np.interp(np.arange(len(e)),np.arange(0,len(e),15),loc); mn=np.array([np.percentile(e[max(0,i-60):i+60],15) for i in range(0,len(e),15)]); mn=np.interp(np.arange(len(e)),np.arange(0,len(e),15),mn)
        return np.clip((e-mn)/np.maximum(loc-mn,0.08),0,1)**p*np.clip(loc*1.6,0,1)
    a,b=nor(lo,1.3),nor(hi,1.2)
    # tempo : autocorrélation du flux des graves, puis phase
    fl=np.maximum(np.diff(lo,prepend=0),0); fl=fl/fl.std(); best=[]
    for bpm in np.arange(70,220,0.05):
        P=60/bpm*H; k=np.arange(0,T-2,1.0); ph=np.exp(2j*np.pi*np.arange(T)/P); best.append((abs((fl*ph).sum())/T,bpm,-np.angle((fl*ph).sum())))
    best.sort(reverse=True); r=[]; 
    for m,bpm,p in best:
        if all(abs(bpm-q[1])>1.5 for q in r): r.append((m,bpm,p))
        if len(r)>4: break
    print(n,T,'moy',a.mean().round(2),b.mean().round(2),[(round(m,3),round(q,2),round((-p/(2*np.pi)*60/q)%(60/q),3)) for m,q,p in r])
    np.stack([np.round(a*255),np.round(b*255)],1).astype(np.uint8).tofile(f'{D}menu-{n}.env')
