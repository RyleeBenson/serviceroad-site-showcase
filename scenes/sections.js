/* Interactive sections below the films: AI dial. (Other section upgrades are added below.) */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- AI dial: one message, four levels of automation, one off switch ---------- */
  const lab = $('#ailab');
  if (lab) {
    const DRAFT = '<span class="draft">“Hi Kelly, Wed Nov 11, 7–9 am, same 20-yd as last time. Which Westview site?”</span>';
    const L = {
      1: { read: ['you', 'You', 'Someone reads it when they’re free'], fill: ['you', 'You', 'Typed in by hand'], reply: ['rule', 'Rule', 'Auto-reply: “Got it, we’ll confirm shortly.”'], book: ['you', 'You', 'Dragged onto the board'] },
      2: { read: ['ai', 'AI', 'Read in 2 seconds'], fill: ['ai', 'AI', 'Filled in. One field needs a check.'], reply: ['rule', 'Rule', 'Auto-reply: “Got it, we’ll confirm shortly.”'], book: ['you', 'You', 'You check the site, then book'] },
      3: { read: ['ai', 'AI', 'Read in 2 seconds'], fill: ['ai', 'AI', 'Filled in. One field needs a check.'], reply: ['appr', 'AI → you', DRAFT + '<span class="btns"><i>Approve</i><i>Edit</i></span>'], book: ['rule', 'Rule', 'Booked the moment you approve'] },
      4: { read: ['ai', 'AI', 'Read in 2 seconds'], fill: ['ai', 'AI', 'Filled in. One field needs a check.'], reply: ['pause', 'AI · not sure', 'Asked Kelly instead of guessing: “Westview Homes or Westview Industrial?”'], book: ['pause', 'Waiting', 'Books itself once Kelly answers. Sure-thing jobs book with no wait.'] }
    };
    const tabs = $$('.ai-stops [role=tab]'), sw = $('.ai-switch', lab), track = $('.ai-track i');
    let lvl = 3, on = true;
    function render() {
      lab.dataset.l = lvl; lab.dataset.on = on ? 1 : 0;
      tabs.forEach((t, i) => { const sel = i + 1 === lvl; t.setAttribute('aria-selected', sel); t.tabIndex = sel ? 0 : -1; });
      track.style.transform = `scaleY(${(lvl - 1) / 3})`;
      $$('.lr', lab).forEach((row, i) => {
        let [cls, who, res] = L[lvl][row.dataset.k];
        row.className = 'lr ' + cls; $('.who', row).textContent = who; $('.res', row).innerHTML = res;
        row.style.transitionDelay = reduce ? '0s' : `${i * 70}ms`;
        row.classList.remove('lr-in'); void row.offsetWidth; if (!reduce) row.classList.add('lr-in');
      });
      let off = $('.lab-off', lab);
      if (!off) { off = document.createElement('p'); off.className = 'lab-off'; off.innerHTML = '<b>AI is off.</b>Kelly’s message goes to your team’s inbox. A person reads it, fills in the job, replies and books it. Your rules keep running: confirmations, reminders and invoice sync.'; $('.lab-rows', lab).after(off); }
      lab.classList.toggle('show-f', on && lvl >= 2);
      sw.setAttribute('aria-pressed', on);
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => { lvl = i + 1; render(); });
      t.addEventListener('keydown', e => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
        e.preventDefault(); lvl = Math.min(4, Math.max(1, lvl + d)); render(); tabs[lvl - 1].focus();
      });
    });
    sw.addEventListener('click', () => { on = !on; render(); });
    render();
  }
/* ---------- pains: a looping icon on each row, a before/after when opened, one open at a time ---------- */
  const I = {
    search: '<circle cx="21" cy="21" r="11"/><path d="M29 29 L38 38"/><path class="ic-a ic-pulse" d="M15 21 h12"/>',
    ads: '<path d="M8 19 v8 h7 l14 9 V10 L15 19z"/><path class="ic-a ic-wave" d="M34 17 a8 8 0 0 1 0 12 M38 12 a15 15 0 0 1 0 22"/>',
    phone: '<path d="M14 8 h8 l3 8 -5 3 a18 18 0 0 0 9 9 l3 -5 8 3 v8 a3 3 0 0 1 -3 3 C20 37 7 24 7 11 a3 3 0 0 1 3 -3z"/><path class="ic-a ic-wave" d="M30 8 a10 10 0 0 1 8 8 M30 2 a16 16 0 0 1 14 14"/>',
    doc: '<path d="M12 6 h18 l8 8 v26 H12z"/><path d="M30 6 v8 h8"/><path class="ic-a ic-tick" d="M18 24 h14 M18 31 h9"/>',
    board: '<rect x="6" y="10" width="34" height="24" rx="3"/><path class="ic-a ic-slide" d="M11 18 h9 M11 25 h14"/><path d="M28 18 h7 M28 25 h5"/>',
    pin: '<path d="M23 42 C23 42 10 28 10 19 a13 13 0 0 1 26 0 c0 9 -13 23 -13 23z"/><circle class="ic-a ic-bob" cx="23" cy="19" r="4"/>',
    cam: '<rect x="6" y="14" width="34" height="24" rx="4"/><path d="M16 14 l3 -5 h8 l3 5"/><circle class="ic-a ic-snap" cx="23" cy="26" r="6"/>',
    shield: '<path d="M23 5 l15 6 v10 c0 10 -7 17 -15 20 C15 38 8 31 8 21 V11z"/><path class="ic-a ic-lock" d="M17 23 l4 4 8 -9"/>',
    flow: '<rect x="5" y="8" width="11" height="9" rx="2"/><rect x="5" y="29" width="11" height="9" rx="2"/><rect x="30" y="18" width="12" height="10" rx="2"/><path class="ic-a ic-flow" d="M16 12 H23 V23 H30 M16 33 H23 V23"/>',
    star: '<path d="M8 12 h30 v20 H22 l-8 7 v-7 H8z"/><path class="ic-a ic-snap" d="M23 16 l2 4 4 .5 -3 3 .8 4.5 -3.800 -2.200 -3.800 2.200 .8 -4.500 -3 -3 4 -.5z"/>',
    report: '<rect x="9" y="6" width="28" height="34" rx="3"/><path d="M15 14 h16"/><path class="ic-a ic-tick" d="M15 32 v-6 M23 32 v-11 M31 32 v-8"/>'
  };
  const ICONS = [I.search, I.ads, I.phone, I.doc, I.board, I.pin, I.cam, I.shield, I.flow, I.star, I.report];
  const pains = $$('#pains .pain');
  pains.forEach((li, i) => {
    const btn = $('button', li);
    btn.insertAdjacentHTML('afterbegin', `<svg class="pic" viewBox="0 0 46 46" aria-hidden="true">${ICONS[i] || ''}</svg>`);
    btn.addEventListener('click', () => pains.forEach(o => { if (o !== li && o.classList.contains('open')) { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); } }));
  });

  /* ---------- calculator: the cost as a picture (weeks of someone's year) and numbers that count ---------- */
  const cout = $('.calc-out');
  if (cout) {
    cout.querySelector('.calc-rows').insertAdjacentHTML('afterend', `<div class="weeks" aria-hidden="true"><div class="wk">${'<i></i>'.repeat(48)}</div><p class="wk-l"><b id="cWeeks">0</b> working weeks a year of one person’s time, spent on calls, texts and chasing.</p></div>`);
    const cells = $$('.wk i', cout), wl = $('#cWeeks'), total = $('#cTotal');
    let shown = 0, raf;
    const tick = () => {
      const w = Math.max(0, Math.round(+$('#cPeople').value * +$('#cHours').value * 5 * 48 / 40));
      wl.textContent = w;
      cells.forEach((c, k) => { c.classList.toggle('on', k < w); c.style.transitionDelay = `${Math.min(k, 30) * 12}ms`; });
      cout.classList.toggle('over', w > 48);
      const target = +total.textContent.replace(/[^\d]/g, '');
      cancelAnimationFrame(raf); const from = shown, t0 = performance.now();
      const step = now => { const k = reduce ? 1 : Math.min(1, (now - t0) / 500); shown = from + (target - from) * (1 - Math.pow(1 - k, 3)); total.textContent = '$' + Math.round(shown).toLocaleString('en-CA'); if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
    $('#calcForm').addEventListener('input', () => requestAnimationFrame(tick));
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { shown = 0; tick(); o.disconnect(); } }), { threshold: .4 }).observe(cout);
  }

  /* ---------- compare: "the box" vs "built around you" ---------- */
  const cmp = $('#compare .compare');
  if (cmp) {
    /* one event, everything updates: pick something that happens, see what each connected tool does next */
    const EV = [
      { tab: 'Truck is back', src: 'GPS', time: '3:42 pm', title: 'Truck 214 is back in the lot', sub: 'It crossed the yard gate. Nobody had to radio it in.', sum: '4 updates. Nobody picked up a phone.', rows: [
        ['Jobber', 'Unit 214 shows as free on the dispatch board'], ['Phones', 'Customer gets a text: “Your bin was picked up.”'], ['QuickBooks', 'Invoice INV-4471 drafted for $504.00'], ['Jobber', 'Next job offered to 214: Hillcrest swap, 4:30 pm', 'Dispatcher approved']] },
      { tab: 'New lead from an ad', src: 'Google Ads', time: '10:02 pm', title: 'New lead from a Google ad', sub: 'Someone searched “bin rental near me” and filled in the form.', sum: 'You see which ad paid for itself.', rows: [
        ['CRM', 'Lead saved with the ad and search term it came from'], ['Phones', 'Reply texted in 38 seconds, with a price'], ['Email', 'Owner gets one line: new lead, 20-yd bin, Eastgate'], ['Google Ads', 'Booked job counted against the campaign: $31 per booking']] },
      { tab: 'Job marked done', src: 'Driver’s phone', time: '7:46 am', title: 'Job J-2611 marked done', sub: 'The driver took a photo and got a signature on site.', sum: 'Paperwork finished before the truck leaves.', rows: [
        ['Jobber', 'Photo, signature, time and GPS filed on the job'], ['QuickBooks', 'Invoice sent with the signed ticket attached'], ['Email', 'Customer gets their copy'], ['Phones', 'Review request goes out two hours later']] },
      { tab: 'Invoice overdue', src: 'QuickBooks', time: '7:00 am', title: 'Invoice 4469 is 14 days overdue', sub: 'Birch Hills Ag · $1,120.00', sum: 'One tap from you. No awkward phone call.', rows: [
        ['Email', 'Polite reminder drafted in your words'], ['Owner', 'It waits for you before anything is sent', 'You approved'], ['Phones', 'Payment link texted to the customer'], ['QuickBooks', 'Reminder logged on the invoice']] }
    ];
    const TOOLS = ['Phones', 'Jobber', 'QuickBooks', 'Google Ads', 'Email', 'GPS'];
    cmp.insertAdjacentHTML('beforebegin', `<div class="evx" id="evx">
      <div class="evx-head"><h3>One event, everything updates</h3><p>Pick something that happens in your day. See what your tools do next.</p></div>
      <div class="evx-tabs" role="tablist" aria-label="Pick an event">${EV.map((e, i) => `<button type="button" role="tab" aria-selected="${!i}">${e.tab}</button>`).join('')}</div>
      <div class="evx-body">
        <div class="evx-trig"><p class="evx-src"></p><h4 class="evx-title"></h4><p class="evx-sub"></p><p class="evx-sum"></p></div>
        <ol class="evx-rows" aria-live="polite"></ol>
      </div>
      <ul class="evx-tools" aria-label="Tools connected">${TOOLS.map(t => `<li data-t="${t}">${t}</li>`).join('')}</ul></div>`);
    const ex = $('#evx'), rowsEl = $('.evx-rows', ex);
    let etl = null, cur = 0;
    const show = (n, play) => {
      cur = n; const e = EV[n];
      $$('.evx-tabs button', ex).forEach((b, i) => b.setAttribute('aria-selected', i === n));
      $('.evx-src', ex).innerHTML = `<b>${e.src}</b><span>${e.time}</span>`; $('.evx-title', ex).textContent = e.title; $('.evx-sub', ex).textContent = e.sub; $('.evx-sum', ex).textContent = e.sum;
      rowsEl.innerHTML = '<i class="evx-dot" aria-hidden="true"></i>' + e.rows.map(r => `<li><b>${r[0]}</b><span>${r[1]}</span><em class="${r[2] ? 'ask' : ''}">${r[2] ? 'Needs an OK' : 'Done'}</em></li>`).join('');
      const used = new Set([e.src, ...e.rows.map(r => r[0])]);
      const chips = $$('.evx-tools li', ex); chips.forEach(c => c.classList.remove('on'));
      const lis = $$('li', rowsEl), dot = $('.evx-dot', rowsEl), sum = $('.evx-sum', ex);
      const lit = t => chips.forEach(c => { if (c.dataset.t === t) c.classList.add('on'); });
      const okAsk = (li, r) => { const em = $('em', li); em.textContent = r[2]; em.className = 'ok'; };
      if (etl) etl.kill();
      if (reduce || !play || !window.gsap) { used.forEach(lit); lis.forEach((li, i) => { li.classList.add('in'); if (e.rows[i][2]) okAsk(li, e.rows[i]); }); dot.style.display = 'none'; return; }
      etl = ex.__tl = gsap.timeline();
      gsap.set(lis, { opacity: 0, y: 12 }); gsap.set(sum, { opacity: 0 }); gsap.set(dot, { y: 0, opacity: 0 });
      etl.fromTo('.evx-trig', { scale: .97 }, { scale: 1, duration: .4, ease: 'power2.out' }, 0).call(() => lit(e.src), null, .1).to(dot, { opacity: 1, duration: .2 }, .3);
      let at = -.55;
      lis.forEach((li, i) => {
        at += 1.15 + (i && e.rows[i - 1][2] ? .9 : 0); const y = li.offsetTop + li.offsetHeight / 2 - 5;
        etl.to(dot, { y, duration: .7, ease: 'power2.inOut' }, at)
          .to(li, { opacity: 1, y: 0, duration: .4, ease: 'power2.out' }, at + .5)
          .call(() => { li.classList.add('in'); lit(e.rows[i][0]); }, null, at + .6);
        if (e.rows[i][2]) etl.call(() => okAsk(li, e.rows[i]), null, at + 1.5);
      });
      etl.to(dot, { opacity: 0, duration: .2 }, '>+.3').to(sum, { opacity: 1, duration: .4 }, '<');
    };
    $('.evx-tabs', ex).addEventListener('click', e => { const b = e.target.closest('button'); if (b) show($$('.evx-tabs button', ex).indexOf(b), true); });
    show(0, false);
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { show(cur, true); o.disconnect(); } }), { threshold: .3 }).observe(innerWidth < 720 ? rowsEl : ex);
  }

  /* ---------- hurdles: a small picture for each answer ---------- */
  const cal14 = Array.from({ length: 14 }, (_, k) => `<rect x="${14 + (k % 7) * 19}" y="${24 + Math.floor(k / 7) * 26}" width="15" height="20" rx="3"/>`).join('');
  const HPIC = [
    '<svg viewBox="0 0 160 110"><g class="hp-st"><rect x="20" y="70" width="28" height="24" rx="3"/><rect x="62" y="52" width="28" height="42" rx="3"/><rect x="104" y="30" width="28" height="64" rx="3"/></g><path class="hp-ln" d="M18 64 L60 46 L102 24 L140 12"/><text x="34" y="106">Stage 1</text><text x="118" y="106">Stage 3</text></svg>',
    '<svg viewBox="0 0 160 110"><rect class="hp-ph" x="52" y="6" width="56" height="100" rx="10"/><rect class="hp-bub" x="60" y="34" width="40" height="24" rx="6"/><path class="hp-lk" d="M66 66 h28"/><text x="80" y="50">Run 2</text></svg>',
    `<svg viewBox="0 0 160 110"><g class="hp-cal">${cal14}</g><path class="hp-ck" d="M118 86 l8 8 16 -18"/><text x="14" y="16">Two weeks, real jobs</text></svg>`,
    '<svg viewBox="0 0 160 110"><rect class="hp-db" x="40" y="22" width="80" height="70" rx="8"/><path class="hp-lk2" d="M66 52 v-8 a14 14 0 0 1 28 0 v8"/><rect class="hp-lb" x="60" y="52" width="40" height="28" rx="4"/><text x="80" y="104">Hosted in Canada</text></svg>',
    '<svg viewBox="0 0 160 110"><path class="hp-hs" d="M44 64 v-10 a36 36 0 0 1 72 0 v10"/><rect class="hp-ear" x="36" y="60" width="16" height="26" rx="5"/><rect class="hp-ear" x="108" y="60" width="16" height="26" rx="5"/><path class="hp-mic" d="M116 86 c0 10 -14 14 -26 14"/></svg>'
  ];
  const hpan = $('#hpanel');
  if (hpan) {
    const drawH = () => { const i = $$('#htabs button').findIndex(b => b.getAttribute('aria-selected') === 'true'); if (i < 0 || $('.hpic', hpan)) return; hpan.insertAdjacentHTML('afterbegin', `<div class="hpic">${HPIC[i] || ''}</div>`); };
    new MutationObserver(drawH).observe(hpan, { childList: true }); drawH();
  }

  /* ---------- how we work: a truck drives the road; each milestone shows what you get ---------- */
  const route = $('#route');
  if (route) {
    const GET = ['A straight answer on where to start', 'A written plan with a price for each stage', 'One problem fixed on your real jobs', 'Hosting, support and a monthly summary'];
    const steps = $$('.steps li', route);
    steps.forEach((li, i) => li.insertAdjacentHTML('beforeend', `<p class="get"><span>You get</span>${GET[i]}</p>`));
    route.insertAdjacentHTML('afterbegin', '<span class="truck" aria-hidden="true"><svg viewBox="0 0 40 22"><path d="M2 4 h22 v12 H2z M24 8 h8 l6 6 v2 H24z"/><circle cx="9" cy="18" r="3"/><circle cx="31" cy="18" r="3"/></svg></span>');
    const truck = $('.truck', route);
    const pin = route.closest('.how-pin'), stick = route.closest('.how-in');
    const onScroll = () => {
      let p;
      const pinned = pin && stick && getComputedStyle(stick).position === 'sticky';
      route.dataset.pinned = pinned ? 1 : '';
      if (pinned) {
        /* the road is held on screen; scrolling drives the truck from one milestone to the next */
        const T = parseFloat(getComputedStyle(stick).top) || 0, pr = pin.getBoundingClientRect();
        p = Math.min(1, Math.max(0, (T - pr.top) / Math.max(1, pin.offsetHeight - stick.offsetHeight)));
        route.style.setProperty('--draw', 1000 * (1 - p));
      } else {
        const r = route.getBoundingClientRect();
        p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (innerHeight * .6)));
      }
      const pos = p * (steps.length - 1), i0 = Math.floor(pos), i1 = Math.min(steps.length - 1, i0 + 1), f = pos - i0;
      steps.forEach((li, i) => li.classList.toggle('reached', pos >= i - .15));
      const x = steps[i0].offsetLeft + (steps[i1].offsetLeft - steps[i0].offsetLeft) * f + 46;
      truck.style.transform = `translateX(${x}px)`;
    };
    addEventListener('resize', onScroll);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }
})();

/* ---------- contact: one question per step (works as a plain form without JS) ---------- */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const form = $('#cform'); if (!form) return;
  const pain = $('#cpain'), start = $('select[name=start]', form);
  const lab = el => el.closest('label');
  const chips = (sel, cls) => {
    const wrap = document.createElement('div'); wrap.className = 'cf-chips ' + cls; wrap.setAttribute('role', 'radiogroup');
    [...sel.options].forEach((o, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cf-chip'; b.textContent = o.text; b.dataset.v = o.value || o.text;
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
      if (cls === 'pains' && i >= 4) b.classList.add('more');
      wrap.appendChild(b);
    });
    return wrap;
  };
  const step = (n, title) => { const d = document.createElement('div'); d.className = 'cf-step'; d.dataset.s = n; d.innerHTML = `<p class="cf-q">${title}</p>`; return d; };
  const s1 = step(1, 'What’s slowing you down?'), s2 = step(2, 'Where should we reply?'), s3 = step(3, 'How should we start?');
  const pc = chips(pain, 'pains'); s1.appendChild(pc);
  const moreB = document.createElement('button'); moreB.type = 'button'; moreB.className = 'cf-more'; moreB.textContent = `Show ${pain.options.length - 4} more`;
  if (pain.options.length > 4) s1.appendChild(moreB);
  lab(pain).classList.add('cf-hidden'); s1.appendChild(lab(pain));
  s2.append(lab($('input[name=name]', form)), lab($('input[name=company]', form)), lab($('input[name=email]', form)), lab($('input[name=phone]', form)), lab($('input[name=website]', form)));
  s2.insertAdjacentHTML('beforeend', '<div class="cf-nav"><button type="button" class="cf-back">← Back</button><button type="button" class="btn copper cf-next">Next</button></div>');
  const sc = chips(start, 'start'); s3.appendChild(sc); lab(start).classList.add('cf-hidden'); s3.appendChild(lab(start));
  s3.appendChild(lab($('textarea[name=note]', form)));
  const submit = $('button[type=submit]', form), note = $('.cform-note', form);
  s3.insertAdjacentHTML('beforeend', '<div class="cf-nav"><button type="button" class="cf-back">← Back</button></div>');
  $('.cf-nav', s3).appendChild(submit); s3.appendChild(note);
  const head = document.createElement('div'); head.className = 'cf-head';
  head.innerHTML = '<p class="cf-count">Step <b>1</b> of 3</p><div class="cf-bars"><i></i><i></i><i></i></div>';
  form.textContent = ''; form.append(head, s1, s2, s3); form.classList.add('stepped');

  let cur = 1;
  const go = n => {
    cur = n; form.dataset.s = n; $('.cf-count b', head).textContent = n;
    $$('.cf-bars i', head).forEach((b, i) => b.classList.toggle('on', i < n));
    $$('.cf-step', form).forEach(s => { s.hidden = +s.dataset.s !== n; });
    const f = $(`.cf-step[data-s="${n}"] input, .cf-step[data-s="${n}"] .cf-chip`, form); if (f && n > 1) f.focus({ preventScroll: true });
  };
  const pick = (wrap, sel, b) => { $$('.cf-chip', wrap).forEach(c => c.setAttribute('aria-checked', c === b)); sel.value = b.dataset.v; };
  pc.addEventListener('click', e => { const b = e.target.closest('.cf-chip'); if (!b) return; pick(pc, pain, b); setTimeout(() => go(2), 180); });
  sc.addEventListener('click', e => { const b = e.target.closest('.cf-chip'); if (b) pick(sc, start, b); });
  pick(sc, start, $('.cf-chip', sc));
  moreB.addEventListener('click', () => { pc.classList.add('all'); moreB.remove(); });
  $('.cf-next', s2).addEventListener('click', () => { for (const k of ['name', 'email']) { const n = $(`input[name=${k}]`, form); if (!n.value.trim() || !n.checkValidity()) { n.reportValidity(); return; } } go(3); });
  $$('.cf-back', form).forEach(b => b.addEventListener('click', () => go(cur - 1)));
  s2.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); $('.cf-next', s2).click(); } });
  /* a pain picked elsewhere on the page (links with ?pain) still preselects */
  if (pain.value && pain.selectedIndex > 0) { const b = $$('.cf-chip', pc)[pain.selectedIndex]; if (b) b.setAttribute('aria-checked', 'true'); }
  go(1);
})();

/* hand-off line under the hero */
(() => { const h = document.querySelector('.handoff'); if (!h) return;
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { h.classList.add('in'); o.disconnect(); } }), { threshold: .6 }).observe(h); })();
