from scene import *;import sys,os,time,random
W,H,S=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]);only=sys.argv[4].split(',') if len(sys.argv)>4 else None
def lathe(prof,mat,seg=128,z=0):
    v=[];f=[];n=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,h in prof:v.append((r*math.cos(a),r*math.sin(a),h+z))
    for i in range(seg):
        j=(i+1)%seg
        for k in range(n-1):f.append((i*n+k,j*n+k,j*n+k+1,i*n+k+1))
    m=bpy.data.meshes.new('l');m.from_pydata(v,[],f);m.update();o=bpy.data.objects.new('l',m);bpy.context.collection.objects.link(o);m.materials.append(mat)
    for p in m.polygons:p.use_smooth=True
    q=o.modifiers.new('e','EDGE_SPLIT');q.split_angle=math.radians(38);return o
def cyl(r,h,loc,mat,rot=(0,0,0),bev=.02):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=loc,rotation=rot,vertices=128);o=bpy.context.object;o.data.materials.append(mat)
    b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3;b.angle_limit=math.radians(40);b.limit_method='ANGLE';bpy.ops.object.shade_auto_smooth() if hasattr(bpy.ops.object,'shade_auto_smooth') else None;return o
def poly(p,mat,ext,bev=.02,holes=()):
    cu=bpy.data.curves.new('p','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=ext;cu.bevel_depth=bev;cu.bevel_resolution=3
    for q in (p,*holes):
        s=cu.splines.new('POLY');s.points.add(len(q)-1);s.use_cyclic_u=True
        for a,(x,y) in zip(s.points,q):a.co=(x,y,0,1)
    o=bpy.data.objects.new('p',cu);bpy.context.collection.objects.link(o);cu.materials.append(mat);return o
circ=lambda r,n=96,x=0,y=0:[(x+r*math.cos(2*math.pi*i/n),y+r*math.sin(2*math.pi*i/n)) for i in range(n)]
def grid(g,d):  # insulator stack
    pr=[(0,0),(.42,0),(.42,.16),(.2,.2)]
    for i in range(7):
        z=.26+i*.34;pr+=[(.2,z),(.74,z+.03),(.78,z+.08),(.70,z+.13),(.26,z+.24),(.2,z+.28)]
    lathe(pr+[(.2,2.66),(.34,2.7),(.34,2.92),(.1,2.98),(.1,3.2),(0,3.2)],g)
def gear(g,d):
    n=18;o=[]
    for i in range(n):
        for a,r in((0,1.22),(.18,1.24),(.30,1.5),(.62,1.5),(.74,1.24),(.99,1.22)):
            t=2*math.pi*(i+a)/n;o.append((r*math.cos(t),r*math.sin(t)))
    h=[circ(.34)]+[circ(.23,64,.76*math.cos(k*math.pi/3),.76*math.sin(k*math.pi/3)) for k in range(6)]
    p=poly(o,g,.2,.03,h);p.rotation_euler=(math.pi/2,0,math.radians(-28));p.location=(0,0,1.53)
    q=poly([(r[0]*.42,r[1]*.42) for r in o],g,.34,.02,[circ(.2)]);q.rotation_euler=(math.pi/2,0,math.radians(-28));q.location=(0,0,1.53)
def crate(g,d):
    random.seed(4)
    for x,z,w,h,r in((-.42,.45,1.0,.9,4),(.62,.36,.9,.72,-7),(-.1,1.22,1.12,.64,-10),(-.2,1.86,.72,.62,9)):
        o=box('b',(x,0,z),(w,w*.95,h),g,.035,True);o.rotation_euler=(0,0,math.radians(r))
        for k in(-.25,.25):
            t=box('s',(x,0,z),(.07,w*.95+.03,h+.03),d,.008,True);t.rotation_euler=(0,0,math.radians(r));v=Matrix_rot(r)@Vector((k*w,0,0));t.location=(x+v.x,v.y,z)
from mathutils import Matrix
Matrix_rot=lambda r:Matrix.Rotation(math.radians(r),3,'Z')
def capsule(g,d):
    def cap(loc,rot,R=.42,L=1.1):
        pr=[(R*math.sin(a*math.pi/40),-L/2-R*math.cos(a*math.pi/40)) for a in range(21)]
        a=lathe([(max(r,0),z) for r,z in pr]+[(R,0)],d);b=lathe([(R*1.05,-.06),(R*1.05,L/2)]+[(R*1.05*math.cos(a*math.pi/40),L/2+R*1.05*math.sin(a*math.pi/40)) for a in range(1,21)],g)
        for o in(a,b):o.location=loc;o.rotation_euler=rot
    cap((-.3,0,1.22),(math.radians(14),math.radians(24),0),.52,1.5)
    for i,(x,y) in enumerate(((.78,-.55),(1.22,.25),(.1,-1.05))):
        cyl(.36,.2,(x,y,.11),g,(0,0,0),.05);
    cyl(.36,.2,(.98,-.32,.33),g,(math.radians(9),math.radians(-5),0),.05)
def server(g,d):
    for i in range(6):
        z=.28+i*.47;box('u',(0,0,z),(1.75,1.3,.38),g if i!=3 else d,.03)
        m2=d if i!=3 else g
        for k in range(14):box('v',(-.72+k*.075,-.655,z),(.035,.02,.24),m2,0)
        for k in range(3):cyl(.045,.03,(.5+k*.14,-.66,z),m2,(math.pi/2,0,0),.004)
def coins(g,d):
    random.seed(7)
    for x,y,n in((-.75,.1,7),(.05,.25,13),(.85,.0,19)):
        for i in range(n):
            cyl(.42,.115,(x+random.uniform(-.025,.025),y+random.uniform(-.025,.025),.06+i*.122),g if (i%6)!=5 else d,(0,0,random.random()*6),.018)
    c=cyl(.42,.115,(-.05,-.85,.43),g,(math.radians(76),0,math.radians(20)),.018)
def pot(g,d):
    pr=[(0,0),(.45,0),(.8,.18),(1.08,.55),(1.16,.95),(1.02,1.38),(.72,1.68),(.52,1.8),(.47,1.95),(.56,2.1),(.74,2.2),(.76,2.27),(.66,2.27),(.44,2.12),(.4,1.95),(.4,1.8)]
    out=[]
    for a,b in zip(pr,pr[1:]):
        for k in range(8):out.append((a[0]+(b[0]-a[0])*k/8,a[1]+(b[1]-a[1])*k/8))
    out.append(pr[-1])
    for _ in range(6):out=[out[0]]+[((a[0]+2*b[0]+c[0])/4,(a[1]+2*b[1]+c[1])/4) for a,b,c in zip(out,out[1:],out[2:])]+[out[-1]]
    lathe(out,g,192)
    for z,r in((.95,1.165),(1.12,1.14),(.78,1.145)):
        bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.028,location=(0,0,z),major_segments=160);bpy.context.object.data.materials.append(d);bpy.ops.object.shade_smooth()
def arch(g,d):
    def a(x,s,m,y=0):
        o=[(-.8,0),(-.8,1.0)]+[(-.8*math.cos(t*math.pi/40),1.0+.8*math.sin(t*math.pi/40)) for t in range(1,40)]+[(.8,1.0),(.8,0),(.5,0),(.5,1.0)]+[(.5*math.cos(t*math.pi/40),1.0+.5*math.sin(t*math.pi/40)) for t in range(1,40)]+[(-.5,1.0),(-.5,0)]
        p=poly([(q[0]*s,q[1]*s) for q in o],m,.3*s,.02);p.rotation_euler=(math.pi/2,0,math.radians(-24));p.location=(x,y,.02)
    a(0,1.5,g);a(.12,.92,d,-.05) if False else a(0,.86,d)
def ground():pass
OB={'grid':grid,'gear':gear,'crate':crate,'capsule':capsule,'server':server,'coins':coins,'pot':pot,'arch':arch}
for n,fn in OB.items():
    if only and n not in only:continue
    t=time.time();s=reset(W,H,S);g=gold(.19);dk,_,b=nt('dk');b.inputs['Base Color'].default_value=(.016,.013,.010,1);b.inputs['Roughness'].default_value=.24;b.inputs['Coat Weight'].default_value=.6
    pl=stone('plinth',(.020,.016,.012,1),(.62,.48,.26,1),.10,(1,1,1),1.1,None,.0,True)
    wl=stone('wall',(.055,.044,.032,1),(.085,.068,.048,1),.7,(.35,1,2.6),2.0,(3.4,1.6,.5,'Z'),.25)
    fn(g,dk);box('pl',(0,0,-1.6),(3.5,3.0,3.2),pl,.03);box('w',(0,4.5,2),(40,.3,18),wl,0)
    s.world.node_tree.nodes['Background'].inputs[0].default_value=(.05,.045,.04,1)
    area((-4.5,-4,6.5),(0,0,1.4),1.4,620,(1,.86,.66));area((5,1.5,4),(0,0,1.5),1.2,260,(1,.72,.42));area((-6,2,7),(1.5,4.4,2),.7,520,(1,.78,.5))
    card((-5,-6,3.5),(0,0,1.5),1.6,7,5);card((5.5,-5,3),(0,0,1.5),1.0,6,3.4,(1,.85,.62));card((0,-3,8),(0,0,1.5),5,2,2.4)
    cam(s,(0,-10.5,3.1),(0,0,1.18),62 if W<H else 60)
    s.render.filepath=f'/home/claude/work/bl/obj/{n}-{W}.png';bpy.ops.render.render(write_still=True);print('O',n,round(time.time()-t,1),flush=True)
