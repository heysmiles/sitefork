/* V8 hero: three portraits in a ring that turn round each other. Every few seconds the ring turns a third of the way and
   the next person comes to the front; the bars, or a portrait at the back, bring a chosen person forward. */
(function(){
  /* the ecosystem scene's 1920x1080 stage is scaled to cover its section (the old hero script used to do this) */
  var eh=document.getElementById('hero'),stage=document.getElementById('stage');
  if(eh&&stage){var fit=function(){var s=Math.max(eh.clientWidth/1920,eh.clientHeight/1080);stage.style.transform='translate(-50%,-50%) scale('+s+')'};addEventListener('resize',fit);fit()}
  var h=document.getElementById('h8');if(!h)return;
  var cs=[].slice.call(h.querySelectorAll('.h8-ph')),bg=h.querySelectorAll('.h8-bg'),ds=h.querySelectorAll('.h8-dots button'),st=h.querySelector('.h8-stage');
  var N=cs.length,STEP=6.28318/N,T=5200,TURN=1500,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ang=0,from=0,to=0,t0=0,front=0,tm=0,raf=0,cw=400;
  function ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  function place(){
    /* card i sits at angle (i*STEP - ang) round the ring: 0 is the front. x across, z toward you (-1 back .. 1 front) */
    var narrow=innerWidth<=900;
    for(var i=0;i<N;i++){var a=i*STEP-ang,x=Math.sin(a),z=Math.cos(a),k=(z+1)/2,sc=.56+.44*k;
      var e=cs[i];e.style.transform='translate3d('+(x*cw*(narrow?.5:.62)).toFixed(1)+'px,'+((1-k)*cw*-.1).toFixed(1)+'px,0) rotateY('+(-x*26).toFixed(2)+'deg) scale('+sc.toFixed(4)+')';
      e.style.zIndex=Math.round(z*10)+10;e.style.filter='brightness('+(.36+.64*k*k).toFixed(3)+')';
      e.style.setProperty('--cap',Math.max(0,(k-.82)/.18).toFixed(3));e.classList.toggle('front',k>.97)}
  }
  function tick(t){var p=Math.min(1,(t-t0)/TURN);ang=from+(to-from)*ease(p);place();if(p<1)raf=requestAnimationFrame(tick);else raf=0}
  function show(n){n=((n%N)+N)%N;if(n===front&&!raf){return}
    /* turn the short way round */
    var target=n*STEP,cur=ang,d=((target-cur)%6.28318+9.42477)%6.28318-3.14159;from=cur;to=cur+d;front=n;
    for(var k=0;k<N;k++){ds[k].classList.toggle('on',k===n);bg[k].classList.toggle('on',k===n)}
    if(still){ang=to;place();return}
    t0=performance.now();if(!raf)raf=requestAnimationFrame(tick)}
  function arm(){clearTimeout(tm);if(still||document.hidden)return;tm=setTimeout(function(){show(front+1);arm()},T)}
  function measure(){cw=cs[0].offsetWidth||400;place()}
  [].forEach.call(ds,function(b,k){b.addEventListener('click',function(){show(k);arm()})});
  cs.forEach(function(c,k){c.addEventListener('click',function(){if(k!==front){show(k);arm()}})});
  document.addEventListener('visibilitychange',arm);addEventListener('resize',measure);
  h.style.setProperty('--h8t',T+'ms');measure();arm();
})();
