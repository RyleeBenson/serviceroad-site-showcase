/* v5 Night hero: scattered job fragments resolve into one copper thread; the ask box; the film. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* ---------- the field ---------- */
  const cv = $('#field'), hero = $('#hero');
  if (cv && hero) {
    const ctx = cv.getContext('2d');
    const BITS = ['who has 214?', 'call Dale', 'gate 4471', 'ticket??', 'Eastgate · Tue', 'invoice?', 'V-12 double-booked', 'voicemail 0:42', 'Mike: bin??', 'where’s T-21', 'AFE 24-0193', 'did anyone quote?', 'signed?', '06-14-049-07W5', 'Marc off Wed', 'retype in QB', 'H2S expired', 'no reply', 'fuel $412.60 ×2', 'lot 14', 'PO?', 'unit down', 'ETA?', 'who’s on 11-02?'];
    let W = 0, H = 0, dpr = 1, items = [], t0 = performance.now(), visible = true;
    const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    let baseY = 0;
    const threadY = x => baseY + Math.sin(x / W * Math.PI * 2.2 + .6) * Math.min(H * .03, 26);
    function size() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      const r = hero.getBoundingClientRect(); W = r.width; H = r.height;
      const c = document.querySelector('.ncta'), a = document.querySelector('.ask');
      baseY = c && a ? ((c.getBoundingClientRect().bottom + a.getBoundingClientRect().top) / 2 - r.top) : H * .62;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = W < 700 ? 16 : 26;
      items = Array.from({ length: n }, (_, i) => {
        const tx = W * (.04 + .92 * ((i + .5) / n)) + (rnd(i + 9) - .5) * 18;
        return { s: BITS[i % BITS.length], x: rnd(i) * W, y: H * (.08 + rnd(i + 3) * .62), tx, ty: threadY(tx), d: rnd(i + 5) * .6, z: .35 + rnd(i + 7) * .65, sp: .4 + rnd(i + 11) };
      });
    }
    function frame(now) {
      if (!visible) return requestAnimationFrame(frame);
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      const fs = W < 700 ? 12 : 14;
      ctx.font = `500 ${fs}px "Geist Mono", ui-monospace, monospace`; ctx.textBaseline = 'middle';
      // fragments drift, then fly to the thread and become copper beads
      const P = reduce ? 1 : 0;
      let lineDone = 0;
      items.forEach((it, i) => {
        const e = reduce ? 1 : io(clamp((t - 1.1 - it.d) / 1.6));
        lineDone += e / items.length;
        const dx = Math.sin(t * .35 * it.sp + i) * 14, dy = Math.cos(t * .3 * it.sp + i * 1.7) * 10;
        const x = it.x + dx + (it.tx - it.x - dx) * e, y = it.y + dy + (it.ty - it.y - dy) * e;
        if (e < .98) {
          ctx.globalAlpha = (1 - e) * .5 * it.z * clamp(t / .6);
          ctx.fillStyle = '#B9B3A9'; ctx.fillText(it.s, x - ctx.measureText(it.s).width * (1 - e) / 2, y);
        }
        if (e > .02) {
          ctx.globalAlpha = e; ctx.fillStyle = '#D9A273';
          ctx.beginPath(); ctx.arc(x, y, 2.2 + e * 1.3, 0, Math.PI * 2); ctx.fill();
        }
      });
      // the thread draws itself as the fragments arrive
      const drawn = reduce ? 1 : io(clamp((t - 1.6) / 1.9));
      if (drawn > 0) {
        ctx.globalAlpha = .85; ctx.strokeStyle = '#D9A273'; ctx.lineWidth = 1.6; ctx.shadowColor = 'rgba(217,162,115,.7)'; ctx.shadowBlur = 12;
        ctx.beginPath();
        for (let x = 0; x <= W * drawn; x += 6) { const y = threadY(x); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke(); ctx.shadowBlur = 0;
        // a pulse of work travelling the thread (only while the hero is on screen)
        if (!reduce && drawn >= 1) {
          const px = ((t - 3.5) * W / 4.5) % (W + 200) - 100;
          const g = ctx.createRadialGradient(px, threadY(px), 0, px, threadY(px), 60);
          g.addColorStop(0, 'rgba(255,214,170,.9)'); g.addColorStop(1, 'rgba(217,162,115,0)');
          ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(px - 60, threadY(px) - 60, 120, 120);
        }
      }
      ctx.globalAlpha = 1;
      if (!reduce) requestAnimationFrame(frame);
    }
    addEventListener('resize', size); size();
    if (window.ResizeObserver) { let lastW = W; new ResizeObserver(() => { const w = hero.getBoundingClientRect().width; if (Math.abs(w - lastW) > 1) { lastW = w; size(); } }).observe(hero); }
    new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; })).observe(hero);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(frame));
  }

  /* ---------- ask box ---------- */
  const out = $('#askOut'), form = $('#askForm'), input = $('#askIn');
  const PAINS = (window.SR && window.SR.PAINS) || [], SLUGS = (window.SR && window.SR.SLUGS) || [];
  function card(i) {
    const p = PAINS[i]; if (!p) return;
    const href = SLUGS[i] ? `solutions/${SLUGS[i]}/` : 'quote/';
    out.innerHTML = `<div class="ask-card"><p class="q">“${p[0]}”</p><span class="sol">${p[1]}</span><p>${p[2]}</p><p class="out"><b>What changes:</b> ${p[3]}</p><div class="go"><a class="pill light" href="${href}">See how it works</a><a class="pill dark" href="quote/">Price it in a minute</a></div></div>`;
  }
  function none(q) {
    out.innerHTML = `<div class="ask-card"><p class="q">“${q.replace(/[<>&]/g, '')}”</p><span class="sol">Let's talk it through</span><p>That one's worth a conversation. Most of what we build starts exactly like this: one problem, described in plain words.</p><div class="go"><a class="pill light" href="tel:+17804020959">Call Nicholas · 780-402-0959</a><a class="pill dark" href="quote/">Describe it in the estimator</a></div></div>`;
  }
  const STOP = new Set('the a an and or to of in on for my our we i is are it its at with by from be do dont don’t can cant no not too so that this they them our runs run off up out'.split(' '));
  function match(q) {
    const words = q.toLowerCase().match(/[a-z0-9]+/g) || []; let best = -1, score = 0;
    const SYN = { call: 'calls phone missed voicemail text texts answer', whiteboard: 'dispatch board radio memory', ticket: 'tickets proof signature paper', quickbooks: 'invoice invoices accounting retype typing', truck: 'trucks equipment unit units where gps map', quote: 'quotes quoting booking book', ads: 'ads google leads', website: 'site found search online google', report: 'morning report problems late', follow: 'review reviews follow repeat' };
    const exp = words.filter(w => !STOP.has(w)).flatMap(w => [w, ...Object.entries(SYN).filter(([k, v]) => w.startsWith(k) || v.split(' ').includes(w)).flatMap(([k, v]) => [k, ...v.split(' ')])]);
    PAINS.forEach((p, i) => { const hay = (p.slice(0, 4).join(' ')).toLowerCase(); const s = exp.reduce((a, w) => a + (w.length > 2 && hay.includes(w) ? 1 : 0), 0); if (s > score) { score = s; best = i; } });
    return score >= 1 ? best : -1;
  }
  if (out && form) {
    $$('#askChips button').forEach(b => b.addEventListener('click', () => { $$('#askChips button').forEach(x => x.setAttribute('aria-pressed', x === b)); card(+b.dataset.i); }));
    form.addEventListener('submit', e => { e.preventDefault(); const q = input.value.trim(); if (!q) { input.focus(); return; } const i = match(q); $$('#askChips button').forEach(x => x.setAttribute('aria-pressed', 'false')); i >= 0 ? card(i) : none(q); });
  }

  /* ---------- film: loads only when played ---------- */
  const v = $('#filmV'), box = v && v.closest('.film-box'), btn = $('#filmPlay');
  if (v && btn) {
    const tall = innerWidth < 640;
    if (tall) v.poster = 'assets/film/poster-4x5.webp';
    btn.addEventListener('click', () => {
      if (!v.src) v.src = tall ? 'assets/film/one-thread-4x5.mp4' : 'assets/film/one-thread-16x9.mp4';
      v.controls = true; box.classList.add('playing'); v.play().catch(() => {});
    });
    v.addEventListener('ended', () => { box.classList.remove('playing'); v.controls = false; btn.querySelector('span:last-child').textContent = 'Watch again'; });
  }
})();
