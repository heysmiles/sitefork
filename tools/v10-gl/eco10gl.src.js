/* V10 graphic, rendered: a real 3D scene for the middle of the section (23 Dec, Charlie).
   A modelled phone (metal frame, black glass, a liquid white screen), a beam from Stanley into the screen,
   follower tokens that dive into it, ripples that rise off the glass, coins that leave from behind the phone,
   and a Stan Store coin with real thickness. Lit with an environment so metal and gloss reflect.
   One world unit = one CSS pixel on the plane the objects sit on, so everything lines up with the page.
   eco10.js drives it: E10GL.init(section, {sale}) -> {setRunning, reset}. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function roundedRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
function radialTex(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); stops.forEach(s => gr.addColorStop(s[0], s[1]));
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function faceTex(kind, col) {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  if (kind === 'person') {
    const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, '#8d82ff'); gr.addColorStop(1, col); g.fillStyle = gr; g.fillRect(0, 0, S, S);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(S / 2, S * .4, S * .16, 0, 7); g.fill();
    g.beginPath(); g.ellipse(S / 2, S * .92, S * .33, S * .3, 0, Math.PI, 0); g.fill();
  } else {
    const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#e4e0ff'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
    g.fillStyle = '#5a4cf5'; g.font = '800 ' + S * .66 + 'px system-ui,Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', S / 2, S * .53);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

const SCREEN_VERT = `
uniform float uTime; uniform vec4 uRip[4]; uniform float uPress; uniform float uAmp;
varying vec2 vP; varying float vH;
float wave(vec2 p){
  float r=length(p)/.22, h=0.;
  for(int i=0;i<4;i++){ float t0=uRip[i].x; float age=uTime-t0; if(t0<0.||age<0.||age>3.2) continue;
    float R=age*1.55, d=r-R; h+=uRip[i].y*exp(-age*.85)*cos(d*6.5)*exp(-d*d*1.5)*smoothstep(0.,.1,age); }
  h-=uPress*exp(-r*r*5.5)*.9;
  return h*uAmp;
}
void main(){ vP=position.xy; vH=wave(vP); vec3 p=position+vec3(0.,0.,max(vH,-.0012)); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
const SCREEN_FRAG = `
uniform mat3 normalMatrix;
uniform float uTime; uniform vec4 uRip[4]; uniform float uPress; uniform float uAmp; uniform vec2 uSize; uniform float uRad; uniform float uIdle;
varying vec2 vP; varying float vH;
float wave(vec2 p){
  float r=length(p)/.22, h=0.;
  for(int i=0;i<4;i++){ float t0=uRip[i].x; float age=uTime-t0; if(t0<0.||age<0.||age>3.2) continue;
    float R=age*1.55, d=r-R; h+=uRip[i].y*exp(-age*.85)*cos(d*6.5)*exp(-d*d*1.5)*smoothstep(0.,.1,age); }
  h-=uPress*exp(-r*r*5.5)*.9;
  return h*uAmp;
}
float sdRR(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){
  float d=sdRR(vP,uSize*.5,uRad); float aa=fwidth(d); float alpha=1.-smoothstep(-aa,aa,d); if(alpha<.01) discard;
  float e=.0035; float hx=wave(vP+vec2(e,0.))-wave(vP-vec2(e,0.)); float hy=wave(vP+vec2(0.,e))-wave(vP-vec2(0.,e));
  vec3 n=normalize(vec3(-hx/(2.*e),-hy/(2.*e),1.));
  vec3 N=normalize(normalMatrix*n); vec3 V=vec3(0.,0.,1.); vec3 L=normalize(vec3(-.55,.62,.56));
  float slope=clamp(length(vec2(hx,hy))/(2.*e)*.55,0.,1.);
  float dif=clamp(dot(N,L),0.,1.);
  float spec=pow(max(dot(reflect(-L,N),V),0.),70.);
  float spec2=pow(max(dot(reflect(-normalize(vec3(.6,.3,.7)),N),V),0.),24.);
  float fres=pow(1.-max(dot(N,V),0.),2.5);
  vec3 white=vec3(.975,.972,1.), lav=vec3(.80,.77,1.), purple=vec3(.39,.33,1.), deep=vec3(.20,.14,.70);
  /* a lit white display, darkening very slightly toward its edges */
  vec3 col=mix(white,lav,smoothstep(-.02,-.34,d)*0.+smoothstep(.0,.9,length(vP/uSize)*1.5)*.35);
  /* the water: purple gathers on the slopes and in the troughs, crests stay bright */
  float trough=clamp(-vH/uAmp*1.6,0.,1.), crest=clamp(vH/uAmp*1.4,0.,1.);
  col=mix(col,purple,clamp(slope*1.5+trough*.8,0.,.94));
  col=mix(col,deep,clamp(slope*trough*1.1,0.,.6));
  col+=vec3(1.)*crest*.10;
  col+=vec3(1.,.98,1.)*spec*1.15+vec3(.78,.74,1.)*spec2*.22*slope;
  col=mix(col,lav,fres*.35);
  /* waiting: a soft ring breathes out from the middle */
  float r=length(vP)/.22; float ph=fract(uTime*.38); float ring=exp(-pow((r-(.55+ph*1.5))*3.2,2.))*(1.-ph)*uIdle;
  col=mix(col,purple,ring*.42);
  /* the glass edge */
  col*=1.-smoothstep(-.012,0.,d)*.35;
  gl_FragColor=vec4(col,alpha);
}`;

const BEAM_VERT = `varying vec3 vN; varying float vX; void main(){ vN=normalize(normalMatrix*normal); vX=uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const BEAM_FRAG = `uniform float uTime; uniform float uOn; uniform float uGlow; uniform float uFlip; varying vec3 vN; varying float vX;
void main(){ float x=mix(vX,1.-vX,uFlip); float rim=pow(max(vN.z,0.),uGlow>.5?2.2:.6);
  float fade=smoothstep(0.,.3,x)*(1.-smoothstep(.93,1.,x)*.0); float flow=.5+.5*sin(x*26.-uTime*5.5);
  vec3 col=mix(vec3(.45,.39,1.),vec3(.86,.83,1.),.35+.4*flow*uOn);
  float a=(uGlow>.5?(.16+.20*uOn*flow)*rim:(.75+.25*uOn))*fade; gl_FragColor=vec4(col,a); }`;

function init(sec, cb) {
  const wrap = sec.querySelector('.e9'), row = sec.querySelector('.e9-row'), mid = sec.querySelector('.g10-mid'),
        stanArt = sec.querySelector('.e9-stanley .e9-art'), coinArt = sec.querySelector('.e9-store .e9-art'), coinImg = coinArt.querySelector('img');
  const canvas = document.createElement('canvas'); canvas.className = 'g10-gl'; canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
  if (!renderer || !renderer.getContext()) return null;
  wrap.appendChild(canvas);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture; scene.environmentIntensity = .75;
  const cam = new THREE.PerspectiveCamera(20, 1, 10, 20000);
  const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(-500, 700, 900); scene.add(key);
  const rim = new THREE.DirectionalLight(0x8f84ff, 3.0); rim.position.set(700, 200, -300); scene.add(rim);
  const fill = new THREE.PointLight(0x6355ff, 0, 0, 1.6); scene.add(fill);                 /* the purple light the screen throws when a drop lands */

  /* ---------- the phone, built at height 1 and scaled to the page ---------- */
  const PW = 1170 / 2392, D = .043, phone = new THREE.Group(), tilt = new THREE.Group(); tilt.add(phone); scene.add(tilt);
  const frameGeo = new THREE.ExtrudeGeometry(roundedRect(PW - .012, 1 - .012, .084), { depth: D - .014, bevelEnabled: true, bevelThickness: .007, bevelSize: .006, bevelSegments: 8, curveSegments: 40 });
  frameGeo.center();
  const metal = new THREE.MeshPhysicalMaterial({ color: 0xd2d2d8, metalness: 1, roughness: .2, envMapIntensity: 1.35, clearcoat: .4, clearcoatRoughness: .25 });
  phone.add(new THREE.Mesh(frameGeo, metal));
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x050508, metalness: 0, roughness: .06, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.1 });
  const bezel = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(PW * .972, .986, .077), 40), glass); bezel.position.z = D / 2 + .0012; phone.add(bezel);
  const back = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(PW * .972, .986, .077), 40), new THREE.MeshPhysicalMaterial({ color: 0x9d9da6, metalness: .9, roughness: .42 }));
  back.rotation.y = Math.PI; back.position.z = -D / 2 - .0006; phone.add(back);
  [-1, 1].forEach((s, i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(.006, i ? .12 : .07, .012), metal); b.position.set(s * (PW / 2 + .001), i ? .16 : .22, 0); phone.add(b); });
  const SW = PW * .905, SH = .957, sUni = { uTime: { value: 0 }, uRip: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(-1, 0, 0, 0)) }, uPress: { value: 0 }, uAmp: { value: .036 },
    uSize: { value: new THREE.Vector2(SW, SH) }, uRad: { value: .066 }, uIdle: { value: 1 } };
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH, 72, 140), new THREE.ShaderMaterial({ uniforms: sUni, vertexShader: SCREEN_VERT, fragmentShader: SCREEN_FRAG, transparent: true }));
  screen.position.z = D / 2 + .003; phone.add(screen);
  const island = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(.118, .034, .017), 16), new THREE.MeshBasicMaterial({ color: 0x030304 })); island.position.set(0, .427, D / 2 + .0046); phone.add(island);

  /* the play button: a glossy ball resting in the glass, with a white triangle on the side facing you */
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), new THREE.MeshPhysicalMaterial({ color: 0x4a3ce6, roughness: .18, metalness: .05, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.2 }));
  phone.add(ball);
  const triShape = new THREE.Shape(); triShape.moveTo(-.34, -.42); triShape.lineTo(.5, 0); triShape.lineTo(-.34, .42); triShape.closePath();
  const tri = new THREE.Mesh(new THREE.ExtrudeGeometry(triShape, { depth: .08, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 5 }),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .25, clearcoat: .8, emissive: 0xffffff, emissiveIntensity: .25 }));
  scene.add(tri);

  /* rings that lift off the glass, and the drop that jumps out of it */
  const rings = [0, 1, 2, 3, 4, 5].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .045, 20, 128),
    new THREE.MeshBasicMaterial({ color: 0x6d5fff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.visible = false; m.userData.t0 = -1; phone.add(m); return m; });
  const drops = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.MeshPhysicalMaterial({ color: 0x6355ff, roughness: .1, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.6, emissive: 0x3a2ec0, emissiveIntensity: .25 }));
    m.visible = false; m.userData.t0 = -1; phone.add(m); return m; });

  /* ---------- beams ---------- */
  function beamPair(flip) {
    const g = new THREE.CylinderGeometry(1, 1, 1, 20, 1, true), mk = glow => new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uTime: sUni.uTime, uOn: { value: 0 }, uGlow: { value: glow }, uFlip: { value: flip } },
      vertexShader: BEAM_VERT, fragmentShader: BEAM_FRAG, transparent: true, depthWrite: false, blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending }));
    const core = mk(0), halo = mk(1), grp = new THREE.Group(); grp.add(core, halo); scene.add(grp); return { grp, core, halo };
  }
  const beamIn = beamPair(0), beamOut = beamPair(1);
  function setBeam(b, a, c, rad) { const d = new THREE.Vector3().subVectors(c, a), len = d.length(); b.grp.position.copy(a).addScaledVector(d, .5);
    b.grp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); b.core.scale.set(rad, len, rad); b.halo.scale.set(rad * 5.5, len, rad * 5.5); }
  const tipGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex([[0, 'rgba(190,182,255,.9)'], [.3, 'rgba(120,105,255,.55)'], [1, 'rgba(99,85,255,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: 0 }));
  scene.add(tipGlow);

  /* ---------- tokens: followers in, coins out ---------- */
  const N = 3, T = 4200, COL = ['#6355FF', '#7468ff', '#4a3fd6'];
  const discGeo = new THREE.CylinderGeometry(1, 1, .3, 64, 1), rimGeo = new THREE.TorusGeometry(1, .15, 20, 72);
  function token(kind, col) {
    const g = new THREE.Group(), white = new THREE.MeshPhysicalMaterial({ color: kind === 'person' ? 0xffffff : 0x6355ff, roughness: .22, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: 1.2 });
    const face = new THREE.MeshPhysicalMaterial({ map: faceTex(kind, col), roughness: .32, clearcoat: .9, clearcoatRoughness: .12, envMapIntensity: .9 });
    const disc = new THREE.Mesh(discGeo, [white, face, face]); disc.rotation.x = Math.PI / 2; g.add(disc);
    g.add(new THREE.Mesh(rimGeo, white));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex([[0, 'rgba(150,138,255,.75)'], [.45, 'rgba(120,105,255,.3)'], [1, 'rgba(99,85,255,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
    halo.scale.setScalar(5.2); halo.position.z = -.4; g.add(halo); g.userData.halo = halo; g.visible = false; scene.add(g); return g;
  }
  const laps = []; for (let i = 0; i < N; i++) laps.push({ a: token('person', COL[i % 3]), b: token('coin'), off: i / N, live: false, hit: false, done: false, last: 1 });

  /* ---------- the Stan Store coin ---------- */
  const big = new THREE.Group(); scene.add(big);
  const purpleMat = new THREE.MeshPhysicalMaterial({ color: 0x4a3ce6, roughness: .3, metalness: .15, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: .9 });
  const bigDisc = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .28, 96, 1), purpleMat); bigDisc.rotation.x = Math.PI / 2; big.add(bigDisc);
  big.add(new THREE.Mesh(new THREE.TorusGeometry(.9, .14, 32, 128), purpleMat));
  const faceMat = new THREE.MeshPhysicalMaterial({ color: 0x555555, emissive: 0xffffff, emissiveIntensity: .62, roughness: .3, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: .55, transparent: true });
  new THREE.TextureLoader().load(coinImg.currentSrc || coinImg.src, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; faceMat.map = t; faceMat.emissiveMap = t; faceMat.needsUpdate = true; });
  const bigFace = new THREE.Mesh(new THREE.CircleGeometry(.93, 96), faceMat); bigFace.position.z = .142; big.add(bigFace);
  const bigGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex([[0, 'rgba(99,85,255,.55)'], [.5, 'rgba(99,85,255,.2)'], [1, 'rgba(99,85,255,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  bigGlow.scale.setScalar(3.6); bigGlow.position.z = -.6; big.add(bigGlow);

  /* ---------- layout: read the page, place everything in pixels ---------- */
  let W = 1, H = 1, PH = 200, R = 16, A = new THREE.Vector3(), P = new THREE.Vector3(), C = new THREE.Vector3(), CR = 60, hitW = new THREE.Vector3(), nrm = new THREE.Vector3();
  function layout() {
    const wr = wrap.getBoundingClientRect(), rr = row.getBoundingClientRect(), mr = mid.getBoundingClientRect(), sr = stanArt.getBoundingClientRect(), cr = coinArt.getBoundingClientRect();
    const padT = mr.height * 1.0, padB = mr.height * .55, top = rr.top - wr.top - padT; W = wr.width; H = mr.height + padT + padB;
    canvas.style.cssText = 'position:absolute;left:0;top:' + top.toFixed(1) + 'px;width:' + W + 'px;height:' + H.toFixed(1) + 'px;z-index:4;pointer-events:none';
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(W, H, false);
    cam.aspect = W / H; const cz = H / 2 / Math.tan(cam.fov * Math.PI / 360); cam.position.set(0, 0, cz); cam.near = Math.max(10, cz - 1400); cam.far = cz + 1400; cam.updateProjectionMatrix();
    const X = x => x - wr.left - W / 2, Y = y => H / 2 - (y - wr.top - top), my = mr.top + mr.height / 2;
    PH = mr.height * 1.06; P.set(X(mr.left + mr.width / 2), Y(my), 0); tilt.position.copy(P); phone.scale.setScalar(PH);
    CR = cr.height * .31; C.set(X(cr.left + cr.width / 2), Y(cr.top + cr.height / 2), 0); big.position.copy(C); big.scale.setScalar(CR);
    A.set(X(sr.left + sr.width * .5 + sr.height * .34), Y(my), 0);
    R = Math.max(11, Math.min(27, W * .019));
    fill.distance = PH * 3;
  }

  /* ---------- time ---------- */
  let running = false, visible = false, clock = 0, prev = 0, now = 0, playK = 1, press = 0, coinKick = 0, ripN = 0, raf = 0;
  const ez = x => x < 0 ? 0 : x > 1 ? 1 : x, seg = (v, a, b) => ez((v - a) / (b - a)), sm = x => { x = ez(x); return x * x * (3 - 2 * x); };
  function ripple(strength) {
    sUni.uRip.value[ripN % 4].set(now, strength, 0, 0); ripN++;
    let k = 0; rings.forEach(r => { if (k < 3 && (r.userData.t0 < 0 || now - r.userData.t0 > 1.7)) { r.userData.t0 = now + k * .17; r.visible = true; k++; } });
    const d = drops.find(x => x.userData.t0 < 0 || now - x.userData.t0 > 1.05); if (d) { d.userData.t0 = now; d.visible = true; }
    press = 1;
  }
  function frame(ms) {
    if (!visible) { raf = 0; return; } raf = requestAnimationFrame(frame);
    const dt = prev ? Math.min(.05, (ms - prev) / 1000) : 0; prev = ms; now += dt; if (running) clock += dt * 1000;
    sUni.uTime.value = now;
    playK += ((running ? 0 : 1) - playK) * Math.min(1, dt * 6); press += (0 - press) * Math.min(1, dt * 5); coinKick += (0 - coinKick) * Math.min(1, dt * 7);
    sUni.uPress.value = press * .5 + playK * .16; sUni.uIdle.value = playK;
    /* the phone floats: a slow, small drift so it is never dead still */
    tilt.rotation.set(-.07 + Math.sin(now * .7) * .018, -.74 + Math.sin(now * .5) * .035 + press * .02, Math.sin(now * .6) * .008);
    tilt.position.set(P.x - press * PH * .006, P.y + Math.sin(now * .9) * PH * .008, 0);
    tilt.updateMatrixWorld(true);
    nrm.set(0, 0, 1).transformDirection(phone.matrixWorld); hitW.set(0, 0, D / 2 + .002).applyMatrix4(phone.matrixWorld);
    /* play ball */
    const br = PW * .205 * (playK * (1 + Math.sin(now * 2.2) * .025)); ball.scale.setScalar(Math.max(br, 1e-4)); ball.position.set(0, 0, D / 2 + br * .42 - (1 - playK) * .05); ball.visible = playK > .02;
    const bw = new THREE.Vector3().setFromMatrixPosition(ball.matrixWorld), trs = br * PH * .5; tri.visible = ball.visible; tri.scale.setScalar(Math.max(trs, 1e-4));
    tri.position.set(bw.x + trs * .06, bw.y, bw.z + br * PH * .96); tri.rotation.set(0, Math.sin(now * .5) * .06, 0);
    /* beams */
    const on = 1 - playK; setBeam(beamIn, A, hitW, Math.max(1.3, PH * .0055)); setBeam(beamOut, new THREE.Vector3(P.x, P.y, -PH * .02), new THREE.Vector3(C.x - CR * .7, C.y, 0), Math.max(1.3, PH * .0055));
    [beamIn, beamOut].forEach(b => { b.core.material.uniforms.uOn.value = on; b.halo.material.uniforms.uOn.value = on; });
    tipGlow.position.copy(hitW).addScaledVector(nrm, 2); tipGlow.scale.setScalar(PH * (.05 + press * .16)); tipGlow.material.opacity = on * (.25 + press * .5);
    fill.position.copy(hitW).addScaledVector(nrm, PH * .25); fill.intensity = press * PH * PH * .9;
    /* rings and drops */
    rings.forEach(r => { const a = now - r.userData.t0; if (r.userData.t0 < 0 || a < 0) { r.visible = r.userData.t0 >= 0 ? false : r.visible; if (r.userData.t0 < 0) r.visible = false; return; }
      const k = a / 1.5; if (k >= 1) { r.visible = false; r.userData.t0 = -1; return; } r.visible = true; const e = 1 - Math.pow(1 - k, 2.4);
      r.scale.setScalar(.05 + e * .27); r.position.z = D / 2 + .01 + e * .2; r.material.opacity = Math.min(1, k * 9) * Math.pow(1 - k, 1.2) * .95; });
    drops.forEach(d => { const a = now - d.userData.t0; if (d.userData.t0 < 0) { d.visible = false; return; } const k = a / .95; if (k >= 1) { d.visible = false; d.userData.t0 = -1; return; }
      const up = Math.sin(k * Math.PI), s = .03 * (.35 + .65 * Math.sin(Math.min(1, k * 1.6) * Math.PI * .5)) * (1 - seg(k, .8, 1) * .6);
      d.scale.set(s * (1 - up * .12), s * (1 - up * .12), s * (1 + up * .3)); d.position.z = D / 2 + up * .30; });
    /* tokens */
    laps.forEach(f => {
      const u = ((clock / T) + f.off) % 1; if (u < f.last) { f.live = running; f.hit = false; f.done = false; } f.last = u;
      if (!f.live) { f.a.visible = f.b.visible = false; return; }
      const ki = seg(u, 0, .46), ei = sm(ki), dive = Math.pow(seg(ki, .7, 1), 1.5), grow = sm(seg(ki, 0, .2));
      f.a.visible = u < .46; f.a.position.lerpVectors(A, hitW, ei); f.a.position.y += Math.sin(ki * Math.PI) * PH * .02;
      f.a.scale.setScalar(R * (.25 + .75 * grow) * (1 - .82 * dive));
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(now * 2 + f.off * 9) * .1, -.35 + Math.sin(ki * Math.PI) * .25, 0)); f.a.quaternion.copy(q).slerp(tilt.quaternion, dive);
      f.a.userData.halo.material.opacity = Math.sin(ki * Math.PI) * .8;
      if (u > .455 && !f.hit) { f.hit = true; ripple(1); }
      const ko = seg(u, .54, 1), eo = sm(ko), end = seg(ko, .86, 1);
      f.b.visible = u > .54 && u < .995; const O = new THREE.Vector3(P.x, P.y, -PH * .03), E = new THREE.Vector3(C.x - CR * .25, C.y, CR * .2);
      f.b.position.lerpVectors(O, E, eo); f.b.position.y += Math.sin(ko * Math.PI) * PH * .035;
      f.b.scale.setScalar(R * .82 * (.5 + .5 * sm(seg(ko, 0, .3))) * (1 - .7 * end));
      f.b.rotation.set(.12, ko * Math.PI * 4 + f.off * 6, 0); f.b.userData.halo.material.opacity = Math.sin(ko * Math.PI) * .7;
      if (u > .965 && !f.done) { f.done = true; coinKick = 1; if (cb && cb.sale) cb.sale(); }
    });
    /* the Stan Store coin: faces you, turned a little toward the phone, and takes each sale with a nod */
    big.rotation.set(.09 + Math.sin(now * .8) * .03, -.5 + Math.sin(now * .55) * .09 + coinKick * .3, Math.sin(now * .7) * .015);
    big.scale.setScalar(CR * (1 + coinKick * .09)); big.position.set(C.x, C.y + Math.sin(now * .9 + 1.3) * PH * .008, 0);
    renderer.render(scene, cam);
  }
  function start() { if (!raf && visible) { prev = 0; raf = requestAnimationFrame(frame); } }
  layout();
  let lt; addEventListener('resize', () => { clearTimeout(lt); lt = setTimeout(layout, 60); }); addEventListener('load', layout); setTimeout(layout, 600);
  if (window.ResizeObserver) new ResizeObserver(() => { clearTimeout(lt); lt = setTimeout(layout, 60); }).observe(row);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) { layout(); start(); } }, { rootMargin: '25% 0px' }).observe(sec);
  sec.classList.add('e9-gl');
  return {
    setRunning(v) { running = v; if (v) ripple(.7); },
    reset() { running = false; clock = 0; laps.forEach(f => { f.live = false; f.last = 1; f.a.visible = f.b.visible = false; }); rings.forEach(r => { r.visible = false; r.userData.t0 = -1; }); drops.forEach(d => { d.visible = false; d.userData.t0 = -1; });
      sUni.uRip.value.forEach(v => v.set(-1, 0, 0, 0)); }
  };
}
window.E10GL = { init };
