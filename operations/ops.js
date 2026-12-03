/* Service Road · Operations page. Every screen is real, tappable UI built from one sample company's data. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- sample company ---------- */
  const CO = { name: 'Blackhorn Energy Services', town: 'Drayton Valley' };
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 864e5);
  const fmtDay = d => d.toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });

  const ICON = {
    phone: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    text: '<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.6A8 8 0 1 1 21 12z"/></svg>',
    truck: '<svg viewBox="0 0 24 24"><path d="M3 6h11v9H3zM14 9h4l3 3v3h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>',
    tank: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="9" rx="4.5"/><path d="M6 16v3M18 16v3"/></svg>',
    iron: '<svg viewBox="0 0 24 24"><path d="M4 12h16M8 8v8M16 8v8M4 9v6M20 9v6"/></svg>',
    drum: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="7" ry="2.5"/><path d="M5 5v14c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V5M5 10c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/></svg>',
    wrench: '<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3z"/><path d="M14.7 6.3 17 4"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
  };

  const CREW = {
    DK: { n: 'Dale Kowalchuk', role: 'Vac truck operator', c: 'c1', ph: '780-555-0142', unit: 'V-12', tk: [['H2S Alive'], ['First Aid'], ['Class 1'], ['GD 201'], ['TDG']], hrs: 38 },
    KN: { n: 'Kyle Nguyen', role: 'Swamper', c: 'c2', ph: '780-555-0118', unit: 'V-12', tk: [['H2S Alive'], ['First Aid'], ['WHMIS']], hrs: 36 },
    ML: { n: 'Marc Lavoie', role: 'Pressure truck operator', c: 'c3', ph: '780-555-0163', unit: 'P-04', tk: [['H2S Alive'], ['Class 1'], ['First Aid', 'exp', 'exp. 18 days']], hrs: 44 },
    JM: { n: 'Jess Morin', role: 'Hot shot driver', c: 'c4', ph: '780-555-0129', unit: 'H-07', tk: [['Class 1'], ['TDG'], ['H2S Alive']], hrs: 41 },
    AS: { n: 'Amrit Sandhu', role: 'Pressure truck operator', c: 'c5', ph: '780-555-0186', unit: 'P-02', tk: [['H2S Alive'], ['Class 1'], ['GD 201'], ['CSTS']], hrs: 33 },
    SR: { n: 'Shane Roy', role: 'Vac truck operator', c: 'c6', ph: '780-555-0151', unit: 'V-15', tk: [['H2S Alive'], ['Class 1'], ['First Aid']], hrs: 52 },
    TB: { n: 'Tyler Brandt', role: 'Vac truck operator', c: 'c2', ph: '780-555-0134', unit: 'V-09', tk: [['H2S Alive', 'out', 'expired Nov 2'], ['Class 3']], hrs: 29 },
    RD: { n: 'Ray Dubois', role: 'Shop mechanic', c: 'c1', ph: '780-555-0107', unit: 'Shop', tk: [['Red Seal HD'], ['First Aid']], hrs: 40 }
  };
  const ini = k => `<span class="av ${CREW[k].c}">${k}</span>`;

  const JOBS = {
    'J-2417': { cust: 'Ridgeline Resources', what: 'Vac out flowback tank', lsd: '06-14-049-07W5', near: 'W of Drayton Valley', crew: ['DK', 'KN'], unit: 'V-12', at: '06:30', st: ['ok', 'On site'], afe: 'AFE 24-0193', man: ['Wade Pelletier', '780-555-0177'], gate: '4471', hrs: '3.2 h so far', ticket: 'Open · signs on completion', photos: 3,
      tl: [['06:12', 'Run confirmed by Dale', 1], ['06:31', 'Left yard · V-12', 1], ['07:42', 'On site · GPS + Dale', 1], ['', 'Ticket signed by company man', 0], ['', 'Invoice to Ridgeline AP (their codes)', 0]] },
    'J-2418': { cust: 'Pinecrest Energy', what: 'Pressure test to 3,500 psi', lsd: '11-02-050-09W5', near: 'S of Brazeau', crew: ['ML'], unit: 'P-04', at: '07:00', st: ['go', 'En route'], afe: 'AFE PC-7782', man: ['Gord Hamel', '780-555-0190'], gate: 'call ahead', hrs: '—', ticket: 'Not started', photos: 0,
      tl: [['06:40', 'Run confirmed by Marc', 1], ['07:05', 'Left yard · P-04', 1], ['', 'On site · ETA 08:15', 0]] },
    'J-2419': { cust: 'Wapiti Petroleum', what: 'Hot shot · BOP parts to Rig 23', lsd: '14-22-051-08W5', near: 'NW of Drayton Valley', crew: ['JM'], unit: 'H-07', at: '08:00', st: ['', 'Dispatched'], afe: 'PO 55190', man: ['Rig 23 manager', '780-555-0124'], gate: 'Rig 23 lease road', hrs: '—', ticket: 'Not started', photos: 0,
      tl: [['07:20', 'Parts loaded · 2 crates', 1], ['', 'Leave yard', 0]] },
    'J-2420': { cust: 'Ridgeline Resources', what: 'Haul 400 bbl tank to Edson yard', lsd: '02-30-048-06W5', near: 'Pembina', crew: ['AS'], unit: 'P-02 + T-21', at: '10:30', st: ['', 'Confirmed'], afe: 'AFE 24-0201', man: ['Wade Pelletier', '780-555-0177'], gate: '4471', hrs: '—', ticket: 'Not started', photos: 0,
      tl: [['06:58', 'Run confirmed by Amrit', 1], ['', 'Pick up T-21', 0]] },
    'J-2421': { cust: 'Pinecrest Energy', what: 'Vac · pit cleanout', lsd: '07-11-049-08W5', near: 'W of Drayton Valley', crew: ['TB'], unit: 'V-09', at: '13:00', st: ['warn', 'Needs crew'], afe: 'AFE PC-7790', man: ['Gord Hamel', '780-555-0190'], gate: 'call ahead', hrs: '—', ticket: 'Not started', photos: 0,
      tl: [['Yesterday', 'Booked by phone · Gord', 1], ['', 'Tyler’s H2S Alive expired Nov 2 · reassign', 0]] }
  };

  /* ---------- shared bits: sheet + toast ---------- */
  function shell(host) {
    host.insertAdjacentHTML('beforeend', '<div class="sheet" aria-hidden="true"><div class="scrim"></div><div class="card" role="dialog" aria-modal="true"><div class="grab"></div><div class="sh-top"><h4></h4><button class="x" aria-label="Close">✕</button></div><div class="sh-body"></div></div></div><div class="toast" role="status"><i></i><span></span></div>');
    const sh = $('.sheet', host), t = $('.toast', host);
    const close = () => { sh.classList.remove('open'); sh.setAttribute('aria-hidden', 'true'); };
    $('.scrim', sh).onclick = close; $('.x', sh).onclick = close;
    host.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    let tt;
    return {
      open(title, html) { $('h4', sh).innerHTML = title; $('.sh-body', sh).innerHTML = html; $('.sh-body', sh).scrollTop = 0; sh.classList.add('open'); sh.setAttribute('aria-hidden', 'false'); setTimeout(() => $('.x', sh).focus({ preventScroll: true }), 60); return $('.sh-body', sh); },
      close,
      toast(msg) { $('span', t).textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400); }
    };
  }
  const contactRow = (name, sub, ph) => `<div class="contact"><div class="who"><b>${esc(name)}</b><span>${esc(sub)}</span></div><button class="cbtn alt" data-text="${esc(name)}" aria-label="Text ${esc(name)}">${ICON.text}</button><button class="cbtn" data-call="${esc(name)}" data-ph="${esc(ph)}" aria-label="Call ${esc(name)}">${ICON.phone}</button></div>`;
  function wireContacts(root, ui) {
    $$('[data-call]', root).forEach(b => b.onclick = e => { e.stopPropagation(); ui.toast(`Calling ${b.dataset.call.split(' ')[0]} · ${b.dataset.ph}`); });
    $$('[data-text]', root).forEach(b => b.onclick = e => { e.stopPropagation(); ui.toast(`Text to ${b.dataset.text.split(' ')[0]} opened`); });
  }
  function jobSheet(ui, id) {
    const j = JOBS[id];
    const body = ui.open(`${esc(j.what)}<br><span class="small">${id} · ${esc(j.cust)}</span>`,
      `<span class="pill ${j.st[0]}">${j.st[1]}</span>
       <dl class="kv" style="margin-top:12px">
        <div><dt>LSD</dt><dd>${j.lsd}</dd></div><div><dt>Near</dt><dd>${esc(j.near)}</dd></div>
        <div><dt>Billing</dt><dd>${j.afe}</dd></div><div><dt>Gate</dt><dd>${esc(j.gate)}</dd></div>
        <div><dt>Unit</dt><dd>${j.unit}</dd></div><div><dt>Start</dt><dd>${j.at}</dd></div>
        <div><dt>Hours</dt><dd>${j.hrs}</dd></div><div><dt>Field ticket</dt><dd>${esc(j.ticket)}</dd></div>
       </dl>
       <p class="sh-h">People</p>
       ${j.crew.map(k => contactRow(CREW[k].n, `${CREW[k].role} · ${CREW[k].unit}`, CREW[k].ph)).join('')}
       ${contactRow(j.man[0], `Company man · ${j.cust}`, j.man[1])}
       ${j.photos ? `<p class="sh-h">Photos from site</p><div class="photos"><i data-l="Tank · 07:44"><svg viewBox="0 0 60 60"><rect x="12" y="20" width="36" height="22" rx="11" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M18 42v8M42 42v8" stroke="#fff" stroke-width="2.4"/></svg></i><i data-l="Gauge · 08:10"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="16" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M30 30l8-7" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg></i><i data-l="Lease sign"><svg viewBox="0 0 60 60"><rect x="14" y="14" width="32" height="20" rx="2" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M30 34v16" stroke="#fff" stroke-width="2.4"/></svg></i></div>` : ''}
       <p class="sh-h">Logbook</p>
       <ul class="tl">${j.tl.map(([t, s, d]) => `<li class="${d ? 'done' : ''}"><span>${t || 'Next'}</span>${esc(s)}</li>`).join('')}</ul>`);
    wireContacts(body, ui);
  }
  const jobRow = (id, extra = '') => {
    const j = JOBS[id];
    return `<button class="row" data-job="${id}"><span style="display:flex">${j.crew.map(ini).join('')}</span><span><span class="t">${esc(j.what)}</span><span class="s">${esc(j.cust)} · ${j.lsd}</span></span><span class="r"><span class="pill ${j.st[0]}" data-st="${id}">${j.st[1]}</span><span class="tm">${j.at}</span>${extra}</span></button>`;
  };
  const stack = el => { el.querySelectorAll('.av + .av').forEach(a => a.style.marginLeft = '-10px'); };

  /* ---------- 1. hero board (today, live) ---------- */
  function heroBoard(host) {
    host.innerHTML = `<div class="app">
      <div class="app-top"><div><p class="sub">${CO.name}</p><h3>Today</h3></div><p class="live"><i></i>Live</p></div>
      <div class="seg" role="tablist"><button aria-selected="true">Board</button><button aria-selected="false" tabindex="-1">Map</button><button aria-selected="false" tabindex="-1">Crew</button></div>
      <div class="app-body"><p class="grp"><span>${fmtDay(today)}</span><span>5 jobs · 7 crew</span></p>${Object.keys(JOBS).map(id => jobRow(id)).join('')}
      <p class="grp"><span>Yard</span><span>2 units free</span></p></div></div>`;
    const ui = shell(host); stack(host);
    $$('[data-job]', host).forEach(b => b.onclick = () => jobSheet(ui, b.dataset.job));
    $$('.seg button', host).forEach(b => b.onclick = () => { if (b.textContent !== 'Board') ui.toast(`${b.textContent} view is part of the full system`); });
    // live: statuses arrive from the field
    const steps = [['J-2419', 'go', 'En route'], ['J-2418', 'ok', 'On site'], ['J-2420', 'go', 'En route']];
    const orig = steps.map(([id]) => [...JOBS[id].st]);
    let i = 0, timer = null;
    const set = (id, c, s) => { const p = $(`[data-st="${id}"]`, host); if (!p) return; p.className = `pill ${c} flash`; p.textContent = s; JOBS[id].st = [c, s]; };
    const tick = () => {
      if (i < steps.length) { set(...steps[i]); i++; }
      else { steps.forEach(([id], k) => set(id, ...orig[k])); i = 0; }
    };
    if (!reduce) new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !timer) timer = setInterval(tick, 3200);
      else if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
    }), { threshold: .4 }).observe(host);
  }

  /* ---------- 1b. tomorrow: build + send runs ---------- */
  function tomorrowBoard(host) {
    const runs = [['DK', 'Vac out 2 tanks · Ridgeline', '06:00'], ['ML', 'Pressure test · Pinecrest', '06:30'], ['JM', 'Hot shot to Rig 23 · Wapiti', '07:00'], ['AS', 'Tank swap · Ridgeline', '07:30'], ['TB', 'V-09 service day · Yard', '08:00'], ['SR', 'Pit cleanout · Pinecrest', '09:00']];
    host.innerHTML = `<div class="app">
      <div class="app-top"><div><p class="sub">Dispatch</p><h3>Tomorrow</h3></div><p class="sub" style="margin-bottom:6px">${fmtDay(tomorrow)}</p></div>
      <div class="app-body"><p class="grp"><span>6 runs</span><span data-conf>Not sent</span></p>
      ${runs.map(([k, w, t], i) => `<div class="row" data-r="${i}" style="cursor:default">${ini(k)}<span><span class="t">${CREW[k].n}</span><span class="s">${w}</span></span><span class="r"><span class="pill">Not sent</span><span class="tm">${t}</span></span></div>`).join('')}
      <button class="btn ink" data-send style="width:100%;margin-top:6px;border-radius:14px;min-height:50px">Send tomorrow's runs</button></div></div>`;
    const ui = shell(host);
    const btn = $('[data-send]', host), conf = $('[data-conf]', host);
    let sent = false;
    btn.onclick = async () => {
      if (sent) { // reset
        $$('[data-r] .pill', host).forEach(p => { p.className = 'pill'; p.textContent = 'Not sent'; });
        $$('[data-r] .cbtn', host).forEach(b => b.remove());
        conf.textContent = 'Not sent'; btn.textContent = "Send tomorrow's runs"; btn.classList.toggle('quiet', false); sent = false; return;
      }
      sent = true; btn.disabled = true;
      $$('[data-r] .pill', host).forEach(p => { p.className = 'pill go'; p.textContent = 'Sent'; });
      ui.toast('6 runs sent by text · each driver gets only their own');
      let ok = 0;
      for (const [i] of runs.entries()) {
        await wait(520 + i * 120);
        const row = $(`[data-r="${i}"]`, host), p = $('.pill', row);
        if (runs[i][0] === 'SR') { p.className = 'pill warn'; p.textContent = 'No reply'; $('.r', row).insertAdjacentHTML('beforeend', `<button class="cbtn" data-call="${CREW.SR.n}" data-ph="${CREW.SR.ph}" aria-label="Call Shane" style="width:30px;height:30px">${ICON.phone}</button>`); wireContacts(row, ui); }
        else { p.className = 'pill ok flash'; p.textContent = 'Confirmed'; ok++; }
        conf.textContent = `${ok} of 6 confirmed`;
      }
      btn.disabled = false; btn.textContent = 'Replay'; btn.classList.add('quiet');
    };
  }

  /* ---------- 2. jobs: active / pending / completed ---------- */
  function jobsPanel(host) {
    const pending = [['J-2422', 'Hot shot · valve to 10-04', 'Wapiti Petroleum', 'Waiting on customer PO', 'warn'], ['J-2423', 'Vac · sump cleanout', 'Ridgeline Resources', 'Waiting on unit · V-09 service', 'warn'], ['J-2424', 'Pressure test · tie-in', 'Pinecrest Energy', 'Booked Thu · crew next', '']];
    const done = [['J-2412', 'Vac out flowback', 'Ridgeline Resources', 'Invoiced · $4,180', 'ok'], ['J-2411', 'Tank haul to Edson', 'Pinecrest Energy', 'Signed · not billed', 'warn'], ['J-2409', 'Hot shot · BOP parts', 'Wapiti Petroleum', 'Paid · $1,260', 'ok'], ['J-2398', 'Pressure test', 'Ridgeline Resources', 'Ticket unsigned 3 days', 'bad']];
    host.style.minHeight = '560px';
    host.innerHTML = `<div class="app">
      <div class="app-top"><div><p class="sub">${CO.name}</p><h3>Jobs</h3></div></div>
      <div class="seg" role="tablist"><button role="tab" aria-selected="true" data-t="a">Active <em>5</em></button><button role="tab" aria-selected="false" data-t="p">Pending <em>3</em></button><button role="tab" aria-selected="false" data-t="c">Completed <em>12</em></button></div>
      <div class="app-body" data-list></div></div>`;
    const ui = shell(host), list = $('[data-list]', host);
    const simple = ([id, w, c, s, k]) => `<button class="row" data-simple="${id}"><span class="ic">${ICON.truck}</span><span><span class="t">${w}</span><span class="s">${c} · ${id}</span><span class="pill ${k}" style="margin-top:7px">${s}</span></span><span class="chev" aria-hidden="true">›</span></button>`;
    const show = t => {
      list.innerHTML = t === 'a' ? Object.keys(JOBS).map(id => jobRow(id)).join('')
        : t === 'p' ? pending.map(simple).join('')
        : `<p class="grp"><span>This week</span><span>$31,920 billed</span></p>${done.map(simple).join('')}<p class="small" style="padding:6px">+ 8 more this week</p>`;
      stack(list);
      $$('[data-job]', list).forEach(b => b.onclick = () => jobSheet(ui, b.dataset.job));
      $$('[data-simple]', list).forEach(b => b.onclick = () => {
        const r = [...pending, ...done].find(x => x[0] === b.dataset.simple);
        ui.open(`${esc(r[1])}<br><span class="small">${r[0]} · ${esc(r[2])}</span>`, `<span class="pill ${r[4]}">${esc(r[3])}</span>
          <dl class="kv" style="margin-top:12px"><div><dt>Customer</dt><dd>${esc(r[2])}</dd></div><div><dt>Status</dt><dd>${esc(r[3])}</dd></div><div class="full"><dt>Next step</dt><dd>${r[4] === 'bad' ? 'Reminder drafted to the company man. Approve to send.' : r[4] === 'warn' ? 'Flagged on the morning report until it moves.' : 'Nothing. It’s done and on the record.'}</dd></div></dl>
          <p class="sh-h">Logbook</p><ul class="tl"><li class="done"><span>Booked</span>By phone, logged by dispatch</li><li class="done"><span>Crew</span>Assigned and confirmed by text</li><li class="${r[4] === 'ok' ? 'done' : ''}"><span>Paperwork</span>${esc(r[3])}</li></ul>`);
      });
    };
    $$('.seg button', host).forEach(b => b.onclick = () => { $$('.seg button', host).forEach(x => { x.setAttribute('aria-selected', x === b); }); show(b.dataset.t); });
    show('a');
  }

  /* ---------- 3. crew: suggest + directory ---------- */
  function crewPanel(host) {
    host.style.minHeight = '600px';
    const cand = [['DK', 'Best fit', 'Vac certified · H2S · 9 km away · free at 12:10 · 38 h this week', true], ['SR', 'Can do', 'Vac certified · H2S · 46 km away · 52 h this week, near his limit', true], ['TB', 'Not eligible', 'H2S Alive expired Nov 2', false]];
    const tk = k => `<span class="tickets">${CREW[k].tk.map(([n, c, w]) => `<span class="tk ${c || ''}">${n}${w ? ' · ' + w : ''}</span>`).join('')}</span>`;
    host.innerHTML = `<div class="app">
      <div class="app-top"><div><p class="sub">Suggest crew · J-2421</p><h3>Vac · pit cleanout</h3></div></div>
      <div class="app-body">
        <div class="need"><span class="chip req">Needs: Vac certified</span><span class="chip req">H2S Alive</span><span class="chip req">Today 13:00</span></div>
        ${cand.map(([k, f, w, ok]) => `<div class="row" style="cursor:default;grid-template-columns:auto 1fr">${ini(k)}<span><span class="t" style="display:flex;gap:8px;align-items:center">${CREW[k].n}<span class="fit" style="color:${ok ? (f === 'Best fit' ? 'var(--ok)' : 'var(--muted)') : 'var(--bad)'}">${f}</span></span><span class="why">${w}</span>${ok ? `<span style="display:flex;margin-top:8px"><button class="assign" data-assign="${k}">Assign ${CREW[k].n.split(' ')[0]}</button></span>` : ''}</span></div>`).join('')}
        <p class="grp" style="margin-top:20px"><span>Everyone</span><span>8 people</span></p>
        ${Object.keys(CREW).map((k, i) => `<button class="row" data-person="${k}" ${i > 3 ? 'hidden' : ''}>${ini(k)}<span><span class="t">${CREW[k].n}</span><span class="s">${CREW[k].role} · ${CREW[k].unit}</span>${tk(k)}</span><span class="r"><span class="tm">${CREW[k].hrs} h</span></span></button>`).join('')}
        <button class="more" data-more>Show all 8 people</button>
      </div></div>`;
    const ui = shell(host);
    $('[data-more]', host).onclick = e => { $$('[data-person][hidden]', host).forEach(r => r.hidden = false); e.target.hidden = true; };
    $$('[data-assign]', host).forEach(b => b.onclick = () => {
      $$('[data-assign]', host).forEach(x => { x.disabled = x !== b; x.style.opacity = x === b ? 1 : .35; });
      b.classList.add('done'); b.textContent = 'Assigned · run texted';
      JOBS['J-2421'].crew = [b.dataset.assign]; JOBS['J-2421'].unit = CREW[b.dataset.assign].unit; JOBS['J-2421'].st = ['', 'Confirmed'];
      ui.toast(`${CREW[b.dataset.assign].n.split(' ')[0]} has the run on his phone`);
    });
    $$('[data-person]', host).forEach(b => b.onclick = () => {
      const p = CREW[b.dataset.person];
      const body = ui.open(`${p.n}<br><span class="small">${p.role}</span>`, `${contactRow(p.n, p.ph, p.ph)}
        <dl class="kv"><div><dt>Unit</dt><dd>${p.unit}</dd></div><div><dt>Hours this week</dt><dd>${p.hrs} h</dd></div></dl>
        <p class="sh-h">Tickets &amp; training</p>${tk(b.dataset.person)}
        <p class="sh-h">This week</p><ul class="tl"><li class="done"><span>Mon</span>2 jobs · 10.5 h</li><li class="done"><span>Tue</span>On the board today</li><li><span>Wed</span>Run sent tonight</li></ul>`);
      wireContacts(body, ui);
    });
  }

  /* ---------- 4. yard inventory ---------- */
  function yardPanel(host) {
    const U = [
      ['t', 'V-12', 'Vac truck', 'On J-2417 · 06-14 lease', 'ok', 'On job'], ['t', 'V-09', 'Vac truck', 'Yard · service due in 140 km', 'warn', 'Service due'],
      ['t', 'P-04', 'Pressure truck', 'En route · 11-02 lease', 'go', 'En route'], ['t', '214', 'Pressure truck', 'Shop · PTO leak, parts ordered', 'bad', 'Down'],
      ['t', 'H-07', 'Hot shot', 'On J-2419 · Rig 23', 'ok', 'On job'], ['t', 'P-02', 'Pressure truck', 'Yard · CVIP due Dec 4', 'warn', 'Inspection'],
      ['k', 'T-21', '400 bbl tank', 'Returning to Edson yard', 'go', 'Moving'], ['k', 'T-17', '400 bbl tank', 'Pinecrest 11-02 · rented 12 days', 'ok', 'On rent'], ['k', 'FT-3', 'Float trailer', 'Yard · bay 4', '', 'Available'],
      ['i', 'FV-3', '3" frac valves', '4 of 6 out on rent', '', 'avail', 2 / 6], ['i', 'HS-3', '3" hoses', '18 of 24 out', '', 'avail', 6 / 24],
      ['c', 'MeOH', 'Methanol · 45 gal drums', '6 left · reorder at 8', 'warn', 'stock', 6 / 20, 1], ['c', 'GLY', 'Glycol · drums', '11 left', '', 'stock', 11 / 20], ['c', 'HYD', 'Hydraulic oil · pails', '4 left · reorder at 6', 'warn', 'stock', 4 / 16, 1]
    ];
    const ic = { t: ICON.truck, k: ICON.tank, i: ICON.iron, c: ICON.drum };
    host.innerHTML = `<div class="app">
      <div class="app-top"><div><p class="sub">${CO.town} yard</p><h3>Shop &amp; yard</h3></div><p class="sub" style="margin-bottom:6px">${U.length} items</p></div>
      <div class="chips" role="tablist">${[['t', 'Trucks'], ['k', 'Tanks & trailers'], ['i', 'Rental iron'], ['c', 'Barrels & stock'], ['all', 'Everything']].map(([k, l], i) => `<button class="chip" aria-pressed="${!i}" data-f="${k}">${l}</button>`).join('')}</div>
      <div class="app-body"><div class="units" data-units></div></div></div>`;
    const box = $('[data-units]', host);
    const show = f => {
      box.innerHTML = U.filter(u => f === 'all' || u[0] === f).map(([k, id, n, loc, c, s, frac, low]) => `<div class="unit"><span style="display:flex;justify-content:space-between;align-items:center"><span class="id">${id}</span><span class="ic" style="width:28px;height:28px;border-radius:8px">${ic[k]}</span></span><b>${n}</b><span class="loc">${loc}</span>${frac !== undefined ? `<span class="bar"><i class="${low ? 'low' : ''}" style="width:${Math.round(frac * 100)}%"></i></span>` : `<span class="pill ${c}">${s}</span>`}</div>`).join('');
    };
    $$('[data-f]', host).forEach(b => b.onclick = () => { $$('[data-f]', host).forEach(x => x.setAttribute('aria-pressed', x === b)); show(b.dataset.f); });
    show('t');
  }

  /* ---------- 5. incoming order (AI) ---------- */
  function orderPhone(host) {
    const F = [['Unit', '214 · Pressure truck', 99], ['Status', 'Down · off tomorrow’s board', 97], ['Parts', '2 × steer tire 11R22.5', 93], ['Parts', 'PTO seal kit · part no.?', 64], ['Supplier', 'Valley Truck Parts', 88], ['Needed', 'Today', 90]];
    host.innerHTML = `<div class="app">
      <div class="app-top"><div><p class="sub">Orders</p><h3>Incoming</h3></div><p class="sub" style="margin-bottom:6px">Text · 07:58</p></div>
      <div class="app-body">
        <p class="from">Ray Dubois · Shop</p>
        <div class="msgs"><div class="bub in">214 needs 2 new steer tires and the PTO is leaking again. Down till it’s fixed</div></div>
        <div class="ai" data-ai><div class="ai-h"><span class="spark"></span>Drafted<span class="st" data-st>Reading…</span></div>
          <dl style="margin:8px 0 0">${F.map(([k, v, c]) => `<div class="fld"><dt>${k}</dt><dd>${v}</dd><span class="conf ${c < 80 ? 'lo' : ''}">${c < 80 ? 'Check' : c + '%'}</span></div>`).join('')}</dl>
          <div class="ai-acts"><button class="edit" data-edit>Edit</button><button class="yes" data-yes>Approve order</button></div>
          <ul class="ai-done"><li><b>PO-1182</b> sent to Valley Truck Parts</li><li><b>214</b> marked down, off Wednesday’s board</li><li>Ray asked to confirm the PTO part number</li><li>All of it written to the logbook</li></ul>
        </div>
        <p class="small" style="padding:4px 8px 0;line-height:1.45">Amber means it isn’t sure. It asks Ray for the part number instead of guessing.</p>
      </div></div>`;
    const ui = shell(host), ai = $('[data-ai]', host), st = $('[data-st]', host);
    let played = false;
    const play = async () => {
      if (played) return; played = true;
      for (const f of $$('.fld', ai)) { await wait(380); f.classList.add('in'); }
      st.textContent = '1 to check'; st.style.color = 'var(--warn)';
    };
    $('[data-yes]', host).onclick = () => { ai.classList.add('approved'); st.textContent = 'Approved'; st.style.color = 'var(--ok)'; ui.toast('Order sent. Dispatch sees 214 is down.'); };
    $('[data-edit]', host).onclick = () => ui.toast('Every field is editable before it goes anywhere');
    if (reduce) { $$('.fld', ai).forEach(f => f.classList.add('in')); st.textContent = '1 to check'; }
    else new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { play(); o.disconnect(); } }), { threshold: .5 }).observe(host);
  }

  /* ---------- 6. card spend ---------- */
  function spendPanel(host) {
    const CAT = [['fuel', 'Fuel'], ['food', 'Food'], ['tickets', 'Tickets & training'], ['events', 'Events'], ['parts', 'Parts'], ['lodging', 'Lodging']];
    const P = [
      ['JM', { fuel: 2960, food: 610, lodging: 1240, parts: 330 }],
      ['DK', { fuel: 2410, food: 540, tickets: 395, parts: 1467 }],
      ['ML', { fuel: 2180, food: 470, tickets: 650, lodging: 660 }],
      ['AS', { fuel: 1720, food: 380, parts: 680 }],
      ['TB', { fuel: 1214 }, 'Two fuel charges 4 minutes apart at the Edson cardlock: $412.60 and $412.60. Probably a duplicate.'],
      ['RD', { parts: 3870, tickets: 280 }],
      ['OF', { events: 1950, food: 320 }]
    ];
    const name = k => k === 'OF' ? 'Office · safety banquet' : CREW[k].n;
    const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
    const total = P.reduce((a, p) => a + sum(p[1]), 0);
    const money = n => '$' + n.toLocaleString('en-CA');
    host.innerHTML = `<div class="app">
      <div class="app-top"><div><p class="sub">Company cards · November</p><h3>Spending</h3></div></div>
      <div class="total"><b data-total>${money(total)}</b><span class="small">7 cards · 214 transactions</span></div>
      <div class="legend">${CAT.map(([k, l]) => `<button class="chip" aria-pressed="false" data-c="${k}"><span class="sw c-${k}"></span>${l}</button>`).join('')}</div>
      <div class="app-body">${P.map(([k, o, flag]) => `<div class="spend-row ${flag ? 'flagged' : ''}" data-row="${k}"><div class="top">${k === 'OF' ? '<span class="av c6">OF</span>' : ini(k)}<span><span class="t" style="font-weight:600">${name(k)}</span></span><span class="amt" data-amt="${k}">${money(sum(o))}</span></div><div class="stack">${CAT.filter(([c]) => o[c]).map(([c]) => `<i class="c-${c}" data-cat="${c}" style="width:${(o[c] / sum(o) * 100).toFixed(1)}%"></i>`).join('')}</div>${flag ? `<div class="flag"><b>Flagged.</b> ${flag} <button class="assign" data-ask style="margin-top:8px;display:block;background:var(--bad)">Ask Tyler about it</button></div>` : ''}</div>`).join('')}</div></div>`;
    const ui = shell(host);
    let on = null;
    $$('[data-c]', host).forEach(b => b.onclick = () => {
      on = on === b.dataset.c ? null : b.dataset.c;
      $$('[data-c]', host).forEach(x => x.setAttribute('aria-pressed', x.dataset.c === on));
      $$('[data-cat]', host).forEach(i => i.style.opacity = !on || i.dataset.cat === on ? 1 : .15);
      P.forEach(([k, o]) => { $(`[data-amt="${k}"]`, host).textContent = money(on ? (o[on] || 0) : sum(o)); $(`[data-row="${k}"]`, host).hidden = !!on && !o[on]; });
      $('[data-total]', host).textContent = money(on ? P.reduce((a, p) => a + (p[1][on] || 0), 0) : total);
    });
    $('[data-ask]', host).onclick = e => { e.target.textContent = 'Asked · receipt requested'; e.target.style.background = 'var(--ok)'; ui.toast('Tyler got a text asking about the second charge'); };
  }

  /* ---------- 7. morning report ---------- */
  function reportPhone(host, whenHost) {
    host.innerHTML = `<div class="lockscr"><div class="clock" data-clock>6:00</div><div class="date">${fmtDay(today)}</div>
      <div class="notif" data-n><span class="ai-ico"><svg viewBox="0 0 24 24" fill="#fff"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/></svg></span><div><div class="meta"><span>MORNING REPORT</span><span data-ago>now</span></div><b>${CO.name}</b><p>14 jobs done yesterday · $61,240 billable · 1 thing stuck</p></div></div>
      <div class="rep"><h5>Yesterday</h5><div class="kpis"><div><b>14</b><span>jobs done</span></div><div><b>168 h</b><span>crew hours</span></div><div><b>$18.9k</b><span>not yet billed</span></div></div>
        <div class="stuck"><span class="pill bad">Stuck</span><span>J-2398 ticket unsigned for 3 days. Reminder to Wade drafted. <b>Approve?</b></span></div></div>
      <div class="notif small-n"><span class="ai-ico" style="background:#3F5A6B"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M3 6h11v9H3zM14 9h4l3 3v3h-7"/></svg></span><div><div class="meta"><span>DISPATCH</span><span>9:41 pm</span></div><b>Tomorrow’s runs</b><p>6 sent · 6 confirmed · nothing to chase</p></div></div></div>`;
    const times = ['5:00', '5:30', '6:00', '7:00'];
    whenHost.insertAdjacentHTML('beforeend', times.map(t => `<button class="chip" aria-pressed="${t === '6:00'}" data-t="${t}" style="background:${t === '6:00' ? 'var(--light)' : 'transparent'};color:${t === '6:00' ? 'var(--ink)' : 'var(--light)'};border-color:rgba(255,255,255,.2)">${t} am</button>`).join('') + `<span class="lab" data-every style="margin-left:6px">Every day · to you and Kim</span>`);
    const n = $('[data-n]', host);
    $$('[data-t]', whenHost).forEach(b => b.onclick = async () => {
      $$('[data-t]', whenHost).forEach(x => { const s = x === b; x.setAttribute('aria-pressed', s); x.style.background = s ? 'var(--light)' : 'transparent'; x.style.color = s ? 'var(--ink)' : 'var(--light)'; });
      $('[data-clock]', host).textContent = b.dataset.t;
      if (!reduce) { n.style.transform = 'translateY(-14px)'; n.style.opacity = 0; await wait(260); n.style.transform = ''; n.style.opacity = 1; }
    });
  }

  /* ---------- 8. protected inbox ---------- */
  function mailPanel(host) {
    host.innerHTML = `<div class="app">
      <div class="app-top"><div><p class="sub">dispatch@blackhornenergy.ca</p><h3>Inbox</h3></div><span class="pill ok" style="margin-bottom:6px">Protected</span></div>
      <div class="app-body">
        <button class="mail held" data-m><span class="av" style="background:var(--bad)">!</span><span><span class="t">Valley Truck Parts <span>08:02</span></span><span class="s">Updated banking details · invoice #8812 due today</span><span class="p">Please send today’s payment to our new account below…</span><span class="pill bad" style="margin-top:8px">Held · likely fake invoice</span>
          <span class="why-box"><b>Why it was held</b><ul><li>Sent from <b>valleytruck-parts.co</b>, not your supplier’s real domain, valleytruckparts.ca</li><li>That domain was registered 3 days ago</li><li>It asks you to change bank details and pay today</li></ul>Nobody on your team saw it. Kim can release it if it’s real.</span></span></button>
        <button class="mail" data-ok><span class="av c3">WP</span><span><span class="t">Wade Pelletier <span>07:41</span></span><span class="s">Vac to 06-14 Thursday AM?</span><span class="p">Same tank as last week, should be about 4 hours…</span><span class="pill go" style="margin-top:8px">Order J-2426 drafted</span></span></button>
        <button class="mail" data-ok><span class="av c5">PC</span><span><span class="t">Pinecrest AP <span>Yesterday</span></span><span class="s">Remittance advice · 3 invoices</span><span class="p">Payment for J-2401, J-2403, J-2406 has been released…</span><span class="pill ok" style="margin-top:8px">Matched to 3 invoices</span></span></button>
        <button class="mail" data-ok><span class="av c6">FL</span><span><span class="t">Float <span>Yesterday</span></span><span class="s">Your November statement is ready</span><span class="p">214 transactions, 211 with receipts…</span></span></button>
      </div></div>`;
    const ui = shell(host);
    $('[data-m]', host).onclick = e => e.currentTarget.classList.toggle('open');
    $$('[data-ok]', host).forEach(b => b.onclick = () => ui.toast('Real mail goes straight through, and orders land in the queue'));
  }

  /* ---------- 9. ask anything ---------- */
  function askPanel(host) {
    const QA = [
      ['Why did the Ridgeline job lose money?', ['J-2402 at 06-14 ran <b>9.5 hours against a 6-hour quote</b>. The vac truck waited 3 h 20 min at the gate for a safety orientation nobody had booked, and the wait wasn’t on the ticket the company man signed.', 'Net: <b>−$1,840 on a $4,600 job.</b> Suggestion: put gate-wait time on Ridgeline tickets and book orientations at dispatch.'], ['J-2402', 'Ticket 7781', 'Dale K · timesheet', 'Gate log']],
      ['Who spent the most on fuel this month?', ['<b>Jess Morin, $2,960</b>, mostly hot-shot runs to Fox Creek. That’s 31% more than October, which matches 4 extra Fox Creek runs, so it looks legitimate.', 'Tyler Brandt has one <b>likely duplicate charge of $412.60</b> flagged for review.'], ['Card feed · Nov', 'J-2381 to J-2409', 'Flag #31']],
      ['Which units are due for service?', ['<b>Three.</b> V-09 is 140 km from its 15,000 km service. P-02’s annual CVIP inspection is due Dec 4.', '214 is down in the shop with a PTO leak. Parts were ordered this morning on PO-1182.'], ['V-09 · odometer', 'P-02 · CVIP', 'PO-1182']]
    ];
    host.innerHTML = `<div class="app">
      <div class="app-top"><div><p class="sub">Owner view</p><h3>Ask</h3></div></div>
      <div class="chips">${QA.map(([q], i) => `<button class="chip" aria-pressed="${!i}" data-q="${i}">${q}</button>`).join('')}</div>
      <div class="ask-in"><span class="spark"></span><span class="ask-q" data-q-text></span></div>
      <div class="answer" data-a></div></div>`;
    const a = $('[data-a]', host), qt = $('[data-q-text]', host);
    let run = 0;
    const show = async i => {
      const my = ++run, [q, ps, src] = QA[i];
      qt.textContent = q; a.innerHTML = '';
      for (const p of ps) {
        const el = document.createElement('p'); a.appendChild(el);
        const words = p.split(/(\s+)/);
        if (reduce) { el.innerHTML = p; continue; }
        let html = '';
        for (const w of words) { if (my !== run) return; html += w; el.innerHTML = fixTags(html) + '<span class="caret"></span>'; await wait(18); }
        el.innerHTML = p;
      }
      if (my !== run) return;
      a.insertAdjacentHTML('beforeend', `<div class="src">${src.map(s => `<span>↳ ${s}</span>`).join('')}</div>`);
      requestAnimationFrame(() => $('.src', a).classList.add('on'));
    };
    // close any open <b> while typing
    const fixTags = h => ((h.match(/<b>/g) || []).length > (h.match(/<\/b>/g) || []).length ? h + '</b>' : h);
    $$('[data-q]', host).forEach(b => b.onclick = () => { $$('[data-q]', host).forEach(x => x.setAttribute('aria-pressed', x === b)); show(+b.dataset.q); });
    let started = false;
    const start = () => { if (!started) { started = true; show(0); } };
    if (reduce) start(); else new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { start(); o.disconnect(); } }), { threshold: .5 }).observe(host);
  }

  /* ---------- 10. roles ---------- */
  function rolesPanel(host) {
    const F = [['Customer', 'Ridgeline Resources', 'odc'], ['LSD', '06-14-049-07W5', 'odc'], ['Unit', 'V-12', 'odc'], ['Gate code', '4471', 'odc'], ['Company man', 'Wade · 780-555-0177', 'odc'], ['Bring', '3" hoses ×2, H2S monitor', 'odc'], ['Rate', '$185 / h', 'od'], ['Customer billing', 'AFE 24-0193 · net 45', 'od'], ['Fuel this job', '$212 · Dale’s card', 'o'], ['Margin', '34% · $1,480', 'o']];
    const R = { o: ['Owner', 'Sees everything, including cost and margin.'], d: ['Dispatch', 'Sees the schedule, the customer and billing, but not margin or card spend.'], c: ['Crew', 'Sees where to go, who to call and what to bring. Rates and money never reach his phone.'] };
    host.innerHTML = `<div class="app">
      <div class="app-top"><div><p class="sub">J-2417 · Vac out flowback tank</p><h3>Viewing as</h3></div></div>
      <div class="seg" role="tablist">${Object.entries(R).map(([k, [l]], i) => `<button role="tab" aria-selected="${!i}" data-r="${k}">${l}</button>`).join('')}</div>
      <dl class="kv" data-kv></dl><p class="role-note" data-note></p></div>`;
    const kv = $('[data-kv]', host), note = $('[data-note]', host);
    const show = r => {
      kv.innerHTML = F.map(([k, v, who]) => who.includes(r) ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : `<div class="lock"><dt>${k}</dt><dd>${ICON.lock} Not sent to this phone</dd></div>`).join('');
      note.textContent = R[r][1];
    };
    $$('[data-r]', host).forEach(b => b.onclick = () => { $$('[data-r]', host).forEach(x => x.setAttribute('aria-selected', x === b)); show(b.dataset.r); });
    show('o');
  }

  /* ---------- mount ---------- */
  const mount = { board: heroBoard, board2: tomorrowBoard, jobs: jobsPanel, crew: crewPanel, yard: yardPanel, order: orderPhone, spend: spendPanel, mail: mailPanel, ask: askPanel, roles: rolesPanel };
  $$('[data-ui]').forEach(el => { const f = mount[el.dataset.ui]; if (f) f(el); });
  const rep = $('[data-ui="report"]'), when = $('[data-ui="when"]');
  if (rep && when) reportPhone(rep, when);

  /* reveal on scroll (opacity only, never position-locked) */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  $$('.rv').forEach(el => io.observe(el));
})();
