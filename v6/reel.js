/* Proof reel: tap a portrait and the reel holds on it. The photo softens and the person's name (purple, at the
   top) and a line about them (at the bottom) come up over it. Tap it again, tap outside, or press Escape to
   let the reel run on; tap another portrait to switch. The overlay is built here, so the HTML keeps its plain
   list of photos.

   PEOPLE is keyed by the photo file: a name, and a one-line about for the bottom, written from public sources
   (Dec 2026). Check each line with the person before this goes anywhere public. */
(function(){
  var row=document.querySelector('.pw-row');if(!row)return;
  var PEOPLE={
    '1':{name:'Joel Roache',about:'Engineer turned filmmaker, and founder of the Creative Minds creator retreats'},
    '2':{name:'Maggie Sellers',about:'Co‑founder of Hot Smart Rich, and an angel investor'},
    '5':{name:'Steven Bartlett',about:'Host of The Diary of a CEO, and co‑owner of Stan'},
    '6':{name:'Abigail Peugh',about:'Grew a $35 offer into a seven‑figure digital product business'}
  };
  var PLACEHOLDER='A line or two on who they are and what they make. Placeholder until their details are cleared.';
  var open=null;

  [].forEach.call(row.querySelectorAll('.ph'),function(ph){
    var img=ph.querySelector('img');if(!img)return;
    var key=(img.getAttribute('src').match(/photos\/(\d+)/)||[])[1],who=PEOPLE[key]||{name:img.alt||''};
    var info=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p');
    info.className='pi';b.textContent=who.name;p.textContent=who.about||PLACEHOLDER;
    info.appendChild(b);info.appendChild(p);ph.appendChild(info);
    /* the copies that keep the loop seamless stay hidden from screen readers; the five originals are buttons */
    if(ph.getAttribute('aria-hidden')!=='true'){ph.tabIndex=0;ph.setAttribute('role','button');ph.setAttribute('aria-pressed','false');ph.setAttribute('aria-label',who.name+': about')}
    ph.addEventListener('click',function(e){e.stopPropagation();toggle(ph)});
    ph.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle(ph)}});
  });

  function set(ph,on){ph.classList.toggle('on',on);if(ph.hasAttribute('aria-pressed'))ph.setAttribute('aria-pressed',on)}
  function toggle(ph){
    if(open===ph){set(ph,false);open=null}
    else{if(open)set(open,false);set(ph,true);open=ph}
    row.classList.toggle('held',!!open);
  }
  function close(){if(open){set(open,false);open=null;row.classList.remove('held')}}
  document.addEventListener('click',close);
  addEventListener('keydown',function(e){if(e.key==='Escape')close()});
})();
