/* Service Road · front end (v5 Night). Native scroll only; the hero lives in scenes/hero-night.js. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.SR = { clamp, reduce };

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  const SMOOTH = false;  // native scrolling only: nothing on this page takes over the scroll
  if (SMOOTH && !reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const el = document.querySelector(id); if (!el) return;
      e.preventDefault(); lenis.scrollTo(el, { offset: 0 });
    }));
  }
  window.SR.lenis = lenis;

  /* ---------------- scroll loop: nav state, journey route, section hooks ---------------- */
  const nav = $('#nav');
  let lastY = -1;
  function tick() {
    const y = scrollY;
    if (y !== lastY) {
      lastY = y;
      nav.classList.toggle('scrolled', y > 24);
      route();
      if (window.SR.onScroll) window.SR.onScroll();
    }
    requestAnimationFrame(tick);
  }

  /* ---------------- solutions (problem rows) ---------------- */
  /* [problem, solution, what we build, outcome, tools it connects to, journey step to watch (or -1)] in three groups */
  const PAINS = [
    ['“Do you guys even do vac trucks?” We lose work to whoever shows up first on Google.', 'Websites & search', 'A fast, clear site with your services, areas and rates, set up to show up when someone in the Peace Region searches for what you do, with a way to request a quote at 10 pm.', 'Found first, more calls that turn into work', 'Google Business Profile · your site · quote form', 0],
    ['We spent $3,000 on Google Ads last month. Nobody can say if it booked one job.', 'Ad campaigns & lead tracking', 'We set up and run your Google Ads, tag every call, text and form with where it came from, and show what each booked job cost, so you keep what works and stop what doesn’t.', 'Know what every booked job cost', 'Google Ads · call tracking · your CRM', -1],
    ['“Did anyone call back the guy from Clairmont?” Nobody did.', 'AI intake & lead capture', 'One number and one inbox. AI reads every text, call and form, fills in the job, replies in seconds and puts it in front of the right person. “Leaking”, “injury” or “cancel” gets you on the phone.', 'Every request answered and on record', 'Phones · text · web forms · email', 1],
    ['Quotes sit in somebody’s inbox until the customer calls the next company.', 'Quoting & booking', 'Customers pick what they need and when, see what’s available and get a price. Your team gets the lead, the history and an automatic follow-up if they go quiet.', 'Quotes out the same day', 'Your price list · calendar · payments', 2],
    ['“Who’s on the vac truck Thursday?” Only Brent knows, and he’s on holidays.', 'Dispatch & crews', 'One live board for every job, unit and crew. Tomorrow’s runs go to every driver’s phone in one tap, the board shows who’s confirmed, rolling and done, and it won’t let you send someone whose H2S Alive has lapsed.', 'The schedule lives in the system, not in one head', 'Drivers’ phones · GPS · certs on file', 3],
    ['“Did the light tower come back from 06-14?” Somebody drives out to check.', 'Equipment & keys', 'Every unit’s status, who checked it in, engine hours and a photo, on one screen that’s never out of date. Keys are signed out and back in by unit, so “where are the keys to T-14?” has an answer.', 'No more yard walks or 3 a.m. call-arounds', 'GPS · telematics · your unit list', -1],
    ['“Was ticket 3318 ever signed?” It’s been riding around in a truck for two weeks.', 'Field tickets & proof', 'Tickets filled in and signed on the phone at the site, with photos, times and GPS attached. The customer gets their copy before the truck pulls out, in the format their ticket rules ask for.', 'Tickets in the office the day the work is done', 'Drivers’ phones · customer portals · email', 4],
    ['“If the office laptop dies, do we lose every job history we’ve got?”', 'Data, security & infrastructure', 'Hosted in Canada, in your own cloud or on your own hardware, with access by role, an audit trail, nightly backups and monitoring. Nothing lives on one computer.', 'Your records, safe and where you decide', 'Your cloud or ours · backups · audit log', -1],
    ['Every ticket gets typed three times: in the truck, in the office, then into QuickBooks.', 'Invoices & integrations', 'We connect accounting, phones, email and the software you already run, so a signed ticket becomes an invoice in QuickBooks without anyone retyping it.', 'One record per job, everywhere', 'QuickBooks · Jobber · email', 5],
    ['“We billed $1,240. Their rate sheet says $980.” Nobody catches it until they dispute it.', 'Billing checks', 'Every ticket is checked against the customer’s rate sheet or MSA before it’s invoiced. Wrong rates, missing standby, duplicate charges and hours that don’t match the timesheet are flagged for a person to fix.', 'Invoices that don’t come back disputed', 'Rate sheets · tickets · QuickBooks', -1],
    ['You find out about the problem when the customer calls, three days later.', 'Morning report', 'At 7 a.m. you get one page: yesterday’s jobs and revenue, what’s overdue on rent, which tickets aren’t signed, and a drafted fix to approve for each.', 'Problems on your phone before the first coffee', 'Everything above · email · text', 6]
  ];
  const SLUGS = ['websites-and-search', 'ads-and-lead-capture', 'ads-and-lead-capture', 'quoting-and-booking', 'dispatch-and-crew-orchestration', 'asset-and-job-visibility', 'job-proof-and-close-out', 'data-security-and-infrastructure', 'integrations', 'integrations', ''];
  const GROUPS = [['Win work', 0, 4], ['Run work', 4, 8], ['Get paid', 8, 11]];
  window.SR.PAINS = PAINS; window.SR.SLUGS = SLUGS;
  const grp = i => GROUPS.findIndex(g => i >= g[1] && i < g[2]);
  $('#pains').insertAdjacentHTML('beforebegin', `<div class="ptabs" role="tablist" aria-label="What do you need?">${GROUPS.map((g, i) => `<button type="button" role="tab" aria-selected="${!i}" data-g="${i}">${g[0]}<span>${g[2] - g[1]}</span></button>`).join('')}</div>`);
  $('#pains').innerHTML = PAINS.map((p, i) => `
    <li class="pain" data-g="${grp(i)}"${grp(i) ? ' hidden' : ''}><button type="button" aria-expanded="false"><span class="n">${String(i - GROUPS[grp(i)][1] + 1).padStart(2, '0')}</span><span class="q">${p[0]}</span><span class="sol">${p[1]}</span></button>
    <div class="body"><div><div class="inner"><span></span><p>${p[2]}</p><div class="pmeta"><p class="outcome">Outcome<span>${p[3]}</span></p><p class="outcome ptools">Connects to<span>${p[4]}</span></p></div>
    <p class="pact">${p[5] >= 0 ? `<button type="button" class="text-link pwatch" data-step="${p[5]}">Watch it happen</button>` : ''}<a class="text-link more" href="${SLUGS[i] ? `solutions/${SLUGS[i]}/` : '#contact'}">${SLUGS[i] ? 'How it works' : 'Ask us about this'}</a></p></div></div></div></li>`).join('');
  $('.ptabs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('.ptabs button').forEach(o => o.setAttribute('aria-selected', o === b));
    $$('#pains .pain').forEach(li => { li.hidden = li.dataset.g !== b.dataset.g; if (li.hidden) { li.classList.remove('open'); $('button', li).setAttribute('aria-expanded', 'false'); } });
  });
  $('#pains').addEventListener('click', e => {
    const w = e.target.closest('.pwatch'); if (!w) return;
    if (window.SR.walkTo) window.SR.walkTo(+w.dataset.step);
  });
  $$('.pain > button').forEach(b => b.addEventListener('click', () => {
    const li = b.parentElement, open = !li.classList.contains('open');
    li.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
  }));

  /* ---------------- calculator ---------------- */
  const money = n => '$' + Math.round(n).toLocaleString('en-CA');
  function calc() {
    const v = id => Math.max(0, +$(id).value || 0);
    const people = v('#cPeople'), hours = v('#cHours'), wage = v('#cWage'), jobs = v('#cJobs'), value = v('#cValue'), leak = v('#cLeak') / 100;
    const weeks = 48, days = 5;
    const time = people * hours * days * weeks * wage;
    const lost = jobs * weeks * leak * value;
    const back = people * hours * days * weeks * 0.5;
    $('#cLeakOut').textContent = Math.round(leak * 100) + '%';
    $('#cTime').textContent = money(time); $('#cLost').textContent = money(lost);
    $('#cHoursBack').textContent = Math.round(back).toLocaleString('en-CA') + ' h';
    $('#cTotal').textContent = money(time + lost);
  }
  $('#calcForm').addEventListener('input', calc); calc();

  /* ---------------- route line ---------------- */
  const routeEl = $('#route');
  function route() {
    if (!routeEl || routeEl.dataset.pinned) return;
    const r = routeEl.getBoundingClientRect();
    const p = clamp((innerHeight * .85 - r.top) / (innerHeight * .6));
    routeEl.style.setProperty('--draw', 1000 * (1 - p));
  }

  /* ---------------- hurdles ---------------- */
  const HURDLES = [
    ['It’ll cost too much', 'We price by stage, so the first step is small and has to pay for itself before you buy the next one. The calculator above gives a rough idea of what the manual work already costs. Most owners are surprised it’s more than the fix.'],
    ['My crew won’t use another app', 'Then we don’t make them. Drivers get a text with a link, or one screen with one button. If it takes training, we built it wrong. We sit with your crew in the first week and change what gets in their way.'],
    ['We tried software before and it flopped', 'Usually because it asked everyone to change everything at once. We fix one problem on real jobs in two weeks, with your people, before anything else gets built. If it doesn’t help, you’ve lost two weeks, not a year.'],
    ['Where does our data go?', 'Canada by default, or your own cloud or hardware. Access is set by role, every change is logged, backups run daily, and the data and code are yours if we ever part ways.'],
    ['We don’t have an IT person', 'You don’t need one. We host it, monitor it, update it and answer the phone. You get a plain-English monthly summary of what changed and what it did.']
  ];
  const ht = $('#htabs'), hp = $('#hpanel');
  ht.innerHTML = HURDLES.map((h, i) => `<button role="tab" aria-selected="${i === 0}" data-i="${i}">${h[0]}</button>`).join('');
  const showHurdle = i => { $$('#htabs button').forEach((b, k) => b.setAttribute('aria-selected', k === i)); hp.innerHTML = `<p class="hq">“${HURDLES[i][0]}”</p><p>${HURDLES[i][1]}</p>`; };
  ht.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showHurdle(+b.dataset.i); });
  showHurdle(0);

  /* ---------------- FAQ (tabbed) ---------------- */
  const FAQ = {
    'Approach': [
      ['What do you actually build?', 'Whatever sits between a customer reaching out and the invoice getting paid: websites, AI intake, online quoting, dispatch boards, crew apps, job proof, integrations with your accounting and reporting. Most clients start with one piece.'],
      ['Do we have to replace what we already use?', 'No. We keep what works and connect it. Accounting, phones, email and existing software usually stay. We replace only the pieces causing the pain.'],
      ['How long until something is live?', 'The first piece is usually working on real jobs within two to four weeks. Bigger systems go in stage by stage, with no switchover weekend.']
    ],
    'AI': [
      ['Will AI talk to my customers?', 'Only if you want it to, and only within rules you set. It can answer after hours, confirm details and book from your real availability. Anything sensitive, like pricing changes, complaints or safety, comes to a person.'],
      ['What if it gets something wrong?', 'Every AI step is logged with what it read and what it did, and anything with money or a customer on the line waits for approval until you trust it. You can switch any automation off in one place.'],
      ['Is our data used to train AI?', 'No. We use providers and settings that don’t train on your data, and we host your records in Canada.']
    ],
    'Cost': [
      ['How do you price it?', 'After a discovery call we send a route map with each stage priced separately, so you can start small. Hosting and support is a monthly fee you can cancel.'],
      ['Are there per-user fees?', 'No. Adding a driver or a dispatcher doesn’t change your bill.'],
      ['What does the two-week proof cost?', 'It’s quoted up front as a fixed price and credited toward the next stage if you go ahead.']
    ],
    'Data & security': [
      ['Who owns the code and the data?', 'You do. Everything is documented and handed over, and your data is hosted where you choose, in Canada by default.'],
      ['Who can see what?', 'Access is set by role: drivers see their jobs, the office sees the board, owners see everything. Every change is logged with who made it.']
    ],
    'Support': [
      ['Who do I call when something breaks?', 'Us. You get a direct line, not a ticket queue, and we monitor the system so we often know before you do.'],
      ['Who is this for?', 'Operations of any size whose work runs through trucks, crews and phone calls: equipment rental, oilfield and energy services, trades, hauling, property services and agriculture.']
    ]
  };
  const ft = $('#ftabs'), fl = $('#faqList'), fkeys = Object.keys(FAQ);
  ft.innerHTML = fkeys.map((k, i) => `<button role="tab" aria-selected="${i === 0}" data-k="${k}">${k}</button>`).join('');
  const showFaq = k => { $$('#ftabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.k === k)); fl.innerHTML = FAQ[k].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join(''); };
  ft.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showFaq(b.dataset.k); });
  showFaq(fkeys[0]);

  /* ---------------- contact form: posts to /api/quote, falls back to email ---------------- */
  $('#cpain').innerHTML = PAINS.map(p => `<option>${p[0]}</option>`).join('') + '<option>Something else</option>';
  const API = location.hostname === 'localhost' ? 'http://localhost:8797/api/quote' : '/api/quote';
  const formStarted = Date.now();
  $('#cform').addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.target, f = new FormData(form), g = k => (f.get(k) || '').toString().trim();
    const btn = form.querySelector('button[type=submit]'), note = form.querySelector('.cform-note');
    const mail = () => `mailto:hello@example.com?subject=${encodeURIComponent('Discovery call: ' + (g('company') || g('name')))}&body=${encodeURIComponent(`Name: ${g('name')}\nCompany: ${g('company')}\nPhone: ${g('phone')}\nWhat's slowing us down: ${g('pain')}\nHow to start: ${g('start')}\n\n${g('note')}`)}`;
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      const res = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
        kind: 'call', pain: g('pain'), start: g('start'), notes: g('note'), website: g('website'),
        contact: { name: g('name'), company: g('company'), email: g('email'), phone: g('phone'), prefer: g('phone') ? 'phone' : 'email' },
        page: location.pathname, referrer: document.referrer.slice(0, 300), elapsed: Date.now() - formStarted }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.ref) throw new Error(j.error || 'failed');
      form.innerHTML = `<div class="cf-done"><p class="cf-q">Got it, ${g('name').split(' ')[0].replace(/[<>&"]/g, '')}.</p><p>We’ll reply the same business day with a time for a 30-minute call. Your reference is <b>${j.ref}</b>.</p><p><a href="quote/">Want a price range in the meantime? →</a></p></div>`;
    } catch {
      btn.disabled = false; btn.textContent = 'Send to Service Road';
      note.innerHTML = `That didn’t go through. <a href="${mail()}">Send it by email instead</a>.`;
    }
  });

  /* ---------------- reveals, copy, boot ---------------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 0.08 + 's'; io.observe(el); });
  $('#copyEmail').addEventListener('click', async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText($('#email').textContent); b.textContent = 'Copied'; }
    catch { const r = document.createRange(); r.selectNodeContents($('#email')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); b.textContent = 'Selected'; }
    setTimeout(() => b.textContent = 'Copy', 1600);
  });
  requestAnimationFrame(tick);
})();
