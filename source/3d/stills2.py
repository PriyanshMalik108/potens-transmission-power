from scene import *;import sys,os,time
K=float(sys.argv[1]);S=int(sys.argv[2]);only=sys.argv[3].split(',') if len(sys.argv)>3 else None
def day(az,el,e,col,w,sw,ang=.7):
    u=sun(e,ang);u.data.color=col;u.rotation_euler=(math.radians(90-el),0,math.radians(az));b=bpy.context.scene.world.node_tree.nodes['Background'];b.inputs[0].default_value=(*w,1);b.inputs[1].default_value=sw
def macro(s,g):
    hall();mark(g);day(-46,24,5,(1,.78,.55),(.7,.78,1),.5);card((-6,-8,7),(0,0,4),3,8,3.5);cam(s,(-1.7,-4.6,4.1),(.45,0,4.45),70,1.1,4.75)
def up(s,g):
    hall();mark(g);day(-40,38,5,(1,.86,.68),(1,.90,.78),.7);card((-5,-8,3),(0,0,3),3,9,3);cam(s,(-1.9,-3.4,.35),(-1.75,0,3.15),24)
def shadow(s,g):
    hall();mark(g).values()
    day(-33,17,5.6,(1,.70,.44),(.7,.76,1),.45,.35);cam(s,(2.2,-8.5,1.9),(3.6,6,2.9),40)
def colon(s,g):
    fl=stone('floor',(.62,.55,.45,1),(.80,.745,.65,1),.10,(.5,2.2,1),1.6,(3.2,3.2,0,'Y'),.03);wl=stone('wall',(.63,.56,.46,1),(.80,.74,.64,1),.6,(.35,1,2.6),2.0,(2.6,1.25,.5,'Z'),.25)
    box('f',(0,20,-.15),(60,80,.3),fl,0);box('c',(0,20,11.6),(14,80,.6),wl,0);box('w',(-7.2,20,6),(.5,80,12),wl,0)
    for i in range(12):
        for x in(-3.6,3.6):
            y=-2+i*4
            bpy.ops.mesh.primitive_cylinder_add(radius=.62,depth=10.4,location=(x,y,5.6),vertices=96);o=bpy.context.object;o.data.materials.append(wl);bpy.ops.object.shade_smooth();box('b',(x,y,.2),(1.7,1.7,.4),wl,.04);box('t',(x,y,11),(1.8,1.8,.5),wl,.04)
    r=mark(g,.3);
    for o in r.values():o.location.y+=39;o.scale=(1.25,)*3
    day(62,30,6,(1,.74,.48),(1,.86,.70),.75);cam(s,(-1.1,-9,1.9),(-.35,40,3.9),44)
def dark(s,g):
    fl=stone('f',(.012,.010,.008,1),(.024,.019,.014,1),.07,(1,1,1),.8,None,0);wl=stone('w',(.030,.025,.019,1),(.05,.04,.03,1),.6,(.35,1,2.6),2.0,(3.4,1.6,.5,'Z'),.25)
    box('f',(0,0,-.15),(60,40,.3),fl,0);box('w',(0,5,8),(60,.3,18),wl,0);mark(g,.02)
    s.world.node_tree.nodes['Background'].inputs[0].default_value=(.02,.018,.016,1)
    area((-6,-3,8),(0,0,2.5),1.2,900,(1,.84,.62));area((6,2.5,5),(0,0,3),1,420,(1,.66,.36));area((-3,1.5,9),(1,5,2.5),.6,900,(1,.76,.48));card((-6,-7,4),(0,0,3),2,9,3.4);card((6,-6,4),(0,0,3),1,8,2.4,(1,.8,.55));card((1.5,-17,5.5),(0,0,3),11,5,.95,(1,.9,.75));cam(s,(-3.4,-14.5,2.0),(-2.4,0,2.6),46)
D={'macro':macro,'up':up,'shadow':shadow,'colon':colon,'dark':dark}
for n,f in D.items():
    if only and n not in only:continue
    t=time.time();s=reset(int(1920*K),int(1080*K),S);f(s,gold());s.render.filepath=f'/home/claude/work/bl/still/{n}-{int(K*100)}.png';bpy.ops.render.render(write_still=True);print('S',n,round(time.time()-t,1),flush=True)
