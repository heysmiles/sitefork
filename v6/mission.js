/* Our Mission page.
   1. Header: the bar turns into the pill once you scroll; the phone menu and the Products menu work as on the homepage.
   2. The letter lights up as you read: every word starts faint and turns solid as it passes the reading line
      (a little above the middle of the screen). Its place along the line counts too, so the light sweeps
      left to right through each line instead of a whole line switching on at once.
   3. The signatures draw in, left to right, once the sign-off is on screen. */
(function(){
  var d=document,root=d.documentElement;
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function cl(v){return v<0?0:v>1?1:v}

  /* ---- 1. Header ---- */
  var nav=d.querySelector('.nav'),menu=d.getElementById('menu'),mbtn=d.getElementById('menu-btn');
  function setMenu(open){menu.classList.toggle('open',open);mbtn.setAttribute('aria-expanded',open);mbtn.firstChild.textContent=open?'Close':'Menu';root.style.overflow=open?'hidden':''}
  mbtn.addEventListener('click',function(){setMenu(!menu.classList.contains('open'))});
  menu.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);mbtn.focus()}});
  (function(){
    var p=d.getElementById('prod');if(!p)return;var btn=p.querySelector('.prod-btn');
    function set(on){p.classList.toggle('open',on);btn.setAttribute('aria-expanded',on)}
    btn.addEventListener('click',function(e){e.stopPropagation();set(!p.classList.contains('open'))});
    d.addEventListener('click',function(e){if(!p.contains(e.target))set(false)});
    addEventListener('keydown',function(e){if(e.key==='Escape'&&p.classList.contains('open')){set(false);btn.focus()}});
  })();

  /* ---- 2. Words ---- */
  var paras=[].slice.call(d.querySelectorAll('.ms-col p')),words=[];
  paras.forEach(function(p){
    var end=p.classList.contains('ms-end'),parts=p.textContent.split(/(\s+)/);p.textContent='';
    parts.forEach(function(t){
      if(!t)return;
      if(/^\s+$/.test(t)){p.appendChild(d.createTextNode(t));return}
      var s=d.createElement('span');s.className='w';s.textContent=t;p.appendChild(s);words.push({el:s,end:end,at:0});
    });
  });
  var lineH=40;
  function measure(){
    var col=d.querySelector('.ms-col'),cr=col.getBoundingClientRect(),cx=cr.left,cw=cr.width||1,sy=scrollY;
    words.forEach(function(w){var r=w.el.getBoundingClientRect();w.at=r.top+sy+r.height/2+((r.left-cx)/cw)*r.height*1.4;});
    var p=paras[0];if(p)lineH=parseFloat(getComputedStyle(p).lineHeight)||40;
  }
  var last=-1;
  function paint(){
    var line=scrollY+innerHeight*.62,band=lineH*1.6;   /* words this far before the line are fully lit; a band fades in */
    for(var i=0;i<words.length;i++){
      var w=words[i],t=still?1:cl((line-w.at)/band+.5),a=(w.end?.16:.13)+(1-(w.end?.16:.13))*t;
      if(w.k!==Math.round(a*100)){w.k=Math.round(a*100);w.el.style.color=w.end?'rgba(99,85,255,'+a.toFixed(2)+')':'rgba(11,11,11,'+a.toFixed(2)+')'}
    }
  }

  /* ---- 3. Signatures ---- */
  var sign=d.querySelector('.ms-sign');
  if('IntersectionObserver' in window&&!still){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){sign.classList.add('in');io.disconnect()}})},{rootMargin:'0px 0px -18% 0px'});
    io.observe(sign);
  }else sign.classList.add('in');

  function frame(){
    nav.classList.toggle('pill',scrollY>60);
    if(scrollY!==last){last=scrollY;paint()}
  }
  function remeasure(){measure();last=-1;frame()}
  addEventListener('scroll',frame,{passive:true});
  addEventListener('resize',remeasure);
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(remeasure);
  addEventListener('load',remeasure);
  remeasure();
})();
