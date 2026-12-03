/* Homepage v8: six beats. Every beat's state is a pure function of its scroll progress (0..1),
   so fast flicks, anchor jumps and reloads land in the right state. No ScrollTrigger: one rAF loop. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const RM = root.classList.contains('rm');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const TYPE_MS = 13;

  /* theme: Night (default) / Paper */
  function setTheme(t) {
    if (t !== 'paper' && t !== 'night') return;
    root.dataset.theme = t;
    $$('[data-set-theme]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)));
    const m = $('meta[name="theme-color"]'); if (m) m.content = t === 'paper' ? '#F4F1EA' : '#0F131A';
    try { localStorage.setItem('sr-theme', t); } catch (e) {}
  }
  $$('[data-set-theme]').forEach(b => b.addEventListener('click', () => setTheme(b.dataset.setTheme)));
  setTheme(root.dataset.theme || 'night');

  /* typewriter: incoming telemetry strings only */
  const typed = new WeakMap();
  function typeOut(el, ms = TYPE_MS) {
    if (typed.get(el)) return; typed.set(el, true);
    const full = el.dataset.full;
    if (RM || !ms) { el.textContent = full; return; }
    let i = 0; el.textContent = ''; el.classList.add('caret');
    const t0 = performance.now();
    (function step(now) {
      const n = Math.min(full.length, Math.floor((now - t0) / ms));
      if (n !== i) { i = n; el.textContent = full.slice(0, i); }
      if (i < full.length) requestAnimationFrame(step); else el.classList.remove('caret');
    })(t0);
  }
  function untype(el) { if (!typed.get(el) || RM) return; typed.set(el, false); el.textContent = ''; }
  $$('[data-type]').forEach(el => { el.dataset.full = el.textContent.trim(); if (!RM) el.textContent = ''; });

  /* progress: pinned (sticky) beats use scroll through the pin; unpinned beats use their pass through the viewport */
  function progress(el) {
    const r = el.getBoundingClientRect(), vh = innerHeight;
    if (r.height > vh + 4) return clamp(-r.top / (r.height - vh));
    return clamp((vh * 0.8 - r.top) / Math.max(1, r.height * 0.7));
  }

  /* BEAT 1: ticket types in on load, grid drifts as you leave */
  const wire = $('#wire'), ticket = $('#ticket'), dls = $('.dls', wire), tkLine = $('.tk-line', wire);
  setTimeout(() => typeOut(tkLine), RM ? 0 : 450);
  function renderWire(p) {
    const k = clamp((p - 0.35) / 0.65);
    dls.style.setProperty('--g', (1 + k * 0.35).toFixed(4));
    ticket.style.setProperty('--ty', (-k * 24).toFixed(2) + 'px');
    ticket.style.setProperty('--ts', (1 - k * 0.06).toFixed(4));
  }

  /* BEAT 2: J-24228 snaps onto HV-204 past 45%, or on click; reverses when scrolled back */
  const board = $('#boardUI'), boardBeat = $('#board'), assignBtn = $('#assignBtn');
  const hvCount = $('[data-hv]'), wireCount = $('[data-wirecount]');
  let clicked = false;
  let assignedNow = null;
  function setAssigned(on) {
    if (assignedNow === on) return; assignedNow = on;
    board.classList.toggle('assigned', on);
    hvCount.textContent = on ? '14' : '13';
    wireCount.textContent = on ? '1' : '2';
    $('.util i', board).style.setProperty('--u', on ? '.56' : '.52');
    assignBtn.textContent = on ? 'Assigned · HV-204' : 'Assign HV-204';
    assignBtn.disabled = on;
    const tg = $('.w228 .tag', board); tg.textContent = on ? 'Dispatched' : 'Need a truck'; tg.classList.toggle('need', !on); tg.classList.toggle('go', on);
  }
  assignBtn.addEventListener('click', () => { clicked = true; setAssigned(true); });
  const u204 = $('.u204', board);
  function renderBoard(p) {
    if (p < 0.02) clicked = false;
    const pinned = boardBeat.getBoundingClientRect().height > innerHeight + 4;
    /* unpinned (phones, short screens): snap when HV-204's row is well into view, so the swap is seen */
    const due = RM || (pinned ? p > 0.45 : u204.getBoundingClientRect().top < innerHeight * 0.6);
    setAssigned(clicked || due);
  }

  /* BEAT 3: layered parallax into the facility, then the coordinate lock types in */
  const field = $('#field'), road = $('.ly-road', field), contour = $('#contours'), grid = $('.ly-grid', field), spec = $('#spec');
  (function drawContours() {
    const ns = 'http://www.w3.org/2000/svg', cx = 720, cy = 550;
    for (let ring = 1; ring <= 18; ring++) {
      let d = '';
      for (let a = 0; a <= 64; a++) {
        const t = a / 64 * Math.PI * 2;
        const rad = ring * 34 + Math.sin(t * 3 + ring * .7) * 10 + Math.cos(t * 5 - ring * .3) * 7;
        d += (a ? 'L' : 'M') + (cx + Math.cos(t) * rad * 1.25).toFixed(1) + ' ' + (cy + Math.sin(t) * rad).toFixed(1);
      }
      const path = document.createElementNS(ns, 'path'); path.setAttribute('d', d + 'Z'); contour.appendChild(path);
    }
  })();
  const specTyped = $$('[data-type]', spec);
  function renderField(p) {
    road.style.transform = `translate3d(0,${(-p * 8).toFixed(3)}%,0)`;
    contour.style.transform = `translate3d(0,${(-p * 16).toFixed(3)}%,0) scale(${(1 + p * .25).toFixed(4)})`;
    grid.style.transform = `scale(${(1 + p * 1.6).toFixed(4)})`;
    const s = clamp((p - 0.3) / 0.25);
    spec.style.setProperty('--so', s.toFixed(3));
    spec.style.setProperty('--sy', ((1 - s) * 16).toFixed(2) + 'px');
    if (p > 0.55) specTyped.forEach((el, i) => setTimeout(() => typeOut(el), i * 160));
    else if (p < 0.3) specTyped.forEach(untype);
  }

  /* BEAT 4: Live Activity steps through the shift; the chat pill opens on the @mention */
  const la = $('.la'), clock = $('[data-clock]'), steps = $$('.steps li'), chat = $('#chat'), pill = $('.pill-chat', chat);
  const STATES = [
    { status: 'EN ROUTE', timer: '23 km', note: 'Check-in every 2 h', clock: '13:52' },
    { status: 'ON SITE', timer: 'Check in by 14:24', note: '6 min left', clock: '14:18' },
    { status: 'OK 14:21', timer: 'Next 16:21', note: 'Seen by dispatch', clock: '14:21' },
  ];
  let laState = -1, chatForced = null;
  pill.addEventListener('click', () => { chatForced = !chat.classList.contains('open'); setChat(chatForced); });
  function setChat(open) { chat.classList.toggle('open', open); pill.setAttribute('aria-expanded', String(open)); }
  function renderSurface(p) {
    const i = Math.min(2, Math.floor(clamp(p) * 3.0001));
    if (i !== laState) {
      laState = i; const s = STATES[i];
      la.dataset.state = i;
      $('.la-status', la).textContent = s.status; $('.la-timer', la).textContent = s.timer; $('.la-note', la).textContent = s.note;
      clock.textContent = s.clock;
      steps.forEach((li, k) => li.classList.toggle('on', k === i));
    }
    if (chatForced === null) setChat(p > 0.5);
    if (p < 0.02 || p > 0.98) chatForced = null;
  }

  /* loop */
  const beats = [[wire, renderWire], [boardBeat, renderBoard], [field, renderField], [$('#surface'), renderSurface]];
  function frame() { beats.forEach(([el, fn]) => fn(RM ? 1 : progress(el))); }
  if (RM) frame();
  else {
    let lenis = null;
    if (window.Lenis) { lenis = new Lenis({ duration: 1.0, easing: t => 1 - Math.pow(1 - t, 3), smoothWheel: true }); }
    const tick = t => { if (lenis) lenis.raf(t); frame(); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    /* anchor links go through Lenis so the stages stay in step */
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const t = $(id); if (!t || !lenis) return;
      e.preventDefault(); lenis.scrollTo(t, { offset: id === '#contact' ? -76 : 0 });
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
        kind: 'call', pain: g('pain'), start: '20-minute walkthrough', notes: g('trucks') ? `Trucks: ${g('trucks')}` : '', website: g('website'),
        contact: { name: g('name'), company: g('company'), email: g('email'), phone: g('phone'), prefer: g('phone') ? 'phone' : 'email' },
        page: location.pathname, referrer: document.referrer.slice(0, 300), elapsed: Date.now() - started }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.ref) throw new Error(j.error || 'failed');
      const first = g('name').split(' ')[0].replace(/[<>&"]/g, '');
      form.innerHTML = `<div class="cf-done full"><h3>Got it, ${first}.</h3><p class="sub">We'll reply the same business day with a time for your walkthrough. Your reference is <span class="mono">${String(j.ref).replace(/[<>&"]/g, '')}</span>.</p></div>`;
    } catch (err) {
      btn.disabled = false; btn.textContent = 'Book my walkthrough';
      const body = `Name: ${g('name')}\nCompany: ${g('company')}\nPhone: ${g('phone')}\nTrucks: ${g('trucks')}\nCosting them most: ${g('pain')}`;
      note.innerHTML = `That didn't go through. Call or text 780-402-0959, or <a href="mailto:hello@example.com?subject=${encodeURIComponent('Walkthrough: ' + (g('company') || g('name')))}&body=${encodeURIComponent(body)}">send it by email</a>.`;
    }
  });
})();
