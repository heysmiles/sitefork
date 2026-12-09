/* Dotted globe under the proof section: land drawn as lit dots on a slowly turning sphere, cropped to
   its upper part. A purple arc travels between two places; where it lands, the land lights up purple
   and a small "just earned" note appears. Drag sideways to spin it.
   Land mask: 360x180 equirectangular bitmap (1 bit per degree) made from Natural Earth 110m land. */
(function(){
  var host=document.getElementById('globe');if(!host)return;
  var cv=host.querySelector('canvas'),ctx=cv.getContext('2d'),notes=host.querySelector('.gl-notes');
  var motion=document.documentElement.classList.contains('pm');
  var raw=atob('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg/wMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg//8/AOD//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+///n//////9/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPD//3////////8PAAAAwB8AADwAAAAAAH8AAAAAAAAAAAAAAAAAAAAAAAAAAPD//wf8//////8DAACA/z8AAAAAAAAAAP4EAAAAAAAAAAAAAAAAAAAAAAAY+I7///j///////8BAAAAfwYAAAAAAAAAAAAfAAAAAAAAAAAAAAAAAAAAAPA4ADDwP/D///////8BAAAAPAYAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAHzAwPP9H8D///////8AAAAAAAAAAAAA/gEAAID/DwAAAAAAAAAAAAAAAAAAAID/w7P/DwAA/v////8AAAAAAAAAAADgHwAA4P//PwAA4N8AAAAAAAAAAAAAgAMcADD8DwAA/P////8AAAAAAAAAAAB4AAAA/P//BwAAAAAAAAAAAAAAAAAAgP8Bhve5ewAA8P///38AAAAAAAAAAAAeAADg/////4cPAAcAAAAAAAAAAAAAwP9/x3/8/wAA4P///z8AAAAAAAAAAAAPAJ7s//////8fgH8AAAAABwCAAQAAwO//j//8/x8A8P///z8AAAAAAAAAAIAPgP////////8f//8HAAAAAAD8fwAAEMD/H/j4//8A4P///zcAAAAAAPgHAAAAgN//////////////DwAAAAD+///x/4//f/7Bh/8BwP7//w8AAAAAgP8fAAAAj///////////////z8Af/v//////////////////////////////DwAA/P+/gGEAAAAAAAAAAAAAAAAA8P//////////////////////////////BwAA4AwAAGAAAAAAAAAAAAAAAAAAAP7/////////////////////////////AQDg8QAAABAAAAAAAAAAAAAAAAAAD///////////////////////////////AByAHwAAAAAAAAAAAAAAAAAAAAAA4MD////////////v5/8HAP8PAOA/AADA//v//v////////////////////9/AAf+///////////jDvAHAP8HAAADAADg//z///////////////////////9/AID///////////8Aw8ADAPwDAAAAAAD+P/7///////////////////////9/AMD//////////38AwB8AAPgDAAAAAAD+P/7/////////////////////e/8DAMD///z//////z8AwH8AAMABAAAAAAD+P/z///////////////////9/wH8AAAD8N4D//////z8AwH8MAAAAAAAAAAD+f+D///////////////////9/8AAAAADUAwD8/////38AwP8eAAAAAAAAgAGcH/D//////////////////wEAeAAAAADADwDA//////8AgP8/AAAAAAAAwANAH/T//////////////////wAAfgAAAABwAACA//////8PgP9/AAAAAAAAwANwD/7/////////////////PwAAfwAAAAAOAAAA//////9/wP//AAAAAAAAwAOwA/7/////////////////HwCAPwAAAIABAAAA/v//////8///BwAAAAAAOAdw8P//////////////////HwCAHwAAAAAAAACA/P//////4///DwAAAAAAPA/+/////////////////////wUADwAAAAAAAAAA8f//////5///HwAAAAAAnD///////////////////////wcABwAAAAAAAAAA8P//////////DwAAAAAAgJ///////////////////////wUAAwAAAAAAAAAA8P//////////DQAAAAAAwOP//////////////////////w0AAAAAAAAAAAAA4P////////8xPAAAAAAAAPz//////////////////////w0AAAAAAAAAAAAAgP////////8PfgAAAAAAgP///////////////////////wQAAAAAAAAAAAAAgP////////8HfgAAAAAAAP7/////////////////////fwQAAAAAAAAAAAAAAP////////+fQAAAAAAAAPz//////T/+////////////PwwAAAAAAAAAAAAAAP////////9/AAAAAAAAAPj////j/w/+////////////HwAAAAAAAAAAAAAAAP////////8cAAAAAAAAAPz/+f8B/If/////////////Dw4AAAAAAAAAAAAAAP///////z8EAAAAAAAA+P/H8/8B8If/////////////Bz8AAAAAAAAAAAAAgP///////x8AAAAAAAAA+H+gx/8A4A/+//////////9/AA8AAAAAAAAAAAAAAP///////z8AAAAAAAAA+H8An//x4R/8//////////8/AAEAAAAAAAAAAAAAAP///////wcAAAAAAAAA+B8wvM///z/+/////////98fAAMAAAAAAAAAAAAAAP///////wMAAAAAAAAA+A8wEMf//x/+/////////2cOAAMAAAAAAAAAAAAAAP7//////wEAAAAAAAAA/A8AGM7//x/8/////////wMegAEAAAAAAAAAAAAAAP7//////wAAAAAAAAAA+AcADo7//z/8/////////zccwAEAAAAAAAAAAAAAAPz//////wAAAAAAAAAAwON/AAT//////////////x888AEAAAAAAAAAAAAAAPj//////wAAAAAAAAAAwPx/ACAg/////////////w8c/gEAAAAAAAAAAAAAAPj/////fwAAAAAAAAAA4P9/AAAA/////////////w+MfwAAAAAAAAAAAAAAAMD/////HwAAAAAAAAAA8P9/AACA/////////////x/ADwAAAAAAAAAAAAAAAID/////DwAAAAAAAAAA+P//BweA/////////////x/AAAAAAAAAAAAAAAAAAID/////BwAAAAAAAAAA/P//D3/E/////////////z/AAAAAAAAAAAAAAAAAAAD5////BwAAAAAAAAAA/P///////////////////z8AAAAAAAAAAAAAAAAAAAD6/z8HBgAAAAAAAAAA/P///////8///////////z8AAAAAAAAAAAAAAAAAAAD0/w8ADgAAAAAAAAAA/////////5///////////z8AAAAAAAAAAAAAAAAAAADu/wcADgAAAAAAAACA//////+//x///////////x8AAAAAAAAAAAAAAAAAAADY/wcAbAAAAAAAAADA//////8//z/k/////////w8AAAAAAAAAAAAAAAAAAACQ/wcADAAAAAAAAADg//////9//v/Y/////////w8AAAAAAAAAAAAAAAAAAAAw/wcAQAAAAAAAAADg//////9//v8cgP///////zcAAAAAAAAAAAAAAAAAAABg/gMAAAAAAAAAAADw/////////P9/AP///////zEAAAAAAAAAAAAAAAAAAAAA/AMAPwAAAAAAAAD4////////+f//AP7/////fxAAAAAAAAAAAAAAAAAAAAAA/AccYAAAAAAAAAD4////////+f//APz/H///DwAAAAAAAAAAAAAAAAAAAAAA/AcewAMAAAAAAAD4////////8f9/AOD/B/9/BAAAAAAAAAAAAAAAAQAAAAAA+A8eAHgAAAAAAAD4////////8f8/AOD/A/4/BgAAAAAAAAAAAAAAAAAAAAAA8P8PQPwCAAAAAADw////////4/8fAOD/APw/AiAAAAAAAAAAAAAAAAAAAAAAwP8PAAAAAAAAAADw////////x/8PAOB/APx/AHAAAAAAAAAAAAAAAAAAAAAAAP8PAAAAAAAAAAD4////////h/8DAOA/APz/AHAAAAAAAAAAAAAAAAAAAAAAAMD/AAAAAAAAAAD4////////j/8AAMAfAMD/ATAAAAAAAAAAAAAAAAAAAAAAAAD/AQAAAAAAAAD4////////nz8AAMAPAMD/ATAAAAAAAAAAAAAAAAAAAAAAAAD8AQAAAAAAAAD4////////vwcAAMAPAMD/A/AAAAAAAAAAAAAAAAAAAAAAAADgARAAAAAAAAD4/////////wEAAIAPAMD+ASABAAAAAAAAAAAAAAAAAAAAAADAAHgAAAAAAADw////////f3AAAIAPAMD4AUADAAAAAAAAAAAAAAAAAAAAAADAAf97AAAAAADg/////////38AAAAPAEDwAMgBAAAAAAAAAAAAAAAAAAAAAACAE/9/AAAAAADA/////////38AAAAXAMAgAMQCAAAAAAAAAAAAAAAAAAAAAAAA7///AAAAAACA/////////z8AAAAyAMAAAIAHAAAAAAAAAAAAAAAAAAAAAAAAyP//AwAAAACA/////////z8AAAAwAIABAMAHAAAAAAAAAAAAAAAAAAAAAAAAwP//AwAAAAAA/v///////x8AAAAwAAADAAMDAAAAAAAAAAAAAAAAAAAAAAAAwP//fwAAAAAA/A/+/////x8AAAAAAAAHgAcAAAAAAAAAAAAAAAAAAAAAAAAAwP///wAAAAAAEAD8/////w8AAAAAADAPwAcAAAAAAAAAAAAAAAAAAAAAAAAAwP///wEAAAAAAADg/////wcAAAAAAGAO4AMAAAAAAAAAAAAAAAAAAAAAAAAA4P///wEAAAAAAADg/////wMAAAAAAOAP+AMAAAAAAAAAAAAAAAAAAAAAAAAA4P///wMAAAAAAADg/////wEAAAAAAIAP/gMYAAAAAAAAAAAAAAAAAAAAAAAA8P///wMAAAAAAADg/////wAAAAAAAIAP/vMZAAAAAAAAAAAAAAAAAAAAAAAA+P///w8AAAAAAADg////fwAAAAAAAAAP/gsAAQAAAAAAAAAAAAAAAAAAAAAA+P///38AAAAAAADg////PwAAAAAAAAAf/HmAIwAAAAAAAAAAAAAAAAAAAAAA+P////8DAAAAAADA////HwAAAAAAAAA+/DkA9wEAAAAAAAAAAAAAAAAAAAAA+P////8fAAAAAACA////DwAAAAAAAAA8wHl0/g8QAAAAAAAAAAAAAAAAAAAA+P////9/AAAAAACA////DwAAAAAAAAA4AHgA+D8YAAAAAAAAAAAAAAAAAAAA+P//////AQAAAAAA////BwAAAAAAAAAwAEgAwD9OAAAAAAAAAAAAAAAAAAAA+P//////AQAAAAAA////BwAAAAAAAADgCQAAxP+AAAAAAAAAAAAAAAAAAAAA8P//////AwAAAAAA/v//BwAAAAAAAACAHwAAwP8ABAAAAAAAAAAAAAAAAAAA4P//////AQAAAAAA/v//DwAAAAAAAAAAcFYGQM8AAAAAAAAAAAAAAAAAAAAA4P//////AQAAAAAA/v//DwAAAAAAAAAAAAgBAIADEAAAAAAAAAAAAAAAAAAAwP//////AAAAAAAA/v//DwAAAAAAAAAAAAAAAAAGIAAAAAAAAAAAAAAAAAAAwP////9/AAAAAAAA/v//HwAAAAAAAAAAAAAAAQQAAAAAAAAAAAAAAAAAAAAAgP////8/AAAAAAAA/v//HyAAAAAAAAAAAACAHwwAAAAAAAAAAAAAAAAAAAAAgP////8/AAAAAAAA////HzAAAAAAAAAAAADADw4AAAAAAAAAAAAAAAAAAAAAAP////8fAAAAAAAA////HzAAAAAAAAAAAADuDx4AAAAAAAAAAAAAAAAAAAAAAP7///8fAAAAAAAA////H3wAAAAAAAAAAAD/Hz4AAAAA//////////////////////////////////////////////////////////9/AAAAAAAAAAAAAAAAAPD///8fAAAAAACA////Az8AAAAAAAAAAMD//z8AAABgAAAAAAAAAAAAAAAAAOD///8fAAAAAAAA////AR8AAAAAAAAAAMD//z8AAAAAAAAAAAAAAAAAAAAAAMD///8PAAAAAAAA/v9/AB8AAAAAAAAAAOD///8AAAAAAAAAAAAAAAAAAAAAAMD///8PAAAAAAAA/v9/AB8AAAAAAAAAAP7///8BAAEAAAAAAAAAAAAAAAAAAMD///8HAAAAAAAA/P9/gA8AAAAAAAAAgP////8DAAYAAAAAAAAAAAAAAAAAAMD///8DAAAAAAAA/P//gA8AAAAAAAAAwP////8HAAAAAAAAAAAAAAAAAAAAAOD//38AAAAAAAAA/P//gA8AAAAAAAAAwP////8HAAAAAAAAAAAAAAAAAAAAAOD//x8AAAAAAAAA/P9/AAcAAAAAAAAA4P////8PAAAAAAAAAAAAAAAAAAAAAOD//w8AAAAAAAAA/P8fAAIAAAAAAAAAwP////8fAAAAAAAAAAAAAAAAAAAAAOD//w8AAAAAAAAA+P8fAAAAAAAAAAAA4P////8fAAAAAAAAAAAAAAAAAAAAAOD//w8AAAAAAAAA+P8fAAAAAAAAAAAAwP////8fAAAAAAAAAAAAAAAAAAAAAOD//wcAAAAAAAAA8P8PAAAAAAAAAAAAwP////8/AAAAAAAAAAAAAAAAAAAAAPD//wMAAAAAAAAA4P8PAAAAAAAAAAAAgP////8/AAAAAAAAAAAAAAAAAAAAAPD//wMAAAAAAAAA4P8HAAAAAAAAAAAAgP////8fAAAAAAAAAAAAAAAAAAAAAPD//wEAAAAAAAAAwP8DAAAAAAAAAAAAgP////8fAAAAAAAAAAAAAAAAAAAAAPD//wAAAAAAAAAAwP8BAAAAAAAAAAAAAP8D/P8fAAAAAAAAAAAAAAAAAAAAAPD/fwAAAAAAAAAAwH8AAAAAAAAAAAAAgP8A+P8PAAAAAAAAAAAAAAAAAAAAAPD/PwAAAAAAAAAAgAMAAAAAAAAAAAAAgA8A6P8HAAAAAAAAAAAAAAAAAAAAAPj/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP8HAAAGAAAAAAAAAAAAAAAAAPj/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8DAAAEAAAAAAAAAAAAAAAAAPz/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8DAAAMAAAAAAAAAAAAAAAAAPz/AwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGwAAAB8AAAAAAAAAAAAAAAAAPw/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAPw/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAZAAAAAAAAAAAAAAAAAPwHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOABAAALAAAAAAAAAAAAAAAAAPwPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAIADAAAAAAAAAAAAAAAAAPgHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAMABAAAAAAAAAAAAAAAAAP4HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAAAP4BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHgAAAAAAAAAAAAAAAAAAP4BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAP4DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8BAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH4AAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAeAAAAAAAAAAAAAAAAAIA/AAAAGAAe/MHPHwAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAPj/MQDg/////////z8AAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAABAwP///wP4//////////8HAAAAAAAAAAAAAAAAAAAAAPAfAAAAAAAAAAAAAADw+////wP/////////////BwAAAAAAAAAAAAAAAAAAAPA/AAAAAAAAAAB+/////////+H//////////////wAAAAAAAAAAAAAAAAAAAP5/AAAAAAAA/v////////////H//////////////38AAAAAAAAAAAAAwAcAADB/AAAAAACA/////////////////////////////38AAAAAAAAAABwA4P//efx/AAAAAADw/////////////////////////////z8AAAAAAAD8//8fgP////8/AAAAAADw/////////////////////////////wMAAAAAAPz///////////8PAAAAAAD//////////////////////////////wAAAAAAAP///////////z8AAAAAgP///////////////////////////////wAAAADA/////////////wMAAAAA8P///////////////////////////////wAAAACP////////////fwAAAPwA/////////////////////////////////wcAAAAc8P//////////fwAAAP4B////////////////////////////////HwAAAAAAAP7//////////x/8wH8AwP//////////////////////////////HwAAAAAA/v////////////8fABz8////////////////////////////////PwAAAAAA+P//////////////4f///////////////////////////////////wEAAAAA/P///////////////////////////////////////////////////x8AiAf///////////////////////////////////////////////////////8AAAAA4AMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
  function land(lat,lon){var y=Math.min(179,Math.floor(90-lat)),x=((Math.floor(lon+180)%360)+360)%360,i=y*360+x;return (raw.charCodeAt(i>>3)>>(i&7))&1}
  var P=[],STEP=1,D2R=Math.PI/180;
  for(var lat=84;lat>=-58;lat-=STEP){
    var n=Math.max(1,Math.round(360*Math.cos(lat*D2R)/STEP));
    for(var k=0;k<n;k++){var lon=-180+k*360/n;if(!land(lat,lon))continue;
      var c=Math.cos(lat*D2R);P.push(c*Math.sin(lon*D2R),Math.sin(lat*D2R),c*Math.cos(lon*D2R))}
  }
  var N=P.length/3,TILT=-4*D2R,ct=Math.cos(TILT),st=Math.sin(TILT);
  var SX=new Float32Array(N),SY=new Float32Array(N),SR=new Float32Array(N),BK=new Uint8Array(N);
  /* graticule: parallels and meridians every 20 degrees, as polylines of unit vectors */
  var G=[];
  (function(){var a,b,l,c;
    for(a=-40;a<=80;a+=20){l=[];c=Math.cos(a*D2R);for(b=0;b<=360;b+=3)l.push(c*Math.sin(b*D2R),Math.sin(a*D2R),c*Math.cos(b*D2R));G.push(l)}
    for(b=0;b<360;b+=20){l=[];for(a=-80;a<=80;a+=4){c=Math.cos(a*D2R);l.push(c*Math.sin(b*D2R),Math.sin(a*D2R),c*Math.cos(b*D2R))}G.push(l)}
  })();
  var w=0,h=0,R=0,cx=0,cy=0,dpr=1,PAD=14;
  function size(){
    w=host.clientWidth;h=host.clientHeight;dpr=Math.min(2,window.devicePixelRatio||1);
    cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
    R=(h-PAD)/.86;cx=w/2;cy=R+PAD;
  }
  var BONE='244,242,238',PURPLE='99,85,255',NB=6,LX=-.42,LY=.5,LZ=.76;
  var v={x:0,y:0,z:0};
  /* object space -> view space (turn about the axis, then tilt) */
  function rot(x,y,z,ca,sa){var x1=x*ca+z*sa,z1=-x*sa+z*ca;v.x=x1;v.y=y*ct-z1*st;v.z=y*st+z1*ct}
  function ease(t){t=t<0?0:t>1?1:t;return t*t*(3-2*t)}
  var live=[],arcs=[];
  function draw(a,now){
    var ca=Math.cos(a),sa=Math.sin(a),i,j,b;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    /* body, rim and a faint outer ring */
    ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fillStyle='#111113';ctx.fill();
    ctx.lineWidth=1;ctx.strokeStyle='rgba('+BONE+',.18)';ctx.stroke();
    ctx.beginPath();ctx.arc(cx,cy,R+PAD-4,0,7);ctx.strokeStyle='rgba('+BONE+',.05)';ctx.stroke();
    /* graticule */
    ctx.beginPath();
    for(j=0;j<G.length;j++){var l=G[j],pen=false;
      for(i=0;i<l.length;i+=3){rot(l[i],l[i+1],l[i+2],ca,sa);
        if(v.z<.03){pen=false;continue}
        var gx=cx+R*v.x,gy=cy-R*v.y;if(pen)ctx.lineTo(gx,gy);else{ctx.moveTo(gx,gy);pen=true}}
    }
    ctx.strokeStyle='rgba('+BONE+',.05)';ctx.stroke();
    /* land: brightness from a light up and to the left, fading out at the limb */
    var base=Math.max(.8,R*.0027),hl=[];
    for(j=0;j<live.length;j++){var q=live[j],age=now-q.born;if(age<0)continue;
      var s=age>4600?Math.max(0,1-(age-4600)/700):1;if(s<=0)continue;
      hl.push(P[q.i],P[q.i+1],P[q.i+2],Math.cos((1.2+4.6*ease(age/900))*D2R))}
    for(i=0;i<N;i++){var x=P[i*3],y=P[i*3+1],z=P[i*3+2];rot(x,y,z,ca,sa);
      var px=cx+R*v.x,py=cy-R*v.y;
      if(v.z<=.02||py>h+4||px<-4||px>w+4){BK[i]=255;continue}
      SX[i]=px;SY[i]=py;SR[i]=base*(.6+.4*v.z);
      var lu=v.x*LX+v.y*LY+v.z*LZ;lu=lu<0?0:lu;
      var al=(.1+.9*Math.pow(lu,1.4))*Math.min(1,v.z*3.4);b=Math.min(NB-1,Math.floor(al*NB));
      for(j=0;j<hl.length;j+=4)if(x*hl[j]+y*hl[j+1]+z*hl[j+2]>hl[j+3]){b=NB;SR[i]*=1.3;break}
      BK[i]=b;
    }
    for(b=0;b<=NB;b++){
      ctx.beginPath();
      for(i=0;i<N;i++){if(BK[i]!==b)continue;ctx.moveTo(SX[i]+SR[i],SY[i]);ctx.arc(SX[i],SY[i],SR[i],0,7)}
      ctx.fillStyle=b===NB?'rgb('+PURPLE+')':'rgba('+BONE+','+(.1+.78*(b+.5)/NB).toFixed(3)+')';ctx.fill();
    }
    /* arcs: a line that runs from one place to another, lifted off the surface, then retracts */
    ctx.lineWidth=1.5;ctx.lineCap='round';
    for(j=arcs.length-1;j>=0;j--){var A=arcs[j],t=now-A.born,t1=ease(t/A.dur),t0a=ease((t-A.dur*.6)/A.dur);
      if(t0a>=1){arcs.splice(j,1);continue}
      var so=Math.sin(A.om),steps=Math.max(2,Math.ceil((t1-t0a)*44)),pen2=false,hx=0,hy=0,hz=-1;
      ctx.beginPath();
      for(i=0;i<=steps;i++){var u=t0a+(t1-t0a)*i/steps,f0=Math.sin((1-u)*A.om)/so,f1=Math.sin(u*A.om)/so,
          kk=1+A.lift*Math.sin(Math.PI*u);
        rot(A.a[0]*f0+A.b[0]*f1,A.a[1]*f0+A.b[1]*f1,A.a[2]*f0+A.b[2]*f1,ca,sa);
        if(v.z<.02){pen2=false;continue}
        hx=cx+R*kk*v.x;hy=cy-R*kk*v.y;hz=i===steps?v.z:-1;
        if(pen2)ctx.lineTo(hx,hy);else{ctx.moveTo(hx,hy);pen2=true}}
      ctx.strokeStyle='rgb('+PURPLE+')';ctx.stroke();
      if(hz>0&&t1<1){ctx.beginPath();ctx.arc(hx,hy,2.4,0,7);ctx.fillStyle='rgb('+BONE+')';ctx.fill()}
    }
  }
  /* notes */
  var NAMES=['Maya','Jordan','Priya','Leo','Sofia','Noah','Aisha','Kai','Elena','Marcus','Hana','Diego','Zoe','Omar','Lucia','Theo'];
  var last=0,TRAVEL=1150;
  function amount(){var n=Math.random()<.7?20+Math.random()*180:200+Math.random()*900;return '$'+n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
  function spawn(a,now,instant){
    var ca=Math.cos(a),sa=Math.sin(a),mx=Math.min(120,w*.26);
    for(var t=0;t<140;t++){
      var i=Math.floor(Math.random()*N)*3;rot(P[i],P[i+1],P[i+2],ca,sa);
      var x=cx+R*v.x,y=cy-R*v.y;
      if(v.z<.5||y<78||y>h-22||x<mx||x>w-mx)continue;
      var ok=true;for(var j=0;j<live.length;j++){var q=live[j];if(Math.abs(q.x-x)<220&&Math.abs(q.y-y)<70){ok=false;break}}
      if(!ok)continue;
      var name;do{name=NAMES[Math.floor(Math.random()*NAMES.length)]}while(live.some(function(q){return q.name===name}));
      var el=document.createElement('div');el.className='gl-note';
      el.innerHTML='<i></i><span><b>'+name.charAt(0)+'</b>'+name+' just earned <strong>'+amount()+'</strong></span>';
      notes.appendChild(el);
      var born=now;
      if(!instant)for(var k=0;k<80;k++){
        var s=Math.floor(Math.random()*N)*3,d=P[i]*P[s]+P[i+1]*P[s+1]+P[i+2]*P[s+2];
        if(d<.3||d>.95)continue;rot(P[s],P[s+1],P[s+2],ca,sa);if(v.z<.12)continue;
        var om=Math.acos(d);born=now+TRAVEL;
        arcs.push({a:[P[s],P[s+1],P[s+2]],b:[P[i],P[i+1],P[i+2]],om:om,lift:.05+.2*Math.min(1,om/1.1),born:now,dur:TRAVEL});break;
      }
      live.push({i:i,el:el,born:born,x:x,y:y,name:name,shown:false});
      return;
    }
  }
  function place(a,now){
    var ca=Math.cos(a),sa=Math.sin(a);
    for(var j=live.length-1;j>=0;j--){
      var q=live[j];rot(P[q.i],P[q.i+1],P[q.i+2],ca,sa);q.x=cx+R*v.x;q.y=cy-R*v.y;
      q.el.style.transform='translate('+q.x.toFixed(1)+'px,'+q.y.toFixed(1)+'px)';
      var age=now-q.born,out=v.z<.3||q.x<70||q.x>w-70;
      if(age>=0&&!q.shown&&!out){q.shown=true;q.el.classList.add('on')}
      if(!motion)continue;
      if(q.shown&&(age>4600||out)){q.el.classList.remove('on');if(age<4600)q.born=now-4600}
      if(age>5400||(age>=0&&!q.shown&&out)){q.el.remove();live.splice(j,1)}
    }
  }
  var A0=1.72,SPEED=Math.PI*2/210000,seen=false,t0=performance.now(),raf=0,off=0,vel=0,drag=false,lastX=0;
  function frame(now){
    raf=0;if(!seen)return;
    if(!drag){off+=vel;vel*=.94;if(Math.abs(vel)<1e-5)vel=0}
    var a=A0+(now-t0)*SPEED+off;draw(a,now);
    if(!drag&&now-last>1700&&live.length<(w<600?2:3)){last=now;spawn(a,now,false)}
    place(a,now);raf=requestAnimationFrame(frame);
  }
  function still(){draw(A0,0);if(!live.length){spawn(A0,0,true);spawn(A0,0,true)}place(A0,0);draw(A0,1e4)}
  size();
  if(!motion){still();addEventListener('resize',function(){size();still()});return}
  addEventListener('resize',function(){size();if(!raf)draw(A0+(performance.now()-t0)*SPEED+off,performance.now())});
  /* drag sideways to spin, with a little glide after letting go */
  host.addEventListener('pointerdown',function(e){drag=true;lastX=e.clientX;vel=0;host.classList.add('drag');try{host.setPointerCapture(e.pointerId)}catch(_){}});
  host.addEventListener('pointermove',function(e){if(!drag)return;var d=(e.clientX-lastX)/R;lastX=e.clientX;off+=d;vel=d});
  function up(){drag=false;host.classList.remove('drag')}
  host.addEventListener('pointerup',up);host.addEventListener('pointercancel',up);
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){seen=es[0].isIntersecting;if(seen&&!raf)raf=requestAnimationFrame(frame)},{rootMargin:'120px'}).observe(host);
  }else{seen=true;raf=requestAnimationFrame(frame)}
})();
