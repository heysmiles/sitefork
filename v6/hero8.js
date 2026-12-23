(function(){
  var eh=document.getElementById('h8s');
  var ht=document.getElementById('h8-h'),hc=document.getElementById('h8-copy');
  function fitTitle(){if(!ht)return;var W=eh.clientWidth,H=eh.clientHeight,wide=W>900||matchMedia("(max-height:520px) and (orientation:landscape)").matches,cs0=getComputedStyle(ht.parentNode),avail=ht.parentNode.clientWidth-parseFloat(cs0.paddingLeft)-parseFloat(cs0.paddingRight);
    ht.style.fontSize='100px';var mw=1;[].forEach.call(ht.querySelectorAll('.ln'),function(l){mw=Math.max(mw,l.getBoundingClientRect().width)});
    ht.style.fontSize=Math.min(100*avail*(wide?1.13:1)/mw,H*(wide?.205:.098),wide?240:88).toFixed(1)+'px';    if(!wide)eh.style.setProperty('--photo-top',Math.max(H*.32,hc.querySelector('.btn').getBoundingClientRect().bottom-hc.getBoundingClientRect().top-16)+'px')}
  fitTitle();addEventListener('resize',fitTitle);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitTitle);

  const frames = [...eh.querySelectorAll('.h8-ph')];
  const play = eh.querySelector('.hero-play');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, paused = motion.matches, visible = true, timer;
  function show() {
    frames.forEach((frame,i)=>{
      frame.classList.toggle('active',i===index);
      frame.setAttribute('aria-hidden',String(i!==index));
    });
  }
  function schedule(){
    clearTimeout(timer);
    if(paused || document.hidden || !visible) return;
    timer=setTimeout(()=>{
      index=(index+1)%frames.length;
      show();
      schedule();
    },6000);
  }
  function setPaused(value){
    paused=value;
    play.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow');
    play.querySelector('path').setAttribute('d',paused?'M5 3L16 10L5 17Z':'M6 4v12M14 4v12');
    schedule();
  }
  play.onclick=()=>setPaused(!paused);
  motion.addEventListener('change',()=>setPaused(motion.matches));
  document.addEventListener('visibilitychange',schedule);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    schedule();
  }).observe(eh);
  show();
  setPaused(paused);
})();

/* Ecosystem (23 Dec, Charlie): customer wins on the globe, as in V7. A dot pings on the side of the planet facing
   you, a thin line shoots up from it, and a small glass label appears above the globe for a few seconds.
   PLACEHOLDER COPY: these people and numbers are invented examples. Replace with real, cleared customer moments. */
(function(){
  var box=document.querySelector('.alt-box'),world=document.querySelector('.alt-world');if(!box||!world)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var WINS=[[6.5,3.4,"Amara\u2019s post just hit 50K likes"],[35.7,139.7,"Leo just sold a digital product for $299"],[-23.5,-46.6,"Thiago just booked a coaching call"],
    [51.5,-.1,"Imogen just hit 10K followers"],[40.7,-74,"Dev just made his first $1,000"],[34,-118.2,"Marisol just launched her course"],
    [19.4,-99.1,"Ximena just sold out her workshop"],[43.7,-79.4,"Priya\u2019s reel just hit 1M views"],[-33.9,151.2,"Callum just sold a preset pack for $35"],
    [19.1,72.9,"Sam just hit 1,000 subscribers"],[-1.3,36.8,"Grace just sold an ebook for $19"],[52.5,13.4,"Jonas just made his first sale"],
    [48.9,2.35,"Chloe just booked a brand deal"],[37.6,127,"Hana\u2019s post just hit 80K likes"],[14.6,121,"Bea just sold a template for $49"],
    [25.2,55.3,"Layla just opened her store"],[-33.9,18.4,"Noah just sold a course for $149"],[-34.6,-58.4,"Mateo just sold a membership"],
    [-6.2,106.8,"Maya just hit 5K email subscribers"],[59.3,18.1,"Astrid just sold the last seat in her class"],[1.35,103.8,"Zoe\u2019s video just went viral"],
    [41.9,12.5,"Marco\u2019s reel just hit 2M views"],[33.75,-84.4,"Jade just hit 100K followers"]
  ].map(function(w){var la=w[0]*Math.PI/180,lo=w[1]*Math.PI/180;return {v:[Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo)],text:w[2]}});
  var UP=110,cv=document.createElement('canvas'),g=cv.getContext('2d');cv.className='alt-pings';cv.setAttribute('aria-hidden','true');box.appendChild(cv);
  var tags=[0,1].map(function(){var e=document.createElement('div');e.className='ping';e.setAttribute('aria-hidden','true');box.appendChild(e);return {el:e,busy:false}});
  var pings=[],recent=[],nextPing=0,LIFE=4800,visible=false,W=0,H=0,dpr=1;
  function cl(x){return x<0?0:x>1?1:x}function sm(x){x=cl(x);return x*x*(3-2*x)}
  function size(){dpr=Math.min(2,devicePixelRatio||1);W=box.clientWidth;H=box.clientHeight+UP;cv.width=W*dpr;cv.height=H*dpr}
  function on(m,v){return [m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]]}
  function frame(t){
    if(!visible)return;requestAnimationFrame(frame);
    var m=window.__altM;if(!m)return;
    if(W!==box.clientWidth||H!==box.clientHeight+UP)size();
    var br=box.getBoundingClientRect(),wr=world.getBoundingClientRect(),cx=wr.left-br.left+wr.width/2,cy=wr.top-br.top+wr.height/2,R=wr.width/3;
    g.setTransform(dpr,0,0,dpr,0,UP*dpr);g.clearRect(0,-UP,W,H);
    if(t>nextPing&&pings.length<2){
      var free=tags.filter(function(x){return !x.busy})[0],pool=WINS.filter(function(w){return recent.indexOf(w)<0&&on(m,w.v)[2]>.5});
      if(free&&pool.length){var w=pool[Math.floor(Math.random()*pool.length)];free.busy=true;free.el.textContent=w.text;
        pings.push({w:w,t0:t,tag:free,row:tags.indexOf(free)});recent.push(w);if(recent.length>3)recent.shift();
        nextPing=t+(Math.random()<.3?1900+Math.random()*1100:4300+Math.random()*1800)}
      else nextPing=t+500;
    }
    for(var i=pings.length-1;i>=0;i--){
      var p=pings[i],k=(t-p.t0)/LIFE,n=on(m,p.w.v);
      if(k>=1){p.tag.busy=false;p.tag.el.style.opacity=0;pings.splice(i,1);continue}
      var facing=cl((n[2]-.08)/.25),life=sm(k/.1)*(1-sm((k-.84)/.16))*facing;
      var x=cx+n[0]*R,y=cy-n[1]*R,ly=cy-R*2.36-p.row*Math.max(R*.3,32),half=p.tag.el.offsetWidth/2+10,lx=Math.max(half,Math.min(W-half,cx+(x-cx)*1.5));
      for(var r=0;r<2;r++){var q=((t-p.t0)/1500+r*.5)%1;
        g.strokeStyle='rgba(222,218,255,'+(life*.8*(1-q)*(1-q)).toFixed(3)+')';g.lineWidth=1;
        g.beginPath();g.ellipse(x,y,2.5+15*q,(2.5+15*q)*(.45+.55*n[2]),0,0,6.2832);g.stroke()}
      g.fillStyle='rgba(255,255,255,'+life.toFixed(3)+')';g.beginPath();g.arc(x,y,2.2,0,6.2832);g.fill();
      var rise=sm((k-.05)/.16),ty=ly+15,ex=x+(lx-x)*rise,ey=y+(ty-y)*rise;
      if(rise>0&&ey<y){var gr=g.createLinearGradient(x,y,ex,ey);
        gr.addColorStop(0,'rgba(222,218,255,'+(life*.9).toFixed(3)+')');gr.addColorStop(1,'rgba(222,218,255,'+(life*.14).toFixed(3)+')');
        g.strokeStyle=gr;g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.stroke()}
      var show=sm((k-.16)/.1)*(1-sm((k-.8)/.16))*facing;
      p.tag.el.style.opacity=show.toFixed(3);
      p.tag.el.style.transform='translate3d('+lx.toFixed(1)+'px,'+(ly+(1-show)*8).toFixed(1)+'px,0) translate(-50%,-50%) scale('+(.92+.08*show).toFixed(3)+')';
    }
  }
  new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!visible){visible=true;requestAnimationFrame(frame)}visible=v}).observe(box);
})();

/* The "all in one place" line sits midway between the foot of the globe diagram and the top of the Stan Store
   visual (its heading or its phone, whichever is higher), with a fixed, modest gap on each side. The Stan Store
   section is pulled up under this one to close the empty space it leaves above its heading. */
(function(){
  var t=document.getElementById('alt-title'),box=document.querySelector('.alt-box'),store=document.getElementById('store'),sh=document.getElementById('store-h'),eco=document.getElementById('ecosystem-alt');
  if(!t||!box||!store||!sh)return;var pin=store.querySelector('.pin')||store,ph=store.querySelector('.rig .iphone'),FADE=70;
  function centre(){
    t.style.marginTop='0px';t.style.paddingBottom='0px';store.style.marginTop='';eco.classList.remove('lap');
    var b=box.getBoundingClientRect(),r=t.getBoundingClientRect(),p=pin.getBoundingClientRect(),narrow=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)').matches;
    var above=r.top-(b.bottom-(narrow?0:b.height*.045));                       /* from where the lower arrow ends */
    var V=sh.getBoundingClientRect().top-p.top;if(ph&&!narrow){var q=ph.getBoundingClientRect();if(q.height>0)V=Math.min(V,q.top-p.top)}
    V+=store.getBoundingClientRect().top-r.bottom;                              /* plus any space under the line itself */
    var G=Math.max(84,Math.min(140,innerHeight*.12));
    if(V>G+FADE){t.style.marginTop=G-above+'px';t.style.paddingBottom=FADE+'px';store.style.marginTop=-(V-G+FADE)+'px';eco.classList.add('lap')}
    else t.style.marginTop=Math.max(24,V)-above+'px';
  }
  centre();addEventListener('resize',centre);addEventListener('load',centre);setTimeout(centre,1500);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(centre);
})();
