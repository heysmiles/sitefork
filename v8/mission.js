/* Our Mission page.
   1. Header: it slides away once you start reading and comes back at the top of the page; the phone menu
      and the Products menu work as on the homepage.
   2. The manifesto lights up as you read. Only its first line is lit to begin with; once that line reaches the
      middle of the screen the light runs through the rest in step with the scroll, reaching the last word as
      you reach the bottom.
      A word's place along its line counts too, so the light sweeps left to right through each line.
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
      var s=d.createElement('span');s.className='w';s.textContent=t;p.appendChild(s);words.push({el:s,end:end,first:p===paras[0],at:0});
    });
  });
  var lineH=40,from=0,to=1,start=0;
  function measure(){
    var col=d.querySelector('.ms-col'),cr=col.getBoundingClientRect(),cx=cr.left,cw=cr.width||1,sy=scrollY;
    words.forEach(function(w){var r=w.el.getBoundingClientRect();w.at=r.top+sy+r.height/2+((r.left-cx)/cw)*r.height*1.4;});
    var p=paras[0];if(p)lineH=parseFloat(getComputedStyle(p).lineHeight)||40;
    /* the light starts just past the first line and ends just past the last word */
    var firsts=words.filter(function(w){return w.first});
    var next=words[firsts.length];from=next?next.at-lineH*1.6*.55:0;   /* the band's leading edge sits just short of line 2 */
    to=words.length?words[words.length-1].at+lineH*1.2:1;
    /* the sweep starts once the manifesto's first line has scrolled up to the middle of the screen */
    start=words.length?Math.max(0,words[0].at-innerHeight*.5):0;
  }
  /* the White / Black switch in the header */
  var tbtns=[].slice.call(d.querySelectorAll('.ms-toggle button')),meta=d.querySelector('meta[name="theme-color"]');
  function setTheme(t,keep){root.setAttribute('data-theme',t);tbtns.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-t')===t)});
    if(meta)meta.setAttribute('content',t==='dark'?'#0B0B0B':'#FFF7EA');if(keep){try{localStorage.setItem('ms-theme',t)}catch(e){}}}
  setTheme(root.getAttribute('data-theme')==='dark'?'dark':'light',false);
  tbtns.forEach(function(b){b.addEventListener('click',function(){setTheme(b.getAttribute('data-t'),true)})});
  var last=-1;
  function paint(){
    var max=Math.max(start+1,root.scrollHeight-innerHeight),line=from+(to-from)*cl((scrollY-start)/(max-start)),band=lineH*1.6;
    for(var i=0;i<words.length;i++){
      var w=words[i],t=(still||w.first)?1:cl((line-w.at)/band+.5),a=(w.end?.2:.14)+(1-(w.end?.2:.14))*t;
      if(w.k!==Math.round(a*100)){w.k=Math.round(a*100);w.el.style.color=w.end?'rgba(var(--me),'+a.toFixed(2)+')':'rgba(var(--mw),'+a.toFixed(2)+')'}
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
    nav.classList.toggle('away',scrollY>60&&!menu.classList.contains('open'));   /* hidden while reading, back at the top */
    if(scrollY!==last){last=scrollY;paint()}
  }
  /* The mission line: two lines, always. Size the type so the longer line fills the column, capped at 112px. */
  var top=d.querySelector('.ms-top h1');
  function fitTop(){
    if(!top)return;var lines=top.querySelectorAll('.ln'),box=top.parentNode.clientWidth;if(!box||!lines.length)return;
    top.style.fontSize='100px';var widest=0;
    for(var i=0;i<lines.length;i++){var r=d.createRange();r.selectNodeContents(lines[i]);widest=Math.max(widest,r.getBoundingClientRect().width)}
    if(widest)top.style.fontSize=Math.min(112,Math.floor(100*box*.98/widest))+'px';
  }
  function remeasure(){fitTop();measure();last=-1;frame()}
  addEventListener('scroll',frame,{passive:true});
  addEventListener('resize',remeasure);
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(remeasure);
  addEventListener('load',remeasure);
  remeasure();
})();
