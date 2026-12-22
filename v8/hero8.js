/* V8 hero. Three tall panels stand in front of the world: one open and named, two as narrow slices. Every few seconds the
   next slice opens; a slice, or a bar under the button, can be clicked. orbit.js moves the world and lifts the panels
   away on scroll. Also here: the one changing word in the line under the headline. */
(function(){
  /* the scene's 1920x1080 stage is scaled to cover its section (the old hero script used to do this) */
  var eh=document.getElementById('hero'),stage=document.getElementById('stage');
  if(eh&&stage){var fit=function(){var s=Math.max(eh.clientWidth/1920,eh.clientHeight/1080);stage.style.transform='translate(-50%,-50%) scale('+s+')'};addEventListener('resize',fit);fit()}
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* the changing word */
  var rot=document.getElementById('h8-rot');
  if(rot){var ws=rot.querySelectorAll('i'),wi=0;
    var size=function(){rot.style.width=ws[wi].offsetWidth+'px'};size();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(size);addEventListener('resize',size);
    if(!still)setInterval(function(){if(document.hidden)return;var o=ws[wi];o.classList.remove('on');o.classList.add('out');setTimeout(function(){o.classList.remove('out')},700);
      wi=(wi+1)%ws.length;ws[wi].classList.add('on');rot.setAttribute('aria-label',ws[wi].textContent.toLowerCase());size()},2400)}

  /* the three panels: one open, two slices; every few seconds the next one opens */
  var ring=document.getElementById('h8-ring');if(!ring)return;
  var cs=[].slice.call(ring.querySelectorAll('.h8-ph')),ds=document.querySelectorAll('.h8-dots button'),N=cs.length,T=5200,front=0,tm=0;
  function show(n){front=((n%N)+N)%N;for(var k=0;k<N;k++){cs[k].classList.toggle('on',k===front);ds[k]&&ds[k].classList.toggle('on',k===front)}}
  function arm(){clearTimeout(tm);if(still||document.hidden)return;tm=setTimeout(function(){show(front+1);arm()},T)}
  [].forEach.call(ds,function(b,k){b.addEventListener('click',function(){show(k);arm()})});
  cs.forEach(function(c,k){c.addEventListener('click',function(){if(k!==front){show(k);arm()}});
    c.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&k!==front){e.preventDefault();show(k);arm()}})});
  document.addEventListener('visibilitychange',arm);
  document.documentElement.style.setProperty('--h8t',T+'ms');arm();
})();
