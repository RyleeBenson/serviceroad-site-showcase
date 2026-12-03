/* 2c · Run it as one system: two yards, one view.
   Before: "where's unit 214?" takes three calls and a guess.
   After: one live map of every yard and unit; ask once; the 7 am report flags the one thing that needs you. */
(() => {
  const units = (ids, out) => ids.map(n => `<span class="ov-u${out.includes(n) ? ' out' : ''}">${out.includes(n) ? '' : n}</span>`).join('');
  /* map pins: [label, x%, y%, status] status: yard | rent | due | svc */
  const PINS = [
    ['201', 13, 30, 'yard'], ['203', 17, 36, 'yard'], ['207', 11, 41, 'svc'], ['209', 19, 28, 'yard'],
    ['305', 82, 64, 'yard'], ['311', 86, 70, 'yard'], ['316', 79, 72, 'yard'],
    ['214', 58, 22, 'rent hit'], ['212', 40, 58, 'rent'], ['208', 30, 78, 'rent'], ['118', 70, 40, 'due'], ['310', 52, 84, 'rent']
  ];
  const html = mode => `
<div class="k-cam ov">
  <img class="ov-bg" alt="" src="/assets/scenes/control-room-${mode === 'port' ? 'm' : 'd'}.webp">
  <div class="ov-shade"></div>
  <svg class="flows" aria-hidden="true"></svg>

  <section class="ov-yard y1 card"><header><b>Westgate yard</b><span>Sheet on the wall</span></header>
    <div class="grid">${units([201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212], [202, 205, 208, 212])}</div><p class="ov-note">214? Not on the sheet.</p></section>
  <section class="ov-yard y2 card"><header><b>Northgate yard</b><span>Ask Gord</span></header>
    <div class="grid">${units([305, 306, 307, 308, 309, 310, 311, 312, 313, 314, 315, 316], [306, 310, 313])}</div><p class="ov-note">“Might be at a site?”</p></section>
  <section class="ov-ask card">
    <p class="ov-q">Where’s unit 214?</p>
    <ol class="calls">
      <li class="c1"><i></i><span>Westgate</span><em>“Not here.”</em></li>
      <li class="c2"><i></i><span>Northgate</span><em>“Checking the lot…”</em></li>
      <li class="c3"><i></i><span>Dave, driver</span><em>“Maybe Hillcrest?”</em></li>
    </ol>
    <p class="ov-clock"><b class="mins">0</b> min · 3 calls · still a guess</p>
  </section>

  <section class="ov-map card">
    <header class="m-h"><b>All sites · live</b><span class="lg"><i class="yard"></i>In yard<i class="rent"></i>On rent<i class="due"></i>Overdue<i class="svc"></i>Service</span></header>
    <svg class="roads" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 50 C25 46,40 60,60 52 S90 40,100 46"/><path d="M15 0 C18 30,30 60,28 100"/><path d="M62 0 C60 30,66 60,58 100"/><path d="M0 85 C30 80,60 92,100 78"/>
    </svg>
    <div class="zone z1" style="left:6%;top:22%;width:20%;height:26%"><span>Westgate yard</span></div>
    <div class="zone z2" style="left:74%;top:58%;width:20%;height:22%"><span>Northgate yard</span></div>
    <span class="ov-site" style="left:58%;top:16%">Hillcrest</span><span class="ov-site" style="left:40%;top:64%">Eastgate</span><span class="ov-site" style="left:70%;top:34%">Riverside</span><span class="ov-site" style="left:30%;top:84%">Westview</span>
    ${PINS.map(([l, x, y, s]) => `<span class="pin ${s}" style="left:${x}%;top:${y}%"><i></i><b>${l}</b></span>`).join('')}
  </section>

  <section class="ov-side card">
    <div class="ov-srch"><span class="mag"></span><span class="sq" data-text="Unit 214"></span><i class="caret"></i><em class="took">4 s</em></div>
    <div class="det">
      <p class="d-t">Unit 214 <span class="chip cu">On rent</span></p>
      <dl><div><dt>Type</dt><dd>20-yd roll-off</dd></div><div><dt>Where</dt><dd>Hillcrest · Ridgeline Builders</dd></div><div><dt>Due back</dt><dd>Thu Nov 12</dd></div><div><dt>Service</dt><dd>In 40 hours</dd></div></dl>
    </div>
    <div class="ov-rep">
      <header><span class="ov-spark"></span>7:00 am · Tuesday report</header>
      <div class="ov-kpis"><p><b>12</b><span>jobs today</span></p><p><b>$5,760</b><span>booked</span></p><p><b>31/38</b><span>units out</span></p></div>
      <div class="need"><p class="n-t"><span class="chip amber">Needs you</span> Unit 118 · 2 days overdue</p><p class="n-d">Reminder drafted to Riverside Homes.</p>
        <div class="n-b"><span class="b-ok">Approve</span><span class="b-ed">Edit</span><span class="b-sent">Sent ✓</span></div></div>
    </div>
  </section>
  <span class="cursor"></span>
</div>`;

  const beats = [
    { ph: 'b', text: 'Two yards. One question: where’s unit 214?' },
    { ph: 'b', text: 'Three calls and twenty minutes later, it’s still a guess.' },
    { ph: 'a', text: 'With Service Road, every yard and unit sits on one live map.' },
    { ph: 'a', text: 'Ask once. Unit 214 is on rent at Hillcrest, due back Thursday.' },
    { ph: 'a', text: '7:00 am: the report, with the one thing that needs you.' },
    { ph: 'a', text: 'Every site, every unit, one view.' }
  ];

  function build(k) {
    const { q, qa, rect, tl, mode, pad, camTo, fitZoom, flow, drawFlow, type, count, st } = k;
    const port = mode === 'port';
    const y1 = q('.y1'), y2 = q('.y2'), ask = q('.ov-ask'), map = q('.ov-map'), side = q('.ov-side');
    const hit = q('.pin.hit'), ok = q('.b-ok');
    const R = { y1: rect(y1), y2: rect(y2), ask: rect(ask), map: rect(map), side: rect(side), hit: rect(hit), ok: rect(ok), det: rect(q('.det')), rep: rect(q('.ov-rep')) };
    const full = { x: 0, y: 0, w: st.offsetWidth, h: st.offsetHeight };
    const Z = (r, m = 1.6) => fitZoom(pad(r, 24), m);
    const cam = port ? () => {} : camTo;
    /* phone: one device (or the two yard sheets) on stage at a time; cut() swaps them. No camera, no lines. */
    const groups = [[ask], [y1, y2], [map], [side]];
    const cut = (i, at) => {
      if (!port) return;
      groups.forEach((g, j) => { if (j !== i) tl.to(g, { opacity: 0, duration: .2 }, at); });
      tl.to(groups[i], { opacity: 1, duration: .25 }, at + .08);
    };
    const link = port ? null : flow({ x: R.y1.x + R.y1.w, y: R.y1.y + R.y1.h / 2 }, { x: R.y2.x, y: R.y2.y + R.y2.h / 2 }, { bend: 'h', cls: 'turn' });
    const toDet = port ? null : flow({ x: R.hit.x + R.hit.w / 2, y: R.hit.y + R.hit.h / 2 }, { x: R.det.x, y: R.det.y + 30 }, { bend: 'h' });

    gsap.set([map, side, q('.ov-bg'), q('.ov-shade'), q('.cursor')], { opacity: 0 });
    gsap.set(qa('.calls li'), { opacity: 0, x: -10 });
    gsap.set(qa('.pin'), { opacity: 0, scale: .4 });
    gsap.set([q('.det'), q('.ov-rep'), q('.took'), q('.b-sent'), ...qa('.ov-note')], { opacity: 0 });
    gsap.set(q('.cursor'), { x: R.ok.x + R.ok.w + 40, y: R.ok.y + 60 });
    if (port) gsap.set([y1, y2], { opacity: 0 });

    /* BEFORE */
    tl.addLabel('b0', 0);
    cam(R.ask, Z(R.ask, 1.5), 0, 0);
    tl.fromTo(q('.ov-q'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .5, ease: 'expo.out' }, .3);
    cam(full, 1, 1.6, .9);
    cut(1, 1.5);
    tl.fromTo(qa('.y1 .ov-u:not(.out), .y2 .ov-u:not(.out)'), { opacity: .35 }, { opacity: 1, duration: .25, stagger: { each: .03, from: 'random' } }, 2.0);
    tl.addLabel('b1', 3.4);
    cut(0, 3.4);
    const calls = qa('.calls li');
    calls.forEach((li, i) => {
      const at = 3.6 + i * 1.3;
      tl.to(li, { opacity: 1, x: 0, duration: .4, ease: 'expo.out' }, at)
        .fromTo(li.querySelector('i'), { scale: 1 }, { scale: 1.35, duration: .2, yoyo: true, repeat: 3, immediateRender: false }, at);
      const yard = i === 0 ? y1 : i === 1 ? y2 : null;
      if (yard) tl.fromTo(yard, { boxShadow: '0 0 0 0 rgba(0,0,0,0)' }, { boxShadow: '0 0 0 3px rgba(42,42,44,.5)', duration: .2, yoyo: true, repeat: 1 }, at + .1);
    });
    count(q('.mins'), 0, 19, 3.6, 3.6);
    tl.to(qa('.ov-note'), { opacity: 1, duration: .4, stagger: .3 }, port ? 2.3 : 5.0);

    /* TURN */
    tl.addLabel('b2', 8.4);
    cut(2, 9.1);
    if (!port) {
      drawFlow(link, 8.4);
      tl.to([y1, y2, ask], { opacity: 0, scale: .96, duration: .5, ease: 'power2.in' }, 9.1)
        .to(link.line, { opacity: 0, duration: .4 }, 9.3).to(link.base, { opacity: 0, duration: .4 }, 9.3)
        .fromTo(map, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: .9, ease: 'expo.out' }, 9.4)
        .to(side, { opacity: 1, duration: .5 }, 10.4);
    }
    tl.to([q('.ov-bg'), q('.ov-shade')], { opacity: 1, duration: 1 }, 9.2)
      .to(qa('.pin'), { opacity: 1, scale: 1, duration: .45, stagger: { each: .05, from: 'random' }, ease: 'back.out(2)' }, 9.9);

    /* ASK ONCE */
    tl.addLabel('b3', 11.6);
    cut(3, 11.6);
    type(q('.sq'), 11.9, 14);
    tl.to(q('.took'), { opacity: 1, duration: .3 }, 12.6);
    cut(2, 13.0);
    cam(pad(R.hit, 160), Z(pad(R.hit, 160), 1.5), 12.8, .8);
    const th = port ? 13.5 : 13.2;
    tl.to(qa('.pin:not(.hit)'), { opacity: .3, duration: .4 }, 12.9)
      .fromTo(hit, { scale: 1 }, { scale: 1.6, duration: .35, yoyo: true, repeat: 1, ease: 'power2.out' }, th)
      .set(hit, { attr: { class: 'pin rent hit on' } }, th);
    cam(full, 1, 14.4, .8);
    cut(3, 14.7);
    if (!port) drawFlow(toDet, 14.5);
    tl.fromTo(q('.det'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .45, ease: 'expo.out' }, 14.9)
      .fromTo(qa('.det dl > div'), { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: .3, stagger: .1 }, 15.1);

    /* MORNING REPORT */
    tl.addLabel('b4', 17.2);
    tl.to(qa('.pin'), { opacity: 1, duration: .4 }, 17.2)
      .to(port ? {} : [toDet.line, toDet.base], { opacity: 0, duration: .3 }, 17.2)
      .to(q('.det'), { opacity: 0, y: -10, duration: .35 }, 17.3)
      .to(q('.ov-srch'), { opacity: .45, duration: .3 }, 17.3)
      .fromTo(q('.ov-rep'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .6, ease: 'expo.out' }, 17.5)
      .fromTo(qa('.ov-kpis p'), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .35, stagger: .1 }, 17.8)
      .fromTo(q('.need'), { opacity: 0 }, { opacity: 1, duration: .4 }, 18.4)
      .fromTo(q('.pin.due'), { scale: 1 }, { scale: 1.7, duration: .3, yoyo: true, repeat: 3, immediateRender: false }, 18.4);
    cam(pad(R.rep, 30), Z(pad(R.rep, 30), 1.45), 19.0, .8);
    tl.to(q('.cursor'), { opacity: 1, duration: .2 }, 19.6)
      .to(q('.cursor'), { x: R.ok.x + R.ok.w / 2, y: R.ok.y + R.ok.h / 2, duration: .7, ease: 'power3.inOut' }, 19.7)
      .to(q('.cursor'), { scale: .8, duration: .1, yoyo: true, repeat: 1 }, 20.45)
      .to([ok, q('.b-ed')], { opacity: 0, duration: .2 }, 20.6)
      .fromTo(q('.b-sent'), { opacity: 0, scale: .9 }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(2)' }, 20.65)
      .to(q('.cursor'), { opacity: 0, duration: .3 }, 21.0)
      .set(q('.pin.due'), { attr: { class: 'pin rent' } }, 21.1);

    tl.addLabel('b5', 21.6);
    cam(full, 1, 21.5, .9);
    cut(2, 22.0);   /* phone ends on the map: every unit, one view */
    tl.to({}, { duration: 3 }, 22.4);
  }

  window.SRScenes = window.SRScenes || {};
  window.SRScenes['one-view'] = { size: { land: [1200, 675], port: [420, 640] }, portAt: 720, html, beats, build };
})();
