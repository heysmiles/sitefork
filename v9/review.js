(()=>{
const d=document, glc=d.createElement('canvas'),dpr=1,Rend=320,fwd=0;
glc.width=glc.height=960;
let Mcur,last=-1,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function sm(v){v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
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
    out vec4 o;
    float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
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
      float keyEdge=smoothstep(-.6,.94,dot(q/max(r,.0001),normalize(vec2(-.7,.86))));
      glow=mix(glow,(.18+.82*keyEdge)*(.74*exp(-h/(core*.72))+.39*exp(-h/tail)+.18*exp(-h/(tail*2.3)))*(1.-smoothstep(tail*2.,tail*4.4,h)),uSmall);
      rim=mix(rim,mix(vec3(.31,.20,1.),vec3(.79,.88,1.),exp(-h/core)),uSmall);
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
        // A grazing key light on the upper left, with a cooler bounce along the night edge.
        float key=dot(n,normalize(vec3(-.70,.86,-.18)));
        float horizon=pow(1.-n.z,2.6);
        float lit=smoothstep(-.32,.82,key);
        float spec=pow(max(0.,dot(n,normalize(vec3(-.52,.58,.64)))),16.);
        vec3 ocean=vec3(.012,.014,.064)+vec3(.095,.105,.32)*lit;
        ocean+=vec3(.14,.19,.45)*spec*(1.-land);
        vec3 terrain=mix(vec3(.065,.05,.225),vec3(.32,.30,.83),lit)*land;
        vec3 surface=ocean+terrain;
        surface+=vec3(.20,.19,.56)*pow(1.-n.z,1.45)*(.35+lit);
        col=mix(col,surface,uSmall);
        // city lights: the map, plus fine points that only resolve when the planet is large
        vec2 g=uv*vec2(2.,1.)*1300.,id=floor(g),f=fract(g)-.5;
        float rnd=hash(id);
        vec2 off=(vec2(hash(id+7.3),hash(id+19.1))-.5)*.6;
        float pt=(1.-smoothstep(0.,.25,length(f-off)))*step(.58,rnd)*(.6+.4*sin(uT*1.7+rnd*40.));
        float E=L*(1.5+.25*uSmall)+pt*(smoothstep(.02,.45,L)*1.3+land*.9)*uSpark*2.;
        col+=vec3(.20,.16,.42)*land*big*uSpark*.28;        // a lit haze over the land while it is close
        // Preserve the gaps between neighbouring cities, even at a small radius.
        E=mix(min(E,2.),1.16*pow(L,.94)*(.76+.32*rnd),uSmall);
        col+=mix(vec3(.43,.36,1.),vec3(.97,.95,1.),clamp(E*.98,0.,1.))*E*(1.2-.4*day);
        // the atmosphere seen edge-on (no fixed highlight: the only light is the planet's own)
        col+=vec3(.36,.29,1.)*pow(1.-n.z,3.)*(.3+.95*day)*(.12+.32*uSmall);
        vec3 air=vec3(.59,.76,1.)*horizon*(.16+keyEdge*.76);
        col+=air*uSmall;
        col=mix(col,mix(rim*side,vec3(.70,.73,1.)*(.35+1.18*keyEdge),uSmall),exp(min(dpx,0.)/(core*.6))*.76);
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
      ['uC','uM','uSun','uSpark','uSmall','uT','uDpr','uLights','uLand'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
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
    var w=glc.width,h=glc.height,X=cx*dpr,Y=h-cy*dpr,Rp=R*dpr,pad=Math.max(22*dpr,Math.min(Rp*.3,110*dpr))*4.6+8;
    gl.viewport(0,0,w,h);gl.disable(gl.SCISSOR_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    var x0=Math.max(0,Math.floor(X-Rp-pad)),y0=Math.max(0,Math.floor(Y-Rp-pad)),x1=Math.min(w,Math.ceil(X+Rp+pad)),y1=Math.min(h,Math.ceil(Y+Rp+pad));
    if(x1<=x0||y1<=y0)return true;
    gl.enable(gl.SCISSOR_TEST);gl.scissor(x0,y0,x1-x0,y1-y0);
    gl.uniform3f(U.uC,X,Y,Rp);
    /* it rolls toward you while it shrinks (one and a bit turns), then settles into a slow spin */
    var roll=(-1.02+u*6.86)+fwd,spin=-1.76+(still?0:t*.0001248);
    Mcur=rotation(spin,roll,-.32*u);gl.uniformMatrix3fv(U.uM,false,Mcur);
    gl.uniform1f(U.uSpark,sm((R-420)/1500));
    gl.uniform1f(U.uSmall,sm(1-(R-Rend)/(Rend*5)));
    gl.uniform1f(U.uT,still?0:t/1000);gl.uniform1f(U.uDpr,dpr);
    gl.drawArrays(gl.TRIANGLES,0,3);
    return true;
  }
// Inline comparison uses only the planet, without the gallery controls or satellites.
const inlineWorld=d.querySelector('.alt-world');
if(inlineWorld){
  inlineWorld.append(glc);
  let visible=false;
  function render(now){
    if(!visible)return;
    if(last<0||(!still&&now-last>40)){
      if(drawGlobe(480,480,320,1,now*.36)){last=now;window.__altM=Mcur}
    }
    if(!still||last<0)requestAnimationFrame(render);
  }
  new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting&&!visible)requestAnimationFrame(render);
    visible=entry.isIntersecting;
  }).observe(inlineWorld);
  return;
}
const $=s=>d.querySelector(s),stage=$('#stage'),svg=$('svg'),select=$('select'),buttons=$('footer');
stage.insertBefore(glc,$('#products'));
const notes=[
[148,'a couple little orbiting stars','Only two points orbit. Both product names stay still.'],
[384,'so I didn’t realize that these are the two products.','Both names appear together before any features.'],
[416,'And I want to see a linear relationship between how these work together','Follow the path from creating content to selling.'],
[457,'Stanley feeds into Store and Store feeds into Stanley,','The return arrow closes the loop without a data label.'],
[483,'I think you need just two arrows.','The two arrows are the only diagram elements.'],
[712,'in your effort to do all of this animation,','The product descriptions stay in place even when the globe moves.']
];
const copy=[
['Your AI agent creates content and grows your audience.','Sell courses, downloads, and bookings in one digital store.'],
['Stanley writes posts that bring people to your store.','Stan Store turns those visits into sales.'],
['Create content and grow your audience with AI.','Sell to your audience with an all-in-one digital store.'],
['Your AI agent helps more people find your work.','Give those people one place to buy it.'],
['Stanley creates posts that bring readers to your course.','Sell that course directly from your link in bio.']
];
const pair=(x,y,w)=>[`M${x} ${y-15}h${w}`,`M${x+w} ${y+15}h-${w}`];
const mid=[720,465,170],a=[295,460],b=[1145,460],left=[365,445],right=[1075,445];
const arc=['M388 304Q720 123 1052 304','M1052 623Q720 803 388 623'];
const loop=['M425 378C558 184 882 184 1015 378','M1015 561C882 755 558 755 425 561'];
const vertical=['M1040 333V443','M1006 443V333'];
const versions=[
['Two orbiting stars',0,'',mid,a,b,arc,0,1],
['A single orbit',0,'big',[720,458,120],a,b,['M410 353Q720 206 1030 353','M1030 567Q720 714 410 567'],2,2],
['One business',1,'big',[720,471,258,.47],a,b,pair(599,454,242),0],
['Beyond the horizon',2,'',[720,1130,508],left,right,pair(566,440,308),1],
['Two product names',1,'row',[720,430,146],a,b,arc,2],
['The shortest path',4,'',[720,277,66], [365,482],[1075,482],pair(589,467,262),0],
['Content to customers',2,'left',[1300,780,318,.38],[307,448],[908,448],pair(522,451,152),1],
['Course example',2,'row',[720,997,403],left,right,pair(601,435,238),4],
['The return journey',3,'',mid,a,b,loop,1],
['Close the circle',3,'big',[720,475,94],a,b,['M468 427A258 220 0 0 1 972 427','M972 508A258 220 0 0 1 468 508'],3],
['Store and audience',3,'row',[720,467,105],a,b,['M524 396Q700 135 916 396','M916 522Q736 799 524 522'],0],
['Parallel paths',4,'big',[720,827,262],left,right,pair(563,427,314),2],
['A quiet backdrop',5,'',[720,513,541,.21],left,right,pair(602,453,236),0],
['Side by side',1,'row',[37,730,308,.44],[420,440],[1110,440],pair(668,435,178),1],
['The store journey',2,'stack side',[265,720,307],[1023,194],[1023,592],vertical,1],
['One course, two tools',2,'stack side row',[83,744,314],[1023,194],[1023,592],vertical,4],
['The product loop',3,'stack side',[296,655,217],[1023,194],[1023,592],['M1260 205Q1510 384 1260 571','M785 571Q535 384 785 205'],0],
['Two stars, one horizon',0,'',[720,930,312],left,right,pair(591,424,258),3,3],
['Product first',5,'big',[720,469,185,.25],left,right,pair(582,445,276),1],
['The two-arrow test',4,'row',[720,1105,463,.56],left,right,pair(595,440,250),2]
];
const pad=n=>String(n).padStart(2,'0');
let current,time=0,prev=0;
versions.forEach(([title],i)=>{
 select.add(new Option(pad(i+1)+' / '+title,i+1));
 const btn=d.createElement('button');btn.textContent=pad(i+1);btn.title=title;btn.onclick=()=>go(i+1);buttons.append(btn)
});
function go(n){location.hash=pad((n+19)%20+1)}
function show(){
 current=Number(location.hash.slice(1));if(!versions[current-1])current=1;
 select.value=current;Array.from(buttons.children).forEach((b,i)=>b.classList.toggle('on',i===current-1));
 const [title,k,cls,[x,y,r,opacity=1],s,t,paths,c,stars]=versions[current-1];
 stage.className=cls;
 glc.style.cssText=`left:${x/14.4}%;top:${y/7.6}%;width:${r/4.8}%;opacity:${opacity}`;
 d.querySelectorAll('article').forEach((el,i)=>{const [u,v]=i?t:s;el.style.left=u/14.4+'%';el.style.top=v/7.6+'%';el.querySelector('p').textContent=copy[c][i]});
 const orbit=stars===3?'M395 684a325 53 0 1 1 650 0a325 53 0 1 1 -650 0':stars===2?'M503 458a217 87 0 1 1 434 0a217 87 0 1 1 -434 0':'M470 465a250 96 0 1 1 500 0a250 96 0 1 1 -500 0';
 svg.innerHTML='<defs><marker id="tip" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="7" markerHeight="7" orient="auto"><path fill="none" stroke="#b9adff" stroke-width="1.6" d="M1 1L10 6 1 11"/></marker></defs>'+paths.map(path=>`<path d="${path}" stroke="#b9adff" stroke-width="3" fill="none" marker-end="url(#tip)"/>`).join('')+(stars?`<path d="${orbit}" fill="none" stroke="#c0baff66"/>`+[0,-22].map(start=>`<circle r="4" fill="white" style="filter:drop-shadow(0 0 7px #998aff)"><animateMotion path="${orbit}" begin="${start}s" dur="44s" repeatCount="indefinite"/></circle>`).join(''):'');
 const [sec,quote,why]=notes[k];
 $('#source').href='https://www.loom.com/share/3403d3156c46423183410d88006818c0?t='+sec;
 $('#source').textContent='Loom captions · '+Math.floor(sec/60)+':'+pad(sec%60)+' ↗';
 $('#quote').textContent='“'+quote+'”';$('#reason').textContent='Design choice — '+why;
 motion();
}
function motion(){if(still)svg.pauseAnimations();else svg.unpauseAnimations();$('#pause').textContent=still?'Play':'Pause';last=-1}
$('#pause').onclick=()=>{still=!still;motion()};
select.onchange=()=>go(+select.value);$('#prev').onclick=()=>go(current-1);$('#next').onclick=()=>go(current+1);
onhashchange=show;onkeydown=e=>{if(e.target!==select&&['ArrowLeft','ArrowRight'].includes(e.key))go(current+(e.key==='ArrowLeft'?-1:1))};
function frame(t){requestAnimationFrame(frame);if(!still)time+=Math.min(70,t-prev);prev=t;if(last>=0&&(still||t-last<50))return;last=t;drawGlobe(480,480,320,1,time*.36)}
show();requestAnimationFrame(frame);
})();
