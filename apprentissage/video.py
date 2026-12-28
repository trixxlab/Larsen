import sys,subprocess,tempfile
from pathlib import Path
src=Path(sys.argv[1]).resolve()
out=Path(sys.argv[2]).resolve()
out.mkdir(exist_ok=True,parents=True)
folder=Path(__file__).resolve().parent
from concurrent.futures import ThreadPoolExecutor
def preparer(t):
 with tempfile.TemporaryDirectory(dir=out) as d:
  f=Path(d)/'v.mp3'
  if t=='aac':f=src
  else:subprocess.run(['ffmpeg','-v','error','-i',str(src),'-map','0:a:0','-vn','-ar','44100','-ac','2' if t=='mp3' else '1','-c:a','libmp3lame','-b:a','192k' if t=='mp3' else '64k',str(f)],check=True)
  subprocess.run(['node',str(folder/'video.mjs'),str(f),str(out/('prive-'+t)),'prive'],cwd=folder.parent,check=True)
with ThreadPoolExecutor(max_workers=3)as pool:list(pool.map(preparer,['aac','mp3','mono']))
