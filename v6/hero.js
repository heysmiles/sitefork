(function(){
  var SLUG='handoff';
  document.addEventListener('click',function(e){if(e.target.closest('a[href="#"]'))e.preventDefault()});

  /* Rolling word. One word every PERIOD ms; the last ROLL ms of each period is the turn. */
  var WORDS=['business','audience','brand','future','way'],PERIOD=1908.33,ROLL=780;
  var rot=document.getElementById('rot');rot.textContent='';
  var faces=WORDS.map(function(w){var s=document.createElement('span');s.className='face';
    s.textContent=w;
    rot.appendChild(s);return s});
  function ease(p){return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2}
  function place(el,deg,o){el.style.opacity=o;el.style.transform='perspective(900px) translateX(-50%) translateZ(-.44em) rotateX('+deg+'deg) translateZ(.44em)'}
  function render(t){
    var k=Math.floor(t/PERIOD),u=t-k*PERIOD,p=u<PERIOD-ROLL?0:ease((u-(PERIOD-ROLL))/ROLL);
    var cur=k%WORDS.length,nxt=(k+1)%WORDS.length;
    faces.forEach(function(f,i){
      if(i===cur)place(f,-90*p,Math.pow(1-p,1.6));
      else if(i===nxt&&p>0)place(f,90*(1-p),Math.pow(p,1.6));
      else f.style.opacity=0;
    });
  }
  var auto=!window.matchMedia('(prefers-reduced-motion: reduce)').matches,t0=performance.now();

  /* Rotating world, carried over from the "Stan hero: rotating world" draft. PLATE.limb and LOOK.scale align
     the mask to the rim in earth_draft.mp4: change them only if the video file changes. */
  var PLATE={src:'earth.mp4',w:854,h:480,limb:{cx:408.5,cy:1490.5,r:1365}};
  var LOOK={apexY:490,scale:2.385,wordmarkWidth:1240,wordmarkSink:.20,limbFeather:5,crossfade:2.5};
  var LOOP=9541.67; /* video length minus crossfade, in ms: the background repeats on this */
  var hero=document.querySelector('.hero'),stage=document.getElementById('stage');
  function fit(){var s=Math.max(hero.clientWidth/1920,hero.clientHeight/1080);stage.style.transform='translate(-50%,-50%) scale('+s+')'}
  addEventListener('resize',fit);fit();
  var S=LOOK.scale,plateX=960-PLATE.limb.cx*S,plateY=LOOK.apexY-(PLATE.limb.cy-PLATE.limb.r)*S;
  var L={cx:960,cy:plateY+PLATE.limb.cy*S,r:PLATE.limb.r*S};
  var earth=document.getElementById('earth');
  var mask='radial-gradient(circle '+(L.r+LOOK.limbFeather)+'px at '+L.cx+'px '+L.cy+'px,#000 '+L.r+'px,transparent '+(L.r+LOOK.limbFeather)+'px)';
  earth.style.webkitMaskImage=mask;earth.style.maskImage=mask;
  function makePlate(){var el=document.createElement('video');el.className='plate';el.muted=true;el.playsInline=true;el.preload='auto';
    el.style.left=plateX+'px';el.style.top=plateY+'px';el.style.width=PLATE.w*S+'px';el.style.height=PLATE.h*S+'px';earth.appendChild(el);return el}
  var front=makePlate(),back=makePlate();back.style.opacity=0;
  function plates(){ /* B fades in over A's last crossfade seconds, then they swap */
    var d=front.duration,cf=LOOK.crossfade;
    if(d&&front.currentTime>d-cf){
      if(back.paused){back.currentTime=0;back.play().catch(function(){})}
      var x=(front.currentTime-(d-cf))/cf;back.style.opacity=Math.min(1,x);
      if(x>=1||front.ended){front.pause();front.style.opacity=0;back.style.zIndex=1;front.style.zIndex=0;var sw=front;front=back;back=sw;front.style.opacity=1}
    }
    /* watchdog: whatever happens, the front player keeps running */
    if(front.src&&(front.ended||(front.paused&&front.readyState>1))){if(front.ended)front.currentTime=0;front.play().catch(function(){})}
  }
  function startPlates(src){front.src=src;back.src=src;if(auto)front.play().catch(function(){})}

  /* Live globe: the Iris duotone Earth is drawn on the GPU at screen resolution. The video plate above is
     only the fallback for browsers without WebGL2. GLOBE.r and apexY set the horizon; maps are NASA Blue Marble. */
  var GLOBE={r:1600,tilt:.384,spin:.02094,sun:[-.5,.45,.75]},drawGlobe=null;
  (function(){
    var cv=document.createElement('canvas'),gl=cv.getContext('webgl2',{premultipliedAlpha:true,antialias:false});if(!gl)return;
    var VS='#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    var FS=['#version 300 es','precision highp float;',
    'uniform vec2 uRes;uniform float uT;uniform vec3 uC,uSun;uniform sampler2D uDay,uCloud,uWater;uniform mat3 uB;uniform vec2 uRoll;out vec4 o;',
    'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}',
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s/.875;}',
    'float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}',
    'void main(){',
    ' float s=uRes.x/1920.;vec2 p=gl_FragCoord.xy/s;p.y=1080.-p.y;',
    ' vec2 q=(p-uC.xy)/uC.z;q.y=-q.y;float r=length(q),e=1.2/(uC.z*s),edge=smoothstep(1.+e,1.-e,r);',
    ' vec2 qq=q*min(1.,.9995/max(r,1e-4));vec3 n=vec3(qq,sqrt(max(1.-dot(qq,qq),0.)));',
    ' vec3 sun=normalize(uSun);float ndl=dot(n,sun);',
    ' float ro=uRoll.x+uT*uRoll.y,ct=cos(ro),st=sin(ro);vec3 ws=uB*vec3(n.x,n.y*ct-n.z*st,n.y*st+n.z*ct);',
    ' vec2 uv=vec2(atan(ws.x,ws.z)/6.28318+.5,.5-asin(clamp(ws.y,-1.,1.))/3.14159);',
    ' vec2 uvb=vec2(fract(uv.x+.5),uv.y),dx=dFdx(uv),dy=dFdy(uv),dxb=dFdx(uvb),dyb=dFdy(uvb);',
    ' if(abs(dxb.x)+abs(dyb.x)<abs(dx.x)+abs(dy.x)){dx=dxb;dy=dyb;}',
    ' vec3 dayT=textureGrad(uDay,uv,dx,dy).rgb;float water=textureGrad(uWater,uv,dx,dy).r;',
    ' vec2 fp=vec2(dot(ws,vec3(1.,.3,.2)),dot(ws,vec3(-.2,.4,1.)));',
    ' vec2 wv=uv+(vec2(vn(fp*90.),vn(fp*90.+31.))-.5)*.0018;float cl=smoothstep(.0,1.,textureGrad(uCloud,wv,dx,dy).a);cl=clamp(cl*(.35+1.3*fbm(fp*110.)*vn(fp*45.+3.)*1.6)-.05,0.,1.)*.75;',
    ' float lit=clamp(ndl,0.,1.);dayT*=.86+.28*fbm(fp*220.)*(.6+.8*vn(fp*900.));',
    ' float spec=pow(max(dot(n,normalize(sun+vec3(0,0,1))),0.),70.)*water;',
    ' vec3 col=dayT*(lit*1.25+.015)+vec3(1.,.93,.8)*spec*.9;col=mix(col,vec3(lit*1.05+.02),cl);',
    ' col*=smoothstep(-.14,.2,ndl);',
    ' col=mix(vec3(.02,.01,.08),vec3(.74,.68,1.),smoothstep(0.,.85,lum(col)));',
    ' vec3 at=vec3(.42,.34,1.);float sl=mix(.3,1.,smoothstep(-.5,.35,dot(normalize(vec3(q,.0001)),sun)*.8+sun.z*.2+.25));',
    ' col+=at*pow(1.-n.z,6.)*(.25+.9*smoothstep(-.3,.4,ndl))*.8;',
    ' float hgt=max(r-1.,0.)*uC.z;vec3 halo=at*sl*(exp(-hgt/7.)*1.1+exp(-hgt/40.)*.35+exp(-hgt/160.)*.08);',
    ' col=col*edge+halo*(1.-edge);col=1.-exp(-col*1.7);col=mix(col,col*col*(3.-2.*col),.55);',
    ' float gr=h21(gl_FragCoord.xy+floor(uT*24.)*17.31)+h21(gl_FragCoord.yx*1.37+floor(uT*24.)*5.7)-1.;',
    ' col=max(col+gr*.1*edge*(.045+.55*sqrt(max(lum(col),0.))),0.);',
    ' float a=edge+(1.-edge)*clamp(max(col.r,max(col.g,col.b))*2.,0.,1.);o=vec4(min(col,vec3(a)),a);',
    '}'].join('\n');
    function sh(t,src){var x=gl.createShader(t);gl.shaderSource(x,src);gl.compileShader(x);return x}
    var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    var al=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
    function U(n){return gl.getUniformLocation(pr,n)}
    var an=gl.getExtension('EXT_texture_filter_anisotropic');
    [['uDay','earth-day.jpg'],['uCloud','earth-clouds.png'],['uWater','earth-water.png']].forEach(function(d,i){
      var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));gl.uniform1i(U(d[0]),i);
      var im=new Image();im.onload=function(){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);
        if(!i){cv.style.opacity=1;if(!auto)drawGlobe(0)}};im.src=d[1]});
    var a=-78*Math.PI/180,k=40*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),ci=Math.cos(k),si=Math.sin(k);
    gl.uniformMatrix3fv(U('uB'),false,[ci*ca,si,-ci*sa,-si*ca,ci,si*sa,sa,0,ca]);
    gl.uniform3f(U('uC'),960,LOOK.apexY+GLOBE.r,GLOBE.r);gl.uniform3fv(U('uSun'),GLOBE.sun);gl.uniform2f(U('uRoll'),GLOBE.tilt,GLOBE.spin);
    cv.style.cssText='position:absolute;left:0;top:0;width:1920px;height:1080px;opacity:0;transition:opacity 1.2s';
    earth.classList.add('gl');earth.style.webkitMaskImage=earth.style.maskImage='none';earth.appendChild(cv);
    var seen=true;if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[0].isIntersecting}).observe(hero);
    var uRes=U('uRes'),uT=U('uT'),gq=1,lt=0,slow=0; /* gq steps resolution down if frames run slow */
    drawGlobe=function(t){if(!seen){lt=0;return}
      if(lt&&t>4000){slow=t-lt>42?slow+1:Math.max(0,slow-1);if(slow>40&&gq>.5){gq-=.17;slow=0}}lt=t;
      var sc=Math.max(hero.clientWidth/1920,hero.clientHeight/1080),w=Math.min(3840,Math.round(1920*sc*Math.min(devicePixelRatio||1,2)*gq)),h=Math.round(w*9/16);
      if(cv.width!==w){cv.width=w;cv.height=h}
      gl.viewport(0,0,w,h);gl.uniform2f(uRes,w,h);gl.uniform1f(uT,t/1000);gl.drawArrays(gl.TRIANGLES,0,3)};
  })();
  var bw=document.getElementById('bigword'),bwW=LOOK.wordmarkWidth,bwH=bwW*1426/3849;
  bw.style.width=bwW+'px';bw.style.left=(960-bwW/2)+'px';bw.style.top=(LOOK.apexY+bwH*LOOK.wordmarkSink-bwH)+'px';
  (function atmosphere(){
    var g=document.getElementById('atmo').getContext('2d');
    function ring(inner,outer,stops,comp){var grad=g.createRadialGradient(L.cx,L.cy,inner,L.cx,L.cy,outer);
      stops.forEach(function(s){grad.addColorStop(s[0],s[1])});g.globalCompositeOperation=comp;g.fillStyle=grad;
      g.beginPath();g.arc(L.cx,L.cy,outer,0,Math.PI*2);g.arc(L.cx,L.cy,inner,0,Math.PI*2,true);g.fill()}
    ring(L.r-140,L.r,[[0,'rgba(72,60,200,0)'],[.7,'rgba(72,60,200,.10)'],[1,'rgba(102,90,235,.30)']],'source-over');
    ring(L.r,L.r+170,[[0,'rgba(122,110,255,.50)'],[.10,'rgba(98,85,240,.26)'],[.4,'rgba(73,60,210,.09)'],[1,'rgba(52,40,180,0)']],'source-over');
    ring(L.r-8,L.r+10,[[0,'rgba(168,160,255,0)'],[.45,'rgba(205,200,255,.28)'],[.6,'rgba(182,175,255,.14)'],[1,'rgba(122,110,255,0)']],'lighter');
  })();
  var sg=document.getElementById('stars').getContext('2d'),seed=7,starList=[];
  function rnd(){return (seed=(seed*16807)%2147483647)/2147483647}
  for(var i=0;i<700;i++){var big=rnd()<.06;
    starList.push({x:rnd()*1920,y:rnd()*1080,r:big?.9+rnd()*.9:.35+rnd()*.6,b:.5+rnd()*.5,tw:rnd()<.45,
      sp:(1+Math.floor(rnd()*3))*6.2832/(LOOP/1000),ph:rnd()*6.28,hue:rnd()<.25?'209,205,255':'255,255,255'})} /* twinkle speeds divide the loop evenly */
  function stars(t){sg.clearRect(0,0,1920,1080);
    starList.forEach(function(s){var a=s.tw?s.b*(.55+.45*Math.sin(t/1000*s.sp+s.ph)):s.b;
      sg.fillStyle='rgba('+s.hue+','+a+')';sg.beginPath();sg.arc(s.x,s.y,s.r,0,6.283);sg.fill();
      if(s.r>1.1){sg.fillStyle='rgba('+s.hue+','+a*.12+')';sg.beginPath();sg.arc(s.x,s.y,s.r*3.2,0,6.283);sg.fill()}})}
  var gg=document.getElementById('grain').getContext('2d'),grains=[],gs=11,gk=-1;
  for(var f=0;f<8;f++){var im=gg.createImageData(960,540),dd=im.data;
    for(var j=0;j<dd.length;j+=4){gs=(gs*16807)%2147483647;dd[j]=dd[j+1]=dd[j+2]=gs&255;dd[j+3]=255}grains.push(im)}
  function grain(t){var k=((Math.floor(t/1000*24)%8)+8)%8;if(k!==gk){gg.putImageData(grains[k],0,0);gk=k}}
  function frame(t){render(t);stars(t);grain(t)}

  /* The frame clock can start a hair before t0, so clamp it; and no single layer may stop the loop. */
  function tick(now){if(!auto)return;requestAnimationFrame(tick);var t=Math.max(0,now-t0);
    try{frame(t)}catch(e){}try{drawGlobe?drawGlobe(t):plates()}catch(e){}}
  frame(0);
  if(drawGlobe)drawGlobe(0);else fetch(PLATE.src).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){return URL.createObjectURL(b)})
    .catch(function(){return PLATE.src}).then(startPlates);
  if(auto)requestAnimationFrame(tick);
  window.__hero={render:frame,stop:function(){auto=false},LOOP:LOOP};

})();
