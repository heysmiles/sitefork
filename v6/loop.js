/* The figure-eight loop from V3: the ribbon drawn on canvas, and the zoom through it on scroll. */
(function(){
  /* Duo: the figure-eight as a twisting ribbon of fine lines, drawn straight onto the page.
     Each line runs beside the path at its own offset; the offsets swing through zero together, so the
     ribbon turns over at points that travel round the loop. Two pulses of purple light travel the
     other way, half a lap apart: near a pulse the ribbon swells and its lines light up. */
  (function(){
    var duo=document.querySelector('.duo'),cv=document.getElementById('loop-cv'),path=document.getElementById('loop-path');
    if(!cv.getContext||!path.getTotalLength)return;
    var g=cv.getContext('2d'),N=420,P=[],NX=[],NY=[],W=0,H=0,dpr=1,TAU=6.28318,CX=0,CY=0,BASE=0,pin=cv.parentNode,wrap=duo.parentNode;
    var LINES=28,TURNS=3,LAP=15000,SIG=.05,K=26,X=[],Y=[];
    var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function size(){
      var r={width:duo.offsetWidth,height:duo.offsetHeight},len=0;P=[];NX=[];NY=[];   /* layout size, unaffected by the zoom */
      window.__loopZ=window.__loopZ||1;
      try{len=path.getTotalLength()}catch(e){}
      if(!len||cv.offsetWidth===0){duo.classList.remove('lit');return}
      /* the canvas covers the whole pinned screen; the loop block sits somewhere inside it */
      var ox=wrap.offsetLeft+duo.offsetLeft,oy=wrap.offsetTop+duo.offsetTop;W=pin.clientWidth;H=pin.clientHeight;CX=ox+r.width/2;CY=oy+r.height/2;BASE=Math.min(r.width,r.height)*1.28;dpr=Math.min(window.devicePixelRatio||1,2);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
      /* sample the path, then re-space the samples evenly in pixels */
      var raw=[],cum=[0],M=1000,i,q;
      for(i=0;i<=M;i++){q=path.getPointAtLength(len*i/M);raw.push([ox+q.x/100*r.width,oy+q.y/100*r.height]);if(i)cum.push(cum[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]))}
      var k=1;for(i=0;i<N;i++){var d=cum[M]*i/N;while(k<M&&cum[k]<d)k++;var f=(d-cum[k-1])/((cum[k]-cum[k-1])||1);
        P.push([raw[k-1][0]+(raw[k][0]-raw[k-1][0])*f,raw[k-1][1]+(raw[k][1]-raw[k-1][1])*f])}
      for(i=0;i<N;i++){var a=P[(i+N-1)%N],b=P[(i+1)%N],tx=b[0]-a[0],ty=b[1]-a[1],l=Math.hypot(tx,ty)||1;NX.push(-ty/l);NY.push(tx/l)}
      X=[];Y=[];for(i=0;i<LINES;i++){X.push(new Float32Array(N));Y.push(new Float32Array(N))}
      duo.classList.add('lit');
    }
    function near(a,b){var d=Math.abs(a-b);return d>.5?1-d:d}
    function draw(t){
      if(!P.length)return;
      var half=BASE*.041,Z=window.__loopZ||1,p0=(1-(t/LAP)%1)%1,p1=(p0+.5)%1,s,n,u;
      /* where every line is this frame */
      for(n=0;n<N;n++){var ph=n/N,d=Math.min(near(ph,p0),near(ph,p1));
        var ripple=1+.9*Math.exp(-(d*d)/(SIG*SIG));
        var swell=(.6+.4*Math.sin(TAU*ph*2+t/4200))*ripple*half;
        for(s=0;s<LINES;s++){u=s/(LINES-1)*2-1;var o=u*swell*Math.cos(TAU*ph*TURNS-t/2600+u*.55);X[s][n]=P[n][0]+NX[n]*o;Y[s][n]=P[n][1]+NY[n]*o}}
      g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.lineJoin='round';
      /* zoom about the point where the ribbon crosses; lines thin out as they scale so they stay fine */
      g.translate(CX,CY);g.scale(Z,Z);g.translate(-CX,-CY);var thin=Math.pow(Z,.82);
      /* soft light around each pulse */
      g.globalCompositeOperation='lighter';
      [p0,p1].forEach(function(p){var c=P[Math.round(p*N)%N],R=BASE*.2,gl=g.createRadialGradient(c[0],c[1],0,c[0],c[1],R);
        gl.addColorStop(0,'rgba(99,85,255,.26)');gl.addColorStop(.45,'rgba(99,85,255,.08)');gl.addColorStop(1,'rgba(99,85,255,0)');
        g.fillStyle=gl;g.fillRect(c[0]-R,c[1]-R,R*2,R*2)});
      /* the ribbon */
      g.globalCompositeOperation='source-over';g.lineWidth=.9/thin;
      for(s=0;s<LINES;s++){u=s/(LINES-1)*2-1;g.beginPath();g.moveTo(X[s][0],Y[s][0]);for(n=1;n<=N;n++)g.lineTo(X[s][n%N],Y[s][n%N]);
        g.strokeStyle='rgba(244,242,238,'+(.14+.4*(1-Math.abs(u)))+')';g.stroke()}
      /* the light running through it */
      g.globalCompositeOperation='lighter';
      var span=Math.max(1,Math.round(N*SIG*2.6/K));
      [p0,p1].forEach(function(p){var c=Math.round(p*N);
        for(var k=-K;k<K;k++){var fall=(k+.5)/K*2.1,a=Math.exp(-fall*fall),i0=c+k*span;
          for(s=0;s<LINES;s++){u=s/(LINES-1)*2-1;var w=.3+.7*(1-Math.abs(u));
            g.beginPath();for(var q=0;q<=span;q++){var m=((i0+q)%N+N)%N;if(q)g.lineTo(X[s][m],Y[s][m]);else g.moveTo(X[s][m],Y[s][m])}
            g.lineWidth=1.6/thin;g.strokeStyle='rgba(112,98,255,'+(a*w*.95)+')';g.stroke();
            if(a>.55){g.lineWidth=.8/thin;g.strokeStyle='rgba(255,255,255,'+((a-.55)*w*.9)+')';g.stroke()}}}});
      g.globalCompositeOperation='source-over';
    }
    size();draw(2000);
    function again(){size();draw(performance.now())}
    addEventListener('resize',again);addEventListener('load',again);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(again);
    if(!still)requestAnimationFrame(function f(now){requestAnimationFrame(f);var r=pin.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)draw(now)});
  })();
  /* Zoom: the loop section is pinned while you scroll through it. Arriving, the loop grows from
     small to its resting size. Leaving, the view keeps pushing IN through the point where the ribbon
     crosses: the two lobes fly off the sides, the labels and headline fade, and the next section
     rises through the gap. Off on phones and for reduced motion. */
  (function(){
    var sec=document.getElementById('loop'),stage=sec.querySelector('.duo'),head=sec.querySelector('.head');
    var halves=[].slice.call(sec.querySelectorAll('.half')),cvs=document.getElementById('loop-cv');
    var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function cl(v){return v<0?0:v>1?1:v}
    function zoom(){
      if(still||innerWidth<=760){window.__loopZ=1;stage.style.transform=head.style.transform=head.style.opacity=cvs.style.opacity='';halves.forEach(function(h){h.style.opacity=h.style.pointerEvents=''});return}
      var r=sec.getBoundingClientRect(),vh=innerHeight,arrive=cl(1-r.top/vh),leave=cl(-r.top/Math.max(1,r.height-vh));
      /* Dec 20 (Charlie): the section now pins while the hero is still diving, so the headline and loop fade up
         over the last quarter screen before the pin instead of scrolling up over black. */
      var enter=cl(1-r.top/(vh*.24)),ee=enter*enter*(3-2*enter);
      leave=cl((leave-.3)/.7);   /* hold: the first 30% of the pin keeps the headline and loop still before the push-in */
      var a=arrive*arrive*(3-2*arrive),scale=(.72+.28*a)*(1+9*Math.pow(leave,2.3));
      stage.style.transform='scale('+scale.toFixed(4)+')';window.__loopZ=scale;   /* the canvas redraws the loop at this zoom */
      cvs.style.opacity=(ee*(1-cl((leave-.6)/.38))).toFixed(3);   /* still faintly there when the pin lets go; the next section's fade covers it */
      var txt=((1-cl(leave/.28))*ee).toFixed(3);
      halves.forEach(function(h){h.style.opacity=txt;h.style.pointerEvents=(leave>.2||ee<.5)?'none':''});
      head.style.opacity=txt;head.style.transform='translateY('+(-60*cl(leave/.28)+36*(1-ee)).toFixed(1)+'px)';
    }
    addEventListener('scroll',zoom,{passive:true});addEventListener('resize',zoom);zoom();
  })();
})();
