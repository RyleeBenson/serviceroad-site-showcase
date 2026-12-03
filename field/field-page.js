/* Field record pages: reveal on scroll, the live estimate (prices from quote/pricing.js), and the quote form,
   which posts to the same /api/quote Worker as the estimator, so the inbox gets the same recalculated price. */
import { SERVICES, TEAM, estimate, money, range } from '../quote/pricing.js?v=3';

const root = document.querySelector('[data-fp]'); if (!root) throw new Error('no field page');
const id = root.dataset.fp, svc = SERVICES.find(s => s.id === id);
const qty = root.dataset.qty ? JSON.parse(root.dataset.qty) : null;   // {label, unit, min, max, step, value, per:[lo,hi] once, monthly:[lo,hi], who}
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Reveal */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .14 });
document.querySelectorAll('.rv, .fp-flow').forEach(el => io.observe(el));

/* "Typically from" line */
document.querySelectorAll('[data-from]').forEach(el => { el.innerHTML = `Typically from <b>${money(svc.build[0])}</b> to build, plus <b>${money(svc.monthly[0])}/mo</b>`; });

/* Live estimate */
const $ = s => root.querySelector(s);
const teamBox = $('#fpTeam'), slider = $('#fpQty'), out = $('#fpQtyOut');
if (teamBox) teamBox.innerHTML = TEAM.map((t, i) => `<label><input type="radio" name="team" value="${t.id}"${i === 1 ? ' checked' : ''}><span>${t.label}</span></label>`).join('');
function count(el, to) {
  if (reduce || !el.dataset.v) { el.textContent = to; el.dataset.v = to; return; }
  el.textContent = to; el.dataset.v = to;
  el.animate([{ opacity: .35, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
}
function current() {
  const team = (root.querySelector('input[name=team]:checked') || {}).value || 't2';
  const est = estimate({ services: [{ id }], team, sites: 's1', timeline: 'quarter', tools: [] });
  const n = slider ? Number(slider.value) : 0;
  return { team, est, n };
}
function render() {
  const { est, n } = current(); if (!est) return;
  count($('#fpBuild'), range(est.build));
  count($('#fpMonthly'), `${range(est.monthly)}/mo`);
  $('#fpWeeks').textContent = `${est.weeks[0]}–${est.weeks[1]} weeks`;
  if (qty && slider) {
    out.textContent = n;
    const once = qty.per ? [qty.per[0] * n, qty.per[1] * n] : null, mo = qty.monthly ? [qty.monthly[0] * n, qty.monthly[1] * n] : null;
    $('#fpHw').textContent = [once && once[1] ? `${range(once)} once` : '', mo && mo[1] ? `${range(mo)}/mo` : ''].filter(Boolean).join(' + ') || 'None';
  }
}
root.addEventListener('input', e => { if (e.target.closest('#fpTeam') || e.target === slider) render(); });
render();

/* Quote form */
const form = $('#fpForm'), err = $('#fpErr');
const API = location.hostname === 'localhost' || location.hostname === '127.0.0.1' ? 'http://localhost:8797/api/quote' : '/api/quote';
form?.addEventListener('submit', async e => {
  e.preventDefault(); err.hidden = true;
  const f = new FormData(form);
  if (f.get('website')) return;   // honeypot
  const { team, n } = current();
  const extras = [...form.querySelectorAll('[data-extra]')].map(el => { const v = el.type === 'checkbox' ? (el.checked ? 'yes' : '') : String(el.value).trim(); return v ? `${el.dataset.extra}: ${v}` : ''; }).filter(Boolean);
  if (qty && slider) extras.unshift(`${qty.label}: ${n}`);
  const notes = [extras.join(' · '), String(f.get('notes') || '').trim()].filter(Boolean).join('\n\n');
  const btn = form.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Sending…';
  try {
    const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
      kind: 'estimate',
      contact: { name: f.get('name'), company: f.get('company'), email: f.get('email'), phone: f.get('phone'), prefer: f.get('prefer') || 'email' },
      answers: { services: [{ id }], team, sites: 's1', timeline: f.get('timeline') || 'quarter', industry: f.get('industry') || '', tools: [] },
      notes: notes.slice(0, 2000), start: svc.name, page: location.pathname, referrer: document.referrer.slice(0, 300),
    }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Something went wrong. Call or text 780-402-0959.');
    form.hidden = true;
    const done = $('#fpDone'); done.hidden = false; $('#fpRef').textContent = j.ref; done.focus();
  } catch (x) { err.textContent = x.message || 'Couldn’t send. Call or text 780-402-0959.'; err.hidden = false; btn.disabled = false; btn.textContent = 'Send my quote request'; }
});
