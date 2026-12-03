/* "Start where it hurts": three paths, one film at a time (segmented control). */
(() => {
  const root = document.querySelector('.paths-ui'); if (!root || !window.SRK || !window.gsap) return;
  const tabs = [...root.querySelectorAll('.seg [role=tab]')], panels = [...root.querySelectorAll('.pp')];
  const films = {};
  let cur = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');

  function mount(i) {
    if (films[i] !== undefined) return films[i];
    const el = panels[i].querySelector('.film'); const sc = el && window.SRScenes[el.dataset.scene];
    if (!sc) return (films[i] = null);
    const f = SRK.film(el, sc);
    const bar = tabs[i].querySelector('.seg-bar');
    f.onProgress(p => { bar.style.transform = `scaleX(${p})`; });
    // at the end, suggest the next path (recognition: the next step is always visible)
    const nb = document.createElement('button'); nb.type = 'button'; nb.className = 'film-next';
    const n = (i + 1) % tabs.length; nb.innerHTML = `Next: ${tabs[n].querySelector('span').textContent} <span aria-hidden="true">→</span>`;
    nb.addEventListener('click', () => show(n, true));
    el.querySelector('.film-ctl').prepend(nb);
    return (films[i] = f);
  }
  function show(i, focus) {
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    panels.forEach((p, k) => { p.hidden = k !== i; });
    Object.entries(films).forEach(([k, f]) => f && f.activate(+k === i));
    const f = mount(i); if (f) f.activate(true);
    cur = i; if (focus) tabs[i].focus({ preventScroll: true });
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(i));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault(); show((cur + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length, true);
    });
  });
  show(cur < 0 ? 0 : cur);
})();
