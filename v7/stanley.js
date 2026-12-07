/* Stanley conversations on the phone, in the iMessage UI from getstanley.ai.
   The three lines beside the phone pick a conversation; untouched, it steps through all three.
   app.js calls window.__stanleyStart() when the phone arrives at Stanley. */
(function(){
  var TALKS=[
    [{me:'What should I post today?'},{st:'Three ideas from your week:'},{st:'The launch, behind the scenes'},{st:'What you’d do differently'},{st:'One lesson from this week'},{st:'Want a draft of the first one?'}],
    [{voice:'0:42'},{st:'Got it. Here’s a draft in your voice:'},{img:'chat/tweet.webp',alt:'Draft post'},{me:'That sounds like me'},{st:'It should. I learned from your posts.'}],
    [{me:'Can you post about the launch?'},{st:'On it. Here’s a draft for X:'},{img:'chat/tweet.webp',alt:'Draft tweet announcing the launch'},{me:'Ship it 🚀'},{st:'Posted! Climbing fast 🔥',tap:1},{st:'12k views, 340 likes 📈'}]
  ];
  var thread=document.getElementById('thread'),picks=document.getElementById('picks');
  var lines=[].slice.call(picks.children),timers=[],TURN=9500,cur=0,auto=null;
  var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mine(m){return !!(m.me||m.voice)}
  function row(m,tail){
    var r=document.createElement('div');r.className='im-row im-row--'+(mine(m)?'me':'them')+' im-row--anim';r.setAttribute('data-msg','true');
    if(m.img){var im=document.createElement('img');im.className='lv4-photo';im.src=m.img;im.alt=m.alt||'';r.appendChild(im);return r}
    var b=document.createElement('div');b.className='im-b im-b--'+(mine(m)?'me':'them')+(tail?' im-b--tail':'');
    if(m.voice){b.className+=' im-b--voice';
      var w='';[.55,.9,1.3,.8,1.45,1.05,.6,1.2,1.5,.85,1.25,.65,1,.5].forEach(function(h){w+='<i style="height:'+h+'em"></i>'});
      b.innerHTML='<span class="im-voice"><span class="im-voice__play"><svg viewBox="0 0 24 24"><path d="M8.500 5.500v13l10.500-6.500z"/></svg></span><span class="im-voice__wave">'+w+'</span><span class="im-voice__time">'+m.voice+'</span></span>';
      b.setAttribute('aria-label','Voice note, '+m.voice)}
    else b.textContent=m.me||m.st;
    if(m.tap){var h=document.createElement('img');h.className='lv4-tap';h.src='chat/heart.webp';h.alt='';b.appendChild(h)}
    r.appendChild(b);return r;
  }
  function play(i,instant){
    timers.forEach(clearTimeout);timers=[];cur=i;thread.textContent='';
    lines.forEach(function(l,n){l.setAttribute('aria-selected',n===i)});
    var T=TALKS[i],at=0,typing=null;
    T.forEach(function(m,n){
      var next=T[n+1],tail=!m.img&&(!next||mine(next)!==mine(m)||!!next.img);
      if(instant||still){thread.appendChild(row(m,tail));return}
      if(!mine(m)&&n&&mine(T[n-1])){
        timers.push(setTimeout(function(){typing=document.createElement('div');typing.className='im-row im-row--them im-row--typing';typing.innerHTML='<div class="im-typing"><i></i><i></i><i></i></div>';thread.appendChild(typing)},at+350));at+=1300}
      else at+=n?700:150;
      timers.push(setTimeout(function(){if(typing){typing.remove();typing=null}thread.appendChild(row(m,tail))},at));
    });
  }
  function choose(i){if(auto){clearInterval(auto);auto=null}picks.classList.remove('auto');play(i)}
  lines.forEach(function(l,i){l.addEventListener('click',function(){choose(i)})});
  play(0,true);
  function start(){if(still||auto)return;picks.style.setProperty('--turn',TURN+'ms');picks.classList.add('auto');play(0);
    auto=setInterval(function(){if(!document.hidden)play((cur+1)%TALKS.length)},TURN)}
  window.__stanleyStart=start;
})();
