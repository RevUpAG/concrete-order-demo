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
const TOWNS = [['Paterson', 40.917, -74.172], ['Newark', 40.736, -74.172], ['Hackensack', 40.886, -74.044], ['Jersey City', 40.718, -74.043], ['Morristown', 40.797, -74.482], ['Elizabeth', 40.664, -74.211], ['New Brunswick', 40.486, -74.452], ['Yonkers', 40.931, -73.899], ['Mahwah', 41.089, -74.144], ['South Amboy', 40.478, -74.291], ['West Milford', 41.131, -74.367], ['Plainfield', 40.634, -74.407], ['Parsippany', 40.858, -74.426], ['Mount Vernon', 40.913, -73.837], ['Bridgewater', 40.594, -74.605], ['Sparta', 41.033, -74.639], ['Wayne', 40.947, -74.246], ['Clifton', 40.858, -74.164], ['Montclair', 40.826, -74.209], ['Dover', 40.884, -74.562], ['White Plains', 41.034, -73.763], ['Livingston', 40.796, -74.315], ['Fort Lee', 40.851, -73.97], ['Edison', 40.519, -74.412], ['Ridgewood', 40.979, -74.117], ['Nyack', 41.091, -73.918], ['Summit', 40.716, -74.365], ['Paramus', 40.945, -74.075], ['Woodbridge', 40.558, -74.285], ['Bernardsville', 40.719, -74.569], ['Bayonne', 40.669, -74.114], ['Passaic', 40.857, -74.129], ['Englewood', 40.893, -73.973], ['Teaneck', 40.898, -74.016], ['Fair Lawn', 40.94, -74.132], ['Hoboken', 40.744, -74.032], ['Bloomfield', 40.807, -74.185], ['West Orange', 40.799, -74.239], ['Pompton Lakes', 41.005, -74.291], ['Rockaway', 40.901, -74.514], ['Ringwood', 41.113, -74.245], ['Union', 40.698, -74.263], ['Linden', 40.622, -74.245], ['Westfield', 40.659, -74.347], ['Spring Valley', 41.113, -74.044]];
const at = (la, lo) => [(lo + 74.76) * 523.5, (41.165 - la) * 690], map = $('#map'), sel = $('#yard'), range = $('#miles');
const P = TOWNS.map(([n, la, lo]) => { const [x, y] = at(la, lo); return { n, x, y }; });
sel.innerHTML = P.map((p, i) => [p.n, i]).sort((a, b) => a[0].localeCompare(b[0])).map(([n, i]) => `<option value="${i}">${n}</option>`).join('');
const river = [[41.2, -73.95], [41.13, -73.905], [41.07, -73.88], [40.96, -73.905], [40.852, -73.953], [40.763, -74.01], [40.7, -74.025], [40.606, -74.045], [40.52, -74.03], [40.4, -73.99]].map(p => at(...p).map(v => v.toFixed(1)).join(' '));
map.innerHTML = `<defs><pattern id="mix" width="300" height="300" patternUnits="userSpaceOnUse"><image href="${T.img}concrete.webp" width="300" height="300"/></pattern></defs><path id="pour" fill="url(#mix)"/><path class="river" d="M${river.join('L')}"/><g id="dots">${P.map(p => `<circle cx="${p.x}" cy="${p.y}" r="5"/>`).join('')}</g><g id="names"></g><path id="pin" d="M0 0C-15-17-19-25-19-34a19 19 0 0 1 38 0C19-25 15-17 0 0Z"/>`;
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
const demo = n => { if (!play || !mapIn) return; yard = [0, 9, 4, 13][n % 4]; names(); pour(24, () => demo(n + 1)); };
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
