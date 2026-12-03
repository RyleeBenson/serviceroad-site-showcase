/* Home: staggered reveal of the field record cards and their starting prices from quote/pricing.js. */
import { SERVICES, money } from '../quote/pricing.js?v=3';
document.querySelectorAll('[data-from-id]').forEach(el => { const s = SERVICES.find(x => x.id === el.dataset.fromId); if (s) el.textContent = `From ${money(s.build[0])} + ${money(s.monthly[0])}/mo`; });
const cards = [...document.querySelectorAll('.fr-card')];
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const i = cards.indexOf(e.target); setTimeout(() => e.target.classList.add('in'), (i % 6) * 90); io.unobserve(e.target); }), { threshold: .15 });
cards.forEach(c => io.observe(c));
