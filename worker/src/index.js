/* serviceroad.ca/api/* — takes estimate and call requests from the site.
   Saves every request to D1 first, then emails it to the address in the NOTIFY_TO secret
   (a verified Email Routing destination, so no API keys are involved). Prices are
   recalculated here from the same pricing module the page uses, so the inbox never trusts
   numbers sent by the browser. */
import { handleAsk } from './ask.js';
import { estimate, range, SERVICES, TEAM, SITES, TIMELINE, TOOLS, INDUSTRIES, PRICING_VERSION } from '../../quote/pricing.js';

const ORIGINS = new Set(['https://serviceroad.ca', 'https://www.serviceroad.ca']);
const FROM_LOCAL = 'quotes';
const MAX_BODY = 24_000;
const PER_HOUR = 6;

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
});
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
const oneOf = (v, list) => list.includes(v) ? v : '';
const ADDR_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

function makeRef() {
  const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', b = crypto.getRandomValues(new Uint8Array(6));
  return 'SR-' + [...b].map(x => a[x % a.length]).join('');
}
async function hashIp(ip) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('sr-quote:' + ip));
  return [...new Uint8Array(d)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
}

function parse(body) {
  const kind = body.kind === 'call' ? 'call' : 'estimate';
  const c = body.contact || {};
  const contact = {
    name: clean(c.name, 120), company: clean(c.company, 160), addr: clean(c.email, 200).toLowerCase(),
    phone: clean(c.phone, 40), prefer: oneOf(c.prefer, ['email', 'phone', 'text']) || 'email',
  };
  if (!contact.name) return { error: 'Add your name.' };
  if (!ADDR_RE.test(contact.addr)) return { error: 'That email doesn’t look right.' };

  const a = body.answers || {};
  const ids = new Set(SERVICES.map(s => s.id));
  const services = (Array.isArray(a.services) ? a.services : []).slice(0, 12)
    .filter(s => s && ids.has(s.id))
    .map(s => { const svc = SERVICES.find(x => x.id === s.id);
      return { id: s.id, tier: svc.tiers && svc.tiers.some(t => t.id === s.tier) ? s.tier : undefined }; });
  const answers = {
    services,
    industry: oneOf(a.industry, INDUSTRIES),
    team: oneOf(a.team, TEAM.map(x => x.id)) || 't1',
    sites: oneOf(a.sites, SITES.map(x => x.id)) || 's1',
    timeline: oneOf(a.timeline, TIMELINE.map(x => x.id)) || 'quarter',
    tools: (Array.isArray(a.tools) ? a.tools : []).filter(t => TOOLS.includes(t)).slice(0, TOOLS.length),
  };
  if (kind === 'estimate' && !services.length) return { error: 'Pick at least one thing.' };

  return {
    kind, contact, answers,
    pain: clean(body.pain, 200), start: clean(body.start, 120),
    notes: clean(body.notes, 2000),
    page: clean(body.page, 300), referrer: clean(body.referrer, 300),
  };
}

const label = (list, id) => (list.find(x => x.id === id) || {}).label || id;

function messageText(ref, r, est) {
  const c = r.contact, a = r.answers;
  const L = [];
  L.push(`${r.kind === 'call' ? 'Call request' : 'Estimate request'} ${ref}`, '');
  L.push(`Name:     ${c.name}`, `Company:  ${c.company || '-'}`, `Email:    ${c.addr}`, `Phone:    ${c.phone || '-'}`, `Prefers:  ${c.prefer}`, '');
  if (r.kind === 'call') L.push(`Slowing them down: ${r.pain || '-'}`, `How to start:      ${r.start || '-'}`, '');
  if (est) {
    L.push('ESTIMATE SHOWN');
    est.lines.forEach(l => L.push(`  ${l.name}: ${range(l.build)}${l.monthly[1] ? ` + ${range(l.monthly)}/mo` : ''}`));
    L.push(`  Build total:  ${range(est.build)}`, `  Monthly:      ${range(est.monthly)}/mo`, `  Timeline:     ${est.weeks[0]}–${est.weeks[1]} weeks`,
      `  Proof:        ${range(est.proof)}`, `  ${est.bundle ? 'Bundle discount applied. ' : ''}${est.rush ? 'Rush uplift applied. ' : ''}Pricing ${PRICING_VERSION}`, '');
    L.push('ABOUT THEM', `  Industry: ${a.industry || '-'}`, `  Team:     ${label(TEAM, a.team)}`, `  Sites:    ${label(SITES, a.sites)}`,
      `  Timeline: ${label(TIMELINE, a.timeline)}`, `  Uses:     ${a.tools.join(', ') || '-'}`, '');
  }
  L.push('NOTES', r.notes || '-', '', `From page: ${r.page || '-'}`, `Referrer:  ${r.referrer || '-'}`, '', 'Reply to this message to answer them directly.');
  return L.join('\n');
}

async function handleQuote(request, env) {
  const origin = request.headers.get('origin') || '';
  if (!ORIGINS.has(origin) && !(env.DEV_ORIGIN && origin === env.DEV_ORIGIN)) return json({ error: 'Not allowed.' }, 403);
  if (!(request.headers.get('content-type') || '').includes('application/json')) return json({ error: 'Expected JSON.' }, 415);
  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ error: 'Too large.' }, 413);
  let body; try { body = JSON.parse(raw); } catch { return json({ error: 'Bad request.' }, 400); }

  const ref = makeRef();
  /* Bots: filled the hidden field or submitted faster than a person can. Look successful, do nothing. */
  if (clean(body.website, 200) || (typeof body.elapsed === 'number' && body.elapsed < 2500)) return json({ ok: true, ref });

  const r = parse(body);
  if (r.error) return json({ error: r.error }, 422);

  const ip = request.headers.get('cf-connecting-ip') || '';
  const ipHash = ip ? await hashIp(ip) : '';
  if (ipHash) {
    const row = await env.DB.prepare('SELECT COUNT(*) AS n FROM requests WHERE ip_hash = ?1 AND created_at > ?2')
      .bind(ipHash, Date.now() - 3600_000).first();
    if ((row?.n ?? 0) >= PER_HOUR) return json({ error: 'Too many requests from your network. Please use the email address at the bottom of the page.' }, 429);
  }

  const est = r.kind === 'estimate' ? estimate(r.answers) : null;
  await env.DB.prepare(`INSERT INTO requests (ref, created_at, kind, name, company, email, phone, prefer, answers, estimate, pain, start, notes, page, referrer, ip_hash, country, user_agent, email_status)
    VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, 'pending')`)
    .bind(ref, Date.now(), r.kind, r.contact.name, r.contact.company, r.contact.addr, r.contact.phone, r.contact.prefer,
      JSON.stringify(r.answers), est ? JSON.stringify(est) : null, r.pain, r.start, r.notes, r.page, r.referrer,
      ipHash, clean(request.cf?.country, 4), clean(request.headers.get('user-agent'), 300)).run();

  let status = 'sent';
  try {
    if (!env.NOTIFY_TO || !env.SITE_DOMAIN) throw new Error('NOTIFY_TO or SITE_DOMAIN is not set');
    const who = r.contact.company ? `${r.contact.company} (${r.contact.name})` : r.contact.name;
    await env.EMAIL.send({
      from: { email: `${FROM_LOCAL}@${env.SITE_DOMAIN}`, name: 'Service Road website' },
      to: env.NOTIFY_TO, replyTo: { email: r.contact.addr, name: r.contact.name },
      subject: r.kind === 'call' ? `Call request: ${who} · ${ref}` : `Estimate: ${who} · ${range(est.build)} · ${ref}`,
      text: messageText(ref, r, est),
    });
  } catch (e) {
    status = 'failed';
    console.error(JSON.stringify({ level: 'ERROR', message: 'notify failed', ref, error: String(e?.message || e) }));
  }
  await env.DB.prepare('UPDATE requests SET email_status = ?1 WHERE ref = ?2').bind(status, ref).run();
  console.log(JSON.stringify({ level: 'INFO', message: 'request saved', ref, kind: r.kind, notify: status }));
  return json({ ok: true, ref });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/ask') {
      const dev = env.DEV_ORIGIN && request.headers.get('origin') === env.DEV_ORIGIN;
      const cors = dev ? { 'access-control-allow-origin': env.DEV_ORIGIN, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type' } : {};
      if (dev && request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
      let res;
      if (request.method !== 'POST') res = json({ error: 'Method not allowed.' }, 405);
      else {
        try { const r = await handleAsk(request, env); res = json(r.body, r.status); }
        catch (e) {
          console.error(JSON.stringify({ level: 'ERROR', message: 'ask failed', error: String(e?.message || e) }));
          res = json({ error: 'The assistant is unavailable. Call or text 780-402-0959.' }, 500);
        }
      }
      for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
      return res;
    }
    if (url.pathname === '/api/quote') {
      /* Local development only: the page on localhost talks to `wrangler dev` cross-origin. */
      const dev = env.DEV_ORIGIN && request.headers.get('origin') === env.DEV_ORIGIN;
      const cors = dev ? { 'access-control-allow-origin': env.DEV_ORIGIN, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type' } : {};
      if (dev && request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
      let res;
      if (request.method !== 'POST') res = json({ error: 'Method not allowed.' }, 405);
      else {
        try { res = await handleQuote(request, env); }
        catch (e) {
          console.error(JSON.stringify({ level: 'ERROR', message: 'quote handler failed', error: String(e?.message || e) }));
          res = json({ error: 'Something went wrong on our side.' }, 500);
        }
      }
      for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
      return res;
    }
    return json({ error: 'Not found.' }, 404);
  },
};
