"""Depuis la racine du jeu, python apprentissage/preparer.py ../mesures.
Le décodage MP3 se fait à partir des 24 pistes locales de Larsen, trixxlab.
Les fichiers temporaires sont retirés après chaque analyse."""
import json,sys,subprocess,tempfile,os
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
src=Path(__file__).resolve().parent
root=src.parent
path=Path(sys.argv[1]).resolve()
path.mkdir(exist_ok=True,parents=True)
splits=json.loads((src/'lots.json').read_text(encoding='utf-8-sig'))
def analyser(config):
 key,kind=config
 name=path/(key+'-'+kind)
 detail=True # le vérificateur de Précision utilise aussi les empreintes des titres d’apprentissage
 if name.with_suffix('.json').is_file() and (not detail or name.with_suffix('.q').is_file()):return
 audio=root/'public/audio'
 with tempfile.TemporaryDirectory(dir=path) as d:
  mp3=str(Path(d)/'essai.mp3')
  rate,ch,gain={'stereo':('192k','2','1'),'mono':('64k','1','1'),'fond':('96k','2','.58')}[kind]
  cmd=['ffmpeg','-v','error','-nostdin','-threads','1']
  subprocess.run(cmd+['-i',str(audio/(key+'-b.mp3')),'-i',str(audio/(key+'-g.mp3')),'-filter_complex',f'[1:a]volume={gain}[g];[0:a][g]amix=inputs=2:normalize=0,volume=0.8','-ar','44100','-ac',ch,'-c:a','libmp3lame','-b:a',rate,mp3],check=True)
  subprocess.run(['node',str(src/'extraire.mjs'),mp3,str(name),key],cwd=root,check=True,env={**os.environ,"LARSEN_DETAIL":"1" if detail else ""})
jobs=[(id,k)for subset in splits.values() for k in ('stereo','mono','fond')for id in subset]
with ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(analyser,jobs))
