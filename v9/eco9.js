/* V9 graphic: play the sequence when it scrolls into view, then let sales pop out of the store.
   The sale amounts are illustrative. */
(function(){
  var sec=document.getElementById('eco9');if(!sec)return;
  var box=sec.querySelector('.e9-sales'),amounts=['+$29','+$149','+$49','+$299','+$19','+$79'],n=0,timer=0;
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pop(){
    var b=document.createElement('b');b.textContent=amounts[n%amounts.length];b.style.setProperty('--dx',[-46,38,-8,52,-34,14][n%6]+'px');n++;
    box.appendChild(b);setTimeout(function(){b.remove()},2400);
  }
  new IntersectionObserver(function(e){
    var v=e[0].isIntersecting;
    if(v)sec.classList.add('in');
    clearInterval(timer);clearTimeout(timer);
    if(v&&!still)timer=setTimeout(function(){pop();timer=setInterval(pop,1300)},n?300:3300);
  },{threshold:.35}).observe(sec);
})();
