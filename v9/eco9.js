/* V9 graphic. The scroll reveals three steps (Stanley, the arrow, Stan Store); the rest runs on a timer.
   - Gains fade in above and to the left of Stanley and travel down into it.
   - Followers cross the arrow as profile circles: small, larger mid-way, small again. One that reaches the store becomes a sale.
   - Each sale appears at the store and drifts up and to the right as it fades.
   Numbers and sale amounts are illustrative. */
(function(){
  var sec=document.getElementById('eco9');if(!sec)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate)return;     /* finished picture, nothing moving */
  sec.classList.add('e9-live');
  var wrap=sec.querySelector('.e9'),fx=sec.querySelector('.e9-fx'),stan=sec.querySelector('.e9-stanley .e9-art img'),coin=sec.querySelector('.e9-store .e9-art img'),
      line=sec.querySelector('.e9-shape'),title=document.getElementById('eco9-title'),S=sec.style;
  var AMT=['+$29','+$149','+$49','+$79','+$19','+$299'],GAIN=['+300 followers','+100K views','+700 followers','+85K views','+1.2K followers','+240K views','+450 followers','+32K views'],
      COL=['#6355FF','#8b80ff','#4a3fd6'],N=3,T=3600,n=0,g=0,lastGain=0;
  var beads=[];for(var i=0;i<N;i++){var e=document.createElement('i');e.appendChild(document.createElement('b'));e.style.setProperty('--c2',COL[i%3]);
    line.appendChild(e);beads.push({el:e,off:i/N,stage:0,done:false,last:0})}
  function cl(x){return x<0?0:x>1?1:x}function seg(v,a,b){return cl((v-a)/(b-a))}function sm(x){x=cl(x);return x*x*(3-2*x)}function ease(x){return 1-Math.pow(1-x,3)}
  function bump(el,cls,ms){el.classList.add(cls);setTimeout(function(){el.classList.remove(cls)},ms||160)}
  function box(el){var r=el.getBoundingClientRect(),w=wrap.getBoundingClientRect();return {x:r.left-w.left+r.width/2,y:r.top-w.top+r.height/2,w:r.width,h:r.height}}
  function tf(x,y,s){return 'translate(calc(-50% + '+x.toFixed(1)+'px),calc(-50% + '+y.toFixed(1)+'px)) scale('+s+')'}
  function tag(cls,text){var el=document.createElement('b');el.className=cls;el.textContent=text;fx.appendChild(el);return el}
  function gain(){
    var k=g++,s=box(stan),narrow=innerWidth<=760,el=tag('g',GAIN[k%GAIN.length]),half=el.offsetWidth/2+6,
        jx=[1.15,.45,.85,.25,1.3,.6,.95,.1][k%8],jy=[.78,1.0,.9,.72,.96,.8,1.04,.88][k%8],top=box(title);   /* spread across the upper left, always above the head */
    var ax=Math.max(half,s.x-s.w*jx*(narrow?.75:1)),ay=Math.max(top.y+top.h/2+el.offsetHeight*.7,s.y-s.h*jy),bx=s.x-s.w*.04,by=s.y-s.h*.16;
    var an=el.animate([
      {transform:tf(ax,ay,.92),opacity:0,easing:'cubic-bezier(.4,0,.6,1)'},
      {transform:tf(ax+(bx-ax)*.3,ay+(by-ay)*.2,1),opacity:1,offset:.38,easing:'cubic-bezier(.5,0,.8,.5)'},
      {transform:tf(ax+(bx-ax)*.82,ay+(by-ay)*.8,.8),opacity:1,offset:.84,easing:'ease-in'},
      {transform:tf(bx,by,.3),opacity:0}],{duration:2600,fill:'forwards'});
    an.onfinish=function(){el.remove();bump(stan,'hit',130)};
  }
  function sale(){
    var k=n++,c=box(coin),narrow=innerWidth<=760,el=tag('s',AMT[k%AMT.length]),half=el.offsetWidth/2+6,W=wrap.clientWidth,top=box(title),
        jx=[1.1,.4,.8,.2,1.25,.6][k%6],jy=[.8,1.02,.9,.74,.96,.84][k%6];                       /* fan out across the upper right, the mirror of Stanley's side */
    var ax=c.x+c.w*.04,ay=c.y-c.h*.4,bx=Math.min(W-half,c.x+c.w*jx*(narrow?.75:1)*1.25),by=Math.max(top.y+top.h/2+el.offsetHeight*.7,c.y-c.h*jy*1.6);
    bump(coin,'hit',150);
    var an=el.animate([
      {transform:tf(ax,ay,.4),opacity:0,easing:'cubic-bezier(.2,.9,.3,1.15)'},
      {transform:tf(ax+(bx-ax)*.3,ay+(by-ay)*.3,1),opacity:1,offset:.2,easing:'cubic-bezier(.3,0,.5,1)'},
      {transform:tf(ax+(bx-ax)*.8,ay+(by-ay)*.8,1),opacity:1,offset:.66,easing:'ease-out'},
      {transform:tf(bx,by,.94),opacity:0}],{duration:2400,fill:'forwards'});
    an.onfinish=function(){el.remove()};
  }
  function frame(t){
    var r=sec.getBoundingClientRect(),run=r.height-innerHeight,p=run>0?cl(-r.top/run):1;
    S.setProperty('--o-st',sm(seg(p,.02,.12)).toFixed(3));
    var d=ease(seg(p,.36,.52));S.setProperty('--d',d.toFixed(3));sec.classList.toggle('e9-drawn',d>.999);
    S.setProperty('--o-store',sm(seg(p,.56,.68)).toFixed(3));
    if(p>.10&&t-lastGain>1500){lastGain=t;gain()}
    var rail=p>.54,store=p>.67;
    beads.forEach(function(f){
      var u=((t/T)+f.off)%1;if(u<f.last){f.stage=rail?(store?2:1):0;f.done=false}f.last=u;
      if(!f.stage){f.el.style.setProperty('--o',0);return}
      var k=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,arc=Math.sin(u*Math.PI);
      f.el.style.setProperty('--k',k.toFixed(4));
      f.el.style.setProperty('--sc',(.3+.85*Math.pow(arc,.8)).toFixed(3));        /* grows out of Stanley's end, shrinks into the store */
      f.el.style.setProperty('--gl',Math.pow(arc,1.5).toFixed(3));                 /* glow only while it is moving across */
      f.el.style.setProperty('--o',Math.min(seg(u,.02,.16),1-seg(u,.93,1)).toFixed(3));         /* rides to the very tip, then fades as it shrinks */
      if(u>.96&&!f.done){f.done=true;if(f.stage===2)sale()}
    });
  }
  var on=false;function loop(t){if(!on)return;frame(t);requestAnimationFrame(loop)}
  new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!on){on=true;requestAnimationFrame(loop)}on=v},{rootMargin:'10% 0px'}).observe(sec);
})();
