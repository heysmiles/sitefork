/* V11 graphic: dots travel one way along the line, from Stanley to Stan Store, one after another.
   When it reaches Stan Store, the coin nudges and a few dollar signs rise off it. */
window.__g11=0;window.__o11=[];
function e11graphic(){
  var gen=window.__g11;
  var sec=document.getElementById('eco11');if(!sec)return;
  var line=sec.querySelector('.e11-line'),dot=sec.querySelector('.e11-dot'),stan=sec.querySelector('.e11-stanley .e11-art img'),
      coinArt=sec.querySelector('.e11-store .e11-art'),coin=coinArt.querySelector('img');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var GO=1900,GAP=1900,LAP=GO+GAP,t=0,prev=0,on=false,raf=0,fired=false;
  function ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  function bump(el){el.classList.add('hit');setTimeout(function(){el.classList.remove('hit')},110)}
  var AMT=['+$29','+$149','+$49','+$79','+$19','+$299'],ai=0;
  var OPT=window.OPT||{},IC={mail:'<svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2.6"/><path d="m4 7.5 8 6 8-6"/></svg>',
    cal:'<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2.6"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m9.3 15 2 2 3.6-3.8"/></svg>',
    usd:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M14.8 9.3c-.5-1-1.5-1.5-2.8-1.5-1.7 0-2.9.8-2.9 2.1 0 3 5.9 1.3 5.9 4.3 0 1.3-1.3 2.1-3 2.1-1.4 0-2.6-.6-3.1-1.7M12 6v1.8M12 16.3V18"/></svg>'},
    SALE=['$149','$299','$79'],land=0;
  IC.dm='<svg viewBox="0 0 24 24"><path d="M20.5 3.5 3.6 10.2c-.6.2-.6 1 0 1.2l6.2 2.2 2.2 6.2c.2.6 1 .6 1.2 0z"/><path d="m9.8 13.6 4.7-4.7"/></svg>';
  var OTHER=[{t:'Email captured',ic:IC.mail},{t:'Client booked',ic:IC.cal},{t:'DM sent',ic:IC.dm}],
      SLOTS=[[0,-1,1],[-1,1,0],[1,0,-1]];   /* 0 = top middle, -1 = left, 1 = right */
  /* what one bubble shows, by option: icon + text (the sale is just its amount), text only, icons only, or dollar amounts */
  function pill(it){
    var m=OPT.pill||'icon';if(m==='money')return AMT[ai++%AMT.length];
    if(m==='text')return it.t;if(m==='icononly')return it.ic||IC.usd;return (it.ic||'')+'<span>'+it.t+'</span>'}
  function money(){
    /* each landing: a sale and two other outcomes, one at a time, three quarters of a second apart. The sale amount,
       the pair of outcomes and where each one sits all rotate from landing to landing, so no two look the same.
       Each bubble fades in, holds so it can be read, and lasts the same 2.7 seconds. */
    var h=coinArt.offsetHeight,L=land++,items=[{t:SALE[L%3],ic:''},OTHER[L%3],OTHER[(L+1)%3]],slots=SLOTS[L%3];
    items.forEach(function(it,n){
      var s=slots[n],b=document.createElement('b');b.innerHTML=pill(it);coinArt.appendChild(b);
      var jx=(Math.random()-.5)*.08,x0=h*s*.16,y0=-h*(.36-Math.abs(s)*.05),x1=h*(s*(((OPT.pill||'icon')==='text'||(OPT.pill||'icon')==='icon')?.78:.5)+jx),y1=-h*((s?.62:.76)+Math.random()*.05);
      var an=b.animate([{transform:'translate(-50%,-50%) translate('+x0+'px,'+y0+'px) scale(.6)',opacity:0},
        {transform:'translate(-50%,-50%) translate('+(x0+(x1-x0)*.45)+'px,'+(y0+(y1-y0)*.45)+'px) scale(1)',opacity:1,offset:.3},
        {transform:'translate(-50%,-50%) translate('+(x0+(x1-x0)*.82)+'px,'+(y0+(y1-y0)*.82)+'px) scale(1)',opacity:1,offset:.8},
        {transform:'translate(-50%,-50%) translate('+x1+'px,'+y1+'px) scale(.96)',opacity:0}],
        {duration:2700,delay:n*750,easing:'cubic-bezier(.25,.6,.3,1)',fill:'both'});
      an.onfinish=function(){b.remove()};
    });
  }
  function frame(ms){
    if(gen!==window.__g11)return;
    if(!on){raf=0;return}raf=requestAnimationFrame(frame);
    var dt=prev?Math.min(60,ms-prev):0;prev=ms;t=(t+dt)%LAP;
    /* one direction only: a dot leaves Stanley, crosses to Stan Store, lands, and the next one sets off */
    var u=Math.min(1,t/GO),k=ease(u),o=Math.min(1,u/.14)*Math.min(1,(1-u)/.07+ (t>=GO?0:0));
    if(t>=GO)o=0;
    if(t<dt+1&&dt){fired=false}
    line.style.setProperty('--k',k.toFixed(4));line.style.setProperty('--o',o.toFixed(3));dot.style.setProperty('--s',(1+.3*Math.max(0,(u-.9)/.1)).toFixed(3));
    if(u>=.97&&!fired){fired=true;bump(coin);money()}
  }
  var io=new IntersectionObserver(function(e){on=e[0].isIntersecting;if(on&&!raf){prev=0;raf=requestAnimationFrame(frame)}},{threshold:.15});io.observe(sec);window.__o11.push(io);
}

/* proof numbers: odometers, as in V7. Each jumps up every two or three seconds; the digits that change roll together.
   NOT live figures: the dollar figure starts a little above $825,000,000 and the views figure from a placeholder total.
   With the roll-up on, each number starts in the hundreds of millions and rolls up to its current value when the band first scrolls into view. */
function e11counter(){
  var gen=window.__g11;
  var OPT=window.OPT||{spin:true},STEPS=4,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fmt(n){return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
  function make(el,pre,v0,lo,hi){
    if(!el)return null;var g={el:el,v:v0,pre:pre,from:Math.max(1e8,Math.floor(v0*.5/1e8)*1e8),cols:[],next:0,ready:!OPT.spin};
    var txt=pre+fmt(v0);el.textContent='';
    for(var i=0;i<txt.length;i++){var ch=txt.charAt(i);
      if(ch<'0'||ch>'9'){var sp=document.createElement('span');sp.className='od-s';sp.textContent=ch;el.appendChild(sp);continue}
      var col=document.createElement('span'),strip=document.createElement('span');col.className='od';strip.className='od-i';
      for(var k=0;k<=STEPS;k++){var c=document.createElement('i');c.textContent=ch;strip.appendChild(c)}
      col.appendChild(strip);el.appendChild(col);g.cols.push({strip:strip,d:+ch})}
    g.lo=lo;g.hi=hi;return g}
  function roll(g,nv){
    var ds=String(nv),moved=[];if(ds.length!==g.cols.length)return;
    for(var i=0;i<ds.length;i++){var o=g.cols[i],n=+ds.charAt(i);if(n===o.d)continue;
      var cells=o.strip.children;cells[0].textContent=o.d;cells[STEPS].textContent=n;
      for(var k=1;k<STEPS;k++)cells[k].textContent=(o.d+k*3+i)%10;
      o.strip.style.transition='none';o.strip.style.transform='translateY(0)';o.d=n;moved.push(o)}
    g.v=nv;if(!moved.length)return;void g.el.offsetWidth;
    moved.forEach(function(o){o.strip.style.transition='transform 640ms cubic-bezier(.3,.7,.2,1)';o.strip.style.transform='translateY(-'+STEPS+'em)'});
  }
  function spinUp(g,delay){
    /* the number is already in the hundreds of millions when it comes into view, then rolls up fast to where it
       stands today, slowing as it arrives; after that the reels are rebuilt and it goes back to ticking */
    var pre=g.pre,to=g.v,from=g.from,D=2000,t0=0,el=g.el;el.textContent=pre+fmt(from);
    function f(ms){
      if(gen!==window.__g11)return;if(!t0)t0=ms+delay;
      var x=Math.max(0,Math.min(1,(ms-t0)/D)),e=x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
      if(x<1){el.textContent=pre+fmt(from+(to-from)*e);requestAnimationFrame(f);return}
      var txt=pre+fmt(to);el.textContent='';g.cols=[];
      for(var i=0;i<txt.length;i++){var ch=txt.charAt(i);
        if(ch<'0'||ch>'9'){var sp=document.createElement('span');sp.className='od-s';sp.textContent=ch;el.appendChild(sp);continue}
        var col=document.createElement('span'),strip=document.createElement('span');col.className='od';strip.className='od-i';
        for(var q=0;q<=STEPS;q++){var c=document.createElement('i');c.textContent=ch;strip.appendChild(c)}
        col.appendChild(strip);el.appendChild(col);g.cols.push({strip:strip,d:+ch})}
      g.ready=true;g.next=performance.now()+1500;
    }
    requestAnimationFrame(f);
  }
  var gs=[make(document.getElementById('p11-imp'),'',1223000000+Math.floor((Date.now()/1000%86400)*90),12000,90000),
          make(document.getElementById('p11-gmv'),'$',Math.floor(825e6+(Date.now()/1000%86400)*10),1000,4800)].filter(Boolean);
  if(still||!window.IntersectionObserver)return;
  var on=false,spun=false,band=document.querySelector('.p11');
  if(OPT.spin)gs.forEach(function(g){g.el.textContent=g.pre+fmt(g.from)});
  var io=new IntersectionObserver(function(e){on=e[0].isIntersecting;
    if(on&&OPT.spin&&!spun){spun=true;gs.forEach(function(g,i){spinUp(g,0)})}},{threshold:OPT.spin?.7:.35});io.observe(band);window.__o11.push(io);
  (function loop(){if(gen!==window.__g11)return;var now=performance.now();
    if(on&&!document.hidden)gs.forEach(function(g){if(!g.ready||now<g.next)return;
      if(g.next)roll(g,g.v+Math.round(g.lo+Math.random()*(g.hi-g.lo)));g.next=now+1500+Math.random()*1300});
    setTimeout(loop,120)})();
}
/* (re)start both parts; opts.js calls this again whenever an option changes */
window.E11init=function(){window.__g11++;window.__o11.forEach(function(o){o.disconnect()});window.__o11=[];e11graphic();e11counter()};
if(!document.querySelector('script[src^="opts.js"]'))window.E11init();
