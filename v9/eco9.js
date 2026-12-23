/* V9 graphic: the scroll plays the story. p runs 0 -> 1 while the section is held on screen.
   Stanley and the Stan Store coin each ride a tilted ring around the phone; a body on the far half of its ring
   is drawn behind the phone and slightly smaller. The numbers are illustrative, not customer data. */
(function(){
  var sec=document.getElementById('eco9');if(!sec)return;
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!still)sec.classList.add('e9-live');
  var stage=sec.querySelector('.o9-stage'),rxEl=sec.querySelector('.o9-rx'),st=sec.querySelector('.o9-stanley'),coin=sec.querySelector('.o9-coin'),
      capL=sec.querySelector('.o9-cap-l'),capR=sec.querySelector('.o9-cap-r'),fol=document.getElementById('o9-fol'),views=document.getElementById('o9-views'),
      toasts=[].slice.call(sec.querySelectorAll('.o9-toasts p')),S=sec.style,last=-1;
  var tags=[].slice.call(sec.querySelectorAll('.e9-stats li')).map(function(li){var b=li.querySelector('b');
    return {li:li,at:+li.dataset.at,b:b,to:b?+b.dataset.to:0,pre:b?b.dataset.pre:'',shown:null}});
  function cl(x){return x<0?0:x>1?1:x}function seg(p,a,b){return cl((p-a)/(b-a))}
  function ease(x){return 1-Math.pow(1-x,3)}function sm(x){x=cl(x);return x*x*(3-2*x)}
  function fmt(n){return Math.round(n).toLocaleString('en-US')}
  function at(deg,tilt,Rx){var a=deg*Math.PI/180,t=tilt*Math.PI/180,x=Rx*Math.cos(a),y=Rx*.24*Math.sin(a);
    return {x:x*Math.cos(t)-y*Math.sin(t),y:x*Math.sin(t)+y*Math.cos(t),d:Math.sin(a)}}
  function place(el,q,o){el.style.opacity=o.toFixed(3);el.style.zIndex=q.d>=0?5:2;
    el.style.transform='translate(calc(-50% + '+q.x.toFixed(1)+'px),calc(-50% + '+q.y.toFixed(1)+'px)) scale('+(1+.17*q.d).toFixed(3)+')'}
  function draw(force){
    var r=sec.getBoundingClientRect(),run=r.height-innerHeight,p=still?1:(run>0?cl(-r.top/run):1);
    if(!force&&Math.abs(p-last)<.0004)return;last=p;
    var Rx=rxEl.offsetWidth,H=stage.clientHeight,W=stage.clientWidth,narrow=innerWidth<=760;
    S.setProperty('--o-ph',sm(seg(p,0,.08)).toFixed(3));
    S.setProperty('--o-ring',seg(p,.08,.14).toFixed(3));S.setProperty('--o-ring2',seg(p,.52,.58).toFixed(3));
    /* Stanley: one and a half turns, coming to rest on the left */
    var sq=at(sm(seg(p,.10,.36))*540,9,Rx);place(st,sq,seg(p,.10,.14));
    /* Stan Store: appears behind the phone, a turn and a quarter, coming to rest on the right */
    var cq=at(270+sm(seg(p,.54,.74))*450,-9,Rx);place(coin,cq,seg(p,.54,.58));
    if(!narrow){
      var rs=at(180,9,Rx),rc=at(0,-9,Rx),sh=st.offsetHeight,cy=H*.46;
      capL.style.left=(W/2+rs.x)+'px';capL.style.top=(cy+rs.y+sh*.56)+'px';
      capR.style.left=(W/2+rc.x)+'px';capR.style.top=(cy+rc.y+sh*.56)+'px';
    }else{capL.style.left=capL.style.top=capR.style.left=capR.style.top=''}
    capL.style.setProperty('--o',sm(seg(p,.33,.39)).toFixed(3));capR.style.setProperty('--o',sm(seg(p,.72,.78)).toFixed(3));
    /* Stanley studies the post, then the audience climbs */
    S.setProperty('--scan',seg(p,.34,.45).toFixed(3));S.setProperty('--o-scan',Math.min(seg(p,.34,.36),1-seg(p,.44,.46)).toFixed(3));
    S.setProperty('--o-bars',ease(seg(p,.40,.47)).toFixed(3));
    S.setProperty('--o-note',Math.min(seg(p,.33,.36),1-seg(p,.47,.50)).toFixed(3));
    fol.textContent=fmt(12480+1930*ease(seg(p,.46,.60)));
    views.textContent=(3.1+45.1*ease(seg(p,.44,.60))).toFixed(1)+'K';
    /* the phone becomes the store and sales land */
    S.setProperty('--o-shop',sm(seg(p,.70,.77)).toFixed(3));
    toasts.forEach(function(t,i){t.style.setProperty('--o',sm(seg(p,.79+i*.06,.84+i*.06)).toFixed(3))});
    tags.forEach(function(t){
      t.li.style.setProperty('--o',sm(seg(p,t.at,t.at+.06)).toFixed(3));
      if(t.b){var v=fmt(t.to*ease(seg(p,t.at+.02,t.at+.17)));if(v!==t.shown){t.shown=v;t.b.textContent=t.pre+v}}
    });
  }
  var on=false;function loop(){if(!on)return;draw();requestAnimationFrame(loop)}
  if(!still)new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!on){on=true;requestAnimationFrame(loop)}on=v},{rootMargin:'20% 0px'}).observe(sec);
  draw(true);addEventListener('resize',function(){draw(true)});addEventListener('load',function(){draw(true)});
})();
