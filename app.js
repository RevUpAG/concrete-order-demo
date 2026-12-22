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

/* ---- Yards ---- */
const Q = ['', '¼', '½', '¾'], QA = ['', '1/4', '1/2', '3/4'];
const up = v => Math.ceil(v * 4 - 1e-9) / 4, near = v => Math.round(v * 4) / 4;
const fq = (v, a) => { const w = Math.floor(v + 1e-9), f = (a ? QA : Q)[Math.round((v - w) * 4) % 4]; return w ? w + (f ? (a ? ' ' : '') + f : '') : f || '0'; };
const pq = s => { s = String(s).trim().replace(',', '.').replace(/[¼½¾]/g, c => ' ' + QA[Q.indexOf(c)]); const m = s.match(/^(\d+(?:\.\d+)?)?\s*(?:(\d+)\s*\/\s*([1-9]\d*))?$/); return m && (m[1] || m[2]) ? +(m[1] || 0) + (m[2] ? m[2] / m[3] : 0) : NaN; };
const VOL = { slab: (l, w, t) => l * w * t / 324, foot: (l, w, d) => l * w * d / 3888, col: (d, h, n) => Math.PI * (d / 24) ** 2 * h * n / 27, yd: y => y };
const JOBS = [['patio', 'slab', 16, 12, 4], ['walkway', 'slab', 30, 3, 4], ['driveway', 'slab', 24, 18, 5], ['posts', 'col', 12, 4, 6], ['garage', 'slab', 22, 20, 5], ['shed', 'slab', 12, 10, 4], ['footing', 'foot', 60, 16, 10], ['tub', 'slab', 8, 8, 4]];
const EN = { patio: 'a patio', walkway: 'a walkway', driveway: 'a driveway', posts: 'deck posts', garage: 'a garage floor', shed: 'a shed base', footing: 'a footing', tub: 'a hot tub pad' };

/* ---- Planner ---- */
const F = { slab: ['s0', 's1', 's2'], foot: ['f0', 'f1', 'f2'], col: ['c0', 'c1', 'c2'], yd: ['y0'] }, form = $('#form'), svg = $('#draw');
const get = id => { const v = id === 'y0' ? near(pq($('#y0').value)) : parseFloat($('#' + id).value.replace(',', '.')); return isFinite(v) && v > 0 ? Math.min(v, 5000) : 0; };
const n2 = v => String(+v.toFixed(2)), sms = b => `sms:${T.tel}${/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) ? '&' : '?'}body=${encodeURIComponent(b)}`;
let job = 'patio', order = '', shapeKey = '';
const kind = () => $('[name=kind]:checked').value;
const dim = (x1, y1, x2, y2, s, vert) => `<path class="dl" d="M${x1} ${y1}L${x2} ${y2}${vert ? `M${x1 - 5} ${y1}h10M${x2 - 5} ${y2}h10` : `M${x1} ${y1 - 5}v10M${x2} ${y2 - 5}v10`}"/><text class="dt" x="${vert ? x1 - 9 : (x1 + x2) / 2}" y="${vert ? (y1 + y2) / 2 + 5 : y1 - 9}" text-anchor="${vert ? 'end' : 'middle'}">${s}</text>`;
const board = (x, y, w, h) => { const b = 8, st = [[x - b - 5, y + h * .25], [x - b - 5, y + h * .75], [x + w + b - 1, y + h * .25], [x + w + b - 1, y + h * .75], [x + w * .2, y + h + b - 1], [x + w * .8, y + h + b - 1]]; return `<g class="wood"><rect x="${x - b}" y="${y - b}" width="${w + 2 * b}" height="${b}"/><rect x="${x - b}" y="${y + h}" width="${w + 2 * b}" height="${b}"/><rect x="${x - b}" y="${y}" width="${b}" height="${h}"/><rect x="${x + w}" y="${y}" width="${b}" height="${h}"/>${st.map(p => `<rect x="${p[0]}" y="${p[1] - 3}" width="6" height="6"/>`).join('')}</g>`; };
const drawing = (k, v, y) => {
  const defs = `<defs><pattern id="mix" width="230" height="230" patternUnits="userSpaceOnUse"><image href="${T.img}concrete.webp" width="230" height="230"/></pattern><clipPath id="pc"><circle class="flow" cx="390" cy="20" r="460"/></clipPath></defs>`;
  if (k === 'slab' || k === 'foot') {
    const L = v[0], W = k === 'slab' ? v[1] : v[1] / 12, s = Math.min(300 / L, 176 / W), w = Math.max(L * s, 12), h = Math.max(W * s, 9), x = 222 - w / 2, yy = 146 - h / 2, step = [1, 2, 5, 10, 20, 50, 100, 500].find(q => q * s >= 9) || 1000, g = step * s;
    $('#sq').textContent = T.square.replace('#', step).replace(/= 1 pies/, '= 1 pie');
    return defs + `<defs><pattern id="gr" x="${x}" y="${yy}" width="${g}" height="${g}" patternUnits="userSpaceOnUse"><path class="grid" d="M${g} 0H0V${g}"/></pattern></defs><rect width="400" height="270" fill="url(#gr)"/>` + board(x, yy, w, h) + `<rect class="hole" x="${x}" y="${yy}" width="${w}" height="${h}"/><rect clip-path="url(#pc)" fill="url(#mix)" x="${x}" y="${yy}" width="${w}" height="${h}"/>` + dim(x, yy - 24, x + w, yy - 24, `${n2(L)} ${T.ft}`) + dim(x - 26, yy, x - 26, yy + h, k === 'slab' ? `${n2(v[1])} ${T.ft}` : `${n2(v[1])} ${T.in}`, 1);
  }
  $('#sq').textContent = '';
  if (k === 'col') {
    const n = Math.min(Math.round(v[2]) || 1, 24), c = Math.min(n, n > 12 ? 8 : n > 4 ? Math.ceil(n / 2) : n), rows = Math.ceil(n / c), cell = Math.min(340 / c, 190 / rows), r = cell * .32; let o = defs;
    for (let i = 0; i < n; i++) { const cx = 200 + (i % c - (c - 1) / 2) * cell, cy = 146 + ((i / c | 0) - (rows - 1) / 2) * cell; o += `<circle class="tube" cx="${cx}" cy="${cy}" r="${r + 4}"/><circle clip-path="url(#pc)" fill="url(#mix)" cx="${cx}" cy="${cy}" r="${r}"/>`; }
    return o + `<text class="dt" x="200" y="24" text-anchor="middle">${n2(v[2])} × ${n2(v[0])} ${T.in}, ${n2(v[1])} ${T.ft}</text>`;
  }
  const n = Math.min(Math.ceil(y), 60), c = Math.max(4, Math.ceil(Math.sqrt(n * 1.7))), rows = Math.ceil(n / c), cell = Math.min(58, 350 / c, 220 / rows); let o = defs + '<g clip-path="url(#pc)">';
  for (let i = 0; i < n; i++) { const f = Math.min(1, y - i), x = 200 + (i % c - c / 2) * cell, yy = 135 + ((i / c | 0) - rows / 2) * cell, z = cell - 5; o += `<rect class="cube" x="${x}" y="${yy}" width="${z}" height="${z}"/><rect fill="url(#mix)" x="${x}" y="${yy + z * (1 - f)}" width="${z}" height="${z * f}"/>`; }
  return o + '</g>';
};
const calc = () => {
  const k = kind(), v = F[k].map(get), ok = v.every(Boolean), ex = k !== 'yd' && $('#extra').checked, y = !ok ? 0 : k === 'yd' ? v[0] : up(VOL[k](...v) * (ex ? 1.1 : 1));
  $$('[data-for]').forEach(d => d.hidden = d.dataset.for !== k); $('#x-row').hidden = k === 'yd';
  const key = k + v; if (key !== shapeKey) { shapeKey = key; svg.innerHTML = ok ? drawing(k, v, y) : ''; if (!ok) $('#sq').textContent = ''; }
  const loads = Math.ceil(y / T.truck - 1e-9);
  $('#num').textContent = fq(y); $('#unit').textContent = y > 1 || !y ? T.yards : T.yard; $('#load').textContent = !ok ? T.fill : y > 200 ? T.big : loads < 2 ? T.one : T.loads.replace('#', loads);
  const d = $('#day').value, town = $('#town').value.trim(), who = $('#who').value.trim(), r = $('[name=reach]:checked').value;
  const size = { slab: () => ` It's ${n2(v[0])} x ${n2(v[1])} ft, ${n2(v[2])} in thick`, foot: () => ` It's ${n2(v[0])} ft long, ${n2(v[1])} in wide, ${n2(v[2])} in deep`, col: () => ` It's ${n2(v[2])} round columns, ${n2(v[0])} in across and ${n2(v[1])} ft tall`, yd: () => '' }[k]();
  order = !ok ? '' : `Hi, I need ${k === 'yd' ? '' : 'about '}${fq(y, 1)} yard${y > 1 ? 's' : ''} of concrete${job && k !== 'yd' ? ' for ' + EN[job] : ''}${town ? ' in ' + town : ''}${d ? ' on ' + new Date(d + 'T12:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) : ''}.${size}${size ? (ex ? ', with 10% extra included.' : '.') : ''} ${{ yes: 'The truck can back up to it.', no: "The truck can't reach the spot, so it needs to be moved.", unsure: "I'm not sure the truck can reach the spot." }[r]}${who ? ` Thanks, ${who}.` : ''}${T.es ? ' (I filled this out in Spanish.)' : ''}`;
  $('#msg').textContent = order || T.fill; $('#text').href = sms(order || 'Hi, '); $('#pnum').textContent = y ? `${fq(y)} ${T.yd}` : '';
};
const load = j => { const [name, k, ...v] = j; job = name; $(`[name=kind][value=${k}]`).checked = true; v.forEach((x, i) => $('#' + F[k][i]).value = x); calc(); mark(); };
const mark = () => $$('.card').forEach(c => c.classList.toggle('on', JOBS[c.dataset.i][0] === job));

/* the planner plays a few examples on its own until someone touches it */
let auto = still ? 0 : 1, inView = false, turn = 0;
const mine = () => { auto = 0; };
form.addEventListener('pointerdown', mine); form.addEventListener('focusin', mine);
seenIn(form, v => inView = v, { threshold: .15 });
setInterval(() => { if (auto && inView && !document.hidden) load(JOBS[[2, 5, 6, 0][turn++ % 4]]); }, 3600);
form.addEventListener('input', e => { mine(); if (/^[sfc]\d$/.test(e.target.id) || e.target.name === 'kind') { job = e.target.name === 'kind' && kind() === 'foot' ? 'footing' : ''; mark(); } calc(); });
form.addEventListener('submit', e => e.preventDefault());
$$('[data-q]').forEach(b => b.addEventListener('click', () => { $('#y0').value = fq(Math.max(.25, Math.min(999.75, (near(pq($('#y0').value)) || 0) + b.dataset.q / 4))); calc(); }));
$('#y0').addEventListener('change', () => { const v = near(pq($('#y0').value)); if (v > 0) $('#y0').value = fq(v); calc(); });
const now = new Date(); $('#day').min = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
$('#copy').addEventListener('click', async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(order); b.textContent = T.copied; } catch { b.textContent = T.nocopy; } setTimeout(() => b.textContent = T.copy, 2600); });

/* ---- Strip of common pours, all at one scale: 1 ft = 7 px ---- */
const track = $('#track'), strip = $('#strip'), PX = 7;
const card = (j, i, copy) => {
  const [name, k, a, b, c] = j, y = fq(up(VOL[k](a, b, c) * 1.1)), w = k === 'col' ? 0 : a * PX, h = k === 'foot' ? b / 12 * PX : b * PX;
  const shape = k === 'col' ? `<span class="tubes">${'<i></i>'.repeat(c)}</span>` : `<span class="slabt" style="width:${w}px;height:${h}px"></span>`;
  return `<button type="button" class="card" data-i="${i}"${copy ? ' tabindex="-1" aria-hidden="true"' : ''}><span class="pic">${shape}</span><b>${T[name]}</b><span>${k === 'col' ? `${c} × ${a} ${T.in}` : k === 'foot' ? `${a} ${T.ft}` : `${a} × ${b} ${T.ft}`}, ${y} ${T.yd}</span></button>`;
};
track.innerHTML = [0, 1, 2].map(r => JOBS.map((j, i) => card(j, i, r)).join('')).join('');
let x = 0, vel = 0, dragging = null, over = false, stripOn = false, third = 1, lt = 0;
const measure = () => third = track.children[JOBS.length].offsetLeft - track.children[0].offsetLeft;
new ResizeObserver(measure).observe(track);
const roll = t => { const dt = Math.min(.05, (t - lt) / 1000); lt = t; if (!stripOn) return; if (!dragging) { vel *= Math.exp(-dt * 4); x -= ((over || still ? 0 : 38) - vel) * dt; } x = ((x % third) - third) % third; track.style.transform = `translate3d(${x}px,0,0)`; requestAnimationFrame(roll); };
seenIn(strip, v => { if (v && !stripOn) { stripOn = true; lt = performance.now(); requestAnimationFrame(roll); } stripOn = v; });
strip.addEventListener('pointerdown', e => { if (!e.button) { dragging = { x: e.clientX, x0: x, last: e.clientX, t: e.timeStamp, id: e.pointerId, moved: false }; vel = 0; } });
addEventListener('pointermove', e => { const d = dragging; if (!d) return; if (!d.moved && Math.abs(e.clientX - d.x) > 6) { d.moved = true; strip.setPointerCapture(d.id); } if (d.moved) { x = d.x0 + e.clientX - d.x; vel = .6 * (e.clientX - d.last) / Math.max(1, e.timeStamp - d.t) * 1000 + .4 * vel; d.last = e.clientX; d.t = e.timeStamp; } });
const drop = () => { if (dragging) { const m = dragging.moved; dragging = null; if (m) strip.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); }, { capture: true, once: true }); setTimeout(() => strip.dispatchEvent(new Event('settled')), 0); } };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
strip.addEventListener('pointerenter', e => over = e.pointerType === 'mouse'); strip.addEventListener('pointerleave', () => over = false);
strip.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { over = true; const c = e.target, l = c.offsetLeft + x; if (l < 0 || l + c.offsetWidth > innerWidth) x = 24 - c.offsetLeft; } }); strip.addEventListener('focusout', () => over = false);
track.addEventListener('click', e => { const c = e.target.closest('.card'); if (!c) return; mine(); load(JOBS[c.dataset.i]); $('#plan').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); });

/* ---- Checklist ---- */
const boxes = $$('#list input'), left = $('#left');
const check = () => { const n = boxes.filter(b => !b.checked).length; left.textContent = n ? T.left.replace('#', n) : T.ready; left.classList.toggle('ok', !n); };
boxes.forEach(b => b.addEventListener('change', check)); check();

/* ---- Floating order pill, notes switch, language memory ---- */
const pill = $('#pill'), hide = new Map(), pills = new IntersectionObserver(es => { es.forEach(e => hide.set(e.target, e.isIntersecting)); pill.classList.toggle('on', scrollY > 200 && ![...hide.values()].some(Boolean)); });
['.hero', '#send', '#end', '#offer'].map($).filter(Boolean).forEach(e => pills.observe(e));
const nb = $('#notes'); if (nb) nb.addEventListener('click', () => { const off = document.body.classList.toggle('clean'); nb.setAttribute('aria-pressed', off); nb.textContent = off ? T.notes_on : T.notes_off; });
mark(); calc();
window.pour = { fq, pq, up, near, VOL };
})();
