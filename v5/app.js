/* V5 site script: header, menu, scroll-driven sections, reveals, questions.
   The hero's own animation is hero.js; the Stanley conversations are stanley.js (both from V3). */
(function(){
  var d=document,root=d.documentElement,motion=root.classList.contains('pm');
  window.__pmReady=true;
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  function cl(v){return v<0?0:v>1?1:v}
  function outExpo(p){return p>=1?1:1-Math.pow(2,-10*p)}
  function $(s,c){return (c||d).querySelector(s)}
  function $$(s,c){return [].slice.call((c||d).querySelectorAll(s))}
  function wide(){return innerWidth>900}

  /* ---- Fit: a line marked data-fit is sized to exactly fill its column ---- */
  function fit(){$$('[data-fit]').forEach(function(el){
    var probe=el.firstElementChild;if(!probe)return;
    el.style.fontSize='100px';var w=probe.getBoundingClientRect().width;
    if(w)el.style.fontSize=(100*el.clientWidth/w*.992).toFixed(2)+'px';
  })}

  /* ---- Words: headlines rise word by word; the statement lights word by word ---- */
  var wi=0;
  function split(node,cls){
    [].slice.call(node.childNodes).forEach(function(n){
      if(n.nodeType===3){
        var f=d.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function(p){
          if(!p)return;
          if(/^\s+$/.test(p)){f.appendChild(d.createTextNode(' '));return}
          var s=d.createElement('span');s.textContent=p;
          if(cls){s.className=cls;f.appendChild(s)}
          else{var w=d.createElement('span');w.className='w';s.style.setProperty('--i',wi++);w.appendChild(s);f.appendChild(w)}
        });
        node.replaceChild(f,n);
      }else if(n.nodeType===1&&n.tagName!=='BR')split(n,cls);
    });
  }
  var mani=$('.mani');mani.setAttribute('aria-label',mani.textContent.replace(/\s+/g,' ').trim());
  split(mani,'mw');var mws=$$('.mw',mani),maniLast=-1;

  var heads=[],blocks=[],phones=[];
  if(motion){
    heads=$$('h2');
    heads.forEach(function(h){h.setAttribute('aria-label',h.textContent.replace(/\s+/g,' ').trim());wi=0;split(h);h.classList.add('sp')});
    blocks=$$('.eyebrow,.lead,.try,.pick,.stat,.big2 article,.rows li,.faq details,.stan-copy>.btn,.cta .acts,.mani-foot,.foot .cols>*,.foot .base')
      .filter(function(e){return !e.closest('.hero')});
    blocks.forEach(function(e){e.classList.add('rv')});
    phones=$$('.iphone');phones.forEach(function(e){e.classList.add('rv','rv-ph')});
  }
  fit();addEventListener('resize',fit);addEventListener('load',fit);
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(fit);

  /* ---- Numbers count to their value when they arrive ---- */
  var counters=!motion?[]:$$('.stat dd,.big2 .num').map(function(el){
    var m=el.textContent.trim().match(/^(\D*)([\d,]+)(.*)$/);if(!m)return null;
    var to=parseInt(m[2].replace(/,/g,''),10),c={el:el,pre:m[1],post:m[3],to:to,from:to===0?18:0,comma:m[2].indexOf(',')>-1};
    paint(c,c.from);return c;
  }).filter(Boolean);
  function paint(c,v){v=Math.round(v);c.el.textContent=c.pre+(c.comma?v.toLocaleString('en-US'):v)+c.post}
  function count(c){var t0=performance.now();
    requestAnimationFrame(function f(now){var p=cl((now-t0)/2000);paint(c,c.from+(c.to-c.from)*outExpo(p));if(p<1)requestAnimationFrame(f)})}

  if(motion){
    var io=new IntersectionObserver(function(es){
      var k=0;
      es.forEach(function(e){
        if(!e.isIntersecting)return;
        var el=e.target;io.unobserve(el);
        if(el.__count){count(el.__count);return}
        if(el.classList.contains('rv')){
          var delay=k++*90;el.style.setProperty('--d',delay+'ms');
          setTimeout(function(){el.classList.remove('rv','rv-ph','in');el.style.removeProperty('--d')},delay+1900);
        }
        el.classList.add('in');
      });
    },{rootMargin:'0px 0px -8% 0px',threshold:.12});
    var pending=heads.concat(blocks,phones);
    pending.forEach(function(e){io.observe(e)});
    /* anything a jump (an anchor link, a restored scroll position) carried past unseen is shown at once */
    setInterval(function(){pending=pending.filter(function(el){
      if(el.classList.contains('in')||!(el.classList.contains('rv')||el.classList.contains('sp')))return false;
      if(el.getBoundingClientRect().bottom<0){io.unobserve(el);el.classList.add('in');return false}
      return true})},400);
    counters.forEach(function(c){c.el.__count=c;io.observe(c.el)});
  }

  /* ---- Smooth scrolling (Lenis) on pointer devices; native everywhere else ---- */
  var lenis=null;
  if(motion&&fine){
    var s=d.createElement('script');s.src='https://unpkg.com/lenis@1.1.14/dist/lenis.min.js';
    s.onload=function(){try{lenis=new window.Lenis({lerp:.09})}catch(e){lenis=null}};
    d.head.appendChild(s);
  }
  d.addEventListener('click',function(e){
    var a=e.target.closest('a[href^="#"]');if(!a||a.getAttribute('href').length<2)return;
    var t=d.getElementById(a.getAttribute('href').slice(1));if(!t)return;
    e.preventDefault();setMenu(false);
    if(lenis)lenis.scrollTo(t,{offset:t.classList.contains('pinned')?0:-72,duration:1.5});
    else t.scrollIntoView({behavior:motion?'smooth':'auto'});
  });

  /* ---- Header and phone menu ---- */
  var nav=$('.nav'),menu=d.getElementById('menu'),mbtn=d.getElementById('menu-btn');
  function setMenu(open){menu.classList.toggle('open',open);mbtn.setAttribute('aria-expanded',open);mbtn.firstChild.textContent=open?'Close':'Menu';
    if(lenis){open?lenis.stop():lenis.start()}root.style.overflow=open?'hidden':''}
  mbtn.addEventListener('click',function(){setMenu(!menu.classList.contains('open'))});
  menu.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);mbtn.focus()}});

  /* ---- Everything that follows the scroll, in one frame loop ---- */
  var hero=d.getElementById('hero'),world=$('.world',hero),copy=$('.copy',hero),bw=d.getElementById('bigword');
  var statement=d.getElementById('statement');
  var store=d.getElementById('store'),feats=$$('.feat li',store),sprog=$('.store-prog',store),scount=$('.store-prog b',store),sphone=$('.iphone',store),step=0;
  var proof=d.getElementById('proof'),rail=$('.rail',proof);
  var stanley=d.getElementById('stanley'),stphone=$('.iphone',stanley);
  var mark=$('.foot-mark'),markSvg=$('svg',mark);
  function through(sec){var r=sec.getBoundingClientRect();return cl(-r.top/Math.max(1,r.height-innerHeight))}
  function passing(el){var r=el.getBoundingClientRect();return cl((innerHeight-r.top)/(r.height+innerHeight))}
  function setStep(n){if(n===step)return;step=n;store.dataset.step=n;feats.forEach(function(l,i){l.classList.toggle('on',i===n-1)});scount.textContent='0'+n}
  setStep(1);
  /* phones and tablets: the store is not pinned, so it steps through the four by itself */
  setInterval(function(){if(wide()||d.hidden)return;var r=store.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)setStep(step%4+1)},2600);

  function loop(now){
    requestAnimationFrame(loop);
    if(lenis)lenis.raf(now);
    var y=scrollY,vh=innerHeight,hh=hero.offsetHeight,w=wide();
    nav.classList.toggle('pill',y>60);

    if(motion&&y<hh*1.1){var p=cl(y/hh);
      world.style.transform='translate3d(0,'+(p*9).toFixed(2)+'%,0) scale('+(1+p*.24).toFixed(4)+')';
      bw.style.transform='translate3d(0,'+(-p*120).toFixed(1)+'px,0)';
      copy.style.transform='translate3d(0,'+(-p*110).toFixed(1)+'px,0)';
      copy.style.opacity=cl(1-p*1.9).toFixed(3);
    }

    var mp=through(statement),lit=Math.round(cl(mp/.82)*mws.length*10)/10;
    if(lit!==maniLast){maniLast=lit;mws.forEach(function(el,i){el.style.opacity=(.14+.86*cl(lit-i)).toFixed(2)})}

    if(w){
      var sp=through(store);setStep(Math.min(4,Math.floor(sp*4)+1));
      sprog.style.setProperty('--p',sp.toFixed(4));
      if(motion){sphone.style.setProperty('--ry',((.5-sp)*-22).toFixed(2)+'deg');
        stphone.style.setProperty('--py',((.5-passing(stanley))*90).toFixed(1)+'px')}
      var pp=through(proof),travel=Math.max(0,rail.scrollWidth-innerWidth);
      rail.style.transform='translate3d('+(-pp*travel).toFixed(1)+'px,0,0)';
    }else{
      rail.style.transform='';sphone.style.removeProperty('--ry');stphone.style.removeProperty('--py');
    }

    if(motion){var mr=mark.getBoundingClientRect();
      if(mr.top<vh)markSvg.style.transform='translate3d(0,'+((1-outExpo(cl((vh-mr.top)/mr.height)*.7)/outExpo(.7))*55).toFixed(2)+'%,0)'}
  }
  requestAnimationFrame(loop);

  /* ---- Buttons lean toward the pointer ---- */
  if(motion&&fine)$$('.btn:not(.sm)').forEach(function(b){
    b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect();
      b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.2).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.3).toFixed(1)+'px)'});
    b.addEventListener('mouseleave',function(){b.style.transform=''});
  });

  /* ---- Questions: animate the row's height both ways ---- */
  $$('.faq details').forEach(function(dt){
    var sum=$('summary',dt),anim=null;
    sum.addEventListener('click',function(e){
      if(!motion||!dt.animate)return;
      e.preventDefault();if(anim)anim.cancel();
      var from=dt.offsetHeight,closing=dt.open&&!dt.classList.contains('closing'),to;
      if(closing){dt.classList.add('closing');to=sum.offsetHeight}
      else{dt.classList.remove('closing');dt.open=true;to=dt.scrollHeight}
      anim=dt.animate({height:[from+'px',to+'px']},{duration:closing?520:720,easing:'cubic-bezier(.16,1,.3,1)'});
      anim.onfinish=function(){anim=null;if(closing){dt.open=false;dt.classList.remove('closing')}};
    });
  });
})();
