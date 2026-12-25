// Home: the sun, the rising pillars, press and hold
const S=(s,r=document)=>r.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
{ // night reel: two film layers cross-fade over still pictures; the bars run on the compositor
  const r=S('#reel'),L=S('.rl',r),im=[...L.querySelectorAll('img')],ch=[...r.querySelectorAll('.chs button')],rn=S('#rn'),rp=S('#rp');
  // films only where they will run smoothly; everyone else gets the still picture. One film loads at a time, and a film shows only once it can play through.
  const cn=navigator.connection||{},net=!still&&!cn.saveData&&!/2g|3g/.test(cn.effectiveType||'')&&!(cn.downlink&&cn.downlink<.6)&&(navigator.deviceMemory||4)>2;let tk=0,i=-1,on=true,vis=!document.hidden,tm,nx,left=0,t0=0;
  const V=net?[0,1].map(()=>{const v=document.createElement('video');v.muted=v.playsInline=true;v.preload='auto';v.setAttribute('aria-hidden','true');v.disablePictureInPicture=true;L.append(v);return v}):[];let f=0;
  const src=k=>{const d=ch[k].dataset;return innerWidth<900&&innerHeight>innerWidth?d.m:d.v},put=(v,k)=>{if(v.dataset.k!==String(k)){v.dataset.k=k;v.src=src(k);v.load()}};
  V[1]&&put(V[1],0);  // the first film starts loading straight away, behind the opening
  const label=()=>{const d=ch[i].dataset,c=d.c.split('|');rn.innerHTML=d.tz.split('|').map((z,k)=>`<span><i class="o"></i>${new Intl.DateTimeFormat('en-GB',{timeZone:z,hour:'numeric',minute:'2-digit',hour12:true}).format()} in ${c[k]}</span>`).join('')};
  const arm=ms=>{clearTimeout(tm);left=ms;t0=performance.now();if(on&&vis&&!still)tm=setTimeout(()=>go((i+1)%ch.length),ms)};
  const go=k=>{const me=++tk;i=k;const T=+ch[k].dataset.t*1000;im.forEach((x,j)=>{x.classList.toggle('on',j===k);if(j===k||j===(k+1)%im.length)x.loading='eager'});ch.forEach((x,j)=>{x.classList.remove('on');x.setAttribute('aria-pressed',j===k)});void ch[k].offsetWidth;ch[k].style.setProperty('--t',T+'ms');ch[k].classList.add('on');label();
    clearTimeout(nx);if(net){const v=V[f^=1],o=V[f^1];put(v,k);v.style.zIndex=1;o.style.zIndex=0;
      const show=()=>{if(tk!==me||!on||!vis)return;if(v.currentTime>.05)v.currentTime=0;const p=v.play();p&&p.then(()=>{if(tk!==me)return;v.classList.add('on');setTimeout(()=>{if(tk===me){o.classList.remove('on');o.pause()}},700);nx=setTimeout(()=>{if(tk===me)put(o,(k+1)%ch.length)},Math.max(1200,T*.35))}).catch(()=>{})};
      o.classList.remove('on');v.readyState>3?show():v.addEventListener('canplaythrough',show,{once:true})}
    arm(T)};
  const hold=()=>{if(i<0)return;const run=on&&vis;r.classList.toggle('paused',!run);if(run){net&&V[f].classList.contains('on')&&V[f].play().catch(()=>{});arm(Math.max(400,left))}else{clearTimeout(tm);left-=performance.now()-t0;net&&V[f].pause()}};
  ch.forEach((b,k)=>b.addEventListener('click',()=>{if(k!==i)go(k)}));rp.addEventListener('click',()=>{on=!on;rp.setAttribute('aria-label',on?'Pause film':'Play film');S('path',rp).setAttribute('d',on?'M9 6v12M15 6v12':'M8 5l11 7-11 7z');hold()});
  new IntersectionObserver(e=>{const n=e[0].isIntersecting;if(n!==vis){vis=n;hold()}},{threshold:.05}).observe(r);document.addEventListener('visibilitychange',()=>{const n=!document.hidden;if(n!==vis){vis=n;hold()}});setInterval(()=>i>=0&&label(),15000);const st=()=>document.hidden?document.addEventListener('visibilitychange',st,{once:true}):setTimeout(()=>{vis=true;go(0)},60),rdy=()=>document.readyState==='complete'?st():addEventListener('load',st,{once:true});document.prerendering?document.addEventListener('prerenderingchange',rdy,{once:true}):rdy()}
{ // drag the sun; opens at the visitor's own time of day
  const v=S('.hero video'),r=S('#sun'),o=S('#sunt'),c=S('#sunc'),path=S('#sunp'),A=370,B=1120,L=path.getTotalLength();let hold=0,ready=false;
  const paint=m=>{const p=path.getPointAtLength(L*(m-A)/(B-A));c.setAttribute('transform',`translate(${p.x} ${p.y})`);const h=Math.floor(m/60),x=String(Math.floor(m%60)).padStart(2,'0');o.textContent=`${(h+11)%12+1}:${x} ${h<12?'am':'pm'}`;r.setAttribute('aria-valuetext',o.textContent)};
  const D=()=>(v.duration||10)*.93,now=new Date(),n=now.getHours()*60+now.getMinutes(),m0=Math.min(B-20,Math.max(A+20,n<A?A+20:n));r.value=m0;paint(m0);
  v.src=innerWidth<760?v.dataset.m:v.dataset.d;v.pause();let near=false;new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){v.preload='auto';v.load();o.disconnect()}},{rootMargin:'60%'}).observe(v);let blob=false;const boot=()=>{if(ready)return;if(!blob&&!(v.seekable.length&&v.seekable.end(v.seekable.length-1)>1)){blob=true;fetch(v.currentSrc).then(r=>r.blob()).then(b=>{v.src=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));v.load()}).catch(()=>{v.classList.add('on');v.play().catch(()=>{})});return}ready=true;v.currentTime=(m0-A)/(B-A)*D();v.classList.add('on');if(!still)v.play().catch(()=>{})};v.addEventListener('loadeddata',boot);if(v.readyState>1)boot();
  let want=null;const seek=()=>{if(want===null)return;const t=want;want=null;v.currentTime=t};v.addEventListener('seeked',seek);
  r.addEventListener('input',()=>{hold=performance.now();v.pause();paint(+r.value);want=(r.value-A)/(B-A)*D();if(!v.seeking)seek()});
  const tick=()=>{if(!v.paused){const m=A+Math.min(1,v.currentTime/D())*(B-A);r.value=m;paint(m)}else if(ready&&hold&&!still&&performance.now()-hold>3200){hold=0;v.play().catch(()=>{})}};
  setInterval(tick,120);new IntersectionObserver(e=>{if(!ready||still)return;e[0].isIntersecting?(!hold&&v.play().catch(()=>{})):v.pause()}).observe(v);
}
{ // press and hold: thirty years at a steady 10%
  const b=S('.hb'),ring=S('.hb circle+circle'),y=S('#hy'),t=S('#ht'),cs=[...document.querySelectorAll('.cols i')],bs=[...document.querySelectorAll('.cols b')],say=S('#hs');let yr=0,on=false,last=0,raf=0;const C=2*Math.PI*98,T=30,mx=100*1.1**T-100-10*T;ring.style.strokeDasharray=C;
  let H=cs[0].offsetHeight;const paint=()=>{const w=100*1.1**yr,p=[100,10*yr,w-100-10*yr];p.forEach((v,i)=>{cs[i].style.transform=`scaleY(${Math.max(.004,v/mx*.86)})`;bs[i].style.transform=`translateY(${H*(1-Math.max(.004,v/mx*.86))}px)`;bs[i].textContent='₹'+Math.round(v).toLocaleString('en-IN')});y.textContent=Math.floor(yr);t.textContent='₹'+Math.round(w).toLocaleString('en-IN');ring.style.strokeDashoffset=C*(1-yr/T)};
  const msg=()=>say.textContent=yr<.5?'Press and keep holding.':yr<7?'You let go early. Almost nothing has happened yet.':yr<14?'Growth on growth has begun, but it is not yet the tallest pillar.':yr<T?'Growth on growth is now the tallest pillar, and pulling away.':'Thirty years. The third pillar is more than four times the second.';
  const f=n=>{if(!on)return;yr=Math.min(T,yr+(n-last)/1000*4.2);last=n;paint();if(yr>=T){end();return}raf=requestAnimationFrame(f)};
  const start=()=>{if(on)return;if(yr>=T)yr=0;on=true;b.classList.add('on');b.firstChild.textContent='Holding';last=performance.now();say.textContent='Keep holding.';raf=requestAnimationFrame(f)};
  const end=()=>{if(!on)return;on=false;cancelAnimationFrame(raf);b.classList.remove('on');b.firstChild.textContent=yr>=T?'Again':'Hold';msg()};
  b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);start()});['pointerup','pointercancel','lostpointercapture'].forEach(k=>b.addEventListener(k,end));b.addEventListener('contextmenu',e=>e.preventDefault());
  b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')){e.preventDefault();if(!e.repeat)start()}});b.addEventListener('keyup',end);b.addEventListener('blur',end);
  S('#hskip').addEventListener('click',()=>{on=false;yr=T;b.firstChild.textContent='Again';paint();msg()});S('#hzero').addEventListener('click',()=>{on=false;yr=0;b.firstChild.textContent='Hold';paint();msg()});paint();addEventListener('resize',()=>{H=cs[0].offsetHeight;paint()});
}
