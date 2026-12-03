/* "One job, start to finish": seven short films on the scene kit, one per step.
   Each film shows one job (Ridgeline Builders, 20-yd bin, Eastgate lot 14) moving one step further. */
(() => {
  const SIZE = { land: [1200, 640], port: [420, 760] };
  const phone = (cls, inner) => `<section class="jx-ph card ${cls}"><div class="jx-notch"></div><div class="jx-scr">${inner}</div></section>`;
  const win = (cls, title, inner, right = '') => `<section class="jx-win card ${cls}"><header class="wh"><i></i><i></i><i></i><b>${title}</b>${right}</header><div class="jx-wb">${inner}</div></section>`;
  const cursor = '<span class="jx-cur"></span>';
  /* common helpers inside build */
  function kit(k) {
    const { q, qa, rect, tl, mode, pad, camTo, fitZoom, st } = k;
    const port = mode === 'port';
    const full = { x: 0, y: 0, w: st.offsetWidth, h: st.offsetHeight };
    const Z = (r, m = 1.5) => fitZoom(pad(r, port ? 10 : 24), m);
    const focus = (el, at, m = 1.5, d = .8) => { const r = rect(el); camTo(r, Z(r, m), at, d); };
    const wide = (at, d = .9) => camTo(full, 1, at, d);
    const pop = (sel, at, o = {}) => tl.fromTo(typeof sel === 'string' ? qa(sel) : sel, { opacity: 0, y: o.y ?? 10, scale: o.s ?? 1 }, { opacity: 1, y: 0, scale: 1, duration: o.d ?? .45, stagger: o.st ?? .08, ease: o.e ?? 'expo.out' }, at);
    const click = (cur, target, at) => {
      const r = rect(target);
      tl.to(cur, { opacity: 1, duration: .2 }, at)
        .to(cur, { x: r.x + r.w * .55, y: r.y + r.h * .55, duration: .6, ease: 'power3.inOut' }, at)
        .to(cur, { scale: .8, duration: .09, yoyo: true, repeat: 1 }, at + .62)
        .fromTo(target, { scale: 1 }, { scale: .95, duration: .09, yoyo: true, repeat: 1, immediateRender: false }, at + .62);
      return at + .8;
    };
    /* landscape: a device starts centre stage, then slides to its place when the next screen arrives */
    const slide = (el, at) => {
      if (port) return; const r = rect(el); const dx = full.w / 2 - (r.x + r.w / 2);
      gsap.set(el, { x: dx }); tl.to(el, { x: 0, duration: .9, ease: 'power3.inOut' }, at);
    };
    /* phone: every device fills the stage and only one shows at a time; cut() swaps them. No camera moves. */
    const cam = st.querySelector('.k-cam');
    const devs = port && !cam.classList.contains('dx') ? [...cam.children].filter(c => c.classList.contains('card')) : [];
    devs.forEach((d, i) => {
      d.classList.add('pz'); const r = rect(d);
      d.style.top = Math.max(8, (full.h - r.h) / 2 / 1.4) + 'px';
      if (i) gsap.set(d, { opacity: 0 });
    });
    const cut = (el, at) => {
      if (!devs.length) return; const d = el.closest('.pz');
      tl.to(devs.filter(o => o !== d), { opacity: 0, duration: .2 }, at).to(d, { opacity: 1, duration: .25 }, at + .08);
    };
    if (devs.length) return { port, full, Z, focus: () => {}, wide: () => {}, pop, click, slide, cut };
    return { port, full, Z, focus, wide, pop, click, slide, cut };
  }
  const hide = (els) => gsap.set(els, { opacity: 0 });

  const S = {};

  /* 1 · Get found */
  S.found = {
    beats: [
      { ph: 'a', text: '10:02 pm. Someone searches “bin rental near me”.' },
      { ph: 'a', text: 'Your site loads in under a second.' },
      { ph: 'a', text: 'Three questions, then a price.' },
      { ph: 'a', text: 'Request in. A reply goes out before they close the tab.' }
    ],
    html: () => `<div class="k-cam jx">
      <svg class="flows" aria-hidden="true"></svg>
      ${phone('p-l', `<div class="jx-srch"><span class="jx-g">G</span><span class="sq" data-text="bin rental near me"></span><i class="caret"></i></div>
        <ul class="jx-serp"><li class="jx-r jx-top"><span class="jx-u">northlinerentals.ca</span><b>Bin Rentals · Delivered Tomorrow</b><span>10, 20 &amp; 30-yd. Prices online. Book in 60 s.</span><em>★ 4.9 · Open now</em></li>
        <li class="jx-r"><span class="jx-u">facebook.com › groups</span><b>Anyone know a bin rental?</b><span>Posted 3 days ago…</span></li>
        <li class="jx-r"><span class="jx-u">yellowpages.ca</span><b>Waste containers near you</b><span>12 listings</span></li></ul>`)}
      ${win('w-r', 'northlinerentals.ca', `<div class="jx-hero"><p class="hk">Northline Rentals</p><p class="hh">Bins on site <span>tomorrow.</span></p></div>
        <div class="jx-form"><p class="jx-ff"><label>Size</label><span data-text="20-yd roll-off"></span></p><p class="jx-ff"><label>Where</label><span data-text="Eastgate, lot 14"></span></p><p class="jx-ff"><label>When</label><span data-text="Tue Nov 10, morning"></span></p>
        <div class="price"><span>Your price</span><b class="pv">$0.00</b><em>incl. delivery, pickup, GST</em></div><span class="go">Request this bin</span></div>
        <p class="okk">✓ Request received 10:02 pm · text reply sent</p>`, '<span class="jx-speed"><b class="sp">0</b> speed</span>')}
      ${cursor}</div>`,
    build(k) {
      const { q, qa, tl, rect, type, count, flow, drawFlow } = k; const x = kit(k);
      hide([...qa('.jx-serp .jx-r'), ...qa('.jx-form > *'), q('.okk'), q('.w-r'), q('.jx-cur')]);
      const P = rect(q('.p-l')), W = rect(q('.w-r')), top = rect(q('.jx-serp .jx-top'));
      const f = flow({ x: top.x + top.w, y: top.y + top.h / 2 }, x.port ? { x: W.x + W.w / 2, y: W.y } : { x: W.x, y: W.y + 60 }, { bend: x.port ? 'v' : 'h' });
      gsap.set(q('.jx-cur'), { x: P.x + P.w * .6 + (x.port ? 0 : x.full.w / 2 - (P.x + P.w / 2)), y: P.y + P.h * .9 });
      tl.addLabel('b0', 0); x.slide(q('.p-l'), 3.3);
      type(q('.sq'), .3, 16);
      x.pop('.jx-serp .jx-r', 1.6, { st: .15 });
      tl.to(q('.jx-serp .jx-top'), { boxShadow: '0 0 0 1.5px rgba(217,162,115,.9)', duration: .3 }, 2.4);
      x.click(q('.jx-cur'), q('.jx-serp .jx-top'), 2.6);
      tl.addLabel('b1', 3.6); x.wide(3.4);
      drawFlow(f, 3.5);
      x.cut(q('.w-r'), 3.6); x.pop([q('.w-r')], 3.7, { s: .97 });
      count(q('.sp'), 0, 98, 3.9, 1);
      tl.to(q('.jx-cur'), { opacity: 0, duration: .2 }, 4.2);
      tl.addLabel('b2', 5.4); x.focus(q('.w-r .jx-form'), 5.3, 1.45);
      qa('.jx-ff').forEach((ff, i) => { x.pop([ff], 5.6 + i * .7); type(ff.querySelector('span'), 5.8 + i * .7, 28); });
      x.pop([q('.price')], 7.9);
      count(q('.pv'), 0, 504, 8.0, .9, n => '$' + n.toFixed(2));
      x.pop([q('.go')], 8.3);
      tl.addLabel('b3', 9.3);
      tl.fromTo(q('.go'), { scale: 1 }, { scale: .95, yoyo: true, repeat: 1, duration: .1, immediateRender: false }, 9.4);
      x.pop([q('.okk')], 9.7);
      x.wide(10.0);
      tl.to({}, { duration: 2.4 }, 10.6);
    }
  };

  /* 2 · AI intake */
  S.intake = {
    beats: [
      { ph: 'a', text: 'A text arrives. AI reads it in seconds.' },
      { ph: 'a', text: 'It isn’t sure of the gate code, so it asks.' },
      { ph: 'a', text: '“Leaking” trips the escalation rule you set. Your phone rings.' },
      { ph: 'a', text: 'Every message, summary and step is logged.' }
    ],
    html: () => `<div class="k-cam jx">
      <svg class="flows" aria-hidden="true"></svg>
      ${phone('p-l', `<header class="th"><b>Mike · Ridgeline</b></header><div class="jx-msgs">
        <p class="bub in m1">Need a 20 yd bin at the Eastgate site tues morning. Gate code 4471 I think</p>
        <p class="bub out m2">Got it, Mike. Tue Nov 10, 7–9 am at Eastgate lot 14. Gate 4471, right?</p>
        <p class="bub in m3">Yes</p>
        <p class="bub in m4">also the one at Westview is leaking</p></div>`)}
      <section class="jx-ai card"><header class="ah"><span class="jx-spark"></span>AI intake<em class="as">Reading…</em></header>
        <dl class="af"><div class="jx-r"><dt>Customer</dt><dd>Ridgeline Builders</dd><span class="chip cu">97%</span></div>
        <div class="jx-r"><dt>Unit</dt><dd>20-yd roll-off</dd><span class="chip cu">95%</span></div>
        <div class="jx-r"><dt>When</dt><dd>Tue Nov 10 · 7–9 am</dd><span class="chip cu">93%</span></div>
        <div class="jx-r jx-g"><dt>Gate</dt><dd>4471</dd><span class="cw"><span class="chip amber q">62% · ask</span><span class="chip ok k">Confirmed</span></span></div></dl>
        <p class="job">Job <b>J-2611</b> drafted · waiting for a booking</p>
        <div class="jx-esc"><span class="jx-ring"></span><div><b>Rule: “leaking” → call the owner</b><span>Westview · bin B-118</span></div></div>
        <ol class="log"><li>6:41 Text received</li><li>6:41 Fields read · 1 asked</li><li>6:42 Escalated · owner called</li></ol></section>
      <section class="jx-own card"><p class="oc">Incoming call</p><b>Service Road · Escalation</b><span>Westview bin B-118 is leaking</span><div class="rg"><i></i><i></i></div></section>
    </div>`,
    build(k) {
      const { q, qa, tl, rect, flow, drawFlow } = k; const x = kit(k);
      hide([...qa('.jx-msgs .bub'), ...qa('.af .jx-r'), q('.job'), q('.jx-esc'), q('.log'), q('.jx-own'), q('.cw .k')]);
      const P = rect(q('.p-l')), A = rect(q('.jx-ai')), O = rect(q('.jx-own'));
      const f1 = flow(x.port ? { x: P.x + P.w / 2, y: P.y + P.h } : { x: P.x + P.w, y: P.y + 120 }, x.port ? { x: A.x + A.w / 2, y: A.y } : { x: A.x, y: A.y + 60 }, { bend: x.port ? 'v' : 'h' });
      const f2 = flow(x.port ? { x: A.x + A.w / 2, y: A.y + A.h } : { x: A.x + A.w, y: A.y + A.h * .7 }, x.port ? { x: O.x + O.w / 2, y: O.y } : { x: O.x, y: O.y + O.h / 2 }, { bend: x.port ? 'v' : 'h' });
      tl.addLabel('b0', 0); x.focus(q('.p-l'), 0, 1.3, 0);
      x.pop('.m1', .4);
      x.wide(1.4); drawFlow(f1, 1.6); x.cut(q('.jx-ai'), 1.7);
      x.pop('.af .jx-r', 2.0, { st: .3, y: 0 });
      tl.to(q('.as'), { color: '#E3A33B', duration: .2 }, 3.3).set(q('.as'), { textContent: 'Needs a check' }, 3.3);
      tl.addLabel('b1', 3.9);
      x.cut(q('.p-l'), 3.8); x.pop('.m2', 4.0); x.pop('.m3', 5.0); x.cut(q('.jx-ai'), 5.3);
      tl.to(q('.cw .q'), { opacity: 0, duration: .2 }, 5.4).fromTo(q('.cw .k'), { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(2)' }, 5.45)
        .set(q('.as'), { textContent: 'Ready', color: '#7FB28A' }, 5.5);
      x.pop([q('.job')], 5.7);
      tl.addLabel('b2', 6.8);
      x.cut(q('.p-l'), 6.7); x.pop('.m4', 6.9); x.cut(q('.jx-ai'), 7.5);
      x.pop([q('.jx-esc')], 7.6, { s: .96 });
      tl.fromTo(q('.jx-esc .jx-ring'), { scale: 1 }, { scale: 1.5, duration: .25, yoyo: true, repeat: 5, immediateRender: false }, 7.7);
      drawFlow(f2, 8.0);
      x.pop([q('.jx-own')], 8.4, { s: .95 });
      x.cut(q('.jx-own'), 8.4);
      tl.fromTo(qa('.rg i'), { scale: .6, opacity: .8 }, { scale: 2, opacity: 0, duration: .9, stagger: .3, repeat: 2 }, 8.6);
      tl.addLabel('b3', 10.4); x.wide(10.2); x.cut(q('.jx-ai'), 10.3);
      x.pop([q('.log')], 10.6);
      tl.to({}, { duration: 2.4 }, 11.2);
    }
  };

  /* 3 · Quote & book */
  S.quote = {
    beats: [
      { ph: 'a', text: 'Mike picks a size and a day. The price is right there.' },
      { ph: 'a', text: 'One tap books it, deposit included.' },
      { ph: 'a', text: 'It lands on the office calendar. Nobody called anybody.' }
    ],
    html: () => `<div class="k-cam jx">
      <svg class="flows" aria-hidden="true"></svg>
      ${phone('p-l', `<p class="qk">Book a bin · Northline</p>
        <div class="jx-sizes"><span>10-yd</span><span class="s20">20-yd</span><span>30-yd</span></div>
        <div class="jx-days"><span>Mon<b>9</b></span><span class="d10">Tue<b>10</b></span><span>Wed<b>11</b></span><span class="jx-full">Thu<b>12</b></span></div>
        <div class="jx-lines"><p><span>20-yd roll-off · 7 days</span><b>$395.00</b></p><p><span>Delivery &amp; pickup</span><b>$85.00</b></p><p><span>GST 5%</span><b>$24.00</b></p></div>
        <div class="jx-tot"><span>Total</span><b class="tv">$0.00</b></div><span class="book">Book Tue 7–9 am</span><span class="booked">Booked ✓ · deposit paid</span>`)}
      ${win('w-r', 'Office calendar · Tue Nov 10', `<div class="jx-cal">
        <p class="sl"><span>6–7</span><i>Yard open</i></p><p class="sl"><span>7–9</span><i class="jx-new"><b>J-2611</b> Eastgate lot 14 · 20-yd · Ridgeline</i></p>
        <p class="sl"><span>9–11</span><i class="jx-busy">J-2604 Hillcrest swap</i></p><p class="sl"><span>11–1</span><i class="jx-busy">J-2607 Westview pickup</i></p><p class="sl"><span>1–3</span><i></i></p></div>
        <p class="cn">✓ Confirmation texted to Mike · deposit $100 received</p>`)}
      ${cursor}</div>`,
    build(k) {
      const { q, qa, tl, rect, count, flow, drawFlow } = k; const x = kit(k);
      hide([...qa('.jx-lines p'), q('.jx-tot'), q('.book'), q('.booked'), q('.jx-cal .jx-new'), q('.cn'), q('.jx-cur')]);
      const P = rect(q('.p-l')), N = rect(q('.jx-cal .jx-new'));
      const f = flow(x.port ? { x: P.x + P.w / 2, y: P.y + P.h } : { x: P.x + P.w, y: P.y + P.h * .8 }, x.port ? { x: N.x + N.w / 2, y: N.y } : { x: N.x, y: N.y + N.h / 2 }, { bend: x.port ? 'v' : 'h' });
      const dxq = x.port ? 0 : x.full.w / 2 - (P.x + P.w / 2);
      gsap.set(q('.p-l'), { x: dxq }); gsap.set(q('.w-r'), { opacity: 0 });
      gsap.set(q('.jx-cur'), { x: P.x + P.w * .8 + dxq, y: P.y + P.h * .95 });
      tl.addLabel('b0', 0);
      let t = x.click(q('.jx-cur'), q('.s20'), .4); tl.set(q('.s20'), { attr: { class: 's20 sel' } }, t - .1);
      t = x.click(q('.jx-cur'), q('.d10'), t + .1); tl.set(q('.d10'), { attr: { class: 'd10 sel' } }, t - .1);
      x.pop('.jx-lines p', t, { st: .15 }); x.pop([q('.jx-tot')], t + .5);
      count(q('.tv'), 0, 504, t + .5, .9, n => '$' + n.toFixed(2));
      x.pop([q('.book')], t + 1);
      tl.addLabel('b1', t + 1.6);
      t = x.click(q('.jx-cur'), q('.book'), t + 1.7);
      tl.to(q('.book'), { opacity: 0, duration: .2 }, t).fromTo(q('.booked'), { opacity: 0, scale: .9 }, { opacity: 1, scale: 1, duration: .35, ease: 'back.out(2)' }, t)
        .to(q('.jx-cur'), { opacity: 0, duration: .2 }, t + .3);
      tl.addLabel('b2', t + 1); x.wide(t + .9);
      tl.to(q('.p-l'), { x: 0, duration: .9, ease: 'power3.inOut' }, t + .8)
        .fromTo(q('.w-r'), { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: .6, ease: 'expo.out' }, t + 1.2);
      drawFlow(f, t + 1.4);
      tl.fromTo(q('.jx-cal .jx-new'), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: .5, ease: 'expo.out' }, t + 1.7);
      x.cut(q('.w-r'), t + 1.1);
      x.pop([q('.cn')], t + 2.3);
      tl.to({}, { duration: 2.4 }, t + 2.8);
    }
  };

  /* 4 · Dispatch: the board on the left, one driver's phone on the right. No connector lines:
     the state lives in the rows, which step Planned → Sent → Seen → Confirmed. */
  const CREW = ['Marc', 'Jas', 'Kelly', 'Ben', 'Tyler', 'Priya', 'Dev', 'Sam'];
  const STOPS = [4, 3, 5, 4, 3, 4, 5, 3];
  const msgs = (who, a, b) => `<div class="dx-pl ${who}"><p class="dx-ph"><i>SR</i><b>Service Road Dispatch</b><span>Text message · 6:00 pm</span></p>
      <p class="bub in m1">${a}</p><p class="bub out m2">Y</p><p class="bub in m3">${b}</p></div>`;
  S.dispatch = {
    beats: [
      { ph: 'a', text: 'Tomorrow’s eight runs, planned on one board.' },
      { ph: 'a', text: 'One tap texts every driver their run.' },
      { ph: 'a', text: 'Drivers confirm by replying. No app to install.' },
      { ph: 'a', text: 'Tyler hasn’t answered. The board flags it.' },
      { ph: 'a', text: 'It suggests a fix. You approve. Sam confirms.' }
    ],
    html: () => `<div class="k-cam jx dx">
      ${win('w-b', 'Dispatch · Tue Nov 10', `<div class="bh"><p><b>8 runs</b> · 31 stops</p><p class="cnt"><b class="dc">0</b> of 8 confirmed</p><span class="jx-send">Send runs</span></div>
        <ol class="dx-rows">${CREW.map((n, i) => `<li class="dx-r r${i}"><b class="dn">${n}</b><span class="dr">Run ${i + 1}</span><span class="ds">${STOPS[i]} stops</span><span class="st plan">Planned</span></li>`).join('')}</ol>
        <div class="flag"><p><b>Give Run 5 to Sam?</b> He finishes 10 min from Tyler’s first stop.</p><span class="ap">Approve</span></div>`)}
      ${phone('p-d', msgs('marc', '<b>Marc, tomorrow is Run 1.</b><br>4 stops. First: Eastgate lot 14 at 7:00 am, gate code 4471.<br>Reply Y to confirm.', 'Confirmed. See you at 7.')
        + msgs('sam', '<b>Sam, can you take Run 5 too?</b><br>3 stops, starting 10 min from your last one.<br>Reply Y to take it.', 'Run 5 is yours. Thanks, Sam.'))}
      ${cursor}</div>`,
    build(k) {
      const { q, qa, tl, rect, count } = k; const x = kit(k);
      const rows = qa('.dx-r'), board = q('.w-b'), ph = q('.p-d'), cur = q('.jx-cur');
      const marc = q('.dx-pl.marc'), sam = q('.dx-pl.sam');
      /* a row's status changes: swap the word and colour, with one short flash */
      const state = (i, cls, text, at) => {
        const s = rows[i].querySelector('.st');
        tl.set(s, { attr: { class: 'st ' + cls }, textContent: text }, at).fromTo(s, { opacity: .3 }, { opacity: 1, duration: .2, immediateRender: false }, at);
      };
      /* phone screens: landscape shows board and phone side by side; portrait cuts between them */
      const cut = (toPhone, at) => {
        if (!x.port) return;
        tl.to(board, { opacity: toPhone ? 0 : 1, duration: .25 }, at).to(ph, { opacity: toPhone ? 1 : 0, duration: .25 }, at);
      };
      hide([q('.flag'), cur, sam, ...qa('.dx-pl .bub')]);
      gsap.set(ph, { opacity: x.port ? 0 : .35 });
      const send = rect(q('.jx-send'));
      gsap.set(cur, { x: send.x - 90, y: send.y + 90 });

      tl.addLabel('b0', 0);
      tl.fromTo(rows, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .4, stagger: .06, ease: 'expo.out' }, .2);

      tl.addLabel('b1', 1.8);
      let t = x.click(cur, q('.jx-send'), 1.8);
      tl.to(cur, { opacity: 0, duration: .2 }, t + .1)
        .set(q('.jx-send'), { attr: { class: 'jx-send sent' }, textContent: 'Sent 6:00 pm' }, t);
      rows.forEach((r, i) => state(i, 'sent', 'Sent', t + .15 + i * .12));
      t += 1.4;
      if (!x.port) tl.to(ph, { opacity: 1, duration: .4 }, t); else cut(true, t);
      x.pop([marc.querySelector('.m1')], t + .3);

      t += 1.9; tl.addLabel('b2', t);
      x.pop([marc.querySelector('.m2')], t + .2);
      x.pop([marc.querySelector('.m3')], t + .9);
      cut(false, t + 1.7); if (x.port) t += .6;
      [0, 1, 2, 3, 5, 6, 7].forEach((i, n) => { state(i, 'seen', 'Seen', t + 1.3 + n * .1); state(i, 'ok', 'Confirmed', t + 2.3 + n * .28); });
      count(q('.dc'), 0, 7, t + 2.3, 1.9, v => Math.round(v));

      t += 4.9; tl.addLabel('b3', t);
      state(4, 'wait', 'No reply · 12 min', t + .3);
      tl.to(rows[4], { backgroundColor: 'rgba(227,163,59,.09)', duration: .4 }, t + .3);

      t += 2.2; tl.addLabel('b4', t);
      x.pop([q('.flag')], t + .1);
      gsap.set(cur, { x: send.x - 60, y: send.y + 260 });
      let t4 = x.click(cur, q('.ap'), t + 1.2);
      tl.to(cur, { opacity: 0, duration: .2 }, t4 + .1)
        .set(q('.ap'), { attr: { class: 'ap done' }, textContent: 'Approved' }, t4)
        .set(rows[4].querySelector('.dn'), { innerHTML: 'Sam <s>Tyler</s>' }, t4 + .2)
        .to(rows[4], { backgroundColor: 'rgba(227,163,59,0)', duration: .3 }, t4 + .2);
      state(4, 'sent', 'Sent', t4 + .2);
      tl.set(marc, { opacity: 0 }, t4 + .5).set(sam, { opacity: 1 }, t4 + .5);
      cut(true, t4 + .5);
      x.pop([sam.querySelector('.m1')], t4 + .8);
      x.pop([sam.querySelector('.m2')], t4 + 2.2);
      x.pop([sam.querySelector('.m3')], t4 + 2.9);
      cut(false, t4 + 3.8); if (x.port) t4 += .5;
      state(4, 'ok', 'Confirmed', t4 + 3.5);
      count(q('.dc'), 7, 8, t4 + 3.5, .3, v => Math.round(v));
      tl.to(q('.cnt'), { color: '#7FB28A', duration: .3 }, t4 + 3.6);
      tl.to({}, { duration: 2.4 }, t4 + 4);
    }
  };

  /* 5 · On site & proof */
  S.proof = {
    beats: [
      { ph: 'a', text: '7:46 am. Dave photographs the drop.' },
      { ph: 'a', text: 'Signature, time and GPS go on the job.' },
      { ph: 'a', text: 'Mike gets his copy. “It was never delivered” is over.' }
    ],
    html: () => `<div class="k-cam jx">
      <svg class="flows" aria-hidden="true"></svg>
      ${phone('p-l', `<div class="jx-vf"><svg viewBox="0 0 200 150" aria-hidden="true"><rect width="200" height="150" fill="#1a1b1f"/><path d="M0 112 L200 100 L200 150 L0 150Z" fill="#26272c"/><path d="M40 70 L160 70 L170 112 L30 112Z" fill="#7a5a3c"/><path d="M40 70 L160 70 L150 60 L50 60Z" fill="#8f6a47"/><rect x="60" y="80" width="80" height="6" fill="#5c4430"/></svg><span class="fr"></span><span class="jx-flash"></span></div>
        <p class="pl">Signature · Mike R.</p><svg class="jx-sig" viewBox="0 0 200 50" aria-hidden="true"><path d="M8 36 C22 6,30 46,42 26 S60 14,66 34 S84 44,92 22 C98 10,104 40,116 32 S136 16,148 30 S168 40,190 18"/></svg>
        <p class="jx-stamp">7:46 am · 55.17°N 118.79°W · Truck 4</p>`)}
      <section class="jx-job card"><header><b>J-2611 · Eastgate lot 14</b><span class="chip ok jd">Delivered</span></header>
        <div class="thumb"></div>
        <ul class="jx-att"><li>Photo of drop</li><li>Customer signature</li><li>7:46 am, Tue Nov 10</li><li>GPS 55.17°N 118.79°W</li></ul></section>
      <section class="jx-sms card"><p class="jx-who">Text to Mike</p><p class="bub in">Northline: your bin was delivered at 7:46 am. Photo and signed ticket: <u>srd.link/j2611</u></p></section>
    </div>`,
    build(k) {
      const { q, qa, tl, rect, flow, drawFlow } = k; const x = kit(k);
      hide([...qa('.jx-att li'), q('.jd'), q('.jx-sms'), q('.jx-stamp'), q('.jx-flash'), q('.thumb')]);
      const path = q('.jx-sig path'), len = path.getTotalLength(); gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      const P = rect(q('.p-l')), J = rect(q('.jx-job')), S2 = rect(q('.jx-sms')), V = rect(q('.jx-vf')), TH = rect(q('.thumb'));
      const f = flow(x.port ? { x: P.x + P.w / 2, y: P.y + P.h } : { x: P.x + P.w, y: P.y + P.h * .45 }, x.port ? { x: J.x + J.w / 2, y: J.y } : { x: J.x, y: J.y + J.h / 2 }, { bend: x.port ? 'v' : 'h' });
      const f2 = flow(x.port ? { x: J.x + J.w / 2, y: J.y + J.h } : { x: J.x + J.w / 2, y: J.y + J.h }, { x: S2.x + S2.w / 2, y: S2.y });
      tl.addLabel('b0', 0); x.focus(q('.p-l'), 0, 1.3, 0);
      tl.fromTo(q('.fr'), { scale: 1.15, opacity: 0 }, { scale: 1, opacity: 1, duration: .6, ease: 'expo.out' }, .3)
        .to(q('.jx-flash'), { opacity: 1, duration: .05 }, 1.3).to(q('.jx-flash'), { opacity: 0, duration: .4 }, 1.36);
      x.wide(1.8); drawFlow(f, 1.9); x.cut(q('.jx-job'), 1.9);
      tl.fromTo(q('.thumb'), { opacity: 0, x: V.x - TH.x, y: V.y - TH.y, scaleX: V.w / TH.w, scaleY: V.h / TH.h, transformOrigin: '0 0' }, { opacity: 1, x: 0, y: 0, scaleX: 1, scaleY: 1, duration: .8, ease: 'expo.out' }, 2.1);
      x.pop([qa('.jx-att li')[0]], 2.7);
      tl.addLabel('b1', 3.4);
      if (!x.port) x.focus(q('.p-l'), 3.3, 1.3); x.cut(q('.p-l'), 3.3);
      tl.to(path, { strokeDashoffset: 0, duration: 1.4, ease: 'power1.inOut' }, 3.6);
      x.pop([q('.jx-stamp')], 5.0);
      x.wide(5.4); x.cut(q('.jx-job'), 5.4);
      x.pop(qa('.jx-att li').slice(1), 5.6, { st: .25 });
      tl.fromTo(q('.jd'), { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(2)' }, 6.5);
      tl.addLabel('b2', 7.2);
      drawFlow(f2, 7.2);
      x.pop([q('.jx-sms')], 7.6);
      x.cut(q('.jx-sms'), 7.5);
      tl.to({}, { duration: 2.6 }, 8.4);
    }
  };

  /* 6 · Invoice & sync */
  S.invoice = {
    beats: [
      { ph: 'a', text: 'Marked done on site. The invoice writes itself from the job.' },
      { ph: 'a', text: 'It syncs to QuickBooks. Nobody types it.' },
      { ph: 'a', text: 'Emailed with the signed ticket. Paid by e-Transfer.' }
    ],
    html: () => `<div class="k-cam jx">
      <svg class="flows" aria-hidden="true"></svg>
      <section class="jx-done card"><p class="dk">Truck 4 · Dave</p><b>J-2611 · Eastgate lot 14</b><span class="mark">Mark job done</span><span class="marked">Done 7:48 am ✓</span></section>
      <section class="jx-inv card"><header><b>Invoice INV-4471</b><span>Ridgeline Builders · J-2611</span></header>
        <p class="il"><span>20-yd roll-off · 7 days</span><b>$395.00</b></p><p class="il"><span>Delivery &amp; pickup</span><b>$85.00</b></p><p class="il"><span>GST 5%</span><b>$24.00</b></p>
        <p class="il jx-tot"><span>Total</span><b class="iv">$0.00</b></p><p class="iatt">Signed ticket + photo attached</p><span class="jx-paid">Paid</span></section>
      ${win('w-qb', 'QuickBooks · Invoices', `<p class="qr h"><span>No.</span><span>Customer</span><span>Amount</span><span>Status</span></p>
        <p class="qr"><span>4469</span><span>Birch Hills Ag</span><span>$1,120.00</span><span>Paid</span></p><p class="qr"><span>4470</span><span>Westview Homes</span><span>$480.00</span><span>Sent</span></p>
        <p class="qr jx-new"><span>4471</span><span>Ridgeline Builders</span><span>$504.00</span><span class="qs">Synced</span></p>`)}
      <div class="jx-toast card"><b>e-Transfer received</b><span>$504.00 from Ridgeline Builders · INV-4471</span></div>
    </div>`,
    build(k) {
      const { q, qa, tl, rect, count, flow, drawFlow } = k; const x = kit(k);
      hide([...qa('.jx-inv .il'), q('.iatt'), q('.jx-paid'), q('.marked'), q('.qr.jx-new'), q('.jx-toast'), q('.jx-inv')]);
      const D = rect(q('.jx-done')), I = rect(q('.jx-inv')), QB = rect(q('.w-qb'));
      const f1 = flow(x.port ? { x: D.x + D.w / 2, y: D.y + D.h } : { x: D.x + D.w, y: D.y + D.h / 2 }, x.port ? { x: I.x + I.w / 2, y: I.y } : { x: I.x, y: I.y + 50 }, { bend: x.port ? 'v' : 'h' });
      const f2 = flow(x.port ? { x: I.x + I.w / 2, y: I.y + I.h } : { x: I.x + I.w, y: I.y + I.h * .6 }, x.port ? { x: QB.x + QB.w / 2, y: QB.y } : { x: QB.x, y: QB.y + QB.h * .7 }, { bend: x.port ? 'v' : 'h' });
      tl.addLabel('b0', 0); x.focus(q('.jx-done'), 0, 1.5, 0);
      tl.fromTo(q('.mark'), { scale: 1 }, { scale: .94, yoyo: true, repeat: 1, duration: .1, immediateRender: false }, .8)
        .to(q('.mark'), { opacity: 0, duration: .2 }, 1.0).fromTo(q('.marked'), { opacity: 0 }, { opacity: 1, duration: .3 }, 1.0);
      x.wide(1.5); drawFlow(f1, 1.6);
      x.pop([q('.jx-inv')], 2.0, { s: .97 });
      x.cut(q('.jx-inv'), 1.9);
      x.pop('.jx-inv .il', 2.4, { st: .2 });
      count(q('.iv'), 0, 504, 3.2, .8, n => '$' + n.toFixed(2));
      x.pop([q('.iatt')], 3.8);
      tl.addLabel('b1', 4.6);
      x.cut(q('.w-qb'), 4.6); x.wide(4.5);
      drawFlow(f2, 4.7);
      tl.fromTo(q('.qr.jx-new'), { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: .5, ease: 'expo.out' }, 5.3)
        .fromTo(q('.qs'), { opacity: 0 }, { opacity: 1, duration: .3 }, 5.8);
      tl.addLabel('b2', 6.8);
      x.cut(q('.jx-toast'), 6.9); x.cut(q('.jx-inv'), 8.4);
      x.pop([q('.jx-toast')], 7.0, { y: -16 });
      tl.fromTo(q('.jx-paid'), { opacity: 0, scale: 1.6, rotation: -14 }, { opacity: 1, scale: 1, rotation: -8, duration: .45, ease: 'back.out(2)' }, 7.6)
        .set(q('.qs'), { textContent: 'Paid' }, 7.7);
      tl.to({}, { duration: 2.6 }, 8.2);
    }
  };

  /* 7 · Morning report */
  S.report = {
    beats: [
      { ph: 'a', text: '7:00 am. One notification instead of ten phone calls.' },
      { ph: 'a', text: 'Yesterday, on one screen.' },
      { ph: 'a', text: 'Two things need you. The fix is already drafted.' },
      { ph: 'a', text: 'That’s one job, first text to paid invoice.' }
    ],
    html: () => `<div class="k-cam jx">
      <svg class="flows" aria-hidden="true"></svg>
      ${phone('p-l', `<p class="jx-lt">7:00</p><p class="jx-ld">Wednesday, November 11</p><div class="nt"><b>Service Road</b><span>Yesterday: 23 jobs done, $14,860 invoiced. 2 things need you.</span></div>`)}
      ${win('w-r', 'Morning report · Tue Nov 10', `<div class="kp"><p><b class="k1">0</b><span>jobs done</span></p><p><b class="k2">$0</b><span>invoiced</span></p><p><b class="k3">0%</b><span>on time</span></p></div>
        <div class="jx-bars">${[38, 52, 46, 61, 58, 72, 80].map(h => `<i style="--h:${h}%"></i>`).join('')}</div>
        <div class="td t1"><span class="chip amber">Needs you</span><div><b>2 bins overdue</b><span>Westview, Hillcrest · pickups drafted for Truck 2</span></div><em class="ap">Approve</em><em class="apd">Done ✓</em></div>
        <div class="td t2"><span class="chip amber">Needs you</span><div><b>Quote waiting 2 days</b><span>Birch Hills Ag · follow-up text drafted</span></div><em class="ap">Approve</em></div>`)}
      ${cursor}</div>`,
    build(k) {
      const { q, qa, tl, rect, count, flow, drawFlow } = k; const x = kit(k);
      hide([q('.nt'), q('.w-r'), ...qa('.td'), q('.apd'), q('.jx-cur')]);
      gsap.set(qa('.jx-bars i'), { scaleY: 0, transformOrigin: '50% 100%' });
      const P = rect(q('.p-l')), W = rect(q('.w-r')), A = rect(q('.t1 .ap'));
      const f = flow(x.port ? { x: P.x + P.w / 2, y: P.y + P.h } : { x: P.x + P.w, y: P.y + P.h * .4 }, x.port ? { x: W.x + W.w / 2, y: W.y } : { x: W.x, y: W.y + 60 }, { bend: x.port ? 'v' : 'h' });
      gsap.set(q('.jx-cur'), { x: A.x + 80, y: A.y + 90 });
      tl.addLabel('b0', 0); x.slide(q('.p-l'), 1.6);
      x.pop([q('.nt')], .6, { y: -14 });
      tl.addLabel('b1', 2.0); drawFlow(f, 2.5);
      x.pop([q('.w-r')], 2.4, { s: .97 });
      x.cut(q('.w-r'), 2.3);
      count(q('.k1'), 0, 23, 2.8, 1); count(q('.k2'), 0, 14860, 2.8, 1.2, n => '$' + Math.round(n).toLocaleString('en-CA')); count(q('.k3'), 0, 98, 2.8, 1, n => Math.round(n) + '%');
      tl.to(qa('.jx-bars i'), { scaleY: 1, duration: .6, stagger: .06, ease: 'expo.out' }, 3.0);
      tl.addLabel('b2', 4.6);
      x.pop('.td', 4.7, { st: .25 });
      if (!x.port) x.focus(q('.t1'), 5.4, 1.4);
      const t = x.click(q('.jx-cur'), q('.t1 .ap'), 5.8);
      tl.to(q('.t1 .ap'), { opacity: 0, duration: .2 }, t).fromTo(q('.apd'), { opacity: 0 }, { opacity: 1, duration: .3 }, t)
        .to(q('.t1'), { borderColor: 'rgba(127,178,138,.5)', duration: .3 }, t).to(q('.jx-cur'), { opacity: 0, duration: .2 }, t + .3);
      tl.addLabel('b3', t + 1); x.wide(t + .9);
      tl.to({}, { duration: 2.6 }, t + 1.4);
    }
  };

  window.SRScenes = window.SRScenes || {};
  Object.entries(S).forEach(([key, sc]) => { window.SRScenes['j-' + key] = { size: SIZE, portAt: 720, ...sc }; });
})();
