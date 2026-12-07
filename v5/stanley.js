/* Stanley conversations, carried over from V3 unchanged. */
  (function(){
    var STANLEY_TALKS=[
      [{me:'What should I post today?'},{st:'Three ideas from your week:'},{card:'Ideas',lines:['The launch, behind the scenes','What you’d do differently','One lesson from this week']},{st:'Want a draft of the first one?'}],
      [{voice:'0:42'},{st:'Got it. Here’s a draft in your voice:'},{card:'Draft',sk:[94,80,58]},{me:'That sounds like me'},{st:'It should. I learned from your posts.'}],
      [{me:'Can you post about the launch?'},{st:'On it. Here’s a draft for X:'},{card:'Draft',sk:[94,80,58]},{me:'Love it'},{st:'Scheduled for 6pm. Better window for you.'}]
    ];
    var thread=document.getElementById('thread'),picks=document.getElementById('picks'),chips=document.getElementById('chips');
    var lines=[].slice.call(picks.children),btns=[].slice.call(chips.children),timers=[],TURN=9000,cur=0,auto=null;
    var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function el(cls){var e=document.createElement('span');e.className=cls;return e}
    function bubble(m){
      var e;
      if(m.me){e=el('msg me');e.textContent=m.me}
      else if(m.st){e=el('msg st');e.textContent=m.st}
      else if(m.voice){e=el('msg me voice');[8,14,20,12,22,16,9,18,24,13,19,10,15].forEach(function(h){var b=document.createElement('i');b.style.height=h+'px';e.appendChild(b)});var s=document.createElement('small');s.textContent=m.voice;e.appendChild(s);e.setAttribute('aria-label','Voice note, '+m.voice)}
      else{e=el('msg st card');var b=document.createElement('b');b.textContent=m.card;e.appendChild(b);
        (m.lines||[]).forEach(function(t){var s=document.createElement('span');s.textContent=t;e.appendChild(s)});
        (m.sk||[]).forEach(function(w){var s=el('sk');s.style.width=w+'%';e.appendChild(s)})}
      return e;
    }
    function play(i,instant){
      timers.forEach(clearTimeout);timers=[];cur=i;thread.textContent='';
      lines.forEach(function(l,n){l.setAttribute('aria-selected',n===i)});btns.forEach(function(b,n){b.setAttribute('aria-pressed',n===i)});
      var at=0,typing=null;
      STANLEY_TALKS[i].forEach(function(m,n){
        var mine=!!(m.me||m.voice);
        if(instant||still){thread.appendChild(bubble(m));return}
        if(!mine&&n&&(STANLEY_TALKS[i][n-1].me||STANLEY_TALKS[i][n-1].voice)){ /* Stanley thinks before answering */
          timers.push(setTimeout(function(){typing=el('msg st typing');typing.innerHTML='<i></i><i></i><i></i>';thread.appendChild(typing)},at+350));at+=1250}
        else at+=n?650:150;
        timers.push(setTimeout(function(){if(typing){typing.remove();typing=null}thread.appendChild(bubble(m))},at));
      });
    }
    function choose(i){if(auto){clearInterval(auto);auto=null}picks.classList.remove('auto');chips.classList.remove('nudge');play(i)}
    lines.forEach(function(l,i){l.addEventListener('click',function(){choose(i)})});
    btns.forEach(function(b,i){b.addEventListener('click',function(){choose(i)})});
    play(0,true);
    /* Start when the block is actually on screen, so the first thing a visitor sees is a message being
       sent and answered. Before that the first conversation sits there complete. */
    function start(){if(still||auto)return;picks.style.setProperty('--turn',TURN+'ms');picks.classList.add('auto');play(0);
      auto=setInterval(function(){if(!document.hidden)play((cur+1)%STANLEY_TALKS.length)},TURN)}
    if('IntersectionObserver' in window){var seen=new IntersectionObserver(function(es){if(es[0].isIntersecting){seen.disconnect();start()}},{threshold:.45});seen.observe(document.getElementById('stanley'))}
    else start();
  })();
