/* 2b · Make your tools talk: the dispatcher's desk.
   Before: a call becomes a whiteboard line and a sticky note nobody else can see.
   After: the same call becomes one job record, and every role's view lights up in turn. */
(() => {
  const html = () => `
<div class="k-cam tt">
  <svg class="flows" aria-hidden="true"></svg>

  <section class="tt-call card">
    <div class="f f-b ph-b">
      <header class="tt-h"><span>Dispatch phone</span><span>6:40 am</span></header>
      <div class="call">
        <div class="tt-ring"><i></i><i></i><span class="av">MR</span></div>
        <div class="call-who"><b>Mike Russo</b><span>Ridgeline Builders</span></div>
        <div class="call-st"><span class="st-in">Incoming call…</span><span class="st-on">On call · <em class="tmr">0:00</em></span></div>
      </div>
      <p class="heard"><span class="q" data-text="“…need a 20-yard at Eastgate, Tuesday morning. Gate code’s 4471.”"></span></p>
      <div class="call-btns"><i class="dec"></i><i class="acc"></i></div>
    </div>
    <div class="f f-a ph-a">
      <header class="tt-h"><span>Call · 0:41</span><span class="chip cu">Job #1042</span></header>
      <dl class="tt-facts">
        <div><dt>Customer</dt><dd>Ridgeline Builders</dd></div>
        <div><dt>Site</dt><dd>Eastgate, lot 14</dd></div>
        <div><dt>Unit</dt><dd>20-yd roll-off</dd></div>
        <div><dt>When</dt><dd>Tue Nov 10 · 7–9 am</dd></div>
        <div><dt>Gate</dt><dd>4471</dd></div>
      </dl>
      <p class="att">Recording and notes attached</p>
    </div>
  </section>

  <section class="tt-board card">
    <div class="f f-b wb">
      <div class="wb-in">
        <p class="wb-t">TUES <span>runs</span></p>
        <p class="wl k">Tom — Westview 30 swap 7:30</p>
        <p class="wl b">Dave — Hillcrest pickup 9:30</p>
        <p class="wl smudge">Northgate 14 ?? call back</p>
        <p class="wl k">Tom — Northgate 14 drop</p>
        <p class="wl r wb-new"><span>Ridgeline 20yd Eastgate AM</span></p>
      </div>
      <span class="mk"><i></i></span>
      <span class="tray"></span>
    </div>
    <div class="f f-a db">
      <header class="db-h"><b>Dispatch board</b><span>Tue Nov 10</span><span class="live"><i></i>Live</span></header>
      <div class="cols">
        <div class="col c-u"><p class="col-h">Unassigned <em class="n">0</em></p><div class="tt-slot"></div></div>
        <div class="col c-1"><p class="col-h">Run 1 · Tom</p>
          <div class="jc"><p class="jc-t"><b>7:30</b> Westview</p><p class="jc-s">30-yd swap</p></div>
          <div class="jc"><p class="jc-t"><b>10:00</b> Northgate</p><p class="jc-s">14-yd drop</p></div>
        </div>
        <div class="col c-2"><p class="col-h">Run 2 · Dave</p>
          <div class="jc jc-new"><p class="jc-t"><b>7:00</b> Ridgeline Builders</p><p class="jc-s">20-yd roll-off · Eastgate lot 14</p>
            <p class="jc-g"><span class="chip amber g-q">Gate 4471 · check?</span><span class="chip ok g-ok">Gate 4471 · confirmed</span></p></div>
          <div class="jc jc-hill"><p class="jc-t"><b>9:30</b> Hillcrest</p><p class="jc-s">Pickup</p></div>
        </div>
      </div>
    </div>
  </section>

  <section class="tt-side">
    <div class="hist card">
      <header class="tt-h"><span>Job #1042 · history</span></header>
      <ol>
        <li><em>6:40</em>Call logged · 0:41</li>
        <li><em>6:41</em>Job created from the call</li>
        <li><em>6:41</em>Assigned to Dave · Run 2</li>
        <li><em>6:41</em>Mike confirmed gate 4471</li>
        <li><em>6:42</em>Invoice drafted in QuickBooks</li>
        <li><em>6:42</em>Owner’s Tuesday updated</li>
      </ol>
    </div>
    <div class="sticky"><p>gate code 4471??</p><p>call Mike back re: time</p></div>
  </section>

  <div class="tt-roles">
    <article class="role card r-driver">
      <div class="f f-b rb"><header class="rh"><i class="ri"></i>Driver · Dave</header>
        <div class="thread"><p class="bub out"><span class="d-q" data-text="where am I going tmrw?"></span></p><p class="meta d-m">Delivered 9:14 pm · no reply</p></div>
      </div>
      <div class="f f-a ra"><header class="rh"><i class="ri"></i>Driver · Dave<span class="chip cu">New stop</span></header>
        <ol class="stops"><li class="new"><b>7:00</b><span>Eastgate lot 14<em>20-yd drop · gate 4471</em></span></li><li><b>9:30</b><span>Hillcrest<em>Pickup</em></span></li><li><b>11:15</b><span>Westgate yard<em>Return</em></span></li></ol>
      </div>
      <span class="fog"><i>?</i>Can’t see the job</span><i class="glow"></i>
    </article>
    <article class="role card r-cust">
      <div class="f f-b rb"><header class="rh"><i class="ri"></i>Customer · Mike</header>
        <div class="thread"><p class="bub out c-q">Did you get my order? Gate is 4471</p><p class="meta c-m">Read 7:58 am · no reply</p></div>
      </div>
      <div class="f f-a ra"><header class="rh"><i class="ri"></i>Customer · Mike</header>
        <div class="thread"><p class="bub in c-b">Booked: 20-yd bin, Tue Nov 10, 7–9 am at Eastgate lot 14. Gate 4471, right?</p><p class="bub out c-y">Yes 👍</p></div>
      </div>
      <span class="fog"><i>?</i>Can’t see the job</span><i class="glow"></i>
    </article>
    <article class="role card r-office">
      <div class="f f-b rb"><header class="rh"><i class="ri"></i>Office · QuickBooks</header>
        <div class="form"><label>Customer</label><p class="fld"><span class="o-t" data-text="Ridgeline Bu"></span><i class="caret"></i></p><label>Item</label><p class="fld"></p>
          <span class="chip again">Typed by hand · 3rd time</span></div>
      </div>
      <div class="f f-a ra"><header class="rh"><i class="ri"></i>Office · QuickBooks<span class="chip ok o-ok">Synced</span></header>
        <div class="tt-inv"><p class="tt-inv-n">Invoice draft · INV-1042</p><p class="tt-inv-r"><span>Ridgeline Builders</span></p><p class="tt-inv-r"><span>20-yd roll-off · 7 days</span><b>$480.00</b></p><p class="tt-inv-f">Typed by: nobody</p></div>
      </div>
      <span class="fog"><i>?</i>Can’t see the job</span><i class="glow"></i>
    </article>
    <article class="role card r-owner">
      <div class="f f-b rb"><header class="rh"><i class="ri"></i>Owner</header>
        <div class="own"><p class="own-n">? <small>jobs</small></p><p class="own-l">Tuesday</p><p class="meta w-c">Calling dispatch<span class="dots"><i>.</i><i>.</i><i>.</i></span></p></div>
      </div>
      <div class="f f-a ra"><header class="rh"><i class="ri"></i>Owner · Tuesday</header>
        <div class="own"><p class="own-n"><span class="w-n">11</span> <small>jobs booked</small></p><p class="own-l"><span class="w-d">$5,280</span> booked</p>
          <div class="bars"><i style="--h:.42"></i><i style="--h:.58"></i><i style="--h:.5"></i><i style="--h:.7"></i><i style="--h:.64"></i><i style="--h:.78"></i><i class="nb" style="--h:.86"></i></div></div>
      </div>
      <span class="fog"><i>?</i>Can’t see the job</span><i class="glow"></i>
    </article>
  </div>
</div>`;

  const beats = [
    { ph: 'b', text: '6:40 am. Mike calls the dispatcher.' },
    { ph: 'b', text: 'The job goes on the whiteboard…' },
    { ph: 'b', text: '…and the gate code goes on a sticky note.' },
    { ph: 'b', text: 'Nobody else can see any of it.' },
    { ph: 'a', text: 'With Service Road, the call becomes one job record.' },
    { ph: 'a', text: 'Dave gets the stop. Mike confirms the gate code.' },
    { ph: 'a', text: 'Office gets the invoice, owner gets the number. Typed once.' }
  ];

  function build(k) {
    const { q, qa, rect, tl, mode, pad, camTo, fitZoom, flow, drawFlow, type, count, st } = k;
    const port = mode === 'port', zf = port ? 1.4 : 1;
    const call = q('.tt-call'), board = q('.tt-board'), side = q('.tt-side'), sticky = q('.sticky'), hist = q('.hist');
    const newl = q('.wb-new span'), card = q('.jc-new'), slot = q('.tt-slot'), hill = q('.jc-hill');
    const roles = qa('.role'), hli = qa('.hist li');
    /* phone: the sticky note lands on the whiteboard itself, so one device carries the whole "before" */
    if (port) board.appendChild(sticky);
    /* measure everything before any transform is applied */
    const R = {
      call: rect(call), board: rect(board), sticky: rect(sticky), side: rect(side), newl: rect(newl),
      card: rect(card), slot: rect(slot), hill: rect(hill), roles: roles.map(rect)
    };
    const full = { x: 0, y: 0, w: st.offsetWidth, h: st.offsetHeight };
    const B = R.board, C = R.card, L = R.newl;
    const Z = (r, m = 1.75) => fitZoom(pad(r, 18), m);
    const cam = port ? () => {} : camTo;

    /* phone: one device (or one pair of roles) on stage at a time; cut() swaps them. No camera, no lines. */
    const groups = port ? [[call], [board], [side], [roles[0], roles[1]], [roles[2], roles[3]]] : [];
    if (port) gsap.set(groups.slice(1).flat(), { opacity: 0 });
    const cut = (i, at) => {
      if (!port) return;
      groups.forEach((g, j) => { if (j !== i) tl.to(g, { opacity: 0, duration: .2 }, at); });
      tl.to(groups[i], { opacity: 1, duration: .25 }, at + .08);
    };
    const draw = (f, at) => port ? at + .45 : drawFlow(f, at);

    /* flow lines (desktop only): board → each role, and the turn through the whiteboard line */
    const fl = port ? [] : R.roles.map((t, i) => flow({ x: B.x + B.w * (i + 1) / 5, y: B.y + B.h }, { x: t.x + t.w / 2, y: t.y }));
    const ly = L.y + L.h / 2;
    const turn = port ? null : flow({ x: R.call.x + R.call.w, y: R.call.y + R.call.h * .4 }, { x: R.side.x, y: ly }, { bend: 'h', cls: 'turn' });

    /* initial states (offsets inside a zoomed device are in its own units) */
    gsap.set(card, { x: (L.x - C.x) / zf, y: (L.y - C.y) / zf, scaleX: L.w / C.w, scaleY: L.h / C.h, transformOrigin: '0 0', opacity: 0 });
    gsap.set(hill, { y: (C.y - R.hill.y) / zf });
    gsap.set([slot, qa('.fog'), q('.mk')], { opacity: 0 });
    if (!port) gsap.set(hist, { opacity: 0 });
    gsap.set(sticky, { opacity: 0, scale: 1.3, rotation: -16, transformOrigin: '50% 0' });
    gsap.set(hli, { display: 'none', opacity: 0 });
    gsap.set(newl, { clipPath: 'inset(-20% 100% -20% 0)' });
    gsap.set(q('.mk'), { x: (L.x - B.x) / zf - 6, y: (L.y - B.y) / zf - 30 });
    gsap.set([q('.st-on'), q('.c-y'), q('.g-ok'), q('.again'), q('.d-m'), q('.c-m'), q('.c-b')], { opacity: 0 });
    gsap.set(qa('.tt-facts > div'), { opacity: 0, y: 6 });
    gsap.set(q('.nb'), { scaleY: 0, transformOrigin: '50% 100%' });

    const showLi = (i, at) => tl.set(hli[i], { display: 'flex' }, at).fromTo(hli[i], { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: .35, ease: 'power2.out' }, at);
    const light = (i, at) => {
      const r = roles[i];
      tl.to(r.querySelector('.f-b'), { opacity: 0, duration: .3 }, at)
        .to(r.querySelector('.f-a'), { opacity: 1, duration: .45 }, at + .05)
        .fromTo(r.querySelector('.glow'), { opacity: 0 }, { opacity: 1, duration: .25 }, at)
        .to(r.querySelector('.glow'), { opacity: .4, duration: 1 }, at + .7)
        .fromTo(r, { scale: 1 }, { scale: 1.03, duration: .2, yoyo: true, repeat: 1, ease: 'power2.out' }, at);
    };

    /* ── BEFORE ─────────────────────────────── */
    tl.addLabel('b0', 0);
    cam(R.call, Z(R.call), 0, 0);
    tl.fromTo(qa('.tt-ring i'), { scale: .7, opacity: .7 }, { scale: 2, opacity: 0, duration: 1, stagger: .35, repeat: 1, ease: 'power1.out' }, .1)
      .fromTo(q('.av'), { rotation: -5 }, { rotation: 5, duration: .07, repeat: 11, yoyo: true, ease: 'none' }, .25)
      .set(q('.av'), { rotation: 0 }, 1.1)
      .to(q('.acc'), { scale: 1.2, duration: .15, yoyo: true, repeat: 1 }, 1.25)
      .to([q('.st-in'), q('.call-btns')], { opacity: 0, duration: .2 }, 1.55)
      .to(q('.st-on'), { opacity: 1, duration: .25 }, 1.6);
    count(q('.tmr'), 0, 41, 1.6, 3.2, n => `0:${String(Math.round(n)).padStart(2, '0')}`);
    type(q('.heard .q'), 1.75, 36);

    tl.addLabel('b1', 3.6);
    cam(pad(L, 70), Z(pad(L, 70), 1.9), 3.6, .85);
    cut(1, 3.6);
    tl.to(q('.mk'), { opacity: 1, duration: .2 }, 4.1)
      .to(newl, { clipPath: 'inset(-20% 0% -20% 0)', duration: 1.5, ease: 'power1.inOut' }, 4.2)
      .to(q('.mk'), { x: `+=${L.w / zf}`, duration: 1.5, ease: 'power1.inOut' }, 4.2)
      .to(q('.mk'), { opacity: 0, y: '-=14', duration: .3 }, 5.75);

    tl.addLabel('b2', 6.0);
    cam(pad(R.sticky, 40), Z(pad(R.sticky, 40), 1.6), 6.0, .8);
    tl.to(sticky, { opacity: 1, scale: 1, rotation: -4, duration: .5, ease: 'back.out(2)' }, 6.45);

    tl.addLabel('b3', 7.6);
    cam(full, 1, 7.6, 1);
    cut(3, 7.6);
    const tB = port ? 1.6 : 0;           /* phone: office and owner get their own moment */
    cut(4, 8.4 + tB);
    tl.to(qa('.fog'), { opacity: 1, duration: .4, stagger: port ? 0 : .12 }, 8.2);
    type(q('.d-q'), port ? 8.4 : 8.5, 22);
    tl.to(q('.d-m'), { opacity: 1, duration: .3 }, 9.6)
      .to(q('.c-m'), { opacity: 1, duration: .3 }, 9.1);
    type(q('.o-t'), 8.7 + tB, 9);
    tl.fromTo(q('.again'), { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(2)' }, 10.1 + tB)
      .fromTo(qa('.w-c .dots i'), { opacity: .15 }, { opacity: 1, duration: .25, stagger: .12, repeat: 4, yoyo: true }, 8.6 + tB);

    /* ── THE TURN ───────────────────────────── */
    const t4 = port ? 12.6 : 11.2;
    tl.addLabel('b4', t4);
    cut(1, t4);
    if (turn) {
      drawFlow(turn, t4);
      tl.to(turn.line, { opacity: 0, duration: .5 }, t4 + 1).to(turn.base, { opacity: 0, duration: .5 }, t4 + 1);
    }
    tl.to(qa('.fog'), { opacity: 0, duration: .3 }, t4 + .3)
      .to(qa('.role .f-b'), { opacity: .3, duration: .4 }, t4 + .4)
      .to(call.querySelector('.f-b'), { opacity: 0, duration: .35 }, t4 + .4)
      .to(call.querySelector('.f-a'), { opacity: 1, duration: .45 }, t4 + .5)
      .to(qa('.tt-facts > div'), { opacity: 1, y: 0, duration: .35, stagger: .06 }, t4 + .7)
      .to(q('.wb'), { opacity: 0, duration: .55 }, t4 + .55)
      .to(q('.db'), { opacity: 1, duration: .6 }, t4 + .65)
      .to(card, { x: (R.slot.x - C.x) / zf, y: (R.slot.y - C.y) / zf, scaleX: 1, scaleY: 1, opacity: 1, duration: .95, ease: 'expo.out' }, t4 + .5)
      .to(slot, { opacity: 1, duration: .3 }, t4 + 1)
      .to(sticky, { rotation: 22, y: 90, opacity: 0, duration: .65, ease: 'power2.in' }, t4 + .5);
    if (!port) tl.to(hist, { opacity: 1, duration: .4 }, t4 + 1);
    count(q('.c-u .n'), 0, 1, t4 + 1.1, .2);
    showLi(0, t4 + 1.3); showLi(1, t4 + 1.55);

    /* ── AFTER: each role lights up in turn ─── */
    tl.addLabel('b5', t4 + 2.4);
    tl.to(card, { x: 0, y: 0, duration: .75, ease: 'power3.inOut' }, t4 + 2.4)
      .to(hill, { y: 0, duration: .6, ease: 'power3.inOut' }, t4 + 2.55)
      .to(slot, { opacity: 0, duration: .3 }, t4 + 2.7);
    count(q('.c-u .n'), 1, 0, t4 + 3, .2);
    showLi(2, t4 + 3);
    cut(3, t4 + 3.5);
    let at = draw(fl[0], t4 + (port ? 3.5 : 3.1));
    light(0, at);
    tl.fromTo(q('.stops .new'), { x: -16, opacity: 0 }, { x: 0, opacity: 1, duration: .45, ease: 'power3.out' }, at + .2);
    at = draw(fl[1], at + .5);
    light(1, at);
    tl.to(q('.c-b'), { opacity: 1, duration: .35 }, at + .25)
      .fromTo(q('.c-y'), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .3 }, at + 1.15)
      .to(q('.g-q'), { opacity: 0, duration: .25 }, at + 1.45)
      .fromTo(q('.g-ok'), { opacity: 0, scale: .85 }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(2)' }, at + 1.45);
    showLi(3, at + 1.5);

    tl.addLabel('b6', at + 2.1);
    cut(4, at + 2.1);
    at = draw(fl[2], at + 2.1);
    light(2, at);
    tl.fromTo(qa('.tt-inv > p'), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .3, stagger: .1 }, at + .15)
      .fromTo(q('.o-ok'), { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(2)' }, at + .7);
    if (!port) showLi(4, at + .7);
    at = draw(fl[3], at + .8);
    light(3, at);
    count(q('.w-n'), 11, 12, at + .3, .5);
    count(q('.w-d'), 5280, 5760, at + .3, .9, n => '$' + Math.round(n).toLocaleString('en-CA'));
    tl.to(q('.nb'), { scaleY: 1, duration: .6, ease: 'expo.out' }, at + .3);
    if (!port) showLi(5, at + .6);

    /* phone: finish on the record itself, with the last two entries arriving */
    let end = at + 1.6;
    if (port) { cut(2, at + 2.4); showLi(4, at + 2.8); showLi(5, at + 3.1); end = at + 3.6; }
    tl.to({}, { duration: 3 }, end);
  }

  window.SRScenes = window.SRScenes || {};
  window.SRScenes['tools-talk'] = { size: { land: [1200, 675], port: [420, 640] }, portAt: 720, html, beats, build };
})();
