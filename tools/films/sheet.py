import sys,importlib,time
for i in sys.argv[1:]:
    t=time.time(); importlib.import_module('f_'+i); from lib import *; sheet(i); print(i,FILMS[i].dur,round(time.time()-t,1))
