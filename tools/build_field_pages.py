"""Generate the six Field record pages (solutions/<slug>/index.html).

python3 -I tools/build_field_pages.py

Prices are never written here: the "Typically from" line, the live estimate and the quote all read
quote/pricing.js through field/field-page.js. Header and footer are copied from an existing solution
page so they stay identical to the rest of the site. Built pieces show real screens from the
Service Road Ops demo (assets/field/*.webp); pieces built to order show a labelled flow instead.
"""
import html, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
e = html.escape

PAGES = [
  dict(id='fieldrecord', slug='field-record', name='Field record & AI day reports', built=True,
       title='Field record and AI day reports for field crews',
       desc='Crews clock in on their phone, photos land on the right job, and the AI drafts the customer’s day report from them. A person checks it before it goes out.',
       h1='Every job writes its own story. <em>A person checks it.</em>',
       lede='Crews tap Start day and Arrived on their phone. Photos land on the job they’re booked on. The AI drafts the customer’s day report from the photos and the day’s records, flags what doesn’t match, and waits for a person to check it.',
       hero=dict(kind='tall', img='story', alt='The job’s story in Service Road Ops: crew departures, an urgent email, crew photos of the lease road and the truck on the pad, and the hazard assessment, in time order', cap='The live demo: one job’s story, in time order.'),
       pain='“What actually happened out there yesterday?”',
       pain_body='Today the answer is in four places: a text thread, a paper ticket in the truck, someone’s camera roll and the foreman’s memory. The customer wants a report by morning. Someone stays late typing it, or it never gets written.',
       steps=[('Clock on the phone', 'Start day, Arrived, Leaving, End day. One GPS point per tap, nothing in the background. Taps draft the timesheet.'),
              ('Photos find their job', 'A photo taken during a booking goes on that job automatically, with the time. No folders, no forwarding.'),
              ('The whole job in one place', 'Bookings, check-ins, photos, hazard assessments, tickets and invoices in order, with an AI summary that links every line to its entry.'),
              ('Day report, drafted and checked', 'The AI writes the customer’s report from the photos and records, flags gaps, and a person checks it before the office shares it.')],
       gallery=[('summary', 'Where it stands', 'Written by AI from the job’s entries. Each number opens the entry it came from.'),
                ('report', 'The day report', 'Drafted from three crew photos and the day’s records, checked by a person, then shared to the customer’s portal.'),
                ('clock', 'The clock on My day', 'Location is taken only on a tap. The first tap shows the company’s location policy.')],
       person='The AI drafts and flags. <b>A person checks every day report</b>, and nothing reaches the customer until the office presses Share.',
       qty=None,
       extras=[('Field staff', 'number', 'e.g. 30'), ('How reports get done today', 'text', 'e.g. foreman emails photos, office types it up')],
       faq=[('Is anyone tracked all day?', 'No. The phone shares its location only at the moment someone taps Start day, Arrived, Leaving or End day, or adds a photo. The first tap shows your written location policy, and exact positions are deleted after 90 days. Taps can also be saved without location.'),
            ('Does the customer see everything?', 'No. Customers see only reports your office shares, with only the photos those reports use. Clock taps, internal notes and money stay inside.'),
            ('What does the AI cost to run?', 'Included in the monthly price at normal volumes, about 400 job-days a month. A day report costs us a few cents to draft.'),
            ('Do the crews need new phones or an app?', 'No. It runs in the phone’s browser today. A native app is optional and adds automatic clock-in and offline photos.'),
            ('Where does the data live?', 'Stored in Canada, in Microsoft Azure’s Canada Central region, with the rest of your company’s records.')],
       pairs=['tags', 'app', 'points']),
  dict(id='tags', slug='equipment-tags-and-inventory', name='Equipment tags & inventory', built=True,
       title='QR equipment tags and inventory for yards and shops',
       desc='A QR label on every truck, tool, bin and lockbox. Scan with a phone camera to take it for a job, return it or report it broken. Parts tracked by bin and truck.',
       h1='Scan it. <em>Know who has it.</em>',
       lede='Every truck, light tower, gas monitor, pump, lockbox and parts bin gets a label. Anyone scans it with their phone camera to take it for a job, return it or report it broken. Parts are counted by bin and by truck, and anything used on a job lands on that job.',
       hero=dict(kind='phone', img='tag', alt='The tag page for Light tower LT-07 on a phone: out with a crew member on a job, with a Return it button', cap='What a label opens: who has it, which job, one tap to return.'),
       pain='“Who has the light tower?”',
       pain_body='It went out on a job three weeks ago. The whiteboard says it’s in the yard. Someone drives out to check, and the customer who needs it tonight calls the next company. Meanwhile the last oil filter got used and nobody reordered.',
       steps=[('Label everything once', 'Outdoor aluminum QR labels, printed from the app, one per truck, tool, bin, lockbox and yard spot.'),
              ('Scan to take or return', 'The phone camera opens the item’s page. Pick today’s job, tap Take. Tap Return when it’s back.'),
              ('Broken gets reported on the spot', 'Whoever finds the seized pump reports it from the label. The shop sees it right away.'),
              ('Parts by bin and truck', 'On hand per bin, parts room and truck. Used on a job goes on that job. Low stock is flagged with the reorder quantity.')],
       gallery=[('equipment', 'Equipment', 'In, out (who has it, which job) or broken, sorted so the problems come first.'),
                ('stock', 'Parts and supplies', 'On hand by place, minimums, reorder flags and every movement.'),
                ('labels', 'Printable labels', 'One QR per item, generated by the app. Each label carries an NFC tag for the phone app later.')],
       person='Receiving and stock counts are done by the office or dispatch. <b>Crews can take, return, report and use parts on a job</b>; every scan is logged with who and when.',
       qty=dict(label='Items to label', unit='items', min=20, max=1000, step=10, value=150, per=[3, 8], who='Labels at cost'),
       extras=[('Trucks', 'number', 'e.g. 20'), ('How inventory is tracked today', 'text', 'e.g. whiteboard and a spreadsheet')],
       faq=[('Do we need scanners?', 'No. Any phone camera opens the label. Crews don’t install anything.'),
            ('Will labels survive outside?', 'Anodized aluminum labels stay scannable outdoors for many years. Polyester labels are a cheaper option for indoor bins.'),
            ('What about NFC?', 'Each label can carry an on-metal NFC tag. Android phones can tap it in the browser; iPhones need the crew phone app.'),
            ('Can it order parts for us?', 'Today it flags low stock with the reorder quantity. Drafted purchase orders that a person approves are next on the list.')],
       pairs=['fieldrecord', 'trucks', 'app']),
  dict(id='trucks', slug='truck-data', name='Truck data (telematics)', built=False,
       title='Truck telematics connected to dispatch, service and finance',
       desc='Connect Geotab, Samsara or Motive to the rest of the operation: true engine hours for service, fault codes to the shop, arrivals on the job and idle cost in finance.',
       h1='Your trucks already know. <em>Now the shop does too.</em>',
       lede='If your trucks have Geotab, Samsara or Motive, the data stops at their dashboard. We connect it to the board, the shop and the books: true engine hours drive service, fault codes reach the shop, arrivals go on the job, and idle hours show up as cost.',
       flow=[('GPS', 'Telematics in the truck', 'Geotab, Samsara or Motive: position, engine hours, odometer, faults'),
             ('SVC', 'Service due from real hours', 'Units are blocked from booking when service is overdue'),
             ('FLT', 'Fault code to the shop', '“V-105: low coolant, third time this month” in the shop channel'),
             ('JOB', 'Arrival on the job’s story', 'The truck’s own arrival and departure, next to the crew’s taps'),
             ('$', 'Idle cost in Finance', 'Idle hours priced per truck, in profit by truck')],
       pain='“Is V-105 due for service, or did someone forget to log the hours?”',
       pain_body='The telematics knows the engine hours and the fault codes. Dispatch books the truck anyway because the service sheet is three weeks behind, and the shop hears about the warning light from the driver on Friday.',
       steps=[('We connect your account', 'Read-only access to your existing telematics. If you have none, we’ll recommend one; you contract with the vendor directly.'),
              ('Service from real numbers', 'Engine hours and odometer update service due on every unit, and overdue units are blocked on the board.'),
              ('Faults reach the shop', 'Fault codes post to the shop channel with the unit and history, so repeat problems stand out.'),
              ('Cost you can see', 'Idle hours and fuel per truck feed profit by truck in Finance.')],
       person='Truck data informs the board; <b>dispatch still decides</b>. A blocked unit can be booked by a person who says why.',
       qty=dict(label='Trucks needing devices (0 if you already have telematics)', unit='trucks', min=0, max=150, step=1, value=10, per=[140, 280], monthly=[35, 55], who='Paid to the vendor'),
       extras=[('Telematics today', 'select:None|Geotab|Samsara|Motive|Other', ''), ('Trucks', 'number', 'e.g. 20')],
       faq=[('Do you sell the devices?', 'No. You contract with Geotab, Samsara or Motive directly, or keep the one you have. We connect to it. That way you never depend on us for the hardware.'),
            ('Will it work on heavy trucks?', 'Yes. The vendors’ devices read both the heavy-duty connector on vac and pressure trucks and the standard one on pickups.'),
            ('Is this an ELD?', 'No. If you need a certified electronic logging device, it comes from the telematics vendor; we can read its hours-of-service data.'),
            ('Is this running today?', 'The fleet, service and finance screens it feeds are running in the demo. The connection to your vendor is built when you sign up, using your read-only API access.')],
       pairs=['tags', 'cameras', 'fieldrecord']),
  dict(id='points', slug='crew-points-and-merch', name='Crew points & merch', built=False,
       title='Crew points and branded merch for field paperwork done right',
       desc='Crews earn points for hazard assessments before work, photos on the job and same-day tickets, and spend them in your own branded store. Your office approves every order.',
       h1='Reward the habits <em>that keep records right.</em>',
       lede='Crews earn points for the things that make the record complete: a hazard assessment before work starts, photos on the job, a ticket the same day. They spend them on your company’s own hoodies, toques and jackets. Your office approves every order.',
       flow=[('FLHA', 'Hazard assessment before work', 'Signed on the phone before the first task'),
             ('PIC', 'Photos on the job', 'Matched to the booking automatically'),
             ('TKT', 'Ticket the same day', 'Submitted before the crew leaves site'),
             ('PTS', 'Points add up', 'Only from things the system recorded, capped per day'),
             ('OK', 'Office approves the order', 'Printed and shipped from Canada; nothing held in stock')],
       pain='“Paperwork is the last thing anyone wants to do at 6 pm.”',
       pain_body='Tickets get done on Monday from memory, hazard assessments get signed after the fact, and photos never leave the phone. Reminders don’t work. A hoodie with the company’s name on it sometimes does.',
       steps=[('Points from real records', 'Points come only from what the system recorded, with a daily cap, so there’s nothing to type in for points.'),
              ('Your own store', 'We design the merch with you: hoodies, toques, jackets, hats. Printed and shipped from Canada.'),
              ('The office approves', 'Every order waits for approval. No stock to manage, no money held by us.'),
              ('Taxes handled', 'Redeemed points are a taxable benefit and go on the payroll export at their value.')],
       person='We never reward “no incidents” or speed: that teaches people to hide injuries and rush. <b>Points go to reporting and record-keeping</b>, never to the absence of reports.',
       qty=dict(label='Crew members', unit='people', min=5, max=200, step=5, value=30, monthly=[12.5, 25], who='Merch budget (yours)'),
       extras=[('Merch ideas', 'text', 'e.g. hoodies and toques with our logo')],
       faq=[('Is it taxable?', 'Yes. Under CRA rules, points an employer controls are a taxable benefit when redeemed. The payroll export adds the line; your accountant should confirm.'),
            ('Is there a leaderboard?', 'Optional and off by default. Some crews like it, some don’t.'),
            ('Who designs the merch?', 'We do, with you, using your logo. Orders are printed on demand, so there’s no minimum stock.'),
            ('Is this running today?', 'The records it rewards (hazard assessments, photos, tickets) are running in the demo. The points and store are built when you sign up.')],
       pairs=['fieldrecord', 'app', 'tags']),
  dict(id='app', slug='crew-phone-app', name='Crew phone app', built=False,
       title='Crew phone app with automatic clock-in, NFC and offline photos',
       desc='A native phone app for field crews: clock-in when they arrive at the yard or a booked site, NFC tags on any phone, and photos and tickets saved without signal.',
       h1='Clocked in when they <em>pull into the yard.</em>',
       lede='Everything already works in the phone’s browser. The app adds what a browser can’t: clock-in when someone arrives at the yard or a booked site, tapping NFC tags on any phone, and photos and tickets saved with no signal and sent later.',
       flow=[('GEO', 'Arrives at the yard', 'Start day drafted automatically, during the shift only'),
             ('NFC', 'Taps the truck’s tag', 'Pre-trip opens for that unit, on iPhone or Android'),
             ('OFF', 'No signal on the lease', 'Photos and the ticket are saved on the phone'),
             ('UP', 'Back in range', 'Everything sends and lands on the job'),
             ('CHK', 'End of day', 'The crew checks the drafted timesheet before it goes in')],
       pain='“I forgot to tap in again.”',
       pain_body='The browser version needs a tap, and tired crews forget. The yard has one bar of signal, and the lease has none. iPhones won’t read NFC tags from a web page.',
       steps=[('Clock-in by location', 'Geofences around the yard and each day’s booked sites draft Start day and arrivals. Never outside the shift.'),
              ('NFC on any phone', 'Tap a truck, tool or bin tag to open it, including on iPhone.'),
              ('Works without signal', 'Photos, tickets and hazard assessments save on the phone and send when there’s coverage.'),
              ('Same login, same screens', 'The app uses the same sign-in and the same records as the browser version.')],
       person='Location runs only between Start day and End day, the app shows when it’s on, and <b>the crew checks every drafted timesheet</b> before it’s submitted.',
       qty=None,
       extras=[('Crew phones', 'number', 'e.g. 30'), ('Phones', 'select:Mix|Mostly iPhone|Mostly Android', '')],
       faq=[('Do we need the app to start?', 'No. Start with the browser version; add the app when crews forget to tap or signal is a problem.'),
            ('Is it tracking people after hours?', 'No. Location runs only during the shift, between Start day and End day, under your written policy.'),
            ('Who pays the app store fees?', 'We do. They’re covered by the monthly price.'),
            ('Is this running today?', 'The browser version is running in the demo. The native app is built when you sign up.')],
       pairs=['fieldrecord', 'tags', 'points']),
  dict(id='cameras', slug='yard-cameras', name='Yard & shop cameras', built=False,
       title='Yard and shop cameras that log trucks in and out',
       desc='A camera at the gate or shop door logs which unit came in or out, attaches the snapshot to the truck and the job, and asks a person when it isn’t sure.',
       h1='Every truck in and out, <em>logged without a clipboard.</em>',
       lede='A camera at the gate or shop door watches for movement. The AI reads the unit number on the truck, logs it in or out, and attaches the snapshot to the truck and the job. When it isn’t sure, it asks a person instead of guessing.',
       flow=[('CAM', 'Truck passes the shop door', 'The camera saves a snapshot on movement'),
             ('AI', 'Unit number read', '“PU-902” from the number painted on the truck'),
             ('LOG', 'Logged in or out', '“PU-902 entered the shop, 7:42 am” on the truck and the job'),
             ('?', 'Not sure?', 'It asks dispatch to confirm instead of guessing'),
             ('SHOP', 'Shop time adds up', 'Time in the shop per unit, next to its repairs')],
       pain='“When did HV-203 actually come back?”',
       pain_body='Trucks come and go all day. Nobody writes it down, the gate log is a clipboard that blew away, and the shop can’t say how long a unit really sat waiting for parts.',
       steps=[('One camera to start', 'At the shop door or the yard gate, on your power and internet, or a cellular router if there isn’t any.'),
              ('Units, not people', 'It reads unit numbers painted on the trucks. It logs vehicles, not faces.'),
              ('Snapshot on the record', 'Each in and out is attached to the truck and, when it was on a job, to the job.'),
              ('Asks when unsure', 'Blurry, dark or unknown? It asks a person to confirm.')],
       person='Signs at every camera, <b>vehicles logged, not people</b>, snapshots kept for a short, set period, and no use for discipline without a written policy saying so.',
       qty=dict(label='Cameras', unit='cameras', min=1, max=12, step=1, value=1, per=[700, 1900], who='Hardware, installed'),
       extras=[('Sites', 'number', 'e.g. 1'), ('Internet at the site', 'select:Yes|No|Not sure', ''), ('Cameras you already have', 'text', 'e.g. two Reolink cameras at the gate')],
       faq=[('Can we use cameras we already have?', 'Often, yes. Most cameras can save snapshots or stream video. Tell us the brand and we’ll check.'),
            ('Does it recognize people?', 'No. It reads unit numbers on vehicles. Signs go up at each camera and snapshots are kept for a short, set period.'),
            ('What if there’s no internet?', 'A cellular router works, at about $30–60 a month for data.'),
            ('Is this running today?', 'The fleet and job records it writes to are running in the demo. The camera connection is built and installed when you sign up.')],
       pairs=['trucks', 'tags', 'fieldrecord']),
]
BY_ID = {p['id']: p for p in PAGES}

def page(p):
    src = open(os.path.join(ROOT, 'solutions/job-proof-and-close-out/index.html'), encoding='utf-8').read()
    head_end = src.index('</head>'); body_start = src.index('<body'); main_start = src.index('<main>'); main_end = src.index('</main>') + len('</main>')
    head = src[:head_end]; nav = src[src.index('>', body_start) + 1:main_start]; foot = src[main_end:src.index('<script')]
    url = f"https://serviceroad.ca/solutions/{p['slug']}/"
    head = re.sub(r'<title>.*?</title>', f"<title>{e(p['title'])} · Service Road</title>", head)
    head = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{e(p["desc"])}">\n<link rel="canonical" href="{url}">\n<meta property="og:title" content="{e(p["name"])} · Service Road">\n<meta property="og:description" content="{e(p["desc"])}">\n<meta property="og:type" content="website">\n<meta property="og:url" content="{url}">' + (f'\n<meta property="og:image" content="https://serviceroad.ca/assets/field/{p["hero"]["img"]}.webp">' if p['built'] else ''), head)
    head += '<link rel="stylesheet" href="../../field/field-page.css?v=1">\n'
    ld = {"@context": "https://schema.org", "@type": "Service", "name": p['name'], "description": p['desc'], "url": url,
          "provider": {"@type": "ProfessionalService", "name": "Service Road", "url": "https://serviceroad.ca/", "telephone": "+1-780-402-0959",
                       "address": {"@type": "PostalAddress", "addressRegion": "AB", "addressCountry": "CA"}},
          "areaServed": ["Alberta", "Western Canada"], "serviceType": "Field service operations software"}
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p['faq']]}
    head += f'<script type="application/ld+json">{json.dumps(ld)}</script>\n<script type="application/ld+json">{json.dumps(faq_ld)}</script>\n'

    status = '<span class="fp-status">Running in the live demo</span>' if p['built'] else '<span class="fp-status order">Built to order</span>'
    if p['built']:
        h = p['hero']
        hero_vis = f'<figure class="fp-shot {h["kind"]} rv"><img src="../../assets/field/{h["img"]}.webp" alt="{e(h["alt"])}" width="1400" height="1400" fetchpriority="high"></figure><p class="fp-cap">{e(h["cap"])}</p>'
    else:
        nodes = ''.join(f'<div class="fp-node"><span class="ic" aria-hidden="true">{e(ic)}</span><div><b>{e(t)}</b><small>{e(s)}</small></div></div>' for ic, t, s in p['flow'])
        hero_vis = f'<div class="fp-flow" role="img" aria-label="How {e(p["name"])} will work, step by step"><p class="fp-flow-h">How it will work</p>{nodes}</div>'
    demo_btn = '<a class="pill dark" href="https://demo.serviceroad.ca/try" rel="noopener">Try the live demo</a>' if p['built'] else '<a class="pill dark" href="https://demo.serviceroad.ca/try" rel="noopener">See the demo it plugs into</a>'
    steps = ''.join(f'<li class="rv"><h3>{e(t)}</h3><p>{e(d)}</p></li>' for t, d in p['steps'])
    gallery = ''
    if p.get('gallery'):
        figs = ''.join(f'<figure class="rv{" narrow" if img in ("clock", "tag") else ""}"><img src="../../assets/field/{img}.webp" alt="{e(t)}: {e(c)}" loading="lazy" width="1400" height="900"><figcaption><b>{e(t)}.</b> {e(c)}</figcaption></figure>' for img, t, c in p['gallery'])
        gallery = f'<section class="fp-sec alt"><div class="wrap"><p class="fp-k">Real screens</p><h2 class="fp-h2 rv">From the live demo, <em>not a mock-up.</em></h2><div class="fp-gal">{figs}</div><p class="fp-note">Northbound Field Services is a made-up company; the app is real. <a href="https://demo.serviceroad.ca" rel="noopener">Try it yourself</a>.</p></div></section>'
    q = p['qty']
    qty_in = f'<div class="fp-q"><label class="fp-ql" for="fpQty">{e(q["label"])}</label><div class="fp-range"><input type="range" id="fpQty" min="{q["min"]}" max="{q["max"]}" step="{q["step"]}" value="{q["value"]}"><output id="fpQtyOut" for="fpQty">{q["value"]}</output></div></div>' if q else ''
    qty_out = f'<li><span>{e(q["who"])}</span><b id="fpHw">–</b></li>' if q else ''
    svc_note = ''
    extras = ''
    for label, kind, ph in p['extras']:
        name = re.sub(r'\W+', '_', label.lower())
        if kind.startswith('select:'):
            opts = ''.join(f'<option>{e(o)}</option>' for o in kind[7:].split('|'))
            extras += f'<label class="f">{e(label)}<select name="{name}" data-extra="{e(label)}">{opts}</select></label>'
        else:
            extras += f'<label class="f">{e(label)} <em>Optional</em><input type="{"number" if kind == "number" else "text"}" name="{name}" data-extra="{e(label)}" placeholder="{e(ph)}"{" min=0" if kind == "number" else ""}></label>'
    faq = ''.join(f'<details><summary>{e(qq)}</summary><p>{e(a)}</p></details>' for qq, a in p['faq'])
    pairs = ''.join(f'<a class="fp-pair rv" href="../{BY_ID[i]["slug"]}/"><b>{e(BY_ID[i]["name"])}</b><span>{e(BY_ID[i]["pain"])}</span></a>' for i in p['pairs'])
    main = f'''<main class="fp" data-fp="{p['id']}"{f" data-qty='{json.dumps(q)}'" if q else ''}>
<section class="fp-hero"><div class="wrap">
<div><p class="fp-eyebrow">{e(p['name'])} {status}</p><h1>{p['h1']}</h1><p class="fp-lede">{e(p['lede'])}</p><p class="fp-from" data-from></p>
<div class="fp-cta"><a class="pill light" href="#quote">Get a quote</a>{demo_btn}</div></div>
<div>{hero_vis}</div>
</div></section>
<section class="fp-sec"><div class="wrap"><p class="fp-k">The problem</p><p class="fp-pain rv">{e(p['pain'])}</p><p class="fp-pain-body rv">{e(p['pain_body'])}</p></div></section>
<section class="fp-sec alt"><div class="wrap"><p class="fp-k">What changes</p><h2 class="fp-h2 rv">Four things, <em>start to finish.</em></h2><ol class="fp-steps">{steps}</ol><div class="fp-person rv"><span aria-hidden="true">●</span><p style="margin:0">{p['person']}</p></div></div></section>
{gallery}
<section class="fp-sec" id="estimate"><div class="wrap"><p class="fp-k">What it costs</p><h2 class="fp-h2 rv">Your estimate, <em>as you set it.</em></h2>
<div class="fp-est">
<div class="fp-est-in rv"><div class="fp-q"><span class="fp-ql" id="fpTeamL">People in the business</span><div class="fp-chips" id="fpTeam" role="radiogroup" aria-labelledby="fpTeamL"></div></div>{qty_in}
<p class="fp-note">Same prices as the <a href="../../quote/?need={p['slug']}">full estimator</a>, where you can combine pieces (three or more save 10%).</p></div>
<div class="fp-est-out rv" aria-live="polite"><span class="fp-out-k">To build</span><div class="fp-big" id="fpBuild">–</div>
<ul class="fp-rows"><li><span>Monthly</span><b id="fpMonthly">–</b></li>{qty_out}<li><span>Time to build</span><b id="fpWeeks">–</b></li></ul>
<p class="fp-note">CAD before GST. A range, not a quote: the two-week proof ($2,500–5,000, credited to the build) swaps it for a fixed price.</p></div>
</div></div></section>
<section class="fp-sec alt" id="quote"><div class="wrap"><p class="fp-k">Get a quote</p><h2 class="fp-h2 rv">Tell us about your yard. <em>We reply the same business day.</em></h2>
<form class="fp-form" id="fpForm" novalidate>
<label class="f">Your name<input type="text" name="name" autocomplete="name" required maxlength="120"></label>
<label class="f">Company <em>Optional</em><input type="text" name="company" autocomplete="organization" maxlength="160"></label>
<label class="f">Email<input type="email" name="email" autocomplete="email" required maxlength="200"></label>
<label class="f">Phone <em>Optional</em><input type="tel" name="phone" autocomplete="tel" maxlength="40"></label>
{extras}
<label class="f">Best way to reach you<select name="prefer"><option value="email">Email</option><option value="phone">Phone call</option><option value="text">Text</option></select></label>
<label class="f">When do you want it working?<select name="timeline"><option value="quarter">In the next 3 months</option><option value="asap">This month</option><option value="exploring">Just exploring</option></select></label>
<label class="f full">Anything else? <em>Optional</em><textarea name="notes" maxlength="1500" placeholder="What’s slowing you down today?"></textarea></label>
<div class="hp" aria-hidden="true"><label>Leave this empty<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
<div class="fp-send full"><button type="submit" class="pill light">Send my quote request</button><span class="fp-note" style="margin:0">Rylee reads every request. No newsletters, ever.</span></div>
<p class="fp-err full" id="fpErr" role="alert" hidden></p>
</form>
<div class="fp-done" id="fpDone" hidden tabindex="-1"><h3>Got it. We’ll be in touch today.</h3><p>Your reference is <b id="fpRef"></b>. Rylee reads every request and replies the same business day with your estimate and a time for a 30-minute call.</p></div>
</div></section>
<section class="fp-sec"><div class="wrap"><p class="fp-k">Questions</p><h2 class="fp-h2 rv">Straight answers.</h2><div class="fp-faq">{faq}</div>
<p class="fp-k" style="margin-top:80px">Pairs well with</p><div class="fp-pairs">{pairs}</div></div></section>
</main>'''
    foot = foot.replace('<a href="../../operations/">Operations system</a>', '<a href="../../operations/">Operations system</a>' + ''.join(f'<a href="../../solutions/{x["slug"]}/">{e(x["name"])}</a>' for x in PAGES), 1)
    scripts = '<script type="module" src="../../field/field-page.js?v=1"></script>\n'
    return f'{head}</head><body class="sol-page">{nav}{main}{foot}{scripts}</body></html>\n'

for p in PAGES:
    d = os.path.join(ROOT, 'solutions', p['slug']); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(p))
    print('wrote', p['slug'])
