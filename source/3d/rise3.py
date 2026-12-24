from scene import *;import sys,os,time
W,H,S=1440,900,20;N=239
sys.argv=['x','1','1','none'];exec(open('/home/claude/work/stills.py').read().split('D={')[0])
s=reset(W,H,S);s.cycles.adaptive_threshold=.05;g=gold();dark(s,g);R={o.name:o for o in bpy.data.objects if o.name in P};c=s.camera
sm=lambda a,b,t:(lambda x:x*x*(3-2*x))(min(1,max(0,(t-a)/(b-a))))
z0=.02
for i in ([int(x) for x in os.environ['FR'].split(',')] if 'FR' in os.environ else range(1,N,2)):
    p=f'/home/claude/work/bl/rise30/{i:03d}.png'
    if os.path.exists(p) and 'FR' not in os.environ:continue
    t0=time.time();t=i/(N-1)
    for k,(a,b) in {'c1':(.04,.24),'c2':(.30,.50),'c3':(.56,.74)}.items():
        R[k].location.z=z0-.045-4.2*(1-sm(a,b,t))
    R['arc'].location.z=z0;q=sm(.76,.97,t);R['bowl'].location=(10*(1-q)**1.2,-1.5*(1-q),z0+1.2*(1-q));R['bowl'].rotation_euler=(math.pi/2,0,math.radians(75*(1-q)))
    aim(c,(-5.4+4.2*t,-11.2-2.6*t,1.2+.9*t),(-.2,0,1.9+.6*t));s.render.filepath=p;bpy.ops.render.render(write_still=True);print('R',i,round(time.time()-t0,1),flush=True)
