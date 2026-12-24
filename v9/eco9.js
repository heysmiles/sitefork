/* V9 graphic. The scroll reveals three steps (Stanley, the rail, Stan Store); the rest runs on a timer.
   - Gains are born under the word "audience" and sink into Stanley.
   - Followers ride the rail as beads. A bead that reaches the store becomes a sale.
   - Each sale rises from the store into the word "business", which swells for a moment.
   Numbers and sale amounts are illustrative. */
(function(){
  var sec=document.getElementById('eco9');if(!sec)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate)return;     /* finished picture, nothing moving */
  sec.classList.add('e9-live');
  var wrap=sec.querySelector('.e9'),title=document.getElementById('eco9-title'),fx=sec.querySelector('.e9-fx'),aud=document.getElementById('e9-aud'),biz=document.getElementById('e9-biz'),
      stan=sec.querySelector('.e9-stanley .e9-art img'),coin=sec.querySelector('.e9-store .e9-art img'),line=sec.querySelector('.e9-line'),head=sec.querySelector('.e9-head'),S=sec.style;
  var AMT=['+$29','+$149','+$49','+$79','+$19','+$299'],GAIN=['+30 followers','+10,000 views','+85 followers','+2,400 views','+120 followers','+48 followers'],
      COL=[['#b3a9ff','#6355FF'],['#e3dfff','#8b80ff'],['#9d92ff','#4a3fd6']],N=3,T=3600,n=0,g=0,lastGain=0;
  var beads=[];for(var i=0;i<N;i++){var e=document.createElement('i');e.appendChild(document.createElement('b'));e.style.setProperty('--c1',COL[i%3][0]);e.style.setProperty('--c2',COL[i%3][1]);
    line.appendChild(e);beads.push({el:e,off:i/N,stage:0,done:false,last:0})}
  function cl(x){return x<0?0:x>1?1:x}function seg(v,a,b){return cl((v-a)/(b-a))}function sm(x){x=cl(x);return x*x*(3-2*x)}function ease(x){return 1-Math.pow(1-x,3)}
  function bump(el,cls,ms){el.classList.add(cls);setTimeout(function(){el.classList.remove(cls)},ms||160)}
  function mid(el,fy){var r=el.getBoundingClientRect(),w=wrap.getBoundingClientRect();return {x:r.left-w.left+r.width/2,y:r.top-w.top+r.height*(fy==null?.5:fy)}}
  /* a bubble flies from a to b: it grows out of a, drifts with a slight sideways sway, and shrinks into b */
  function fly(cls,text,a,b,sway,ms,done){
    var el=document.createElement('b');el.className=cls;el.textContent=text;fx.appendChild(el);
    var t=function(x,y,s){return 'translate(calc(-50% + '+x.toFixed(1)+'px),calc(-50% + '+y.toFixed(1)+'px)) scale('+s+')'};
    var an=el.animate([
      {transform:t(a.x,a.y,.25),opacity:0,easing:'cubic-bezier(.2,.9,.3,1.25)'},
      {transform:t(a.x+sway*.5,a.y+(b.y-a.y)*.24,1),opacity:1,offset:.26,easing:'cubic-bezier(.45,0,.55,1)'},
      {transform:t(a.x+(b.x-a.x)*.55+sway,a.y+(b.y-a.y)*.62,1),opacity:1,offset:.66,easing:'cubic-bezier(.5,0,.9,.6)'},
      {transform:t(b.x,b.y,.3),opacity:0}],{duration:ms,fill:'forwards'});
    an.onfinish=function(){el.remove();if(done)done()};
  }
  function gain(){bump(aud,'emit',220);var k=g++;
    var from=mid(aud,.5);from.y=mid(title,1).y-4;                                /* born just under the headline, below the word */
    fly('g',GAIN[k%GAIN.length],from,mid(stan,.34),[-46,34,-14,52,-30,18][k%6],2100,function(){bump(stan,'hit',130)})}
  function sale(){var k=n++;bump(coin,'hit',150);fly('s',AMT[k%AMT.length],mid(coin,.12),mid(biz,.6),[30,-36,12,-22,40,-10][k%6],1700,function(){bump(biz,'hit',260)})}
  function frame(t){
    var r=sec.getBoundingClientRect(),run=r.height-innerHeight,p=run>0?cl(-r.top/run):1;
    S.setProperty('--o-st',sm(seg(p,.02,.12)).toFixed(3));
    var d=ease(seg(p,.36,.52));S.setProperty('--d',d.toFixed(3));sec.classList.toggle('e9-drawn',d>.999);
    S.setProperty('--o-store',sm(seg(p,.56,.68)).toFixed(3));
    if(p>.10&&t-lastGain>1300){lastGain=t;gain()}
    var rail=p>.54,store=p>.67;
    beads.forEach(function(f){
      var u=((t/T)+f.off)%1;if(u<f.last){f.stage=rail?(store?2:1):0;f.done=false}f.last=u;
      if(!f.stage){f.el.style.setProperty('--o',0);return}
      var k=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,arc=Math.sin(u*Math.PI);
      f.el.style.setProperty('--k',k.toFixed(4));
      f.el.style.setProperty('--sc',(.62+.5*arc).toFixed(3));                    /* nearer in the middle, like it passes in front */
      f.el.style.setProperty('--len',(.25+.75*arc).toFixed(3));
      f.el.style.setProperty('--o',Math.min(seg(u,0,.08),1-seg(u,.93,1)).toFixed(3));
      if(u>.94&&!f.done){f.done=true;bump(head,'hit',150);if(f.stage===2)sale()}
    });
  }
  var on=false;function loop(t){if(!on)return;frame(t);requestAnimationFrame(loop)}
  new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!on){on=true;requestAnimationFrame(loop)}on=v},{rootMargin:'10% 0px'}).observe(sec);
})();
