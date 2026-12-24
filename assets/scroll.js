// Scroll-led sections. The page holds still while each one plays, then carries on.
// Only transforms move, one animation frame drives everything, and nothing runs off screen.
(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)'),short=matchMedia('(max-height:479px)');
const off=()=>calm.matches||short.matches,cl=(v,a,b)=>v<a?a:v>b?b:v;
const root=document.documentElement,secs=[];let raf=0;
const pos=s=>{const r=s.el.getBoundingClientRect(),d=r.height-s.st.offsetHeight;return{y:-r.top,d,p:d>0?-r.top/d:0,near:r.top<innerHeight*1.2&&r.bottom>-innerHeight*.2}};
const jump=(s,p,smooth=true)=>{const o=pos(s);scrollTo({top:scrollY-o.y+cl(p,0,1)*o.d,behavior:smooth?'smooth':'auto'})};
const wake=()=>{if(!raf)raf=requestAnimationFrame(tick)};
function tick(){raf=0;let more=false;for(const s of secs){if(s.off)continue;const o=pos(s);if(!o.near){if(s.idle)s.idle(o);continue}if(s.draw(o))more=true}if(more)wake()}

// 1. chapters: one picture at a time, each arriving from the right
document.querySelectorAll('[data-deck]').forEach(el=>{
  const st=el.querySelector('.st'),b=[...el.querySelectorAll('.dl button')],S=[...el.querySelectorAll('.ds')],bar=el.querySelector('.pbar i'),num=el.querySelector('.pnum'),n=S.length;let cur=-1,x=0,from=0,to=0,t0=-9e9;
  const mark=i=>{if(i===cur)return;cur=i;b.forEach((k,j)=>{k.setAttribute('aria-selected',j===i);k.tabIndex=j===i?0:-1});S.forEach((k,j)=>{k.inert=j!==i});if(num)num.textContent=`${i+1} of ${n}`;const L=b[i].parentNode;if(L.scrollWidth>L.clientWidth+4)L.scrollTo({left:b[i].offsetLeft-20,behavior:calm.matches?'auto':'smooth'})};
  const set=v=>{S.forEach((k,j)=>{const d=j-v;k.style.transform=`translate3d(${d>0?Math.min(d,1)*100:Math.max(d,-1)*22}%,0,0)`;k.style.visibility=d>=1||d<=-1?'hidden':'visible'});};
  const s={el,st,draw:o=>{const want=cl(Math.floor(o.p*n),0,n-1),now=performance.now();if(want!==to){from=x;to=want;t0=now}const q=cl((now-t0)/(620+130*Math.min(3,Math.abs(to-from))),0,1);x=from+(to-from)*(1-Math.pow(1-q,3));set(x);mark(to);if(bar)bar.style.transform=`scaleX(${cl(o.p,0,1)})`;return q<1}};
  const go=i=>{if(s.off){x=i;mark(i);set(i)}else jump(s,(i+.5)/n)};
  b.forEach((k,i)=>{k.addEventListener('click',()=>go(i));k.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();const j=(i+d+n)%n;b[j].focus({preventScroll:true});go(j)}})});
  s.size=()=>{el.style.height=s.off?'':`calc(${n*52}vh + 100svh)`;if(s.off){x=Math.max(0,cur);mark(x);set(x)}};secs.push(s)});

// 2. rails: a row of cards that travels sideways as the page scrolls
document.querySelectorAll('[data-rail]').forEach(el=>{
  const st=el.querySelector('.st'),w=el.querySelector('.rail'),t=el.querySelector('.trk'),back=el.dataset.rail==='left',bar=el.querySelector('.pbar i'),bt=[...el.querySelectorAll('.gn button')];let D=0,x=null;
  const s={el,st,draw:o=>{const want=(back?1-cl(o.p,0,1):cl(o.p,0,1))*D;if(x===null)x=want;x+=(want-x)*.16;if(Math.abs(want-x)<.3)x=want;t.style.transform=`translate3d(${-x}px,0,0)`;if(bar)bar.style.transform=`scaleX(${D?(back?1-x/D:x/D):1})`;return x!==want}};
  s.size=()=>{t.style.transform='';w.classList.toggle('free',s.off);D=Math.max(0,t.scrollWidth-w.clientWidth);x=null;el.style.height=s.off?'':`calc(100svh + ${Math.round(D*1.05)}px)`;if(s.off&&back)w.scrollLeft=0};
  const step=()=>t.children[0].getBoundingClientRect().width+parseFloat(getComputedStyle(t).columnGap||0);
  bt.forEach((k,i)=>k.addEventListener('click',()=>{const d=i?1:-1;if(s.off)w.scrollBy({left:d*step(),behavior:calm.matches?'auto':'smooth'});else{const o=pos(s);jump(s,cl(o.p,0,1)+d*step()/D)}}));
  t.addEventListener('focusin',e=>{if(s.off||!e.target.matches(':focus-visible'))return;w.scrollLeft=0;const c=e.target.closest('.trk>*'),l=c.offsetLeft-(w.clientWidth-c.offsetWidth)/2,q=cl(l/D,0,1);jump(s,back?1-q:q,false)});
  w.addEventListener('scroll',()=>{if(!s.off&&w.scrollLeft)w.scrollLeft=0});secs.push(s)});

// 3. the mark: three pillars rise and the P lands. The page waits for the finished logo.
document.querySelectorAll('.rise').forEach(el=>{
  const st=el.querySelector('.st'),v=el.querySelector('video'),tx=[...el.querySelectorAll('.tx>div')],li=[...el.querySelectorAll('ol li')],go=el.querySelector('.go');
  const K=[[0,0],[.03,0],[.2,.265],[.25,.265],[.4,.525],[.45,.525],[.59,.755],[.63,.755],[.8,1],[1,1]];
  const at=p=>{for(let i=1;i<K.length;i++)if(p<=K[i][0]){const[a,b]=K[i-1],[c,d]=K[i];return b+(d-b)*((p-a)/(c-a||1))}return 1};
  let k=-1,ok=false,fail=false,seek=false,held=0,lastP=0;const end=()=>Math.max(.1,(v.duration||8)-.05),done=()=>!ok||fail||v.currentTime>=end()-.12;
  const text=n=>{if(n===k)return;k=n;tx.forEach((t,i)=>t.classList.toggle('on',i===n));li.forEach((t,i)=>t.classList.toggle('on',i<=n))};
  v.addEventListener('loadeddata',()=>{ok=true;wake()});v.addEventListener('error',()=>{fail=true});v.addEventListener('seeked',()=>{seek=false;wake()});
  const s={el,st,draw:o=>{const p=cl(o.p,0,1);if(!ok){text(p<.2?0:p<.4?1:p<.6?2:3);return false}
      const want=Math.min(at(p)*(v.duration||8),end()),now=v.currentTime,d=want-now,q=now/(v.duration||8);
      text(q<.3?0:q<.56?1:q<.88?2:3);el.classList.toggle('whole',done());
      if(d>.05){const r=cl(Math.ceil(d*5)/2,.75,4);if(v.playbackRate!==r)v.playbackRate=r;if(v.paused&&!seek){if(fail)v.currentTime=want;else v.play().catch(()=>{fail=true;v.currentTime=want})}}
      else{if(!v.paused)v.pause();if(d<-.05&&!seek){seek=true;v.currentTime=want}}
      return Math.abs(d)>.05},idle:()=>{if(!v.paused)v.pause()}};
  // the hold: scrolling down can't pass the last frame of the pin until the logo is whole
  const wait=()=>{if(s.off||!ok||done())return held=0,false;const t=performance.now();if(!held)held=t;return t-held<3200};
  const block=e=>{if(e.type==='wheel'&&e.deltaY<=0)return;const o=pos(s);if(o.p>=.985&&o.p<1.12&&wait()&&e.cancelable)e.preventDefault()};
  let lock=0;addEventListener('scroll',()=>{if(s.off)return;const o=pos(s);if(lastP>.02&&lastP<=1.0005&&o.p>1&&o.p-lastP<.6&&wait()){jump(s,1,false);if(!lock&&matchMedia('(pointer:coarse)').matches){root.style.overflow='hidden';lock=setInterval(()=>{if(done()||performance.now()-held>3200){clearInterval(lock);lock=0;root.style.overflow=''}},60)}lastP=1;return}lastP=o.p},{passive:true});
  new IntersectionObserver(e=>{const f=e[0].isIntersecting?addEventListener:removeEventListener;f.call(window,'wheel',block,{passive:false});f.call(window,'touchmove',block,{passive:false})}).observe(st);
  new IntersectionObserver((e,ob)=>{if(e[0].isIntersecting){v.preload='auto';v.src=innerWidth<760?v.dataset.m:v.dataset.src;v.load();ob.disconnect()}},{rootMargin:'250% 0px'}).observe(el);
  s.size=()=>{el.style.height=s.off?'':'';el.classList.toggle('flat',s.off);if(s.off){const f=()=>{v.currentTime=end()};v.readyState?f():v.addEventListener('loadedmetadata',f,{once:true});tx.forEach(t=>t.classList.add('on'));li.forEach(t=>t.classList.add('on'));k=-2}else if(k===-2){k=-1}};
  secs.push(s)});

let W=0,Hh=0;const size=f=>{if(!f&&innerWidth===W&&Math.abs(innerHeight-Hh)<130)return;W=innerWidth;Hh=innerHeight;secs.forEach(s=>{s.off=off();s.size()});wake()};
root.classList.add('sc-on');size(true);addEventListener('scroll',wake,{passive:true});addEventListener('resize',()=>size());addEventListener('load',()=>size(true));calm.addEventListener('change',()=>size(true));document.fonts&&document.fonts.ready.then(()=>size(true));
window.potensScroll={jump,pos,secs};
})();
