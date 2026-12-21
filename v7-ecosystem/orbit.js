/* V7 hero: the world rolls back into a marble, and the Stan ecosystem orbits it. (Charlie, Dec 21)

   One pinned scene, driven by how far you have scrolled through #hero-scene (p, 0 to 1):
     0    - .56  pull back. The planet keeps its top edge in view while its radius shrinks from the
                 horizon-filling world (3255 stage px) to a marble, rolling as it goes. The electric-city
                 video plate shrinks with it and hands over to a live globe drawn on the GPU, which is
                 lined up on the same centre and radius so the two read as one object.
     .50  - .74  the two orbits fade in around the marble, Stan Store then Stanley, and the headline rises.
     .74  - 1    hold: the marble turns, the two products keep orbiting.

   Layers inside .eco, back to front: a product when it is behind the planet, the globe canvas (WebGL2),
   the orbit lines (2D canvas; the far half of each line is clipped away where the planet covers it),
   a product when it is in front, the headline.

   The globe: NASA night-lights imagery (earth-lights.jpg) and a land map (earth-land.jpg), graded to the
   site's purple, with a thin atmosphere. Without WebGL2 a shaded disc stands in. */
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
  /* THE ECOSYSTEM. Three rings lie in one plane round the world, one inside the next, so they never cross.
     What Stan does travels on them: the store's parts on the two inner rings, the AI tools on the outer one.
     The whole system turns as one piece, like a wheel. The eight things sit at eight evenly spaced angles, and
     neighbours are always on different rings, so no two badges or labels can ever meet.
     a: ring size in world radii. from: where in the scroll it fades in. */
  var RINGS=[{a:2.3,from:.50},{a:3.15,from:.54},{a:4,from:.58}],TURN_MS=76000;
  var TILT={flat:.4,turn:-7,sway:3.4};       /* how the shared plane is seen: squash of the circles, and a slight lean */
  var IC={   /* one family of line icons, drawn on a 24 grid */
    plane:'<path d="M21 3 10.5 13.5"/><path d="M21 3l-6.6 18-3.9-7.5L3 9.6z"/>',
    people:'<circle cx="9" cy="8" r="3.2"/><path d="M2.8 19.5c.5-3.4 3-5.3 6.2-5.3s5.7 1.900 6.200 5.300"/><path d="M15.300 5.100a3.200 3.200 0 0 1 0 5.800"/><path d="M17.800 14.600c1.900.7 3.100 2.400 3.400 4.900"/>',
    cap:'<path d="M12 4 2 9l10 5 10-5z"/><path d="M6 11.300V16c1.700 1.600 3.700 2.400 6 2.400s4.300-.8 6-2.400v-4.700"/><path d="M22 9v5.500"/>',
    box:'<path d="M12 3 3.500 7.500v9L12 21l8.500-4.500v-9z"/><path d="M3.500 7.500 12 12l8.500-4.500"/><path d="M12 12v9"/>',
    chat:'<path d="M20.500 11.700a8.200 8.200 0 0 1-12 7.300L3.500 20.500 5 15.700A8.200 8.200 0 1 1 20.500 11.700z"/><path d="M8.500 11.700h.01M12.300 11.700h.01M16.100 11.700h.01"/>',
    grow:'<path d="M3 17.500 9 11.500l4 4 8-8.500"/><path d="M15.500 7H21v5.500"/><path d="M5 4.500v3M3.500 6h3"/>',
    video:'<rect x="2.800" y="5.500" width="13" height="13" rx="3"/><path d="m15.800 10.300 5.400-2.800v9l-5.400-2.800"/><path d="m8 9.600 3.700 2.400L8 14.400z" fill="currentColor"/>',
    cal:'<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/><path d="m9 15 2.200 2.200 3.900-4"/>'
  };
  var SATS=[   /* at: place round the wheel, in eighths of a turn */
    {ring:2,at:0,label:'AI Video Editor',ic:'video',app:1},
    {ring:0,at:1,label:'Digital Products',ic:'box'},
    {ring:1,at:2,label:'Newsletters',ic:'plane'},
    {ring:2,at:3,label:'AI Growth Agent',ic:'grow',app:1},
    {ring:0,at:4,label:'Courses',ic:'cap'},
    {ring:1,at:5,label:'DM Automations',ic:'chat'},
    {ring:2,at:6,label:'Content Scheduler',ic:'cal',app:1},
    {ring:0,at:7,label:'Community',ic:'people'}
  ];
  SATS.forEach(function(g){
    var e=d.createElement('div');e.className='orb'+(g.app?' app':'');
    e.innerHTML='<span class="oi"><svg viewBox="0 0 24 24" aria-hidden="true">'+IC[g.ic]+'</svg></span><span class="ol"><b></b></span>';
    e.querySelector('b').textContent=g.label;eco.insertBefore(e,eco.firstChild);g.el=e;g.m='';
  });
  var BOX=[170,110],ICON=58;          /* the icon's centre inside a product's box (see .orb in style.css), and its size */
  var W=1,H=1,dpr=1,fit=1,apex0=0,R0=1,Rend=100,cyEnd=0,orbitK=1;
  /* the proof (second half of the scene): the world's size and place, the portrait size, the ring they travel */
  var Rbig=200,cyBig=0;
  var VH=[300,133,70];              /* scroll given to each act, in vh: the ecosystem (p), the proof (q), the hand-off to the phone (r) */
  function measure(){
    W=hero.clientWidth;H=hero.clientHeight;dpr=Math.min(2,devicePixelRatio||1);
    fit=Math.max(W/1920,H/1080);apex0=H/2+(STAGE.apex-540)*fit;R0=STAGE.r*fit;
    Rend=Math.max(52,Math.min(150,Math.min(W*.138,H*.14)));
    ICON=SATS[0].el.querySelector('.oi').offsetWidth||52;headBottom=head.offsetTop+head.offsetHeight;
    cyEnd=H*(W<H?.57:.64);orbitK=Math.min(1,(W/2-(W<700?40:84))/(4*Rend));   /* the widest ring, with its labels, stays on screen */
    Rbig=Math.min(H*.205,W*.36);cyBig=H*(W<H?.47:.5);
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
    uniform float uSpark,uSmall,uT,uDpr;
    uniform highp sampler2D uLights,uLand;
    uniform mat3 uP;            // view normal to the frame the planet has in the hero
    uniform float uCity;        // hero version B: the planet itself wears a lit city while it is close
    out vec4 o;
    float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
    /* The electric city of hero version B, drawn on the planet's own surface. nd is the surface point in the frame
       the planet has in the hero, so at the start nd.xy is simply where it is on screen, and the city is laid out
       the way the film frames it: a ground plane running away to the planet's edge, with avenues converging on
       the horizon, cross streets, an island between two dark rivers, a park, towers in the centre, and a haze
       where the streets get finer than a pixel. It is pinned to the planet, so it turns and shrinks with it. */
    vec4 city(vec3 nd){
      float r=length(nd.xy),h=1.-r;
      float Z=14./(h+.06),X=atan(nd.x,nd.y)*Z*1.2;
      float cover=smoothstep(0.,.12,nd.z)*(1.-smoothstep(.42,.72,h));
      Z+=uT*2.4;X+=Z*.085-9.;                                                    // drifting forward over it
      float wob=2.6*sin(Z*.017)+3.4*(vnoise(vec2(Z*.03,3.))-.5);
      float xi=X-wob;                                                           // across the island
      float wl=7.6+3.*vnoise(vec2(Z*.027,9.)),wr=6.8+2.4*vnoise(vec2(Z*.023,17.));
      float rivL=smoothstep(-wl-6.5-4.*vnoise(vec2(Z*.018,5.)),-wl-5.6,xi)*(1.-smoothstep(-wl-.5,-wl+.3,xi));
      float rivR=smoothstep(wr-.3,wr+.5,xi)*(1.-smoothstep(wr+3.4,wr+4.2,xi));
      float water=max(rivL,rivR);
      float island=smoothstep(-wl+.3,-wl+1.,xi)*(1.-smoothstep(wr-1.,wr-.3,xi));
      float zc=mod(Z,260.);
      float pe=min(2.4-abs(xi+.4),min(zc-66.,108.-zc)),park=island*step(0.,pe);
      // the island keeps one straight grid; the land either side has its own, turned
      // (the switch between the two grids is made out in the rivers, where it cannot be seen)
      float onI=step(-wl-1.2,xi)*step(xi,wr+1.2);
      vec2 p=mix(mat2(.82,.57,-.57,.82)*vec2(X,Z*.5)*vec2(1.,2.)+vec2(0.,xi<0.?31.:67.),vec2(X,Z),onI);
      vec2 fw=fwidth(vec2(X,Z));float px=max(fw.x,fw.y*.5);
      float dn=vnoise(p*vec2(.07,.03)+5.),dn2=vnoise(p*vec2(.23,.1)+9.);
      float dens=mix(.10+.62*dn*dn2,.42+.58*dn,island);
      float core=island*smoothstep(.4,.75,vnoise(vec2(Z*.016,41.)))*(1.-smoothstep(2.,6.5,abs(xi+.2)));
      // each street is a thin bright line with a soft spill of light either side; both are widened by the size of
      // a pixel, so a street never gets thinner than the screen can draw and nothing shimmers as it drifts
      float da=.5-abs(fract(p.x)-.5),ds=.5-abs(fract(p.y*.5)-.5);
      float av=1.-smoothstep(0.,.05+px*1.15,da)+.10*(1.-smoothstep(0.,.2+px,da));
      float st=1.-smoothstep(0.,.07+px*2.3,ds)+.07*(1.-smoothstep(0.,.2+px*2.,ds));
      float sa=hash(floor(vec2(p.x+.5,p.y*.06))),ss=hash(floor(vec2(p.x*.35,p.y*.5+.5))+31.);
      float lines=av*(.16+1.35*sa*sa)+st*(.05+.8*ss*ss*ss);
      vec2 b=p*vec2(2.,1.);float bh=hash(floor(b)+77.);vec2 bf=fract(b);
      float lit=smoothstep(.8,.99,bh)*step(.14,bf.x)*step(bf.x,.86)*step(.12,bf.y)*step(bf.y,.88)*(.25+.75*hash(floor(b)+3.));
      lit*=1.-smoothstep(.2,.6,px);
      float warm=step(.988,hash(floor(b*1.7)+211.))*smoothstep(.5,.2,length(fract(b*1.7)-.5));
      // towers: narrow bars that stand up from the densest blocks (toward the horizon is up)
      vec2 tw=vec2(X,Z)*vec2(1.5,.16);vec2 tf=fract(tw);float th=hash(floor(tw)+131.);
      float tower=core*step(.7,th)*step(.38,tf.x)*step(tf.x,.62)*(1.-smoothstep(0.,.3+.7*hash(floor(tw)+7.),tf.y))*(1.-tf.y*.5);
      float fine=1.-smoothstep(.26,.95,px);
      float L=mix(.2*dens+.5*core,(lines+lit)*(dens+core*1.2)+tower*2.2,fine);
      L*=1.-.94*park;L+=park*fine*.45*(1.-smoothstep(0.,.14,pe));               // the park is dark, with a lit edge
      vec3 ground=vec3(.024,.032,.036)+vec3(.022,.016,.045)*dens*(1.-park);
      vec3 c=ground+mix(vec3(.66,.50,1.),vec3(1.,.9,1.),smoothstep(.25,1.3,L))*L;
      c+=vec3(1.,.72,.5)*warm*fine*(.3+dens)*(1.-park)*.9;
      c+=vec3(.36,.24,.78)*(dens*dens*.03+core*.16)*(1.-park);
      c=mix(c,vec3(.008,.014,.020)+vec3(.06,.045,.12)*(1.-fine)*.5,water);
      c+=vec3(.5,.38,1.)*(1.-fine)*smoothstep(.05,0.,h)*.3;                     // the glow that gathers at the horizon
      return vec4(c,cover);
    }
    void main(){
      vec2 q=(gl_FragCoord.xy-uC.xy)/uC.z;
      float r=length(q),dpx=(r-1.)*uC.z;
      float edge=1.-smoothstep(-1.,1.,dpx);
      vec3 sun=normalize(uSun);
      float side=.5+.5*smoothstep(-.7,.9,dot(q/max(r,1e-4),sun.xy));
      float h=max(dpx,0.);
      float core=clamp(uC.z*.045,3.,13.),tail=clamp(uC.z*.30,22.*uDpr,110.*uDpr);
      float glow=side*(.62*exp(-h/core)+(.20*exp(-h/tail)+.07*exp(-h/(tail*3.2)))*(.35+.65*uSmall));
      glow*=1.-smoothstep(tail*2.2,tail*4.4,h);        // and it is fully gone well inside the box that gets drawn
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
        if(uCity>0.){vec4 ct=city(uP*n);col=mix(col,ct.rgb,ct.a*uCity);}
        // the atmosphere seen edge-on (no fixed highlight: the only light is the planet's own)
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
      ['uC','uM','uSun','uSpark','uSmall','uT','uDpr','uLights','uLand','uCity','uP'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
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
  var spinB=0,spinT=0,M0B=rotation(.72,-1.02,0);
  function drawGlobe(cx,cy,R,u,t){
    if(!gl||!ready)return false;
    var w=glc.width,h=glc.height,X=cx*dpr,Y=h-cy*dpr,Rp=R*dpr,pad=Math.max(22*dpr,Math.min(Rp*.3,110*dpr))*4.6+8;
    gl.viewport(0,0,w,h);gl.disable(gl.SCISSOR_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    var x0=Math.max(0,Math.floor(X-Rp-pad)),y0=Math.max(0,Math.floor(Y-Rp-pad)),x1=Math.min(w,Math.ceil(X+Rp+pad)),y1=Math.min(h,Math.ceil(Y+Rp+pad));
    if(x1<=x0||y1<=y0)return true;
    gl.enable(gl.SCISSOR_TEST);gl.scissor(x0,y0,x1-x0,y1-y0);
    gl.uniform3f(U.uC,X,Y,Rp);
    /* it rolls toward you while it shrinks (one and a bit turns), then settles into a slow spin */
    /* hero version B (the planet itself in the hero): it holds still over the city while close, and picks up its
       usual turn once it has pulled away */
    var cityOn=hero.getAttribute('data-globe')==='b';
    if(cityOn&&!still&&spinT&&u>.5)spinB+=Math.min(100,t-spinT)*.00011;spinT=t;if(spinB>3.14159)spinB-=6.28318;
    var roll=(-1.02+u*7.42)+fwd,spin=cityOn?.72+spinB*sm((u-.3)/.5):.72+(still?0:t*.00011);
    gl.uniform1f(U.uCity,cityOn?sm((R-Rend*2.5)/(R0*.45)):0);
    Mcur=rotation(spin,roll,-.32*u);gl.uniformMatrix3fv(U.uM,false,Mcur);
    if(cityOn){var P=[],i,j,k;for(j=0;j<3;j++)for(i=0;i<3;i++){var a=0;for(k=0;k<3;k++)a+=M0B[i*3+k]*Mcur[j*3+k];P[j*3+i]=a}gl.uniformMatrix3fv(U.uP,false,P)}
    gl.uniform1f(U.uSpark,sm((R-420)/1500));
    gl.uniform1f(U.uSmall,sm(1-(R-Rend)/(Rend*5)));
    gl.uniform1f(U.uT,still?0:t/1000);gl.uniform1f(U.uDpr,dpr);
    gl.drawArrays(gl.TRIANGLES,0,3);
    return true;
  }
  function drawDisc(cx,cy,R){   /* stand-in when the GPU globe is not available */
    var g=rg.createRadialGradient(cx-R*.35,cy-R*.4,R*.05,cx,cy,R);
    g.addColorStop(0,'#8f86ff');g.addColorStop(.45,'#4a3ed0');g.addColorStop(1,'#120d3a');
    rg.fillStyle=g;rg.beginPath();rg.arc(cx,cy,R,0,6.2832);rg.fill();
    rg.strokeStyle='rgba(190,184,255,.7)';rg.lineWidth=1.5;rg.stroke();
  }

  /* ---------- wins around the world ----------
     Once the marble has settled, a small dot pings somewhere on the side of the planet facing you, a thin
     line rises from it, and a line of text appears above the orbits for a few seconds.
     PLACEHOLDER COPY: these people and numbers are invented examples. Replace them with real, cleared
     customer moments (or a live feed) before this page goes anywhere public. */
  var WINS=[
    [6.5,3.4,"Amara\u2019s post just hit 50K likes"],
    [35.7,139.7,"Leo just sold a digital product for $299"],
    [-23.5,-46.6,"Thiago just booked a coaching call"],
    [51.5,-.1,"Imogen just hit 10K followers"],
    [40.7,-74,"Dev just made his first $1,000"],
    [34,-118.2,"Marisol just launched her course"],
    [19.4,-99.1,"Ximena just sold out her workshop"],
    [43.7,-79.4,"Priya\u2019s reel just hit 1M views"],
    [-33.9,151.2,"Callum just sold a preset pack for $35"],
    [19.1,72.9,"Sam just hit 1,000 subscribers"],
    [-1.3,36.8,"Grace just sold an ebook for $19"],
    [52.5,13.4,"Jonas just made his first sale"],
    [48.9,2.35,"Chloe just booked a brand deal"],
    [37.6,127,"Hana\u2019s post just hit 80K likes"],
    [14.6,121,"Bea just sold a template for $49"],
    [25.2,55.3,"Layla just opened her store"],
    [-33.9,18.4,"Noah just sold a course for $149"],
    [-34.6,-58.4,"Mateo just sold a membership"],
    [-6.2,106.8,"Maya just hit 5K email subscribers"],
    [59.3,18.1,"Astrid just sold the last seat in her class"],
    [1.35,103.8,"Zoe\u2019s video just went viral"],
    [41.9,12.5,"Marco\u2019s reel just hit 2M views"],
    [33.75,-84.4,"Jade just hit 100K followers"]
  ].map(function(w){var la=w[0]*Math.PI/180,lo=w[1]*Math.PI/180;
    return {v:[Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo)],text:w[2]}});
  var fwd=0;                         /* extra forward roll, used while the world grows for the proof */
  var Mcur=null,pings=[],recent=[],nextPing=0,LIFE=4800,headBottom=0;
  var tags=[0,1].map(function(){var e=d.createElement('div');e.className='ping';e.setAttribute('aria-hidden','true');eco.appendChild(e);return {el:e,busy:false}});
  function onGlobe(v){   /* map direction -> where it is on the planet as you see it: x right, y up, z toward you */
    var m=Mcur;return [m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
  }
  function drawPings(cx,cy,R,p,t){
    if(!Mcur||still)return;
    var settled=p>.72;
    if(settled&&t>nextPing&&pings.length<2){
      var free=tags.filter(function(g){return !g.busy})[0];
      var pool=WINS.filter(function(w){return recent.indexOf(w)<0&&onGlobe(w.v)[2]>.5});
      if(free&&pool.length){var w=pool[Math.floor(Math.random()*pool.length)];
        free.busy=true;free.el.textContent=w.text;pings.push({w:w,t0:t,tag:free,row:tags.indexOf(free)});
        recent.push(w);if(recent.length>3)recent.shift();   /* no repeat within the last three */
        /* mostly one at a time: usually wait out the current one; about 1 in 4 overlaps */
        nextPing=t+(Math.random()<.26?2000+Math.random()*1200:4700+Math.random()*2100)}
      else nextPing=t+500;
    }
    for(var i=pings.length-1;i>=0;i--){
      var g=pings[i],k=(t-g.t0)/LIFE,n=onGlobe(g.w.v);
      if(k>=1||!settled&&k<.8){g.t0=Math.min(g.t0,t-LIFE*.86);k=(t-g.t0)/LIFE}      /* leaving the scene: wrap up quickly */
      if(k>=1){g.tag.busy=false;g.tag.el.style.opacity=0;pings.splice(i,1);continue}
      var facing=cl((n[2]-.08)/.25),life=sm(k/.1)*(1-sm((k-.84)/.16))*facing;
      var x=cx+n[0]*R,y=cy-n[1]*R,ringTop=cy-R*(1+.7*orbitK),ly=headBottom+Math.max(28,Math.min(64,(ringTop-headBottom)*.5,ringTop-headBottom-30))+g.row*36,half=g.tag.el.offsetWidth/2+10,lx=Math.max(half,Math.min(W-half,x));
      /* the dot and its radar ripple */
      for(var r=0;r<2;r++){var q=((t-g.t0)/1500+r*.5)%1;
        rg.strokeStyle='rgba(222,218,255,'+(life*.75*(1-q)*(1-q)).toFixed(3)+')';rg.lineWidth=1;
        rg.beginPath();rg.ellipse(x,y,(2.5+15*q),(2.5+15*q)*(.45+.55*n[2]),0,0,6.2832);rg.stroke()}
      rg.fillStyle='rgba(255,255,255,'+life.toFixed(3)+')';rg.beginPath();rg.arc(x,y,2.2,0,6.2832);rg.fill();
      /* the line rises from the dot and thins out toward the text */
      var rise=sm((k-.05)/.16),ty=ly+13,ex=x+(lx-x)*rise,ey=y+(ty-y)*rise;
      if(rise>0&&ey<y){var gr=rg.createLinearGradient(x,y,ex,ey);
        gr.addColorStop(0,'rgba(222,218,255,'+(life*.85).toFixed(3)+')');gr.addColorStop(1,'rgba(222,218,255,'+(life*.12).toFixed(3)+')');
        rg.strokeStyle=gr;rg.lineWidth=1;rg.beginPath();rg.moveTo(x,y);rg.lineTo(ex,ey);rg.stroke()}
      var show=sm((k-.16)/.1)*(1-sm((k-.8)/.16))*facing;
      g.tag.el.style.opacity=show.toFixed(3);
      g.tag.el.style.transform='translate3d('+lx.toFixed(1)+'px,'+(ly+(1-show)*8).toFixed(1)+'px,0) translate(-50%,-50%) scale('+(.92+.08*show).toFixed(3)+')';
    }
  }

  /* ---------- the orbits ---------- */
  function orbitPoint(o,th,a){   /* a tilted circle seen from slightly above: x across, y down, z toward you */
    var x=a*Math.cos(th),y=a*Math.sin(th)*o.f,z=Math.sin(th),c=Math.cos(o.tn*Math.PI/180),s=Math.sin(o.tn*Math.PI/180);
    return [x*c-y*s,x*s+y*c,z];
  }
  function drawOrbit(o,cx,cy,R,a,show){
    if(show<=0)return;
    /* The whole ring fades in. It is drawn in short pieces so the near side can be brighter and a touch
       heavier than the far side, which is what makes it read as a hoop in space and not a flat ellipse. */
    var N=420,i,pts=[];                     /* fine enough that the tail below lies exactly on it */
    for(i=0;i<=N;i++)pts.push(orbitPoint(o,i/N*6.2832,a));
    function pass(frontOnly){
      for(i=0;i<N;i++){var p0=pts[i],p1=pts[i+1],z=(p0[2]+p1[2])/2;
        if(frontOnly&&z<0)continue;
        var near=(z+1)/2;
        rg.strokeStyle='rgba(205,200,255,'+(show*(.13+.36*near*near)).toFixed(3)+')';rg.lineWidth=.8+.8*near;
        rg.beginPath();rg.moveTo(cx+p0[0],cy+p0[1]);rg.lineTo(cx+p1[0],cy+p1[1]);rg.stroke()}
    }
    rg.save();rg.setLineDash([5,7]);
    rg.save();rg.beginPath();rg.rect(0,0,W,H);rg.moveTo(cx+R+.5,cy);rg.arc(cx,cy,R+.5,0,6.2832,true);rg.clip();pass(false);rg.restore();
    rg.save();rg.beginPath();rg.arc(cx,cy,R+.5,0,6.2832);rg.clip();pass(true);rg.restore();
    rg.restore();
  }
  /* Each thing on a ring trails light along the ring itself: a fine bright line, strongest where it leaves the
     badge, thinning out and dissolving into the dotted ring a quarter of the way round, with a faint soft stroke
     under it. The badges are drawn above this canvas and are solid, so the line runs unbroken beneath them.
     vis: how much of the badge is in view (it sinks to 0 as the badge passes behind the world), so nothing pops. */
  function drawTail(o,pt,cx,cy,R,a,th,show,near,vis){
    if(show<=0)return;
    var T=64,len=1.3,i,x=cx+pt[0],y=cy+pt[1];
    if(vis>0){var g=rg.createRadialGradient(x,y,0,x,y,40);g.addColorStop(0,'rgba(140,128,255,'+(.16*show*vis*(.6+.4*near)).toFixed(3)+')');g.addColorStop(1,'rgba(140,128,255,0)');
      rg.fillStyle=g;rg.beginPath();rg.arc(x,y,40,0,6.2832);rg.fill()}
    rg.lineCap='round';
    for(var pass=0;pass<2;pass++)for(i=0;i<T;i++){
      var q0=orbitPoint(o,th-len*i/T,a),q1=orbitPoint(o,th-len*(i+1)/T,a),k=Math.pow(1-i/T,1.9),dn=(q0[2]+1)/2;
      if(q0[2]<0&&Math.hypot(q0[0],q0[1])<R+1)continue;            /* this stretch of ring is behind the world */
      rg.strokeStyle=pass?'rgba(236,233,255,'+(.9*show*k*(.5+.5*dn)).toFixed(3)+')':'rgba(132,118,255,'+(.13*show*k*(.5+.5*dn)).toFixed(3)+')';
      rg.lineWidth=pass?(.9+1.2*k)*(.8+.3*dn):(2+4*k);
      rg.beginPath();rg.moveTo(cx+q0[0],cy+q0[1]);rg.lineTo(cx+q1[0],cy+q1[1]);rg.stroke()}
    rg.lineCap='butt';
  }

  /* ---------- the proof: portraits circling the world ---------- */
  /* name, Instagram handle, follower count (rounded down, public trackers, Dec 2026) and a one-liner.
     Check each with the person before this goes anywhere public. Add a person here and the ring uses them. */
  /* The order below is the order they pass you in. It alternates men and women; with eleven people (six men) the
     one unavoidable pair of men is Andrew, last, and Joel, first, where the round starts again. */
  var PEOPLE=[
    {src:'photos/1.jpg?v=3',name:'Joel Roache',ig:'@joelroac',followers:'360K+',about:'Founder of the Creative Minds Creator retreats'},
    {src:'photos/2.jpg?v=3',name:'Maggie Sellers',ig:'@maggiesellersreum',followers:'100K+',about:'Co\u2011founder of Hot Smart Rich'},
    {src:'photos/5.jpg?v=3',name:'Steven Bartlett',ig:'@steven',followers:'5.2M+',about:'Founder of The Diary of a CEO'},
    {src:'photos/6.jpg?v=3',name:'Abigail Peugh',ig:'@abigailpeugh',followers:'100K+',about:'Over $1M made on Stan Store'},
    {src:'photos/7.jpg?v=3',name:'Simon Squibb',ig:'@simonsquibb',followers:'7.2M+',about:'Founder of HelpBnk'},
    {src:'photos/8.jpg?v=3',name:'Arlan Hamilton',about:'Founder of Backstage Capital'},     /* Instagram handle and count not confirmed: left off */
    {src:'photos/9.jpg?v=3',name:'Chris Do',ig:'@thechrisdo',followers:'1M+',about:'Founder of The Futur'},
    {src:'photos/11.jpg?v=3',name:'Millie Adrian',ig:'@itsmodernmillie',followers:'340K+',about:'Creator of Modern Millie'},
    {src:'photos/10.jpg?v=3',name:'Sahil Bloom',ig:'@sahilbloom',followers:'1M+',about:'Author of The 5 Types of Wealth'},
    {src:'photos/12.jpg?v=3',name:'Nadya Okamoto',ig:'@nadyaokamoto',about:'Co\u2011founder of August'},     /* Instagram count not confirmed: left off */
    {src:'photos/13.jpg',name:'Andrew Yeung',about:'Founder of Fibe'}     /* personal Instagram handle not confirmed: left off */
  ];
  /* The ring is one film strip of portraits, shoulder to shoulder, going right round the world like a planet's
     ring. It is drawn on the 2D canvas with real perspective: the camera sits close and a little above, so each
     portrait swells as it swings toward you, then shrinks and dims as it goes round the back, where the planet
     hides it. Tap a portrait near the front and the ring holds while that person's card shows. */
  var sideL=d.getElementById('eco-sl'),sideR=d.getElementById('eco-sr');
  /* THE TWO TICKERS. Each number is an odometer: every two or three seconds it jumps up by a few thousand: the
     digits that change roll round together, land together, and the number then sits still until the next roll.
     What it shows is NOT a live figure. On load each starts from an estimate (a stated total on a fixed date plus a
     steady yearly rate), and from then on the jumps are for show: they are far bigger than the real pace, so the
     number is only meaningful to the nearest million or so. Replace with real data before this goes public.
       Earned on Stan: $825,000,000 on 21 Dec 2026, $300M a year. Jumps of $1,000 to $4,800.
       Impressions with Stanley: 1,223,000,000 on 21 Dec 2026 (placeholder), about 1.1B a year. Jumps of 12,000 to 90,000. */
  var TICK0=Date.UTC(2026,11,21,20,0,0),YEAR=31557600000,tickOn=false;
  var TICKS=[{el:d.getElementById('tick-gmv'),base:825e6,perYear:300e6,pre:'$',lo:1000,hi:4800,wait:[2000,3400]},
             {el:d.getElementById('tick-imp'),base:1223e6,perYear:1.1e9,pre:'',lo:12000,hi:90000,wait:[1800,3200]}];
  function fmt(n){return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
  var STEPS=4;      /* cells a changing digit rolls through; the same for every digit, so they all land on the same instant */
  TICKS.forEach(function(g){
    if(!g.el)return;
    g.v=Math.floor(g.base+g.perYear*Math.max(0,Date.now()-TICK0)/YEAR);g.cols=[];g.next=0;
    var txt=g.pre+fmt(g.v);g.el.textContent='';
    for(var i=0;i<txt.length;i++){var ch=txt.charAt(i);
      if(ch<'0'||ch>'9'){var sp=d.createElement('span');sp.className='od-s';sp.textContent=ch;g.el.appendChild(sp);continue}
      var col=d.createElement('span'),strip=d.createElement('span');col.className='od';strip.className='od-i';
      for(var k=0;k<=STEPS;k++){var c=d.createElement('i');c.textContent=ch;strip.appendChild(c)}
      col.appendChild(strip);g.el.appendChild(col);g.cols.push({strip:strip,d:+ch});
    }
  });
  function roll(g,v){
    var ds=String(v),i,k,moved=[];if(ds.length!==g.cols.length)return;   /* (a new digit would need a rebuild; not reachable in a session) */
    for(i=0;i<ds.length;i++){var o=g.cols[i],n=+ds.charAt(i);if(n===o.d)continue;
      /* this reel: the old digit, a few passing digits, the new digit. Start at the top, with no animation yet. */
      var cells=o.strip.children;cells[0].textContent=o.d;cells[STEPS].textContent=n;
      for(k=1;k<STEPS;k++)cells[k].textContent=(o.d+k*3+i)%10;
      o.strip.style.transition='none';o.strip.style.transform='translateY(0)';o.d=n;moved.push(o)}
    if(!moved.length){g.v=v;return}
    void g.el.offsetWidth;                     /* let the browser take in the starting position */
    /* then every reel that changes makes the identical move in the same instant, and they stop together */
    moved.forEach(function(o){o.strip.style.transition='transform 640ms cubic-bezier(.3,.7,.2,1)';o.strip.style.transform='translateY(-'+STEPS+'em)'});
    g.v=v;
  }
  (function loop(){
    var now=performance.now();
    if(tickOn&&!still&&!d.hidden)TICKS.forEach(function(g){if(!g.el||now<g.next)return;
      if(g.next)roll(g,g.v+Math.round(g.lo+Math.random()*(g.hi-g.lo)));
      g.next=now+g.wait[0]+Math.random()*(g.wait[1]-g.wait[0])});
    setTimeout(loop,120)})();
  var halo=d.getElementById('halo'),num=d.getElementById('eco-num'),rot=.2,rotT=0,open=null,quads=[];
  var RK=1.6,CAM=1.1;      /* ring radius in planet radii; camera distance in ring radii. The camera is close to the ring's near edge. */
  /* The strip is vast: a couple of hundred small portraits. The few passing the front are magnified, the way icons
     swell in a dock, and their neighbours are eased apart to make room, so the strip stays shoulder to shoulder.
     MAG is how much the middle one swells, SPREAD how wide the swell is (radians). WARP turns a place on the strip
     into an angle round the ring with that swell applied. */
  var MAG=1,SPREAD=.085,WARP=[],WU=0;   /* MAG 1: no swell. The portraits grow by perspective alone as they come round to you. */
  function swell(a){return 1+(MAG-1)*Math.exp(-(a*a)/(SPREAD*SPREAD))}
  (function(){var N=2880,u=0,da=3.14159265/N;WARP.push(0);for(var i=0;i<N;i++){u+=da/swell((i+.5)*da);WARP.push(u)}WU=u})();
  function angleAt(v){                      /* v: place on the strip, any real number; returns an angle in -PI..PI */
    v=((v+WU)%(2*WU)+2*WU)%(2*WU)-WU;var s=v<0?-1:1,x=v*s,lo=0,hi=WARP.length-1;
    while(hi-lo>1){var md=(lo+hi)>>1;if(WARP[md]<=x)lo=md;else hi=md}
    return s*(lo+(x-WARP[lo])/(WARP[hi]-WARP[lo]))*3.14159265/(WARP.length-1)}
  var IG='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r=".9" fill="currentColor" stroke="none"/></svg>';
  function mk(tag,cls,txt){var e=d.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
  /* each portrait once, cropped 3:4 and in black and white, ready to be stamped round the ring */
  PEOPLE.forEach(function(who){
    var img=new Image();img.decoding='async';
    img.onload=function(){
      var c=d.createElement('canvas'),x=c.getContext('2d');c.width=300;c.height=400;
      var k=Math.max(300/img.naturalWidth,400/img.naturalHeight),w=img.naturalWidth*k,h=img.naturalHeight*k;
      x.drawImage(img,(300-w)/2,(400-h)/2,w,h);
      try{var im=x.getImageData(0,0,300,400),p=im.data;
        for(var i=0;i<p.length;i+=4){var g=.299*p[i]+.587*p[i+1]+.114*p[i+2];g=Math.max(0,Math.min(255,(g-128)*1.06+128));p[i]=p[i+1]=p[i+2]=g}
        x.putImageData(im,0,0)}catch(e){}
      /* smaller copies, each half the last: a far-off portrait is drawn from one near its own size, so it stays smooth */
      who.c=[c];for(var s2=150;s2>=18;s2=Math.round(s2/2)){var m=d.createElement('canvas'),mx=m.getContext('2d'),pv=who.c[who.c.length-1];
        m.width=s2;m.height=Math.round(s2*4/3);mx.imageSmoothingQuality='high';mx.drawImage(pv,0,0,m.width,m.height);who.c.push(m)}
      last=-1;
    };
    img.src=who.src;
  });
  /* who stands where: everyone in the same order, round and round, so you always see all of them before anyone
     comes by again. The strip holds a whole number of rounds, so the order has no break where it joins up. */
  var ORDER=[];
  function order(n){if(ORDER.length===n)return;ORDER=[];for(var i=0;i<n;i++)ORDER.push(i%PEOPLE.length)}
  /* The back of a portrait's card: the photo softened, the name and handle at the top, followers and the line
     about them at the bottom. Painted once per person, then stamped onto the ring like any portrait, so it sits
     in the strip's own perspective. */
  var FD=getComputedStyle(head).fontFamily,FB=getComputedStyle(d.body).fontFamily,CARDS=[];
  function wrap(x,text,max){var words=text.split(' '),lines=[],cur='';
    words.forEach(function(w){var tryl=cur?cur+' '+w:w;if(cur&&x.measureText(tryl).width>max){lines.push(cur);cur=w}else cur=tryl});
    if(cur)lines.push(cur);return lines}
  function cardFor(k){
    if(CARDS[k])return CARDS[k];
    var who=PEOPLE[k];if(!who.c)return null;
    var c=d.createElement('canvas'),x=c.getContext('2d'),Wc=600,Hc=800,y;c.width=Wc;c.height=Hc;
    x.imageSmoothingQuality='high';
    x.drawImage(who.c[Math.min(2,who.c.length-1)],-12,-16,Wc+24,Hc+32);      /* a small copy blown up: a slight blur */
    var g=x.createLinearGradient(0,0,0,Hc);g.addColorStop(0,'rgba(244,242,238,.9)');g.addColorStop(.32,'rgba(244,242,238,.42)');
    g.addColorStop(.55,'rgba(244,242,238,.42)');g.addColorStop(.74,'rgba(244,242,238,.92)');g.addColorStop(1,'rgba(244,242,238,.95)');x.fillStyle=g;x.fillRect(0,0,Wc,Hc);
    /* the words go on their own clear layer: the softened photo bends with the strip, the words are laid flat over it so they stay crisp */
    var bg=c;c=d.createElement('canvas');x=c.getContext('2d');c.width=Wc;c.height=Hc;
    x.textAlign='center';x.textBaseline='alphabetic';
    x.fillStyle='#6355FF';x.font='850 extra-condensed 96px '+FD;if(x.font.indexOf('96px')<0)x.font='800 86px '+FD;
    y=122;wrap(x,who.name.toUpperCase(),Wc-70).forEach(function(l){x.fillText(l,Wc/2,y);y+=84});
    if(who.ig){x.fillStyle='rgba(11,11,11,.74)';x.font='500 38px '+FB;x.fillText(who.ig,Wc/2,y-26)}
    x.fillStyle='#0b0b0b';x.font='600 44px '+FB;
    var lines=wrap(x,who.about,Wc-80);y=Hc-58-(lines.length-1)*54;
    if(who.followers){var txt=who.followers+' Followers';x.font='500 38px '+FB;var tw=x.measureText(txt).width,ix=Wc/2-(tw+50)/2,iy=y-108;
      x.strokeStyle='#0b0b0b';x.lineWidth=3.5;x.beginPath();if(x.roundRect)x.roundRect(ix,iy,38,38,10);else x.rect(ix,iy,38,38);x.stroke();
      x.beginPath();x.arc(ix+19,iy+19,9,0,6.2832);x.stroke();x.beginPath();x.arc(ix+29.5,iy+8.5,2.2,0,6.2832);x.fill();
      x.textAlign='left';x.fillText(txt,ix+50,iy+32);x.textAlign='center';x.font='600 44px '+FB}
    lines.forEach(function(l){x.fillText(l,Wc/2,y);y+=54});
    return CARDS[k]={bg:bg,tx:c};
  }
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){CARDS=[]});
  function hit(e){
    var r=hero.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    for(var i=quads.length-1;i>=0;i--){var g=quads[i];if(Math.abs(x-g.x)<g.w/2&&Math.abs(y-g.y)<g.h/2)return g}
    return null;
  }
  function closeCard(){if(open&&!open.closing){open.closing=true;open.t1=performance.now()}}
  hero.addEventListener('click',function(e){
    var g=hit(e);
    if(open){var same=g&&g.i===open.i;closeCard();if(same||!g)return;open={i:g.i,k:g.k,t0:performance.now()};return}
    if(g)open={i:g.i,k:g.k,t0:performance.now()};
  });
  hero.addEventListener('mousemove',function(e){hero.style.cursor=quads.length&&hit(e)?'pointer':''});
  addEventListener('keydown',function(e){if(e.key==='Escape')closeCard()});
  function drawHalo(cx,cy,R,q,t,r){
    var rv=cl((q-.26)/.6),no=sm((q-.34)/.26);
    if(num){num.style.opacity=no.toFixed(3);num.style.transform='translate(-50%,'+((1-no)*30).toFixed(1)+'px)';num.style.visibility=no>0?'visible':'hidden'}
    quads.length=0;
    /* leaving: the strip goes the way it came, the right side first and on round to the left; the numbers follow */
    var gone=cl(r/.8),leave=1-sm((r-.35)/.55);
    if(num&&leave<1){num.style.opacity=(no*leave).toFixed(3)}
    /* the two side numbers: either side of the world on a wide screen, in a row under the headline on a phone */
    if(sideL&&sideR){var so=no*leave,narrow=W<760,gap=Math.max(26,Math.min(72,W*.045)),hb=num?num.offsetTop+num.offsetHeight:0,room=narrow?W/2-14:cx-R-gap-18;tickOn=so>0;
      [sideL,sideR].forEach(function(e,i){e.style.opacity=so.toFixed(3);e.style.visibility=so>0?'visible':'hidden';
        /* written out, the numbers are long: if one is wider than the room beside the world, its type steps down to fit */
        var dd=[].filter.call(e.querySelectorAll('dd'),function(x){return x.offsetWidth})[0]||e.lastElementChild,fitNow=+e.dataset.fit||1,nat=dd.scrollWidth/fitNow,fit=Math.max(.45,Math.min(1,room/Math.max(1,nat)));
        if(Math.abs(fit-fitNow)>.01){e.dataset.fit=fit;e.style.setProperty('--fit',fit.toFixed(3))}
        var bw=e.offsetWidth,bh=e.offsetHeight,x,y;
        if(narrow){x=i?W*.75-bw/2:W*.25-bw/2;y=hb+14}
        else{x=i?cx+R+gap:cx-R-gap-bw;y=cy-R*.62-Math.min(sideL.offsetHeight,sideR.offsetHeight)/2}   /* same top, so the two numbers line up */
        e.style.left=x.toFixed(1)+'px';e.style.top=(y+(1-no)*24).toFixed(1)+'px'})}
    rc.style.opacity='';
    if(rv<=0||gone>=1){open=null;rotT=t;return}
    if(gone>0&&open)closeCard();
    var dt=Math.min(100,t-rotT);rotT=t;
    /* The camera sits close to the near edge of a wide ring, so the strip sweeps in from far off, small, swells as
       it passes you and falls away again to specks round the back of the world. */
    var Rr=Math.max(1.3*R,Math.min(RK*R,W*.49/2.4)),D=CAM*Rr,kn=CAM/(CAM-1),Hn=Math.min(H*.36,W*.7),hh=Hn/(kn*MAG)/2,sn=(.3*R+Hn/2)/(Rr*kn);
    var P=PEOPLE.length,n=Math.max(P*3,Math.round(2*WU*Rr/(hh*1.5)/P)*P),step=2*WU/n,list=[];   /* a whole number of rounds of everyone */
    order(n);
    if(!open&&!still)rot-=dt*.00042*Hn*.75/(MAG*Rr*kn);            /* the front ones pass at about four tenths of a portrait a second */
    function proj(a){var c=Math.cos(a),Z=Rr*c,k=D/(D-Z),m=swell(a);return [cx+Rr*Math.sin(a)*k,cy+Z*sn*k,hh*k*m,k*m/(kn*MAG)]}
    for(var i=0;i<n;i++){var v=rot+i*step,a=angleAt(v),z=Math.cos(a);
      /* the strip arrives from the world's right side and spreads both ways at once, across the front and round the
         back, to meet at the left; it leaves the same way. f is how far round from the right side this portrait is. */
      var f=Math.abs((((a-1.5708)%6.2832)+9.4248)%6.2832-3.1416)/3.1416;
      list.push({i:i,v:v,a:a,z:z,k:ORDER[i],al:cl((rv*1.14-f)/.12)*cl((f+.12-gone*1.14)/.12)})}
    list.sort(function(u,v){return u.z-v.z});                     /* far ones first */
    rg.imageSmoothingEnabled=true;rg.imageSmoothingQuality='high';
    function points(g){
      var v0=g.v-step*.492,v1=g.v+step*.492,L=proj(angleAt(v0)),Rt=proj(angleAt(v1)),C=proj(g.a);
      var w=Math.abs(Rt[0]-L[0]);if(w<.4||Math.max(L[0],Rt[0])<-40||Math.min(L[0],Rt[0])>W+40)return null;
      var m=w>=60?8:w>=14?2:1,pts=[L];
      for(var j=1;j<m;j++)pts.push(proj(angleAt(v0+(v1-v0)*j/m)));pts.push(Rt);
      pts.C=C;pts.w=w;return pts;
    }
    /* a portrait's true outline, curved along the ring: everything is drawn inside it, so edges are clean */
    function outline(pts){var m=pts.length-1,j;rg.setTransform(dpr,0,0,dpr,0,0);rg.beginPath();
      for(j=0;j<=m;j++)rg[j?'lineTo':'moveTo'](pts[j][0],pts[j][1]-pts[j][2]);
      for(j=m;j>=0;j--)rg.lineTo(pts[j][0],pts[j][1]+pts[j][2]);rg.closePath()}
    /* an image laid onto that outline as narrow upright strips, each following the curve along its top edge */
    function stamp(pts,img,alpha,lap){var m=pts.length-1,iw=img.width,ih=img.height,sw=iw/m;rg.globalAlpha=alpha;
      for(var j=0;j<m;j++){var l=pts[j],r=pts[j+1],h=l[2]+r[2]+1.5,dx=r[0]-l[0],ex=j===m-1||!lap?0:Math.min(iw-(j+1)*sw,sw*2.5/Math.max(1,Math.abs(dx)));
        rg.setTransform(dx/sw*dpr,((r[1]-r[2])-(l[1]-l[2]))/sw*dpr,0,h/ih*dpr,l[0]*dpr,(l[1]-l[2]-.5)*dpr);
        rg.drawImage(img,j*sw,0,sw+ex,ih,0,0,sw+ex,ih)}
      rg.setTransform(dpr,0,0,dpr,0,0);rg.globalAlpha=1}
    function pick(set,w,soft){var lv=0,need=w*dpr*(soft||1);while(lv<set.length-1&&set[lv+1].width>=need)lv++;return set[lv]}
    function pass(back){
      for(var i=0;i<list.length;i++){var g=list[i];if((g.z<0)!==back||g.al<=0)continue;
        var pts=points(g);if(!pts)continue;
        /* brightest as they pass you; the long sweep of small ones stays readable, dimming as it goes round the back */
        var set=PEOPLE[g.k].c,C=pts.C,sz=C[3],lit=(.34+.66*sm((sz-.02)/.4))*(.3+.7*sm((g.z+1.05)/1.3)),solid=g.al;
        if(pts.w<14){   /* the far, small ones: drawn straight, no trimming needed at that size */
          if(set){rg.globalAlpha=solid;rg.fillStyle='#040408';outline(pts);rg.fill();stamp(pts,pick(set,pts.w),lit*g.al,false)}
          continue}
        rg.save();outline(pts);rg.clip();
        rg.globalAlpha=solid;rg.fillStyle=set?'#040408':'#1a1a1d';rg.fillRect(0,0,W,H);rg.globalAlpha=1;
        if(set){var img=open&&g.i===open.i?null:pick(set,pts.w);
          if(img)stamp(pts,img,lit*g.al,lit>=.995&&g.al>=1);
          else{   /* the one you tapped: the photo softens a little and its card comes up over it, nothing more */
            var kk=open.closing?1-sm((t-open.t1)/240):sm((t-open.t0)/320),cd=cardFor(g.k);
            if(open.closing&&kk<=0)open=null;
            stamp(pts,pick(set,pts.w),lit,true);
            if(cd&&kk>0){stamp(pts,cd.bg,kk*lit,kk>=1);rg.globalAlpha=kk;rg.drawImage(cd.tx,C[0]-pts.w/2,C[1]-C[2],pts.w,C[2]*2);rg.globalAlpha=1}}}
        rg.restore();
        if(!back&&sz>.55&&rv>=1&&gone<=0)quads.push({x:C[0],y:C[1],w:pts.w,h:C[2]*2,k:g.k,i:g.i});
      }
    }
    /* The far half passes behind the world, almost gone to black, with only a faint, even trace of the world's glow on it. */
    rg.setTransform(dpr,0,0,dpr,0,0);rg.save();rg.beginPath();rg.rect(0,0,W,H);rg.moveTo(cx+R+1,cy);rg.arc(cx,cy,R+1,0,6.2832,true);rg.clip();
    pass(true);
    rg.setTransform(dpr,0,0,dpr,0,0);rg.globalCompositeOperation='source-atop';
    var gl2=rg.createRadialGradient(cx,cy,R,cx,cy,R*2.4);
    gl2.addColorStop(0,'rgba(120,104,255,.2)');gl2.addColorStop(.3,'rgba(100,86,245,.1)');gl2.addColorStop(1,'rgba(84,70,235,0)');
    rg.fillStyle=gl2;rg.fillRect(0,0,W,H);rg.globalCompositeOperation='source-over';
    rg.restore();
    /* the near half passes in front of it */
    pass(false);
  }

  /* ---------- the hand-off: the world travels down into the phone ---------- */
  /* Once the strip has gone, the page scrolls on to the Stan Store screen in the ordinary way. The world comes
     with you: it stays on screen, shrinking and drifting right as the phone rises, and drops onto the store's
     profile picture as the phone screen locks into place. From there it is the store's picture: a copy of the
     globe is left in the phone when the hero has scrolled away. */
  var store=d.getElementById('store'),av=store&&store.querySelector('.st-top .av');
  var fl=null,flx=null,avc=null,avx=null,landT=0,landed=false,snapDone=false,prevF=1,FPAD=1.5;
  if(av&&gl){
    fl=d.createElement('canvas');fl.className='flyer';fl.setAttribute('aria-hidden','true');d.body.appendChild(fl);flx=fl.getContext('2d');
    avc=d.createElement('canvas');avc.setAttribute('aria-hidden','true');av.appendChild(avc);avx=avc.getContext('2d');
  }
  /* run one more frame after the hero has left the screen whenever the travelling world still has to land */
  function needSnap(){return !!avc&&ready&&((!snapDone&&scrollY>=scene.offsetTop+scene.offsetHeight-2)||(landT&&!landed)||fl.style.display==='block')}
  /* how far the phone screen has risen into place: 0 as it first shows at the bottom, 1 when it is pinned */
  function handoff(){if(!fl)return 0;var st=store.getBoundingClientRect();return cl((innerHeight-st.top)/innerHeight)}
  function flyer(cx,cy,R,f,t){
    if(!fl)return;
    if(f<=0){fl.style.display='none';glc.style.visibility='';av.classList.remove('has-globe');landT=0;landed=false;prevF=0;return}
    var a=av.getBoundingClientRect(),ar=a.width/2,ax=a.left+ar,ay=a.top+ar;
    if(f<1){landT=0;landed=false}else if(!landT)landT=prevF<1?t:t-5000;      /* arriving gets the bounce; a jump straight here does not */
    prevF=f;
    var x=landT?(t-landT)/460:0;if(landT&&x>1.5)landed=true;
    /* the live globe keeps being drawn at full size, out of sight; what you see is a copy of it, moved and scaled */
    var half=R*FPAD,S=Math.round(half*2*dpr);if(fl.width!==S){fl.width=fl.height=S}
    flx.clearRect(0,0,S,S);flx.drawImage(glc,(cx-half)*dpr,(cy-half)*dpr,half*2*dpr,half*2*dpr,0,0,S,S);
    glc.style.visibility='hidden';
    if(landed&&ar>4){
      /* it is the profile picture now */
      var px=Math.round(a.width*dpr);if(avc.width!==px){avc.width=avc.height=px}
      avx.clearRect(0,0,px,px);avx.drawImage(fl,S/2-R*dpr,S/2-R*dpr,R*2*dpr,R*2*dpr,0,0,px,px);
      av.classList.add('has-globe');fl.style.display='none';snapDone=true;return;
    }
    av.classList.remove('has-globe');
    /* it gets small and moves over early, so it is never a big thing in the middle of the phone screen */
    var es=1-Math.pow(1-f,2.6),ex=1-Math.pow(1-f,2),ey=f*f*(3-2*f),
        fx=cx+(ax-cx)*ex,fy=cy+(ay-cy)*ey,
        Rf=(R+(ar-R)*es)*(landT?1+.22*Math.sin(x*6.2832)*Math.exp(-3*x):1),sc=Rf/R,edge=100-32.5*sm(f/.6);
    fl.style.display='block';fl.style.width=fl.style.height=(half*2)+'px';
    fl.style.transform='translate3d('+(fx-half).toFixed(2)+'px,'+(fy-half).toFixed(2)+'px,0) scale('+sc.toFixed(5)+')';
    /* the glow round the world is trimmed away as it comes in to land, so it sits cleanly in the circle */
    fl.style.webkitMaskImage=fl.style.maskImage='radial-gradient(circle closest-side,#000 '+(100/FPAD*.995).toFixed(2)+'%,transparent '+edge.toFixed(2)+'%)';
  }

  /* ---------- the scene ---------- */
  var seen=true,last=-1,lastT=0,plateMask='';
  /* One push plays the scene. Scroll a little way down from the top and the page carries itself on to the
     finished ecosystem (END of the way through) in about PLAY ms. After that, scrolling back up or on down
     scrubs at your own speed; it arms again once you are back at the top. */
  var END=.8,PLAY=2600,armed=true,playing=null,prevY=scrollY;
  function ease(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2}
  function autoplay(p,travel,t){
    var y=scrollY,down=y>prevY;prevY=y;
    if(p<.008)armed=true;
    if(playing){
      var k=cl((t-playing.t0)/PLAY);
      if(!playing.lenis)scrollTo(0,playing.from+(playing.to-playing.from)*ease(k));
      if(k>=1)playing=null;
      return;
    }
    if(still||!armed||!down||p<.03||p>END-.1)return;
    armed=false;
    var to=scene.offsetTop+travel*END,L=window.__lenis;
    playing={t0:t,from:y,to:to,lenis:!!L};
    if(L)L.scrollTo(to,{duration:PLAY/1000,easing:ease,lock:true,force:true});
  }
  function stopPlay(){if(playing&&!playing.lenis)playing=null}
  addEventListener('wheel',function(e){if(e.deltaY<0)stopPlay()},{passive:true});
  addEventListener('touchstart',stopPlay,{passive:true});
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[0].isIntersecting}).observe(hero);
  function frame(t){
    requestAnimationFrame(frame);
    if(!seen&&!needSnap())return;
    /* the scroll is shared between the three acts (see VH) */
    var all=Math.max(1,scene.offsetHeight-H),sum=VH[0]+VH[1]+VH[2],travel=all*VH[0]/sum,y=scrollY-scene.offsetTop,
        p=cl(y/travel),q=cl((y-travel)/(all*VH[1]/sum)),r=cl((y-travel-all*VH[1]/sum)/(all*VH[2]/sum));
    autoplay(p,travel,t);
    var moving=!still&&(p>.02||hero.getAttribute('data-globe')==='b');   /* in version B the city drifts even at the very top, so it is drawn every frame */                    /* the marble and orbits move on their own */
    if(p+q+r===last&&!moving&&t-lastT<400)return;
    last=p+q+r;lastT=t;
    var u=sm(p/PULL),R=R0*Math.pow(Rend/R0,u),apex=apex0+(cyEnd-Rend-apex0)*u,cx=W/2,cy=apex+R,s=R/R0;
    /* the proof: the ecosystem lets go, then the marble grows into a world again and settles a little lower */
    var out=1-sm(q/.2),grow=sm((q-.06)/.5);
    if(q>0){R=Rend+(Rbig-Rend)*grow;cy=cyEnd+(cyBig-cyEnd)*grow}
    var fly=handoff();
    fwd=still?0:sm(q/.66)*12.5664+fly*6.2832;               /* and rolls toward you, twice round, as it comes */

    /* the video plate shrinks about the planet's top point; its outer edges soften as they come into view */
    var heroB=hero.getAttribute('data-globe')==='b';
    if(s>.7&&!heroB){earth.style.visibility='';earth.style.transformOrigin='960px '+STAGE.apex+'px';
      earth.style.transform='translate3d(0,'+((apex-apex0)/fit).toFixed(2)+'px,0) scale('+s.toFixed(5)+')';
      var k=cl((1-s)/.035),mk='radial-gradient(ellipse '+(75-25*k).toFixed(1)+'% '+(105-42*k).toFixed(1)+'% at 50% 30%,#000 '+(100-64*k).toFixed(1)+'%,transparent 100%)';
      if(mk!==plateMask){plateMask=mk;[].forEach.call(earth.children,function(v){v.style.webkitMaskImage=v.style.maskImage=mk})}
      earth.style.opacity=(1-sm((.97-s)/.24)).toFixed(3)}
    else earth.style.visibility='hidden';
    bw.style.opacity=cl(1-p*5).toFixed(3);bw.style.transform='translate3d(0,'+(-p*260).toFixed(1)+'px,0)';
    copy.style.opacity=cl(1-p*9).toFixed(3);copy.style.transform='translate3d(0,'+(-p*420).toFixed(1)+'px,0)';
    copy.style.pointerEvents=p>.08?'none':'';

    /* the hero's heavy film grain belongs to the close-up; it clears as the marble forms */
    var clean=sm((1-s)/.55);hero.style.setProperty('--clean',clean.toFixed(3));if(grainA)grainA.style.opacity=(1-clean).toFixed(3);if(grainB)grainB.style.opacity=(.8*(1-clean)).toFixed(3);
    rg.setTransform(dpr,0,0,dpr,0,0);rg.clearRect(0,0,W,H);
    var on=heroB?1:sm((1-s)/.012);                              /* the live globe is ready under the plate almost at once */
    glc.style.opacity=on.toFixed(3);
    if(on>0&&!drawGlobe(cx,cy,R,u,t)&&s<.8){rg.globalAlpha=sm((.8-s)/.1);drawDisc(cx,cy,R);rg.globalAlpha=1}

    var spots=[];
    /* the shared plane breathes: all three rings tip and lean together, a few degrees, on one slow clock */
    var w=still?0:t/1000,pf=TILT.flat+.035*Math.sin(w/TILT.sway),ptn=TILT.turn+3.2*Math.sin(w/(TILT.sway*1.37)+1.1);
    RINGS.forEach(function(o){o.f=pf;o.tn=ptn;o.show=sm((p-o.from)/.16)*out;o.A=o.a*R*orbitK;drawOrbit(o,cx,cy,R,o.A,o.show)});
    SATS.forEach(function(g){
      var o=RINGS[g.ring],show=o.show,th=g.at/8*6.2832+.35+(still?0:t/TURN_MS*6.2832),pt=orbitPoint(o,th,o.A);
      var front=pt[2]>=0,near=(pt[2]+1)/2,sc=(.86+.2*near)*(.6+.4*show);   /* nearer is a little larger and brighter */
      /* True depth. In front of the world a badge is whole. Behind it, the world's disc hides it exactly, the way
         a planet hides a moon; its name and its light fade as it slips behind the edge, so nothing flickers. */
      var dist=Math.hypot(pt[0],pt[1]),rb=ICON/2*sc,vis=front?1:sm((dist-(R-rb))/(2*rb+8));
      drawTail(o,pt,cx,cy,R,o.A,th,show,near,vis);
      g.el.style.filter='brightness('+(.8+.2*near).toFixed(3)+')';
      /* a name is wider than its badge and sits below it, so it fades out earlier, before the world's edge can cut into it */
      var lv=front?1:sm((Math.hypot(pt[0],pt[1]+40*sc)-(R+46))/44);
      g.el.style.opacity=show.toFixed(3);g.el.style.setProperty('--lv',lv.toFixed(3));
      g.el.style.transform='translate3d('+(cx+pt[0]).toFixed(1)+'px,'+(cy+pt[1]).toFixed(1)+'px,0) scale('+sc.toFixed(3)+')';
      g.el.classList.toggle('front',front);
      g.el.classList.toggle('near',pt[2]>.8);        /* the one or two closest to you: on a phone only these are named */
      var m='none';
      if(!front&&dist<R+260)m='radial-gradient(circle at '+(BOX[0]-pt[0]/sc).toFixed(1)+'px '+(BOX[1]-pt[1]/sc).toFixed(1)+'px,transparent '+((R+1.5)/sc).toFixed(1)+'px,#000 '+((R+2.5)/sc).toFixed(1)+'px)';
      if(g.m!==m){g.m=m;g.el.style.webkitMaskImage=g.el.style.maskImage=m}
    });
    drawPings(cx,cy,R,q>.01?0:p,t);
    drawHalo(cx,cy,R,q,t,r);
    flyer(cx,cy,R,fly,t);
    eco.style.setProperty('--end',sm((p-.6)/.2).toFixed(3));
    var ho=sm((p-.58)/.15)*out;
    head.style.opacity=ho.toFixed(3);head.style.transform='translate(-50%,'+((1-ho)*34).toFixed(1)+'px)';
  }
  function resize(){measure();last=-1}
  addEventListener('resize',resize);measure();
  requestAnimationFrame(frame);
})();
