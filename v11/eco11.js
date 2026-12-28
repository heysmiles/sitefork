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
  function money(){
    var h=coinArt.offsetHeight,n=3+Math.floor(Math.random()*2);
    for(var i=0;i<n;i++)(function(i){
      var b=document.createElement('b');b.textContent='$';coinArt.appendChild(b);
      var a=(-90+(i-(n-1)/2)*34+(Math.random()*14-7))*Math.PI/180,r0=h*.34,r1=h*(.62+Math.random()*.16),
          x0=Math.cos(a)*r0,y0=Math.sin(a)*r0,x1=Math.cos(a)*r1,y1=Math.sin(a)*r1-h*.06;
      var an=b.animate([{transform:'translate(-50%,-50%) translate('+x0+'px,'+y0+'px) scale(.5)',opacity:0},
        {transform:'translate(-50%,-50%) translate('+(x0+(x1-x0)*.45)+'px,'+(y0+(y1-y0)*.45)+'px) scale(1)',opacity:1,offset:.3},
        {transform:'translate(-50%,-50%) translate('+x1+'px,'+y1+'px) scale(.9)',opacity:0}],
        {duration:1100+Math.random()*250,delay:i*70,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});
      an.onfinish=function(){b.remove()};
    })(i);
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
