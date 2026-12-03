/* Fills <span data-price="solution-slug"> with a starting price from pricing.js, so solution
   pages never carry a stale hard-coded number. */
import { SERVICES, money } from './pricing.js?v=3';
document.querySelectorAll('[data-price]').forEach(el => {
  const s = SERVICES.find(x => x.slug === el.dataset.price && x.id !== 'ads');
  if (!s) return;
  const t = s.tiers ? s.tiers[0] : s;
  el.textContent = `Typically from ${money(t.build[0])} to build, plus ${money(t.monthly[0])}/mo`;
});
