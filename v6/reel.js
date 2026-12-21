/* Proof reel: tap a portrait and the reel stops on it, and the portrait turns over to a card about that person.
   Tap it again, tap outside, or press Escape to turn it back and let the reel run on; tap another to
   switch. Each tile is built here as a front (the photo) and a back (the card), so the HTML keeps its
   plain list of photos.

   PEOPLE is keyed by the photo file: a name, and an about line for the bottom of the card. Until an about
   line is filled in, the card shows PLACEHOLDER copy; clear each person's details before this goes public. */
(function(){
  var row=document.querySelector('.pw-row');if(!row)return;
  var PEOPLE={
    '1':{name:'Joel Roache',about:''},
    '2':{name:'Maggie Sellers',about:''},
    '4':{name:'Michael Smoak',about:''},
    '5':{name:'Steven Bartlett',about:''},
    '6':{name:'Abigail Peugh',about:''}
  };
  var tiles=[].slice.call(row.querySelectorAll('.ph')),open=null;

  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}

  tiles.forEach(function(ph){
    var img=ph.querySelector('img');if(!img)return;
    var key=(img.getAttribute('src').match(/photos\/(\d+)/)||[])[1],who=PEOPLE[key]||{name:img.alt||''};
    var name=who.name; /* keyed by file, so the loop's duplicate tiles (empty alt text) get the name too */

    var flip=el('div','pf'),front=el('div','pf-front'),back=el('div','pf-back');
    front.appendChild(img);
    back.appendChild(el('strong','pf-name',name));
    back.appendChild(el('p','pf-story',who.about||'A line or two on who they are and what they make. Placeholder until their details are cleared.'));
    flip.appendChild(front);flip.appendChild(back);ph.appendChild(flip);

    var real=ph.getAttribute('aria-hidden')!=='true';
    if(real){ph.tabIndex=0;ph.setAttribute('role','button');ph.setAttribute('aria-pressed','false');ph.setAttribute('aria-label',name+': show card')}
    ph.addEventListener('click',function(e){e.stopPropagation();toggle(ph)});
    ph.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle(ph)}});
  });

  function set(ph,on){ph.classList.toggle('flipped',on);if(ph.hasAttribute('aria-pressed'))ph.setAttribute('aria-pressed',on)}
  function toggle(ph){
    if(open===ph){set(ph,false);open=null}
    else{if(open)set(open,false);set(ph,true);open=ph}
    row.classList.toggle('held',!!open);
  }
  function close(){if(open){set(open,false);open=null;row.classList.remove('held')}}
  document.addEventListener('click',close);
  addEventListener('keydown',function(e){if(e.key==='Escape')close()});
})();
