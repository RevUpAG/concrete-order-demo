(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], T = window.T;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const seenIn = (el, f, o) => new IntersectionObserver(e => f(e[e.length - 1].isIntersecting), o).observe(el);

/* ---- Hero: a slab lit by a low moving sun, with the company name pressed into it ---- */
const hero = $('.hero'), cv = $('#slab'), stamp = $('#stamp');
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;uniform vec2 R;uniform float D,P;uniform vec3 S;uniform sampler2D H,M;
float h(vec2 q){return texture2D(H,q/760.).r;}
float m(vec2 q){return texture2D(M,q/R).r;}
float ht(vec2 q){return h(q)*2.1-m(q)*P*5.4;}
void main(){vec2 q=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D;
 float e=1.,c=ht(q);vec3 n=normalize(vec3(c-ht(q+vec2(e,0.)),c-ht(q+vec2(0.,e)),1.15));
 vec3 L=normalize(vec3(S.xy,S.z));float a=texture2D(H,q/1900.+.31).g,k=m(q),sh=0.;
 vec2 t=normalize(S.xy);for(int i=1;i<7;i++){float s=float(i)*1.7;sh+=k*(1.-m(q+t*s))*(1.-float(i)*.12);}
 sh=clamp(sh*.3*P,0.,.62);
 float d=max(dot(n,L),0.);vec3 col=mix(vec3(.60,.615,.59),vec3(.80,.81,.78),a);
 col*=.40+d*.92;col*=1.-sh;col*=1.-k*P*.13;
 float g=distance(q/R,vec2(.5+S.x*.45,.4+S.y*.3));col+=vec3(1.,.95,.84)*.10*smoothstep(.95,0.,g);
 gl_FragColor=vec4(col,1.);}`;
const slab = async () => {
  const gl = cv.getContext('webgl', { antialias: false, alpha: false }); if (!gl) return;   // without WebGL the CSS texture and the plain name stay
  const img = new Image(); img.src = T.img + 'height.webp'; await img.decode(); await document.fonts.load('800 40px Archivo');
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(pr, n), tex = (i, src, wrap, mip) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, wrap)); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); };
  tex(0, img, gl.REPEAT, true); gl.uniform1i(u('H'), 0); gl.uniform1i(u('M'), 1);
  let W, Ht, D, press = still ? 1 : 0, mx = null, on = true, t0 = 0;
  const size = () => {
    W = hero.clientWidth; Ht = hero.clientHeight; D = Math.min(devicePixelRatio || 1, 1.5); cv.width = W * D; cv.height = Ht * D; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(u('R'), W, Ht); gl.uniform1f(u('D'), D);
    const k = Math.min(2, 2048 / Math.max(W, Ht)), c = document.createElement('canvas'); c.width = W * k; c.height = Ht * k; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.scale(k, k);
    let a = 0, b = 0, o = stamp; while (o && o !== hero) { a += o.offsetLeft; b += o.offsetTop; o = o.offsetParent; }
    const w = stamp.offsetWidth, h = stamp.offsetHeight; x.translate(a + w / 2, b + h / 2); x.rotate(-.07); x.filter = `blur(${.7 * k}px)`;
    x.strokeStyle = x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const iw = w * .92, ih = h * .9; x.lineWidth = Math.max(3, w * .012); x.beginPath(); x.roundRect ? x.roundRect(-iw / 2, -ih / 2, iw, ih, w * .035) : x.rect(-iw / 2, -ih / 2, iw, ih); x.stroke();
    const fit = (s, max, wt, st) => { let f = 400; x.fontStretch = st; x.font = `${wt} ${f}px Archivo`; return f * max / x.measureText(s).width; };
    const L = T.stamp, small = ih * .1, room = ih * .66 / L.length, fs = L.map(s => Math.min(fit(s, iw * .86, 900, 'normal'), room * 1.28)), tot = fs.reduce((q, f) => q + f * .74, 0) + (L.length - 1) * ih * .075 + small * 1.75;
    let y = -tot / 2; L.forEach((s, i) => { y += fs[i] * .74; x.font = `900 ${fs[i]}px Archivo`; x.fillText(s, 0, y); y += ih * .075; });
    const sf = Math.min(small, fit(T.small, iw * .8, 700, 'normal')); x.font = `700 ${sf}px Archivo`; x.fillText(T.small, 0, tot / 2);
    tex(1, c, gl.CLAMP_TO_EDGE); draw(performance.now());
  };
  const draw = t => {
    const s = t / 1000, ang = still ? -2.3 : -2.3 + Math.sin(s * .32) * .75, tx = mx === null ? Math.cos(ang) : mx, r = [tx, -Math.abs(Math.sin(ang)) - .25];
    gl.uniform3f(u('S'), r[0], r[1], .95); gl.uniform1f(u('P'), press); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const ease = v => v < 1 ? 1 - Math.pow(1 - v, 4) : 1;
  const loop = t => { if (!on) return; if (press < 1) { t0 = t0 || t + 350; press = ease(Math.max(0, Math.min(1, (t - t0) / 1100))); } draw(t); requestAnimationFrame(loop); };
  size(); hero.classList.add('lit');
  let rw = W; new ResizeObserver(() => { if (hero.clientWidth !== rw || Math.abs(hero.clientHeight - Ht) > 1) { rw = hero.clientWidth; size(); } }).observe(hero);
  if (still) return;
  hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const to = 1.15 - 2.3 * e.clientX / W; mx = (mx ?? to) + (to - (mx ?? to)) * .12; } }); hero.addEventListener('pointerleave', () => mx = null);
  requestAnimationFrame(loop); const run = v => { if (v && !on) { on = true; requestAnimationFrame(loop); } else if (!v) on = false; };
  seenIn(hero, v => run(v && !document.hidden)); document.addEventListener('visibilitychange', () => run(!document.hidden && hero.getBoundingClientRect().bottom > 0));
};
slab().catch(() => {});
})();
