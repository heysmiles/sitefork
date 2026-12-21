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
    /* 1B+ counts up through millions (0M+ … 999M+) and lands on its own text, since a 0-to-1 count reads as a glitch */
    if(el.hasAttribute('data-millions')){var b={el:el,pre:'',post:'M+',to:1000,from:0,comma:false,end:el.textContent.trim()};paint(b,0);return b}
    var m=el.textContent.trim().match(/^(\D*)([\d,]+)(.*)$/);if(!m)return null;
    var to=parseInt(m[2].replace(/,/g,''),10),c={el:el,pre:m[1],post:m[3],to:to,from:to===0?18:0,comma:m[2].indexOf(',')>-1};
    paint(c,c.from);return c;
  }).filter(Boolean);
  function paint(c,v){v=Math.round(v);if(c.end&&v>=c.to){c.el.textContent=c.end;return}c.el.textContent=c.pre+(c.comma?v.toLocaleString('en-US'):v)+c.post}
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
    s.onload=function(){try{lenis=window.__lenis=new window.Lenis({lerp:.09})}catch(e){lenis=null}};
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
  /* the transition line before the phone scene, and the scene's two tabs; a click on a tab scrolls to that product */
  var jbig=d.getElementById('jbig'),jbigOn=false,jlf=0,jws=$$('.jhead .ph'),jtabs=$('.jtabs',store),jtb=$$('.jtab',store),jtabB=false;
  jtb.forEach(function(b){b.addEventListener('click',function(){
    var r=store.getBoundingClientRect(),top=r.top+window.pageYOffset,y=top+(b.getAttribute('data-to')==='stanley'?.86:.01)*Math.max(1,r.height-innerHeight);
    if(window.__lenis&&window.__lenis.scrollTo)window.__lenis.scrollTo(y,{duration:1.5});else window.scrollTo({top:y,behavior:motion?'smooth':'auto'})})});
  /* the transition line is two centred lines: the short top line large, the longer second line much smaller
     and narrower under it. Sized from the screen, whatever font has loaded. */
  var jh=$('.jhead',jbig),JL=[.98,.74,.52];
  function fitBig(){if(!jh)return;var cs=getComputedStyle(jbig),room=innerWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),ls=$$('.ln',jh);
    ls.forEach(function(l){l.style.fontSize='100px'});var w1=Math.max(1,ls[0].getBoundingClientRect().width),w2=Math.max(1,ls[1].getBoundingClientRect().width);
    var f1=Math.min(100*room*(innerWidth>900?.8:.92)/w1,innerHeight*.2,220),wb=w1*f1/100*(innerWidth>900?.6:.66);   /* the second line is narrower than the first and centred under it */ls[0].style.fontSize=f1.toFixed(1)+'px';var ps=$$('.ph',ls[1]);
    /* on phones the second line breaks in two, and both halves share one size */
    if(innerWidth<=900){var pw=1;ps.forEach(function(p){p.style.fontSize='';pw=Math.max(pw,p.getBoundingClientRect().width)});ls[1].style.fontSize=(100*wb/pw).toFixed(1)+'px'}
    else{ps.forEach(function(p){p.style.fontSize=''});ls[1].style.fontSize=(100*wb/w2).toFixed(1)+'px'}}
  fitBig();addEventListener('resize',fitBig);if(d.fonts&&d.fonts.ready)d.fonts.ready.then(fitBig);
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
  /* Dec 20 (Charlie): scroll now drives only the crossing. The store's four rows and Stanley's three
     conversations play on their own clock (STORE_MS per row, TALK_MS per conversation) while their side
     is on screen; a tap jumps to a row and restarts its clock. J1..J2 is the crossing; before it the
     store holds, after it Stanley holds. */
  var J1=.3,J2=.7,STORE_MS=3400,TALK_MS=9500,sClock=0,tClock=0,talk=-1,lastNow=0,spSmooth=0;
  function playTalk(i){talk=i;tClock=0;if(window.__stanleyPlay)window.__stanleyPlay(i)}
  $$('.pick',store).forEach(function(b,i){b.addEventListener('click',function(){playTalk(i)})});
  feats.forEach(function(l,i){
    l.tabIndex=0;l.setAttribute('role','button');
    function go(){setStep(i+1);sClock=0}
    l.addEventListener('click',go);
    l.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});
  function setStep(n){if(n===step)return;step=n;store.dataset.step=n;feats.forEach(function(l,i){l.classList.toggle('on',i===n-1)});scount.textContent='0'+n}
  setStep(1);

  function loop(now){
    requestAnimationFrame(loop);
    if(lenis)lenis.raf(now);
    var y=scrollY,vh=innerHeight,hh=hero.offsetHeight,w=wide();
    nav.classList.toggle('pill',y>60);

    /* V7: the hero's scroll scene (pull back to the marble, orbits) lives in orbit.js */


    if(w){
    }else{
    }

    /* One phone, two products. jp is how far through the pinned scene you are:
       0 to .52 the four Stan Store steps, .52 to .72 the crossing, after that Stanley. */
    var jr=store.getBoundingClientRect(),jp=through(store),t=cl((jp-J1)/(J2-J1)),te=t*t*(3-2*t),swing=Math.sin(Math.PI*t);
    var dt=lastNow?Math.min(100,now-lastNow):0;lastNow=now;
    var sr=store.getBoundingClientRect(),onScreen=sr.top<vh*.5&&sr.bottom>vh*.5&&!d.hidden;
    /* V7: while the world is on its way in, the phone waits on its first screen, where the profile picture is */
    if(jr.top>1){sClock=0;if(step!==1)setStep(1)}
    else if(onScreen&&t<.1&&motion){sClock+=dt;if(sClock>=STORE_MS){sClock=0;setStep(step%4+1)}}
    if(onScreen&&t>=.9){if(talk<0)playTalk(0);else if(motion){tClock+=dt;if(tClock>=TALK_MS)playTalk((talk+1)%3)}}
    var sp=(step-1+cl(sClock/STORE_MS))/4;spSmooth+=((step-.5)/4-spSmooth)*Math.min(1,dt/400);
    var t1=motion?1-arrive(jpin):0,dx=w?(.27-.54*te)*jwrap.clientWidth:0;
    var ry=motion?(1-te)*(.5-spSmooth)*-24+swing*-44+te*8:0;
    rig.style.setProperty('--gl',ry.toFixed(2));
    rig.style.transform='translate(-50%,-50%) translate3d('+dx.toFixed(1)+'px,'+(t1*14).toFixed(2)+'vh,0) rotateX('+(t1*44).toFixed(2)+'deg) rotateZ('+(t1*-13).toFixed(2)+'deg) rotateY('+ry.toFixed(2)+'deg) scale('+(1+t1*.2-swing*.07).toFixed(4)+')';
    /* The transition line. jd is how many screens the phone scene still is below the top of the window; the world's
       trip to the profile picture runs from 1 down to 0. Each of the three phrases fades into focus in its own stretch of that trip
       (JL holds where each starts), and the whole line fades over the last part, before the scene's own headline appears. */
    if(jbig){var jd=jr.top/vh,po=cl((jd-.08)/.2);po=po*po*(3-2*po);
      if(jd>=JL[0]||po<=0){if(jbigOn){jbigOn=false;jbig.style.visibility='hidden'}}
      else{if(!jbigOn){jbigOn=true;jbig.style.visibility='visible'}
        jbig.style.opacity=po.toFixed(3);jbig.style.filter=motion&&po<.995?'blur('+((1-po)*10).toFixed(1)+'px)':'none';
        jws.forEach(function(w,i){var k=cl((JL[i]-jd)/.24);k=k*k*(3-2*k);w.style.opacity=k.toFixed(3);
          /* the top line comes into focus from soft; the line under it simply fades in, clean */
          if(motion&&i===0){w.style.filter=k<.995?'blur('+((1-k)*14).toFixed(1)+'px)':'none';w.style.transform='scale('+(1.05-.05*k).toFixed(4)+')'}})}}
    if(sr.bottom>0&&sr.top<vh){jlast=t;
      if(jtabs){jtabs.style.opacity=jlf.toFixed(3);jtabs.style.transform='translate3d(0,'+((jlf-1)*10).toFixed(1)+'px,0)';jtabs.style.pointerEvents=jlf>.9?'auto':'none'}
      if(jtb.length){var onB=t>.5;if(onB!==jtabB){jtabB=onB;jtb[0].setAttribute('aria-pressed',!onB);jtb[1].setAttribute('aria-pressed',onB)}}
      /* the light ground opens as a circle from wherever the phone is */
      jbg.style.clipPath='circle('+(cl((t-.16)/.62)*150).toFixed(2)+'vmax at calc(50% + '+dx.toFixed(0)+'px) '+(w?'50%':'81%')+')';
      /* the scene's own words wait, unseen, until the world has landed and the scene has locked; then they fade in */
      jlf+=((jr.top<=2?1:0)-jlf)*(motion?Math.min(1,dt/(jr.top<=2?260:110)):1);
      var oa=cl(1-t*2.6)*jlf;scopy.style.opacity=sprog.style.opacity=oa.toFixed(3);scopy.style.transform='translate3d('+(-t*80).toFixed(1)+'px,'+((1-jlf)*16).toFixed(1)+'px,0)';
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
  var svg=g.ownerSVGElement,x=0,y=0,tx=0,ty=0,r=0,on=0,raf=0;
  function tick(){
    x+=(tx-x)*.16;y+=(ty-y)*.16;r+=((on?210:0)-r)*.12;
    g.setAttribute('cx',x.toFixed(1));g.setAttribute('cy',y.toFixed(1));g.setAttribute('r',Math.max(r,1).toFixed(1));
    raf=(on||r>1.5)?requestAnimationFrame(tick):0;
  }
  foot.addEventListener('pointermove',function(e){
    var b=svg.getBoundingClientRect();
    tx=254.54+(e.clientX-b.left)/b.width*501.77;ty=(e.clientY-b.top)/b.height*220;
    if(!on){on=1;x=tx;y=ty}
    if(!raf)raf=requestAnimationFrame(tick);
  });
  foot.addEventListener('pointerleave',function(){on=0});
})();

/* Dec 20 (Charlie): the header's Products menu. Click toggles it (hover opens it too, in CSS); a click
   outside, Escape, or choosing a product closes it. Choosing one also holds it shut until the pointer
   leaves, so it doesn't hang open over the page while the scroll runs. */
(function(){
  var p=document.getElementById('prod');if(!p)return;
  var btn=p.querySelector('.prod-btn');
  function set(on){p.classList.toggle('open',on);btn.setAttribute('aria-expanded',on)}
  btn.addEventListener('click',function(e){e.stopPropagation();set(!p.classList.contains('open'))});
  p.querySelectorAll('.prod-item').forEach(function(a){a.addEventListener('click',function(){set(false);p.classList.add('shut');btn.blur()})});
  p.addEventListener('mouseleave',function(){p.classList.remove('shut')});
  document.addEventListener('click',function(e){if(!p.contains(e.target))set(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&p.classList.contains('open')){set(false);btn.focus()}});

  /* A/B switch after the ecosystem headline: swaps the line between its two versions, for comparing */
  (function(){var b=document.getElementById('eco-ab'),h2=document.getElementById('eco-h');if(!b||!h2)return;var tx=h2.querySelector('.eh-t'),marks=b.querySelectorAll('i');
    var other='Everything you need to build online, <em>all in one place</em>',isB=false;
    b.addEventListener('click',function(){var cur=tx.innerHTML;tx.innerHTML=other;other=cur;isB=!isB;
      marks[0].classList.toggle('on',!isB);marks[1].classList.toggle('on',isB);h2.setAttribute('aria-label',tx.textContent.replace(/\s+/g,' ').trim())})})();

  /* A / B / C versions of the photo-ring scene, for comparing */
  (function(){var box=document.getElementById('eco-abc'),eco=document.getElementById('eco');if(!box||!eco)return;var bs=box.querySelectorAll('button');
    function set(v){eco.setAttribute('data-v',v);[].forEach.call(bs,function(b){b.setAttribute('aria-pressed',b.getAttribute('data-v')===v)})}
    [].forEach.call(bs,function(b){b.addEventListener('click',function(){set(b.getAttribute('data-v'))})});set('a')})();

  /* A / B for the hero's world: A the city film, B the live globe wearing a lit city (orbit.js reads data-globe) */
  (function(){var box=document.getElementById('hero-ab'),hero=document.getElementById('hero');if(!box||!hero)return;var bs=box.querySelectorAll('button');
    function set(v){hero.setAttribute('data-globe',v);[].forEach.call(bs,function(b){b.setAttribute('aria-pressed',b.getAttribute('data-v')===v)})}
    [].forEach.call(bs,function(b){b.addEventListener('click',function(){set(b.getAttribute('data-v'))})});
    var q='a';try{q=new URLSearchParams(location.search).get('globe')==='b'?'b':'a'}catch(e){}set(q)})();
})();
