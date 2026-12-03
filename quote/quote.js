/* /quote estimator. Prices come from pricing.js, the same module the /api/quote Worker uses. */
import * as P from './pricing.js?v=3';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SRC = {
  INDUSTRIES: P.INDUSTRIES.map(x => ({ id: x, label: x })),
  TEAM: P.TEAM, SITES: P.SITES, TIMELINE: P.TIMELINE,
  TOOLS: P.TOOLS.map(x => ({ id: x, label: x })),
  PREFER: [{ id: 'email', label: 'Email' }, { id: 'phone', label: 'Phone call' }, { id: 'text', label: 'Text' }],
};
const DEFAULTS = { team: 't1', sites: 's1', timeline: 'quarter', prefer: 'email' };
const form = $('#qform'), steps = [...form.querySelectorAll('.q-step')], LAST = steps.length - 1;
const startedAt = Date.now();
const API = location.hostname === 'localhost' ? 'http://localhost:8797/api/quote' : '/api/quote';
const F = n => form.elements.namedItem(n);
let step = 0;

/* ---------- build the controls ---------- */
const fromPrice = s => P.money((s.tiers ? s.tiers[0] : s).build[0]);
$('#qservices').innerHTML = P.GROUPS.map(g => `
  <div class="q-group"><p class="q-group-h">${esc(g.name)}</p><div class="q-cards">
  ${P.SERVICES.filter(s => s.group === g.id).map(s => `
    <div class="q-card" data-id="${s.id}">
      <label class="q-card-main"><input type="checkbox" name="svc" value="${s.id}">
        <span class="q-tick" aria-hidden="true"></span>
        <span class="q-card-t"><b>${esc(s.name)}</b><span class="q-pain">“${esc(s.pain)}”</span></span>
        <span class="q-from">from ${fromPrice(s)}</span></label>
      ${s.tiers ? `<div class="q-tiers" role="radiogroup" aria-label="${esc(s.name)} size" hidden>${s.tiers.map((t, i) => `
        <label class="q-tier"><input type="radio" name="tier-${s.id}" value="${t.id}"${i === 1 ? ' checked' : ''}>
          <span><b>${esc(t.name)}</b> <em>${P.range(t.build)}</em><small>${esc(t.desc)}</small></span></label>`).join('')}</div>` : ''}
    </div>`).join('')}
  </div></div>`).join('');

form.querySelectorAll('.q-chips').forEach(box => {
  const name = box.dataset.name, kind = box.dataset.kind === 'check' ? 'checkbox' : 'radio';
  box.innerHTML = SRC[box.dataset.src].map(o => `<label class="q-chip"><input type="${kind}" name="${name}" value="${esc(o.id)}"${DEFAULTS[name] === o.id ? ' checked' : ''}><span>${esc(o.label)}</span></label>`).join('');
});

/* Preselect from ?need=<solution slug or service id> (links from solution pages). */
const need = new URLSearchParams(location.search).get('need');
if (need) {
  const svc = P.SERVICES.find(s => s.id === need) || P.SERVICES.find(s => s.slug === need && s.id !== 'ads');
  const box = svc && form.querySelector(`input[name=svc][value="${svc.id}"]`);
  if (box) box.checked = true;
}

/* ---------- read answers ---------- */
const val = n => (form.querySelector(`input[name="${n}"]:checked`) || {}).value || '';
const vals = n => [...form.querySelectorAll(`input[name="${n}"]:checked`)].map(i => i.value);
function answers() {
  return {
    services: vals('svc').map(id => ({ id, tier: val('tier-' + id) || undefined })),
    industry: val('industry'), team: val('team'), sites: val('sites'),
    timeline: val('timeline'), tools: vals('tools'),
  };
}

/* ---------- summary ---------- */
function summaryHTML(est, compact) {
  if (!est) return '<p class="q-empty">Pick what you need and your range shows up here.</p>';
  const lines = est.lines.map(l => `<li><span>${esc(l.name)}</span><b>${P.range(l.build)}</b></li>`).join('');
  const notes = [
    est.bundle && 'Includes 10% off for building three or more pieces together.',
    est.rush && 'Includes about 15% for starting this month.',
    ...est.notes,
  ].filter(Boolean).map(n => `<li>${esc(n)}</li>`).join('');
  return `
    <div class="q-fig"><p class="q-sum-k">One-time build</p><p class="q-big">${P.range(est.build)}</p></div>
    <div class="q-figs">
      <div><p class="q-sum-k">Monthly after launch</p><p class="q-mid">${P.range(est.monthly)}<small>/mo</small></p></div>
      <div><p class="q-sum-k">Live in about</p><p class="q-mid">${est.weeks[0]}–${est.weeks[1]}<small> weeks</small></p></div>
    </div>
    <ul class="q-lines">${lines}</ul>
    <div class="q-first"><p class="q-sum-k">Start with</p><p><b>A two-week proof, ${P.range(est.proof)}.</b> One problem fixed on your real jobs, credited in full toward the build if you go ahead.</p></div>
    ${notes && !compact ? `<ul class="q-notes">${notes}</ul>` : ''}
    <p class="q-fine">An estimate, not a quote. CAD, before GST. Your route map sets a fixed price for each stage before any work starts.</p>`;
}
let last = '';
function render() {
  const a = answers(), est = P.estimate(a);
  form.querySelectorAll('.q-card').forEach(c => {
    const on = c.querySelector('input[name=svc]').checked;
    c.classList.toggle('on', on);
    const t = c.querySelector('.q-tiers'); if (t) t.hidden = !on;
  });
  const html = summaryHTML(est);
  if (html !== last) {
    const body = $('#qsumbody'); body.innerHTML = html; last = html;
    body.classList.remove('bump'); void body.offsetWidth; body.classList.add('bump');
  }
  $('#qbar').textContent = est ? `${P.range(est.build)} to build` : 'Pick what you need';
  $('#qsum').classList.toggle('has', !!est);
  return est;
}
form.addEventListener('change', render);

/* ---------- steps ---------- */
const stepLis = [...$('#qsteps').children];
function go(n, quiet) {
  step = Math.max(0, Math.min(LAST, n));
  steps.forEach((s, i) => { s.hidden = i !== step; });
  stepLis.forEach((li, i) => { li.classList.toggle('on', i === step); li.classList.toggle('done', i < step);
    li.setAttribute('aria-current', i === step ? 'step' : 'false'); });
  $('#qback').hidden = step === 0;
  $('#qnext').hidden = step === LAST;
  $('#qsend').hidden = step !== LAST;
  hideErr();
  if (quiet) return;
  const top = $('#qapp').getBoundingClientRect().top;
  if (top < 0) window.scrollBy({ top: top - 90, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  steps[step].querySelector('legend').focus?.();
}
steps.forEach(s => s.querySelector('legend').setAttribute('tabindex', '-1'));
function err(msg) { const e = $('#qerr'), box = steps[step].querySelector('.q-err') || e; box.textContent = msg; box.hidden = false; }
function hideErr() { form.querySelectorAll('.q-err').forEach(e => { e.hidden = true; }); }
/* step 0 needs its own error line */
steps[0].insertAdjacentHTML('beforeend', '<p class="q-err" role="alert" hidden></p>');

function valid(n) {
  if (n === 0 && !vals('svc').length) { err('Pick at least one thing to see a range.'); return false; }
  if (n === LAST) {
    const name = F('name').value.trim(), email = F('email').value.trim();
    if (!name) { err('Add your name so we know who to reply to.'); F('name').focus(); return false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err('That email doesn’t look right.'); F('email').focus(); return false; }
  }
  return true;
}
$('#qnext').addEventListener('click', () => { if (valid(step)) go(step + 1); });
$('#qback').addEventListener('click', () => go(step - 1));
stepLis.forEach((li, i) => li.addEventListener('click', () => { if (i < step || (i > step && [...Array(i).keys()].every(valid))) go(i); }));

/* mobile summary drawer */
$('#qsumtoggle').addEventListener('click', () => {
  const open = $('#qsum').classList.toggle('open');
  $('#qsumtoggle').setAttribute('aria-expanded', open);
});

/* ---------- send ---------- */
function mailtoFallback(a, est) {
  const lines = est ? est.lines.map(l => `- ${l.name}: ${P.range(l.build)}`).join('\n') : '';
  const body = `Hi Rylee,\n\nI used the estimator on serviceroad.ca.\n\n${lines}\nBuild: ${est ? P.range(est.build) : '-'}\nMonthly: ${est ? P.range(est.monthly) : '-'}\n\nName: ${F('name').value}\nCompany: ${F('company').value}\nPhone: ${F('phone').value}\n\n${F('notes').value}`;
  return `mailto:hello@example.com?subject=${encodeURIComponent('Estimate request')}&body=${encodeURIComponent(body)}`;
}
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!valid(LAST)) return;
  const a = answers(), est = P.estimate(a), btn = $('#qsend');
  btn.disabled = true; btn.textContent = 'Sending…';
  try {
    const res = await fetch(API, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      signal: AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined,
      body: JSON.stringify({
        answers: a, notes: F('notes').value.trim(), website: F('website').value,
        contact: { name: F('name').value.trim(), company: F('company').value.trim(), email: F('email').value.trim(), phone: F('phone').value.trim(), prefer: val('prefer') },
        page: location.pathname + location.search, referrer: document.referrer.slice(0, 300), elapsed: Date.now() - startedAt,
      }),
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok || !j.ref) throw new Error(j.error || 'send failed');
    $('#qref').textContent = j.ref;
    $('#qdonesum').innerHTML = `<div class="q-sum q-sum-static">${summaryHTML(est, true)}</div>`;
    $('#qapp').hidden = true; const done = $('#qdone'); done.hidden = false; done.focus();
    done.scrollIntoView({ block: 'start', behavior: 'smooth' });
  } catch (x) {
    err('');
    const box = $('#qerr');
    box.innerHTML = `That didn’t go through. <a href="${esc(mailtoFallback(a, est))}">Send it by email instead</a>, or try again in a minute.`;
    box.hidden = false;
  } finally { btn.disabled = false; btn.textContent = 'Send my estimate'; }
});

$('#qapp').hidden = false;
render();
go(0, true);
