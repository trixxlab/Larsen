"""Export sans perte additionnelle des paramètres float32, sans dépendance d'apprentissage dans le jeu."""
import json,sys,base64,numpy as np
from pathlib import Path
src=Path(sys.argv[1])
dest=Path(sys.argv[2])
o=json.loads((src/'choix.json').read_text())
jour=json.loads((src/'journal.json').read_text())
assert len(jour['epochs'])==100 and o['epoch']==jour['epochs'][-1]['best']
o['params']=[base64.b64encode(np.array(r,dtype='<f4').tobytes()).decode() for r in o['params']]
out='// Adaptation 100 passes · voir apprentissage/entrainer.py et le journal.\nexport default '+json.dumps(o,separators=(',',':'))+';\n'
dest.write_text(out,encoding='utf-8',newline='\n')
print('Époque',o['epoch'],'caractères',len(out))
