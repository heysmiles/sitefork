/* V11 OPTIONS (28 Dec, Charlie): the variants John asked to see at the final review, switched from the address bar.
   Nothing here changes V11 itself; this folder is a review copy.
     ?h=simple|tamara|tamara2|current     headline
     &dot=glow|profile                    what travels the line
     &pill=money|text|icon|icononly       what pops at Stan Store
     &logo=std|small                      Stanley and Stan Store art size
     &cap=grow|makes                      line under Stanley
     &div=one|two                         divider: Made on Stan only, or views on the left and Made on Stan on the right
     &mos=now|caps|init|typed|big         how "Made on Stan" is set
     &spin=1                              the number spins up when it first scrolls into view */
(function(){
  var q=new URLSearchParams(location.search),O={h:q.get('h')||'simple',dot:q.get('dot')||'glow',pill:q.get('pill')||'money',logo:q.get('logo')||'std',
    cap:q.get('cap')||'grow',div:q.get('div')||'one',mos:q.get('mos')||'caps',spin:q.get('spin')==='1'};
  window.OPT=O;var R=document.documentElement;Object.keys(O).forEach(function(k){R.setAttribute('data-o-'+k,O[k])});
  var kick=document.querySelector('.e11-kicker'),h2=document.getElementById('eco11-title');
  if(O.h==='simple'){kick.remove();h2.innerHTML='Grow your <em>audience.</em> Build your <em>business.</em>'}
  else if(O.h==='tamara'||O.h==='tamara2'){kick.remove();h2.innerHTML='From <em>first post</em> to <em>first sale</em>';
    if(O.h==='tamara'){var p=document.createElement('p');p.className='e11-sub';p.textContent='Stan grows your audience and builds your business.';h2.after(p)}}
  if(O.cap==='makes')document.querySelector('.e11-stanley p').textContent='Makes content for you';
  /* "Made on Stan" settings */
  var cap=document.querySelector('.p11-cap'),wm=cap.querySelector('svg').outerHTML;
  function setCap(el,mode){
    if(mode==='typed')el.innerHTML='<span class="d">Made on Stan</span>';
    else if(mode==='init'||mode==='big')el.innerHTML='<span class="mo">Made on</span>'+wm;
    else el.innerHTML='<span class="d">Made on</span>'+wm;
  }
  setCap(cap,O.mos);
  if(O.div==='two'){
    var one=document.querySelector('.p11-one'),gmv=document.getElementById('p11-gmv');
    var L=document.createElement('div'),Rt=document.createElement('div');L.className=Rt.className='p11-col';
    var imp=document.createElement('p');imp.className='d p11-big';imp.id='p11-imp';imp.textContent='1,223,000,000';
    var lc=document.createElement('p');lc.className='p11-cap';
    lc.innerHTML=(O.mos==='init'||O.mos==='big')?'<span class="mo">Views generated</span>':'<span class="d">Views generated</span>';
    L.appendChild(imp);L.appendChild(lc);Rt.appendChild(gmv);Rt.appendChild(cap);one.appendChild(L);one.appendChild(Rt);one.classList.add('p11-two');
  }
})();
