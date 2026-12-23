/* V8 hero, after the reference: words centred in the left half, a tilted reel of three photos on the right, a purple sky. */
(function(){
  /* the scene's 1920x1080 stage is scaled to cover its section (the old hero script used to do this) */
  var eh=document.getElementById('hero'),stage=document.getElementById('stage');
  if(eh&&stage){var fit=function(){var s=Math.max(eh.clientWidth/1920,eh.clientHeight/1080);stage.style.transform='translate(-50%,-50%) scale('+s+')'};addEventListener('resize',fit);fit()}
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  eh=document.getElementById('h8s')||eh;      /* from here on, sizes come from the hero section itself */

  /* the title: two centred lines, made as large as the left half allows whatever font has loaded */
  var ht=document.getElementById('h8-h'),hc=document.getElementById('h8-copy');
  function fitTitle(){if(!ht)return;var W=eh.clientWidth,H=eh.clientHeight,wide=W>900||matchMedia("(max-height:520px) and (orientation:landscape)").matches,cs0=getComputedStyle(ht.parentNode),avail=ht.parentNode.clientWidth-parseFloat(cs0.paddingLeft)-parseFloat(cs0.paddingRight);
    ht.style.fontSize='100px';var mw=1;[].forEach.call(ht.querySelectorAll('.ln'),function(l){mw=Math.max(mw,l.getBoundingClientRect().width)});
    ht.style.fontSize=Math.min(100*avail*(wide?1.13:1)/mw,H*(wide?.205:.098),wide?240:88).toFixed(1)+'px'}
  fitTitle();addEventListener('resize',fitTitle);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitTitle);

  /* The reel. Three places: up (tilted, dim, running off the top), mid (bright, nearly straight), down (tilted, dim, running
     off the bottom). Every few seconds each photo moves up one place; the one leaving the top goes off the screen and
     comes back in from the bottom. A dim photo can be clicked to bring it to the middle. */
  var ring=document.getElementById('h8-ring'),sky=document.getElementById('h8-sky');if(!ring)return;
  var cs=[].slice.call(ring.querySelectorAll('.h8-ph')),N=cs.length,T=5200,tm=0,slot=[1,2,0];   /* card -> 0 up, 1 mid, 2 down */
  var geo={};
  function measure(){var W=eh.clientWidth,H=eh.clientHeight,wide=W>900||matchMedia("(max-height:520px) and (orientation:landscape)").matches,s=Math.min(H*.4,W*.25);
    if(!wide){
      var start=hc.querySelector(".btn").getBoundingClientRect().bottom-eh.getBoundingClientRect().top;
      s=Math.min(W*.57,(H-start-60)*.72);
      geo={s:s,x:W/2,y:(start+H)/2-10,wide:false};
      ring.style.setProperty('--cw',Math.round(s)+'px');
      return;
    }
    geo={s:s,x:W*.75,y:H*.49,wide:wide,H:H};ring.style.setProperty('--cw',Math.round(s)+'px')}
  function pose(k){var g=geo,s=g.s,st=1.06*s*4/3;   /* where a place is: x, y, tilt, opacity, brightness */
    if(!g.wide)return [g.x+(k-1)*s*1.09,g.y,(k-1)*3,k===1?1:k===0||k===2?.68:0,k===1?1:.72];
    return k===1?[g.x,g.y,-1.2,1,1]:k===0?[g.x-s*.12,g.y-st,6.5,g.wide?.55:0,.5]:k===2?[g.x+s*.16,g.y+st,-7,.6,.55]:k===-1?[g.x-s*.2,g.y-2.3*st,12,0,.4]:[g.x+s*.26,g.y+2.3*st,-12,0,.4]}
  function put(e,k,instant){var p=pose(k);if(instant){e.style.transition='none'}
    e.style.transform='translate3d('+p[0].toFixed(1)+'px,'+p[1].toFixed(1)+'px,0) rotate('+p[2]+'deg)';e.style.opacity=p[3];e.style.filter='brightness('+p[4]+')';
    e.style.zIndex=k===1?3:2;e.classList.toggle('mid',k===1);if(instant){e.offsetWidth;e.style.transition=''}}
  function layout(instant){for(var i=0;i<N;i++)put(cs[i],slot[i],instant)}
  function advance(){for(var i=0;i<N;i++){(function(e,i){
      if(slot[i]===0){slot[i]=2;put(e,-1);setTimeout(function(){put(e,3,true);put(e,2)},560)}   /* off the top, then in from the bottom */
      else{slot[i]-=1;put(e,slot[i])}})(cs[i],i)}}
  function arm(){clearTimeout(tm);if(still||document.hidden)return;tm=setTimeout(function(){advance();arm()},T)}
  cs.forEach(function(c,i){c.addEventListener('click',function(){if(slot[i]===2){advance();arm()}else if(slot[i]===0){advance();setTimeout(advance,650);arm()}})});
  document.addEventListener('visibilitychange',arm);addEventListener('resize',function(){measure();layout(true)});
  measure();layout(true);arm();if(document.fonts)document.fonts.ready.then(function(){measure();layout(true)});
})();
