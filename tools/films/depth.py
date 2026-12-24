import onnxruntime as ort, cv2, numpy as np, glob, os
R='/home/claude/look/Game-Trial/'
s=ort.InferenceSession('/tmp/dl/depth_anything_v2_vitb.onnx',providers=['CPUExecutionProvider']); i=s.get_inputs()[0]; print(i.name,i.shape)
fs=[f for f in glob.glob(R+'previews/*/*.*') if f.endswith(('jpg','webp'))]+[R+'aliens/pics/lev_strike.jpg',R+'aliens/pics/lev_them.jpg']
for f in sorted(fs):
    k=(f.split('/')[-2]+'_'+f.split('/')[-1]).rsplit('.',1)[0]; o=f'depth/{k}.png'
    if os.path.exists(o): continue
    a=cv2.imread(f,cv2.IMREAD_UNCHANGED)
    if a.shape[2]==4: al=a[...,3:]/255.; a=(a[...,:3]*al).astype(np.uint8)
    h,w=a.shape[:2]; H=W=518
    x=cv2.cvtColor(cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB)/255.
    x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
    d=s.run(None,{i.name:x})[0].squeeze(); lo,hi=np.percentile(d,1),np.percentile(d,99); d=np.clip((d-lo)/(hi-lo),0,1)
    d=cv2.resize(d.astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
    g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY).astype(np.float32)/255.          # guided filter: edges follow the picture
    def bx(z): return cv2.blur(z,(17,17))
    mg,md=bx(g),bx(d); A=(bx(g*d)-mg*md)/(bx(g*g)-mg*mg+4e-4); B=md-A*mg; d=np.clip(bx(A)*g+bx(B),0,1)
    d=cv2.dilate(d,np.ones((5,5))); d=cv2.GaussianBlur(d,(0,0),2.2)
    cv2.imwrite(o,(d*255).astype(np.uint8)); print(k,flush=True)
