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

/* Ecosystem headline: the purple word changes between Creators, Entrepreneurs and Anyone. */
(function(){
  var el=document.getElementById('alt-who');if(!el)return;
  var words=['Creators','Entrepreneurs','Anyone'],i=0;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent='Anyone';return}
  setInterval(function(){
    el.classList.add('out');
    setTimeout(function(){i=(i+1)%words.length;el.textContent=words[i];el.classList.remove('out')},400);
  },2600);
})();
