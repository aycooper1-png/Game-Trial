import sys,f2
from lib import *
for i in sys.argv[1:]:
    fm=FILMS[i]; print(i,round(fm.dur,2),[(s[0],round(s[3],1)) for s in fm.shots],flush=True); sheet(i)
