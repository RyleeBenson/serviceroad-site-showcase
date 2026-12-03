/* Service Road estimator: the one place prices live.
   Used by the /quote page in the browser and by the /api/quote Worker, so the number a
   visitor sees is the number that lands in the inbox. All figures are CAD, before GST.
   Approved by Rylee 2026-11-21 (docs/pricing.md). Field record pieces added 2026-11-28 from
   solutions-services-app/docs/FIELD-SIGNALS-PRICING.md. */

export const PRICING_VERSION = '2026-11-v3';

/* Service Road Ops, the product, priced per user per month (homepage #price), changed from
   per truck on 2026-12-03. perUser stays null until Rylee sets it; no product price is shown until then. */
export const PRODUCT = {
  minimumMonthly: null,
  tiers: {
    run: { name: 'Run the day', perUser: null },
    owner: { name: 'Owner', perUser: null },
    field: { name: 'Field record', perUser: null },
  },
};

/* build = one-time range for that piece, monthly = hosting, support and running costs. */
export const SERVICES = [
  { id: 'websites', slug: 'websites-and-search', group: 'win', name: 'Website & local search',
    pain: 'Nobody can find us online.',
    tiers: [
      { id: 'essentials', name: 'Essentials', desc: 'Up to 6 pages, quote form, Google Business profile set up.', build: [3500, 6000], monthly: [75, 150], weeks: [3, 5] },
      { id: 'growth', name: 'Growth', desc: 'Up to 20 pages: a page per service and area you cover, local SEO, reviews and enquiry tracking.', build: [6500, 12000], monthly: [150, 300], weeks: [5, 8] },
      { id: 'booking', name: 'Growth + online booking', desc: 'Everything in Growth, plus live prices, availability and booking on the site.', build: [11000, 19000], monthly: [250, 450], weeks: [7, 11] },
    ],
    includes: ['Copy written with you, in your words', 'Built to load in about a second on a phone', 'You own the domain, code and content'] },
  { id: 'ads', slug: null, group: 'win', name: 'Ad campaigns & lead tracking',
    pain: 'We pay for ads and can’t tell which ones bring in work.',
    build: [1500, 3500], monthly: [450, 1200], weeks: [2, 3], note: 'Monthly is our management fee. Your ad spend is paid to Google directly.',
    includes: ['Google Ads campaigns set up and run', 'Every call, text and form tagged by source', 'Cost per booked job, monthly'] },
  { id: 'intake', slug: 'ads-and-lead-capture', group: 'win', name: 'AI intake & lead capture',
    pain: 'Texts and calls land on whoever’s phone is closest.',
    build: [4000, 9000], monthly: [200, 500], weeks: [3, 5], note: 'Email and web forms run today. A business number and texting are built to order once a phone provider is set up.',
    includes: ['One inbox for email and web forms, read and sorted by AI', 'Urgent words alert a person', 'Business number and texting: built to order'] },
  { id: 'quoting', slug: 'quoting-and-booking', group: 'win', name: 'Quoting & booking',
    pain: 'Quoting is phone tag.',
    build: [5000, 12000], monthly: [150, 400], weeks: [4, 7],
    includes: ['Quotes from your price book and the customer’s rates', 'Accepted by a private link, turned into the job', 'Follow-ups until won or closed'] },
  { id: 'dispatch', slug: 'dispatch-and-crew-orchestration', group: 'run', name: 'Dispatch & crews',
    pain: 'Dispatch runs on the radio and one person’s memory.',
    build: [8000, 20000], monthly: [300, 800], weeks: [6, 10],
    includes: ['One live board for jobs, units and crews', 'Clashes, lapsed tickets and service due blocked with the reason', 'Runs on drivers’ phones the night before'] },
  { id: 'visibility', slug: 'asset-and-job-visibility', group: 'run', name: 'Equipment & job visibility',
    pain: 'I can’t see where my equipment or crews are.',
    build: [7000, 18000], monthly: [250, 700], weeks: [6, 10], note: 'GPS trackers, if you need them, are extra (usually $15–40 per unit a month).',
    includes: ['Every unit’s status, bookings and service due on one screen', 'Live truck positions from your telematics: built to order', 'The morning report on your phone'] },
  { id: 'proof', slug: 'job-proof-and-close-out', group: 'close', name: 'Job proof & close-out',
    pain: 'I can’t prove what was delivered or done.',
    build: [4000, 9000], monthly: [150, 400], weeks: [3, 6],
    includes: ['Photos, signatures and GPS on every job', 'Works offline', 'Proof attached to the invoice'] },
  { id: 'integrations', slug: 'integrations', group: 'close', name: 'Connect your tools',
    pain: 'We type the same job into three systems.',
    build: [2500, 8000], monthly: [100, 300], weeks: [2, 5],
    includes: ['Invoices export in QuickBooks’ import format', 'FieldCap tickets imported, duplicates caught', 'Live accounting sync: built to order'] },
  { id: 'security', slug: 'data-security-and-infrastructure', group: 'close', name: 'Data, security & hosting',
    pain: 'I don’t know where our data lives or who can see it.',
    build: [3000, 8000], monthly: [150, 450], weeks: [2, 4],
    includes: ['Stored in Canada', 'Access by role, enforced on the server', 'Daily backups with 35 days of restore points'] },
  /* ---- Field record (2026-11-28): what physically happens fills in the job. ---- */
  { id: 'fieldrecord', slug: 'field-record', group: 'field', name: 'Field record & AI day reports',
    pain: 'Nobody knows what happened on site until someone types it up.',
    build: [6000, 10000], monthly: [300, 600], weeks: [3, 5], note: 'Monthly includes AI use for summaries and day reports at normal volumes (about 400 job-days a month).',
    includes: ['Clock in and out on the phone, one GPS point per tap', 'Every record on a job in one story, with a cited AI summary', 'Day reports drafted from crew photos, checked by a person, shared to the customer'] },
  { id: 'tags', slug: 'equipment-tags-and-inventory', group: 'field', name: 'Equipment tags & inventory',
    pain: 'Nobody knows who has the light tower or how many filters are left.',
    build: [4000, 7000], monthly: [150, 300], weeks: [2, 4], note: 'Labels are extra, at cost: about $3–8 per item for outdoor aluminum QR with an NFC tag.',
    includes: ['A QR label on every truck, tool, bin and lockbox', 'Scan to take it for a job, return it or report it broken', 'Parts by bin and truck, used on a job, low-stock flags'] },
  { id: 'trucks', slug: 'truck-data', group: 'field', name: 'Truck data (telematics)',
    pain: 'Service is due by guesswork and fault codes never reach the shop.',
    build: [3000, 6000], monthly: [100, 250], weeks: [2, 4], note: 'Telematics service is paid to Geotab, Samsara or Motive directly (usually $35–55 per truck a month, plus a device). If you already have one, we connect to it.',
    includes: ['Positions, engine hours and odometer from your telematics', 'Fault codes sent to the shop', 'Idle cost per truck in Finance'] },
  { id: 'points', slug: 'crew-points-and-merch', group: 'field', name: 'Crew points & merch',
    pain: 'Paperwork is the last thing anyone wants to do at 6 pm.',
    build: [3000, 5000], monthly: [75, 150], weeks: [2, 3], note: 'Merch is ordered at cost plus 15% handling, only after your office approves. Points redeemed are a taxable benefit and go on the payroll export.',
    includes: ['Points for hazard assessments, photos and same-day tickets', 'Your own branded store', 'Office approves every order'] },
  { id: 'app', slug: 'crew-phone-app', group: 'field', name: 'Crew phone app',
    pain: 'Crews forget to tap in, and the yard has no signal.',
    build: [12000, 20000], monthly: [150, 350], weeks: [6, 10], note: 'Everything works in the phone browser today. The app adds automatic clock-in at the yard and on site, NFC tags on iPhone, and offline photos.',
    includes: ['Clock-in by geofence, only during the shift', 'Tap NFC tags on any phone', 'Photos and tickets saved offline'] },
  { id: 'cameras', slug: 'yard-cameras', group: 'field', name: 'Yard & shop cameras',
    pain: 'Trucks come and go and nobody writes it down.',
    build: [5000, 9000], monthly: [75, 150], weeks: [3, 5], note: 'Priced for the first site and camera. Hardware is extra: about $700–1,900 per camera installed, plus $30–60 a month if the site needs a cellular router.',
    includes: ['A camera at the gate or shop door logs units in and out', 'Snapshot attached to the truck and the job', 'Asks a person when it isn’t sure'] },
];

export const GROUPS = [
  { id: 'win', name: 'Win work' },
  { id: 'run', name: 'Run work' },
  { id: 'close', name: 'Close out' },
  { id: 'field', name: 'Field record' },
];

/* Multipliers on the build range. */
export const TEAM = [
  { id: 't1', label: '1–5 people', k: 1 },
  { id: 't2', label: '6–20', k: 1.2 },
  { id: 't3', label: '21–50', k: 1.45 },
  { id: 't4', label: '50+', k: 1.8 },
];
export const SITES = [
  { id: 's1', label: 'One location', k: 1 },
  { id: 's2', label: 'Two', k: 1.12 },
  { id: 's3', label: 'Three or more', k: 1.25 },
];
export const TIMELINE = [
  { id: 'asap', label: 'This month', k: 1.15, note: 'Rush scheduling adds about 15%.' },
  { id: 'quarter', label: 'In the next 3 months', k: 1 },
  { id: 'exploring', label: 'Just exploring', k: 1 },
];
export const INDUSTRIES = ['Equipment rental', 'Hauling & waste', 'Oilfield & energy services', 'Trades & contractors', 'Property & facility services', 'Agriculture', 'Something else'];
export const TOOLS = ['QuickBooks', 'Sage', 'Xero', 'Jobber', 'ServiceTitan', 'Google Workspace', 'Microsoft 365', 'Spreadsheets', 'Paper & whiteboard', 'Something custom'];
/* Connecting to existing software: first one is included, each extra adds this to the build. */
export const PER_EXTRA_TOOL = [800, 2000];
/* Tools that are not software and so cost nothing to connect. */
const NOT_SOFTWARE = new Set(['Spreadsheets', 'Paper & whiteboard']);

export const BUNDLE = { min: 3, off: 0.1 };
export const PROOF = { build: [2500, 5000], note: 'Two-week proof: one problem fixed on your real jobs. Credited in full toward the build if you go ahead.' };

const round = (n, to) => Math.round(n / to) * to;
const find = (list, id) => list.find(x => x.id === id) || list[0];

/* answers = { services: [{ id, tier? }], team, sites, timeline, tools: [] } */
export function estimate(answers) {
  const picked = (answers.services || [])
    .map(s => { const svc = SERVICES.find(x => x.id === s.id); if (!svc) return null;
      const tier = svc.tiers ? (svc.tiers.find(t => t.id === s.tier) || svc.tiers[0]) : null;
      return { svc, tier, build: (tier || svc).build, monthly: (tier || svc).monthly, weeks: (tier || svc).weeks }; })
    .filter(Boolean);
  if (!picked.length) return null;

  const team = find(TEAM, answers.team), sites = find(SITES, answers.sites), timeline = find(TIMELINE, answers.timeline);
  const k = team.k * sites.k * timeline.k;
  const bundle = picked.length >= BUNDLE.min ? 1 - BUNDLE.off : 1;
  const software = (answers.tools || []).filter(t => TOOLS.includes(t) && !NOT_SOFTWARE.has(t));
  const extraTools = Math.max(0, software.length - 1);

  const lines = picked.map(p => ({
    id: p.svc.id, name: p.svc.name + (p.tier ? ` · ${p.tier.name}` : ''),
    build: [round(p.build[0] * k * bundle, 250), round(p.build[1] * k * bundle, 250)],
    monthly: [round(p.monthly[0] * team.k, 25), round(p.monthly[1] * team.k, 25)],
  }));
  if (extraTools) lines.push({ id: 'tools', name: `Connecting ${extraTools} more tool${extraTools > 1 ? 's' : ''}`,
    build: [round(PER_EXTRA_TOOL[0] * extraTools, 250), round(PER_EXTRA_TOOL[1] * extraTools, 250)], monthly: [0, 0] });

  const sum = i => lines.reduce((a, l) => a + l.build[i], 0);
  const msum = i => lines.reduce((a, l) => a + l.monthly[i], 0);
  /* Pieces overlap when built together: total time is the longest piece plus a share of the rest. */
  const wk = picked.map(p => p.weeks).sort((a, b) => b[1] - a[1]);
  const weeks = [wk[0][0] + Math.round(wk.slice(1).reduce((a, w) => a + w[0], 0) * 0.4),
                 wk[0][1] + Math.round(wk.slice(1).reduce((a, w) => a + w[1], 0) * 0.5)];

  return {
    version: PRICING_VERSION,
    lines,
    build: [sum(0), sum(1)],
    monthly: [msum(0), msum(1)],
    weeks,
    bundle: bundle < 1,
    rush: timeline.id === 'asap',
    proof: PROOF.build,
    notes: picked.map(p => p.svc.note).filter(Boolean),
  };
}

export const money = n => '$' + Math.round(n).toLocaleString('en-CA');
export const range = r => r[0] === r[1] ? money(r[0]) : `${money(r[0])}–${money(r[1]).slice(1)}`;
