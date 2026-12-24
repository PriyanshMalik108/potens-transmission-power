import os,subprocess,concurrent.futures as cf,cv2,numpy as np
ids={}
for l in open('ids2.txt'):
    g,*r=l.split()
    for i,p in enumerate(r,1):ids[f'{g}-{i:02d}']=p
use={'n-empire':'ny-01','n-tower':'ny-03','n-downtown':'ny-06','n-midtown':'ny-09','n-grid':'ny-05','n-east':'ny-08','n-park':'ny-12','n-jinmao':'sh-01','n-bund':'sh-12','n-pudong':'sh-10','n-lujia':'sh-06','n-ncr':'gg-05','n-ncrtower':'gg-10','n-windows':'of-09','n-bronze':'of-10','n-floors':'of-08','n-curve':'of-06','n-desk':'of-01','n-slits':'of-11','n-thames':'ld-06','n-city':'ld-09','n-square':'ld-10','n-bridge':'ld-07','n-walkie':'ld-12','n-pauls':'ld-04','n-raffles':'sg-08','n-marina':'sg-10','n-sands':'sg-12','n-burj':'db-06','n-burjdark':'db-03','n-dxbdusk':'db-11','n-dxbline':'db-05','n-table':'br-10','n-black':'br-07','n-boardroom':'br-01','n-ribs':'up-07','n-twist':'up-08','n-crescent':'up-06','n-hall':'up-09','n-pair':'mt-09','n-watch':'mt-12','n-look':'mt-02','n-bw':'mt-11','n-chairs':'br-12','n-screen':'br-02','n-deco':'up-01'}
os.makedirs('raw2',exist_ok=True)
def f(k):
    n,i=k
    if not os.path.exists(f'raw2/{n}.jpg'):subprocess.run(['curl','-s','-m','60','-o',f'raw2/{n}.jpg',f'https://images.unsplash.com/photo-{ids[i]}?w=2400&q=85&fm=jpg'])
list(cf.ThreadPoolExecutor(6).map(f,use.items()))
# hue-dependent saturation: keep ambers, mute blues, greens and magentas
hs=np.zeros(256,np.float32)
for h in range(180):
    d=min(abs(h-17),180-abs(h-17));hs[h]=.92 if d<14 else max(.16,.92-(d-14)*.035)
for n in use:
    im=cv2.imread(f'raw2/{n}.jpg')
    if im is None:print('miss',n);continue
    H,W=im.shape[:2]
    if W<1600:print('small',n,W)
    v=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);k=(cv2.LUT(v[...,0],(hs*255).astype(np.uint8)));v[...,1]=cv2.multiply(v[...,1],cv2.GaussianBlur(k,(0,0),3),scale=1/255.);im=cv2.cvtColor(v,cv2.COLOR_HSV2BGR)
    x=np.arange(256)/255.;c=np.clip(x-.028*np.sin(2*np.pi*x),0,1)
    L=[np.clip((c**g)*k*255+o,0,255).astype(np.uint8) for g,k,o in((1.13,.90,6),(1.04,.965,8),(.96,1.0,11))];im=cv2.LUT(im,cv2.merge(L).reshape(1,256,3))
    for s,w,q in(('',2200,78),('-s',900,74)):
        w=min(w,W);cv2.imwrite(f'site/img/{n}{s}.webp',cv2.resize(im,(w,round(H*w/W)),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,q])
