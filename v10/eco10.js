/* V10 graphic. Nothing moves until the phone is pushed. While it runs:
   - gains fade in above and to the left of Stanley and travel down into it;
   - each follower (a profile circle) runs down the line into the phone's screen, which ripples like water;
   - a coin leaves from behind the phone and runs on to Stan Store; on arrival the store gives a sale, which
     drifts up and to the right as it fades.
   Pushing the phone again pauses it. Numbers and sale amounts are illustrative. */
(function(){
  var sec=document.getElementById('eco9');if(!sec||!Element.prototype.animate)return;
  var wrap=sec.querySelector('.e9'),fx=sec.querySelector('.e9-fx'),stan=sec.querySelector('.e9-stanley .e9-art img'),coin=sec.querySelector('.e9-store .e9-art img'),
      lineIn=sec.querySelector('.p10-in'),lineOut=sec.querySelector('.p10-out'),gear=sec.querySelector('.p10-phone'),screen=sec.querySelector('.p10-screen'),title=document.getElementById('eco9-title');
  var gl=null;
  var AMT=['+$29','+$149','+$49','+$79','+$19','+$299'],GAIN=['+300 followers','+100K views','+700 followers','+85K views','+1.2K followers','+240K views','+450 followers','+32K views'],
      COL=['#6355FF','#8b80ff','#4a3fd6'],N=3,T=4200,n=0,g=0,lastGain=0,running=false,visible=false,t0=0,clock=0,prev=0;
  function mk(parent,col){var e=document.createElement('i');e.className='f';e.appendChild(document.createElement('b'));if(col)e.style.setProperty('--c2',col);parent.appendChild(e);return e}
  var beads=[];for(var i=0;i<N;i++)beads.push({a:mk(lineIn,COL[i%3]),b:mk(lineOut),off:i/N,live:false,done:false,hit:false,last:1});
  /* a drop lands on the screen: a splash and three spreading rings, and the phone gives slightly */
  var body=sec.querySelector('.p10-rig .iphone');
  function ripple(){var dr=document.createElement('s');dr.className='p10-drop';body.appendChild(dr);setTimeout(function(){dr.remove()},1050);
    ['','b','c'].forEach(function(k,i){var g=document.createElement('em');g.className='p10-ring '+k;if(i===1)g.style.animationDelay='.18s';body.appendChild(g);setTimeout(function(){g.remove()},2100)});
    var s=document.createElement('u'),r=[0,1,2].map(function(){return document.createElement('b')});screen.appendChild(s);r.forEach(function(x){screen.appendChild(x)});
    setTimeout(function(){s.remove();r.forEach(function(x){x.remove()})},2000);bump(gear,'hit',110)}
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
    if(gl)return;
    beads.forEach(function(f){
      var u=((clock/T)+f.off)%1;if(u<f.last){f.live=running;f.done=false;f.hit=false}f.last=u;   /* a new lap only starts while running */
      if(!f.live){f.a.style.setProperty('--o',0);f.b.style.setProperty('--o',0);return}
      /* in: 0 -> .46, along the line into the screen, shrinking as if going in */
      var ki=seg(u,0,.46),ei=ki*ki*(3-2*ki);
      f.a.style.setProperty('--k',ei.toFixed(4));
      f.a.style.setProperty('--sc',(Math.min(1,.35+ki*3.2)*(1-.86*Math.pow(seg(ki,.62,1),1.6))).toFixed(3));
      f.a.style.setProperty('--gl',(Math.sin(ki*Math.PI)*.9).toFixed(3));
      f.a.style.setProperty('--o',Math.min(seg(ki,0,.14),1-seg(ki,.93,1)).toFixed(3));
      if(u>.455&&!f.hit){f.hit=true;ripple()}
      /* out: .56 -> 1, a coin leaves from behind the phone */
      var ko=seg(u,.56,1),eo=ko*ko*(3-2*ko);
      f.b.style.setProperty('--k',eo.toFixed(4));
      f.b.style.setProperty('--sc',(.45+.55*Math.sin(Math.min(1,ko*1.15)*Math.PI*.5)-.5*Math.pow(seg(ko,.8,1),2)).toFixed(3));
      f.b.style.setProperty('--gl',(Math.sin(ko*Math.PI)*.8).toFixed(3));
      f.b.style.setProperty('--o',(u<.56?0:Math.min(1,1-seg(ko,.92,1))).toFixed(3));
      if(u>.965&&!f.done){f.done=true;sale()}
    });
  }
  function loop(t){if(!visible)return;frame(t);requestAnimationFrame(loop)}
  /* the rendered scene takes over the phone, the lines, the followers and the coins when the browser can draw it */
  try{gl=window.E10GL&&window.E10GL.init(sec,{sale:function(){sale()}})}catch(e){gl=null}
  gear.addEventListener('click',function(){running=!running;sec.classList.toggle('run',running);gear.setAttribute('aria-pressed',running);
    if(gl)gl.setRunning(running);if(running){lastGain=clock-1500}});
  /* back to the beginning: stopped, track empty, bubbles cleared */
  function reset(){if(gl)gl.reset();running=false;clock=0;lastGain=0;prev=0;sec.classList.remove('run');gear.setAttribute('aria-pressed','false');
    beads.forEach(function(f){f.live=false;f.done=false;f.hit=false;f.last=1;f.a.style.setProperty('--o',0);f.b.style.setProperty('--o',0)});fx.textContent='';
    [].slice.call(sec.querySelectorAll('.p10-screen b,.p10-screen u,.p10-drop,.p10-ring')).forEach(function(x){x.remove()})}
  new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!visible){visible=true;prev=0;requestAnimationFrame(loop)}if(!v&&visible)reset();visible=v}).observe(sec);
  addEventListener('pageshow',reset);
})();
