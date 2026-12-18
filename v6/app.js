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

  var heads=[],blocks=[],phones=[];
  if(motion){
    heads=$$('h2');
    heads.forEach(function(h){h.setAttribute('aria-label',h.textContent.replace(/\s+/g,' ').trim());wi=0;split(h);h.classList.add('sp')});
    blocks=$$('.eyebrow,.lead,.try,.pick,.stat,.card,.faq details,.stan-copy>.btn,.cta .acts,.mani-foot,.foot .cols>*,.foot .base')
      .filter(function(e){return !e.closest('.hero')});
    blocks.forEach(function(e){e.classList.add('rv')});
  }
  fit();addEventListener('resize',fit);addEventListener('load',fit);
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(fit);

  /* ---- Numbers count to their value when they arrive ---- */
  var counters=!motion?[]:$$('.stat dd,.count').map(function(el){
    var m=el.textContent.trim().match(/^(\D*)([\d,]+)(.*)$/);if(!m)return null;
    var to=parseInt(m[2].replace(/,/g,''),10),c={el:el,pre:m[1],post:m[3],to:to,from:to===0?18:0,comma:m[2].indexOf(',')>-1};
    paint(c,c.from);return c;
  }).filter(Boolean);
  function paint(c,v){v=Math.round(v);c.el.textContent=c.pre+(c.comma?v.toLocaleString('en-US'):v)+c.post}
  function count(c){var t0=performance.now();
    requestAnimationFrame(function f(now){var p=cl((now-t0)/1100);paint(c,c.from+(c.to-c.from)*outExpo(p));if(p<1)requestAnimationFrame(f)})}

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
  var store=d.getElementById('store'),feats=$$('.feat li',store),sprog=$('.store-prog',store),scount=$('.store-prog b',store),step=0;
  var proof=d.getElementById('proof'),rail=$('.rail',proof);
  var jpin=$('.pin',store),jwrap=$('.jwrap',store),rig=$('.rig',store),scopy=$('.jcopy.a',store),stcopy=$('.jcopy.b',store),dark=$('.screen.dark',store),jlast=-1,jstarted=false;
  var mark=$('.foot-mark'),markSvg=$('svg',mark),hscene=d.getElementById('hero-scene'),hfade=$('.hero-fade');
  function through(sec){var r=sec.getBoundingClientRect();return cl(-r.top/Math.max(1,r.height-innerHeight))}
  function passing(el){var r=el.getBoundingClientRect();return cl((innerHeight-r.top)/(r.height+innerHeight))}
  function arrive(el){var r=el.getBoundingClientRect(),p=cl((innerHeight-r.top)/(innerHeight*.78));return 1-Math.pow(1-p,3)}
  /* The phone as an object: a light ground layer for the crossing, and a stack of thin slices
     behind the frame so the body has real thickness when it turns. */
  var jbg=d.createElement('div');jbg.className='jbg';jpin.insertBefore(jbg,jpin.firstChild);
  (function(){var ph=$('.iphone.real',rig),first=ph.firstChild;
    for(var i=1;i<=13;i++){var e=d.createElement('i');e.className='edge'+(i===13?' back':'');e.style.transform='translateZ('+(-i*2.1).toFixed(1)+'px)';ph.insertBefore(e,first)}})();
  /* Scene timing as shares of the pinned scroll: four store steps, the crossing, three Stanley steps.
     Every step, store or Stanley, is the same length of scroll. */
  var J1=.472,J2=.646;
  $$('.pick',store).forEach(function(b,i){b.addEventListener('click',function(){
    var y=store.offsetTop+(store.offsetHeight-innerHeight)*(J2+(1-J2)*(i+.5)/3);
    if(lenis)lenis.scrollTo(y,{duration:1.2});else scrollTo({top:y,behavior:motion?'smooth':'auto'})})});
  /* The four store rows are steps you can click too, forwards or back, the same as Stanley's three */
  feats.forEach(function(l,i){
    l.tabIndex=0;l.setAttribute('role','button');
    function go(){var y=store.offsetTop+(store.offsetHeight-innerHeight)*(J1*(i+.5)/4);
      if(lenis)lenis.scrollTo(y,{duration:1.2});else scrollTo({top:y,behavior:motion?'smooth':'auto'})}
    l.addEventListener('click',go);
    l.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});
  function setStep(n){if(n===step)return;step=n;store.dataset.step=n;feats.forEach(function(l,i){l.classList.toggle('on',i===n-1)});scount.textContent='0'+n}
  setStep(1);

  function loop(now){
    requestAnimationFrame(loop);
    if(lenis)lenis.raf(now);
    var y=scrollY,vh=innerHeight,hh=hero.offsetHeight,w=wide();
    nav.classList.toggle('pill',y>60);

    /* hero: pinned while you dive toward the planet; it ends in black, where the loop begins */
    var hs=hscene.offsetHeight-vh;
    if(motion&&y<hs+vh){var p=cl(y/Math.max(1,hs)),pe=p*p;
      world.style.transform='translate3d(0,'+(-pe*16).toFixed(2)+'%,0) scale('+(1+pe*2.2).toFixed(4)+')';
      bw.style.transform='translate3d(0,'+(-p*300).toFixed(1)+'px,0)';bw.style.opacity=cl(1-p*2.4).toFixed(3);
      copy.style.transform='translate3d(0,'+(-p*160).toFixed(1)+'px,0)';
      copy.style.opacity=cl(1-p*3).toFixed(3);
      hfade.style.opacity=cl((p-.34)/.36).toFixed(3);
    }


    if(w){
    }else{
    }

    /* One phone, two products. jp is how far through the pinned scene you are:
       0 to .52 the four Stan Store steps, .52 to .72 the crossing, after that Stanley. */
    var jp=through(store),sp=cl(jp/J1),t=cl((jp-J1)/(J2-J1)),te=t*t*(3-2*t),swing=Math.sin(Math.PI*t);
    setStep(Math.min(4,Math.floor(sp*4)+1));
    if(t>=1&&window.__stanleyPlay)window.__stanleyPlay(Math.min(2,Math.floor(cl((jp-J2)/(1-J2))*3)));
    var t1=motion?1-arrive(jpin):0,dx=w?(.27-.54*te)*jwrap.clientWidth:0;
    var ry=motion?(1-te)*(.5-sp)*-24+swing*-44+te*8:0;
    rig.style.setProperty('--gl',ry.toFixed(2));
    rig.style.transform='translate(-50%,-50%) translate3d('+dx.toFixed(1)+'px,'+(t1*14).toFixed(2)+'vh,0) rotateX('+(t1*44).toFixed(2)+'deg) rotateZ('+(t1*-13).toFixed(2)+'deg) rotateY('+ry.toFixed(2)+'deg) scale('+(1+t1*.2-swing*.07).toFixed(4)+')';
    if(t!==jlast||sp<1){jlast=t;
      /* the light ground opens as a circle from wherever the phone is */
      jbg.style.clipPath='circle('+(cl((t-.16)/.62)*150).toFixed(2)+'vmax at calc(50% + '+dx.toFixed(0)+'px) '+(w?'50%':'81%')+')';
      var oa=cl(1-t*2.6);scopy.style.opacity=sprog.style.opacity=oa.toFixed(3);scopy.style.transform='translate3d('+(-t*80).toFixed(1)+'px,0,0)';
      stcopy.style.opacity=cl((t-.6)/.4).toFixed(3);stcopy.style.transform='translate3d('+((1-te)*80).toFixed(1)+'px,0,0)';
      dark.style.opacity=cl((t-.46)/.08).toFixed(3);
      sprog.style.setProperty('--p',sp.toFixed(4));
      store.classList.toggle('is-b',t>.5);store.classList.toggle('is-x',t>.1);
      /* Stanley works the same way as the store: each of its three rows is a stretch of scroll */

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
  /* ---- Cards: a soft light follows the pointer; the product stack deals its front card to the back ---- */
  if(fine)$$('.card').forEach(function(c){c.addEventListener('mousemove',function(e){var r=c.getBoundingClientRect();
    c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')})});
  var pcs=$$('.swap .pc');
  if(motion&&pcs.length)setInterval(function(){if(d.hidden)return;var r=pcs[0].parentNode.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
    pcs.forEach(function(c){c.dataset.pos=(+c.dataset.pos+2)%3})},2600);
  /* ---- Phone clock: both screens show the current time in New York (US Eastern), as iOS writes it ---- */
  (function(){var els=$$('.im-statusbar__time');if(!els.length)return;
    var f;try{f=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit',hour12:true})}catch(e){return}
    function tick(){var t=f.format(new Date()).split(' ')[0];els.forEach(function(e){e.textContent=t})}
    tick();setInterval(tick,15000)})();
})();

/* Footer wordmark hot-core spotlight */
(function(){
  var foot=document.querySelector('.foot'),g=document.getElementById('fh');
  if(!foot||!g||!matchMedia('(hover:hover)').matches)return;
  var svg=g.ownerSVGElement,hot=svg.querySelector('.fm-hot'),x=0,y=0,tx=0,ty=0,on=0,raf=0;
  g.setAttribute('r',210); /* the spot is always one size; it only fades in and out */
  function tick(){
    x+=(tx-x)*.16;y+=(ty-y)*.16;
    g.setAttribute('cx',x.toFixed(1));g.setAttribute('cy',y.toFixed(1));
    raf=on?requestAnimationFrame(tick):0;
  }
  foot.addEventListener('pointermove',function(e){
    var b=svg.getBoundingClientRect();
    /* keep the spot centred on the letters so it stays one size anywhere in the footer */
    tx=Math.min(716,Math.max(295,254.54+(e.clientX-b.left)/b.width*501.77));ty=Math.min(120,Math.max(70,(e.clientY-b.top)/b.height*220));
    if(!on){on=1;x=tx;y=ty;hot.style.opacity=1}
    if(!raf)raf=requestAnimationFrame(tick);
  });
  foot.addEventListener('pointerleave',function(){on=0;hot.style.opacity=0});
})();
