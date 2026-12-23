/* Proof reel: tap a portrait and the reel holds on it. The photo softens and the person's name (purple, at the
   top) and a line about them (at the bottom) come up over it. Tap it again, tap outside, or press Escape to
   let the reel run on; tap another portrait to switch. The overlay is built here, so the HTML keeps its plain
   list of photos.

   PEOPLE is keyed by the photo file: name, Instagram handle, follower count (rounded down, from public trackers,
   Dec 2026; leave it empty to hide the line) and a one-line about. Check each with the person before this goes
   anywhere public. */
(function(){
  var row=document.querySelector('.pw-row');if(!row)return;
  var PEOPLE={
    '1':{name:'Joel Roache',ig:'@joelroac',followers:'360K+',about:'Founder of the Creative Minds Creator retreats'},
    '2':{name:'Maggie Sellers',ig:'@maggiesellersreum',followers:'100K+',about:'Co‑founder of Hot Smart Rich'},
    '5':{name:'Steven Bartlett',ig:'@steven',followers:'5.2M+',about:'Founder of The Diary of a CEO'},
    '6':{name:'Abigail Peugh',ig:'@abigailpeugh',followers:'100K+',about:'Over $1M made on Stan Store'}
  };
  var PLACEHOLDER='A line or two on who they are and what they make. Placeholder until their details are cleared.';
  var open=null;
  var IG='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r=".9" fill="currentColor" stroke="none"/></svg>';
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}

  [].forEach.call(row.querySelectorAll('.ph'),function(ph){
    var img=ph.querySelector('img');if(!img)return;
    var key=(img.getAttribute('src').match(/photos\/(\d+)/)||[])[1],who=PEOPLE[key]||{name:img.alt||''};
    /* top: name and Instagram handle; bottom: the follower count, then the one-liner */
    var info=el('div','pi'),top=el('div','pi-top'),bot=el('div','pi-bot');
    top.appendChild(el('b',null,who.name));
    if(who.ig)top.appendChild(el('span','pi-ig',who.ig));
    if(who.followers){var f=el('span','pi-f');f.innerHTML=IG;f.appendChild(document.createTextNode(who.followers+' Followers'));bot.appendChild(f)}
    bot.appendChild(el('p',null,who.about||PLACEHOLDER));
    info.appendChild(top);info.appendChild(bot);ph.appendChild(info);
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
