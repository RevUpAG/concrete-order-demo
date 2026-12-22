(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], T = window.T;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const seenIn = (el, f, o) => new IntersectionObserver(e => f(e[e.length - 1].isIntersecting), o).observe(el);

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
