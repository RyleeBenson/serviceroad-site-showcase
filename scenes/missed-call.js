/* 2a · Fix the one thing: the missed call.
   Before: a call rings out on a truck seat, the job goes to the next yard.
   After: the same call is answered by text in seconds; AI fills the job and asks about what it isn't sure of. */
(() => {
  const html = () => `
<div class="k-cam mc">
  <svg class="flows" aria-hidden="true"></svg>

  <section class="mc-phone card">
    <div class="mc-notch"></div>
    <div class="scr s-ring">
      <p class="mc-loc">On the truck seat · crew on site</p>
      <p class="mc-time">6:42</p>
      <div class="mc-caller"><div class="tt-ring"><i></i><i></i><span class="av">MR</span></div><b>Mike Russo</b><span>Ridgeline Builders</span><em class="mc-st">Incoming call…</em></div>
      <div class="call-btns"><i class="dec"></i><i class="acc"></i></div>
    </div>
    <div class="scr s-vm">
      <p class="mc-time sm">6:43 pm</p>
      <div class="note n-miss"><b>Missed call</b><span>Mike Russo · Ridgeline</span></div>
      <div class="note n-vm"><b>Voicemail · 0:18</b><span class="wave">${'<i></i>'.repeat(26)}</span><span class="vm-t" data-text="“Hey, it’s Mike, need a bin at Eastgate tomorrow morning, call me back…”"></span></div>
    </div>
    <div class="scr s-lock">
      <p class="mc-time">7:12</p><p class="mc-date">Tuesday, November 10</p>
      <div class="note n1"><b>Missed call (1)</b><span>Mike Russo</span></div>
      <div class="note n2"><b>Voicemail</b><span>0:18 · unplayed</span></div>
      <div class="note n3"><b>Mike Russo</b><span>nvm got someone else</span></div>
    </div>
    <div class="scr s-thread">
      <header class="th-h"><span class="av sm">MR</span><b>Mike Russo</b><span class="chip ghost">Ridgeline</span></header>
      <div class="msgs">
        <p class="sys">Missed call · 6:42 pm</p>
        <p class="bub out m1">Sorry we missed you, Mike. This is Northline’s booking line. What do you need, and where?</p>
        <span class="chip cu m1t">Replied in 4 s</span>
        <p class="bub in m2">20 yd bin at Eastgate tmrw am. Gate 4471</p>
        <p class="bub out m3">Tue Nov 10, 7–9 am. Is it lot 14 like last time, and gate 4471?</p>
        <p class="bub in m4">Yep</p>
        <p class="bub out m5">Booked ✓ 20-yd roll-off, Tue 7–9 am, Eastgate lot 14. Reply C to change.</p>
      </div>
    </div>
  </section>

  <div class="mc-gap"><span>?</span><p>No reply. No job.<br>Nobody else knows it happened.</p></div>
  <section class="mc-ai card">
    <header class="ai-h"><span class="spark"></span>AI intake <em class="ai-st"><span class="st1">Reading message…</span><span class="st2">Needs a check</span><span class="st3">Ready to book</span></em></header>
    <dl class="ai-f">
      <div class="r r1"><dt>Customer</dt><dd>Ridgeline Builders</dd><span class="chip cu">97%</span></div>
      <div class="r r2"><dt>Unit</dt><dd>20-yd roll-off</dd><span class="chip cu">95%</span></div>
      <div class="r r3"><dt>When</dt><dd>Tue Nov 10 · 7–9 am</dd><span class="chip cu">93%</span></div>
      <div class="r r4"><dt>Site</dt><dd>Eastgate · lot 14<span class="qm">?</span></dd><span class="cw"><span class="chip amber q">71% · ask</span><span class="chip ok k">Confirmed</span></span></div>
      <div class="r r5"><dt>Gate</dt><dd>4471</dd><span class="cw"><span class="chip amber q">Ask to confirm</span><span class="chip ok k">Confirmed</span></span></div>
    </dl>
    <p class="ai-why">Not sure? It asks the customer, never guesses.</p>
    <div class="ai-book"><b>Job #1043 booked</b><span>Calendar · dispatch board · invoice draft</span></div>
  </section>

  <section class="mc-own card">
    <div class="f f-b lost"><p class="lab">What that call was worth</p><p class="big">−$<span class="lost-n">0</span></p><p class="sub">One bin, gone to the next yard. Nobody saw it happen.</p></div>
    <div class="f f-a own-n">
      <div class="ln"><span class="ico"></span><div><b>New booking · Ridgeline Builders</b><span>20-yd roll-off · Tue 7–9 am · $480 · handled while you were on site</span></div><em>now</em></div>
      <p class="saved">+$<span class="sv-n">0</span> <small>kept</small></p>
    </div>
  </section>
</div>`;

  const beats = [
    { ph: 'b', text: '6:42 pm. Mike calls. The crew is out on a job.' },
    { ph: 'b', text: 'It rings out. The voicemail sits until morning.' },
    { ph: 'b', text: '7:12 am: “nvm got someone else.”' },
    { ph: 'a', text: 'With Service Road, the same call gets a text back in seconds.' },
    { ph: 'a', text: 'AI fills in the job, and asks about what it isn’t sure of.' },
    { ph: 'a', text: 'Booked. The owner gets one quiet notification.' },
    { ph: 'a', text: 'One leak plugged. Live in weeks.' }
  ];

  function build(k) {
    const { q, qa, rect, tl, mode, pad, camTo, fitZoom, flow, drawFlow, type, count, st } = k;
    const port = mode === 'port';
    const phone = q('.mc-phone'), ai = q('.mc-ai'), own = q('.mc-own');
    const R = { phone: rect(phone), ai: rect(ai), own: rect(own) };
    const full = { x: 0, y: 0, w: st.offsetWidth, h: st.offsetHeight };
    const Z = (r, m = 1.6) => fitZoom(pad(r, 24), m);
    const cam = port ? () => {} : camTo;
    const f1 = port ? null : flow({ x: R.phone.x + R.phone.w, y: R.phone.y + R.phone.h * .45 }, { x: R.ai.x, y: R.ai.y + R.ai.h * .3 }, { bend: 'h' });
    const f2 = port ? null : flow({ x: R.ai.x + R.ai.w, y: R.ai.y + R.ai.h * .8 }, { x: R.own.x, y: R.own.y + R.own.h * .5 }, { bend: 'h' });

    const scr = s => q('.scr.' + s);
    gsap.set([scr('s-vm'), scr('s-lock'), scr('s-thread')], { opacity: 0 });
    gsap.set(qa('.s-thread .msgs > *'), { opacity: 0, y: 8 });
    gsap.set(qa('.ai-f .r'), { opacity: 0, x: -10 });
    gsap.set(qa('.cw .k, .ai-st .st2, .ai-st .st3, .ai-book, .ai-why'), { opacity: 0 });
    gsap.set(qa('.s-lock .note, .s-vm .note'), { opacity: 0, y: -10 });
    gsap.set(ai, { opacity: 0 }); gsap.set([q('.mc-gap'), own], { opacity: 0 });

    /* phone: one device on stage at a time; cut() swaps them. No camera, no lines. */
    const groups = [phone, ai, own];
    const cut = (i, at) => {
      if (!port) return;
      groups.forEach((g, j) => { if (j !== i) tl.to(g, { opacity: 0, duration: .2 }, at); });
      tl.to(groups[i], { opacity: 1, duration: .25 }, at + .08);
    };
    const show = (s, at) => tl.to(qa('.scr'), { opacity: 0, duration: .3 }, at).to(scr(s), { opacity: 1, duration: .35 }, at + .1);
    const d = port ? 1 : 0;   /* phone holds the lock screen a second longer before the loss card */

    /* BEFORE */
    tl.addLabel('b0', 0);
    cam(R.phone, Z(R.phone), 0, 0);
    tl.fromTo(qa('.s-ring .tt-ring i'), { scale: .7, opacity: .7 }, { scale: 2, opacity: 0, duration: 1, stagger: .33, repeat: 2, ease: 'power1.out' }, .1)
      .fromTo(phone, { rotation: -.6 }, { rotation: .6, duration: .06, repeat: 23, yoyo: true, ease: 'none' }, .3)
      .set(phone, { rotation: 0 }, 1.75);
    tl.addLabel('b1', 2.4);
    show('s-vm', 2.4);
    tl.to(q('.n-miss'), { opacity: 1, y: 0, duration: .4, ease: 'expo.out' }, 2.6)
      .to(q('.n-vm'), { opacity: 1, y: 0, duration: .4, ease: 'expo.out' }, 3.0)
      .fromTo(qa('.wave i'), { scaleY: .2 }, { scaleY: 1, duration: .3, stagger: { each: .03, from: 'random' }, repeat: 3, yoyo: true }, 3.2);
    type(q('.vm-t'), 3.3, 30);
    tl.addLabel('b2', 6.2);
    show('s-lock', 6.2);
    tl.to(qa('.s-lock .note'), { opacity: 1, y: 0, duration: .4, stagger: .45, ease: 'expo.out' }, 6.5);
    cam(full, 1, 7.6, .9);
    cut(2, 7.9 + d);
    if (!port) tl.to([q('.mc-gap'), own], { opacity: 1, duration: .5 }, 7.9);
    count(q('.lost-n'), 0, 480, 8.0 + d, 1.1);
    tl.fromTo(own, { scale: 1 }, { scale: 1.04, duration: .2, yoyo: true, repeat: 1, immediateRender: false }, 9.1 + d);

    /* TURN */
    const t3 = 10.2 + d;
    tl.addLabel('b3', t3);
    cut(0, t3);
    if (!port) {
      drawFlow(f1, t3);
      /* the loss belongs to Before: it leaves at the turn and the owner card returns with the booking */
      tl.to([q('.mc-gap'), own], { opacity: 0, duration: .3 }, t3).to(ai, { opacity: 1, duration: .5 }, t3 + .1);
    }
    show('s-thread', t3 + .1);
    const m = s => q('.s-thread .' + s);
    tl.to(q('.sys'), { opacity: 1, y: 0, duration: .3 }, t3 + .4)
      .to(m('m1'), { opacity: 1, y: 0, duration: .4, ease: 'expo.out' }, t3 + .8)
      .to(m('m1t'), { opacity: 1, y: 0, duration: .3, ease: 'back.out(2)' }, t3 + 1.2)
      .to(m('m2'), { opacity: 1, y: 0, duration: .4, ease: 'expo.out' }, t3 + 2.1);

    const t4 = t3 + 2.8;
    tl.addLabel('b4', t4);
    cut(1, t4);
    cam(pad(R.ai, 60), Z(pad(R.ai, 60), 1.35), t4, .9);
    tl.to(qa('.ai-f .r'), { opacity: 1, x: 0, duration: .4, stagger: .28, ease: 'expo.out' }, t4 + .4)
      .to(q('.st1'), { opacity: 0, duration: .2 }, t4 + 1.9).to(q('.st2'), { opacity: 1, duration: .2 }, t4 + 2.0)
      .fromTo(qa('.r4, .r5'), { backgroundColor: 'rgba(227,163,59,0)' }, { backgroundColor: 'rgba(227,163,59,.10)', duration: .4 }, t4 + 2.0)
      .to(q('.ai-why'), { opacity: 1, duration: .4 }, t4 + 2.3);
    /* the question goes back to the customer */
    const tq = t4 + 3.2 + d * .6;
    cut(0, tq);
    cam(full, 1, tq, .8);
    tl.to(m('m3'), { opacity: 1, y: 0, duration: .4, ease: 'expo.out' }, tq + .3)
      .to(m('m4'), { opacity: 1, y: 0, duration: .4, ease: 'expo.out' }, tq + 1.3);
    /* the answer confirms the two fields */
    const tc = port ? tq + 2.5 : tq + 1.6;
    cut(1, tc - .3);
    tl.to(qa('.cw .q'), { opacity: 0, duration: .2 }, tc)
      .fromTo(qa('.cw .k'), { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: .3, stagger: .1, ease: 'back.out(2)' }, tc + .05)
      .to(qa('.r4, .r5'), { backgroundColor: 'rgba(127,178,138,.08)', duration: .4 }, tc + .05)
      .to(q('.qm'), { opacity: 0, duration: .2 }, tc + .05)
      .to(q('.st2'), { opacity: 0, duration: .2 }, tc + .2).to(q('.st3'), { opacity: 1, duration: .2 }, tc + .3);

    const t5 = tc + .8;
    tl.addLabel('b5', t5);
    tl.to(m('m5'), { opacity: 1, y: 0, duration: .4, ease: 'expo.out' }, t5)
      .fromTo(q('.ai-book'), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .4, ease: 'expo.out' }, t5 + .2);
    const to = t5 + (port ? 1.6 : .7);
    cut(2, to);
    if (!port) drawFlow(f2, to);
    tl.set(own.querySelector('.f-b'), { opacity: 0 }, to + (port ? 0 : .3)).set(own.querySelector('.f-a'), { opacity: 1 }, to + (port ? 0 : .3));
    if (!port) tl.to(own, { opacity: 1, duration: .4 }, to + .4);
    tl.fromTo(q('.own-n .ln'), { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'expo.out' }, to + .7);
    count(q('.sv-n'), 0, 480, to + 1.0, .9);

    tl.addLabel('b6', to + 2.3);
    tl.to({}, { duration: 3 }, to + 2.5);
  }

  window.SRScenes = window.SRScenes || {};
  window.SRScenes['missed-call'] = { size: { land: [1200, 675], port: [420, 740] }, portAt: 720, html, beats, build };
})();
