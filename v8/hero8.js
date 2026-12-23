/* V8 hero. Three portraits ride a ring round the world and turn like a carousel: every few seconds the ring turns a third
   of the way and the next person comes to the front; the bars, or a portrait at the back, bring a chosen person forward.
   orbit.js says where the world is each frame (window.__h8geo); the two portraits at the back are cut by the world's
   edge, so they pass behind it. Also here: the one changing word in the line under the headline. */
(function(){
  /* the scene's 1920x1080 stage is scaled to cover its section (the old hero script used to do this) */
  var eh=document.getElementById('hero'),stage=document.getElementById('stage');
  if(eh&&stage){var fit=function(){var s=Math.max(eh.clientWidth/1920,eh.clientHeight/1080);stage.style.transform='translate(-50%,-50%) scale('+s+')'};addEventListener('resize',fit);fit()}
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* the title runs across the top on one line (three short lines on a phone), as large as the width allows whatever
     font has loaded, up to a height limit; the line at the foot is held to a comfortable width */
  var ht=document.getElementById('h8-h'),hc=document.getElementById('h8-copy');
  function fitTitle(){if(!ht)return;var W=eh.clientWidth,H=eh.clientHeight,wide=W>900,pad=parseFloat(getComputedStyle(ht.parentNode).paddingLeft)||20,avail=W-2*pad;
    ht.style.fontSize='100px';var mw=1;
    if(wide){ht.style.width='max-content';mw=ht.getBoundingClientRect().width;ht.style.width=''}
    else [].forEach.call(ht.querySelectorAll('.ln'),function(l){mw=Math.max(mw,l.getBoundingClientRect().width)});
    ht.style.fontSize=Math.min(100*avail/mw,H*(wide?.135:.062),wide?170:60).toFixed(1)+'px';if(hc)hc.style.setProperty('--h8w',Math.round(avail)+'px');
    /* the line under the title: one row on wide screens, sized to fit with the longest of the three changing words */
    var sb=hc&&hc.querySelector('.h8-sub'),rt=document.getElementById('h8-rot');
    if(sb&&rt){if(!wide){sb.style.fontSize='';}else{sb.style.fontSize='100px';var ww=0;[].forEach.call(rt.querySelectorAll('i'),function(i){ww=Math.max(ww,i.offsetWidth)});var keep=rt.style.width,tr=rt.style.transition;rt.style.transition='none';rt.style.width=ww+'px';
      sb.style.width='max-content';var sw=sb.getBoundingClientRect().width;sb.style.width='';rt.style.width=keep;sb.style.fontSize=Math.min(100*avail/sw,parseFloat(ht.style.fontSize)*.36,40).toFixed(1)+'px';rt.offsetWidth;rt.style.transition=tr}
      if(window.__h8size)window.__h8size()}}
  fitTitle();addEventListener('resize',fitTitle);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitTitle);
  /* the changing word */
  var rot=document.getElementById('h8-rot');
  if(rot){var ws=rot.querySelectorAll('i'),wi=0;
    var size=function(){rot.style.width=ws[wi].offsetWidth+'px'};window.__h8size=size;size();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(size);addEventListener('resize',size);
    if(!still)setInterval(function(){if(document.hidden)return;var o=ws[wi];o.classList.remove('on');o.classList.add('out');setTimeout(function(){o.classList.remove('out')},700);
      wi=(wi+1)%ws.length;ws[wi].classList.add('on');rot.setAttribute('aria-label',ws[wi].textContent.toLowerCase());size()},2400)}

  var ring=document.getElementById('h8-ring');if(!ring)return;
  var cs=[].slice.call(ring.querySelectorAll('.h8-ph')),ds=document.querySelectorAll('.h8-dots button');
  var N=cs.length,STEP=6.28318/N,T=5200,TURN=1500,ang=0,from=0,to=0,t0=-1,front=0,tm=0,cwSet=0;
  function ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  function frame(t){
    requestAnimationFrame(frame);
    var G=window.__h8geo;if(!G)return;
    if(t0>=0){var pr=Math.min(1,(t-t0)/TURN);ang=from+(to-from)*ease(pr);if(pr>=1)t0=-1}
    if(G.vis<=0){if(ring.style.visibility!=='hidden')ring.style.visibility='hidden';return}
    if(ring.style.visibility)ring.style.visibility='';
    /* sized from the world as it is in the hero, so the portraits keep their size while the world shrinks away */
    var cw=Math.round(G.Rh*1.3);if(cw!==cwSet){cwSet=cw;ring.style.setProperty('--cw',cw+'px')}
    var ch=cw*4/3,A=G.Rh*(G.wide?1.75:1.5),spread=1+.5*(1-G.vis);
    for(var i=0;i<N;i++){
      /* card i sits at angle (i*STEP - ang) round the ring: 0 is the front. x across, z toward you (-1 back .. 1 front) */
      var a=i*STEP-ang,x=Math.sin(a),z=Math.cos(a),k=(z+1)/2,sc=.5+.5*k,e=cs[i];
      var px=G.cx+x*A*spread,py=G.cy+G.Rh*(.34*k-.2)+(1-G.vis)*-40;
      e.style.transform='translate3d('+px.toFixed(1)+'px,'+py.toFixed(1)+'px,0) scale('+sc.toFixed(4)+')';
      e.style.zIndex=Math.round(z*10)+10;e.style.filter='brightness('+(.5+.5*k*k).toFixed(3)+')';e.style.opacity=G.vis.toFixed(3);
      e.style.setProperty('--cap',Math.max(0,(k-.8)/.2).toFixed(3));e.classList.toggle('front',k>.97);
      /* behind the world: the world's disc is cut out of the portrait, so it passes behind */
      var m='none';
      if(false&&z<0){var lx=cw/2+(G.cx-px)/sc,ly=ch/2+(G.cy-py)/sc,rr=G.R/sc;m='radial-gradient(circle at '+lx.toFixed(1)+'px '+ly.toFixed(1)+'px,transparent '+rr.toFixed(1)+'px,#000 '+(rr+1.5).toFixed(1)+'px)'}
      if(e._m!==m){e._m=m;e.style.webkitMaskImage=e.style.maskImage=m}
    }
  }
  function show(n){n=((n%N)+N)%N;if(n===front)return;
    var d=((n*STEP-ang)%6.28318+9.42477)%6.28318-3.14159;from=ang;to=ang+d;front=n;   /* the short way round */
    for(var k=0;k<N;k++)ds[k]&&ds[k].classList.toggle('on',k===n);
    if(still){ang=to;t0=-1}else t0=performance.now()}
  function arm(){clearTimeout(tm);if(still||document.hidden)return;tm=setTimeout(function(){show(front+1);arm()},T)}
  [].forEach.call(ds,function(b,k){b.addEventListener('click',function(){show(k);arm()})});
  cs.forEach(function(c,k){c.addEventListener('click',function(){if(k!==front){show(k);arm()}})});
  document.addEventListener('visibilitychange',arm);
  document.documentElement.style.setProperty('--h8t',T+'ms');requestAnimationFrame(frame);arm();
})();
