/* Home v7 cinema: the film (one job, cut from the rendered shots and scrubbed by the scroll), parallax plates, the closing film.

   EDIT LIST (editor's pass, 2026-11-29). Units are scroll beats; one beat ≈ one source frame.
     01  hero 081–236  road → crane up over the lit yard   (017–080 is an empty road: cut; 241–275 has a pole across the lens: cut)
     ––  dip to black
     02  hero 281–400  the thread resolves onto the gate, hold
     ––  dip to black
     03  r1  001–120   the text lands, AI drafts the job   caption 1 → 2, hold on the real screen
     04  r2  031–120   whip to the dispatch board          (001–030 repeats r1's end: cut)      caption 3
     05  r3  001–120   the cab, the run on the phone        caption 4
     06  r4  001–120   bin drop, the signed ticket          caption 5
     07  r5  021–120   the invoice                          (001–020 is half black: cut)          caption 6, long hold
   Grade: hero exteriors warmed toward the job shots; the job shots pulled down a touch so the cut doesn't jump.
   Frames load nearest-first, coarse-to-fine, so a fast scroll always has a close frame to draw. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  const sec = document.getElementById('film');
  if (sec) {
    const cv = sec.querySelector('.fm-cv'), ctx = cv.getContext('2d');
    const caps = [...sec.querySelectorAll('.fm-cap')], bar = sec.querySelector('.fm-bar i');
    const tc = sec.querySelector('.fm-tc'), sc = sec.querySelector('.fm-sc');
    const portrait = () => innerWidth / innerHeight < .9;
    let P = portrait();
    const HERO = () => `assets/hero/${P ? 'm' : 'd'}/`;
    const JOB = () => (innerWidth < 700 ? 1000 : 1400);
    const GRADE = { hero: 'brightness(1.14) contrast(1.08) saturate(1.12) sepia(.1)', wire: 'contrast(1.1)', job: 'contrast(1.03) saturate(.94) brightness(.97)' };

    /* clip = [source, from, to, grade, scene, panel?] ; segments: play | hold | dip */
    const S = [
      { t: 'play', src: 'hero', a: 81, b: 236, g: 'hero', sc: 1 },
      { t: 'dip', len: 22 },
      { t: 'play', src: 'hero', a: 281, b: 400, g: 'wire', sc: 2 },
      { t: 'hold', len: 24 },
      { t: 'dip', len: 22 },
      { t: 'play', src: 'r1', a: 1, b: 120, g: 'job', sc: 3, panel: 1, cap: [[1, 1], [66, 2]] },
      { t: 'hold', len: 46 },
      { t: 'play', src: 'r2', a: 31, b: 120, g: 'job', sc: 4, panel: 1, cap: [[31, 3]] },
      { t: 'hold', len: 40 },
      { t: 'play', src: 'r3', a: 1, b: 120, g: 'job', sc: 5, panel: 1, cap: [[1, 4]] },
      { t: 'hold', len: 40 },
      { t: 'play', src: 'r4', a: 1, b: 120, g: 'job', sc: 6, panel: 1, cap: [[1, 5]] },
      { t: 'hold', len: 40 },
      { t: 'play', src: 'r5', a: 21, b: 120, g: 'job', sc: 7, panel: 1, cap: [[21, 6]] },
      { t: 'hold', len: 70 }
    ];
    let total = 0;
    S.forEach((s, i) => {
      s.len = s.len || (s.b - s.a + 1);
      s.at = total; total += s.len;
      if (s.t !== 'play') { const prev = S[i - 1]; s.src = prev.src; s.f = prev.b; s.g = prev.g; s.sc = prev.sc; s.panel = prev.panel; s.cap = prev.cap; }
    });
    sec.style.setProperty('--beats', total);

    /* frame cache */
    const cache = {};
    const url = (src, f) => src === 'hero' ? `${HERO()}${String(f).padStart(4, '0')}.webp` : `assets/job/frames/${src}/${JOB()}/${src}_${String(f).padStart(4, '0')}.webp`;
    const key = (src, f) => src + ':' + f;
    const queue = []; let inflight = 0;
    function want(src, f, front) { const k = key(src, f); if (cache[k]) return; cache[k] = { im: null }; (front ? queue.unshift : queue.push).call(queue, [src, f]); pump(); }
    function pump() {
      while (inflight < 10 && queue.length) {
        const [src, f] = queue.shift(), k = key(src, f), im = new Image(); im.decoding = 'async'; inflight++;
        im.onload = () => { cache[k].im = im; inflight--; if (Math.abs(f - cur.f) < 24 && src === cur.src) draw(); pump(); };
        im.onerror = () => { inflight--; console.error('film frame failed', im.src); pump(); };
        im.src = url(src, f);
      }
    }
    let primed = false;
    function prime() {
      if (primed) return; primed = true;
      const plays = S.filter(s => s.t === 'play');
      plays.forEach(s => { want(s.src, s.a); want(s.src, s.b); });
      [12, 6, 3, 1].forEach(step => plays.forEach(s => { for (let f = s.a; f <= s.b; f += step) want(s.src, f); }));
    }
    function nearest(src, f, a, b) {
      for (let d = 0; d <= b - a; d++) {
        const x = cache[key(src, f - d)]; if (x && x.im) return x.im;
        const y = cache[key(src, f + d)]; if (y && y.im) return y.im;
      }
      return null;
    }

    let W = 0, H = 0;
    const cur = { src: 'hero', f: 81, a: 81, b: 236, g: 'hero', dip: 0, panel: 0 };
    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }
    function rect() {
      if (!cur.panel) return [0, 0, W, H];
      if (P) { const h = Math.min(H * .6, W * 1.05); return [0, 64, W, h]; }
      const m = 76, x = W * .44; return [x, m, W - x - Math.max(20, (W - 1200) / 2), H - m * 2];
    }
    let lastIm = null;
    function draw() {
      const im = nearest(cur.src, cur.f, cur.a, cur.b) || lastIm; /* never blank: hold the last good frame until this one lands */
      if (!im) return;
      lastIm = im;
      ctx.clearRect(0, 0, W, H);
      {
        const [x, y, w, h] = rect();
        const s = Math.max(w / im.naturalWidth, h / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s;
        ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
        ctx.filter = GRADE[cur.g] || 'none';
        ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
        ctx.restore();
      }
      if (cur.dip) { ctx.fillStyle = `rgba(0,0,0,${cur.dip})`; ctx.fillRect(0, 0, W, H); }
    }
    let lastCap = 0, ticking = false;
    function update() {
      ticking = false;
      const r = sec.getBoundingClientRect(), span = r.height - innerHeight;
      if (r.top < innerHeight * 3) prime();
      const p = reduce ? 1 : clamp(-r.top / span), beat = p * (total - 1);
      let s = S[0]; for (const x of S) if (beat >= x.at) s = x;
      const local = beat - s.at;
      let f, dip = 0;
      if (s.t === 'play') f = Math.round(s.a + local);
      else if (s.t === 'hold') f = s.f;
      else { const half = s.len / 2, prev = S[S.indexOf(s) - 1], next = S[S.indexOf(s) + 1];
        dip = 1 - Math.abs(local - half) / half;
        if (local < half) { f = prev.b; } else { s = next; f = next.a; } }
      const src = s.src, a = s.t === 'play' ? s.a : (S.find(x => x.t === 'play' && x.src === src) || s).a;
      const clip = S.find(x => x.t === 'play' && x.src === src && f >= x.a && f <= x.b) || S.find(x => x.t === 'play' && x.src === src);
      Object.assign(cur, { src, f: clamp(f, clip.a, clip.b), a: clip.a, b: clip.b, g: clip.g, dip: clamp(dip * 1.15), panel: clip.panel ? 1 : 0 });
      /* look ahead so the next shot is warm before the cut */
      want(src, cur.f, true);
      draw();
      /* caption: the latest cue at or before this frame, within the current clip */
      let c = 0; (clip.cap || []).forEach(([at, n]) => { if (cur.f >= at) c = n; });
      if (dip > .6) c = 0;
      if (c !== lastCap) { lastCap = c; caps.forEach(el => el.classList.toggle('on', +el.dataset.c === c)); }
      sec.classList.toggle('panel', !!cur.panel);
      bar.style.transform = `scaleX(${p})`;
      const secs = beat / 24; tc.textContent = `00:${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(Math.floor(secs % 60)).padStart(2, '0')}:${String(Math.floor(beat % 24)).padStart(2, '0')}`;
      sc.textContent = `Sc. ${String(clip.sc).padStart(2, '0')}`;
    }
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', () => { const np = portrait(); if (np !== P) { P = np; Object.keys(cache).forEach(k => k.startsWith('hero') && delete cache[k]); primed = false; } size(); update(); });
    size(); update();
    /* the shot endpoints are tiny and every cut lands on one: fetch them as soon as the page is idle */
    (window.requestIdleCallback || setTimeout)(() => S.filter(x => x.t === 'play').forEach(x => { want(x.src, x.a); want(x.src, x.b); }));
  }

  /* ---------- plates: slow parallax inside a fixed frame ---------- */
  const plates = [...document.querySelectorAll('.plate')];
  if (plates.length && !reduce) {
    let t = false;
    const run = () => {
      t = false;
      plates.forEach(pl => {
        const r = pl.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
        const p = (r.top + r.height / 2) / innerHeight - .5;
        pl.style.setProperty('--py', (p * -14).toFixed(2) + '%');
        pl.style.setProperty('--ps', (1.12 - Math.abs(p) * .06).toFixed(3));
      });
    };
    addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }

  /* ---------- closing film: only plays while on screen ---------- */
  const film = document.querySelector('.cl-film');
  if (film && !reduce) {
    if (innerWidth / innerHeight < .8) film.querySelector('source').src = 'assets/film/one-thread-4x5.mp4', film.poster = 'assets/film/poster-4x5.webp', film.load();
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { film.preload = 'auto'; film.play().catch(err => console.error('closing film', err)); }
      else film.pause();
    }, { threshold: .15 }).observe(film);
  }
})();
