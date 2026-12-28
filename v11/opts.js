/* V11 OPTIONS PANEL (28 Dec, Charlie): switch between the variants from the final review, live, on the page.
   The page starts exactly as V11 was; nothing changes until a switch is flipped. The panel floats bottom right:
   "Hide" removes it for a clean screenshot or recording; moving the pointer into the bottom-right corner, or pressing O, brings it back.
   Choices are also kept in the address bar (?h=simple&dot=glow...) so a set-up can be reopened. */
(function(){
  var DEF={h:'simple',dot:'profile',pill:'icon',logo:'std',cap:'grow',div:'one',mos:'caps',spin:'on'};
  var GROUPS=[
    ['h','Headline',[['simple','Simple'],['tools','Stan\u2019s tools'],['tamara','Tamara'],['tamara2','Tamara, short']]],
    ['dot','Traveller',[['profile','Profile'],['glow','Glow dot']]],
    ['pill','Bubbles',[['icon','Icon + text'],['text','Text'],['icononly','Icons'],['money','$ amounts']]],
    ['logo','Art size',[['std','Current'],['small','Smaller']]],
    ['cap','Stanley line',[['grow','Grow your audience'],['makes','Makes content for you']]],
    ['div','Divider',[['one','Made on Stan'],['two','Views + Made on Stan']]],
    ['mos','Made on Stan',[['caps','All caps'],['init','Initial caps'],['typed','Typed']]],
    ['spin','Roll-up',[['on','On'],['off','Off']]]];
  var O={},q=new URLSearchParams(location.search),k;
  for(k in DEF){O[k]=DEF[k]}
  try{var sv=JSON.parse(sessionStorage.getItem('v11opts3')||'{}');for(k in DEF){if(sv[k])O[k]=sv[k]}}catch(e){}
  for(k in DEF){if(q.get(k))O[k]=q.get(k)}
  if(O.mos==='big')O.mos='init';if(O.mos==='now')O.mos='caps';if(O.h==='current')O.h='simple';
  var eco=document.getElementById('eco11'),band=document.querySelector('.p11');if(!eco||!band)return;
  var ECO0=eco.innerHTML,BAND0=band.innerHTML,R=document.documentElement;

  function apply(){
    window.OPT={pill:O.pill,spin:O.spin==='on',mos:O.mos};
    eco.innerHTML=ECO0;band.innerHTML=BAND0;
    for(var k in O)R.setAttribute('data-o-'+k,O[k]);
    var kick=eco.querySelector('.e11-kicker'),h2=document.getElementById('eco11-title');
    if(O.h==='simple'){kick&&kick.remove();h2.innerHTML='Grow your <em>audience.</em> Build your <em>business.</em>'}
    else if(O.h==='tools'){if(!kick){kick=document.createElement('p');kick.className='e11-kicker';kick.textContent='Stan\u2019s tools';h2.before(kick)}h2.innerHTML='Grow your <em>audience,</em> and build your <em>business.</em>'}
    else if(O.h==='tamara'||O.h==='tamara2'){kick&&kick.remove();h2.innerHTML='From <em>first post</em> to <em>first sale</em>';
      if(O.h==='tamara'){var p=document.createElement('p');p.className='e11-sub';p.textContent='Stan grows your audience and builds your business.';h2.after(p)}}
    if(O.cap==='makes')eco.querySelector('.e11-stanley p').textContent='Makes content for you';
    var cap=band.querySelector('.p11-cap'),wm=cap.querySelector('svg').outerHTML;
    if(O.mos==='typed')cap.innerHTML='<span class="d">Made on Stan</span>';
    else if(O.mos==='init')cap.innerHTML='<span class="mo">Made on</span>'+wm;
    if(O.div==='two'){
      var one=band.querySelector('.p11-one'),gmv=document.getElementById('p11-gmv');
      var L=document.createElement('div'),Rt=document.createElement('div');L.className=Rt.className='p11-col';
      var imp=document.createElement('p');imp.className='d p11-big';imp.id='p11-imp';imp.textContent='1,223,000,000';
      var lc=document.createElement('p');lc.className='p11-cap';
      lc.innerHTML=(O.mos==='init')?'<span class="mo">Views generated</span>':'<span class="d">Views generated</span>';
      L.appendChild(imp);L.appendChild(lc);Rt.appendChild(gmv);Rt.appendChild(cap);one.appendChild(L);one.appendChild(Rt);one.classList.add('p11-two');
    }
    if(window.E11init)window.E11init();
    try{sessionStorage.setItem('v11opts3',JSON.stringify(O))}catch(e){}
    try{var u=new URLSearchParams(),n=0;for(var k2 in O){if(O[k2]!==DEF[k2]){u.set(k2,O[k2]);n++}}history.replaceState(null,'',location.pathname+(n?'?'+u:'')+location.hash)}catch(e){}
    paint();
  }

  /* the panel */
  var box=document.createElement('aside');box.className='o11';box.setAttribute('aria-label','Review options');
  var html='<header><b>Options</b><span><button type="button" data-act="reset">Reset</button><button type="button" data-act="min">Minimise</button><button type="button" data-act="hide">Hide (O)</button></span></header><div class="o11-body">';
  GROUPS.forEach(function(g){html+='<div class="o11-row"><span>'+g[1]+'</span><div>'+g[2].map(function(o){return '<button type="button" data-k="'+g[0]+'" data-v="'+o[0]+'">'+o[1]+'</button>'}).join('')+'</div></div>'});
  html+='<div class="o11-row"><span></span><div><button type="button" data-act="replay">Replay roll-up</button></div></div></div>';
  box.innerHTML=html;document.body.appendChild(box);
  function paint(){[].forEach.call(box.querySelectorAll('button[data-k]'),function(b){b.classList.toggle('on',O[b.dataset.k]===b.dataset.v)})}
  box.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    if(b.dataset.k){O[b.dataset.k]=b.dataset.v;apply()}
    else if(b.dataset.act==='reset'){for(var k in DEF)O[k]=DEF[k];apply()}
    else if(b.dataset.act==='min'){box.classList.toggle('min');b.textContent=box.classList.contains('min')?'Open':'Minimise'}
    else if(b.dataset.act==='hide'){show(false)}
    else if(b.dataset.act==='replay'){O.spin='on';apply();band.scrollIntoView({block:'center',behavior:'smooth'})}
  });
  /* bringing it back: the O key only reaches the page after a click inside it, so there is also an invisible
     hot corner. Move the pointer into the bottom-right corner of the page (or tap there) and the panel returns. */
  var hot=document.createElement('button');hot.type='button';hot.className='o11-hot';hot.setAttribute('aria-label','Show options');hot.hidden=true;document.body.appendChild(hot);
  function show(v){box.hidden=!v;hot.hidden=v}
  hot.addEventListener('mouseenter',function(){show(true)});hot.addEventListener('click',function(){show(true)});
  addEventListener('keydown',function(e){if((e.key==='o'||e.key==='O')&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!/input|textarea/i.test((e.target.tagName||''))){show(box.hidden)}});
  apply();
})();
