/* Service Road · the walk-through engine (#hero, #grow). The job chapter is rendered now: scenes/job.js.
   Native scroll only. Each pinned chapter maps its scroll position to 0..1 and draws a frame from it,
   so scrolling back plays it backwards. Reduced motion: the same beats, as cuts instead of moves. */
(() => {
  const R = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const seg = (p, a, b) => cl((p - a) / (b - a));
  const E = (p, a, b) => { const t = seg(p, a, b); return R ? (t >= .5 ? 1 : 0) : ease(t); };
  const L = (a, b, t) => a + (b - a) * t;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- engine ---------- */
  const scenes = [];
  let raf = 0;
  function target(s) { const r = s.el.getBoundingClientRect(), tot = s.el.offsetHeight - innerHeight; return tot > 0 ? cl(-r.top / tot) : 0; }
  function loop() {
    raf = 0; let again = false;
    for (const s of scenes) {
      const r = s.el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50) { if (s.p >= 0) { s.p = target(s); s.update(s.p); } continue; }
      const t = target(s);
      if (s.p < 0) s.p = t;
      const d = t - s.p;
      s.p = Math.abs(d) < .0003 ? t : s.p + d * (R ? 1 : .15);
      if (s.p !== t) again = true;
      s.update(s.p);
    }
    if (again) raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => { scenes.forEach(s => { s.measure && s.measure(); }); kick(); });
  const add = (el, update, measure) => { const s = { el, update, measure, p: -1 }; scenes.push(s); measure && measure(); kick(); return s; };
  window.SR = window.SR || {};
  window.SR.walk = { add, E, L, seg, cl, R, kick };
  window.SR.scrollToP = (el, p) => { const y = el.getBoundingClientRect().top + scrollY + p * (el.offsetHeight - innerHeight); scrollTo({ top: y, behavior: R ? 'auto' : 'smooth' }); };

})();

/* ---------- chapter: grow (one fix -> tools talk -> one system) ---------- */
(() => {
  const sec = document.querySelector('#grow'); if (!sec || !window.SR.walk) return;
  const { add, E, L, seg, kick } = window.SR.walk;
  const $ = s => sec.querySelector(s), $$ = s => [...sec.querySelectorAll(s)];
  const stage = $('.w-stage'), caps = $$('.w-cap'), capWrap = $('.w-caps'), core = $('#gCore'), before = $('.g-before'), after = $('.g-after');
  const nodes = $$('.g-node'), lines = $('#gLines'), paths = $$('#gLines path'), grid = $('#gGrid'), tiles = $$('.g-tile'), hub = $('.t-hub'), endEl = $('.g-end'), steps = $$('.g-steps button');
  let W, H, ox, oy, mob, OFF = [], hubOff = { x: 0, y: 0, w: 200 };
  function measure() {
    const r = stage.getBoundingClientRect(); W = r.width; H = r.height; mob = W <= 1000;
    const cs = getComputedStyle(stage);
    ox = W * parseFloat(cs.getPropertyValue('--ox')) / 100; oy = H * parseFloat(cs.getPropertyValue('--oy')) / 100;
    const dx = mob ? Math.min(98, W * .26) : Math.min(270, W * .19), dy = mob ? Math.min(140, H * .16) : Math.min(165, H * .19);
    OFF = [[-dx, -dy], [dx, -dy], [-dx, dy], [dx, dy]];
    lines.setAttribute('viewBox', '0 0 ' + W + ' ' + H); lines.style.width = W + 'px'; lines.style.height = H + 'px';
    const gw = grid.offsetWidth, gh = grid.offsetHeight;
    hubOff = { x: hub.offsetLeft + hub.offsetWidth / 2 - gw / 2, y: hub.offsetTop + hub.offsetHeight / 2 - gh / 2, w: hub.offsetWidth };
    paths.forEach((pa, i) => { pa.setAttribute('d', 'M' + ox + ' ' + oy + ' L' + (ox + OFF[i][0]) + ' ' + (oy + OFF[i][1])); const l = pa.getTotalLength(); pa.style.strokeDasharray = l; pa._l = l; });
  }
  const set = (el, tf, op) => { el.style.transform = tf; if (op !== undefined) el.style.opacity = op; };
  function frame(p) {
    const bi = p < .34 ? 0 : p < .68 ? 1 : 2, g4 = E(p, .86, .96);
    caps.forEach((c, i) => c.classList.toggle('on', i === bi && g4 < .5));
    steps.forEach((b, i) => { b.classList.toggle('now', i === bi); b.classList.toggle('done', i < bi); });

    /* 01: one problem, fixed */
    const a = E(p, 0, .1), f = E(p, .13, .23), s2 = E(p, .36, .5), g3 = E(p, .7, .82);
    before.style.opacity = 1 - f; after.style.opacity = f;
    core.style.borderColor = 'rgba(217,162,115,' + (.14 + .45 * f) + ')';
    const cs = L(L(.86, 1, a), mob ? .9 : .94, s2);
    set(core, 'translate(' + L(0, hubOff.x, g3) + 'px,' + L(L(70, 0, a), hubOff.y, g3) + 'px) perspective(1200px) rotateX(' + L(26, 0, a) + 'deg) scale(' + L(cs, hubOff.w / core.offsetWidth, g3) + ')', a * (1 - seg(g3, .75, 1)));

    /* 02: the tools around it connect */
    nodes.forEach((n, i) => {
      const t = E(p, .38 + i * .025, .48 + i * .025), x = OFF[i][0], y = OFF[i][1];
      set(n, 'translate(' + L(L(x * 2, x, t), hubOff.x, g3) + 'px,' + L(L(y * 2, y, t), hubOff.y, g3) + 'px) scale(' + L(1, .3, g3) + ')', t * (1 - seg(g3, 0, .6)));
    });
    const ln = E(p, .46, .56);
    paths.forEach(pa => { pa.style.strokeDashoffset = pa._l * (1 - ln); });
    lines.style.opacity = 1 - seg(g3, 0, .5);

    /* 03: pull back: it was one tile of the whole system all along */
    grid.style.opacity = seg(g3, .1, .6);
    set(grid, 'translate(-50%,-50%) scale(' + (L(1.18, 1, g3) * L(1, 1.14, g4)) + ')');
    tiles.forEach((t, j) => {
      const tj = E(p, .71 + j * .014, .79 + j * .014);
      t.style.opacity = t === hub ? L(seg(g3, .7, 1), .1, g4) : L(0, L(1, .1, g4), tj);
      t.style.transform = 'translateY(' + L(24, 0, tj) + 'px)';
    });
    endEl.style.opacity = E(p, .89, .97);
    capWrap.style.opacity = 1 - g4;
  }
  const s = add(sec, frame, measure);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { measure(); s.p = -1; kick(); });
  steps.forEach(b => b.addEventListener('click', () => window.SR.scrollToP(sec, +b.dataset.p)));
})();

/* ---------- the rest of the page moves with the scroll (native scroll, no hijacking) ---------- */
(() => {
  if (!window.SR.walk) return;
  const { L, cl, R } = window.SR.walk;
  const ease = t => 1 - Math.pow(1 - t, 3);
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const items = [];
  // t = 0 while the element's top is at `start` x viewport height, 1 once it reaches `end` x viewport height
  function scrub(el, fn, start = 1, end = .55, raw = false) {
    if (!el) return;
    el.classList.remove('reveal'); el.classList.add('in'); el.dataset.scrub = '';
    items.push({ el, fn, start, end, raw });
  }
  if (!R) {
    const rise = (dy, sc) => (e, t) => { e.style.opacity = t; e.style.transform = 'translateY(' + L(dy, 0, t) + 'px)' + (sc ? ' scale(' + L(sc, 1, t) + ')' : ''); };
    const tilt = (dy, deg, sc) => (e, t) => { e.style.opacity = L(.3, 1, t); e.style.transform = 'perspective(1600px) translateY(' + L(dy, 0, t) + 'px) rotateX(' + L(deg, 0, t) + 'deg) scale(' + L(sc, 1, t) + ')'; };

    // headlines rise out of depth as each section arrives; their intro lines follow
    $$('#problems .h-xl, #calculator .h-xl, #ai .h-xl, #compare .h-xl, #how .h-xl, #about .h-xl, #hurdles .h-lg, #faq .h-lg').forEach(h => scrub(h, rise(70, .93), 1, .6));
    $$('#problems .lede, #calculator .lede, #compare .lede, #ai .ai-lede, #about .lede, #hurdles .muted').forEach(l => scrub(l, rise(44), 1, .58));
    // instruments tilt up off the table and settle flat
    scrub($('.calc'), tilt(130, 20, .9), 1.05, innerWidth <= 1000 ? .7 : .35);
    scrub($('#compare .evx'), tilt(110, 16, .92), 1.05, .4);
    scrub($('#compare .compare'), tilt(90, 12, .95), 1.05, .45);
    scrub($('.hurdles'), tilt(80, 12, .95), 1.05, .5);
    scrub($('#faq .faq'), tilt(60, 8, .97), 1.05, .55);
    if (innerWidth <= 1000) scrub($('.aidial'), tilt(90, 12, .95), 1.05, .4);
    // each problem row slides up into place on its own
    $$('#pains .pain').forEach(li => scrub(li, (e, t) => { e.style.opacity = L(.1, 1, t); e.style.transform = 'translateY(' + L(46, 0, t) + 'px)'; }, 1, .78));
    // comparison rows close in from both sides
    $$('#compare .cmp-row:not(.cmp-head)').forEach(row => scrub(row, (e, t) => {
      const c = e.children; e.style.opacity = L(.1, 1, t);
      if (c[1]) c[1].style.transform = 'translateX(' + L(-40, 0, t) + 'px)';
      if (c[2]) c[2].style.transform = 'translateX(' + L(40, 0, t) + 'px)';
    }, 1, .7));
    // the two of us, at two depths
    $$('#about .person').forEach((p, i) => scrub(p, (e, t) => { e.style.transform = 'translateY(' + L(i ? 150 : 70, i ? -30 : -10, t) + 'px)'; }, 1.1, -.1, true));
    // the closing photo settles as you reach the end
    scrub($('.closing-bg'), (e, t) => { e.style.transform = 'scale(' + L(1.28, 1.02, t) + ') translateY(' + L(-50, 0, t) + 'px)'; }, 1, 0, true);
  }

  // AI dial: on a laptop, scrolling walks it from "Rules" to "Runs on its own"
  const pin = $('#ai .ai-pin'), dial = pin && pin.querySelector('.aidial'), tabs = $$('#ai .ai-stops [role=tab]');
  let lastLvl = -1;
  function aiFrame() {
    if (!dial || !tabs.length || getComputedStyle(dial).position !== 'sticky') return;
    const T = parseFloat(getComputedStyle(dial).top) || 0, r = pin.getBoundingClientRect();
    const p = cl((T - r.top) / Math.max(1, pin.offsetHeight - dial.offsetHeight));
    const lvl = Math.min(3, Math.floor(p * 4));
    if (r.top > innerHeight || r.bottom < 0) return;
    if (lvl !== lastLvl) { lastLvl = lvl; tabs[lvl].click(); }
  }

  let raf = 0;
  function frame() {
    raf = 0;
    const vh = innerHeight;
    for (const it of items) {
      const top = it.el.getBoundingClientRect().top;
      const t = cl((it.start * vh - top) / ((it.start - it.end) * vh));
      if (t === it.t) continue;
      it.t = t; it.fn(it.el, it.raw ? t : ease(t));
    }
    aiFrame();
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
  kick();
})();

/* ---------- hero: the calls you get today, answered one by one as you scroll ---------- */
(() => {
  const sec = document.querySelector('#hero.hcall'); if (!sec || !window.SR.walk) return;
  const { add, E, L, seg } = window.SR.walk;
  const img = sec.querySelector('#hcImg'), cards = [...sec.querySelectorAll('.hc-n')], hint = sec.querySelector('.hc-hint'), copy = sec.querySelector('.hc-copy');
  let mob = innerWidth <= 1000;
  const measure = () => { mob = innerWidth <= 1000; };
  function frame(p) {
    img.style.transform = 'scale(' + (1.04 + .14 * p) + ') translateY(' + (-2 * p) + '%)';
    if (hint) hint.style.opacity = 1 - seg(p, .02, .08);
    const n = cards.length;
    cards.forEach((c, i) => {
      // desktop: all four visible, each flips from the question to the answer in turn
      // phone: one at a time, stacked; the next slides in after the answer lands
      const a = .06 + i * (.8 / n), f = E(p, a + .05, a + .13);
      const q = c.firstElementChild, an = c.lastElementChild;
      q.style.opacity = 1 - seg(f, 0, .5); q.style.transform = 'translateY(' + (-8 * f) + 'px) scale(' + L(1, .97, f) + ')';
      an.style.opacity = seg(f, .45, 1); an.style.transform = 'translateY(' + L(10, 0, f) + 'px)';
      if (mob) {
        const inn = i === 0 ? 1 : E(p, a - .03, a + .02), out = i === n - 1 ? 0 : E(p, a + .8 / n - .03, a + .8 / n + .02);
        c.style.opacity = inn * (1 - out);
        c.style.transform = 'translateY(' + (L(24, 0, inn) - 24 * out) + 'px)';
        c.style.zIndex = i;
      } else { c.style.opacity = ''; c.style.transform = ''; }
    });
    copy.style.opacity = 1 - seg(p, .9, 1);
  }
  add(sec, frame, measure);
})();
