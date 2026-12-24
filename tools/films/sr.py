# picture sharpener: Real-ESRGAN "general" (a plain chain of convolutions), read without torch
import zipfile,pickle,numpy as np,onnx,onnxruntime as ort,cv2,glob,os,sys
from onnx import helper as H,TensorProto as T,numpy_helper as NH
z=zipfile.ZipFile('/tmp/dl/sr/g.pth'); base=[n for n in z.namelist() if n.endswith('data.pkl')][0][:-8]
class S:
    def __init__(s,n): s.n=n
def rebuild(st,off,size,stride,*a): return np.frombuffer(z.read(base+'data/'+st[1]),dtype=st[0])[off:off+int(np.prod(size))].reshape(size).copy()
DT={'FloatStorage':np.float32,'HalfStorage':np.float16,'LongStorage':np.int64}
class U(pickle.Unpickler):
    def find_class(s,m,n):
        if n=='_rebuild_tensor_v2': return rebuild
        if n in DT: return DT[n]
        if n=='OrderedDict': import collections; return collections.OrderedDict
        raise Exception((m,n))
    def persistent_load(s,p): return (p[1],p[2])
sd=U(z.open(base+'data.pkl')).load(); sd=sd.get('params',sd)
ids=sorted({int(k.split('.')[1]) for k in sd}); nodes=[];ini=[];x='x'
for i in ids:
    w=sd[f'body.{i}.weight'].astype(np.float32)
    if w.ndim==4:
        ini+=[NH.from_array(w,f'w{i}'),NH.from_array(sd[f'body.{i}.bias'].astype(np.float32),f'b{i}')]
        nodes.append(H.make_node('Conv',[x,f'w{i}',f'b{i}'],[f'o{i}'],pads=[1,1,1,1],kernel_shape=[3,3]))
    else:
        ini.append(NH.from_array(w.reshape(-1,1,1),f'w{i}')); nodes.append(H.make_node('PRelu',[x,f'w{i}'],[f'o{i}']))
    x=f'o{i}'
nodes.append(H.make_node('DepthToSpace',[x],['up'],blocksize=4,mode='CRD'))
ini.append(NH.from_array(np.array([1,1,4,4],np.float32),'sc')); nodes.append(H.make_node('Resize',['x','','sc'],['near'],mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor'))
nodes.append(H.make_node('Add',['up','near'],['y']))
g=H.make_graph(nodes,'sr',[H.make_tensor_value_info('x',T.FLOAT,[1,3,None,None])],[H.make_tensor_value_info('y',T.FLOAT,None)],ini)
m=H.make_model(g,opset_imports=[H.make_opsetid('',17)]); m.ir_version=8
s=ort.InferenceSession(m.SerializeToString(),providers=['CPUExecutionProvider'])
R='/home/claude/look/Game-Trial/'
fs=sys.argv[1:] or sorted(glob.glob(R+'previews/*/*.*')+[R+'aliens/pics/lev_strike.jpg',R+'aliens/pics/lev_them.jpg'])
for f in fs:
    k=(f.split('/')[-2]+'_'+f.split('/')[-1]).rsplit('.',1)[0]; o=f'up/{k}.png'
    if os.path.exists(o): continue
    a=cv2.imread(f,cv2.IMREAD_UNCHANGED); h,w=a.shape[:2]; c=a[...,:3]; out=np.zeros((h*4,w*4,3),np.uint8); B=256;P=12
    for y in range(0,h,B):
        for x0 in range(0,w,B):
            y0,x1=max(0,y-P),max(0,x0-P); t=c[y0:min(h,y+B+P),x1:min(w,x0+B+P)]
            r=s.run(None,{'x':(t[...,::-1].transpose(2,0,1)[None]/255.).astype(np.float32)})[0][0]
            r=(np.clip(r,0,1)*255+.5).astype(np.uint8).transpose(1,2,0)[...,::-1]
            yy,xx=(y-y0)*4,(x0-x1)*4; hh,ww=min(B,h-y)*4,min(B,w-x0)*4; out[y*4:y*4+hh,x0*4:x0*4+ww]=r[yy:yy+hh,xx:xx+ww]
    W=2400; HH=round(h*W/w); q=cv2.resize(out,(W,HH),interpolation=cv2.INTER_AREA); base_=cv2.resize(c,(W,HH),interpolation=cv2.INTER_CUBIC)
    q=cv2.addWeighted(q,.8,base_,.2,0)                       # keep a little of the original's own grain
    if a.shape[2]==4: q=np.dstack([q,cv2.resize(a[...,3],(W,HH),interpolation=cv2.INTER_CUBIC)])
    cv2.imwrite(o,q,[cv2.IMWRITE_PNG_COMPRESSION,1]); print(k,flush=True)
