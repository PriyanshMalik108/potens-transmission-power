import sys,os,time
sys.argv=['x','1','1','none'];from scene import *;exec(open('/home/claude/work/stills.py').read().split('D={')[0])
s=reset(1280,720,14);s.cycles.adaptive_threshold=.05;colon(s,gold());c=s.camera;u=bpy.data.objects['sun'];N=32
for i in ([int(x) for x in os.environ['FR'].split(',')] if 'FR' in os.environ else range(N)):
    p=f'/home/claude/work/bl/walk/{i:03d}.png'
    if os.path.exists(p):continue
    t0=time.time();t=i/(N-1);aim(c,(-1.1+.7*t,-9+9*t,1.9-.1*t),(-.35+.1*t,40,3.9));u.rotation_euler=(math.radians(60),0,math.radians(66-16*t));s.render.filepath=p;bpy.ops.render.render(write_still=True);print('W',i,round(time.time()-t0,1),flush=True)
