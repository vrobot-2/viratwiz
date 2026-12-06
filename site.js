(()=>{
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
let sy=0,mx=.5,my=.5;
// progress bar
const pr=document.createElement('div');pr.className='prog';document.body.prepend(pr);
addEventListener('scroll',()=>{sy=scrollY;pr.style.width=sy/Math.max(1,document.body.scrollHeight-innerHeight)*100+'%'});
addEventListener('mousemove',e=>{mx=e.clientX/innerWidth;my=e.clientY/innerHeight});
// dot grid
const cv=$('#fx');
if(cv){const c=cv.getContext('2d'),dpr=Math.min(devicePixelRatio,2),gs=36;let W,H;
 const rs=()=>{W=cv.width=innerWidth*dpr;H=cv.height=innerHeight*dpr};rs();addEventListener('resize',rs);let t=0;
 (function f(){t+=.02;c.clearRect(0,0,W,H);const s=gs*dpr,ox=mx*innerWidth*dpr,oy=my*innerHeight*dpr;
  for(let y=s/2;y<H;y+=s)for(let x=s/2;x<W;x+=s){const k=Math.max(0,1-Math.hypot(x-ox,y-oy)/(260*dpr)),w=Math.sin(x*.004+y*.004+t)*.5+.5;
   c.fillStyle=`rgba(255,77,0,${.07+w*.06+k*.85})`;c.beginPath();c.arc(x,y,(1.1+k*4.2)*dpr,0,7);c.fill()}
  requestAnimationFrame(f)})()}
// counters
function count(el){const n=parseFloat(el.dataset.count),dec=(el.dataset.count.split('.')[1]||'').length,suf=el.dataset.suffix||'';let t0;
 const st=t=>{t0=t0||t;const p=Math.min((t-t0)/1600,1),v=n*(1-Math.pow(1-p,4));el.firstChild.textContent=(dec?v.toFixed(dec):Math.round(v))+suf;if(p<1)requestAnimationFrame(st)};requestAnimationFrame(st)}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;el.classList.add('in');io.unobserve(el);
 $$('[data-count]',el).forEach(count);if(el.dataset.count)count(el);
 $$('.ticks',el).forEach(tk=>{const on=Math.round(25*parseFloat(tk.dataset.fill));$$('i',tk).forEach((i,k)=>{if(k<on)setTimeout(()=>i.style.background='var(--o)',k*45)})})}),{threshold:.2});
$$('.fade,.stat,.gauge,.rpmbars').forEach(el=>io.observe(el));
// ticks
$$('.ticks').forEach(t=>{t.innerHTML='<i></i>'.repeat(25)});
// modal for showcase
const modal=$('#modal');
if(modal){$$('.pane [data-open]').forEach(b=>b.addEventListener('click',()=>{const u=b.dataset.open;$('#mframe').src=u;$('#mtitle').textContent=u;$('#mlink').href=u;modal.classList.add('on')}));
 const close=()=>{modal.classList.remove('on');$('#mframe').src='about:blank'};$('#mclose').addEventListener('click',close);addEventListener('keydown',e=>e.key==='Escape'&&close());
 // scale iframes to pane width
 const fit=()=>$$('.view').forEach(v=>{const f=$('iframe',v);if(f)f.style.transform=`scale(${v.clientWidth/1280})`});fit();addEventListener('resize',fit);
 // lazy load
 const lio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const f=$('iframe',e.target);if(f&&!f.src)f.src=f.dataset.src;lio.unobserve(e.target)}}),{rootMargin:'200px'});$$('.view').forEach(v=>lio.observe(v))}
// turntable viewer
const st=$('#stage');
if(st){const img=$('img',st),tag=$('.tag',st);let set='hero',n=36,idx=0,drag=false,lx=0,auto=true;
 const src=()=>`img/phoenix/${set}-${String(((idx%n)+n)%n).padStart(2,'0')}.webp`;
 const show=()=>{img.src=src()};
 $$('.tabs button').forEach(b=>b.addEventListener('click',()=>{$$('.tabs button').forEach(x=>x.classList.remove('on'));b.classList.add('on');set=b.dataset.set;n=+b.dataset.n;idx=0;tag.textContent='PHOENIX // '+b.textContent;show()}));
 st.addEventListener('pointerdown',e=>{drag=true;auto=false;lx=e.clientX;st.setPointerCapture(e.pointerId)});
 st.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-lx;if(Math.abs(d)>(380/n)){idx-=Math.sign(d)*Math.round(Math.abs(d)/(380/n));lx=e.clientX;show()}});
 st.addEventListener('pointerup',()=>drag=false);
 let last=0;(function f(t){if(auto&&t-last>(set==='hero'?90:160)){last=t;idx++;show()}requestAnimationFrame(f)})(0);
 // preload hero
 for(let i=0;i<36;i++){const p=new Image();p.src=`img/phoenix/hero-${String(i).padStart(2,'0')}.webp`}}
// lightbox
const lb=$('#lb');if(lb){$$('.shot img').forEach(i=>i.addEventListener('click',()=>{$('img',lb).src=i.src;lb.classList.add('on')}));lb.addEventListener('click',()=>lb.classList.remove('on'))}
})();
(()=>{
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;if(rm)return;
const $$=(q,r=document)=>[...r.querySelectorAll(q)];
// stagger siblings
const groups=new Map();$$('.fade').forEach(el=>{const p=el.parentElement;groups.set(p,(groups.get(p)||[]).concat(el))});
groups.forEach(list=>{if(list.length>1)list.forEach((el,i)=>el.style.transitionDelay=Math.min(i,8)*70+'ms')});
$$('.stats>*,.gauges>*,.proj a,.mgrid>*,.panes>*,.vgrid>*').forEach((el,i)=>{if(!el.classList.contains('fade')){el.classList.add('fade');el.style.transitionDelay=(i%6)*80+'ms';new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}}),{threshold:.15}).observe(el)}});
// cursor glow
const gl=document.createElement('div');gl.className='glow';document.body.appendChild(gl);let gx=innerWidth/2,gy=innerHeight/2,tx=gx,ty=gy;
addEventListener('mousemove',e=>{tx=e.clientX;ty=e.clientY});(function f(){gx+=(tx-gx)*.1;gy+=(ty-gy)*.1;gl.style.transform=`translate(${gx}px,${gy}px)`;requestAnimationFrame(f)})();
// card tilt
$$('.mcard,.pane,.stat,.vcard,.gauge').forEach(c=>{c.classList.add('tilt');
 c.addEventListener('mousemove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(900px) rotateX(${-y*4}deg) rotateY(${x*5}deg) translateY(-3px)`});
 c.addEventListener('mouseleave',()=>c.style.transform='')});
// magnetic buttons
$$('.btn').forEach(b=>{b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.2}px,${(e.clientY-r.top-r.height/2)*.35}px)`});b.addEventListener('mouseleave',()=>b.style.transform='')});
// hero parallax + nav hide on scroll down
const h1=document.querySelector('.hero h1,.ph h1'),nav=document.querySelector('nav');let ly=0;
addEventListener('scroll',()=>{const y=scrollY;if(h1&&y<900){h1.style.transform=`translateY(${y*.18}px)`;h1.style.opacity=Math.max(0,1-y/700)}
 if(nav){nav.classList.toggle('hide',y>ly&&y>300);}ly=y},{passive:true});
// page wipe transition
const wipe=document.createElement('div');wipe.className='wipe';document.body.appendChild(wipe);
$$('a[href]').forEach(a=>{const h=a.getAttribute('href');if(!h||h[0]==='#'||/^(https?:|mailto:)/.test(h)||a.target==='_blank')return;
 a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();wipe.classList.add('on');setTimeout(()=>location.href=h,520)})});
addEventListener('pageshow',e=>{if(e.persisted)wipe.classList.remove('on')});
})();
