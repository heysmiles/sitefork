(function(){
  var SLUG='handoff';
  document.addEventListener('click',function(e){if(e.target.closest('a[href="#"]'))e.preventDefault()});

  /* Rolling word. One word every PERIOD ms; the last ROLL ms of each period is the turn. */
  var WORDS=['business','audience','brand','future','way'],PERIOD=1908.33,ROLL=780;
  var rot=document.getElementById('rot');rot.textContent='';
  var faces=WORDS.map(function(w){var s=document.createElement('span');s.className='face';
    s.textContent=w;
    rot.appendChild(s);return s});
  function ease(p){return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2}
  function place(el,deg,o){el.style.opacity=o;el.style.transform='perspective(900px) translateX(-50%) translateZ(-.44em) rotateX('+deg+'deg) translateZ(.44em)'}
  function render(t){
    var k=Math.floor(t/PERIOD),u=t-k*PERIOD,p=u<PERIOD-ROLL?0:ease((u-(PERIOD-ROLL))/ROLL);
    var cur=k%WORDS.length,nxt=(k+1)%WORDS.length;
    faces.forEach(function(f,i){
      if(i===cur)place(f,-90*p,Math.pow(1-p,1.6));
      else if(i===nxt&&p>0)place(f,90*(1-p),Math.pow(p,1.6));
      else f.style.opacity=0;
    });
  }
  var auto=!window.matchMedia('(prefers-reduced-motion: reduce)').matches,t0=performance.now();

  /* Rotating world, carried over from the "Stan hero: rotating world" draft. PLATE.limb and LOOK.scale align
     the mask to the rim in earth_draft.mp4: change them only if the video file changes. */
  var PLATE={src:'earth_hd.mp4',w:854,h:480,limb:{cx:408.5,cy:1490.5,r:1365}};
  var LOOK={apexY:490,scale:2.385,wordmarkWidth:1240,wordmarkSink:.20,limbFeather:5,crossfade:2.5};
  var LOOP=9541.67; /* video length minus crossfade, in ms: the background repeats on this */
  var hero=document.querySelector('.hero'),stage=document.getElementById('stage');
  function fit(){var s=Math.max(hero.clientWidth/1920,hero.clientHeight/1080);stage.style.transform='translate(-50%,-50%) scale('+s+')'}
  addEventListener('resize',fit);fit();
  var S=LOOK.scale,plateX=960-PLATE.limb.cx*S,plateY=LOOK.apexY-(PLATE.limb.cy-PLATE.limb.r)*S;
  var L={cx:960,cy:plateY+PLATE.limb.cy*S,r:PLATE.limb.r*S};
  var earth=document.getElementById('earth');
  var mask='radial-gradient(circle '+(L.r+LOOK.limbFeather)+'px at '+L.cx+'px '+L.cy+'px,#000 '+L.r+'px,transparent '+(L.r+LOOK.limbFeather)+'px)';
  earth.style.webkitMaskImage=mask;earth.style.maskImage=mask;
  function makePlate(){var el=document.createElement('video');el.className='plate';el.muted=true;el.playsInline=true;el.preload='auto';
    el.style.left=plateX+'px';el.style.top=plateY+'px';el.style.width=PLATE.w*S+'px';el.style.height=PLATE.h*S+'px';earth.appendChild(el);return el}
  var front=makePlate(),back=makePlate();back.style.opacity=0;
  function plates(){ /* B fades in over A's last crossfade seconds, then they swap */
    var d=front.duration,cf=LOOK.crossfade;
    if(d&&front.currentTime>d-cf){
      if(back.paused){back.currentTime=0;back.play().catch(function(){})}
      var x=(front.currentTime-(d-cf))/cf;back.style.opacity=Math.min(1,x);
      if(x>=1||front.ended){front.pause();front.style.opacity=0;back.style.zIndex=1;front.style.zIndex=0;var sw=front;front=back;back=sw;front.style.opacity=1}
    }
    /* watchdog: whatever happens, the front player keeps running */
    if(front.src&&(front.ended||(front.paused&&front.readyState>1))){if(front.ended)front.currentTime=0;front.play().catch(function(){})}
  }
  function startPlates(src){front.src=src;back.src=src;if(auto)front.play().catch(function(){})}
  var bw=document.getElementById('bigword'),bwW=LOOK.wordmarkWidth,bwH=bwW*1426/3849;
  bw.style.width=bwW+'px';bw.style.left=(960-bwW/2)+'px';bw.style.top=(LOOK.apexY+bwH*LOOK.wordmarkSink-bwH)+'px';
  (function atmosphere(){
    var g=document.getElementById('atmo').getContext('2d');
    function ring(inner,outer,stops,comp){var grad=g.createRadialGradient(L.cx,L.cy,inner,L.cx,L.cy,outer);
      stops.forEach(function(s){grad.addColorStop(s[0],s[1])});g.globalCompositeOperation=comp;g.fillStyle=grad;
      g.beginPath();g.arc(L.cx,L.cy,outer,0,Math.PI*2);g.arc(L.cx,L.cy,inner,0,Math.PI*2,true);g.fill()}
    ring(L.r-140,L.r,[[0,'rgba(72,60,200,0)'],[.7,'rgba(72,60,200,.10)'],[1,'rgba(102,90,235,.30)']],'source-over');
    ring(L.r,L.r+170,[[0,'rgba(122,110,255,.50)'],[.10,'rgba(98,85,240,.26)'],[.4,'rgba(73,60,210,.09)'],[1,'rgba(52,40,180,0)']],'source-over');
    ring(L.r-8,L.r+10,[[0,'rgba(168,160,255,0)'],[.45,'rgba(205,200,255,.28)'],[.6,'rgba(182,175,255,.14)'],[1,'rgba(122,110,255,0)']],'lighter');
  })();
  var sg=document.getElementById('stars').getContext('2d'),seed=7,starList=[];
  function rnd(){return (seed=(seed*16807)%2147483647)/2147483647}
  for(var i=0;i<700;i++){var big=rnd()<.06;
    starList.push({x:rnd()*1920,y:rnd()*1080,r:big?.9+rnd()*.9:.35+rnd()*.6,b:.5+rnd()*.5,tw:rnd()<.45,
      sp:(1+Math.floor(rnd()*3))*6.2832/(LOOP/1000),ph:rnd()*6.28,hue:rnd()<.25?'209,205,255':'255,255,255'})} /* twinkle speeds divide the loop evenly */
  /* Pointer: only the stars near it move. They are carried a short way in the direction the cursor
     is travelling, as if brushed, then settle back. The rest of the sky stays still, and nothing is
     pushed outward, enlarged or brightened. */
  var ptr={x:-9999,y:-9999,vx:0,vy:0,on:false},starCv=document.getElementById('stars');
  addEventListener('pointermove',function(e){var r=starCv.getBoundingClientRect();if(!r.width)return;
    var x=(e.clientX-r.left)/r.width*1920,y=(e.clientY-r.top)/r.height*1080;
    if(ptr.on){ptr.vx+=x-ptr.x;ptr.vy+=y-ptr.y}
    ptr.x=x;ptr.y=y;ptr.on=e.clientY<hero.getBoundingClientRect().bottom},{passive:true});
  document.addEventListener('pointerleave',function(){ptr.on=false});
  function stars(t){sg.clearRect(0,0,1920,1080);
    var R=230,vx=Math.max(-60,Math.min(60,ptr.vx)),vy=Math.max(-60,Math.min(60,ptr.vy));ptr.vx*=.78;ptr.vy*=.78;
    starList.forEach(function(s){var a=s.tw?s.b*(.55+.45*Math.sin(t/1000*s.sp+s.ph)):s.b;
      s.ox=s.ox||0;s.oy=s.oy||0;
      if(ptr.on){var dx=s.x+s.ox-ptr.x,dy=s.y+s.oy-ptr.y,d2=dx*dx+dy*dy;
        if(d2<R*R){var f=1-Math.sqrt(d2)/R;f=f*f*.11;s.ox+=vx*f;s.oy+=vy*f}}
      s.ox*=.955;s.oy*=.955;
      var X=s.x+s.ox,Y=s.y+s.oy;
      sg.fillStyle='rgba('+s.hue+','+a+')';sg.beginPath();sg.arc(X,Y,s.r,0,6.283);sg.fill();
      if(s.r>1.1){sg.fillStyle='rgba('+s.hue+','+a*.12+')';sg.beginPath();sg.arc(X,Y,s.r*3.2,0,6.283);sg.fill()}})}
  var gg=document.getElementById('grain').getContext('2d'),grains=[],gs=11,gk=-1;
  for(var f=0;f<8;f++){var im=gg.createImageData(960,540),dd=im.data;
    for(var j=0;j<dd.length;j+=4){gs=(gs*16807)%2147483647;dd[j]=dd[j+1]=dd[j+2]=gs&255;dd[j+3]=255}grains.push(im)}
  function grain(t){var k=((Math.floor(t/1000*24)%8)+8)%8;if(k!==gk){gg.putImageData(grains[k],0,0);gk=k}}
  function frame(t){render(t);stars(t);grain(t)}

  /* The frame clock can start a hair before t0, so clamp it; and no single layer may stop the loop. */
  function tick(now){if(!auto)return;requestAnimationFrame(tick);var t=Math.max(0,now-t0);
    try{frame(t)}catch(e){}try{plates()}catch(e){}}
  frame(0);
  fetch(PLATE.src).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){return URL.createObjectURL(b)})
    .catch(function(){return PLATE.src}).then(startPlates);
  if(auto)requestAnimationFrame(tick);
  window.__hero={render:frame,stop:function(){auto=false},LOOP:LOOP};

})();
