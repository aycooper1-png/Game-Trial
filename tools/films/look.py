import sys,importlib,cv2,numpy as np
id=sys.argv[1]; Ts=[float(x) for x in sys.argv[2].split(',')]; tall=len(sys.argv)>3; importlib.import_module('f_'+id); from lib import *
S=(480,640) if tall else (640,360); a=[FILMS[id].frame(T,*S) for T in Ts]; c=4 if tall else 2
while len(a)%c: a.append(a[0]*0)
cv2.imwrite('/tmp/a.jpg',np.vstack([np.hstack(a[i:i+c]) for i in range(0,len(a),c)]))
