// Potens: shared behaviour
document.documentElement.classList.add('js');
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
window.inr=n=>{n=Math.round(n);const c=1e7,l=1e5;return n>=c?'₹'+(n/c).toLocaleString('en-IN',{maximumFractionDigits:n/c<100?2:0})+' crore':n>=l?'₹'+(n/l).toLocaleString('en-IN',{maximumFractionDigits:1})+' lakh':'₹'+n.toLocaleString('en-IN')};
{ // header
  const t=$('.top'),p=$('.prog');let last=0,q=false;
  const go=()=>{q=false;const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;t.classList.toggle('on',y>40||!!$('.mega.on'));t.classList.toggle('up',y>last&&y>500&&!$('.mega.on')&&!t.contains(document.activeElement));if(Math.abs(y-last)>6)last=y;p.style.transform=`scaleX(${h>0?y/h:0})`};
  addEventListener('scroll',()=>{if(!q){q=true;requestAnimationFrame(go)}},{passive:true});go();
  let tm;const open=id=>{clearTimeout(tm);$$('.mega').forEach(m=>m.classList.toggle('on',m.id===id));$$('[data-m]').forEach(b=>b.setAttribute('aria-expanded',b.dataset.m===id));go()};
  $$('[data-m]').forEach(b=>{b.addEventListener('click',()=>open(b.getAttribute('aria-expanded')==='true'?null:b.dataset.m));b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(tm);tm=setTimeout(()=>open(b.dataset.m),110)}})});
  t.addEventListener('pointerleave',()=>{clearTimeout(tm);tm=setTimeout(()=>open(null),200)});t.addEventListener('pointerenter',()=>clearTimeout(tm));
  addEventListener('keydown',e=>{if(e.key==='Escape')open(null)});$('main').addEventListener('pointerdown',()=>open(null));
  const mm=$('.mm');$('.bg').addEventListener('click',()=>{mm.showModal();mm.querySelector('.x').focus()});$('.x',mm).addEventListener('click',()=>mm.close());
}
{ // search
  const d=$('.sr'),i=$('input',d),u=$('ul',d);let L=null,k=0;
  const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const draw=()=>{const q=i.value.toLowerCase().trim().split(/\s+/);const r=(L||[]).map(x=>({x,s:q.every(w=>(x.t+' '+x.d+' '+x.k).toLowerCase().includes(w))?(x.t.toLowerCase().includes(q[0])?2:1):0})).filter(o=>o.s).sort((a,b)=>b.s-a.s).slice(0,9);k=0;u.innerHTML=r.map((o,n)=>`<li><a href="${o.x.u}"${n?'':' class=on'}><b>${esc(o.x.t)}</b>${esc(o.x.d)}</a></li>`).join('')||'<p>No page matches that. Try “holdings”, “raise” or “contact”.</p>'};
  const open=async()=>{d.showModal();i.select();if(!L)L=await fetch('assets/search.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>[]);draw()};
  $$('[data-search]').forEach(b=>b.addEventListener('click',()=>{$('.mm').close();open()}));i.addEventListener('input',draw);
  i.addEventListener('keydown',e=>{const a=$$('a',u);if(!a.length)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();a[k].classList.remove('on');k=(k+(e.key==='ArrowDown'?1:a.length-1))%a.length;a[k].classList.add('on');a[k].scrollIntoView({block:'nearest'})}if(e.key==='Enter'){e.preventDefault();location.href=a[k].href}});
  d.addEventListener('click',e=>{if(e.target===d)d.close()});$('.srx',d).addEventListener('click',()=>d.close());i.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();d.close()}});addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open()}});
}
{ // pictures open once; films play only in view
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8%'});$$('.rv').forEach(e=>io.observe(e));
  const remote=/github\.io$|potens/.test(location.hostname)&&!(navigator.connection&&navigator.connection.saveData);
  const vo=new IntersectionObserver(es=>es.forEach(e=>{const s=e.target;let v=$('video',s);if(e.isIntersecting){if(!v){const src=s.dataset.v||(remote&&s.dataset.r?'https://videos.pexels.com/video-files/'+(innerWidth<800?{'41171451/17632444_1920_1080_60fps.mp4':'41171451/17632443_1280_720_60fps.mp4'}[s.dataset.r]||s.dataset.r.replace('1920_1080','1280_720'):s.dataset.r):'');if(!src)return;v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.setAttribute('aria-hidden','true');v.addEventListener('playing',()=>v.classList.add('on'),{once:true});v.addEventListener('error',()=>v.remove());v.src=src;s.append(v)}v.play().catch(()=>{})}else if(v)v.pause()}),{rootMargin:'120px'});
  if(!calm)$$(':not(button)[data-v],[data-r]').forEach(e=>vo.observe(e));
}
if(matchMedia('(hover:hover)').matches){ // light follows the pointer on gold
  let ev=null;const f=()=>{const e=ev;ev=null;const el=e.target.closest&&e.target.closest('.foil,.ob .fr');if(!el)return;const r=el.getBoundingClientRect();el.style.setProperty('--mx',e.clientX-r.left+'px');el.style.setProperty('--my',e.clientY-r.top+'px')};
  addEventListener('pointermove',e=>{if(!ev)requestAnimationFrame(f);ev=e},{passive:true});
}
$$('.gwrap').forEach(g=>{const s=$('.gal',g),b=$$('.gn button',g);const st=()=>s.firstElementChild.getBoundingClientRect().width+24;b[0]&&b[0].addEventListener('click',()=>s.scrollBy({left:-st(),behavior:'smooth'}));b[1]&&b[1].addEventListener('click',()=>s.scrollBy({left:st(),behavior:'smooth'}))});
$$('.sec').forEach(s=>{const im=$$('.vw img',s);$$('li a',s).forEach((a,i)=>{const go=()=>{if(im[i].classList.contains('on'))return;im.forEach(m=>{m.classList.toggle('was',m.classList.contains('on'));m.classList.remove('on')});im[i].classList.add('on')};a.addEventListener('pointerenter',go);a.addEventListener('focus',go)})});
{ // who is writing: suggests a subject and what to include
  const H={founder:['Selling a stake','Tell us what the company makes, last year’s sales and profit, and what you’d like to be doing in five years.'],family:['Selling a stake','Tell us how many shareholders there are, who runs the business and what prompted you to write now.'],company:['Advice for my company','Tell us what you’re deciding, by when, and who else is involved.'],lender:['Lending or co-investing','Tell us the size and kind of transaction you look for, and any fields you avoid.'],work:['Work at Potens','Tell us about one piece of work you’re proud of and one thing you got wrong.'],press:['Press','Tell us your publication, your question and your deadline.']},r=$('.who-r');
  if(r){const pick=k=>{if(!H[k])return;$$('[data-w]',r).forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===k));$('#hint').textContent=H[k][1];$('#f4').value=H[k][0]};r.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b)pick(b.dataset.w)});pick(new URLSearchParams(location.search).get('about'))}
}
{ // footer: folded on phones
  const q=matchMedia('(max-width:760px)'),f=()=>$$('.ft details').forEach(d=>d.open=!q.matches);f();q.addEventListener('change',f);
  const u=$('.up2');u&&u.addEventListener('click',()=>scrollTo({top:0,behavior:calm?'auto':'smooth'}));
}
{ // enquiry: writes the message, never pretends to send it
  const f=$('#enq');if(f)f.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(f);const m=`To: Potens Capital Advisory\nFrom: ${d.get('name')} (${d.get('email')})\nCompany: ${d.get('company')||'not given'}\nAbout: ${d.get('topic')}\n\n${d.get('msg')}`;$('#out').hidden=false;$('#msg').value=m;$('#out').scrollIntoView({behavior:calm?'auto':'smooth',block:'center'})});
  $('#cp')?.addEventListener('click',async()=>{const t=$('#msg');try{await navigator.clipboard.writeText(t.value);$('#cp').textContent='Copied'}catch{t.select()}});
}

// phone menu: opening one part closes the others
{const d=[...document.querySelectorAll('.mm details')];d.forEach(x=>x.addEventListener('toggle',()=>{if(x.open)d.forEach(y=>{if(y!==x)y.open=false})}))}
