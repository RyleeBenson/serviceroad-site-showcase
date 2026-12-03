/* "One job, start to finish": seven scroll-scrubbed scenes. Each scene is a pure function of
   its local progress t (0..1), so it plays forward and backward with the scroll. */
(() => {
  const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = n => '$' + n.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const STEPS = [
    { k: 'found', t: 'Get found', pain: 'Someone needs a bin tonight. If they can’t find you, they call the next yard.', fix: 'A fast site that ranks locally and takes a quote request at 10 pm.', href: 'solutions/websites-and-search/' },
    { k: 'intake', t: 'AI intake', pain: 'Texts land on whoever’s phone is closest. Half get answered tomorrow.', fix: 'AI reads it, fills in the job, replies in seconds, and calls you if it’s urgent.', href: 'solutions/ads-and-lead-capture/' },
    { k: 'quote', t: 'Quote & book', pain: 'Quotes wait for someone to call back.', fix: 'The customer sees the price and books the slot. It lands on your calendar.', href: 'solutions/quoting-and-booking/' },
    { k: 'dispatch', t: 'Dispatch', pain: 'Tomorrow’s runs live on a whiteboard and a dozen phone calls.', fix: 'One tap sends every driver their run. The board shows who’s confirmed.', href: 'solutions/dispatch-and-crew-orchestration/' },
    { k: 'proof', t: 'On site & proof', pain: '“It was never delivered.” Now prove it.', fix: 'Photo, signature, time and GPS, attached to the job and sent to the customer.', href: 'solutions/job-proof-and-close-out/' },
    { k: 'invoice', t: 'Invoice & sync', pain: 'Finished jobs wait days to be billed, then get typed in twice.', fix: 'Done becomes an invoice in QuickBooks, sent the same hour.', href: 'solutions/integrations/' },
    { k: 'report', t: 'Morning report', pain: 'You hear about problems when a customer calls angry.', fix: '7 am: yesterday’s numbers and anything stuck, with the fix already drafted.', href: 'solutions/asset-and-job-visibility/' }
  ];

  const phone = (inner, cls = '') => `<div class="ph ${cls}"><div class="ph-notch"></div><div class="ph-scr">${inner}</div></div>`;

  /* ---------- scene markup ---------- */
  const SCENES = {
    found: `
      <div class="sc sc-found">
        <div class="srch"><span class="g">G</span><span class="q" data-type="bin rental near me"></span><span class="caret"></span></div>
        <ul class="serp">
          <li class="r top"><span class="u">northlinerentals.ca</span><b>Bin Rentals · Delivered Tomorrow</b><span>10, 20 &amp; 30-yd roll-offs. Prices online. Book in 60 seconds.</span><em>★ 4.9 · Open now</em></li>
          <li class="r"><span class="u">facebook.com › groups</span><b>Anyone know a bin rental?</b><span>Posted 3 days ago…</span></li>
          <li class="r"><span class="u">yellowpages.ca</span><b>Waste Containers near you</b><span>12 listings</span></li>
        </ul>
        <div class="site">
          <div class="site-bar"><i></i><i></i><i></i><span>northlinerentals.ca</span><b class="speed"><span data-count="98">0</span> speed</b></div>
          <div class="site-body">
            <p class="site-h">Bins on site <span>tomorrow.</span></p>
            <div class="site-form">
              <span class="ff" data-v="20-yd roll-off">Size</span><span class="ff" data-v="Eastgate site">Where</span><span class="ff" data-v="Tue, Nov 10">When</span>
              <span class="sbtn">Get my price</span>
            </div>
            <p class="fok">✓ Request received 10:02 pm · reply sent</p>
          </div>
        </div>
      </div>`,
    intake: `
      <div class="sc sc-intake">
        ${phone(`
          <div class="th-top">Mike · Ridgeline Builders</div>
          <div class="bub in b1">Need a 20 yd bin at the Eastgate site tues morning. Gate code 4471</div>
          <div class="bub typing b2"><i></i><i></i><i></i></div>
          <div class="bub out b3">Got it Mike. Tue Nov 10, 7–9 am is open for a 20-yd at Eastgate lot 14. Reply YES to book.</div>
          <div class="bub in b4">YES</div>
          <div class="bub in b5">also the one at the Westview job is leaking</div>`, 'ph-intake')}
        <div class="aic">
          <div class="aic-h"><span class="spark"></span>AI intake <em>reading message…</em></div>
          <dl>
            <div class="fld"><dt>Customer</dt><dd>Ridgeline Builders <span class="atag">existing account</span></dd></div>
            <div class="fld"><dt>Site</dt><dd>Eastgate, lot 14</dd></div>
            <div class="fld"><dt>Unit</dt><dd>20-yd roll-off</dd></div>
            <div class="fld"><dt>When</dt><dd>Tue Nov 10 · 7–9 am</dd></div>
            <div class="fld"><dt>Notes</dt><dd>Gate code 4471</dd></div>
          </dl>
          <div class="aic-job">Job <b>J-2611</b> created · on tomorrow’s board</div>
          <div class="esc"><span class="ring"></span><div><b>Escalated: “leaking”</b><span>Calling the owner now · Westview, bin #B-118</span></div></div>
          <p class="aic-log">Summary, transcript and every step logged</p>
        </div>
      </div>`,
    quote: `
      <div class="sc sc-quote">
        <div class="qw">
          <p class="qw-k">Book a bin</p>
          <div class="sizes"><span>10-yd</span><span class="sel">20-yd</span><span>30-yd</span></div>
          <div class="days"><span>Mon<b>9</b></span><span class="sel">Tue<b>10</b></span><span>Wed<b>11</b></span><span class="full">Thu<b>12</b></span><span>Fri<b>13</b></span></div>
          <div class="lines">
            <div class="ln"><span>20-yd roll-off · 7 days</span><b>$395.00</b></div>
            <div class="ln"><span>Delivery &amp; pickup · Eastgate</span><b>$85.00</b></div>
            <div class="ln"><span>GST 5%</span><b>$24.00</b></div>
          </div>
          <div class="qtot"><span class="qprice" data-total="504">$0.00</span><span class="qbtn">Book Tue 7–9 am</span></div>
        </div>
        <div class="cal">
          <p class="cal-h">Office calendar · Tue Nov 10</p>
          <div class="slot"><span>6–7</span><div>Yard open</div></div>
          <div class="slot"><span>7–9</span><div class="new"><b>J-2611</b> Eastgate · 20-yd · Ridgeline Builders</div></div>
          <div class="slot"><span>9–11</span><div class="busy">J-2604 Hillcrest swap</div></div>
          <div class="slot"><span>11–1</span><div></div></div>
          <p class="cal-note">✓ Confirmation texted to Mike · deposit received</p>
        </div>
      </div>`,
    dispatch: `
      <div class="sc sc-dispatch">
        <div class="board">
          <div class="board-h"><span>Tomorrow · Tue Nov 10</span><b>8 runs · 31 stops</b></div>
          <div class="send">Send runs to drivers</div>
          <div class="board-count"><span data-n="8">0</span> / 8 confirmed</div>
        </div>
        <svg class="fan" viewBox="0 0 800 300" preserveAspectRatio="none" aria-hidden="true"></svg>
        <div class="crew">
          ${['T1 Marc', 'T2 Jas', 'T3 Kelly', 'T4 Ben', 'T5 Tyler', 'T6 Priya', 'T7 Dev', 'T8 Sam'].map((n, i) => `
          <div class="mini"><div class="mini-scr"><span class="mn">${n}</span><span class="mrun">Run ${i + 1}<br>${[4, 3, 5, 4, 3, 4, 5, 3][i]} stops</span><span class="mok">✓ Confirmed</span></div></div>`).join('')}
        </div>
      </div>`,
    proof: `
      <div class="sc sc-proof">
        ${phone(`
          <div class="cam">
            <svg viewBox="0 0 200 150" class="binsvg" aria-hidden="true"><rect x="0" y="0" width="200" height="150" fill="#1a1b1f"/><path d="M0 118 L200 104 L200 150 L0 150Z" fill="#26272c"/><path d="M38 70 L162 66 L170 112 L30 116Z" fill="#3a3c42" stroke="#B8743F" stroke-width="1.2"/><path d="M38 70 L46 58 L154 55 L162 66" fill="none" stroke="#6E6A64"/><text x="100" y="96" fill="#D9A273" font-size="9" text-anchor="middle" font-family="monospace">B-204 · 20YD</text></svg>
            <span class="vf"></span><span class="flash"></span>
          </div>
          <div class="sig"><svg viewBox="0 0 200 60" aria-hidden="true"><path class="sigp" d="M8 42 C 22 10, 30 52, 42 30 S 60 18, 66 40 S 84 50, 92 26 C 98 14, 104 44, 116 36 S 136 20, 148 34 S 170 44, 190 22"/></svg><span>Dale M. · signed</span></div>
          <div class="stamp">7:46 am · 55.17°N 118.79°W · Truck 4</div>`, 'ph-proof')}
        <div class="pcol">
          <div class="pcard att"><b>J-2611</b><span>Photo · signature · GPS · time</span><em>Attached to job</em></div>
          <div class="bub in pmsg">Northline: your bin was delivered at 7:46 am. Photo and signed ticket: <u>srd.link/j2611</u></div>
        </div>
      </div>`,
    invoice: `
      <div class="sc sc-invoice">
        <div class="inv">
          <div class="inv-h"><b>Invoice INV-4471</b><span>Ridgeline Builders · J-2611</span></div>
          <div class="iln"><span>20-yd roll-off · 7 days</span><b>$395.00</b></div>
          <div class="iln"><span>Delivery &amp; pickup</span><b>$85.00</b></div>
          <div class="iln"><span>GST 5%</span><b>$24.00</b></div>
          <div class="iln tot"><span>Total</span><b>$504.00</b></div>
          <span class="paid">Paid</span>
        </div>
        <div class="flow">
          <div class="fstep s1"><i></i><span>Job marked done by Truck 4</span></div>
          <div class="fstep s2"><i></i><span>Invoice drafted from the job</span></div>
          <div class="fstep s3"><i></i><span>Synced to QuickBooks</span><div class="bar"><span></span></div></div>
          <div class="fstep s4"><i></i><span>Emailed to Mike with the signed ticket</span></div>
          <div class="fstep s5"><i></i><span>e-Transfer received · $504.00</span></div>
        </div>
      </div>`,
    report: `
      <div class="sc sc-report">
        ${phone(`
          <div class="lock"><span class="lt">7:00</span><span class="ld">Wednesday, November 11</span></div>
          <div class="note"><b>Service Road</b><span>Yesterday: 23 jobs done, $14,860 invoiced. 2 things need you.</span></div>`, 'ph-report')}
        <div class="rep">
          <p class="rep-h">Morning report · Tue Nov 10</p>
          <div class="kpis"><div><b data-n="23">0</b><span>jobs done</span></div><div><b data-n="14860" data-money="1">$0</b><span>invoiced</span></div><div><b data-n="98" data-pct="1">0%</b><span>on time</span></div></div>
          <div class="bars">${[38, 52, 46, 61, 58, 72, 80].map(h => `<span style="--h:${h}%"></span>`).join('')}</div>
          <div class="todo t1"><b>2 bins overdue</b><span>Westview, Hillcrest · pickups drafted for Truck 2</span><em>Approve</em></div>
          <div class="todo t2"><b>Quote waiting 2 days</b><span>Birch Hills Ag · follow-up text drafted</span><em>Approve</em></div>
        </div>
      </div>`
  };

  /* ---------- scene animation (pure functions of t) ---------- */
  const show = (el, v, dy = 10) => { if (!el) return; el.style.opacity = v; el.style.transform = `translateY(${(1 - v) * dy}px)`; };
  const typeTo = (el, v) => { const s = el.dataset.type; el.textContent = s.slice(0, Math.round(s.length * v)); };
  const count = (el, v) => {
    const n = +el.dataset.n || +el.dataset.count || +el.dataset.total, x = n * ease(v);
    el.textContent = el.dataset.money ? '$' + Math.round(x).toLocaleString('en-CA') : el.dataset.total ? money(x) : el.dataset.pct ? Math.round(x) + '%' : Math.round(x);
  };
  const ANIM = {
    found(r, t) {
      typeTo(r.q('.q'), seg(t, .04, .26));
      r.qa('.serp .r').forEach((e, i) => show(e, seg(t, .28 + i * .04, .36 + i * .04)));
      r.q('.serp .top').classList.toggle('hl', t > .42);
      const s = seg(t, .48, .64); r.q('.site').style.opacity = s; r.q('.site').style.transform = `translateY(${(1 - ease(s)) * 60}%)`;
      count(r.q('[data-count]'), seg(t, .55, .7));
      r.qa('.ff').forEach((e, i) => e.classList.toggle('on', t > .72 + i * .05));
      r.q('.sbtn').classList.toggle('press', t > .88 && t < .92);
      show(r.q('.fok'), seg(t, .9, .96));
    },
    intake(r, t) {
      // thread scrolls like a real phone: unsent bubbles take no space, newest sits at the bottom
      r.qa('.ph-intake .bub').forEach(b => { b.style.display = parseFloat(b.style.opacity || 0) > 0 ? '' : 'none'; });
      show(r.q('.b1'), seg(t, .03, .08));
      show(r.q('.b2'), seg(t, .09, .12) * (1 - seg(t, .5, .53)));
      r.q('.aic').style.opacity = seg(t, .1, .16);
      r.q('.aic-h em').textContent = t < .44 ? 'reading message…' : 'done in 1.2 s';
      r.qa('.fld').forEach((e, i) => show(e, seg(t, .16 + i * .055, .21 + i * .055), 6));
      show(r.q('.aic-job'), seg(t, .46, .5));
      show(r.q('.b3'), seg(t, .52, .56));
      show(r.q('.b4'), seg(t, .6, .63));
      show(r.q('.b5'), seg(t, .7, .74));
      const e = seg(t, .78, .83); show(r.q('.esc'), e); r.q('.esc').classList.toggle('live', t > .8);
      show(r.q('.aic-log'), seg(t, .88, .94));
      r.qa('.ph-intake .bub').forEach(b => { b.style.display = parseFloat(b.style.opacity || 0) > 0 ? '' : 'none'; });
    },
    quote(r, t) {
      r.q('.sizes .sel').classList.toggle('on', t > .1);
      r.q('.days .sel').classList.toggle('on', t > .2);
      r.qa('.ln').forEach((e, i) => show(e, seg(t, .28 + i * .07, .34 + i * .07), 6));
      count(r.q('.qprice'), seg(t, .3, .55));
      r.q('.qbtn').classList.toggle('press', t > .6 && t < .64);
      r.q('.qbtn').classList.toggle('done', t >= .64);
      const n = r.q('.slot .new'); n.style.opacity = seg(t, .66, .72); n.style.transform = `scale(${.94 + .06 * seg(t, .66, .72)})`;
      show(r.q('.cal-note'), seg(t, .8, .86));
    },
    dispatch(r, t) {
      r.q('.send').classList.toggle('press', t > .14 && t < .18);
      r.q('.send').classList.toggle('sent', t >= .18);
      const paths = r.qa('.fan path');
      paths.forEach((p, i) => { const L = p.getTotalLength ? p.getTotalLength() : 600; p.style.strokeDasharray = L; p.style.strokeDashoffset = L * (1 - seg(t, .2 + i * .015, .36 + i * .015)); });
      r.qa('.mini').forEach((m, i) => {
        m.classList.toggle('lit', t > .3 + i * .025);
        m.classList.toggle('ok', t > .5 + i * .045);
      });
      const done = r.qa('.mini.ok').length; const c = r.q('[data-n]'); c.textContent = done;
      r.q('.board-count').classList.toggle('all', done === 8);
    },
    proof(r, t) {
      r.q('.vf').style.opacity = 1 - seg(t, .26, .3);
      r.q('.flash').style.opacity = seg(t, .24, .27) * (1 - seg(t, .27, .34));
      r.q('.cam').classList.toggle('shot', t > .27);
      const p = r.q('.sigp'), L = 420; p.style.strokeDasharray = L; p.style.strokeDashoffset = L * (1 - seg(t, .36, .6));
      show(r.q('.sig'), seg(t, .32, .36)); show(r.q('.stamp'), seg(t, .62, .67), 4);
      show(r.q('.att'), seg(t, .7, .76)); show(r.q('.pmsg'), seg(t, .82, .88));
    },
    invoice(r, t) {
      r.qa('.fstep').forEach((e, i) => { show(e, seg(t, .05 + i * .16, .1 + i * .16), 6); e.classList.toggle('on', t > .1 + i * .16); });
      r.q('.s3 .bar span').style.transform = `scaleX(${seg(t, .38, .5)})`;
      r.qa('.iln').forEach((e, i) => show(e, seg(t, .2 + i * .05, .25 + i * .05), 4));
      show(r.q('.inv'), seg(t, .16, .22));
      const pd = seg(t, .8, .86); r.q('.paid').style.opacity = pd; r.q('.paid').style.transform = `rotate(-12deg) scale(${1.4 - .4 * pd})`;
    },
    report(r, t) {
      show(r.q('.note'), seg(t, .06, .12));
      r.q('.rep').style.opacity = seg(t, .16, .24); r.q('.rep').style.transform = `translateX(${(1 - ease(seg(t, .16, .26))) * 30}px)`;
      r.qa('.kpis b').forEach(b => count(b, seg(t, .24, .5)));
      r.qa('.bars span').forEach((b, i) => b.style.transform = `scaleY(${seg(t, .3 + i * .03, .42 + i * .03)})`);
      show(r.q('.t1'), seg(t, .58, .64)); show(r.q('.t2'), seg(t, .68, .74));
      r.qa('.todo em').forEach((e, i) => e.classList.toggle('done', t > .84 + i * .05));
    }
  };

  /* ---------- reusable: mount a scene anywhere and loop it on a timer (solution pages) ---------- */
  const fanPaths = () => Array.from({ length: 8 }, (_, i) => `<path d="M400 0 C 400 150, ${50 + i * 100} 120, ${50 + i * 100} 300" />`).join('');
  function mount(host, k) {
    host.innerHTML = `<div class="jscene on" data-k="${k}">${SCENES[k]}</div>`;
    const el = host.firstElementChild, R = { el, k, q: s => el.querySelector(s), qa: s => [...el.querySelectorAll(s)] };
    const fan = el.querySelector('.fan'); if (fan) fan.innerHTML = fanPaths();
    return R;
  }
  window.SRDemo = { STEPS, mount, ANIM };
  $$('[data-demo-loop]').forEach(host => {
    const R = mount(host, host.dataset.demoLoop), dur = 9000; let vis = false, t0 = performance.now();
    new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; if (vis) t0 = performance.now(); }), { threshold: .2 }).observe(host);
    if (reduce) { ANIM[R.k](R, 1); return; }
    (function loop(now) {
      if (vis) { const t = ((now - t0) % (dur + 1600)) / dur; ANIM[R.k](R, Math.min(1, t)); }
      requestAnimationFrame(loop);
    })(performance.now());
  });

  /* ---------- build ---------- */
  const list = $('#jsteps'), scenes = $('#jscenes');
  if (!list || !scenes) return;
  list.innerHTML = STEPS.map((s, i) => `
    <li data-i="${i}"><span class="jn">${String(i + 1).padStart(2, '0')}</span><div><b>${s.t}</b><p class="jp">${s.pain}</p><p class="jf">${s.fix}</p><a class="jl" href="${s.href}">How it works</a></div></li>`).join('');
  scenes.innerHTML = STEPS.map(s => `<div class="jscene" data-k="${s.k}">${SCENES[s.k]}</div>`).join('');
  const roots = $$('.jscene', scenes).map(el => ({ el, k: el.dataset.k, q: s => el.querySelector(s), qa: s => [...el.querySelectorAll(s)] }));

  // dispatch fan: one copper line from the send button to each of the 8 phones
  const fan = $('#jscenes .sc-dispatch .fan');
  if (fan) fan.innerHTML = fanPaths();

  const sec = $('#journey'), items = $$('li', list), label = $('#jstageLabel'), countEl = $('#jstageCount'), rail = $('#jrail');
  const prevB = $('#jprev'), nextB = $('#jnext'), playB = $('#jplay');
  const PLAY = 6500, HOLD = 2600, n = STEPS.length;
  let active = -1, t0 = performance.now(), vis = false, paused = false, pausedAt = 0;
  function goStep(i, user) {
    i = (i + n) % n;
    if (i !== active) {
      active = i;
      items.forEach((li, k) => { li.classList.toggle('on', k === i); li.setAttribute('aria-selected', k === i); });
      roots.forEach((R, k) => R.el.classList.toggle('on', k === i));
      label.textContent = STEPS[i].t; countEl.textContent = `${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
      const li = items[i]; if (user && li && list.scrollWidth > list.clientWidth) list.scrollTo({ left: li.offsetLeft - 16, behavior: 'smooth' });
    }
    t0 = performance.now(); if (paused) pausedAt = t0;
  }
  function frame(now) {
    const el = (paused ? pausedAt : now) - t0;
    const t = reduce ? 1 : Math.min(1, el / PLAY);
    ANIM[roots[active].k](roots[active], t);
    rail.style.transform = `scaleX(${Math.min(1, el / (PLAY + HOLD))})`;
    if (vis && !paused && !reduce && el > PLAY + HOLD) goStep(active + 1);
    requestAnimationFrame(frame);
  }
  items.forEach((li, k) => li.addEventListener('click', e => { if (e.target.closest('a')) return; goStep(k, true); }));
  prevB && prevB.addEventListener('click', () => goStep(active - 1, true));
  nextB && nextB.addEventListener('click', () => goStep(active + 1, true));
  playB && playB.addEventListener('click', () => {
    paused = !paused; const now = performance.now();
    if (paused) pausedAt = now; else t0 += now - pausedAt;
    playB.setAttribute('aria-pressed', paused); playB.textContent = paused ? 'Play' : 'Pause';
  });
  new IntersectionObserver(es => es.forEach(e => {
    const was = vis; vis = e.isIntersecting;
    if (vis && !was) goStep(active < 0 ? 0 : active);   // replay the current scene when it comes back into view
  }), { threshold: .35 }).observe($('#jstage'));
  goStep(0); requestAnimationFrame(frame);
})();
