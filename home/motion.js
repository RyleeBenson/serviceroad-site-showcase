/* Home v7 motion: word-split headings, scroll-in reveals, hero screen opening up.
   html.mo is set in <head> only when motion is allowed, so without JS or with reduced motion nothing is ever hidden. */
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('mo')) return;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* split headings into words (keeps <em> and other inline markup) */
  function split(el) {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.append(t); return; }
            const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = t; frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    el.setAttribute('aria-label', el.textContent.trim());
    walk(el);
    $$('.w', el).forEach(w => w.setAttribute('aria-hidden', 'true'));
    el.dataset.split = '';
    el.classList.add('split');
  }
  const heads = $$('main h1, main h2').filter(h => !h.closest('.film'));
  heads.forEach(split);
  heads.filter(h => h.tagName === 'H1').forEach(h => h.classList.add('in'));
  function $(s) { return document.querySelector(s); }

  /* tag reveal targets; siblings in a grid get a stagger index */
  const tag = (sel, kind) => $$(sel).forEach(el => { if (!el.hasAttribute('data-rv')) el.setAttribute('data-rv', kind || ''); });
  tag('main .label, main .fr-k, .mn-head > p:first-child');
  tag('main section:not(#hero) .lede, .fr-lede, .runs-foot, .trust-foot, .price-note, .price-cta, .fr-cta, .closing-alt, .callrow, .cform');
  tag('.run, .tier, .trust-grid > div, .fr-card, .mn-rail');
  tag('.run-shot, .fr-shot', 'img');
  tag('.plate', 'plate');
  ['.runs-grid', '.tiers', '.trust-grid', '.fr-grid'].forEach(g => $$(g + ' > *').forEach((el, k) => el.style.setProperty('--d', k % 4)));

  /* one observer for everything; anything already passed (fast scroll, anchor jump) is revealed with it */
  const targets = [...$$('[data-rv]'), ...heads.filter(h => !h.closest('#hero'))];
  const reveal = el => { el.classList.add('in'); io.unobserve(el); };
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting || e.boundingClientRect.top < 0) reveal(e.target);
    }
    /* catch-up: everything above the fold line is revealed too, so a flick never leaves blanks behind */
    const line = innerHeight;
    targets.forEach(t => { if (!t.classList.contains('in') && t.getBoundingClientRect().top < line) reveal(t); });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
  targets.forEach(t => io.observe(t));

  /* hero screen: inset → full width over the first screen of scroll */
  const shot = $('.h-shot');
  if (shot) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = shot.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.9) - 0.35));
      shot.style.setProperty('--hp', p.toFixed(3));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
  }

  /* ticker: the day running across the page (duplicated once for a seamless loop) */
  const events = [['5:41', 'Spill email sorted, marked urgent'], ['5:44', 'Vac truck booked, clash blocked'], ['6:30', 'Crew arrived on site'], ['11:10', 'Ticket signed on the lease'], ['2:40', '$180 caught against a $165 rate'], ['4:15', 'Day report drafted, waiting for a person'], ['Mon', 'Profit by truck, worst first']];
  const heroEl = $('#hero');
  if (heroEl) {
    const t = document.createElement('div'); t.className = 'tick'; t.setAttribute('aria-hidden', 'true');
    const row = events.map(([a, b]) => `<span><b>${a}</b>${b}</span>`).join('');
    t.innerHTML = `<div class="tick-track">${row}${row}</div>`;
    heroEl.after(t);
  }

  /* kinetic headlines, hero landing and the morning rail: one rAF loop driven by scroll */
  const kin = $$('main > section:not(#hero) h2.h-xl, .fr-h');
  const steps = $('.mn-steps'), railEl = $('.mn-rail'), chs = $$('.mn-steps .ch');
  let kt = false;
  const frame = () => {
    kt = false;
    const vh = innerHeight;
    kin.forEach(h => {
      const r = h.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const k = ((r.top + r.height / 2) / vh - .5) * 2;
      h.style.setProperty('--k', Math.max(-1, Math.min(1, k)).toFixed(3));
    });
    if (steps && railEl) {
      const r = steps.getBoundingClientRect();
      railEl.style.setProperty('--mp', Math.max(0, Math.min(1, (vh * .5 - r.top) / r.height)).toFixed(3));
      let cur = 0; chs.forEach((c, i) => { if (c.getBoundingClientRect().top < vh * .55) cur = i; });
      chs.forEach((c, i) => c.classList.toggle('cur', i === cur));
    }
    if (shot && !shot.classList.contains('landed') && +shot.style.getPropertyValue('--hp') > .85) shot.classList.add('landed');
  };
  addEventListener('scroll', () => { if (!kt) { kt = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame); frame();

  /* morning screens: the outgoing one recedes instead of vanishing */
  const stage = $('.mn-stage');
  if (stage) {
    const shotsEls = $$('.shot', stage);
    new MutationObserver(ms => ms.forEach(m => {
      const was = (m.oldValue || '').split(' ').includes('on');
      if (was && !m.target.classList.contains('on')) { shotsEls.forEach(s => s.classList.remove('was')); m.target.classList.add('was'); }
    })).observe(stage, { attributes: true, attributeFilter: ['class'], attributeOldValue: true, subtree: true });
  }

  /* nav state on every page (home.js does it on the homepage) */
  const navEl = $('#nav, .nav');
  if (navEl && !document.body.classList.contains('home')) {
    const ns = () => navEl.classList.toggle('scrolled', scrollY > 24);
    addEventListener('scroll', ns, { passive: true }); ns();
  }

  /* brutalist pass on older page parts: big rounded panels go square; device frames, avatars and pills keep their shape */
  requestAnimationFrame(() => {
    $$('main *').forEach(el => {
      if (el.closest('[class*=phone], .frame, [class*=device], .o-ph, svg')) return;
      const s = getComputedStyle(el);
      if (parseFloat(s.borderTopLeftRadius) >= 8 && el.getBoundingClientRect().width > 220) el.style.borderRadius = '0';
    });
  });

  /* inner pages: one rendered plate after the hero, matched to the page */
  if (!document.body.classList.contains('home')) {
    const R = (s, f) => `assets/job/frames/${s}/1400/${s}_${String(f).padStart(4, '0')}.webp`, Hh = f => `assets/hero/d/${String(f).padStart(4, '0')}.webp`;
    const MAP = {
      'for/dispatch-and-operations': [R('r2', 120), 'Rendered · the board at 5:44'], 'for/field-crews': [R('r3', 60), 'Rendered · on the way to the lease'],
      'for/office-and-admin': [R('r5', 120), 'Rendered · billed the same day'], 'for/owners': [Hh(209), 'Rendered · the yard before first light'],
      'industries/oilfield-and-energy-services': ['assets/open/road-d.webp', 'Peace Region, Alberta'], 'industries/hauling-and-waste': [R('r4', 50), 'Rendered · the bin drop'],
      'industries/equipment-rental': [Hh(193), 'Rendered · the yard'], 'industries/trades-and-contractors': [R('r1', 120), 'Rendered · the job, drafted'],
      'operations': ['assets/scenes/control-room-d.webp', 'Rendered · the office at 5:44'],
      'solutions/dispatch-and-crew-orchestration': [R('r2', 120), 'Rendered · the board'], 'solutions/crew-phone-app': [R('r3', 112), 'Rendered · the run on the phone'],
      'solutions/job-proof-and-close-out': [R('r4', 120), 'Rendered · signed on site'], 'solutions/quoting-and-booking': [R('r1', 120), 'Rendered · booked from a text'],
      'solutions/asset-and-job-visibility': [Hh(225), 'Rendered · every unit in the yard'], 'solutions/yard-cameras': [Hh(177), 'Rendered · the yard gate'],
      'solutions/truck-data': [R('r3', 50), 'Rendered · on the road'], 'solutions/equipment-tags-and-inventory': [Hh(209), 'Rendered · the yard'],
      'solutions/field-record': [R('r4', 60), 'Rendered · on the lease'], 'solutions/integrations': [R('r5', 120), 'Rendered · into QuickBooks'],
      'solutions/data-security-and-infrastructure': ['assets/scenes/control-room-d.webp', 'Rendered · the office'], 'solutions/websites-and-search': ['assets/open/road-d.webp', 'Peace Region, Alberta'],
      'solutions/ads-and-lead-capture': ['assets/open/road-d.webp', 'Peace Region, Alberta'], 'solutions/crew-points-and-merch': [Hh(97), 'Rendered · first truck out'],
      'ai': ['assets/scenes/control-room-d.webp', 'Rendered · the office'], 'quote': [Hh(209), 'Rendered · the yard']
    };
    const path = location.pathname.replace(/^\/|\/$/g, '').replace(/\/index\.html$/, '');
    const hit = MAP[path], first = document.querySelector('main > section, main > header');
    if (hit && first) {
      const up = '../'.repeat(path.split('/').length);
      const fig = document.createElement('figure'); fig.className = 'plate inner'; fig.setAttribute('aria-hidden', 'true');
      fig.innerHTML = `<div class="pl-in"><img src="${up}${hit[0]}" alt="" decoding="async"></div><figcaption>${hit[1]}</figcaption>`;
      first.after(fig); fig.setAttribute('data-rv', 'plate'); targets.push(fig); io.observe(fig);
      let t = false;
      const run = () => { t = false; const r = fig.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
        const p = (r.top + r.height / 2) / innerHeight - .5; fig.style.setProperty('--py', (p * -14).toFixed(2) + '%'); fig.style.setProperty('--ps', (1.12 - Math.abs(p) * .06).toFixed(3)); };
      addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(run); } }, { passive: true }); run();
    }
  }

  /* scroll cue */
  const hero = $('#hero');
  if (hero) { const c = document.createElement('i'); c.className = 'cue'; c.setAttribute('aria-hidden', 'true'); hero.append(c); }
})();
