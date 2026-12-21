/* V7 hero: the world rolls back into a marble, and the Stan ecosystem orbits it. (Charlie, Dec 21)

   One pinned scene, driven by how far you have scrolled through #hero-scene (p, 0 to 1):
     0    - .56  pull back. The planet keeps its top edge in view while its radius shrinks from the
                 horizon-filling world (3255 stage px) to a marble, rolling as it goes. The electric-city
                 video plate shrinks with it and hands over to a live globe drawn on the GPU, which is
                 lined up on the same centre and radius so the two read as one object.
     .50  - .74  the two orbits draw in around the marble, Stan Store then Stanley, and the headline rises.
     .74  - 1    hold: the marble turns, the two products keep orbiting.

   Layers inside .eco, back to front: a product when it is behind the planet, the globe canvas (WebGL2),
   the orbit lines (2D canvas; the far half of each line is clipped away where the planet covers it),
   a product when it is in front, the headline.

   The globe: NASA night-lights imagery (earth-lights.jpg) and a land map (earth-land.jpg), graded to the
   site's purple, with a glass highlight and a thin atmosphere. Without WebGL2 a shaded disc stands in. */
(function(){
  var d=document,hero=d.getElementById('hero'),scene=d.getElementById('hero-scene'),eco=d.getElementById('eco');
  if(!hero||!scene||!eco)return;
  var earth=d.getElementById('earth'),bw=d.getElementById('bigword'),copy=hero.querySelector('.copy'),head=eco.querySelector('.eco-head');
  var grainA=d.getElementById('grain'),grainB=hero.querySelector('.grainfx');
  var glc=d.getElementById('eco-gl'),rc=d.getElementById('eco-rings'),rg=rc.getContext('2d');
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function cl(v){return v<0?0:v>1?1:v}
  function sm(v){v=cl(v);return v*v*v*(v*(v*6-15)+10)}

  /* The planet in the hero's 1920x1080 stage (from hero.js: apex at y 490, radius 1365 x 2.385). */
  var STAGE={apex:490,r:3255.5};
  var PULL=.56;                        /* share of the scroll spent pulling back */
  /* Both products take the same time to go round and start on opposite sides, so they never cross. */
  var ORBITS=[
    {el:d.getElementById('sat-store'),  a:2.3, flat:.30,turn:-17,period:24000,phase:2.6,from:.50},
    {el:d.getElementById('sat-stanley'),a:3.2,flat:.42,turn:21, period:24000,phase:5.9,from:.56}
  ];
  var W=1,H=1,dpr=1,fit=1,apex0=0,R0=1,Rend=100,cyEnd=0,orbitK=1;
  function measure(){
    W=hero.clientWidth;H=hero.clientHeight;dpr=Math.min(2,devicePixelRatio||1);
    fit=Math.max(W/1920,H/1080);apex0=H/2+(STAGE.apex-540)*fit;R0=STAGE.r*fit;
    Rend=Math.max(52,Math.min(150,Math.min(W*.138,H*.14)));
    cyEnd=H*(W<H?.57:.64);orbitK=Math.min(1,(W/2-72)/(3.2*Rend));   /* the wider orbit, with its label, stays on screen */
    [glc,rc].forEach(function(c){var w=Math.round(W*dpr),h=Math.round(H*dpr);if(c.width!==w||c.height!==h){c.width=w;c.height=h}});
    /* the globe canvas lives in the 1920x1080 stage, sized so that it lands exactly on the viewport */
    glc.style.left=(960-W/(2*fit))+'px';glc.style.top=(540-H/(2*fit))+'px';glc.style.width=W/fit+'px';glc.style.height=H/fit+'px';
  }

  /* ---------- the globe ---------- */
  var gl=glc.getContext('webgl2',{premultipliedAlpha:true,antialias:false,alpha:true}),U={},ready=false;
  if(gl){
    var VS='#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    var FS=`#version 300 es
    precision highp float;
    uniform vec3 uC;            // centre x, y and radius, in canvas pixels
    uniform mat3 uM;            // view normal to map space
    uniform vec3 uSun;
    uniform float uSpark,uSmall,uT;
    uniform highp sampler2D uLights,uLand;
    out vec4 o;
    float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    void main(){
      vec2 q=(gl_FragCoord.xy-uC.xy)/uC.z;
      float r=length(q),dpx=(r-1.)*uC.z;
      float edge=1.-smoothstep(-1.,1.,dpx);
      vec3 sun=normalize(uSun);
      float side=.5+.5*smoothstep(-.7,.9,dot(q/max(r,1e-4),sun.xy));
      float h=max(dpx,0.);
      float core=clamp(uC.z*.045,3.,13.),tail=clamp(uC.z*.30,22.,110.);
      float glow=side*(.62*exp(-h/core)+(.20*exp(-h/tail)+.07*exp(-h/(tail*3.2)))*(.35+.65*uSmall));
      vec3 rim=mix(vec3(.36,.29,1.),vec3(.88,.85,1.),exp(-h/(core*.7)));
      vec3 rgb=rim*glow;
      if(dpx<1.){
        vec3 n=vec3(q,sqrt(max(0.,1.-r*r)));
        vec3 ws=uM*n;
        vec2 uv=vec2(atan(ws.x,ws.z)/6.28318530718+.5,.5-asin(clamp(ws.y,-1.,1.))/3.14159265359);
        vec2 dx=dFdx(uv),dy=dFdy(uv);dx.x-=round(dx.x);dy.x-=round(dy.x);
        float L=textureGrad(uLights,uv,dx,dy).r;
        float land=textureGrad(uLand,uv,dx,dy).r;
        float day=smoothstep(-.45,.85,dot(n,sun));
        float big=1.-uSmall;                                   // 1 while the planet fills the screen, 0 as a marble
        vec3 col=mix(vec3(.022,.016,.085),mix(vec3(.12,.09,.40),vec3(.060,.046,.17),big),land)*(.5+.95*day);
        // city lights: the map, plus fine points that only resolve when the planet is large
        vec2 g=uv*vec2(2.,1.)*1300.,id=floor(g),f=fract(g)-.5;
        float rnd=hash(id);
        vec2 off=(vec2(hash(id+7.3),hash(id+19.1))-.5)*.6;
        float pt=smoothstep(.25,0.,length(f-off))*step(.58,rnd)*(.6+.4*sin(uT*1.7+rnd*40.));
        float E=L*(1.5+1.9*uSmall)+pt*(smoothstep(.02,.45,L)*1.3+land*.9)*uSpark*2.;
        col+=vec3(.20,.16,.42)*land*big*uSpark*.28;        // a lit haze over the land while it is close
        E=min(E,2.);
        col+=mix(vec3(.43,.36,1.),vec3(.97,.95,1.),clamp(E*.75,0.,1.))*E*(1.2-.4*day);
        // glass: a tight highlight and a soft one, then the atmosphere seen edge-on
        vec3 hv=normalize(sun+vec3(0.,0.,1.));
        float nh=max(dot(n,hv),0.);
        col+=vec3(.85,.83,1.)*(pow(nh,170.)*.8+pow(nh,14.)*.035)*(.4+.6*uSmall);
        col+=vec3(.36,.29,1.)*pow(1.-n.z,3.)*(.3+.95*day)*(.12+.88*uSmall);
        col=mix(col,rim*side,exp(min(dpx,0.)/core)*.8);
        rgb=mix(rgb,col,edge);
      }
      float alpha=mix(clamp(glow,0.,1.),1.,edge);
      float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
      o=vec4(clamp(rgb+noise/255.,vec3(0.),vec3(alpha)),alpha);
    }`;
    var sh=function(t,src){var x=gl.createShader(t);gl.shaderSource(x,src);gl.compileShader(x);return x};
    var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){gl=null}
    else{
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      var al=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
      ['uC','uM','uSun','uSpark','uSmall','uT','uLights','uLand'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
      gl.uniform3f(U.uSun,-.55,.6,.62);
      var an=gl.getExtension('EXT_texture_filter_anisotropic'),loaded=0;
      [['uLights','earth-lights.jpg'],['uLand','earth-land.jpg']].forEach(function(m,unit){
        var tex=gl.createTexture(),im=new Image();
        gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
        gl.uniform1i(U[m[0]],unit);
        im.onload=function(){
          gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,im);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
          if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
          if(++loaded===2){ready=true;last=-1}
        };
        im.src=m[1];
      });
    }
  }
  /* view normal -> map space: tilt the axis, roll about the horizontal, spin about the pole */
  function rotation(spin,roll,tilt){
    var cy=Math.cos(spin),sy=Math.sin(spin),cx=Math.cos(roll),sx=Math.sin(roll),cz=Math.cos(tilt),sz=Math.sin(tilt);
    var Ry=[cy,0,-sy, 0,1,0, sy,0,cy],Rx=[1,0,0, 0,cx,sx, 0,-sx,cx],Rz=[cz,sz,0, -sz,cz,0, 0,0,1];   /* column-major */
    function mul(a,b){var o=[],i,j,k;for(j=0;j<3;j++)for(i=0;i<3;i++){var s=0;for(k=0;k<3;k++)s+=a[k*3+i]*b[j*3+k];o[j*3+i]=s}return o}
    return mul(Ry,mul(Rx,Rz));
  }
  function drawGlobe(cx,cy,R,u,t){
    if(!gl||!ready)return false;
    var w=glc.width,h=glc.height,X=cx*dpr,Y=h-cy*dpr,Rp=R*dpr,pad=Math.min(Rp*.3,110*dpr)*3.4+8;
    gl.viewport(0,0,w,h);gl.disable(gl.SCISSOR_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    var x0=Math.max(0,Math.floor(X-Rp-pad)),y0=Math.max(0,Math.floor(Y-Rp-pad)),x1=Math.min(w,Math.ceil(X+Rp+pad)),y1=Math.min(h,Math.ceil(Y+Rp+pad));
    if(x1<=x0||y1<=y0)return true;
    gl.enable(gl.SCISSOR_TEST);gl.scissor(x0,y0,x1-x0,y1-y0);
    gl.uniform3f(U.uC,X,Y,Rp);
    /* it rolls toward you while it shrinks (one and a bit turns), then settles into a slow spin */
    var roll=(-1.02+u*7.42),spin=.72+(still?0:t*.00011);
    gl.uniformMatrix3fv(U.uM,false,rotation(spin,roll,-.32*u));
    gl.uniform1f(U.uSpark,sm((R-420)/1500));
    gl.uniform1f(U.uSmall,sm(1-(R-Rend)/(Rend*5)));
    gl.uniform1f(U.uT,still?0:t/1000);
    gl.drawArrays(gl.TRIANGLES,0,3);
    return true;
  }
  function drawDisc(cx,cy,R){   /* stand-in when the GPU globe is not available */
    var g=rg.createRadialGradient(cx-R*.35,cy-R*.4,R*.05,cx,cy,R);
    g.addColorStop(0,'#8f86ff');g.addColorStop(.45,'#4a3ed0');g.addColorStop(1,'#120d3a');
    rg.fillStyle=g;rg.beginPath();rg.arc(cx,cy,R,0,6.2832);rg.fill();
    rg.strokeStyle='rgba(190,184,255,.7)';rg.lineWidth=1.5;rg.stroke();
  }

  /* ---------- the orbits ---------- */
  function orbitPoint(o,th,a){   /* a tilted circle seen from slightly above: x across, y down, z toward you */
    var x=a*Math.cos(th),y=a*Math.sin(th)*o.flat,z=Math.sin(th),c=Math.cos(o.turn*Math.PI/180),s=Math.sin(o.turn*Math.PI/180);
    return [x*c-y*s,x*s+y*c,z];
  }
  function drawOrbit(o,cx,cy,R,a,th,show){
    if(show<=0)return;
    var N=180,i,span=6.2832*show;
    function arc(front){
      rg.beginPath();var pen=false;
      for(i=0;i<=N;i++){var k=i/N,ang=th-k*span,p=orbitPoint(o,ang,a);
        if((p[2]>=0)!==front){pen=false;continue}
        if(pen)rg.lineTo(cx+p[0],cy+p[1]);else{rg.moveTo(cx+p[0],cy+p[1]);pen=true}}
      rg.stroke();
    }
    rg.lineWidth=1.25;rg.strokeStyle='rgba(205,200,255,'+(.42*show).toFixed(3)+')';
    rg.save();rg.beginPath();rg.rect(0,0,W,H);rg.arc(cx,cy,R+1,0,6.2832,true);rg.clip();arc(false);rg.restore();
    arc(true);
    /* a brighter wake behind the product, fading over a third of the way round */
    var T=44,wake=2.1;
    for(i=0;i<T;i++){var a0=th-wake*i/T,a1=th-wake*(i+1)/T,p0=orbitPoint(o,a0,a),p1=orbitPoint(o,a1,a),hid=p0[2]<0&&Math.hypot(p0[0],p0[1])<R;
      if(hid)continue;
      rg.strokeStyle='rgba(226,222,255,'+(.8*show*Math.pow(1-i/T,1.7)).toFixed(3)+')';rg.lineWidth=1.6;
      rg.beginPath();rg.moveTo(cx+p0[0],cy+p0[1]);rg.lineTo(cx+p1[0],cy+p1[1]);rg.stroke()}
  }

  /* ---------- the scene ---------- */
  var seen=true,last=-1,lastT=0,plateMask='';
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[0].isIntersecting}).observe(hero);
  function frame(t){
    requestAnimationFrame(frame);
    if(!seen)return;
    var travel=Math.max(1,scene.offsetHeight-H),p=cl((scrollY-scene.offsetTop)/travel);
    var moving=!still&&p>.02;                    /* the marble and orbits move on their own */
    if(p===last&&!moving&&t-lastT<400)return;
    last=p;lastT=t;
    var u=sm(p/PULL),R=R0*Math.pow(Rend/R0,u),apex=apex0+(cyEnd-Rend-apex0)*u,cx=W/2,cy=apex+R,s=R/R0;

    /* the video plate shrinks about the planet's top point; its outer edges soften as they come into view */
    if(s>.7){earth.style.visibility='';earth.style.transformOrigin='960px '+STAGE.apex+'px';
      earth.style.transform='translate3d(0,'+((apex-apex0)/fit).toFixed(2)+'px,0) scale('+s.toFixed(5)+')';
      var k=cl((1-s)/.035),mk='radial-gradient(ellipse '+(75-25*k).toFixed(1)+'% '+(105-42*k).toFixed(1)+'% at 50% 30%,#000 '+(100-64*k).toFixed(1)+'%,transparent 100%)';
      if(mk!==plateMask){plateMask=mk;[].forEach.call(earth.children,function(v){v.style.webkitMaskImage=v.style.maskImage=mk})}
      earth.style.opacity=(1-sm((.97-s)/.24)).toFixed(3)}
    else earth.style.visibility='hidden';
    bw.style.opacity=cl(1-p*5).toFixed(3);bw.style.transform='translate3d(0,'+(-p*260).toFixed(1)+'px,0)';
    copy.style.opacity=cl(1-p*9).toFixed(3);copy.style.transform='translate3d(0,'+(-p*420).toFixed(1)+'px,0)';
    copy.style.pointerEvents=p>.08?'none':'';

    /* the hero's heavy film grain belongs to the close-up; it clears as the marble forms */
    var clean=sm((1-s)/.55);if(grainA)grainA.style.opacity=(1-clean).toFixed(3);if(grainB)grainB.style.opacity=(.8*(1-clean)).toFixed(3);
    rg.setTransform(dpr,0,0,dpr,0,0);rg.clearRect(0,0,W,H);
    var on=sm((1-s)/.012);                              /* the live globe is ready under the plate almost at once */
    glc.style.opacity=on.toFixed(3);
    if(on>0&&!drawGlobe(cx,cy,R,u,t)&&s<.8){rg.globalAlpha=sm((.8-s)/.1);drawDisc(cx,cy,R);rg.globalAlpha=1}

    ORBITS.forEach(function(o){
      var show=sm((p-o.from)/.16),a=o.a*R*orbitK,th=o.phase+(still?0:t/o.period*6.2832),pt=orbitPoint(o,th,a);
      drawOrbit(o,cx,cy,R,a,th,show);
      var front=pt[2]>=0,sc=(.84+.2*(pt[2]+1)/2)*(.6+.4*show);
      o.el.style.opacity=(show*(front?1:.8)).toFixed(3);
      o.el.style.transform='translate3d('+(cx+pt[0]).toFixed(1)+'px,'+(cy+pt[1]).toFixed(1)+'px,0) scale('+sc.toFixed(3)+')';
      o.el.classList.toggle('front',front);o.el.classList.toggle('can-click',show>.6);
      /* behind the planet: cut the planet's disc out of the product, so it passes out of sight */
      var m='none';
      if(!front&&Math.hypot(pt[0],pt[1])<R+170)m='radial-gradient(circle at '+(100-pt[0]/sc).toFixed(1)+'px '+(23-pt[1]/sc).toFixed(1)+'px,transparent '+(R/sc).toFixed(1)+'px,#000 '+(R/sc+1).toFixed(1)+'px)';
      if(o.m!==m){o.m=m;o.el.style.webkitMaskImage=o.el.style.maskImage=m}
    });
    eco.style.setProperty('--end',sm((p-.6)/.2).toFixed(3));
    var ho=sm((p-.58)/.15);
    head.style.opacity=ho.toFixed(3);head.style.transform='translate(-50%,'+((1-ho)*34).toFixed(1)+'px)';
  }
  function resize(){measure();last=-1}
  addEventListener('resize',resize);measure();
  requestAnimationFrame(frame);
})();
