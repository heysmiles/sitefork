/* V11 graphic: dots travel one way along the line, from Stanley to Stan Store, one after another.
   When it reaches Stan Store, the coin nudges and a few dollar signs rise off it. */
(function(){
  var sec=document.getElementById('eco11');if(!sec)return;
  var line=sec.querySelector('.e11-line'),dot=sec.querySelector('.e11-dot'),stan=sec.querySelector('.e11-stanley .e11-art img'),
      coinArt=sec.querySelector('.e11-store .e11-art'),coin=coinArt.querySelector('img');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var GO=1900,GAP=260,LAP=GO+GAP,t=0,prev=0,on=false,raf=0,fired=false;
  function ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  function bump(el){el.classList.add('hit');setTimeout(function(){el.classList.remove('hit')},110)}
  var AMT=['+$29','+$149','+$49','+$79','+$19','+$299'],ai=0;
  function money(){
    /* one small pill with a sale amount leaves the top of the coin, drifts up and fades */
    var h=coinArt.offsetHeight,b=document.createElement('b');b.textContent=AMT[ai%AMT.length];coinArt.appendChild(b);
    var side=(ai%2?1:-1)*(.10+Math.random()*.10),x0=h*side*.5,y0=-h*.36,x1=h*side*1.5,y1=-h*(.72+Math.random()*.08);ai++;
    var an=b.animate([{transform:'translate(-50%,-50%) translate('+x0+'px,'+y0+'px) scale(.7)',opacity:0},
      {transform:'translate(-50%,-50%) translate('+(x0+(x1-x0)*.4)+'px,'+(y0+(y1-y0)*.4)+'px) scale(1)',opacity:1,offset:.28},
      {transform:'translate(-50%,-50%) translate('+(x0+(x1-x0)*.8)+'px,'+(y0+(y1-y0)*.8)+'px) scale(1)',opacity:.9,offset:.7},
      {transform:'translate(-50%,-50%) translate('+x1+'px,'+y1+'px) scale(.96)',opacity:0}],
      {duration:1900,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});
    an.onfinish=function(){b.remove()};
  }
  function frame(ms){
    if(!on){raf=0;return}raf=requestAnimationFrame(frame);
    var dt=prev?Math.min(60,ms-prev):0;prev=ms;t=(t+dt)%LAP;
    /* one direction only: a dot leaves Stanley, crosses to Stan Store, lands, and the next one sets off */
    var u=Math.min(1,t/GO),k=ease(u),o=Math.min(1,u/.14)*Math.min(1,(1-u)/.07+ (t>=GO?0:0));
    if(t>=GO)o=0;
    if(t<dt+1&&dt){fired=false}
    line.style.setProperty('--k',k.toFixed(4));line.style.setProperty('--o',o.toFixed(3));dot.style.setProperty('--s',(1+.3*Math.max(0,(u-.9)/.1)).toFixed(3));
    if(u>=.97&&!fired){fired=true;bump(coin);money()}
  }
  new IntersectionObserver(function(e){on=e[0].isIntersecting;if(on&&!raf){prev=0;raf=requestAnimationFrame(frame)}},{threshold:.15}).observe(sec);
})();

/* proof numbers: a quick count up the first time they come into view */
(function(){
  var els=[].slice.call(document.querySelectorAll('.p11-n'));if(!els.length)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!window.IntersectionObserver)return;
  function show(el,v,done){
    if(el.dataset.kind==='b')el.textContent=done?'1B+':(v<1000?Math.round(v)+'M':'1B+');
    else el.textContent='$'+Math.round(v)+'M'+(done?'+':'');
  }
  function run(el,delay){
    var to=+el.dataset.to,D=850,t0=0;
    function f(ms){if(!t0)t0=ms+delay;var x=Math.max(0,Math.min(1,(ms-t0)/D)),e=1-Math.pow(1-x,3);show(el,to*e,x>=1);if(x<1)requestAnimationFrame(f)}
    show(el,0,false);requestAnimationFrame(f);
  }
  var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){io.disconnect();els.forEach(function(el,i){run(el,i*120)})}})},{threshold:.5});
  els.forEach(function(el){io.observe(el)});
})();
