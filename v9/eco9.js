/* V9 graphic: the scroll plays the story. p runs 0 -> 1 while the section is held on screen.
   The numbers are illustrative, not customer data. */
(function(){
  var sec=document.getElementById('eco9');if(!sec)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;          /* finished picture, no pinning */
  sec.classList.add('e9-live');
  var tags=[].slice.call(sec.querySelectorAll('.e9-stats li')).map(function(li){var b=li.querySelector('b');
    return {li:li,at:+li.dataset.at,b:b,to:b?+b.dataset.to:0,pre:b?b.dataset.pre:'',shown:null}});
  var token=sec.querySelector('.e9-token'),last=-1,S=sec.style;
  function cl(x){return x<0?0:x>1?1:x}function seg(p,a,b){return cl((p-a)/(b-a))}
  function ease(x){return 1-Math.pow(1-x,3)}function sm(x){return x*x*(3-2*x)}
  function fmt(n){return Math.round(n).toLocaleString('en-US')}
  function draw(){
    var r=sec.getBoundingClientRect(),run=r.height-innerHeight,p=run>0?cl(-r.top/run):1;
    if(Math.abs(p-last)<.0005)return;last=p;
    S.setProperty('--o-st',sm(seg(p,.03,.13)).toFixed(3));
    tags.forEach(function(t){
      var k=seg(p,t.at,t.at+.07);t.li.style.setProperty('--o',sm(k).toFixed(3));
      if(t.b){var v=fmt(t.to*ease(seg(p,t.at+.02,t.at+.17)));if(v!==t.shown){t.shown=v;t.b.textContent=t.pre+v}}
    });
    S.setProperty('--d',ease(seg(p,.50,.66)).toFixed(3));
    S.setProperty('--o-head',seg(p,.64,.68).toFixed(3));
    S.setProperty('--o-label',seg(p,.745,.80).toFixed(3));                      /* after the followers tag has passed */
    var t=seg(p,.52,.76);S.setProperty('--t',sm(t).toFixed(3));
    S.setProperty('--o-token',Math.min(seg(p,.52,.55),1-seg(p,.745,.775)).toFixed(3));
    S.setProperty('--pulse',(seg(p,.72,.77)*(1-seg(p,.77,.84))).toFixed(3));
    S.setProperty('--o-store',sm(seg(p,.68,.77)).toFixed(3));
  }
  var on=false;function loop(){if(!on)return;draw();requestAnimationFrame(loop)}
  new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!on){on=true;requestAnimationFrame(loop)}on=v},{rootMargin:'20% 0px'}).observe(sec);
  draw();addEventListener('resize',function(){last=-1;draw()});
})();
