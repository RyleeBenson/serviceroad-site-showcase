/* Service Road · the job chapter, rendered. Six steps, five shots (assets/job/frames/r1..r5, 120 frames each).
   Rest of step k = last frame of shot k-1 (step 0 = first frame of r1). Into step k plays shot k-1 forward;
   back to k-1 plays it in reverse. A jump of several steps plays only the last shot, and a shot always finishes.
   On each rest frame the real screen is mapped onto the rendered one (corners exported from Blender). */
(() => {
  const ch = document.getElementById('job'); if (!ch || !ch.querySelector('.j-scene')) return;
  const N = 120, DUR = 3000, BACK = 1400, BASE = 'assets/job/';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scene = ch.querySelector('.j-scene'), cv = scene.querySelector('canvas'), ctx = cv.getContext('2d');
  const caps = [...ch.querySelectorAll('.j-cap')], prog = [...ch.querySelectorAll('.j-prog span')], names = [...ch.querySelectorAll('.j-names span')];
  const SHOTS = ['r1', 'r2', 'r3', 'r4', 'r5'];
  const LIVE = [null,
    ['corners_r1.json', 'live/screens/?s=intake', 393, 852, 51],
    ['corners_r2.json', 'live/shots/?shot=board', 960, 540, 4],
    ['corners_r3.json', 'live/shots/?shot=run', 393, 852, 51],
    ['corners_r4.json', 'live/shots/?shot=ticket', 393, 852, 51],
    ['corners_r5.json', 'live/shots/?shot=invoice', 960, 600, 4]];
  let SIZE = 1000;

  /* frames, loaded a shot at a time (the one playing and the next). The two rest frames (first and last)
     go first at high priority so the panel never sits empty; the 118 in-between follow once they land. */
  const imgs = {}, loading = {};
  const url = (s, i) => `${BASE}frames/${s}/${SIZE}/${s}_${String(i).padStart(4, '0')}.webp`;
  function load(s) {
    if (!s || loading[s]) return; loading[s] = true; imgs[s] = [];
    for (let i = 1; i <= N; i++) {
      const im = new Image(); im.decoding = 'async';
      im.onload = () => { if (s === cur.s) draw(); }; imgs[s][i] = im;
    }
    let left = 2;
    const rest = () => { if (--left) return; for (let i = 2; i < N; i++) imgs[s][i].src = url(s, i); };
    [1, N].forEach(i => { const im = imgs[s][i]; im.fetchPriority = 'high'; im.addEventListener('load', rest, { once: true }); im.addEventListener('error', rest, { once: true }); im.src = url(s, i); });
  }
  const ok = im => im && im.complete && im.naturalWidth;

  let W = 0, H = 0, dpr = 1;
  const cur = { s: 'r1', f: 1 };
  /* framing: cover the scene, unless a rest frame's screen would be cut off (wide screens on a phone).
     Then shrink just enough to show the whole screen, centred on it. Between steps the framing eases with the shot. */
  const BOX = [[.091, .835, .261, .821], [.291, .709, .047, .953], [.060, .940, .252, .745], [.295, .705, .055, .945], [.295, .705, .055, .945], [.019, .981, .200, .800]];
  function restFit(k) {
    const cov = Math.max(W, H), [x0, x1, y0, y1] = BOX[k], M = .03;
    const s = Math.min(cov, W / (x1 - x0 + M), H / (y1 - y0 + M));
    const pos = (V, c) => s >= V ? Math.min(0, Math.max(V - s, V / 2 - c * s)) : (V - s) / 2;
    return { s, x: pos(W, (x0 + x1) / 2), y: pos(H, (y0 + y1) / 2) };
  }
  const mix = (a, b, t) => ({ s: a.s + (b.s - a.s) * t, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const frame = { a: 0, b: 0, t: 1 };   // steps whose framings are being mixed
  const fit = () => mix(restFit(frame.a), restFit(frame.b), frame.t);
  function resize() { dpr = Math.min(devicePixelRatio || 1, 2); W = scene.clientWidth; H = scene.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); draw(); place(); }
  function draw() {
    const set = imgs[cur.s]; if (!set || !W) return;
    const f = Math.min(N, Math.max(1, cur.f)), i = Math.floor(f), a = f - i, A = set[i], B = set[Math.min(N, i + 1)];
    if (!ok(A)) return;
    const F = fit(), x = F.x * dpr, y = F.y * dpr, s = F.s * dpr;
    ctx.fillStyle = '#050505'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.globalAlpha = 1; ctx.drawImage(A, x, y, s, s);
    if (a > .02 && ok(B) && B !== A) { ctx.globalAlpha = a; ctx.drawImage(B, x, y, s, s); ctx.globalAlpha = 1; }
    // when the frame is smaller than the scene, its edges fade into the background instead of ending in a hard line
    const e = 36 * dpr;
    [[x, y, s, 0, 1], [x, y + s, s, 0, -1], [x, y, 0, s, 1], [x + s, y, 0, s, -1]].forEach(([px, py, w, h, d]) => {
      const inside = h === 0 ? (d > 0 ? py > 1 : py < cv.height - 1) : (d > 0 ? px > 1 : px < cv.width - 1);
      if (!inside) return;
      const g = h === 0 ? ctx.createLinearGradient(0, py, 0, py + d * e) : ctx.createLinearGradient(px, 0, px + d * e, 0);
      g.addColorStop(0, '#050505'); g.addColorStop(1, 'rgba(5,5,5,0)'); ctx.fillStyle = g;
      if (h === 0) ctx.fillRect(px, d > 0 ? py : py - e, w, e); else ctx.fillRect(d > 0 ? px : px - e, py, e, h);
    });
  }

  /* live screens */
  function solve(A, b) {
    const n = b.length;
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let k2 = c; k2 < n; k2++) A[r][k2] -= k * A[c][k2]; b[r] -= k * b[c]; }
    }
    return b.map((v, i) => v / A[i][i]);
  }
  function matrix3d(src, dst) {
    const A = [], b = [];
    for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = dst[i]; A.push([x, y, 1, 0, 0, 0, -x * u, -y * u]); b.push(u); A.push([0, 0, 0, x, y, 1, -x * v, -y * v]); b.push(v); }
    const h = solve(A, b);
    return `matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,1)`;
  }
  let lives = [];
  function makeLives() {
    lives = LIVE.map(L => {
      if (!L) return null;
      const [cf, url, w, h, r] = L, el = document.createElement('div');
      el.className = 'j-live'; el.style.width = w + 'px'; el.style.height = h + 'px'; el.style.borderRadius = r + 'px';
      el.innerHTML = `<iframe src="${BASE}${url}" width="${w}" height="${h}" tabindex="-1" aria-hidden="true" title="Screen"></iframe>`;
      scene.appendChild(el);
      const o = { el, w, h, corners: null };
      fetch(BASE + cf).then(x => x.json()).then(j => { o.corners = j.corners; place(); if (lives.indexOf(o) === step) o.el.classList.add('on'); }).catch(() => {});
      return o;
    });
  }
  function place() {
    if (!W) return; const F = restFit(Math.max(0, step));
    lives.forEach(o => {
      if (!o || !o.corners) return; const c = o.corners[N] || o.corners[String(N)];
      const q = [0, 1, 2, 3].map(k => [F.x + c[k * 2] * F.s, F.y + c[k * 2 + 1] * F.s]);
      o.el.style.transform = matrix3d([[0, 0], [o.w, 0], [o.w, o.h], [0, o.h]], q);
    });
  }
  const showLive = k => lives.forEach((o, i) => o && o.el.classList.toggle('on', i === k && !!o.corners));
  const hideLive = () => lives.forEach(o => o && o.el.classList.remove('on'));

  /* steps */
  const rest = k => k === 0 ? { s: 'r1', f: 1 } : { s: SHOTS[k - 1], f: N };
  let step = -1, anim = 0;
  const K = 1 / .94, ease = t => t < .06 ? K * t * t / .12 : t > .94 ? 1 - K * (1 - t) * (1 - t) / .12 : K * (t - .03);
  function play(s, from, to, dur, done) {
    cancelAnimationFrame(anim); cur.s = s; cur.f = from; frame.t = 0; draw();
    if (reduce) { cur.f = to; frame.t = 1; draw(); done(); return; }
    const t0 = performance.now(), sm = t => t * t * (3 - 2 * t);
    const tick = now => { const t = Math.min(1, (now - t0) / dur); cur.f = from + (to - from) * ease(t); frame.t = sm(t); draw(); if (t < 1) anim = requestAnimationFrame(tick); else { anim = 0; done(); } };
    anim = requestAnimationFrame(tick);
  }
  function go(k) {
    if (k === step) return;
    const prev = step; step = k;
    caps.forEach((c, i) => c.classList.toggle('on', i === k));
    prog.forEach((p, i) => p.classList.toggle('on', i <= k)); names.forEach((p, i) => p.classList.toggle('on', i === k));
    hideLive();
    load(SHOTS[Math.max(0, k - 1)]); load(SHOTS[k]);
    const settle = () => { const r = rest(k); cur.s = r.s; cur.f = r.f; frame.a = frame.b = k; frame.t = 1; draw(); place(); showLive(k); };
    if (prev < 0) { settle(); return; }
    // a forward shot moves from step k-1's framing to k's; a reversed one from k+1's to k's
    frame.a = k > prev ? k - 1 : k + 1; frame.b = k;
    if (k > prev) play(SHOTS[k - 1], 1, N, DUR, settle);
    else play(SHOTS[k], N, 1, BACK, settle);
  }
  const at = () => { const r = ch.getBoundingClientRect(), vh = innerHeight; return Math.min(5, Math.max(0, Math.floor((-r.top + vh * .35) / vh))); };
  const onScroll = () => { if (started) go(at()); };

  /* start only when the chapter is close: no frames or iframes before that */
  let started = false, timer = 0;
  function start() {
    if (started) return; started = true;
    const need = Math.max(scene.clientWidth, scene.clientHeight) * Math.min(devicePixelRatio || 1, 2);
    SIZE = need <= 1100 ? 1000 : need <= 2000 ? 1400 : 1800;   // a retina laptop gets 1400: same look (motion blur, live screens at rest), a quarter lighter
    makeLives(); resize(); load('r1'); go(at());
  }
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { start(); if (!timer) timer = setInterval(onScroll, 250); }
    else if (timer) { clearInterval(timer); timer = 0; }
  }), { rootMargin: '150% 0px' }).observe(ch);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { if (started) resize(); });

  // "Watch it happen" links in the pains list (old 7 beats: text..paid) jump to the matching step
  window.SR = window.SR || {};
  window.SR.walkTo = i => {
    const k = Math.min(5, Math.max(0, i | 0));
    scrollTo({ top: ch.getBoundingClientRect().top + scrollY + k * innerHeight + innerHeight * .1, behavior: reduce ? 'auto' : 'smooth' });
  };
})();
