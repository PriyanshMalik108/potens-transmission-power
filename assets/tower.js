// 3D transmission towers, built member by member. Used on the home page (scroll) and in the tower studio.
import * as T from 'three';
import {RoomEnvironment} from './RoomEnvironment.js';
const V=(x,y,z)=>new T.Vector3(x,y,z), lerp=(a,b,t)=>a+(b-a)*t, sat=x=>Math.min(1,Math.max(0,x)), ease=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2;
const ORANGE=new T.Color('#cfe6df'), NIGHT=new T.Color('#07291e');

// A design is a list of steel members plus insulator strings and conductor points.
function design(){
  const m=[],strings=[],wires=[],tubes=[],feet=[];
  const bar=(a,b,w)=>m.push({a,b,w});
  // lattice box between two four-cornered ends
  const box=(A,B,n,leg,brace,ratio=1)=>{
    const t=[0];let s=0,k=1;for(let i=0;i<n;i++){s+=k;t.push(s);k*=ratio}
    const ring=u=>A.map((p,i)=>p.clone().lerp(B[i],u/s));
    for(let i=0;i<n;i++){const P=ring(t[i]),Q=ring(t[i+1]);
      for(let j=0;j<4;j++){const k=(j+1)%4;
        bar(P[j],Q[j],leg);bar(P[j],Q[k],brace);bar(P[k],Q[j],brace);
        if(P[j].distanceTo(P[k])>3.2){const c=P[j].clone().add(P[k]).add(Q[j]).add(Q[k]).multiplyScalar(.25);
          bar(P[j].clone().lerp(Q[j],.5),c,brace*.75);bar(P[k].clone().lerp(Q[k],.5),c,brace*.75)}
        if(Q[j].distanceTo(Q[k])>.3)bar(Q[j],Q[k],brace)}
    }};
  const sq=(y,h,cx=0,hz=h)=>[V(cx-h,y,-hz),V(cx+h,y,-hz),V(cx+h,y,hz),V(cx-h,y,hz)];
  return{m,strings,wires,tubes,feet,bar,box,sq};
}
export const DESIGNS={
  double(tension){
    const d=design(),{box,sq}=d;const top=50,w=.95;
    box(sq(.6,5.2),sq(27,1.5),6,.34,.17,.78);box(sq(27,1.5),sq(top-3,w),9,.26,.12,.95);box(sq(top-3,w),sq(top+1.5,.12),2,.2,.1);
    [[27.5,8.6],[35,9.4],[42.5,7.8]].forEach(([y,L])=>[-1,1].forEach(s=>{
      const h=2.6,b=u=>lerp(1.5,w,(u-27)/(top-30)),x0=b(y),x1=b(y+h);
      box([V(s*x0,y,-x0),V(s*x0,y,x0),V(s*x1,y+h,x1),V(s*x1,y+h,-x1)],[V(s*L,y+.1,-.12),V(s*L,y+.1,.12),V(s*L,y+.35,.12),V(s*L,y+.35,-.12)],5,.18,.09);
      const tip=V(s*L,y,0);
      if(tension){[-1,1].forEach(z=>d.strings.push({a:tip.clone(),b:V(s*L,y-.7,z*4)}));d.wires.push({p:V(s*L,y-.7,0),gap:4,jump:true})}
      else{d.strings.push({a:tip.clone(),b:V(s*L,y-4,0)});d.wires.push({p:V(s*L,y-4.1,0),gap:0})}
    }));
    d.wires.push({p:V(0,top+1.5,0),gap:0,earth:true});
    d.feet=sq(0,5.2);d.h=52;return d},
  angle(){return DESIGNS.double(true)},
  delta(){
    const d=design(),{box,sq}=d;
    box(sq(.6,5.6),sq(24,1.7),5,.36,.18,.8);
    [-1,1].forEach(s=>{box(sq(24,.85,s*.85,1.7),sq(35,.75,s*8.2,1.1),5,.24,.12);box(sq(35,.75,s*8.2,1.1),sq(43,.7,s*5.6,1),4,.22,.11)});
    const beam=(x0,x1,h0,h1,n)=>box([V(x0,43,-1),V(x0,43,1),V(x0,43+h0,1),V(x0,43+h0,-1)],[V(x1,43,-1),V(x1,43,1),V(x1,43+h1,1),V(x1,43+h1,-1)],n,.2,.1);
    beam(0,6,2.4,2.4,4);beam(0,-6,2.4,2.4,4);beam(6,15,2.4,.4,5);beam(-6,-15,2.4,.4,5);
    [-1,1].forEach(s=>{box(sq(45.4,.7,s*6.4,.9),sq(50,.1,s*8.2,.1),3,.16,.08);d.wires.push({p:V(s*8.2,50,0),gap:0,earth:true})});
    [-13.6,0,13.6].forEach(x=>{const lo=V(x,37.6,0);[-1,1].forEach(q=>d.strings.push({a:V(x+q*(x?1.35:3.6),43,0),b:lo.clone().add(V(q*.25,0,0))}));d.wires.push({p:lo.clone().add(V(0,-.2,0)),gap:0,bundle:4})});
    d.feet=sq(0,5.6);d.h=50;return d},
  mono(){
    const d=design();const top=42;
    for(let i=0;i<5;i++)d.tubes.push({a:V(0,i*top/5+(i?0:.4),0),b:V(0,(i+1)*top/5,0),r0:lerp(1.05,.4,i/5),r1:lerp(1.05,.4,(i+1)/5)});
    [[24,5.2],[31,5.8],[38,5]].forEach(([y,L])=>[-1,1].forEach(s=>{d.tubes.push({a:V(0,y,0),b:V(s*L,y+1,0),r0:.3,r1:.13});d.strings.push({a:V(s*L,y+1,0),b:V(s*L,y-1.8,0)});d.wires.push({p:V(s*L,y-1.9,0),gap:0})}));
    d.wires.push({p:V(0,top,0),gap:0,earth:true});d.feet=[V(0,0,0)];d.h=43;return d}
};
// aviation bands: top third of the tower alternates orange and white
const paint=(y,h,on)=>{if(!on||y<h*.5)return new T.Color('#b4bdbb');return Math.floor((y-h*.5)/(h*.5)*5)%2?new T.Color('#f6f4f0'):new T.Color('#d8420c')};

export function mount(canvas,{type='double',studio=false}={}){
  let R;try{R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){return null}
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;
  const S=new T.Scene(),cam=new T.PerspectiveCamera(30,1,1,900);
  const bg=ORANGE.clone();S.background=bg;S.fog=new T.Fog(bg,190,430);
  const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.75;
  const sun=new T.DirectionalLight('#fff3e2',3.2);sun.position.set(-60,90,55);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-60,right:60,top:70,bottom:-50,near:10,far:260});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;S.add(sun);
  const groundM=new T.MeshBasicMaterial({color:bg,toneMapped:false}),ground=new T.Mesh(new T.PlaneGeometry(1600,1600),groundM);ground.rotation.x=-Math.PI/2;ground.position.y=-.02;S.add(ground);
  const sh=new T.Mesh(new T.PlaneGeometry(400,400),new T.ShadowMaterial({color:'#0b3a28',opacity:.42}));sh.rotation.x=-Math.PI/2;sh.receiveShadow=true;S.add(sh);
  const steel=new T.MeshStandardMaterial({metalness:.55,roughness:.42}),conc=new T.MeshStandardMaterial({color:'#d8d2c8',roughness:.95}),
    glass=new T.MeshPhysicalMaterial({color:'#8fd9c4',roughness:.08,metalness:0,clearcoat:1,emissive:'#1d5d50',emissiveIntensity:.35}),
    wireM=new T.MeshStandardMaterial({color:'#5c6b66',metalness:.5,roughness:.4,emissive:'#ff8a3c',emissiveIntensity:0}),
    pulseM=new T.MeshBasicMaterial({color:'#fff1d6',toneMapped:false}),ballM=new T.MeshStandardMaterial({color:'#ffffff',roughness:.4});
  const L=new T.Shape([[0,0],[1,0],[1,.16],[.16,.16],[.16,1],[0,1]].map(p=>new T.Vector2(p[0]-.3,p[1]-.3))),lg=new T.ExtrudeGeometry(L,{depth:1,bevelEnabled:false});
  const disc=new T.LatheGeometry([[0,.09],[.07,.09],[.09,.03],[.27,-.02],[.25,-.06],[.08,-.03],[0,-.09]].map(p=>new T.Vector2(...p)),14);
  let D,G,parts,prog=1,night=0,yaw=.62,pitch=.1,auto=true,spin=0,W=0,H=0,cl=0;
  const M=new T.Matrix4(),Q=new T.Quaternion(),Z=V(0,0,1),Y=V(0,1,0),tmp=V(0,0,0),dir=V(0,0,0),sc=V(1,1,1);
  function set(t){
    type=t;if(G){S.remove(G);G.traverse(o=>{if(o.geometry&&o.geometry!==lg&&o.geometry!==disc)o.geometry.dispose()})}
    D=DESIGNS[t]();G=new T.Group();S.add(G);parts={};
    const order=D.m.map((b,i)=>({...b,k:Math.min(b.a.y,b.b.y)*1+(Math.abs(b.a.x)+Math.abs(b.b.x)>4&&b.a.y>20?14:0)+i*1e-5})).sort((a,b)=>a.k-b.k);
    const n=order.length,im=new T.InstancedMesh(lg,steel,Math.max(1,n));im.castShadow=im.receiveShadow=true;im.frustumCulled=false;
    order.forEach((b,i)=>{b.len=b.a.distanceTo(b.b);b.q=new T.Quaternion().setFromUnitVectors(Z,dir.copy(b.b).sub(b.a).normalize());b.r=((i*7919)%97)/97;im.setColorAt(i,paint((b.a.y+b.b.y)/2,D.h,!studio||t!=='mono'))});
    im.count=n;G.add(im);parts.steel={im,order};
    parts.tubes=D.tubes.map((u,i)=>{const len=u.a.distanceTo(u.b),g=new T.CylinderGeometry(u.r1,u.r0,1,20);g.translate(0,.5,0);const o=new T.Mesh(g,steel.clone());o.material.color=paint(u.a.y,D.h,false);o.castShadow=true;o.position.copy(u.a);o.quaternion.setFromUnitVectors(Y,u.b.clone().sub(u.a).normalize());o.scale.y=len;G.add(o);return{o,len}});
    parts.feet=D.feet.map(p=>{const one=D.feet.length<2,o=new T.Mesh(one?new T.CylinderGeometry(2,2.2,.9,28):new T.CylinderGeometry(.62,1.15,1.3,4,1),conc);if(!one)o.rotation.y=Math.PI/4;o.position.set(p.x,.4,p.z);o.castShadow=o.receiveShadow=true;G.add(o);return o});
    const nd=17,ds=new T.InstancedMesh(disc,glass,Math.max(1,D.strings.length*nd));ds.castShadow=true;ds.frustumCulled=false;G.add(ds);parts.discs={ds,nd};
    // conductors: one span each side, sagging as a parabola
    const SP=190,sag=9;parts.wires=[];
    D.wires.forEach(w=>{const nb=w.bundle||(w.earth?1:2),off=nb===4?[[-.22,-.22],[.22,-.22],[-.22,.22],[.22,.22]]:nb===2?[[-.2,0],[.2,0]]:[[0,0]];
      [-1,1].forEach(z=>{const f=t=>{const s=w.gap+t*(SP-w.gap);return V(w.p.x,w.p.y-(w.earth?sag*.8:sag)*4*(t*(1-t)),z*s)};
        off.forEach((o,oi)=>{const c=new T.CatmullRomCurve3([...Array(25)].map((_,i)=>f(i/24).add(V(o[0],o[1],0)))),g=new T.TubeGeometry(c,48,w.earth?.045:.065,5),me=new T.Mesh(g,wireM);me.frustumCulled=false;G.add(me);
          const it={me,n:g.index.count};if(!oi&&!w.earth){const pu=new T.Mesh(new T.SphereGeometry(.34,10,8),pulseM);pu.visible=false;G.add(pu);it.pu=pu;it.f=f;it.z=z;it.ph=Math.abs(w.p.x*.13+w.p.y*.07)%1}parts.wires.push(it)});
        if(w.earth)[.2,.36,.52].forEach((u,i)=>{const b=new T.Mesh(new T.SphereGeometry(.55,18,12),i%2?new T.MeshStandardMaterial({color:'#d8420c',roughness:.4}):ballM);b.position.copy(f(u));b.userData.u=u;G.add(b);(parts.balls??=[]).push(b)})});
      if(w.jump){const c=new T.CatmullRomCurve3([V(w.p.x,w.p.y,-4),V(w.p.x,w.p.y-2.2,-2),V(w.p.x,w.p.y-2.9,0),V(w.p.x,w.p.y-2.2,2),V(w.p.x,w.p.y,4)]),g=new T.TubeGeometry(c,24,.065,5),me=new T.Mesh(g,wireM);G.add(me);parts.wires.push({me,n:g.index.count})}});
    // neighbours down the line
    [-1,1].forEach(z=>{const far=new T.InstancedMesh(lg,steel,Math.max(1,n));order.forEach((b,i)=>{sc.set(b.w,b.w,b.len);far.setMatrixAt(i,M.compose(b.a,b.q,sc));far.setColorAt(i,paint((b.a.y+b.b.y)/2,D.h,true))});far.position.z=z*190;far.count=n;far.frustumCulled=false;G.add(far);(parts.far??=[]).push(far);parts.tubes.slice(0,parts.tubes.length).forEach(u=>{const o=u.o.clone();o.position.z+=z*190;G.add(o);parts.far.push(o)})});
    pose(true)
  }
  let last=-1;
  function pose(force){ // place every member for the current progress
    const p=prog;if(!force&&Math.abs(p-last)<1e-4)return;last=p;
    const pf=sat(p/.14),ps=sat((p-.12)/.42),pi=sat((p-.52)/.16),pw=sat((p-.66)/.18);
    parts.feet.forEach((o,i)=>{const e=ease(sat(pf*1.5-i*.12));o.scale.setScalar(Math.max(.001,e));o.position.y=lerp(-2,.4,e)});
    const{im,order}=parts.steel,n=order.length,win=.12;
    for(let i=0;i<n;i++){const b=order[i],e=sat((ps*(1+win)-i/n)/win),q=1-(1-e)**3;
      if(e<=0){M.makeScale(0,0,0)}else{const w=b.w*Math.min(1,e*3);sc.set(w,w,b.len);tmp.copy(b.a);const o=1-q;tmp.x+=(b.r-.5)*26*o+(b.a.x>0?6:-6)*o;tmp.y+=(12+b.r*10)*o;tmp.z+=(b.r-.4)*22*o;Q.copy(b.q);if(o>.001)Q.multiply(new T.Quaternion().setFromAxisAngle(Y,o*(b.r*4-2)));M.compose(tmp,Q,sc)}
      im.setMatrixAt(i,M)}
    im.instanceMatrix.needsUpdate=true;
    parts.tubes.forEach((u,i)=>{const e=sat((ps*1.15-i/parts.tubes.length)/.15);u.o.visible=e>0;u.o.scale.y=Math.max(.001,u.len*ease(e))});
    const{ds,nd}=parts.discs;D.strings.forEach((s,j)=>{const l=s.a.distanceTo(s.b);dir.copy(s.a).sub(s.b).normalize();Q.setFromUnitVectors(Y,dir);const k=l/nd/.23;for(let i=0;i<nd;i++){const e=sat(pi*2.2-j/D.strings.length*.8-i/nd*.4);sc.set(1.5,k,1.5).multiplyScalar(ease(e));tmp.copy(s.a).lerp(s.b,(i+.7)/nd);tmp.y+=(1-e)*2;ds.setMatrixAt(j*nd+i,M.compose(tmp,Q,sc))}});
    ds.count=D.strings.length*nd;ds.instanceMatrix.needsUpdate=true;
    parts.wires.forEach(w=>{const c=Math.floor(w.n*pw/3)*3;w.me.visible=c>0;w.me.geometry.setDrawRange(0,c)});
    (parts.balls||[]).forEach(b=>{b.visible=pw>b.userData.u});
    (parts.far||[]).forEach(o=>o.visible=pw>.92);
  }
  function size(){const r=canvas.parentElement.getBoundingClientRect();if(r.width===W&&r.height===H||!r.width)return;W=r.width;H=r.height;R.setPixelRatio(Math.min(devicePixelRatio||1,W<700?1.6:1.75));R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
  function frame(ms){
    size();cl=ms/1000;pose();
    const c=bg.copy(ORANGE).lerp(NIGHT,night);groundM.color.copy(c);S.fog.color.copy(c);
    sun.intensity=lerp(3.2,.55,night);S.environmentIntensity=lerp(.75,.22,night);wireM.emissiveIntensity=night*1.6;glass.emissiveIntensity=lerp(.35,1.3,night);sh.material.opacity=lerp(.42,.6,night);
    parts.wires.forEach(w=>{if(!w.pu)return;w.pu.visible=night>.15;const t=(cl*.22+w.ph)%1;w.pu.position.copy(w.f(w.z>0?t:1-t));w.pu.scale.setScalar(night)});
    if(studio&&auto)yaw+=.0018;yaw+=spin;spin*=.92;
    const narrow=cam.aspect<1,dist=studio?(narrow?182:130):(narrow?lerp(185,225,prog):lerp(104,136,sat(prog*1.4))),a=studio?yaw:-1.5+prog*.86+Math.sin(cl*.12)*.02,look=studio?27.5:lerp(13,28,sat(prog*1.7)),el=studio?pitch:lerp(.34,.05,ease(sat(prog*1.3)));
    const side=studio||narrow?0:-17;
    cam.position.set(Math.sin(a)*dist*Math.cos(el),look+Math.sin(el)*dist-(studio?0:8*prog),Math.cos(a)*dist*Math.cos(el));if(cam.position.y<2)cam.position.y=2;
    cam.lookAt(Math.cos(a)*side,look+(narrow&&!studio?-9:0),-Math.sin(a)*side);R.render(S,cam)}
  let on=false,raf=0;const loop=t=>{raf=0;if(!on)return;frame(t);raf=requestAnimationFrame(loop)};
  const io=new IntersectionObserver(e=>{on=e[0].isIntersecting;if(on&&!raf)raf=requestAnimationFrame(loop)},{rootMargin:'80px'});
  set(type);io.observe(canvas);
  if(studio){let x=0,y=0,dn=false;canvas.addEventListener('pointerdown',e=>{dn=true;auto=false;x=e.clientX;y=e.clientY;canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(!dn)return;spin=-(e.clientX-x)*.0022;pitch=Math.min(.9,Math.max(.02,pitch+(e.clientY-y)*.004));x=e.clientX;y=e.clientY});['pointerup','pointercancel'].forEach(n=>canvas.addEventListener(n,()=>dn=false))}
  return{set,progress:p=>{prog=p},night:n=>{night=n},turn:d=>{auto=false;spin+=d},frame,stop:()=>{on=false;io.disconnect()},members:()=>D.m.length}
}
