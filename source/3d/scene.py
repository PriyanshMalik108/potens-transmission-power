import bpy,math,sys,re
sys.path.insert(0,'/home/claude/work')
from mark import P
from mathutils import Vector
def pts(d,n=22):
    t=re.findall(r'[MLHVCQZ]|-?[\d.]+',d);i=0;x=y=0;o=[];cmd=None
    def num():
        nonlocal i;v=float(t[i]);i+=1;return v
    while i<len(t):
        if t[i].isalpha():cmd=t[i];i+=1
        if cmd=='Z':break
        if cmd in'ML':x,y=num(),num();o.append((x,y));cmd='L'
        elif cmd=='H':x=num();o.append((x,y))
        elif cmd=='V':y=num();o.append((x,y))
        else:
            k=3 if cmd=='C' else 2;c=[(x,y)]+[(num(),num()) for _ in range(k)]
            for s in range(1,n+1):
                u=s/n;q=c
                while len(q)>1:q=[((1-u)*a[0]+u*b[0],(1-u)*a[1]+u*b[1]) for a,b in zip(q,q[1:])]
                o.append(q[0])
            x,y=c[-1]
    r=[]
    for p in o:
        if not r or math.dist(p,r[-1])>.4:r.append(p)
    if math.dist(r[0],r[-1])<.4:r.pop()
    return r
SC=1/100  # 2x px -> metres ; mark ~4.9m tall
def shape(name,mat,ext=.13,bev=.018,dy=0):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=ext;cu.bevel_depth=bev;cu.bevel_resolution=3;cu.offset=-bev*.6
    p=pts(P[name]);s=cu.splines.new('POLY');s.points.add(len(p)-1);s.use_cyclic_u=True
    for q,(x,y) in zip(s.points,p):q.co=((x-669)*SC,(532-y)*SC,0,1)
    ob=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(ob);ob.rotation_euler=(math.pi/2,0,0);cu.materials.append(mat);return ob
def nt(name):
    m=bpy.data.materials.new(name);m.use_nodes=True;return m,m.node_tree,m.node_tree.nodes['Principled BSDF']
def gold(rough=.2):
    m,t,b=nt('gold');b.inputs['Base Color'].default_value=(.80,.47,.115,1);b.inputs['Metallic'].default_value=1;b.inputs['Roughness'].default_value=rough
    n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=9;n.inputs['Detail'].default_value=8;n.inputs['Roughness'].default_value=.62
    co=t.nodes.new('ShaderNodeTexCoord');t.links.new(co.outputs['Object'],n.inputs['Vector'])
    u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.12;u.inputs['Distance'].default_value=.05;t.links.new(n.outputs['Fac'],u.inputs['Height']);t.links.new(u.outputs['Normal'],b.inputs['Normal'])
    r=t.nodes.new('ShaderNodeMapRange');r.inputs['To Min'].default_value=rough*.6;r.inputs['To Max'].default_value=rough*1.7;t.links.new(n.outputs['Fac'],r.inputs['Value']);t.links.new(r.outputs['Result'],b.inputs['Roughness']);return m
def stone(name,c1,c2,rough,scale=(1,1,1),ns=2.2,blocks=None,bump=.15,vein=False):
    m,t,b=nt(name);N=t.nodes.new;L=t.links.new
    co=N('ShaderNodeTexCoord');mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=scale;L(co.outputs['Object'],mp.inputs['Vector'])
    n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=ns;n.inputs['Detail'].default_value=6;n.inputs['Roughness'].default_value=.62;n.inputs['Distortion'].default_value=1.2 if vein else .25;L(mp.outputs['Vector'],n.inputs['Vector'])
    r=N('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.38;e[1].position=.66;e[0].color=c1;e[1].color=c2
    if vein:
        e[0].position=.0;e[0].color=c1;e[1].position=1;e[1].color=c1
        for p,c in((.4915,c1),(.5,c2),(.5085,c1)):
            k=r.color_ramp.elements.new(p);k.color=c
    L(n.outputs['Fac'],r.inputs['Fac']);out=r.outputs['Color'];h=n.outputs['Fac']
    if blocks:
        k=N('ShaderNodeTexBrick');k.inputs['Mortar Size'].default_value=.006;k.inputs['Mortar Smooth'].default_value=.3;k.inputs['Scale'].default_value=1;k.inputs['Brick Width'].default_value=blocks[0];k.inputs['Row Height'].default_value=blocks[1];k.offset=blocks[2]
        cx=N('ShaderNodeSeparateXYZ');cm=N('ShaderNodeCombineXYZ');L(co.outputs['Object'],cx.inputs[0]);L(cx.outputs['X'],cm.inputs['X']);L(cx.outputs[blocks[3]],cm.inputs['Y']);L(cm.outputs[0],k.inputs['Vector'])
        k.inputs['Color1'].default_value=(1,1,1,1);k.inputs['Color2'].default_value=(.9,.885,.86,1);k.inputs['Mortar'].default_value=(.42,.38,.32,1)
        mx=N('ShaderNodeMixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;L(out,mx.inputs[1]);L(k.outputs['Color'],mx.inputs[2]);out=mx.outputs[0]
    L(out,b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough
    u=N('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.02;L(h,u.inputs['Height']);L(u.outputs['Normal'],b.inputs['Normal']);return m
def box(n,loc,size,mat,bev=.02,own=False):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=n;o.scale=size;bpy.ops.object.transform_apply(location=not own,rotation=not own,scale=True);o.data.materials.append(mat)
    if bev:
        q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=2
    return o
def reset(w,h,samples):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=samples;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=6;c.glossy_bounces=4;c.diffuse_bounces=3;c.caustics_reflective=False;c.sample_clamp_indirect=4
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.use_persistent_data=True;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.render.image_settings.file_format='PNG'
    s.world=bpy.data.worlds.new('w');s.world.use_nodes=True;return s
def cam(s,loc,tgt,lens=50,f=None,focus=None):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);s.camera=o;c.lens=lens;aim(o,loc,tgt)
    if f:c.dof.use_dof=True;c.dof.aperture_fstop=f;c.dof.focus_distance=focus
    return o
def aim(o,loc,tgt):
    o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def sun(energy=4,angle=1.2):
    l=bpy.data.lights.new('sun','SUN');l.energy=energy;l.angle=math.radians(angle);o=bpy.data.objects.new('sun',l);bpy.context.collection.objects.link(o);return o
COLS=(-15,-11.6,-8.3,4.6,8.2,11.8)
def hall():
    iv=stone('floor',(.62,.55,.45,1),(.80,.745,.65,1),.16,(.5,2.2,1),1.6,(3.2,3.2,0,'Y'),.04)
    wl=stone('wall',(.63,.56,.46,1),(.80,.74,.64,1),.62,(.35,1,2.6),2.0,(2.6,1.25,.5,'Z'),.25)
    pl=stone('plinth',(.022,.018,.014,1),(.62,.48,.26,1),.09,(1,1,1),1.1,None,.0,True)
    box('floor',(0,0,-.35),(60,40,.3),iv,0)
    # back wall with three tall openings that throw light
    box('wall',(0,6.2,6),(60,.6,13),wl,0)
    for x in COLS: 
        bpy.ops.mesh.primitive_cylinder_add(radius=.72,depth=11,location=(x,4.5,5.3),vertices=96);o=bpy.context.object;o.data.materials.append(wl);bpy.ops.object.shade_smooth()
        box('b',(x,4.5,.0),(2,2,.4),wl,.04)
    box('p1',(0,0,-.08),(6.2,2.4,.24),pl,.02);box('p2',(0,0,.13),(5.2,1.7,.2),pl,.02)

def card(loc,tgt,w,h,e,col=(1,.95,.86)):
    m=bpy.data.materials.new('card');m.use_nodes=True;t=m.node_tree;t.nodes.clear();em=t.nodes.new('ShaderNodeEmission');em.inputs[0].default_value=(*col,1);em.inputs[1].default_value=e;o=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(em.outputs[0],o.inputs[0])
    bpy.ops.mesh.primitive_plane_add(size=1,location=loc);b=bpy.context.object;b.scale=(w,h,1);b.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('Z','Y').to_euler();b.data.materials.append(m)
    b.visible_camera=False;b.visible_diffuse=False;b.visible_shadow=False;return b
def area(loc,tgt,size,e,col=(1,.9,.75),sy=None):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=size;l.color=col
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('a',l);bpy.context.collection.objects.link(o);aim(o,loc,tgt);return o
def mark(mat,z=.25,ext=.13):
    r={}
    for k in P:
        r[k]=shape(k,mat,ext-(.012 if k[0]=='c' else 0));r[k].location.z=z-(.045 if k[0]=='c' else 0)
    return r
