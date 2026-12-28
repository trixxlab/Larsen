"""Export des deux états complémentaires du vérificateur de Précision."""
import json,sys,base64,numpy as np
from pathlib import Path
src,dst=map(Path,sys.argv[1:3])
log=json.loads((src/'journal.json').read_text())
assert len(log['epochs'])==100
def enc(x):return base64.b64encode(np.array(x,dtype='<f4').tobytes()).decode('ascii')
def params(z):return [enc(z['w'+str(i)]) for i in range(6)]
a,b=[np.load(src/(f+'.npz'),allow_pickle=False) for f in ('choix','final')]
assert int(a['epoch'])==log['epochs'][-1]['choice'] and int(b['epoch'])==100
assert np.array_equal(a['mu'],b['mu']) and np.array_equal(a['std'],b['std'])
obj=dict(early=int(a['epoch']),last=100,mu=enc(a['mu']),std=enc(a['std']),anchor=params(a),trained=params(b))
dst.write_text('// Apprentissage complémentaire local · voir apprentissage/precision.py\nexport default '+json.dumps(obj,separators=(',',':'))+';\n',encoding='utf-8',newline='\n')
print(obj['early'],obj['last'],dst.stat().st_size)
