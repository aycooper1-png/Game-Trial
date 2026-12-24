import sys,importlib,time
from lib import *
for a in sys.argv[1:]:
    i,k=a.split(':'); importlib.import_module('f_'+i); t=time.time(); n=render(i,k); print(a,n,round(time.time()-t),os.path.getsize(f'out/{i}_{k}.mp4')//1024,'KB',flush=True)
