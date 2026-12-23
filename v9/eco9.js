/* V9 graphic. The scroll reveals three steps (Stanley, the arrow, Stan Store); the followers move on a timer.
   Each follower drifts in to Stanley; once the arrow is drawn it carries on along it; once the store is there it
   turns into a sale. Numbers and sale amounts are illustrative. */
(function(){
  var sec=document.getElementById('eco9');if(!sec)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;                /* finished picture, nothing moving */
  sec.classList.add('e9-live');
  var row=sec.querySelector('.e9-row'),sImg=sec.querySelector('.e9-stanley .e9-art'),cImg=sec.querySelector('.e9-store .e9-art'),coin=cImg.querySelector('img'),
      layer=sec.querySelector('.e9-people'),arrowEl=sec.querySelector('.e9-arrow'),sales=sec.querySelector('.e9-sales'),fol=document.getElementById('e9-fol'),S=sec.style;
  var COL=['#6355FF','#aba0ff','#8b80ff','#4a3fd6','#c9c2ff','#7468ff'],AMT=['+$29','+$149','+$49','+$79','+$19','+$299'],N=9,T=5600,p=0,n=0;
  var people=[];for(var i=0;i<N;i++){var e=document.createElement('i');e.style.background=COL[i%COL.length];layer.appendChild(e);
    people.push({el:e,off:i/N,side:i%2?1:-1,j:((i*37)%11)/10-.5,stage:0,done:false})}
  function cl(x){return x<0?0:x>1?1:x}function seg(v,a,b){return cl((v-a)/(b-a))}function sm(x){x=cl(x);return x*x*(3-2*x)}function ease(x){return 1-Math.pow(1-x,3)}
  function pop(){var b=document.createElement('b');b.textContent=AMT[n%AMT.length];b.style.setProperty('--dx',[-44,40,-6,54,-30,16][n%6]+'px');n++;
    sales.appendChild(b);setTimeout(function(){b.remove()},2200);coin.classList.add('hit');setTimeout(function(){coin.classList.remove('hit')},230)}
  function frame(t){
    var r=sec.getBoundingClientRect(),run=r.height-innerHeight;p=run>0?cl(-r.top/run):1;
    S.setProperty('--o-st',sm(seg(p,.02,.12)).toFixed(3));S.setProperty('--o-tag',sm(seg(p,.14,.2)).toFixed(3));
    S.setProperty('--d',ease(seg(p,.40,.56)).toFixed(3));S.setProperty('--o-store',sm(seg(p,.60,.72)).toFixed(3));
    fol.textContent='+'+Math.round(1930*ease(seg(p,.14,.44))).toLocaleString('en-US');
    var arrow=p>.52,store=p>.70,inflow=p>.10;
    var q=arrowEl.getBoundingClientRect(),rr=row.getBoundingClientRect(),a=sImg.getBoundingClientRect(),c=cImg.getBoundingClientRect(),narrow=innerWidth<=760;
    var sx=a.left-rr.left+a.width/2,sy=a.top-rr.top+a.height/2,cx=c.left-rr.left+c.width/2,cy=c.top-rr.top+c.height/2,reach=narrow?rr.width*.42:a.height*.95;
    people.forEach(function(f){
      var u=((t/T)+f.off)%1,x,y,o,s=1;
      if(u<f.last){f.stage=arrow?(store?2:1):0;f.done=false}f.last=u;            /* new lap: decide how far this one goes */
      if(!inflow){f.el.style.opacity=0;return}
      if(u<.42){                                                                   /* drift in to Stanley */
        var k=sm(u/.42),x0=narrow?sx+f.side*reach*(.75+.3*Math.abs(f.j)):sx-reach*(1.05+.35*Math.abs(f.j)),y0=narrow?sy+f.j*a.height*.7-a.height*.15:sy+f.j*a.height*.6;
        x=x0+(sx-x0)*k;y=y0+(sy-y0)*k;o=Math.min(seg(u,0,.06),1-seg(u,.36,.42));s=.75+.25*k;
      }else if(f.stage===0){o=0;x=sx;y=sy}
      else{                                                                        /* along the arrow to the store */
        var k2=sm((u-.42)/.5),ax=narrow?q.left-rr.left+q.width/2:q.left-rr.left,ay=narrow?q.top-rr.top:q.top-rr.top+q.height/2;   /* from the start of the arrow */
        x=ax+(cx-ax)*k2;y=ay+(cy-ay)*k2;
        o=Math.min(seg(k2,0,.1),f.stage===2?1-seg(k2,.9,.97):1-seg(k2,.6,.7));
        if(f.stage===2&&k2>.95&&!f.done){f.done=true;pop()}
        if(u>.92)o=0;
      }
      f.el.style.opacity=cl(o).toFixed(3);f.el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) scale('+s.toFixed(3)+')';
    });
  }
  var on=false;function loop(t){if(!on)return;frame(t);requestAnimationFrame(loop)}
  new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!on){on=true;requestAnimationFrame(loop)}on=v},{rootMargin:'10% 0px'}).observe(sec);
})();
