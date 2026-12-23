// A small living landscape: sun, wind, water, forest, storage, grid and city in one 3D world.
// mount(canvas,{sim}) returns controls. In scroll mode the page drives the flight; in sim mode the visitor drives the weather.
import * as T from 'three';
import {RoomEnvironment} from './RoomEnvironment.js';
import {DESIGNS} from './tower.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),sat=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// value noise
const G=new Float32Array(65536);for(let i=0;i<65536;i++)G[i]=rnd();
const n2=(x,z)=>{const xi=Math.floor(x),zi=Math.floor(z),f=x-xi,g=z-zi,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>G[((a&255)<<8)|(b&255)];return mix(mix(h(xi,zi),h(xi+1,zi),u),mix(h(xi,zi+1),h(xi+1,zi+1),u),v)};
const fbm=(x,z)=>n2(x,z)*.55+n2(x*2.1+9,z*2.1)*.28+n2(x*4.3,z*4.3+5)*.17;
const RAD=118,WATER=-1.1,DAMZ=-46,LAKE=7.6;
const riverX=z=>Math.sin(z*.045)*15+4+z*.06;
const FLAT=[{x:-52,z:22,r:31,h:1.4},{x:54,z:44,r:31,h:1.2},{x:44,z:-4,r:13,h:1.6}]; // solar field, city, substation
export const height=(x,z)=>{
  const d=Math.hypot(x,z);let h=fbm(x*.03+40,z*.03+40)*9-2;
  const m=sm(-34,-92,z);h+=m*(18+fbm(x*.045+7,z*.045)*44)*(.55+.45*Math.abs(Math.sin(x*.03+1)));
  h+=sm(-52,-95,x)*sm(60,-10,z)*13; // wind ridge on the left
  for(const f of FLAT){const w=1-sm(f.r*.72,f.r*1.25,Math.hypot(x-f.x,z-f.z));h=mix(h,f.h+fbm(x*.08,z*.08)*.5,w)}
  const rd=Math.abs(x-riverX(z)),up=z<DAMZ,wid=up?mix(17,30,sm(DAMZ,-80,z)):6.5+fbm(z*.05,3)*3,bed=up?-3:-4.2;
  h=mix(bed,h,sm(wid*.55,wid*(up?1.5:2.1),rd));
  const bk=sm(15,21,rd)*(1-sm(7,20,Math.abs(z-DAMZ+5)));h=mix(h,Math.max(h,11.5+fbm(x*.1,z*.1)*4),bk);
  return mix(h,Math.min(h,1),sm(RAD*.93,RAD,d)*.4)};
const paint=(m,list)=>{const c=new T.Color();list.forEach((k,i)=>m.setColorAt(i,c.set(k)))};

export function mount(canvas,{sim=false}={}){
  let R;try{R=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})}catch(e){return null}
  const small=Math.min(innerWidth,innerHeight)<700||(navigator.hardwareConcurrency||8)<5;
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02;
  const S=new T.Scene(),cam=new T.PerspectiveCamera(36,1,1,1400);S.fog=new T.Fog('#cfe6ee',170,520);
  const U={t:{value:0},wind:{value:.6},night:{value:0},sun:{value:V(0,1,0)},sky1:{value:new T.Color()},sky2:{value:new T.Color()},glow:{value:new T.Color()}};
  // sky
  const sky=new T.Mesh(new T.SphereGeometry(900,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform vec3 sky1,sky2,glow,sun;uniform float night;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
    void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(sky2,sky1,pow(y,.55));float s=max(dot(n,normalize(sun)),0.);c+=glow*(pow(s,6.)*.35+pow(s,40.)*.5);c+=vec3(1.,.93,.75)*smoothstep(.9992,.9996,s)*(1.-night)*1.6;
    vec3 g=floor(n*210.);float st=step(.9975,h(g))*smoothstep(.05,.4,n.y);c+=st*night*vec3(.8,.9,1.)*.8;gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`}));S.add(sky);
  const hemi=new T.HemisphereLight('#dff1ff','#5d7a4a',1),sun=new T.DirectionalLight('#fff',3);sun.castShadow=true;
  const sc=sun.shadow.camera;sc.left=-125;sc.right=125;sc.top=110;sc.bottom=-110;sc.near=20;sc.far=460;sun.shadow.mapSize.setScalar(small?1024:2048);sun.shadow.autoUpdate=false;sun.shadow.bias=-.0004;sun.shadow.normalBias=.35;S.add(hemi,sun,sun.target);
  const W=new T.Group();S.add(W);
  const grain=m=>{m.onBeforeCompile=s=>{s.vertexShader='varying vec3 gp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngp=position;');s.fragmentShader='varying vec3 gp;float gh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat q=gn(gp.xz*.9)*.4+gn(gp.xz*3.7)*.35+gn(gp.xz*11.)*.25;diffuseColor.rgb*=.62+q*.78;')};return m};
  // ground: polar grid so the edge is a clean circle
  {const rings=small?90:140,segs=small?170:260,p=[],c=[],ix=[],col=new T.Color(),A=['#5b7a35','#7a9442','#466a2e','#93a552'].map(x=>new T.Color(x)),rock=new T.Color('#8d8f82'),snow=new T.Color('#f7faf8'),sand=new T.Color('#cfc08f'),deep=new T.Color('#37592a');
   for(let i=0;i<=rings;i++)for(let j=0;j<=segs;j++){const r=RAD*Math.pow(i/rings,.8),a=j/segs*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r,y=height(x,z);p.push(x,y,z);
     const e=.7,sl=Math.hypot(height(x+e,z)-y,height(x,z+e)-y)/e,q=fbm(x*.09,z*.09);col.copy(A[0]).lerp(A[1],sm(.3,.62,q)).lerp(A[2],sm(.5,.85,fbm(x*.21+3,z*.21))*.7).lerp(A[3],sm(.62,.8,n2(x*.05,z*.05))*.6);
     if(z<-20)col.lerp(deep,.35);col.lerp(rock,sm(.75,1.35,sl)*sm(9,20,y));col.lerp(snow,sm(31,38,y+q*7));col.lerp(sand,sm(WATER+1.3,WATER+.2,y)*(z>DAMZ?1:0));c.push(col.r,col.g,col.b)}
   for(let i=0;i<rings;i++)for(let j=0;j<segs;j++){const a=i*(segs+1)+j,b=a+segs+1;ix.push(a,a+1,b,b,a+1,b+1)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,grain(new T.MeshStandardMaterial({vertexColors:true,roughness:.97})));m.receiveShadow=true;m.castShadow=true;W.add(m);
   // cut edge of the earth
   const ep=[],ec=[],ei=[],so=[new T.Color('#9a7246'),new T.Color('#7d5a37'),new T.Color('#5e4430')];for(let j=0;j<=segs;j++){const a=j/segs*Math.PI*2,x=Math.cos(a)*RAD,z=Math.sin(a)*RAD,y=height(x,z);[0,.35,1].forEach((k,q)=>{const s=1-k*.1;ep.push(x*s,mix(y,-17-n2(a*9,1)*5,k),z*s);ec.push(so[q].r,so[q].g,so[q].b)})}
   for(let j=0;j<segs;j++)for(let k=0;k<2;k++){const a=j*3+k,b=a+3;ei.push(a,b,a+1,b,b+1,a+1)}const eg=new T.BufferGeometry();eg.setAttribute('position',new T.Float32BufferAttribute(ep,3));eg.setAttribute('color',new T.Float32BufferAttribute(ec,3));eg.setIndex(ei);eg.computeVertexNormals();W.add(new T.Mesh(eg,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})))}
  // water: river and lake share one shader
  const waterM=new T.ShaderMaterial({transparent:true,fog:false,uniforms:U,vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`varying vec3 w;uniform float t,night;uniform vec3 sun,sky1,sky2;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 p=w.xz*.55;float a=n(p+vec2(0,-t*.9))+.5*n(p*2.3+vec2(t*.3,-t*1.3)),e=.06;float bx=n(p+vec2(e,-t*.9))+.5*n((p+vec2(e,0))*2.3+vec2(t*.3,-t*1.3))-a,bz=n(p+vec2(0,e-t*.9))+.5*n((p+vec2(0,e))*2.3+vec2(t*.3,-t*1.3))-a;
    vec3 N=normalize(vec3(-bx*1.5,1.,-bz*1.5)),I=normalize(w-cameraPosition),r=reflect(I,N);float f=pow(1.-max(dot(-I,N),0.),3.);vec3 c=mix(mix(vec3(.03,.25,.27),vec3(.01,.05,.07),night),mix(sky2,sky1,max(r.y,0.)),.25+f*.65);c+=vec3(1.,.92,.7)*pow(max(dot(r,normalize(sun)),0.),180.)*2.*(1.-night);gl_FragColor=vec4(c,.94);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`});
  {const mk=(z0,z1,w,y)=>{const p=[],ix=[],n=70;for(let i=0;i<=n;i++){const z=mix(z0,z1,i/n),lim=Math.sqrt(Math.max(0,(RAD*.985)**2-z*z)),x=riverX(z);for(const s of[-1,1])p.push(Math.max(-lim,Math.min(lim,x+s*w)),y,z)}for(let i=0;i<n;i++){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return new T.Mesh(g,waterM)};W.add(mk(DAMZ,RAD*.984,19,WATER),mk(-100,DAMZ-3,40,LAKE))}
  // dam with three falls
  const falls=[];{const cx=riverX(DAMZ),con=new T.MeshStandardMaterial({color:'#d9d6cc',roughness:.8});const wall=new T.Mesh(new T.CylinderGeometry(44,48,13.5,48,1,true,-.62,1.24),con);wall.material.side=T.DoubleSide;wall.position.set(cx,2.4,DAMZ-43);wall.castShadow=wall.receiveShadow=true;W.add(wall);
   const top=new T.Mesh(new T.TorusGeometry(44,.75,8,60,1.24),con);top.rotation.x=Math.PI/2;top.rotation.z=Math.PI/2-.62;top.position.set(cx,9.2,DAMZ-43);top.castShadow=true;W.add(top);
   const fm=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,uniforms:U,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t,night;float h(float x){return fract(sin(x*91.7)*4375.5);}void main(){float c=floor(u.x*22.);float s=fract(u.y*1.4+t*(1.1+h(c)*.7)+h(c+3.));float a=.55+.45*smoothstep(.0,.5,s)*smoothstep(1.,.5,s);a*=smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x);gl_FragColor=vec4(vec3(.93,.98,1.)*mix(1.,.35,night),a);}'});
   [-.2,0,.2].forEach(a=>{const f=new T.Mesh(new T.CylinderGeometry(44.9,49.6,10.6,8,1,true,a-.055,.11),fm);f.position.set(cx,3.6,DAMZ-43);W.add(f);falls.push(f)});
   const ph=new T.Mesh(new T.BoxGeometry(9,3.4,4),new T.MeshStandardMaterial({color:'#f2efe6',roughness:.7}));ph.position.set(cx+12.5,1.6,DAMZ+7);ph.castShadow=true;W.add(ph)}
  // trees, swaying in the wind
  const sway=(m,k)=>{m.onBeforeCompile=s=>{s.uniforms.t=U.t;s.uniforms.wind=U.wind;s.vertexShader='uniform float t,wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    #ifdef USE_INSTANCING
    float ph=instanceMatrix[3].x*.11+instanceMatrix[3].z*.07;float am=max(position.y,0.)*${k}*(.25+wind);transformed.x+=(sin(t*1.7+ph)+.4*sin(t*3.9+ph*3.))*am;transformed.z+=cos(t*1.3+ph)*am*.5;
    #endif`).replace('#include <common>','#include <common>\nvarying vec3 lp;').replace('#include <uv_vertex>','#include <uv_vertex>\nlp=position;');s.fragmentShader='varying vec3 lp;float lh(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,45.1)))*43758.5);}float ln(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(lh(i),lh(i+vec3(1,0,0)),f.x),mix(lh(i+vec3(0,1,0)),lh(i+vec3(1,1,0)),f.x),f.y),mix(mix(lh(i+vec3(0,0,1)),lh(i+vec3(1,0,1)),f.x),mix(lh(i+vec3(0,1,1)),lh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat lf=ln(lp*4.5)*.55+ln(lp*11.)*.45;diffuseColor.rgb*=(.38+lf*1.05)*mix(.5,1.12,smoothstep(.4,3.,lp.y));')};return m};
  const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=V(0,0,0),K=V(1,1,1),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
  const line=[[22,-16],[37,-3],[47,14],[50,27]],west=[[-26,24],[-9,14],[14,6],[36,-1]];
  const segD=(x,z,L)=>{let d=1e9;for(let i=0;i<L.length-1;i++){const[a,b]=L[i],[c,e]=L[i+1],vx=c-a,vz=e-b,t=sat(((x-a)*vx+(z-b)*vz)/(vx*vx+vz*vz));d=Math.min(d,Math.hypot(x-a-vx*t,z-b-vz*t))}return d};
  {const pine=[],leaf=[],want=small?2000:5600;let k=0;while(pine.length+leaf.length<want&&k++<140000){const a=rnd()*6.283,r=Math.sqrt(rnd())*(RAD-3),x=Math.cos(a)*r,z=Math.sin(a)*r,y=height(x,z);if(y<WATER+.9||y>31||(z<DAMZ&&y<LAKE+.7)||Math.abs(x-riverX(z))<4)continue;if(FLAT.some(f=>Math.hypot(x-f.x,z-f.z)<f.r*.86))continue;if(segD(x,z,line)<4.5||segD(x,z,west)<4.5)continue;const den=fbm(x*.05+11,z*.05+2);if(den<.43-(z<-15?.13:0)&&rnd()>.05)continue;(z<-22||y>9?pine:leaf).push([x,y,z,.42+rnd()*.46])}
   for(let i=0;i<(small?60:130);i++){const a=rnd()*6.283,r=rnd()*25,x=54+Math.cos(a)*r,z=44+Math.sin(a)*r;if((Math.round(x/5.2)*5.2-x)**2>2.6)leaf.push([x,height(x,z),z,.45+rnd()*.25])}
   const mk=(L,g,m,cols,sy)=>{const o=new T.InstancedMesh(g,m,L.length);o.castShadow=true;o.receiveShadow=true;L.forEach(([x,y,z,s],i)=>{E.set(0,rnd()*6.28,0);o.setMatrixAt(i,M.compose(P.set(x,y-.15,z),Q.setFromEuler(E),K.set(s,s*(sy+rnd()*.4),s)))});paint(o,L.map(()=>cols[Math.floor(rnd()*cols.length)]));o.frustumCulled=false;W.add(o)};
   const merge=gs=>{const p=[],n=[];gs.forEach(g=>{g=g.index?g.toNonIndexed():g;p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g};
   const cone=(r,h,y)=>{const g=new T.ConeGeometry(r,h,9,1);g.translate(0,y,0);return g};
   const blob=(r,x,y,z,s)=>{const g=new T.IcosahedronGeometry(r,1),a=g.attributes.position;for(let i=0;i<a.count;i++){const v=P.fromBufferAttribute(a,i),k=1+(n2(v.x*3.2+s*7+20,v.y*3.2+v.z*2.3+s+20)-.5)*.75;a.setXYZ(i,v.x*k,v.y*k*.85,v.z*k)}for(let i=0;i<a.count;i++){P.fromBufferAttribute(a,i).normalize();g.attributes.normal.setXYZ(i,P.x,P.y*.9+.15,P.z)}g.translate(x,y,z);return g};
   mk(pine,merge([cone(1.15,1.5,1.1),cone(1,1.5,1.8),cone(.8,1.4,2.5),cone(.58,1.3,3.2),cone(.34,1.2,3.9)]),sway(new T.MeshStandardMaterial({roughness:1}),.018),['#35583a','#41663c','#2b4c37','#4d6f42'],1);
   mk(leaf,merge([blob(1.15,0,1.35,0,1),blob(.85,.75,.95,.2,2),blob(.8,-.6,1.05,-.45,3),blob(.6,.1,2,.25,4)]),sway(new T.MeshStandardMaterial({roughness:1}),.03),['#5a8236','#6f963e','#4a7331','#7fa348','#426a30','#648c3a'],.95)}
  // solar trackers
  const pan=[];for(let i=-6;i<=6;i++)for(let j=-9;j<=9;j++){const x=-52+i*3.9+(i%7==0?0:0),z=22+j*2.35;if(Math.hypot(x+52,z-22)<23.5&&i!==0)pan.push([x,height(x,z)+1.15,z])}
  const panM=new T.MeshPhysicalMaterial({color:'#0d1a38',roughness:.2,metalness:.3,clearcoat:1,clearcoatRoughness:.05,envMap:new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.02).texture,envMapIntensity:.55,emissive:'#1b3f86',emissiveIntensity:.1});
  {const cv=document.createElement('canvas');cv.width=128;cv.height=64;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,128,64);x.fillStyle='#8fa7d8';for(let i=0;i<=8;i++)x.fillRect(i*16-1,0,2,64);for(let i=0;i<=4;i++)x.fillRect(0,i*16-1,128,2);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;panM.map=tx}
  const panI=new T.InstancedMesh(new T.BoxGeometry(3.3,.1,1.75),panM,pan.length),leg=new T.InstancedMesh(new T.CylinderGeometry(.07,.09,1.2,6),new T.MeshStandardMaterial({color:'#aab2b0',metalness:.5,roughness:.5}),pan.length);panI.castShadow=leg.castShadow=true;panI.receiveShadow=true;pan.forEach(([x,y,z],i)=>leg.setMatrixAt(i,M.makeTranslation(x,y-.6,z)));panI.frustumCulled=leg.frustumCulled=false;W.add(panI,leg);
  // wind turbines
  const white=new T.MeshStandardMaterial({color:'#fafcfb',roughness:.45}),TB=[[-78,-6],[-86,10],[-66,-22],[-90,28],[-54,-34],[-97,-4],[-74,-40]].map(([x,z],i)=>({x,z,y:height(x,z),s:.92+(i%3)*.08,a:i*1.3})),bg=new T.BufferGeometry();
  {const p=[];for(let b=0;b<3;b++){const a=b*2.0944,c=Math.cos(a),s=Math.sin(a),pt=(u,v,w)=>[u*c-v*s,u*s+v*c,w],q=[[.4,-.32,.12],[.4,.32,-.12],[2.6,.5,-.2],[2.6,-.2,.1],[8.4,.12,-.02],[8.4,-.02,.02]].map(e=>pt(...e));[[0,1,2],[0,2,3],[3,2,4],[3,4,5]].forEach(f=>f.forEach(i=>p.push(...q[i])))}bg.setAttribute('position',new T.Float32BufferAttribute(p,3));bg.computeVertexNormals()}
  const bladeM=white.clone();bladeM.side=T.DoubleSide;TB.forEach(t=>{const g=new T.Group(),m=new T.Mesh(new T.CylinderGeometry(.24,.52,17,14),white),n=new T.Mesh(new T.BoxGeometry(.9,.85,2.3),white),h=new T.Mesh(new T.SphereGeometry(.5,14,10),white);m.position.y=8.5;n.position.set(0,17.2,0);h.position.set(0,17.2,1.35);t.r=new T.Mesh(bg,bladeM);t.r.position.set(0,17.2,1.45);[m,n,h,t.r].forEach(o=>{o.castShadow=true;g.add(o)});g.position.set(t.x,t.y-.3,t.z);g.scale.setScalar(t.s);g.rotation.y=.75;W.add(g)});
  // transmission towers (the real lattice design, scaled down) and conductors
  const wires=[];{const D=DESIGNS.double(),s=.215,sites=[...line,...west].map(([x,z])=>[x,height(x,z),z]);const bars=D.m,im=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:'#dfe5e3',metalness:.4,roughness:.45}),bars.length*sites.length);im.castShadow=!small;im.frustumCulled=false;let k=0;
   const dirAt=(L,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)];return Math.atan2(b[0]-a[0],b[1]-a[1])};const o=new T.Object3D(),d=V(0,0,0),tips=[];
   sites.forEach(([x,y,z],i)=>{const L=i<line.length?line:west,q=i<line.length?i:i-line.length;o.position.set(x,y-.1,z);o.rotation.y=dirAt(L,q);o.scale.setScalar(s);o.updateMatrix();bars.forEach(b=>{const l=b.a.distanceTo(b.b);Q.setFromUnitVectors(Z,d.copy(b.b).sub(b.a).normalize());const w=b.w*1.5;M.compose(P.copy(b.a).add(b.b).multiplyScalar(.5),Q,K.set(w,w,l)).premultiply(o.matrix);im.setMatrixAt(k++,M)});tips.push(D.wires.map(w=>w.p.clone().applyMatrix4(o.matrix)))});W.add(im);
   const wm=new T.MeshStandardMaterial({color:'#4d5a55',roughness:.5,metalness:.4,emissive:'#ffcf5c',emissiveIntensity:0});wires.m=wm;const add=(A,B)=>A.forEach((a,i)=>{const b=B[i],f=u=>V(mix(a.x,b.x,u),mix(a.y,b.y,u)-4*u*(1-u)*a.distanceTo(b)*.055,mix(a.z,b.z,u));const g=new T.TubeGeometry(new T.CatmullRomCurve3([...Array(13)].map((_,j)=>f(j/12))),18,.045,4);W.add(new T.Mesh(g,wm));if(i<6)wires.push(f)});
   for(let i=0;i<line.length-1;i++)add(tips[i],tips[i+1]);for(let i=0;i<west.length-1;i++)add(tips[line.length+i],tips[line.length+i+1])}
  // moving charge
  const nP=wires.length*3,pg=new T.BufferGeometry(),pp=new Float32Array(nP*3);pg.setAttribute('position',new T.BufferAttribute(pp,3));const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.25,'#ffe9a8');g.addColorStop(1,'#ffc93c00');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
  const pts=new T.Points(pg,new T.PointsMaterial({map:dot,size:1.9,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:'#ffd65c'}));pts.frustumCulled=false;W.add(pts);
  // substation and batteries
  {const y=height(44,-4),st=new T.MeshStandardMaterial({color:'#cfd6d3',metalness:.4,roughness:.5}),gr=new T.MeshStandardMaterial({color:'#b9bdb2',roughness:1}),pad=new T.Mesh(new T.BoxGeometry(17,.5,12),gr);pad.position.set(44,y+.1,-4);pad.receiveShadow=true;W.add(pad);const B=[];
   for(let i=0;i<4;i++)for(let j=0;j<2;j++)B.push([37.4+i*2.1,y+1.05,-7.4+j*2.2]);const bt=new T.InstancedMesh(new T.BoxGeometry(1.5,1.5,1.5),white,B.length),lt=new T.InstancedMesh(new T.BoxGeometry(1.1,.16,.05),new T.MeshBasicMaterial({color:'#47e08a'}),B.length);B.forEach((b,i)=>{bt.setMatrixAt(i,M.makeTranslation(...b));lt.setMatrixAt(i,M.makeTranslation(b[0],b[1]+.35,b[2]+.78))});bt.castShadow=true;W.add(bt,lt);
   for(const x of[45.5,49.5]){const t=new T.Mesh(new T.BoxGeometry(2.4,1.8,1.7),new T.MeshStandardMaterial({color:'#8fa39b',roughness:.5,metalness:.3}));t.position.set(x,y+1.3,-6);t.castShadow=true;W.add(t);for(let k=-1;k<2;k++){const c=new T.Mesh(new T.CylinderGeometry(.1,.16,1.2,8),new T.MeshStandardMaterial({color:'#7a3a22',roughness:.3}));c.position.set(x+k*.7,y+2.7,-6);W.add(c)}}
   for(const z of[-1.5,1])for(let k=0;k<4;k++){const c=new T.Mesh(new T.CylinderGeometry(.09,.09,3.6,6),st);c.position.set(38+k*4,y+2,z);c.castShadow=true;W.add(c);if(k<3){const b=new T.Mesh(new T.BoxGeometry(4,.18,.18),st);b.position.set(40+k*4,y+3.7,z);W.add(b)}}}
  // city
  const winM=new T.MeshStandardMaterial({roughness:.55,metalness:.1});{const g=new T.BoxGeometry(1,1,1);g.translate(0,.5,0);const L=[];for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){const x=54+i*5.2,z=44+j*5.2,r=Math.hypot(x-54,z-44);if(r>26||(i===1&&Math.abs(j)<2))continue;const h=(3+rnd()*5+Math.max(0,15-r)*(rnd()*1.1+.25)),w=2.3+rnd()*1.1;L.push([x+rnd()*.6,height(x,z)-.4,z+rnd()*.6,w,h,2.3+rnd()*1.1])}
   winM.onBeforeCompile=s=>{s.uniforms.night=U.night;s.vertexShader='varying vec3 wp;varying vec3 wn;varying float sd;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 q=instanceMatrix*vec4(position,1.);wp=q.xyz;wn=normal;sd=instanceMatrix[3].x*3.1+instanceMatrix[3].z*1.7;');s.fragmentShader='uniform float night;varying vec3 wp;varying vec3 wn;varying float sd;float hh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54);}\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`vec2 uvw=abs(wn.x)>.5?wp.zy:wp.xy;uvw*=vec2(2.2,1.5);vec2 id=floor(uvw),f=fract(uvw);float win=step(.18,f.x)*step(f.x,.82)*step(.25,f.y)*step(f.y,.8)*step(abs(wn.y),.5);float on=step(.42,hh(id+floor(sd)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.45,.5),win*.75*(1.-night*.6));totalEmissiveRadiance+=win*on*night*vec3(1.,.72,.34)*1.5;`)};
   const o=new T.InstancedMesh(g,winM,L.length),roof=new T.InstancedMesh(new T.BoxGeometry(.82,.12,.82),new T.MeshStandardMaterial({roughness:.6}),L.length);L.forEach(([x,y,z,w,h,d],i)=>{o.setMatrixAt(i,M.compose(P.set(x,y,z),Q.identity(),K.set(w,h,d)));roof.setMatrixAt(i,M.compose(P.set(x,y+h+.06,z),Q,K.set(w,1,d)))});paint(o,L.map(()=>['#f4f1ea','#e9ece8','#dfe6e6','#efe6d8'][Math.floor(rnd()*4)]));paint(roof,L.map((_,i)=>i%3?'#6d8f45':'#14234a'));o.castShadow=o.receiveShadow=true;o.frustumCulled=roof.frustumCulled=false;W.add(o,roof)}
  // clouds and birds
  const cloudT=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');for(let i=0;i<46;i++){const px=40+rnd()*176,py=78-Math.sin((px-40)/176*3.14)*rnd()*46,r=14+rnd()*24,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'#ffffff55');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,256,128)}return new T.CanvasTexture(c)})();
  const clouds=[...Array(small?9:16)].map((_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:cloudT,transparent:true,depthWrite:false,opacity:.8,fog:false}));const k=34+rnd()*34;s.scale.set(k,k*.42,1);s.position.set((rnd()-.5)*280,46+rnd()*20,-120+rnd()*190);s.userData.v=.6+rnd()*.8;S.add(s);return s});
  const nb=small?16:34,birdG=new T.BufferGeometry();birdG.setAttribute('position',new T.Float32BufferAttribute([0,0,.35,-1,0,-.1,0,0,-.25,0,0,.35,0,0,-.25,1,0,-.1],3));const birdM=new T.MeshBasicMaterial({color:'#20332c',side:T.DoubleSide});birdM.onBeforeCompile=s=>{s.uniforms.t=U.t;s.vertexShader='uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=abs(position.x)*sin(t*9.+instanceMatrix[3].x*2.)*.55;')};
  const birds=new T.InstancedMesh(birdG,birdM,nb),BD=[...Array(nb)].map(()=>[rnd()*9-4.5,rnd()*3,rnd()*9-4.5]);birds.frustumCulled=false;W.add(birds);
  // mist that rises in the morning
  const mist=[...Array(8)].map((_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:cloudT,transparent:true,depthWrite:false,opacity:0}));s.scale.set(52,15,1);s.position.set(riverX(i*13-34)+(rnd()-.5)*18,2.4,i*13-34);W.add(s);return s});

  const st={hour:6,wind:.6,cloud:.25,p:0,yaw:.55,pit:.42,dist:sim?205:0,spin:0,auto:true};
  const C=k=>new T.Color(k),KEY=[[0,'#050d1c','#0f2230','#000',.0],[4.8,'#0d1c36','#43455c','#c46a3a',.05],[6,'#5f8fb8','#f6c793','#ff9a4a',.55],[7.6,'#5ea4d4','#dcecf0','#ffd9a0',.95],[12,'#3f8fcf','#cfe9f3','#fff3d6',1],[16.2,'#4f97cc','#e3ead9','#ffe1a6',.95],[18,'#4a6f9e','#f7b27a','#ff7f3a',.5],[19,'#22355c','#9a6a72','#d65b3a',.12],[20.2,'#081427','#1c3144','#000',.0],[24,'#050d1c','#0f2230','#000',.0]].map(k=>[k[0],C(k[1]),C(k[2]),C(k[3]),k[4]]);
  function light(){const h=((st.hour%24)+24)%24;let i=0;while(i<KEY.length-2&&KEY[i+1][0]<=h)i++;const a=KEY[i],b=KEY[i+1],t=sat((h-a[0])/(b[0]-a[0])),cl=st.cloud;
    U.sky1.value.copy(a[1]).lerp(b[1],t);U.sky2.value.copy(a[2]).lerp(b[2],t);U.glow.value.copy(a[3]).lerp(b[3],t).multiplyScalar(1-cl*.7);const e=mix(a[4],b[4],t);const g=C('#aebcc2').multiplyScalar(.25+e*.75);U.sky1.value.lerp(g,cl*.55);U.sky2.value.lerp(g,cl*.45);
    const an=(h-6)/12*Math.PI,el=Math.sin(an);U.sun.value.set(-Math.cos(an)*.95,Math.max(el,-.4)*.86,.42);const nt=sat(1-e*2.4);U.night.value=nt;
    const s=U.sun.value;sun.position.set(s.x,Math.max(s.y,.16),s.z).normalize().multiplyScalar(210);if(nt>.95)sun.position.set(-90,150,80);sun.color.copy(C('#ff9a55')).lerp(C('#fff4e2'),sm(.1,.7,el));if(nt>.95)sun.color.set('#8fb0ff');sun.intensity=nt>.95?.9:mix(.4,3.3,sm(0,.55,e))*(1-cl*.6);
    hemi.intensity=mix(.5,1.5,sm(0,.6,e))*(1+cl*.25);hemi.color.copy(U.sky1.value).lerp(C('#fff'),.45);S.fog.color.copy(U.sky2.value);wires.m.emissiveIntensity=nt*.7;panM.emissiveIntensity=.1+.25*e*(1-cl);
    // trackers follow the sun
    const ang=Math.max(-.95,Math.min(.95,-Math.atan2(s.x,Math.max(s.y,.12))))*(nt>.9?0:1);Q.setFromAxisAngle(Z,ang);K.set(1,1,1);pan.forEach((p,i)=>panI.setMatrixAt(i,M.compose(P.set(...p),Q,K)));panI.instanceMatrix.needsUpdate=true;
    clouds.forEach((c,i)=>{c.material.opacity=(.16+cl*.95)*mix(.18,1,e)*(i/clouds.length<.35+cl?1:.0);c.material.color.copy(C('#fff')).lerp(U.sky2.value,.35).lerp(C('#8b979c'),cl*.35)});mist.forEach(m=>{m.material.opacity=.55*sm(4.8,6,h)*(1-sm(6.6,8.6,h));m.material.color.copy(U.sky2.value).lerp(C('#fff'),.5)})}
  // camera stops: [eye, look, hour]
  const F=[[V(-30,30,170),V(0,4,0),5.6],[V(-74,16,66),V(-50,1,18),8.4],[V(-116,30,44),V(-74,17,-10),10.6],[V(18,14,12),V(4,3,-46),12.6],[V(62,15,22),V(41,3,-5),14.6],[V(2,19,50),V(38,7,0),17],[V(98,24,92),V(52,6,42),19.6],[V(40,62,196),V(0,-6,0),20.6]];
  const eye=new T.CatmullRomCurve3(F.map(f=>f[0]),false,'centripetal'),look=new T.CatmullRomCurve3(F.map(f=>f[1]),false,'centripetal');
  let Wd=0,Hd=0,last=0,cp=0;const N=F.length-1;
  function size(){const r=canvas.parentElement.getBoundingClientRect();if(!r.width||(r.width===Wd&&r.height===Hd))return;Wd=r.width;Hd=r.height;R.setPixelRatio(q);R.setSize(Wd,Hd,false);cam.aspect=Wd/Hd;cam.updateProjectionMatrix()}
  // ease into each stop so captions line up with a held view
  const hold=p=>{const x=p*N,i=Math.min(N-1,Math.floor(x)),f=x-i;return(i+sm(.18,.82,f))/N};
  // quality follows the device: watch real frame times and step the resolution down or up
  const top=Math.min(devicePixelRatio||1,small?1.4:1.6);let q=top,ft=0,fn=0,sf=0,lh=-1,lc=-1;
  function frame(ms){size();const t=ms/1000,raw=t-last,dt=Math.min(.05,Math.max(0,raw));last=t;if(raw>0&&raw<.25){ft+=raw;if(++fn===30){const a=ft/30;ft=fn=0;const n=a>.021?Math.max(.8,q-.2):a<.0172&&q<top-.01&&!frame.low?Math.min(top,q+.1):q;if(n<q)frame.low=true;if(n!==q){q=n;R.setPixelRatio(q);R.setSize(Wd,Hd,false)}}}if(sf++%4===0)sun.shadow.needsUpdate=true;U.t.value=t;U.wind.value=st.wind;
    if(!sim){cp+=(hold(st.p)-cp)*(1-Math.exp(-dt*7||-1));const x=cp*N,i=Math.min(N-1,Math.floor(x));st.hour=mix(F[i][2],F[i+1][2],x-i)}
    if(Math.abs(st.hour-lh)>.004||st.cloud!==lc){light();lh=st.hour;lc=st.cloud}
    TB.forEach(b=>{b.r.rotation.z-=dt*(.15+st.wind*3.1)});clouds.forEach(c=>{c.position.x+=dt*c.userData.v*(1+st.wind*5);if(c.position.x>170)c.position.x=-170});falls.forEach((f,i)=>f.visible=st.water===undefined||st.water>i*.33);
    wires.forEach((f,i)=>{for(let k=0;k<3;k++){const v=f((t*.24+k/3+(i%6)*.05)%1),o=(i*3+k)*3;pp[o]=v.x;pp[o+1]=v.y;pp[o+2]=v.z}});pg.attributes.position.needsUpdate=true;pts.material.opacity=mix(.75,1,U.night.value);
    const ba=t*.09,bx=Math.cos(ba)*46-6,bz=Math.sin(ba)*34+6;Q.setFromAxisAngle(Y,-ba);BD.forEach((b,i)=>birds.setMatrixAt(i,M.compose(P.set(bx+b[0]+Math.sin(t*.7+i)*.8,23+b[1]+Math.sin(t*.5+i*2)*.7,bz+b[2]),Q,K.setScalar(.62))));birds.instanceMatrix.needsUpdate=true;birds.visible=U.night.value<.8;
    if(sim){if(st.auto)st.yaw+=dt*.05;st.yaw+=st.spin;st.spin*=.9;const d=st.dist*(cam.aspect<1?1.45:1);cam.position.set(Math.sin(st.yaw)*Math.cos(st.pit)*d,Math.sin(st.pit)*d+4,Math.cos(st.yaw)*Math.cos(st.pit)*d);cam.lookAt(0,cam.aspect<1?-4:2,0)}
    else{eye.getPoint(cp,cam.position);look.getPoint(cp,P);const nar=cam.aspect<1;if(nar){cam.position.sub(P).multiplyScalar(1.32).add(P)}cam.position.x+=Math.sin(t*.25)*.5;cam.lookAt(P);const o=nar?[0,.15]:[-.17,.02];cam.setViewOffset(Wd,Hd,o[0]*Wd,o[1]*Hd,Wd,Hd)}
    R.render(S,cam)}
  let on=false,raf=0;const loop=t=>{raf=0;if(!on)return;frame(t);raf=requestAnimationFrame(loop)};const io=new IntersectionObserver(e=>{on=e[0].isIntersecting;if(on&&!raf){last=performance.now()/1000;raf=requestAnimationFrame(loop)}},{rootMargin:'120px'});io.observe(canvas);
  if(sim){let x=0,y=0,dn=false;canvas.addEventListener('pointerdown',e=>{dn=true;st.auto=false;x=e.clientX;y=e.clientY;canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(!dn)return;st.spin=-(e.clientX-x)*.0018;if(e.pointerType==='mouse')st.pit=Math.min(1.2,Math.max(.12,st.pit+(e.clientY-y)*.003));x=e.clientX;y=e.clientY});['pointerup','pointercancel'].forEach(n=>canvas.addEventListener(n,()=>dn=false))}
  return{state:st,stops:F.length,frame,zoom:d=>{st.dist=Math.min(260,Math.max(110,st.dist+d))},stop:()=>{on=false;io.disconnect()},jump:p=>{st.p=p;cp=hold(p)}}
}
