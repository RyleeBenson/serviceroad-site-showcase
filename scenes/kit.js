/* Service Road scene kit.
   A film is a fixed-size stage (scaled like video) with a camera, copper flow lines, beat captions
   and play / pause / replay. Each scene registers { size, html, beats, build } on window.SRScenes;
   build() receives the kit and adds tweens to a paused GSAP timeline. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = { enter: .42, move: .7, emph: .26, stag: .06, flow: 600 };
  const E = { in: 'expo.out', cam: 'power2.inOut', out: 'power2.in', soft: 'power3.out' };
  const NS = 'http://www.w3.org/2000/svg';

  /* rect of el in stage units; call before any tween touches transforms */
  function rect(el, st) {
    const a = el.getBoundingClientRect(), b = st.getBoundingClientRect(), k = b.width / st.offsetWidth;
    return { x: (a.left - b.left) / k, y: (a.top - b.top) / k, w: a.width / k, h: a.height / k };
  }
  const pad = (r, p) => ({ x: r.x - p, y: r.y - p, w: r.w + 2 * p, h: r.h + 2 * p });
  const union = (...rs) => {
    const x = Math.min(...rs.map(r => r.x)), y = Math.min(...rs.map(r => r.y));
    return { x, y, w: Math.max(...rs.map(r => r.x + r.w)) - x, h: Math.max(...rs.map(r => r.y + r.h)) - y };
  };

  /* camera: frame rect r at zoom z (clamped so the stage edge never shows) */
  function camTo(tl, cam, r, z, at, dur = T.move) {
    const W = cam.offsetWidth, H = cam.offsetHeight;
    let x = W / 2 - (r.x + r.w / 2) * z, y = H / 2 - (r.y + r.h / 2) * z;
    x = Math.min(0, Math.max(W - W * z, x)); y = Math.min(0, Math.max(H - H * z, y));
    if (dur === 0) tl.set(cam, { x, y, scale: z }, at);
    else tl.to(cam, { x, y, scale: z, duration: dur, ease: E.cam }, at);
  }
  /* a camera framing that fits rect r with some margin */
  function fitZoom(cam, r, max = 1.6) {
    return Math.max(1, Math.min(max, cam.offsetWidth / r.w * .82, cam.offsetHeight / r.h * .82));
  }

  /* copper flow line from a to b: draws, then a pulse travels it */
  function flow(svg, a, b, { bend = 'v', cls = '', d: path } = {}) {
    const d = path ? path : bend === 'v'
      ? `M${a.x} ${a.y} C${a.x} ${(a.y + b.y) / 2},${b.x} ${(a.y + b.y) / 2},${b.x} ${b.y}`
      : `M${a.x} ${a.y} C${(a.x + b.x) / 2} ${a.y},${(a.x + b.x) / 2} ${b.y},${b.x} ${b.y}`;
    const mk = c => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', c); svg.appendChild(p); return p; };
    const base = mk('fl-base ' + cls), line = mk('fl-line ' + cls), pulse = mk('fl-pulse ' + cls);
    const len = line.getTotalLength();
    line.style.strokeDasharray = len; line.style.strokeDashoffset = len;
    pulse.style.strokeDasharray = `18 ${len + 40}`; pulse.style.strokeDashoffset = 18;
    base.style.opacity = 0; pulse.style.opacity = 0;
    return { base, line, pulse, len, dur: Math.max(.35, len / T.flow) };
  }
  function drawFlow(tl, f, at) {
    tl.to(f.base, { opacity: 1, duration: .2 }, at)
      .to(f.line, { strokeDashoffset: 0, duration: f.dur, ease: 'power1.inOut' }, at)
      .set(f.pulse, { opacity: 1 }, at + f.dur * .35)
      .fromTo(f.pulse, { strokeDashoffset: 18 }, { strokeDashoffset: -f.len, duration: f.dur * .9, ease: 'none' }, at + f.dur * .35)
      .set(f.pulse, { opacity: 0 }, at + f.dur * 1.25);
    return at + f.dur;
  }

  /* text that types at a human pace (text comes from data-text) */
  function type(tl, el, at, cps = 24) {
    const s = el.dataset.text || ''; const o = { n: 0 };
    tl.to(o, { n: s.length, duration: s.length / cps, ease: 'none', onUpdate: () => { el.textContent = s.slice(0, Math.round(o.n)); } }, at);
    return at + s.length / cps;
  }
  function count(tl, el, from, to, at, dur, fmt = n => Math.round(n).toLocaleString('en-CA')) {
    const o = { v: from };
    tl.fromTo(o, { v: from }, { v: to, duration: dur, immediateRender: false, ease: 'power2.out', onUpdate: () => { el.textContent = fmt(o.v); } }, at);
  }

  /* ---------- film controller ---------- */
  function film(root, scene) {
    const view = root.querySelector('.film-view'), st = root.querySelector('.film-stage');
    const cap = root.querySelector('.film-cap'), dots = root.querySelector('.film-dots');
    const playB = root.querySelector('.film-play'), prog = root.querySelector('.film-prog span');
    let tl, mode, cam, vis = false, userPaused = false, active = true, lastBeat = -1;
    const listeners = [];

    let dotEls = [];
    function makeDots() {
      dots.innerHTML = scene.beats.map((b, i) => `<i data-ph="${b.ph}"${i && b.ph !== scene.beats[i - 1].ph ? ' class="gap"' : ''} title="${b.text.replace(/"/g, '&quot;')}"></i>`).join('');
      dotEls = [...dots.children];
    }
    makeDots();

    function sync() {
      if (!tl) return;
      const t = tl.time(); let k = 0;
      scene.beats.forEach((b, i) => { if (tl.labels['b' + i] !== undefined && tl.labels['b' + i] <= t + 1e-3) k = i; });
      if (k !== lastBeat) {
        lastBeat = k;
        cap.classList.remove('in'); void cap.offsetWidth;
        cap.textContent = scene.beats[k].text; cap.classList.add('in');
        root.dataset.phase = scene.beats[k].ph;
        dotEls.forEach((d, i) => { d.classList.toggle('on', i === k); d.classList.toggle('done', i < k); });
      }
      prog.style.transform = `scaleX(${tl.progress()})`;
      listeners.forEach(f => f(tl.progress()));
    }
    function setBtn() {
      const done = tl && tl.progress() >= 1;
      playB.textContent = done ? 'Replay' : (tl && tl.isActive() ? 'Pause' : 'Play');
      playB.setAttribute('aria-label', playB.textContent + ' animation');
      root.classList.toggle('ended', !!done);
    }
    function build() {
      const p = tl ? tl.progress() : 0;
      if (tl) tl.kill();
      st.innerHTML = scene.html(mode);
      cam = st.querySelector('.k-cam');
      gsap.set(cam, { transformOrigin: '0 0', x: 0, y: 0, scale: 1 });
      const svg = st.querySelector('svg.flows');
      if (svg) svg.setAttribute('viewBox', `0 0 ${st.offsetWidth} ${st.offsetHeight}`);
      tl = gsap.timeline({ paused: true, onUpdate: sync, onComplete: () => { sync(); setBtn(); root.dispatchEvent(new Event('filmend')); } });
      const q = s => st.querySelector(s), qa = s => [...st.querySelectorAll(s)];
      scene.build({ st, cam, svg, tl, mode, q, qa, rect: el => rect(el, st), pad, union, camTo: (r, z, at, d) => camTo(tl, cam, r, z, at, d), fitZoom: (r, m) => fitZoom(cam, r, m), flow: (a, b, o) => flow(svg, a, b, o), drawFlow: (f, at) => drawFlow(tl, f, at), type: (el, at, c) => type(tl, el, at, c), count: (el, a, b, at, d, f) => count(tl, el, a, b, at, d, f), T, E });
      lastBeat = -1;
      tl.progress(reduce ? 1 : p, false); sync();
      if (!reduce && active && vis && !userPaused && tl.progress() < 1) tl.play();
      setBtn();
    }
    function fit() {
      const W = view.clientWidth; if (!W) return;
      const m = W < (scene.portAt || 720) ? 'port' : 'land';
      const [w, h] = scene.size[m];
      if (m !== mode) {
        mode = m; st.classList.toggle('port', m === 'port'); st.classList.toggle('land', m === 'land');
        st.style.width = w + 'px'; st.style.height = h + 'px'; view.style.aspectRatio = `${w} / ${h}`;
        st.style.transform = `scale(${W / w})`;
        build();
      }
      st.style.transform = `scale(${W / w})`;
    }
    playB.addEventListener('click', () => {
      if (tl.progress() >= 1) { userPaused = false; tl.restart(); }
      else if (tl.isActive()) { userPaused = true; tl.pause(); }
      else { userPaused = false; tl.play(); }
      setBtn();
    });
    new ResizeObserver(fit).observe(view);
    new IntersectionObserver(es => es.forEach(e => {
      vis = e.isIntersecting;
      if (!tl || reduce) return;
      if (vis && active && !userPaused && tl.progress() < 1) tl.play(); else if (!vis) tl.pause();
      setBtn();
    }), { threshold: .45 }).observe(view);
    fit();
    root.__film = { get tl() { return tl; } };   // inspection hook

    return {
      el: root,
      onProgress: f => listeners.push(f),
      /* swap to another scene in the same frame (used by the journey stepper) */
      setScene(sc, play = true) {
        if (tl) { tl.kill(); tl = null; }
        scene = sc; mode = null; makeDots(); fit();
        if (play && !reduce && tl) { userPaused = false; tl.restart(); if (!vis) tl.pause(); }
        setBtn();
      },
      get paused() { return userPaused; },
      get ended() { return tl && tl.progress() >= 1; },
      activate(on) {
        active = on; if (!tl) return;
        if (on) { userPaused = false; fit(); if (!reduce) { tl.restart(); if (!vis) tl.pause(); } }
        else tl.pause();
        setBtn();
      }
    };
  }

  window.SRScenes = window.SRScenes || {};
  window.SRK = { film, reduce, T, E };
})();
