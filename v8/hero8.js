/* V8 hero: three portraits, one at a time. Changes every few seconds; the bars pick one; it waits while the tab is hidden. */
(function(){
  /* the ecosystem scene's 1920x1080 stage is scaled to cover its section (the old hero script used to do this) */
  var eh=document.getElementById('hero'),stage=document.getElementById('stage');
  if(eh&&stage){var fit=function(){var s=Math.max(eh.clientWidth/1920,eh.clientHeight/1080);stage.style.transform='translate(-50%,-50%) scale('+s+')'};addEventListener('resize',fit);fit()}
  var h=document.getElementById('h8');if(!h)return;
  var ss=h.querySelectorAll('.h8-s'),ds=h.querySelectorAll('.h8-dots button'),i=0,T=5200,tm=0,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(n){i=(n+ss.length)%ss.length;for(var k=0;k<ss.length;k++){ss[k].classList.toggle('on',k===i);ds[k].classList.toggle('on',k===i)}}
  function arm(){clearTimeout(tm);if(still||document.hidden)return;tm=setTimeout(function(){show(i+1);arm()},T)}
  [].forEach.call(ds,function(b,k){b.addEventListener('click',function(){show(k);arm()})});
  document.addEventListener('visibilitychange',arm);
  h.style.setProperty('--h8t',T+'ms');arm();
})();
