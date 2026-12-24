/* V10 graphic. Nothing moves until the gear is pushed. While it runs:
   - gains fade in above and to the left of Stanley and travel down into it;
   - followers (profile circles) run along the track into the gear; the gear turns each one into a coin that runs on
     to Stan Store; on arrival the store gives a sale, which drifts up and to the right as it fades.
   Pushing the gear again pauses it. Numbers and sale amounts are illustrative. */
(function(){
  var sec=document.getElementById('eco9');if(!sec||!Element.prototype.animate)return;
  var wrap=sec.querySelector('.e9'),fx=sec.querySelector('.e9-fx'),stan=sec.querySelector('.e9-stanley .e9-art img'),coin=sec.querySelector('.e9-store .e9-art img'),
      track=sec.querySelector('.g10-track'),gear=sec.querySelector('.g10-gear'),title=document.getElementById('eco9-title');
  var AMT=['+$29','+$149','+$49','+$79','+$19','+$299'],GAIN=['+300 followers','+100K views','+700 followers','+85K views','+1.2K followers','+240K views','+450 followers','+32K views'],
      COL=['#6355FF','#8b80ff','#4a3fd6'],N=3,T=3800,n=0,g=0,lastGain=0,running=false,visible=false,t0=0,clock=0,prev=0;
  var beads=[];for(var i=0;i<N;i++){var e=document.createElement('i');e.appendChild(document.createElement('b'));e.style.setProperty('--c2',COL[i%3]);
    track.appendChild(e);beads.push({el:e,off:i/N,live:false,done:false,last:1})}
  function cl(x){return x<0?0:x>1?1:x}function seg(v,a,b){return cl((v-a)/(b-a))}
  function bump(el,cls,ms){el.classList.add(cls);setTimeout(function(){el.classList.remove(cls)},ms||160)}
  function box(el){var r=el.getBoundingClientRect(),w=wrap.getBoundingClientRect();return {x:r.left-w.left+r.width/2,y:r.top-w.top+r.height/2,w:r.width,h:r.height}}
  function tf(x,y,s){return 'translate(calc(-50% + '+x.toFixed(1)+'px),calc(-50% + '+y.toFixed(1)+'px)) scale('+s+')'}
  function tag(cls,text){var el=document.createElement('b');el.className=cls;el.textContent=text;fx.appendChild(el);return el}
  function gain(){
    var k=g++,s=box(stan),narrow=innerWidth<=760,el=tag('g',GAIN[k%GAIN.length]),half=el.offsetWidth/2+6,
        jx=[1.15,.45,.85,.25,1.3,.6,.95,.1][k%8],jy=[.78,1.0,.9,.72,.96,.8,1.04,.88][k%8],top=box(title);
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
        jx=[1.1,.4,.8,.2,1.25,.6][k%6],jy=[.8,1.02,.9,.74,.96,.84][k%6];
    var ax=c.x+c.w*.04,ay=c.y-c.h*.4,bx=Math.min(W-half,c.x+c.w*jx*(narrow?.75:1)*1.25),by=Math.max(top.y+top.h/2+el.offsetHeight*.7,c.y-c.h*jy*1.6);
    bump(coin,'hit',150);
    var an=el.animate([
      {transform:tf(ax,ay,.4),opacity:0,easing:'cubic-bezier(.2,.9,.3,1.15)'},
      {transform:tf(ax+(bx-ax)*.3,ay+(by-ay)*.3,1),opacity:1,offset:.2,easing:'cubic-bezier(.3,0,.5,1)'},
      {transform:tf(ax+(bx-ax)*.8,ay+(by-ay)*.8,1),opacity:1,offset:.66,easing:'ease-out'},
      {transform:tf(bx,by,.94),opacity:0}],{duration:2400,fill:'forwards'});
    an.onfinish=function(){el.remove()};
  }
  function frame(now){
    if(!prev)prev=now;var dt=Math.min(60,now-prev);prev=now;if(running)clock+=dt;          /* the machine's own clock stops when paused */
    if(running&&clock-lastGain>1500){lastGain=clock;gain()}
    beads.forEach(function(f){
      var u=((clock/T)+f.off)%1;if(u<f.last){f.live=running;f.done=false}f.last=u;        /* a new lap only starts while running */
      if(!f.live){f.el.style.setProperty('--o',0);return}
      var edge=Math.min(u/.2,(1-u)/.2,1),through=1-Math.min(1,Math.abs(u-.5)/.09);          /* through: 1 at the gear's centre */
      f.el.classList.toggle('m',u>.5);
      f.el.style.setProperty('--k',u.toFixed(4));
      f.el.style.setProperty('--sc',(.35+.65*edge*edge*(3-2*edge)).toFixed(3));
      f.el.style.setProperty('--gl',(edge*.9).toFixed(3));
      f.el.style.setProperty('--o',Math.min(seg(u,0,.1),1-seg(u,.92,1),1-through).toFixed(3));
      if(u>.95&&!f.done){f.done=true;sale()}
    });
  }
  function loop(t){if(!visible)return;frame(t);requestAnimationFrame(loop)}
  gear.addEventListener('click',function(){running=!running;sec.classList.toggle('run',running);gear.setAttribute('aria-pressed',running);
    if(running){lastGain=clock-1500}});
  /* back to the beginning: stopped, track empty, bubbles cleared */
  function reset(){running=false;clock=0;lastGain=0;prev=0;sec.classList.remove('run');gear.setAttribute('aria-pressed','false');
    beads.forEach(function(f){f.live=false;f.done=false;f.last=1;f.el.style.setProperty('--o',0)});fx.textContent=''}
  new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!visible){visible=true;prev=0;requestAnimationFrame(loop)}if(!v&&visible)reset();visible=v}).observe(sec);
  addEventListener('pageshow',reset);
})();
