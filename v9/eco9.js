/* V9 graphic. The scroll reveals three steps (Stanley, the arrow, Stan Store); the rest moves on a timer.
   Gains appear above Stanley and sink into it. Followers travel the arrow. At the store each one turns into a sale.
   Numbers and sale amounts are illustrative. */
(function(){
  var sec=document.getElementById('eco9');if(!sec)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;                /* finished picture, nothing moving */
  sec.classList.add('e9-live');
  var row=sec.querySelector('.e9-row'),sArt=sec.querySelector('.e9-stanley .e9-art'),cArt=sec.querySelector('.e9-store .e9-art'),coin=cArt.querySelector('img'),
      layer=sec.querySelector('.e9-people'),arrowEl=sec.querySelector('.e9-arrow'),sales=sec.querySelector('.e9-sales'),gains=sec.querySelector('.e9-gains'),S=sec.style;
  var COL=['#6355FF','#aba0ff','#8b80ff','#4a3fd6','#c9c2ff'],AMT=['+$29','+$149','+$49','+$79','+$19','+$299'],
      GAIN=['+30 followers','+10,000 views','+85 followers','+2,400 views','+120 followers','+48 followers'],N=4,T=3600,p=0,n=0,g=0,lastGain=0;
  var people=[];for(var i=0;i<N;i++){var e=document.createElement('i');e.style.background=COL[i%COL.length];layer.appendChild(e);people.push({el:e,off:i/N,stage:0,done:false,last:0})}
  function cl(x){return x<0?0:x>1?1:x}function seg(v,a,b){return cl((v-a)/(b-a))}function sm(x){x=cl(x);return x*x*(3-2*x)}function ease(x){return 1-Math.pow(1-x,3)}
  function pop(){var b=document.createElement('b');b.textContent=AMT[n%AMT.length];b.style.setProperty('--dx',[-44,40,-6,54,-30,16][n%6]+'px');n++;
    sales.appendChild(b);setTimeout(function(){b.remove()},2200);coin.classList.add('hit');setTimeout(function(){coin.classList.remove('hit')},230)}
  function gain(){var b=document.createElement('b');b.textContent=GAIN[g%GAIN.length];b.style.setProperty('--dx',[-58,46,-12,64,-40,20][g%6]+'px');
    b.style.setProperty('--sink',Math.round(sArt.clientHeight*.34)+'px');g++;gains.appendChild(b);setTimeout(function(){b.remove()},2400)}
  function frame(t){
    var r=sec.getBoundingClientRect(),run=r.height-innerHeight;p=run>0?cl(-r.top/run):1;
    S.setProperty('--o-st',sm(seg(p,.02,.12)).toFixed(3));
    S.setProperty('--d',ease(seg(p,.38,.54)).toFixed(3));S.setProperty('--o-store',sm(seg(p,.58,.70)).toFixed(3));
    if(p>.10&&t-lastGain>1150){lastGain=t;gain()}
    var arrow=p>.50,store=p>.68,narrow=innerWidth<=760;
    var q=arrowEl.getBoundingClientRect(),rr=row.getBoundingClientRect(),c=cArt.getBoundingClientRect();
    var ax=narrow?q.left-rr.left+q.width/2:q.left-rr.left,ay=narrow?q.top-rr.top:q.top-rr.top+q.height/2,cx=c.left-rr.left+c.width/2,cy=c.top-rr.top+c.height/2;
    people.forEach(function(f){
      var u=((t/T)+f.off)%1;if(u<f.last){f.stage=arrow?(store?2:1):0;f.done=false}f.last=u;
      if(!f.stage){f.el.style.opacity=0;return}
      var k=sm(u),o=Math.min(seg(k,0,.1),f.stage===2?1-seg(k,.9,.97):1-seg(k,.62,.72));
      if(f.stage===2&&k>.95&&!f.done){f.done=true;pop()}
      f.el.style.opacity=cl(o).toFixed(3);f.el.style.transform='translate('+(ax+(cx-ax)*k).toFixed(1)+'px,'+(ay+(cy-ay)*k).toFixed(1)+'px)';
    });
  }
  var on=false;function loop(t){if(!on)return;frame(t);requestAnimationFrame(loop)}
  new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!on){on=true;requestAnimationFrame(loop)}on=v},{rootMargin:'10% 0px'}).observe(sec);
})();
