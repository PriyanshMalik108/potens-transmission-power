from scene import *;import time,sys
s=reset(1600,900,16);s.cycles.adaptive_threshold=.05;g=gold();hall()
mark(g);card((-9,-9,7),(0,0,3),3,9,3.2);card((7,-12,4),(0,0,3),2,10,1.6);card((0,-14,.2),(0,0,3),14,1.2,.0)
bg=s.world.node_tree.nodes['Background'];u=sun(5,.9);c=cam(s,(0,-13,2),(0,0,3),42)
def lerp(K,t):
    for (a,x),(b,y) in zip(K,K[1:]):
        if a<=t<=b:
            w=(t-a)/(b-a);w=w*w*(3-2*w);return [p+(q-p)*w for p,q in zip(x,y)]
N=60
def setf(i):
    t=i/(N-1)
    az=-66+132*t;el=20+34*math.sin(math.pi*t)
    u.rotation_euler=(math.radians(90-el),0,math.radians(az))
    u.data.color=lerp([(0,(1,.70,.47)),(.28,(1,.86,.68)),(.5,(1,.95,.86)),(.75,(1,.82,.58)),(1,(1,.60,.33))],t)
    u.data.energy=lerp([(0,(3.6,)),(.3,(5,)),(.7,(5,)),(1,(4.2,))],t)[0]
    k=lerp([(0,(.66,.74,1,.55)),(.5,(.86,.91,1,.55)),(1,(.82,.74,.9,.55))],t);bg.inputs[0].default_value=(*k[:3],1);bg.inputs[1].default_value=k[3]
    aim(c,(-3.9+1.5*t,-13.6+.9*t,1.75+.35*t),(-2.35,0,2.72))
fr=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else range(N)
for i in fr:
    t=time.time();setf(i);s.render.filepath=f'/home/claude/work/bl/film2/{i:03d}.png'
    import os
    if os.path.exists(s.render.filepath) and len(sys.argv)<2:continue
    bpy.ops.render.render(write_still=True);print('F',i,round(time.time()-t,1),flush=True)
