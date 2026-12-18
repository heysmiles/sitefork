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
  var GLOBE={r:3000,spin:.009,sun:[-.5,.45,.75]},drawGlobe=null;
  (function(){
    var cv=document.createElement('canvas'),gl=cv.getContext('webgl2',{premultipliedAlpha:true,antialias:false});if(!gl)return;
    var VS='#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    var FS=`#version 300 es
    precision highp float;
    uniform vec2 uRes;
    uniform float uAngle, uDetail;
    uniform vec3 uC,uSun;
    uniform highp sampler2D uDay,uCloud,uAtlantic;
    uniform mat3 uB;
    out vec4 o;
    void main(){
      vec2 p=gl_FragCoord.xy*vec2(1920.,1080.)/uRes;
      p.y=1080.-p.y;
      vec2 q=(p-uC.xy)/uC.z;
      q.y=-q.y;
      float r=length(q), d=(r-1.)*uC.z;
      float aa=1200./uRes.x;
      float edge=1.-smoothstep(-aa,aa,d);
      vec3 sun=normalize(uSun);
      float light=.72+.28*smoothstep(-.12,.8,dot(q,sun.xy));
      float h=max(d,0.);
      // Smooth premultiplied glow with a narrow luminous core and a long tail.
      float glow=light*(.34*exp(-h/6.)+.39*exp(-h/34.)+.21*exp(-h/112.));
      vec3 rim=mix(vec3(.31,.22,.94),vec3(.85,.82,1.),exp(-h/10.));
      vec3 rgb=rim*glow;
      if(d<aa){
        vec3 n=vec3(q,sqrt(max(0.,1.-r*r)));
        float ct=cos(uAngle),st=sin(uAngle);
        vec3 ws=uB*vec3(n.x,n.y*ct-n.z*st,n.y*st+n.z*ct);
        vec2 uv=vec2(atan(ws.x,ws.z)/6.28318530718+.5,.5-asin(clamp(ws.y,-1.,1.))/3.14159265359);
        vec2 dx=dFdx(uv),dy=dFdy(uv);
        dx.x-=round(dx.x);dy.x-=round(dy.x);
        float day=textureGrad(uDay,uv,dx,dy).r;
        // Native 2 km NASA crop, 110°W to 40°W and 70°N to 10°N.
        vec2 scale=vec2(21600.,10800.)/vec2(4200.,3600.);
        vec2 tile=uv*scale-vec2(4200.,1200.)/vec2(4200.,3600.);
        vec2 fade=smoothstep(vec2(0.),vec2(.06),min(tile,1.-tile));
        if(fade.x*fade.y>0.)
          day=mix(day,textureGrad(uAtlantic,tile,dx*scale,dy*scale).r,fade.x*fade.y*uDetail);
        float cloud=textureGrad(uCloud,uv,dx,dy).a;
        float lit=max(dot(n,sun),0.);
        float tone=mix(day*1.68,1.,cloud*cloud*.54)*(.12+lit);
        vec3 ground=mix(vec3(.026,.017,.10),vec3(.86,.81,1.),smoothstep(.0,.84,tone));
        ground+=vec3(.24,.18,.69)*light*exp(d/42.);
        ground=mix(ground,rim*light*.94,exp(min(d,0.)/6.));
        // Film grain baked into the globe itself, re-seeded every frame.
        vec2 gc=floor(gl_FragCoord.xy/max(1.,uRes.x/2600.));
        float gr=fract(sin(dot(gc,vec2(12.9898,78.233))+fract(uAngle*913.7)*43.7)*43758.5453)-.5;
        ground=max(ground+gr*(.11+.5*ground),0.);
        rgb=mix(rgb,ground,edge);
      }
      float alpha=mix(glow,1.,edge);
      float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
      o=vec4(clamp(rgb+noise/255.,vec3(0.),vec3(alpha)),alpha);
    }`;
    function sh(t,src){var x=gl.createShader(t);gl.shaderSource(x,src);gl.compileShader(x);return x}
    var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    var al=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
    function U(n){return gl.getUniformLocation(pr,n)}
    var an=gl.getExtension('EXT_texture_filter_anisotropic');
    // NASA Earth Observatory, Blue Marble Next Generation, September 2004 with topography.
    // https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography/
    var large=gl.getParameter(gl.MAX_TEXTURE_SIZE)>=8192;
    var detail=U('uDetail'),ready=false,start;
    function loadMap(name,unit,file){
      var texture=gl.createTexture(),im=new Image();
      function bind(){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,texture)}
      bind();
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
      gl.uniform1i(U(name),unit);
      if(!file)return;
      im.onload=function(){
        bind();
        var mono=unit!==1;
        gl.texImage2D(gl.TEXTURE_2D,0,mono?gl.R8:gl.RGBA,mono?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,im);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
        if(unit===2)gl.uniform1f(detail,1);
        if(unit===0){ready=true;cv.style.opacity=1}
        if(!auto)drawGlobe(0);
      };
      if(unit===0&&large)im.onerror=function(){im.onerror=null;im.src='earth-day.jpg'};
      im.src=file;
    }
    loadMap('uDay',0,large?'earth-relief.jpg':'earth-day.jpg');
    loadMap('uCloud',1,'earth-clouds.png');
    loadMap('uAtlantic',2,large?'earth-atlantic.jpg':null);

    // Rotate along a great circle through Lower Manhattan, heading northeast.
    var rad=Math.PI/180,lon=-74.0060*rad,lat=40.7128*rad,bearing=42*rad;
    var east=[Math.cos(lon),0,-Math.sin(lon)];
    var north=[-Math.sin(lat)*Math.sin(lon),Math.cos(lat),-Math.sin(lat)*Math.cos(lon)];
    var city=[Math.cos(lat)*Math.sin(lon),Math.sin(lat),Math.cos(lat)*Math.cos(lon)];
    function heading(angle){return east.map(function(x,i){return x*Math.sin(angle)+north[i]*Math.cos(angle)})}
    gl.uniformMatrix3fv(U('uB'),false,heading(bearing+Math.PI/2).concat(heading(bearing),city));
    var pass=Math.asin(1-113/GLOBE.r);
    gl.uniform3f(U('uC'),960,LOOK.apexY+GLOBE.r,GLOBE.r);gl.uniform3fv(U('uSun'),GLOBE.sun);
    cv.style.cssText='position:absolute;left:0;top:0;width:1920px;height:1080px;opacity:0;transition:opacity 1.2s';
    earth.classList.add('gl');earth.style.webkitMaskImage=earth.style.maskImage='none';earth.appendChild(cv);
    var seen=true;if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[0].isIntersecting}).observe(hero);
    var uRes=U('uRes'),angle=U('uAngle');
    var A0=Math.asin(1-170/GLOBE.r),LOOP=(A0-Math.asin(1-640/GLOBE.r))/GLOBE.spin,shown=1;
    drawGlobe=function(t){
      if(!ready||(!seen&&auto))return;
      if(start===undefined)start=t;
      var sc=Math.max(hero.clientWidth/1920,hero.clientHeight/1080);
      var w=Math.min(3840,Math.round(1920*sc*(devicePixelRatio||1))),h=Math.round(w*9/16);
      if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
      gl.viewport(0,0,w,h);
      gl.uniform2f(uRes,w,h);
      /* Stay over New York: the city drifts from the horizon down the frame, then the pass fades and replays. */
      var u=((t-start)/1000)%LOOP,vis=!auto||(u>.15&&u<LOOP-1.4)?1:0;
      if(vis!==shown){shown=vis;cv.style.opacity=vis}
      gl.uniform1f(angle,auto?A0-u*GLOBE.spin:pass);
      gl.drawArrays(gl.TRIANGLES,0,3);
    };
    if(!auto)addEventListener('resize',function(){drawGlobe(0)});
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
