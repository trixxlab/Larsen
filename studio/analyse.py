# Équilibre spectral (dB par bande, relatif au total) et facteur de crête des pistes WAV rendues avec KEEP=1.
import sys, wave, numpy as np
def rd(p):
    w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2)/32768
B=[30,60,120,250,500,1000,2000,4000,8000,16000]
print('%-16s'%'', *('%6d'%b for b in B[:-1]), '  crête/rms')
for s in sys.argv[1:]:
    g,b=rd(s+'-g.wav'),rd(s+'-b.wav')
    for n,x in (('guitare',g),('groupe',b),('somme',g+b)):
        m=x.mean(1); N=8192; k=len(m)//N; P=(np.abs(np.fft.rfft(m[:k*N].reshape(k,N)*np.hanning(N)))**2).mean(0); f=np.fft.rfftfreq(N,1/44100); T=P.sum()
        print('%-16s'%(s+' '+n), *('%6.1f'%(10*np.log10(P[(f>=a)&(f<c)].sum()/T)) for a,c in zip(B,B[1:])), '%8.1f'%(20*np.log10(np.abs(x).max()/np.sqrt((x**2).mean()))))
