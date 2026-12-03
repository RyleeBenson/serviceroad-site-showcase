/* Homepage v9. The hero is a rendered image sequence scrubbed by scroll (home/seq.js); everything
   else is real product footage. One rAF loop drives Lenis, the hero and the nav; state is a pure
   function of scroll, so flicks, anchor jumps and reloads land in the right place. */
import { mountSequence } from './seq.js?v=5';
import { placeLabel } from './seq-core.mjs?v=4';
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const RM = root.classList.contains('rm');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ramp = (p, a, b) => clamp((p - a) / (b - a));

  /* theme: Night (default) / Paper */
  function setTheme(t) {
    if (t !== 'paper' && t !== 'night') return;
    root.dataset.theme = t;
    $$('[data-set-theme]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)));
    const m = $('meta[name="theme-color"]'); if (m) m.content = t === 'paper' ? '#F2EFE8' : '#0A0B0D';
    try { localStorage.setItem('sr-theme', t); } catch (e) {}
  }
  $$('[data-set-theme]').forEach(b => b.addEventListener('click', () => setTheme(b.dataset.setTheme)));
  setTheme(root.dataset.theme || 'night');

  /* split headline words so they can brighten one by one */
  $$('[data-words]').forEach(el => {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true" style="--i:${i}">${w}</span>`).join(' ');
  });

  /* HERO */
  const hero = $('#top'), canvas = $('.hero-canvas', hero);
  const h1Words = $$('.hero-h .w', hero), copy1 = $('.hero-copy', hero), h2 = $('.hero-copy-2', hero), h2Words = $$('.hero-h2 .w', hero);
  const labels = $$('.lbl', hero);
  const base = hero.dataset.base, counts = { d: +hero.dataset.d, m: +hero.dataset.m };
  const small = () => innerWidth <= 700;
  const nodes = { d: null, m: null };
  let seq = null; window.__srSeq = () => seq && seq.stats();
  if (!RM) {
    seq = mountSequence(canvas, { base, counts, poster: `${base}/${small() ? 'm' : 'd'}/0001.webp` });
    [['d', hero.dataset.nodesD], ['m', hero.dataset.nodesM]].forEach(([k, u]) => {
      if (u) fetch(u).then(r => r.json()).then(j => { nodes[k] = j; }).catch(() => {});
    });
  }
  function heroProgress() {
    const r = hero.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - innerHeight));
  }
  function renderHero(p) {
    if (!seq) return;
    seq.draw(p);
    /* line 1 brightens word by word, then leaves as the world turns copper; line 2 arrives there */
    h1Words.forEach((w, i) => w.style.setProperty('--o', (0.22 + 0.78 * ramp(p, 0.02 + i * 0.028, 0.06 + i * 0.028)).toFixed(3)));
    copy1.style.opacity = (1 - ramp(p, 0.40, 0.50)).toFixed(3);
    h2.style.setProperty('--k2', (ramp(p, 0.66, 0.76) * (1 - ramp(p, 0.97, 1.0))).toFixed(3));
    h2Words.forEach((w, i) => w.style.setProperty('--o', (0.22 + 0.78 * ramp(p, 0.70 + i * 0.022, 0.74 + i * 0.022)).toFixed(3)));
    /* labels ride the truck and the yard, positioned from Blender's camera data */
    const set = nodes[small() ? 'm' : 'd'];
    labels.forEach((l, k) => {
      const win = k === 0 ? ramp(p, 0.47, 0.52) * (1 - ramp(p, 0.62, 0.66)) : ramp(p, 0.80, 0.86) * (1 - ramp(p, 0.96, 1));
      const row = set && set.nodes[Math.min(set.frames - 1, Math.round(p * (set.frames - 1)))][k];
      const m = small(), at = row && placeLabel(row[0], row[1], innerWidth, innerHeight, m ? 1080 : 1920, m ? 1350 : 1080, 0.5, m ? 0.62 : 0.5, l.offsetWidth);
      if (!row || !row[2] || win <= 0 || !at.visible) { l.style.opacity = 0; return; }
      l.style.opacity = win.toFixed(3);
      l.classList.toggle('flip', at.side === 'l');
      l.classList.toggle('up', at.side === 'up');
      if (at.side === 'up') {          /* box above the dot, kept on screen; the dot stays on the point */
        l.style.setProperty('--dx', `${(at.x - at.boxX - 4.5).toFixed(1)}px`);
        l.style.transform = `translate3d(${at.boxX.toFixed(1)}px, ${at.y.toFixed(1)}px, 0) translate(0, calc(4.5px - 100%))`;
      } else {
        l.style.transform = `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0) translate(${at.flip ? 'calc(4px - 100%)' : '-4px'}, -50%)`;
      }
    });
  }

  /* nav turns paper over paper sections */
  const nav = $('#nav'), papers = $$('.sec.paper');
  function renderNav() {
    const over = papers.some(s => { const r = s.getBoundingClientRect(); return r.top <= 40 && r.bottom >= 40; });
    nav.classList.toggle('on-paper', over || root.dataset.theme === 'paper');
  }

  /* reveals, and video that plays only while on screen */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    $$('[data-reveal]').forEach(el => io.observe(el));
    if (!RM) {
      const vo = new IntersectionObserver(es => es.forEach(e => {
        const v = e.target;
        if (e.isIntersecting) { if (v.preload === 'none') { v.preload = 'auto'; v.load(); } v.play().catch(() => {}); } else v.pause();
      }), { threshold: 0.3 });
      $$('video.v').forEach(v => vo.observe(v));
    }
  } else $$('[data-reveal]').forEach(el => el.classList.add('in'));

  /* loop */
  let lenis = null;
  function frame() { renderHero(heroProgress()); renderNav(); }
  if (RM) { renderNav(); addEventListener('scroll', renderNav, { passive: true }); }
  else {
    if (window.Lenis) lenis = new Lenis({ duration: 1.1, easing: t => 1 - Math.pow(1 - t, 3), smoothWheel: true });
    const tick = t => { if (lenis) lenis.raf(t); frame(); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const t = $(id); if (!t || !lenis) return;
      e.preventDefault(); lenis.scrollTo(t, { offset: id === '#contact' ? -90 : 0 });
      history.replaceState(null, '', id);
    }));
  }

  /* BEAT 5: leakage calculator with a rolling odometer */
  const calc = $('#calc'), out = $('#leakOut');
  const num = (v, max) => { const n = parseFloat(v); return Number.isFinite(n) ? clamp(n, 0, max) : 0; };
  function leak({ units, hours, rate, weeks }) { return Math.max(0, units * hours * rate * weeks); }
  function odometer(str) {
    if (RM) { out.textContent = str; return; }
    const chars = [...str];
    if (out.children.length !== chars.length || !out.querySelector('.d')) {
      out.textContent = '';
      chars.forEach(() => { const s = document.createElement('span'); s.className = 'd'; s.innerHTML = '<i>' + '0123456789$,'.split('').map(c => `<b>${c}</b>`).join('') + '</i>'; out.appendChild(s); });
    }
    chars.forEach((c, k) => out.children[k].firstChild.style.setProperty('--n', '0123456789$,'.indexOf(c)));
    out.setAttribute('aria-label', str);
  }
  function recalc() {
    const f = new FormData(calc);
    const v = leak({ units: num(f.get('units'), 999), hours: num(f.get('hours'), 80), rate: num(f.get('rate'), 2000), weeks: num(f.get('weeks'), 52) });
    odometer('$' + Math.round(v).toLocaleString('en-CA'));
  }
  calc.addEventListener('input', recalc);
  calc.addEventListener('submit', e => { e.preventDefault(); recalc(); });
  recalc();

  /* BEAT 6: contact form posts to /api/quote (same Worker as the estimator), falls back to call/email */
  const form = $('#cform');
  const API = location.hostname === 'localhost' ? 'http://localhost:8797/api/quote' : '/api/quote';
  const started = Date.now();
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(form), g = k => (f.get(k) || '').toString().trim();
    const btn = $('button[type=submit]', form), note = $('.cform-note', form);
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      const res = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
        kind: 'call', pain: g('pain'), start: '20-minute walkthrough', notes: g('users') ? `Users: ${g('users')}` : '', website: g('website'),
        contact: { name: g('name'), company: g('company'), email: g('email'), phone: g('phone'), prefer: g('phone') ? 'phone' : 'email' },
        page: location.pathname, referrer: document.referrer.slice(0, 300), elapsed: Date.now() - started }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.ref) throw new Error(j.error || 'failed');
      const first = g('name').split(' ')[0].replace(/[<>&"]/g, '');
      form.innerHTML = `<div class="cf-done full"><h3>Got it, ${first}.</h3><p class="sub">We'll reply the same business day with a time for your walkthrough. Your reference is <span class="mono">${String(j.ref).replace(/[<>&"]/g, '')}</span>.</p></div>`;
    } catch (err) {
      btn.disabled = false; btn.textContent = 'Book my walkthrough';
      const body = `Name: ${g('name')}\nCompany: ${g('company')}\nPhone: ${g('phone')}\nUsers: ${g('users')}\nCosting them most: ${g('pain')}`;
      note.innerHTML = `That didn't go through. Call or text 780-402-0959, or <a href="mailto:hello@example.com?subject=${encodeURIComponent('Walkthrough: ' + (g('company') || g('name')))}&body=${encodeURIComponent(body)}">send it by email</a>.`;
    }
  });
})();
