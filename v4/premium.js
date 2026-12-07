/* V4 premium pass: the motion layer. Runs after V3's own scripts and never edits them.
   Off entirely when the visitor asks for reduced motion (html.pm is not set then). */
(function(){
  var d=document,root=d.documentElement;
  if(!root.classList.contains('pm'))return;
  window.__pmReady=true;
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  function cl(v){return v<0?0:v>1?1:v}
  function outExpo(p){return p>=1?1:1-Math.pow(2,-10*p)}
  function $(s,c){return (c||d).querySelector(s)}
  function $$(s,c){return [].slice.call((c||d).querySelectorAll(s))}

  /* ---- Headlines: wrap every word so it can rise from behind a mask ---- */
  var wi=0;
  function split(node){
    [].slice.call(node.childNodes).forEach(function(n){
      if(n.nodeType===3){
        var f=d.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function(p){
          if(!p)return;
          if(/^\s+$/.test(p)){f.appendChild(d.createTextNode(' '));return}
          var w=d.createElement('span'),s=d.createElement('span');
          w.className='w';s.textContent=p;s.style.setProperty('--i',wi++);w.appendChild(s);f.appendChild(w);
        });
        node.replaceChild(f,n);
      }else if(n.nodeType===1&&n.tagName!=='BR')split(n);
    });
  }
  var heads=$$('h2');
  heads.forEach(function(h){h.setAttribute('aria-label',h.textContent.replace(/\s+/g,' ').trim());wi=0;split(h);h.classList.add('sp')});

  /* ---- Reveals ---- */
  var blocks=$$('.eyebrow,.lead,.try,.pick,.stat,.tile,.faq details,.store .intro .btn,.stanley .copy2>.btn,.cta .btn,.cta small,.marquee,.foot .cols>*,.foot .base')
    .filter(function(e){return !e.closest('#duo')&&!e.closest('.hero')});
  blocks.forEach(function(e){e.classList.add('rv')});
  var phones=$$('.pin .iphone,.stanley .iphone');
  phones.forEach(function(e){e.classList.add('rv','rv-ph')});

  /* ---- Numbers count to their value when they arrive ---- */
  var counters=$$('.stat dd,.t-try .viz,.t-fee .viz').map(function(el){
    var m=el.textContent.trim().match(/^(\D*)([\d,]+)(.*)$/);if(!m)return null;
    var to=parseInt(m[2].replace(/,/g,''),10),from=to===0?18:0;
    var c={el:el,pre:m[1],post:m[3],to:to,from:from,comma:m[2].indexOf(',')>-1};
    paint(c,from);return c;
  }).filter(Boolean);
  function paint(c,v){v=Math.round(v);c.el.textContent=c.pre+(c.comma?v.toLocaleString('en-US'):v)+c.post}
  function count(c){var t0=performance.now(),dur=2000;
    requestAnimationFrame(function f(now){var p=cl((now-t0)/dur);paint(c,c.from+(c.to-c.from)*outExpo(p));if(p<1)requestAnimationFrame(f)})}

  var io=new IntersectionObserver(function(es){
    var k=0;
    es.forEach(function(e){
      if(!e.isIntersecting)return;
      var el=e.target;io.unobserve(el);
      if(el.__count){count(el.__count);return}
      if(el.classList.contains('rv')){
        var delay=k++*90;el.style.setProperty('--d',delay+'ms');
        /* once it has landed, hand the element back to its own transitions */
        setTimeout(function(){el.classList.remove('rv','rv-ph','in');el.style.removeProperty('--d')},delay+1900);
      }
      el.classList.add('in');
    });
  },{rootMargin:'0px 0px -10% 0px',threshold:.12});
  heads.concat(blocks,phones).forEach(function(e){io.observe(e)});
  counters.forEach(function(c){c.el.__count=c;io.observe(c.el)});
  dispatchEvent(new Event('resize'));   /* V3 re-fits "Be the proof" and the loop to the wrapped words */

  /* ---- Smooth scrolling (Lenis), pointer devices only. Without it the page scrolls natively. ---- */
  var lenis=null;
  if(fine){
    var s=d.createElement('script');s.src='https://unpkg.com/lenis@1.1.14/dist/lenis.min.js';
    s.onload=function(){try{lenis=new window.Lenis({lerp:.09})}catch(e){lenis=null}};
    d.head.appendChild(s);
  }
  d.addEventListener('click',function(e){
    var a=e.target.closest('a[href^="#"]');if(!a||a.getAttribute('href').length<2)return;
    var t=d.getElementById(a.getAttribute('href').slice(1));if(!t)return;
    e.preventDefault();
    if(lenis)lenis.scrollTo(t,{offset:-72,duration:1.5});
    else t.scrollIntoView({behavior:'smooth'});
  });

  /* ---- Header ---- */
  var nav=$('.site-nav'),mnav=d.getElementById('mnav'),prog=d.createElement('i');
  prog.className='pm-prog';prog.setAttribute('aria-hidden','true');nav.appendChild(prog);

  /* ---- Scroll-driven pieces, all in one frame loop ---- */
  var hero=d.getElementById('hero'),world=$('.world',hero),copy=$('.copy',hero),bw=d.getElementById('bigword');
  var mq=d.getElementById('marquee'),track=$('.track',mq),mqX=0,mqHover=1,mqOver=false,setW=0;
  var store=d.getElementById('products'),storePhone=$('.pin .iphone',store);
  var stanley=d.getElementById('stanley'),stanPhone=$('.iphone',stanley);
  var cta=$('.cta'),ctaH=$('h2',cta);
  mq.addEventListener('mouseenter',function(){mqOver=true});mq.addEventListener('mouseleave',function(){mqOver=false});
  function measure(){setW=track.scrollWidth/4}
  addEventListener('resize',measure);addEventListener('load',measure);measure();
  var lastY=scrollY,vel=0,lastT=performance.now();
  function prog01(el){var r=el.getBoundingClientRect();return cl((innerHeight-r.top)/(r.height+innerHeight))}
  function loop(now){
    requestAnimationFrame(loop);
    if(lenis)lenis.raf(now);
    var y=scrollY,dy=y-lastY,dt=Math.min(64,now-lastT);lastY=y;lastT=now;
    vel+=(dy-vel)*.12;
    var hh=hero.offsetHeight,vh=innerHeight,wide=innerWidth>900;

    /* hero: the planet pushes in and drifts, the wordmark lifts, the line leaves first */
    if(y<hh*1.1){var p=cl(y/hh);
      world.style.transform='translate3d(0,'+(p*9).toFixed(2)+'%,0) scale('+(1+p*.24).toFixed(4)+')';
      bw.style.transform='translate3d(0,'+(-p*120).toFixed(1)+'px,0)';
      copy.style.transform='translate3d(0,'+(-p*110).toFixed(1)+'px,0)';
      copy.style.opacity=cl(1-p*1.9).toFixed(3);
    }

    /* header */
    if(y>hh&&dy>1&&mnav.hidden)nav.classList.add('away');
    else if(dy<-1||y<=hh)nav.classList.remove('away');
    prog.style.transform='scaleX('+cl(y/Math.max(1,root.scrollHeight-vh)).toFixed(4)+')';

    /* entrepreneurs row: steady drift, plus the scroll; it leans into fast movement */
    var mr=mq.getBoundingClientRect();
    if(setW&&mr.bottom>0&&mr.top<vh){
      mqHover+=((mqOver?0:1)-mqHover)*.06;
      mqX-=setW/64000*dt*mqHover+dy*.45;
      mqX=((mqX%setW)-setW)%setW;
      var skew=Math.max(-5,Math.min(5,vel*-.12));
      track.style.transform='translate3d('+mqX.toFixed(2)+'px,0,0) skewX('+skew.toFixed(2)+'deg)';
    }

    /* phones */
    if(wide){
      storePhone.style.setProperty('--ry',((.5-prog01(store))*26).toFixed(2)+'deg');
      stanPhone.style.setProperty('--py',((.5-prog01(stanley))*110).toFixed(1)+'px');
    }

    /* closing line */
    var cr=cta.getBoundingClientRect();
    if(cr.top<vh&&cr.bottom>0)ctaH.style.scale=(.78+.22*outExpo(cl((vh-cr.top)/(vh*.85))*.6)/outExpo(.6)).toFixed(4);
  }
  requestAnimationFrame(loop);

  /* ---- Pointer: buttons lean toward it, the grid lights under it ---- */
  if(fine){
    $$('.btn.lg,.btn.md').forEach(function(b){
      b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect();
        b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.22).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.32).toFixed(1)+'px)'});
      b.addEventListener('mouseleave',function(){b.style.transform=''});
    });
    $$('.tile').forEach(function(t){t.addEventListener('mousemove',function(e){var r=t.getBoundingClientRect();
      t.style.setProperty('--mx',(e.clientX-r.left)+'px');t.style.setProperty('--my',(e.clientY-r.top)+'px')})});
  }

  /* ---- Questions: animate the row's height both ways ---- */
  $$('.faq details').forEach(function(dt){
    var sum=$('summary',dt),anim=null;
    sum.addEventListener('click',function(e){
      e.preventDefault();if(!dt.animate)return void(dt.open=!dt.open);
      if(anim)anim.cancel();
      var from=dt.offsetHeight,closing=dt.open&&!dt.classList.contains('closing'),to;
      if(closing){dt.classList.add('closing');to=sum.offsetHeight}
      else{dt.classList.remove('closing');dt.open=true;to=dt.scrollHeight}
      anim=dt.animate({height:[from+'px',to+'px']},{duration:closing?520:720,easing:'cubic-bezier(.16,1,.3,1)'});
      anim.onfinish=function(){anim=null;if(closing){dt.open=false;dt.classList.remove('closing')}};
    });
  });
})();
