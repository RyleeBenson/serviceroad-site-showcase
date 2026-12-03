/* Home v6: nav state, the morning showcase (screen follows the chapter you're reading), prices, contact form.
   Native scroll only. Nothing scrubs or pins the page; the stage just shows the screen for the chapter in view. */
import { PRODUCT, money } from '../quote/pricing.js?v=3';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* nav */
const nav = $('#nav');
const onScroll = () => nav.classList.toggle('scrolled', scrollY > 24);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* the morning: each chapter gets its own copy of its screen for narrow layouts; wide layouts use the sticky stage */
const shots = $$('.mn-stage .shot'), chapters = $$('.mn-steps .ch'), rail = $$('.mn-rail a');
chapters.forEach((ch, i) => {
  const src = shots[i]; if (!src) return;
  const copy = src.cloneNode(true); copy.className = 'ch-shot'; copy.removeAttribute('aria-hidden');
  const img = $('img', copy); if (img) img.alt = $('h3', ch).textContent;
  ch.append(copy);
});
let current = -1;
function show(i) {
  if (i === current) return; current = i;
  shots.forEach((s, k) => s.classList.toggle('on', k === i));
  rail.forEach((a, k) => a.classList.toggle('on', k === i));
}
const io = new IntersectionObserver(entries => {
  const vis = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (vis) show(+vis.target.dataset.shot);
}, { rootMargin: '-35% 0px -35% 0px', threshold: [0, .25, .5, .75, 1] });
chapters.forEach(ch => io.observe(ch));
show(0);

/* prices: shown only once Rylee sets them in quote/pricing.js PRODUCT */
if (PRODUCT) $$('[data-price]').forEach(el => {
  const t = PRODUCT.tiers?.[el.dataset.price]; if (!t || t.perUser == null) return;
  el.innerHTML = `<b>${money(t.perUser)}</b>${el.dataset.price === 'field' ? 'added ' : ''}per user, per month`;
});

/* contact form: posts to /api/quote (the same Worker as the estimator), falls back to email */
const form = $('#cform');
const API = location.hostname === 'localhost' ? 'http://localhost:8797/api/quote' : '/api/quote';
const started = Date.now();
form?.addEventListener('submit', async e => {
  e.preventDefault();
  const f = new FormData(form), g = k => (f.get(k) || '').toString().trim();
  const btn = $('button[type=submit]', form), note = $('.cform-note', form);
  const body = `Name: ${g('name')}\nCompany: ${g('company')}\nPhone: ${g('phone')}\nTrucks: ${g('trucks')}\nCosting them most: ${g('pain')}`;
  btn.disabled = true; btn.textContent = 'Sending…';
  try {
    const res = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
      kind: 'call', pain: g('pain'), start: '20-minute walkthrough', notes: g('trucks') ? `Trucks: ${g('trucks')}` : '', website: g('website'),
      contact: { name: g('name'), company: g('company'), email: g('email'), phone: g('phone'), prefer: g('phone') ? 'phone' : 'email' },
      page: location.pathname, referrer: document.referrer.slice(0, 300), elapsed: Date.now() - started }) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok || !j.ref) throw new Error(j.error || 'failed');
    form.innerHTML = `<div class="cf-done"><p class="cf-q">Got it, ${g('name').split(' ')[0].replace(/[<>&"]/g, '')}.</p><p>We'll reply the same business day with a time for your walkthrough. Your reference is <b>${j.ref}</b>.</p><p><a href="https://demo.serviceroad.ca/try" rel="noopener">Try the demo in the meantime →</a></p></div>`;
  } catch {
    btn.disabled = false; btn.textContent = 'Book my walkthrough';
    note.innerHTML = `That didn't go through. Call or text 780-402-0959, or <a href="mailto:hello@example.com?subject=${encodeURIComponent('Walkthrough: ' + (g('company') || g('name')))}&body=${encodeURIComponent(body)}">send it by email</a>.`;
  }
});
