/* Proof reel: tap a portrait and the reel stops on it, and the portrait turns over to a card about that person.
   Tap it again, tap outside, or press Escape to turn it back and let the reel run on; tap another to
   switch. Each tile is built here as a front (the photo) and a back (the card), so the HTML keeps its
   plain list of photos.

   PEOPLE is keyed by the photo file. Everything below the name is PLACEHOLDER copy to be replaced with
   each person's real details (cleared with them) before this goes anywhere public. */
(function(){
  var row=document.querySelector('.pw-row');if(!row)return;
  var PEOPLE={
    '1':{name:'Joel Roache'},
    '2':{name:'Maggie Sellers'},
    '4':{name:'Michael Smoak'},
    '5':{name:'Steven Bartlett'},
    '6':{name:'Abigail Peugh'}
  };
  var tiles=[].slice.call(row.querySelectorAll('.ph')),open=null;

  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}

  tiles.forEach(function(ph){
    var img=ph.querySelector('img');if(!img)return;
    var key=(img.getAttribute('src').match(/photos\/(\d+)/)||[])[1],who=PEOPLE[key]||{name:img.alt||''};
    var name=who.name; /* keyed by file, so the loop's duplicate tiles (empty alt text) get the name too */

    var flip=el('div','pf'),front=el('div','pf-front'),back=el('div','pf-back');
    front.appendChild(img);
    back.appendChild(el('span','pf-tag','Placeholder card'));
    var body=el('div','pf-body');
    body.appendChild(el('span','pf-niche','Niche · City'));
    body.appendChild(el('strong','pf-name',name));
    body.appendChild(el('p','pf-story','One or two lines on what they make, who it is for, and how Stan fits in.'));
    var nums=el('dl','pf-nums');
    [['Earned on Stan','$—'],['Audience','—']].forEach(function(n){var d=el('div');d.appendChild(el('dt',null,n[0]));d.appendChild(el('dd',null,n[1]));nums.appendChild(d)});
    body.appendChild(nums);
    back.appendChild(body);
    back.appendChild(el('span','pf-link','Visit their store →'));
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
