# python3 pack.py <poids.npz> <src/weights.js> : poids sur 8 bits, une échelle par canal de sortie
import sys, base64, json, numpy as np
Z=np.load(sys.argv[1]); t=[]; raw=b''; n=sum(1 for k in Z.files if k[0]=='t' and k[1:].isdigit())
for k in ['c1','b1','c2','b2','p','bp']+[f'{a}{i}' for i in range(n) for a in ('t','tb','u','ub')]+['o','bo']:
    w=Z[k].astype(np.float32); c=w.shape[-1]; f=w.reshape(-1,c); s=np.maximum(np.abs(f).max(0),1e-6)/127; q=np.clip(np.round(f/s),-127,127).astype(np.int8); t.append([k,int(w.size),[float('%.4g'%v) for v in s]]); raw+=q.tobytes()
open(sys.argv[2],'w').write('// Poids du réseau, fabriqués par studio/train/pack.py\nexport default '+json.dumps(dict(dil=[1,2,4,8,16,32,1,4,16][:n],t=t,data=base64.b64encode(raw).decode()),separators=(',',':'))+';\n'); print(len(raw),'poids')
