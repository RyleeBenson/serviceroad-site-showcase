/* Journey stepper: seven tabs drive one film frame; the job-progress rail shows where the job is. */
(() => {
  const root = document.getElementById('jfilm'); if (!root || !window.SRK || !window.SRDemo) return;
  const STEPS = SRDemo.STEPS, n = STEPS.length;
  const MORE = {
    found: ['Pages that load in under a second on a phone', 'Local search set up: Google Business Profile, service areas, reviews', 'Quote form with real prices, open at 10 pm'],
    intake: ['Answers texts and missed calls in seconds, 24/7', 'Shows its confidence on every field and asks when it isn’t sure', 'Escalation words you choose ring the right person'],
    quote: ['Live prices from your own rate sheet', 'Customers pick a slot you actually have open', 'Deposit taken and confirmation texted automatically'],
    dispatch: ['One board for every run, yard and driver', 'Runs sent by text: drivers don’t need a new app', 'Unconfirmed runs flagged, with a fix suggested'],
    proof: ['Photo, signature, time and GPS on every job', 'The customer gets a copy straight away', 'Disputes settled with a link, not an argument'],
    invoice: ['Invoices drafted from the finished job', 'Synced to QuickBooks or Xero, never typed twice', 'Payment status flows back to the job'],
    report: ['A 7 am summary of yesterday on your phone', 'Overdue units and stale quotes flagged', 'Fixes drafted for you to approve in one tap']
  };
  const LIT = { found: 1, intake: 1, quote: 2, dispatch: 3, proof: 4, invoice: 6, report: 6 };
  const tabs = document.getElementById('jtabs'), rail = [...root.querySelectorAll('.jrail2 li')];
  tabs.innerHTML = STEPS.map((s, i) => `<button type="button" role="tab" aria-selected="false" data-i="${i}"><b>${String(i + 1).padStart(2, '0')}</b><span>${s.t}</span><i></i></button>`).join('');
  const tb = [...tabs.children];
  const pain = document.getElementById('jpain'), fix = document.getElementById('jfix'), more = document.getElementById('jmore'), link = document.getElementById('jlink');
  let cur = 0, holdT;
  const film = SRK.film(root, SRScenes['j-' + STEPS[0].k]);
  film.onProgress(p => { tb[cur].querySelector('i').style.transform = `scaleX(${p})`; });

  function go(i, user) {
    i = (i + n) % n; cur = i; clearTimeout(holdT);
    const s = STEPS[i];
    tb.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; t.classList.toggle('done', k < i); t.querySelector('i').style.transform = k < i ? 'scaleX(1)' : 'scaleX(0)'; });
    rail.forEach((li, k) => { li.classList.toggle('on', k < LIT[s.k]); li.classList.toggle('now', k === LIT[s.k] - 1); });
    pain.textContent = s.pain; fix.textContent = s.fix;
    more.innerHTML = MORE[s.k].map(m => `<li>${m}</li>`).join(''); link.href = s.href; link.textContent = `See ${s.t.toLowerCase()} in detail`;
    if (user && tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: tb[i].offsetLeft - 16, behavior: 'smooth' });
    film.setScene(SRScenes['j-' + s.k]);
  }
  /* auto-advance after a short hold, unless the visitor paused */
  root.addEventListener('filmend', () => { holdT = setTimeout(() => { if (!film.paused && root.getBoundingClientRect().top < innerHeight) go(cur + 1); }, 1800); });
  tb.forEach((t, i) => {
    t.addEventListener('click', () => go(i, true));
    t.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(cur + (e.key === 'ArrowRight' ? 1 : -1), true); tb[cur].focus(); } });
  });
  document.getElementById('jprev').addEventListener('click', () => go(cur - 1, true));
  document.getElementById('jnext').addEventListener('click', () => go(cur + 1, true));
  go(0);
})();
