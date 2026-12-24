// Home: the sun, the rising pillars, press and hold
const S=(s,r=document)=>r.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
{ // drag the sun; opens at the visitor's own time of day
  const v=S('.hero video'),r=S('#sun'),o=S('#sunt'),c=S('#sunc'),path=S('#sunp'),A=370,B=1120,L=path.getTotalLength();let hold=0,ready=false;
  const paint=m=>{const p=path.getPointAtLength(L*(m-A)/(B-A));c.setAttribute('transform',`translate(${p.x} ${p.y})`);const h=Math.floor(m/60),x=String(Math.floor(m%60)).padStart(2,'0');o.textContent=`${(h+11)%12+1}:${x} ${h<12?'am':'pm'}`;r.setAttribute('aria-valuetext',o.textContent)};
  const D=()=>(v.duration||10)*.93,now=new Date(),n=now.getHours()*60+now.getMinutes(),m0=Math.min(B-20,Math.max(A+20,n<A?A+20:n));r.value=m0;paint(m0);
  let blob=false;const boot=()=>{if(ready)return;if(!blob&&!(v.seekable.length&&v.seekable.end(v.seekable.length-1)>1)){blob=true;fetch(v.currentSrc).then(r=>r.blob()).then(b=>{v.src=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));v.load()}).catch(()=>{v.classList.add('on');v.play().catch(()=>{})});return}ready=true;v.currentTime=(m0-A)/(B-A)*D();v.classList.add('on');if(!still)v.play().catch(()=>{})};v.addEventListener('loadeddata',boot);if(v.readyState>1)boot();
  let want=null;const seek=()=>{if(want===null)return;const t=want;want=null;v.currentTime=t};v.addEventListener('seeked',seek);
  r.addEventListener('input',()=>{hold=performance.now();v.pause();paint(+r.value);want=(r.value-A)/(B-A)*D();if(!v.seeking)seek()});
  const tick=()=>{if(!v.paused){const m=A+Math.min(1,v.currentTime/D())*(B-A);r.value=m;paint(m)}else if(ready&&hold&&!still&&performance.now()-hold>3200){hold=0;v.play().catch(()=>{})}};
  setInterval(tick,60);new IntersectionObserver(e=>{if(!ready||still)return;e[0].isIntersecting?(!hold&&v.play().catch(()=>{})):v.pause()}).observe(v);
}
{ // pillars rise as you scroll
  const s=S('.rise'),cv=S('canvas',s),g=cv.getContext('2d'),N=+s.dataset.n,tx=[...s.querySelectorAll('.tx>div')],li=[...s.querySelectorAll('ol li')],im=[];let cur=-1,tgt=0,pos=0,run=false,load=false;
  const draw=i=>{let k=i;while(k>0&&!(im[k]&&im[k].complete&&im[k].naturalWidth))k--;if(im[k]&&im[k].naturalWidth&&k!==cur){cur=k;g.drawImage(im[k],0,0,cv.width,cv.height)}};
  const need=()=>{if(load)return;load=true;const o=[0,N-1,...Array.from({length:N-2},(_,i)=>i+1)];o.forEach(i=>{const m=new Image();m.src=`film/rise/${String(i).padStart(3,'0')}.webp`;im[i]=m;m.onload=()=>{if(cur<i&&i<=Math.round(pos))draw(Math.round(pos));if(i===0&&cur<0)draw(0)}})};
  new IntersectionObserver(e=>{if(e[0].isIntersecting)need()},{rootMargin:'140%'}).observe(s);
  const step=()=>{pos+=(tgt-pos)*(still?1:.2);draw(Math.round(pos));if(Math.abs(tgt-pos)>.05)requestAnimationFrame(step);else run=false};
  const on=()=>{const r=s.getBoundingClientRect(),p=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));tgt=Math.min(1,p*1.06)*(N-1);const k=p<.27?0:p<.53?1:p<.76?2:3;tx.forEach((t,i)=>t.classList.toggle('on',i===k));li.forEach((t,i)=>t.classList.toggle('on',i<=k));if(!run&&r.top<innerHeight&&r.bottom>0){run=true;requestAnimationFrame(step)}};
  addEventListener('scroll',on,{passive:true});addEventListener('resize',on);on();
}
{ // press and hold: thirty years at a steady 10%
  const b=S('.hb'),ring=S('.hb circle+circle'),y=S('#hy'),t=S('#ht'),cs=[...document.querySelectorAll('.cols i')],bs=[...document.querySelectorAll('.cols b')],say=S('#hs');let yr=0,on=false,last=0,raf=0;const C=2*Math.PI*98,T=30,mx=100*1.1**T-100-10*T;ring.style.strokeDasharray=C;
  const paint=()=>{const w=100*1.1**yr,p=[100,10*yr,w-100-10*yr];p.forEach((v,i)=>{cs[i].style.transform=`scaleY(${Math.max(.004,v/mx*.86)})`;const h=cs[i].parentNode.clientHeight;bs[i].style.transform=`translateY(${(cs[i].offsetHeight)*(1-Math.max(.004,v/mx*.86))}px)`;bs[i].textContent='₹'+Math.round(v).toLocaleString('en-IN')});y.textContent=Math.floor(yr);t.textContent='₹'+Math.round(w).toLocaleString('en-IN');ring.style.strokeDashoffset=C*(1-yr/T)};
  const msg=()=>say.textContent=yr<.5?'Press and keep holding.':yr<7?'You let go early. Almost nothing has happened yet.':yr<14?'Growth on growth has begun, but it is not yet the tallest pillar.':yr<T?'Growth on growth is now the tallest pillar, and pulling away.':'Thirty years. The third pillar is more than four times the second.';
  const f=n=>{if(!on)return;yr=Math.min(T,yr+(n-last)/1000*4.2);last=n;paint();if(yr>=T){end();return}raf=requestAnimationFrame(f)};
  const start=()=>{if(on)return;if(yr>=T)yr=0;on=true;b.classList.add('on');b.firstChild.textContent='Holding';last=performance.now();say.textContent='Keep holding.';raf=requestAnimationFrame(f)};
  const end=()=>{if(!on)return;on=false;cancelAnimationFrame(raf);b.classList.remove('on');b.firstChild.textContent=yr>=T?'Again':'Hold';msg()};
  b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);start()});['pointerup','pointercancel','lostpointercapture'].forEach(k=>b.addEventListener(k,end));b.addEventListener('contextmenu',e=>e.preventDefault());
  b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')){e.preventDefault();if(!e.repeat)start()}});b.addEventListener('keyup',end);b.addEventListener('blur',end);
  S('#hskip').addEventListener('click',()=>{on=false;yr=T;b.firstChild.textContent='Again';paint();msg()});S('#hzero').addEventListener('click',()=>{on=false;yr=0;b.firstChild.textContent='Hold';paint();msg()});paint();addEventListener('resize',paint);
}
