(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], T = window.T;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms));
const seenIn = (el, f, o) => new IntersectionObserver(e => f(e[e.length - 1].isIntersecting), o).observe(el);

/* ---- The search: types itself, shows today, then your name climbs. Goes round the three places until someone taps ---- */
const screen = $('#screen'), W = ['maps', 'google', 'gpt']; let run = 0, tour = !still, seen = false;
const state = s => { screen.classList.toggle('goal', !!s); $$('[data-s]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === s)); $('#answer').textContent = T['a' + s]; };
const show = async w => {
  const me = ++run, q = T['q_' + w]; $$('[data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === w)); $('#how').textContent = T['h_' + w]; $('#rows').hidden = w === 'gpt'; $('#answer').hidden = w !== 'gpt'; screen.dataset.w = w;
  if (still) { $('#ask').textContent = q; return state(1); }
  state(0); for (let i = 1; i <= q.length; i++) { $('#ask').textContent = q.slice(0, i); await wait(22); if (me !== run) return; }
  await wait(1500); if (me !== run) return; state(1);
  await wait(4200); if (me === run && tour && seen) show(W[(W.indexOf(w) + 1) % 3]);
};
$$('[data-w]').forEach(b => b.addEventListener('click', () => { tour = false; show(b.dataset.w); }));
$$('[data-s]').forEach(b => b.addEventListener('click', () => { tour = false; run++; $('#ask').textContent = T['q_' + screen.dataset.w]; state(+b.dataset.s); }));
$('#ask').textContent = T.q_maps; screen.dataset.w = 'maps'; $('#how').textContent = T.h_maps; state(still ? 1 : 0); $('[data-w=maps]').setAttribute('aria-pressed', true);
seenIn(screen, v => { if (v && !seen && tour) show(screen.dataset.w); seen = v; }, { threshold: .4 });

/* ---- The territory: real town positions, 10 units to a mile, concrete poured out from the yard ---- */
const M = T.map;
const at = (la, lo) => [(lo - M.left) * 523.5, (M.top - la) * 690], map = $('#map'), sel = $('#yard'), range = $('#miles');
const P = M.towns.map(([n, la, lo]) => { const [x, y] = at(la, lo); return { n, x, y }; });
sel.innerHTML = P.map((p, i) => [p.n, i]).sort((a, b) => a[0].localeCompare(b[0])).map(([n, i]) => `<option value="${i}">${n}</option>`).join('');
const line = a => a.map(p => at(...p).map(v => v.toFixed(1)).join(' ')).join('L');
map.innerHTML = `<defs><pattern id="mix" width="300" height="300" patternUnits="userSpaceOnUse"><image href="${T.img}concrete.webp" width="300" height="300"/></pattern></defs><path id="pour" fill="url(#mix)"/>${M.water.length ? `<path class="sound" d="M${line(M.water)}Z"/><path class="river thin" d="M${line(M.east)}"/>` : ''}<path class="river" d="M${line(M.river)}"/><g id="dots">${P.map(p => `<circle cx="${p.x}" cy="${p.y}" r="5"/>`).join('')}</g><g id="names"></g><path id="pin" d="M0 0C-15-17-19-25-19-34a19 19 0 0 1 38 0C19-25 15-17 0 0Z"/>`;
let yard = 0, r = 20;
const names = () => {   // label what fits: the yard first, then the bigger towns
  const px = map.clientWidth / 540 || 1, fs = Math.max(13 / px, 15), put = [[P[yard].x - 21, P[yard].y - 56, 42, 58]]; $('#names').style.fontSize = fs + 'px';
  $('#names').innerHTML = [yard, ...P.keys()].filter((v, i, a) => a.indexOf(v) === i).slice(0, px < .8 ? 17 : 99).map(i => {
    const p = P[i], w = p.n.length * fs * .56, spots = [[p.x + 10, p.y - fs * .5], [p.x - 10 - w, p.y - fs * .5], [p.x - w / 2, p.y + 8], [p.x - w / 2, p.y - 8 - fs]];
    const s = spots.find(([x, y]) => x > 4 && x + w < 536 && y > 4 && y + fs < 496 && !put.some(b => x < b[0] + b[2] + 4 && x + w + 4 > b[0] && y < b[1] + b[3] + 2 && y + fs + 2 > b[1]) && !P.some(o => o !== p && o.x > x - 5 && o.x < x + w + 5 && o.y > y - 3 && o.y < y + fs + 3)); if (!s) return '';
    put.push([...s, w, fs]); return `<text data-i="${i}" x="${s[0].toFixed(1)}" y="${(s[1] + fs * .82).toFixed(1)}">${p.n}</text>`; }).join(''); paint();
};
const inside = p => Math.hypot(p.x - P[yard].x, p.y - P[yard].y) <= r * 10;
const paint = () => {
  const c = P[yard], pts = []; for (let i = 0; i < 90; i++) { const a = i / 45 * Math.PI, k = 1 + .018 * Math.sin(a * 5 + yard) + .012 * Math.sin(a * 11 + 2); pts.push((c.x + Math.cos(a) * r * 10 * k).toFixed(1) + ' ' + (c.y + Math.sin(a) * r * 10 * k).toFixed(1)); }
  $('#pour').setAttribute('d', `M${pts.join('L')}Z`); $('#pin').setAttribute('transform', `translate(${c.x} ${c.y})`);
  [...$('#dots').children].forEach((d, i) => d.classList.toggle('in', inside(P[i]))); $$('#names text').forEach(t => t.classList.toggle('in', inside(P[t.dataset.i])));
  $('#count').textContent = P.filter(inside).length; $('#of').textContent = T.of.replace('#', P.length); $('#mi').textContent = T.mi.replace('#', Math.round(r)); range.value = r; sel.value = yard;
};
let play = !still, go = 0, mapIn = false;
const pour = (to, then) => { const id = ++go, t0 = performance.now(), f = t => { if (id !== go) return; const k = Math.max(0, Math.min(1, (t - t0) / 2400)); r = 3 + (to - 3) * (1 - Math.pow(1 - k, 3)); paint(); k < 1 ? requestAnimationFrame(f) : then && setTimeout(() => id === go && then(), 2600); }; requestAnimationFrame(f); };
const demo = n => { if (!play || !mapIn) return; yard = P.findIndex(p => p.n === M.yards[n % 4]); names(); pour(24, () => demo(n + 1)); };
const mine = i => { play = false; yard = i; const to = Math.max(12, r); names(); still ? (r = to, paint()) : pour(to); };
sel.addEventListener('change', () => mine(+sel.value));
range.addEventListener('input', () => { play = false; go++; r = +range.value; paint(); });
map.addEventListener('click', e => { const b = map.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 540, y = (e.clientY - b.top) / b.height * 500; mine(P.map((p, i) => [Math.hypot(p.x - x, p.y - y), i]).sort((a, b) => a[0] - b[0])[0][1]); });
new ResizeObserver(names).observe(map); names(); document.fonts.ready.then(names);
seenIn(map, v => { const first = v && !mapIn; mapIn = v; if (first && play) demo(0); }, { threshold: .3 });

/* ---- Chalk lines strike what you lose today; orders arrive on the phone ---- */
$$('#leaks li').forEach(li => { const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { li.classList.add('hit'); o.disconnect(); } }, { rootMargin: '0px 0px -22% 0px' }); o.observe(li); });
const po = new IntersectionObserver(e => { if (e[0].isIntersecting) { $('#phone').classList.add('hit'); po.disconnect(); } }, { threshold: .35 }); po.observe($('#phone'));
const hide = new Map(), pills = new IntersectionObserver(es => { es.forEach(e => hide.set(e.target, e.isIntersecting)); $('#pill').classList.toggle('on', scrollY > 200 && ![...hide.values()].some(Boolean)); });
['.hero', '.ac', '#offer', 'footer'].map($).forEach(e => pills.observe(e));
window.pitch = { P, get r() { return r; }, get yard() { return P[yard].n; } };
})();
