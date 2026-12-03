"""Generate every inner page from one content model.

python3 -I tools/build_pages.py
  -> solutions/<slug>/index.html   (8 solution pages, Terminal-style template)
  -> industries/<slug>/index.html  (4 industry pages)
  -> for/<role>/index.html         (4 role pages)
  -> ai/index.html                 (how we use AI)

Pages share ../../styles.css, ../../demos.css and ../../demos.js; the live demo on each
solution page is the same scene as the home page's "One job, start to finish" section.
"""
import html, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
e = html.escape

# ---------------------------------------------------------------- solutions
SOL = [
  dict(slug='websites-and-search', name='Websites & search', demo='found',
       pain='Nobody can find us online.',
       h1='Be the first yard they find, and the easiest one to book.',
       sub='A fast site that ranks where your customers search and takes a quote request at 10 pm.',
       problem='It’s Sunday night and a site super needs a bin for Tuesday. He searches on his phone in the truck. Your site takes six seconds to load, lists “services” with no prices, and the contact page is an email address. He calls the yard that showed up first. You never knew he looked.',
       solution='We build a site around how your customers actually choose: what you have, where you deliver, what it costs and how fast you can be there, with a quote form that asks exactly what you need to price the job. Then we set up local search, your Google Business profile and reviews, and show you where every enquiry came from.',
       steps=[('Your units and services, laid out properly', 'Real pages for what you rent or do, written in the words people search for, with sizes, specs and starting prices.'),
              ('Fast on a phone in a truck', 'Most people find you from a job site. Pages load in about a second on one bar of signal.'),
              ('A quote form that does the work', 'It asks for size, site, date and contact, then routes straight into your intake, not a shared inbox.'),
              ('Show up locally', 'Search basics, your Google Business profile and a steady flow of reviews, so nearby customers see you first.'),
              ('See what’s working', 'Plain reporting on where enquiries come from, so marketing money follows results.')],
       outcome=[('~1 s', 'load time we build to on mobile'), ('24/7', 'quote requests, even when the office is closed'), ('1', 'place every enquiry lands')],
       faq=[('Can you work with our existing site?', 'Often, yes. If the bones are fine we improve speed, content and the quote flow. If it’s holding you back we rebuild, and keep your domain and anything that ranks.'),
            ('Do you write the content?', 'Yes. We interview you and your best salesperson and write it in your words. You approve everything.'),
            ('Who owns the site?', 'You do: the domain, the code and the content.')],
       pairs=['ads-and-lead-capture', 'quoting-and-booking']),
  dict(slug='ads-and-lead-capture', name='AI intake & lead capture', demo='intake',
       pain='Texts and calls land on whoever’s phone is closest.',
       h1='Every email and web request read, sorted and on record. Nothing left in someone’s pocket.',
       sub='AI reads every request, files it to the customer, drafts the job and the reply, and flags the urgent ones to a person.',
       problem='Mike texts the number on the side of your truck at 9:40 pm. It’s Kyle’s phone. Kyle’s asleep. In the morning he forwards it to the office, the office calls Mike back at 10, and Mike has already booked with someone who answered. Nobody did anything wrong. There was just no system.',
       solution='One inbox for email, web forms and ad leads. AI reads each message, pulls out the customer, site, unit and date, files it to the account and drafts the job and the reply for a person to send. Words like “leaking”, “injury” or “cancel” are flagged to the right person right away. Email and web forms run today; a business number with calls and texts is built to order once a phone provider is set up.',
       steps=[('One inbox', 'Email, web forms and ad leads land in one place, filed to the customer they belong to.'),
              ('AI fills in the job', 'Customer, site, unit, date and notes pulled out of a plain-English message, and matched to the account if they’ve booked before.'),
              ('A reply drafted', 'A reply and a next step are drafted for a person to check and send the same day.'),
              ('Escalates on your words', 'You choose what’s urgent. Those messages are flagged to the right person instead of waiting in a queue.'),
              ('Calls and texts, built to order', 'A business number with texting and an after-hours assistant, once a phone provider is set up.')],
       outcome=[('Same day', 'replies, drafted for you'), ('0', 'requests stuck in one person’s inbox'), ('100%', 'of requests filed to the account')],
       faq=[('Does the AI reply to customers on its own?', 'No. It drafts; a person sends. Once a kind of reply has proven itself, you decide whether that changes.'),
            ('What can it book on its own?', 'Only what you allow. Many clients start with “AI drafts, person approves”, then let it confirm simple bookings once they trust it.'),
            ('Does it work with our ads?', 'Leads from your site and ad forms go into the same inbox. Call tracking needs a business number, which is built to order.')],
       pairs=['quoting-and-booking', 'websites-and-search']),
  dict(slug='quoting-and-booking', name='Quoting & booking', demo='quote',
       pain='Quoting is phone tag.',
       h1='Quotes in minutes, accepted by a link.',
       sub='Built from your price book and the customer’s rates. Accepted quotes become the job in one click.',
       problem='A customer asks for a price on three light towers for two weeks. Whoever picks up checks the whiteboard, walks the yard to see what’s actually there, digs up last spring’s quote to match the rate, and promises to call back. Three days later the quote goes out. The job started yesterday, with someone else.',
       solution='Quotes built from your real price book and each customer’s agreed rates. The customer accepts by a private link or in their portal, with a typed name, an optional signature and a PO, or declines with a reason. An accepted quote becomes the job and sets the customer’s rates in one click, and follow-ups stay on your list until it’s won or closed. Online self-booking with live availability is built to order.',
       steps=[('Ask exactly what you need', 'Size, dates, site and delivery details, so every request can be priced without a call.'),
              ('Accepted by a link', 'The customer accepts with a typed name, an optional signature and a PO, or declines with a reason.'),
              ('One rate card', 'Your pricing rules in one place, so the same job gets the same price no matter who answers.'),
              ('Follow-ups on your list', 'Reminders until a quote is won or closed out. You see every open quote and its age.'),
              ('Won quote becomes a job', 'Accepted quotes land on the schedule with everything already filled in.')],
       outcome=[('Minutes', 'from request to price'), ('1', 'rate card, applied the same way every time'), ('0', 'quotes forgotten in an inbox')],
       faq=[('What about complicated jobs?', 'Those come in as a quote request with everything you need to price them, and the follow-up still runs automatically.'),
            ('Can customers book themselves?', 'Online self-booking with live availability is built to order. Today customers request work and accept quotes in their portal.'),
            ('Does it connect to our accounting?', 'Invoices export in QuickBooks’ import format today. A live QuickBooks Online sync is built to order.')],
       pairs=['dispatch-and-crew-orchestration', 'integrations']),
  dict(slug='dispatch-and-crew-orchestration', name='Dispatch & crews', demo='dispatch',
       pain='Dispatch runs on the radio and one person’s memory.',
       h1='Stop dispatching by radio, whiteboard and memory.',
       sub='One live board. Clashes blocked before they save. Every crew gets its run on their phone the night before.',
       problem='At 5 pm Lisa rewrites tomorrow on the whiteboard, then spends forty minutes calling and texting eight drivers. Two don’t answer. One shows up at the wrong yard. When Lisa’s on holidays, nobody else can read the board. Your trucks are somehow idle and overbooked on the same day.',
       solution='One live board for every job, unit, truck and crew. Build tomorrow in minutes; each crew gets its run on their phone the night before, with the site, contact, directions and road conditions. Crews tap On my way, On site and Job done, and the board follows along. Every booking is checked first: double bookings, lapsed tickets, licence class, hours and service due are blocked with the reason.',
       steps=[('One live board', 'Jobs, units, trucks and crews in one view the whole office can read, not just one person.'),
              ('Tomorrow, sent the night before', 'Each crew gets its own run with sites, times, contacts and notes.'),
              ('Clashes blocked', 'Double bookings, lapsed tickets and service due stop the booking, with the reason.'),
              ('Live status all day', 'On my way, on site, done, tapped by the crew.'),
              ('Every move on the record', 'Times and outcomes logged per truck and per shift, so you can see what a day actually looked like.')],
       outcome=[('1 board', 'the whole office can read'), ('0', 'bookings with a lapsed ticket'), ('0', 'whiteboards to photograph')],
       faq=[('Do drivers need to install an app?', 'No. Their run opens in the phone’s browser and works offline. A native phone app is built to order.'),
            ('Can it pick the truck and crew?', 'It suggests the best truck and crew by drive time, tickets and hours, with the reasons. Your dispatcher stays in charge.'),
            ('Can customers see who’s coming?', 'Yes, in their portal: their jobs, who’s coming and their tickets.')],
       pairs=['job-proof-and-close-out', 'asset-and-job-visibility']),
  dict(slug='asset-and-job-visibility', name='Asset & job visibility', demo='report',
       pain='I can’t see where my equipment or crews are.',
       h1='Know what every unit is doing and what needs you, before 7 am.',
       sub='Every unit’s status, bookings and service due on one screen, and a morning brief with what needs a decision.',
       problem='A customer calls asking for two insulated tanks. You think there are four in the yard. Someone walks out to check: one’s tagged for repair, one’s actually still at a lease near Valleyview, three weeks past due. Nobody billed the extra weeks. This happens more than anyone wants to count.',
       solution='Every unit, truck and crew on one board: what’s booked, what’s free, what’s in the shop and what’s due for service. QR labels tell you who has the light tower. Each morning a short brief lands in the app and your email with yesterday’s numbers and what needs a decision. Live truck positions come from the telematics you already pay for (Geotab, Samsara or Motive), built to order.',
       steps=[('Tag what matters', 'QR labels on units, tools and bins. Scan to take one for a job, return it or report it broken.'),
              ('Service due blocks the truck', 'Engine hours, km or a date due takes it off the board until it’s serviced.'),
              ('Ask where it is', '“Who has LT-07?” gets an answer from the last scan, not a yard walk.'),
              ('Live positions, if you want them', 'Connected to your telematics, built to order.'),
              ('The morning brief', 'Yesterday’s jobs, money and problems, written from your records.')],
       outcome=[('Seconds', 'to find any tagged unit'), ('Every morning', 'a brief written from your records'), ('0', 'trucks booked past their service')],
       faq=[('Do we need GPS on everything?', 'No. Most units only need a label and a scan. Live positions come from telematics, if you have it.'),
            ('Will it work at remote sites?', 'Yes. Scans are saved offline and sync when the phone has signal.'),
            ('Can customers see their jobs?', 'Yes. They get a portal with their jobs, who’s coming, their tickets and invoices.')],
       pairs=['dispatch-and-crew-orchestration', 'data-security-and-infrastructure']),
  dict(slug='job-proof-and-close-out', name='Job proof & close-out', demo='proof',
       pain='I can’t prove what was delivered or done.',
       h1='Prove every delivery, pickup and job, without chasing paper.',
       sub='Photo, signature, time and place, attached to the job. The customer signs off on the spot or by a link.',
       problem='Thirty days later the customer says the bin was never delivered on the 10th and they won’t pay for the extra week. The paper ticket is in a truck somewhere. The driver remembers it, sort of. You eat the cost because arguing takes longer than it’s worth.',
       solution='Crews capture photos, signatures and notes on their phone in a couple of taps, even with no signal. It’s attached to the job, the customer approves the ticket on the spot or by an emailed link, and the AI drafts a day report from the photos for a person to check and share to the customer’s portal.',
       steps=[('Capture in two taps', 'Photo and signature from the driver’s phone, tied to the job and the unit.'),
              ('Time and place stamped', 'Every record carries when and where it happened.'),
              ('The customer signs off', 'On the phone at the site, or by an emailed link with no sign-in.'),
              ('Day reports drafted', 'Written from the crew’s photos, checked by a person before the customer sees them.'),
              ('Disputes settled with a link', 'Send the record instead of arguing about it.')],
       outcome=[('2 taps', 'to capture proof'), ('Same day', 'sign-off from the customer'), ('1 link', 'to settle a dispute')],
       faq=[('What if there’s no signal?', 'Photos and signatures save on the phone and upload when signal returns, with the original time and location.'),
            ('Can it handle inspections and checklists?', 'Yes. Pre-trip, delivery, return and damage checklists are all built the same way.'),
            ('Where are the photos stored?', 'With the job, stored in Canada.')],
       pairs=['integrations', 'dispatch-and-crew-orchestration']),
  dict(slug='integrations', name='Integrations', demo='invoice',
       pain='We type the same job into three systems.',
       h1='Enter a job once. Export it to QuickBooks.',
       sub='Invoices export in QuickBooks’ format and FieldCap tickets come in with duplicates caught. Live syncs are built to order.',
       problem='The job is in the dispatch spreadsheet. The customer is in QuickBooks. The ticket is a photo in a group chat. On Friday someone spends the afternoon matching them up, and every month a few jobs never get billed at all.',
       solution='Signed tickets become invoices with the right rates and the ticket attached, exported in QuickBooks’ import format by customer, PO and AFE. FieldCap ticket exports come in by upload or email, with duplicates caught. Fuel card files from WEX, Corpay, Petro-Pass and Shell are read in and checked. Live two-way syncs with QuickBooks Online and other tools are built to order.',
       steps=[('Map what you have', 'We list every tool and spreadsheet you use and where the same information is typed twice.'),
              ('Invoice from the job', 'An approved ticket becomes an invoice with the right rates and the ticket attached.'),
              ('Export to accounting', 'A file in QuickBooks’ import format, by customer, PO and AFE.'),
              ('Bring in what you have', 'FieldCap tickets, fleet and crew lists, fuel card files.'),
              ('Live syncs, built to order', 'QuickBooks Online first, then whatever else you run.')],
       outcome=[('1', 'record per job'), ('Same day', 'invoicing after a ticket is approved'), ('0', 'finished jobs with no ticket that nobody noticed')],
       faq=[('Which tools do you connect to?', 'Today: a QuickBooks export, FieldCap import, fuel card files, and email forwarded from Microsoft 365 or Google. Live syncs with QuickBooks Online, Sage, telematics and others are built to order. If there’s no way in, we tell you honestly.'),
            ('What if we keep Jobber or ServiceTitan?', 'Keep them. We connect them to the rest, or build the pieces they can’t do.'),
            ('What happens when an import fails?', 'It says which rows and why, and we fix the rest with you.')],
       pairs=['quoting-and-booking', 'data-security-and-infrastructure']),
  dict(slug='data-security-and-infrastructure', name='Data, security & infrastructure', demo='',
       pain='I don’t know where our data lives or who can see it.',
       h1='Your data stored in Canada, each role seeing only its own.',
       sub='Hosting, access by role, backups and updates, handled for you.',
       problem='Customer lists live in a former employee’s Gmail. The dispatch spreadsheet is shared with a link anyone can open. Nobody is sure what’s backed up, and the one person who knows the passwords is on a rig in Fort St. John for two weeks.',
       solution='Your company’s data is stored in Canada, in Microsoft Azure’s Canada Central region, in a database of its own. Everyone signs in with their own account and sees only what their role needs, enforced on the server. Backups run continuously with 35 days of restore points, and we keep the software updated.',
       steps=[('Stored in Canada', 'Microsoft Azure Canada Central, with a database for each company.'),
              ('Access by role', 'Drivers see their runs, the office sees the board, owners see everything. Leavers are switched off in one place.'),
              ('Ticket history on record', 'Every change to a field ticket is logged with who made it.'),
              ('Backups', 'Continuous backups with 35 days of restore points.'),
              ('Kept up to date', 'Updates and security patches handled for you.')],
       outcome=[('Canada', 'where your records are stored'), ('35 days', 'of restore points'), ('1 place', 'to switch someone off')],
       faq=[('Is this only for big companies?', 'No. A five-truck operation needs backups and access control as much as anyone. We size it to you.'),
            ('Can you take over what we already have?', 'Yes. We audit what exists, fix what’s risky and document everything.'),
            ('Do you use our data for AI training?', 'No. Your records aren’t used to train AI models.')],
       pairs=['integrations', 'asset-and-job-visibility'])
]
BY = {s['slug']: s for s in SOL}

DATA_MOCK = '''<div class="sc sc-audit"><div class="audit">
  <div class="audit-h"><b>Access &amp; audit</b><span>Stored in Canada</span></div>
  <div class="arow"><span class="who">Lisa · Dispatch</span><span>Moved J-2611 to Truck 4</span><em>7:02</em></div>
  <div class="arow"><span class="who">AI intake</span><span>Created J-2611 from text · approved by Lisa</span><em>9:41 pm</em></div>
  <div class="arow"><span class="who">Ben · Driver</span><span>Added photo + signature to J-2611</span><em>7:46</em></div>
  <div class="arow warn"><span class="who">System</span><span>Kyle’s access removed (left company)</span><em>Mon</em></div>
  <div class="roles"><span>Owner · everything</span><span>Office · board, customers</span><span>Driver · own runs</span><span>Customer · own rentals</span></div>
</div></div>'''

# ---------------------------------------------------------------- industries
IND = [
  dict(slug='equipment-rental', name='Equipment rental',
       h1='Every unit, every call, one system.',
       sub='For rental yards running tanks, light towers, generators, bins and heavy iron out of one or more locations.',
       pains=['I don’t know what’s actually in the yard right now.', 'Units go past due and nobody bills the extra weeks.', 'Quotes depend on who answers the phone.', 'Delivery and pickup runs live on a whiteboard.'],
       story=[('A request comes in', 'An email asks for two insulated tanks at a lease near Valleyview. AI reads it and files it to the account for a person to answer.'),
              ('Priced from your price book', 'The quote uses your rates and the customer’s agreed prices, and is accepted by a link.'),
              ('On tomorrow’s run', 'The job lands on the board, and the crew gets the run on their phone the night before.'),
              ('Proof on drop-off', 'Photo, signature and time at the lease, approved by the customer on the spot.'),
              ('Who has what', 'QR labels show which unit is out with which job, and the morning brief flags what needs a decision.')],
       mods=['asset-and-job-visibility', 'quoting-and-booking', 'dispatch-and-crew-orchestration', 'job-proof-and-close-out']),
  dict(slug='oilfield-and-energy-services', name='Oilfield & energy services',
       h1='Tickets, crews and equipment, tracked from the lease to the invoice.',
       sub='For service companies running crews, hot shots, rentals and field tickets across remote sites.',
       pains=['Field tickets come back days late, or not at all.', 'I can’t prove what was on site and for how long.', 'Crews and units move faster than the spreadsheet.', 'Customers want their own codes and approvals on every invoice.'],
       story=[('The call-out', 'An operator calls or emails in a job. It’s logged with the AFE, LSD and contact, and the board suggests the closest qualified crew.'),
              ('Crew dispatched', 'The crew gets the job on their phone with directions to the lease and the safety requirements.'),
              ('Digital field ticket', 'Hours, equipment and materials captured on site, signed by the company man, even without signal.'),
              ('Invoiced to their codes', 'The ticket becomes an invoice with the customer’s coding, ready for their approval system.'),
              ('Every hour accounted for', 'You see utilisation by crew, unit and customer, and what’s waiting to be billed.')],
       mods=['job-proof-and-close-out', 'dispatch-and-crew-orchestration', 'integrations', 'data-security-and-infrastructure']),
  dict(slug='trades-and-contractors', name='Trades & contractors',
       h1='More booked work, less office work.',
       sub='For electrical, mechanical, plumbing, HVAC and general contractors with crews in the field.',
       pains=['Calls go to voicemail while we’re on a job.', 'Quotes take days because I write them at night.', 'Crews show up without the right information.', 'Invoicing happens when someone finds time.'],
       story=[('Found and contacted', 'A homeowner finds your site and asks for a quote at 10 pm. It’s in your inbox, filed and drafted, first thing.'),
              ('Quoted from your price book', 'Your standard items and rates build the quote. You review and send it from your phone.'),
              ('Scheduled and assigned', 'The accepted job goes to the right crew with photos, notes and materials attached.'),
              ('Done and documented', 'Before and after photos, sign-off and time on site, captured by the crew.'),
              ('Invoiced the same day', 'The invoice is ready when the ticket is approved, and exports to QuickBooks.')],
       mods=['ads-and-lead-capture', 'quoting-and-booking', 'dispatch-and-crew-orchestration', 'integrations']),
  dict(slug='hauling-and-waste', name='Hauling & waste',
       h1='Bins, swaps and runs, without the phone tag.',
       sub='For roll-off, hauling, aggregate and waste operators running trucks on tight daily schedules.',
       pains=['Swap requests come in by text, voicemail and email.', 'Drivers call in all day asking where to go next.', 'Customers dispute drop-off dates and overage charges.', 'I don’t know which bins are sitting idle at job sites.'],
       story=[('Request by email', 'A customer emails “swap the 20 at Eastgate”. AI matches the account, the bin and the site and drafts the job.'),
              ('Run built and sent', 'The swap goes on tomorrow’s board and each driver gets their run the night before.'),
              ('Drop and pick proven', 'Photos and timestamps on every drop, swap and pickup.'),
              ('Checked against the rates', 'Each ticket is checked against the customer’s rates before it’s invoiced.'),
              ('Where every bin is', 'QR labels show where each bin is and which job it’s on.')],
       mods=['ads-and-lead-capture', 'dispatch-and-crew-orchestration', 'job-proof-and-close-out', 'asset-and-job-visibility'])
]

# ---------------------------------------------------------------- roles
ROLE = [
  dict(slug='owners', name='Owners & managers',
       h1='See the whole operation without being the whole operation.',
       sub='Stop being the person everything runs through.',
       frus=[('Everything runs through you', 'Prices, schedules and problems all wait for your answer, even on holidays.'),
             ('You find out late', 'Problems surface when a customer calls angry or a job doesn’t get billed.'),
             ('The numbers are a guess', 'You can’t say what a truck, a unit or a customer actually makes you.')],
       why=[('It compounds', 'Every missed call and unbilled day repeats, every week.'), ('Your people are ready', 'Your crew already lives on their phones.'), ('Start small', 'One problem, two weeks, real jobs. No big switchover.')],
       change=[('A morning brief', 'Yesterday’s numbers and what needs a decision, written from your records.'), ('Decisions without you', 'Rules handle the routine. Exceptions come to you.'), ('Real numbers', 'Profit by truck, job and customer, with the reason.'), ('Your data', 'Stored in Canada, yours to export.')],
       mods=['asset-and-job-visibility', 'integrations', 'data-security-and-infrastructure']),
  dict(slug='dispatch-and-operations', name='Dispatch & operations',
       h1='Run tomorrow in ten minutes, not ninety.',
       sub='For the people who keep the trucks and crews moving.',
       frus=[('You are the system', 'The whole board lives in your head and on a whiteboard.'), ('The phone never stops', 'Drivers, customers and the office all call you for the same answers.'), ('Changes break everything', 'One cancellation means ten calls to rebuild the day.')],
       why=[('Less firefighting', 'Most calls you take are questions a screen could answer.'), ('Days off', 'Someone else can read the board when you’re away.'), ('Fewer mistakes', 'Wrong-yard trips and double bookings stop when everyone sees the same thing.')],
       change=[('One live board', 'Jobs, units and crews, visible to everyone who needs them.'), ('Runs on their phones', 'Every crew gets its run the night before.'), ('Status without calls', 'On my way, on site, done, tapped by the crew.'), ('Clashes blocked', 'Double bookings and lapsed tickets stop before they save.')],
       mods=['dispatch-and-crew-orchestration', 'asset-and-job-visibility', 'ads-and-lead-capture']),
  dict(slug='office-and-admin', name='Office & admin',
       h1='Stop retyping. Start the day caught up.',
       sub='For the people who answer the phones, build the quotes and send the invoices.',
       frus=[('Everything is typed twice', 'Jobs go into the spreadsheet, then the accounting, then an email.'), ('Inbox roulette', 'Requests arrive by text, voicemail, email and sticky note.'), ('Chasing paper', 'Tickets and signatures are somewhere in a truck.')],
       why=[('Hours back every week', 'Most admin work is moving information from one place to another.'), ('Fewer errors', 'Typed once means wrong once, at most.'), ('Faster cash', 'Invoices are ready the day the ticket is approved.')],
       change=[('One inbox', 'Every request in one place, with AI filling in the details.'), ('Quotes from the rate card', 'Right price, every time, in minutes.'), ('Invoices from the job', 'Exported to QuickBooks with the ticket attached.'), ('Proof on file', 'Photos and signatures attached automatically.')],
       mods=['ads-and-lead-capture', 'quoting-and-booking', 'integrations']),
  dict(slug='field-crews', name='Drivers & field crews',
       h1='Know where you’re going, prove what you did, go home.',
       sub='For the people actually doing the work.',
       frus=[('Unclear instructions', 'A text with half an address and no gate code.'), ('Calling in all day', 'Waiting on hold to find out what’s next.'), ('Blamed for paperwork', 'Lost tickets turn into arguments about what you did.')],
       why=[('Less time on the phone', 'Your run and every detail, on your screen.'), ('Proof protects you', 'A photo and signature settle it.'), ('Nothing new to learn', 'It opens on the phone you already have. Big buttons, nothing to install.')],
       change=[('Your run on your phone', 'Stops, times, directions, gate codes and notes.'), ('Two taps for proof', 'Photo and signature, even without signal.'), ('Changes pushed to you', 'No more calling in to ask.'), ('Works offline', 'Saves on the phone and syncs when you’re back in range.')],
       mods=['dispatch-and-crew-orchestration', 'job-proof-and-close-out'])
]

# ---------------------------------------------------------------- shared chrome
def head(title, desc, depth):
    up = '../' * depth
    return f'''<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)} · Service Road</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#07080A">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&family=Geist+Mono:wght@400;500&family=Kalam:wght@400;700&display=swap">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap">
<link rel="stylesheet" href="{up}styles.css?v=10"><link rel="stylesheet" href="{up}demos.css?v=8">
<link rel="stylesheet" href="{up}scenes/kit.css?v=3"><link rel="stylesheet" href="{up}scenes/tools-talk.css?v=3"><link rel="stylesheet" href="{up}scenes/missed-call.css?v=3"><link rel="stylesheet" href="{up}scenes/one-view.css?v=3"><link rel="stylesheet" href="{up}scenes/journey.css?v=3">
<link rel="stylesheet" href="{up}theme-night.css?v=6">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..700&display=swap">
<link rel="stylesheet" href="{up}home/brut.css?v=8">
<script>if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("mo")</script>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230A0A0B'/%3E%3Cg transform='translate(5 5) scale(.84375)'%3E%3Cpath d='M32 2.5C32 2.5 10.5 29.5 10.5 42.2 10.5 54 20.1 62.5 32 62.5S53.5 54 53.5 42.2C53.5 29.5 32 2.5 32 2.5Z' fill='%23B8743F'/%3E%3Crect x='28.6' y='15.5' width='6.8' height='4.4' rx='.8' fill='%230A0A0B'/%3E%3Cg fill='none' stroke='%230A0A0B' stroke-linecap='round'%3E%3Cpath d='M22.6 66 30.4 19.6M41.4 66 33.6 19.6' stroke-width='4.4'/%3E%3Cpath d='M27.6 38.4H36.4' stroke-width='3.4'/%3E%3Cpath d='M32 50V54M32 58.5V66' stroke-width='3.4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E">
</head><body class="sol-page">
<header class="nav on-paper" id="nav"><a class="brand" href="{up}" aria-label="Service Road home"><svg viewBox="0 0 64 64" aria-hidden="true" class="srmark"><defs><mask id="srm1" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64"><path d="M32 2.5C32 2.5 10.5 29.5 10.5 42.2 10.5 54 20.1 62.5 32 62.5S53.5 54 53.5 42.2C53.5 29.5 32 2.5 32 2.5Z" fill="#fff"/><path d="M32 12.6V16" stroke="#000" stroke-width="1.1" stroke-linecap="round"/><rect x="28.9" y="15.6" width="6.2" height="2.8" rx=".5" fill="#000"/><g fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 66 30.4 18M43.5 66 33.6 18" stroke-width="2.5"/><path d="M28.13 29H35.87M25.86 40H38.14" stroke-width="1.3"/><path d="M30.4 18 35.87 29M33.6 18 28.13 29M28.13 29 38.14 40M35.87 29 25.86 40" stroke-width=".95"/><path d="M23.4 48.4H40.6" stroke-width="1.9"/><path d="M32 52V53.6" stroke-width="1.2"/><path d="M32 56.6V58.9" stroke-width="1.5"/><path d="M32 62V66" stroke-width="1.9"/></g></mask></defs><rect width="64" height="64" fill="currentColor" mask="url(#srm1)"/></svg><span>Service Road</span></a>
<nav class="nav-links" aria-label="Main"><a href="{up}#morning">Product</a><a href="{up}#field-record">Field record</a><a href="{up}#price">Pricing</a><a href="{up}#trust">Trust</a><a href="https://demo.serviceroad.ca/try" rel="noopener">Try the demo</a></nav>
<details class="nav-menu"><summary aria-label="Menu"><span></span><span></span></summary><div class="nav-panel" onclick="if(event.target.closest('a'))this.parentNode.open=false"><a href="{up}#morning">Product</a><a href="{up}#runs">What it runs</a><a href="{up}#field-record">Field record</a><a href="{up}#price">Pricing</a><a href="{up}#trust">Trust</a><a href="https://demo.serviceroad.ca/try" rel="noopener">Try the demo</a><a href="{up}faq/">Questions</a><div class="nm-contact"><a class="nm-call" href="tel:+17804020959">Call 780-402-0959</a><a class="nm-text" href="sms:+17804020959">Text</a></div></div></details>
<a class="nav-cta" href="{up}#contact"><span class="long">Book a walkthrough</span><span class="short">Book</span></a></header>
<main>'''

def tail(depth, subject, need='', closing=True, extra_js=''):
    up = '../' * depth
    sol_links = ''.join(f'<a href="{up}solutions/{s["slug"]}/">{e(s["name"])}</a>' for s in SOL)
    ind_links = ''.join(f'<a href="{up}industries/{i["slug"]}/">{e(i["name"])}</a>' for i in IND)
    role_links = ''.join(f'<a href="{up}for/{r["slug"]}/">{e(r["name"])}</a>' for r in ROLE)
    q = f'?need={need}' if need else ''
    close = f'''
<section class="closing" id="contact"><img class="closing-bg" src="{up}assets/hero/d/0330.webp" alt="" loading="lazy"><div class="closing-shade" aria-hidden="true"></div>
<div class="wrap"><p class="label light">Book a walkthrough</p><h2 class="h-xl light" style="max-width:16ch">See it on your trucks in 20 minutes.</h2>
<p class="lede light">We reply the same business day with a time to walk through it on your own jobs, crews and rates. Or click through the live demo first, no sign-up.</p>
<div class="contact"><a class="btn copper" href="{up}#contact">Book a walkthrough</a><a class="btn ghost-light" href="https://demo.serviceroad.ca/try" rel="noopener">Try the demo</a><a class="btn ghost-light" href="{up}quote/{q}">Estimate add-ons</a><div class="email"><code id="email">hello@example.com</code><button type="button" id="copyEmail">Copy</button></div></div></div></section>''' if closing else ''
    return close + f'''
</main>
<footer class="foot"><div class="wrap">
<div class="foot-grid foot-grid-5">
<div class="foot-brand"><svg viewBox="0 0 64 64" aria-hidden="true" class="srmark"><defs><mask id="srm2" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64"><path d="M32 2.5C32 2.5 10.5 29.5 10.5 42.2 10.5 54 20.1 62.5 32 62.5S53.5 54 53.5 42.2C53.5 29.5 32 2.5 32 2.5Z" fill="#fff"/><path d="M32 12.6V16" stroke="#000" stroke-width="1.1" stroke-linecap="round"/><rect x="28.9" y="15.6" width="6.2" height="2.8" rx=".5" fill="#000"/><g fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 66 30.4 18M43.5 66 33.6 18" stroke-width="2.5"/><path d="M28.13 29H35.87M25.86 40H38.14" stroke-width="1.3"/><path d="M30.4 18 35.87 29M33.6 18 28.13 29M28.13 29 38.14 40M35.87 29 25.86 40" stroke-width=".95"/><path d="M23.4 48.4H40.6" stroke-width="1.9"/><path d="M32 52V53.6" stroke-width="1.2"/><path d="M32 56.6V58.9" stroke-width="1.5"/><path d="M32 62V66" stroke-width="1.9"/></g></mask></defs><rect width="64" height="64" fill="currentColor" mask="url(#srm2)"/></svg><span>Service Road</span><p>The operations app for oilfield service companies. Built in Northern Alberta.</p></div>
<div><p class="foot-h">More</p><a href="{up}#morning">The product</a><a href="{up}operations/">Operations, in depth</a><a href="{up}faq/">Questions</a>{sol_links}</div>
<div><p class="foot-h">Industries</p>{ind_links}<p class="foot-h" style="margin-top:22px">Built for</p>{role_links}</div>
<div><p class="foot-h">Reach us</p><a href="tel:+17804020959">780-402-0959</a><a href="mailto:hello@example.com">hello@example.com</a><a href="{up}ai/">How we use AI</a><p class="foot-p">Northern Alberta<br>Working across Western Canada</p></div>
</div>
<div class="foot-bottom"><p>© 2026 Service Road · Northern Alberta · <a href="{up}privacy/">Privacy</a></p></div></div></footer>
<script src="{up}demos.js?v=6"></script><script src="{up}solutions.js?v=2"></script><script type="module" src="{up}quote/price-tag.js?v=2"></script>{extra_js}
<script src="{up}assets/vendor/gsap-3.12.5.min.js"></script><script src="{up}scenes/kit.js?v=4"></script><script src="{up}scenes/tools-talk.js?v=3"></script><script src="{up}scenes/missed-call.js?v=3"></script><script src="{up}scenes/one-view.js?v=3"></script><script src="{up}scenes/journey.js?v=3"></script><script src="{up}scenes/auto.js?v=3"></script>
<script src="{up}home/motion.js?v=6"></script>
</body></html>
'''

def pair_cards(slugs, depth):
    up = '../' * depth
    return ''.join(f'<a class="pair reveal" href="{up}solutions/{p}/"><span class="label"><b>→</b> {e(BY[p]["name"])}</span><span class="pair-q">{e(BY[p]["pain"])}</span></a>' for p in slugs)

def faq_block(items):
    return ''.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in items)

SCENE_FOR = {'found': 'j-found', 'intake': 'missed-call', 'quote': 'j-quote', 'dispatch': 'j-dispatch', 'proof': 'j-proof', 'invoice': 'tools-talk', 'report': 'one-view'}
def film(scene):
    return (f'<div class="sol-demo reveal"><div class="film" data-scene="{scene}" data-auto="1" data-phase="b">'
            '<div class="film-frame"><div class="film-view"><div class="film-stage"></div></div><span class="film-phase"><i></i><em class="pb">Before</em><em class="pa">With Service Road</em></span></div>'
            '<div class="film-bar"><p class="film-cap" aria-live="polite"></p><div class="film-ctl"><span class="film-dots" aria-hidden="true"></span><button type="button" class="film-play">Pause</button></div></div>'
            '<div class="film-prog"><span></span></div></div></div>')

# ---------------------------------------------------------------- page templates
SHOT_FOR = {
  'ads-and-lead-capture': ('inbox', 'Inbox', 'The inbox in Service Road Ops: an urgent spill email open with the AI summary, the next step and a button to create the job.'),
  'quoting-and-booking': ('quotes', 'Quotes', 'Quotes in Service Road Ops: sent, accepted and declined quotes with their totals.'),
  'dispatch-and-crew-orchestration': ('blocked', 'Board', 'The dispatch board with a booking panel open: the unit is already booked, so the save waits until the clash is fixed.'),
  'asset-and-job-visibility': ('home', 'Home', 'The owner’s Home: a brief written from today’s records, trucks working, and what needs a decision.'),
  'job-proof-and-close-out': ('report', 'Day report', 'A customer day report drafted from the crew’s photos, waiting for a person to check it.'),
  'integrations': ('tickets', 'Field tickets', 'Field tickets: needs review, ready to invoice, with the crew, and finished work with no ticket.'),
}
def real_shot(slug):
    f, label, alt = SHOT_FOR[slug]
    return (f'<figure class="sol-demo sol-shot reveal" style="margin:0"><div style="border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 0 0 1px rgba(255,255,255,.1),0 30px 80px -20px rgba(0,0,0,.7)">'
            f'<img src="../../assets/morning/{f}-1600.webp" srcset="../../assets/morning/{f}-1600.webp 1600w, ../../assets/morning/{f}-2880.webp 2880w" sizes="(min-width: 1000px) 600px, 92vw" width="1600" height="1000" alt="{e(alt)}" loading="lazy" style="display:block;width:100%;height:auto"></div>'
            f'<figcaption style="margin-top:10px;font-size:13px;color:var(--dim)">{e(label)} in the live demo. Northbound Field Services is a made-up company running the real app.</figcaption></figure>')

def solution_page(s):
    demo = real_shot(s['slug']) if s['slug'] in SHOT_FOR else film(SCENE_FOR[s['demo']]) if s['demo'] else \
           f'<div class="sol-demo jstage reveal"><div class="jstage-top"><span class="dot"></span><span>{e(s["name"])}</span><span class="jstage-count">Example</span></div><div class="jscenes"><div class="jscene on">{DATA_MOCK}</div></div></div>'
    steps = ''.join(f'<li class="reveal"><span class="step-n">{i+1:02d}</span><h3>{e(t)}</h3><p>{e(d)}</p></li>' for i, (t, d) in enumerate(s['steps']))
    outs = ''.join(f'<div class="reveal"><b>{e(v)}</b><span>{e(l)}</span></div>' for v, l in s['outcome'])
    return head(s['name'], s['h1'], 2) + f'''
<section class="sol-hero xgrid"><div class="wrap"><p class="label center">{e(s['name'])}</p><h1 class="h-xl center">{e(s['h1'])}</h1><p class="lede center">{e(s['sub'])}</p></div></section>
<section class="sol-problem"><div class="wrap"><p class="label light center">The problem · “{e(s['pain'])}”</p><p class="sol-problem-text reveal">{e(s['problem'])}</p></div></section>
<section class="paper"><div class="wrap sol-solution"><div><p class="label">The solution</p><h2 class="h-lg reveal">{e(s['sub'])}</h2><p class="lede reveal" style="margin:0">{e(s['solution'])}</p><div class="sol-cta reveal"><a class="btn copper" href="../../quote/?need={s['slug']}">See what it costs</a><span class="sol-price" data-price="{s['slug']}"></span></div></div>{demo}</div></section>
<section class="paper xgrid"><div class="wrap"><p class="label center">How it works</p><h2 class="h-xl center reveal">Five things that change.</h2><ol class="steps steps-5">{steps}</ol>
<div class="sol-outcomes">{outs}</div><p class="sol-outnote">Targets we build to. Your discovery call sets real numbers for your operation.</p></div></section>
<section class="paper"><div class="wrap faq-wrap"><div><p class="label">FAQ</p><h2 class="h-lg">Questions teams ask about {e(s['name'].lower())}.</h2></div><div class="faq">{faq_block(s['faq'])}</div></div></section>
<section class="paper xgrid"><div class="wrap"><p class="label">Pairs well with</p><div class="pairs">{pair_cards(s['pairs'], 2)}</div><a class="text-link" href="../../#runs">What Service Road Ops runs</a></div></section>
''' + tail(2, s['name'], need=s['slug'])

def industry_page(d):
    up = '../../'
    pains = ''.join(f'<li class="reveal"><span class="n">{i+1:02d}</span><span class="q">{e(p)}</span></li>' for i, p in enumerate(d['pains']))
    story = ''.join(f'<li class="reveal"><span class="step-n">{i+1:02d}</span><h3>{e(t)}</h3><p>{e(x)}</p></li>' for i, (t, x) in enumerate(d['story']))
    return head(d['name'], d['h1'], 2) + f'''
<section class="sol-hero xgrid"><div class="wrap"><p class="label center">Service Road for {e(d['name'].lower())}</p><h1 class="h-xl center">{e(d['h1'])}</h1><p class="lede center">{e(d['sub'])}</p><p class="center ops-cta" style="margin:32px 0 0"><a class="btn copper" href="{up}operations/">See the full system →</a></p></div></section>
<section class="sol-problem"><div class="wrap"><p class="label light center">Sound familiar?</p><ul class="ind-pains">{pains}</ul></div></section>
<section class="paper xgrid"><div class="wrap"><p class="label center">One job, start to finish</p><h2 class="h-xl center reveal">What a job looks like on Service Road.</h2><ol class="steps steps-5">{story}</ol></div></section>
<section class="paper"><div class="wrap"><p class="label">Where to start</p><h2 class="h-lg reveal">Pick the one costing you the most.</h2><div class="pairs">{pair_cards(d['mods'], 2)}</div></div></section>
''' + tail(2, d['name'])

def role_page(r):
    def cards(items): return ''.join(f'<div class="rcard reveal"><h3>{e(t)}</h3><p>{e(x)}</p></div>' for t, x in items)
    return head(r['name'], r['h1'], 2) + f'''
<section class="sol-hero xgrid"><div class="wrap"><p class="label center">Service Road for {e(r['name'].lower())}</p><h1 class="h-xl center">{e(r['h1'])}</h1><p class="lede center">{e(r['sub'])}</p></div></section>
<section class="sol-problem"><div class="wrap"><p class="label light center">The daily frustrations</p><div class="rcards dark">{cards(r['frus'])}</div></div></section>
<section class="paper"><div class="wrap"><p class="label">Why fix it now</p><div class="rcards">{cards(r['why'])}</div></div></section>
<section class="paper xgrid"><div class="wrap"><p class="label center">What changes for you</p><h2 class="h-xl center reveal">Your day, on one system.</h2><div class="rcards four">{cards(r['change'])}</div></div></section>
<section class="paper"><div class="wrap"><p class="label">Where to start</p><div class="pairs">{pair_cards(r['mods'], 2)}</div></div></section>
''' + tail(2, r['name'])

def ai_page():
    return head('How we use AI', 'AI that does the busywork, with you deciding what it can touch.', 1) + f'''
<section class="sol-hero xgrid"><div class="wrap"><p class="label center">How we use AI</p><h1 class="h-xl center">AI that does the busywork. You decide what it’s allowed to touch.</h1><p class="lede center">Reading email, filling in jobs, drafting reports and summarising the day. Never guessing with your money, your safety or your customers.</p></div></section>
<section class="ai-band"><div class="wrap">
<div class="sec-head light-head"><p class="label light">Four levels</p><h2 class="h-xl light">Most of a good system isn’t AI at all.</h2></div>
<ol class="spectrum">
<li><span class="sp-n">01</span><h3>Rules</h3><p>Same steps, every time. A booking confirms, a reminder goes out, an invoice syncs.</p><span class="sp-eg">“Job marked done → invoice drafted”</span></li>
<li><span class="sp-n">02</span><h3>AI for one step</h3><p>AI reads or writes one thing, then rules take over. Read an email, pull out the site, draft a reply.</p><span class="sp-eg">“Email in → job details filled in”</span></li>
<li><span class="sp-n">03</span><h3>AI with approval</h3><p>It proposes, you approve. Quotes, schedule changes and anything sent to a customer wait for a tap.</p><span class="sp-eg">“Draft quote ready → Approve / Edit”</span></li>
<li><span class="sp-n">04</span><h3>Runs on its own</h3><p>Only the jobs you choose, after they’ve proven themselves. Morning briefs, scheduled reports to your own team, filing.</p><span class="sp-eg">“Morning brief → owner’s phone”</span></li>
</ol></div></section>
<section class="paper"><div class="wrap sol-solution"><div><p class="label">See it</p><h2 class="h-lg reveal">An urgent email comes in at 5:41 am.</h2><p class="lede reveal" style="margin:0">AI reads it, marks it urgent, links the customer and the job, and drafts the next step for dispatch. The person on dispatch makes the job in one tap. This is the real app, running a made-up company.</p></div>
<div class="sol-demo reveal"><img src="../assets/morning/inbox-1600.webp" width="1600" height="1000" alt="The inbox in Service Road Ops with an urgent spill email open: the AI's summary, the next step, and a button to create the job." loading="lazy" style="display:block;width:100%;height:auto;border-radius:14px;box-shadow:0 0 0 1px rgba(255,255,255,.1)"></div></div></section>
<section class="paper xgrid"><div class="wrap"><p class="label center">Our rules for AI</p><h2 class="h-xl center reveal">What we will and won’t automate.</h2>
<div class="rcards four">
<div class="rcard reveal"><h3>Answers with receipts</h3><p>Every answer and report links to the records it came from.</p></div>
<div class="rcard reveal"><h3>A person for money and safety</h3><p>Prices, refunds, injuries and complaints always reach a human.</p></div>
<div class="rcard reveal"><h3>One switch</h3><p>Turn any automation off in one place without breaking the rest.</p></div>
<div class="rcard reveal"><h3>Your data stays yours</h3><p>Stored in Canada, and never used to train AI models.</p></div>
</div></div></section>
<section class="paper"><div class="wrap faq-wrap"><div><p class="label">FAQ</p><h2 class="h-lg">AI questions, straight answers.</h2></div><div class="faq">{faq_block([
 ('Will AI talk to my customers?', 'Not on its own. It drafts replies and customer reports; a person sends them. An after-hours phone assistant is built to order.'),
 ('What if it gets something wrong?', 'Anything with money or a customer on the line waits for a person, and every answer shows the records it used, so mistakes are easy to see and fix.'),
 ('Which AI do you use?', 'Claude and GPT models through Microsoft Azure, picked per job. Your records aren’t used to train them.'),
 ('Is AI expensive to run?', 'For the jobs we automate, usually a few dollars a day, included in the monthly price at normal volumes.')])}</div></div></section>
''' + tail(1, 'AI')


# ---------------------------------------------------------------- quote / estimator
def quote_page():
    faq = faq_block([
      ('How do you price?', 'By stage. Each piece gets a fixed price in your route map before any work starts, so there are no surprise invoices. This page gives the range; the discovery call and route map pin it down.'),
      ('What is the monthly fee for?', 'Hosting, monitoring, backups, support and small changes, plus running costs like texting and AI usage where they apply. Cancel any time and keep everything we built.'),
      ('Do I have to buy everything at once?', 'No. Most clients start with one piece and a two-week proof on real jobs. The proof is credited in full toward the build if you go ahead.'),
      ('Are these prices final?', 'No. They’re honest ranges from similar builds. Where you land depends on how many units, crews and tools are involved, which is what the discovery call is for.'),
      ('Is GST included?', 'No. All prices are in Canadian dollars, before GST.')])
    h = head('Get an estimate', 'Pick what you need and see a price range for your Service Road build in about a minute.', 1)
    h = h.replace('<link rel="stylesheet" href="../scenes/kit.css?v=3">', '<link rel="stylesheet" href="../quote/quote.css?v=1"><link rel="stylesheet" href="../scenes/kit.css?v=3">')
    h = h.replace('<a class="nav-cta" href="../quote/"><span class="long">Get an estimate</span><span class="short">Estimate</span></a>',
                  '<a class="nav-cta" href="mailto:hello@example.com?subject=Discovery%20call"><span class="long">Book a call</span><span class="short">Call</span></a>')
    body = QUOTE_BODY.replace('{FAQ}', faq)
    return h + body + tail(1, 'Estimate', closing=False, extra_js='<script type="module" src="../quote/quote.js?v=2"></script>')

QUOTE_BODY = '''
<section class="sol-hero xgrid q-hero"><div class="wrap"><p class="label center">Estimate</p><h1 class="h-xl center">What would it cost to fix?</h1>
<p class="lede center">Pick what you need and answer three quick questions. You’ll see a price range as you go, and you don’t need to give an email to see it.</p></div></section>
<section class="paper q-sec"><div class="wrap">
<noscript><p class="q-noscript">The estimator needs JavaScript. Email <a href="mailto:hello@example.com">hello@example.com</a> with what you need and we’ll reply the same business day.</p></noscript>
<div class="q-grid" id="qapp" hidden>
<form class="q-form" id="qform" novalidate>
<ol class="q-steps" id="qsteps" aria-label="Progress"><li>What you need</li><li>Your operation</li><li>Timing</li><li>Send it</li></ol>

<fieldset class="q-step" data-step="0"><legend class="q-legend">What do you need?</legend>
<p class="q-hint">Pick one or more. Most people start with one.</p><div id="qservices"></div></fieldset>

<fieldset class="q-step" data-step="1" hidden><legend class="q-legend">Tell us about your operation.</legend>
<div class="q-field"><span class="q-label" id="l-ind">Industry</span><div class="q-chips" role="radiogroup" aria-labelledby="l-ind" data-name="industry" data-kind="radio" data-src="INDUSTRIES"></div></div>
<div class="q-field"><span class="q-label" id="l-team">People in the business</span><div class="q-chips" role="radiogroup" aria-labelledby="l-team" data-name="team" data-kind="radio" data-src="TEAM"></div></div>
<div class="q-field"><span class="q-label" id="l-sites">Yards, shops or offices</span><div class="q-chips" role="radiogroup" aria-labelledby="l-sites" data-name="sites" data-kind="radio" data-src="SITES"></div></div>
<div class="q-field"><span class="q-label" id="l-tools">What do you use today? <em>Pick all that apply</em></span><div class="q-chips" role="group" aria-labelledby="l-tools" data-name="tools" data-kind="check" data-src="TOOLS"></div></div>
</fieldset>

<fieldset class="q-step" data-step="2" hidden><legend class="q-legend">When do you want it working?</legend>
<div class="q-field"><div class="q-chips" role="radiogroup" aria-label="Timeline" data-name="timeline" data-kind="radio" data-src="TIMELINE"></div></div>
<div class="q-field"><label class="q-label" for="qnotes">Anything we should know? <em>Optional</em></label>
<textarea id="qnotes" name="notes" rows="4" maxlength="2000" placeholder="e.g. 40 bins across two yards, quotes go out by text, dispatch is a whiteboard"></textarea></div>
</fieldset>

<fieldset class="q-step" data-step="3" hidden><legend class="q-legend">Where should we send it?</legend>
<p class="q-hint">We reply the same business day with your estimate and a time for a 30-minute call. No newsletters, ever.</p>
<div class="q-two"><div class="q-field"><label class="q-label" for="qname">Your name</label><input id="qname" name="name" autocomplete="name" required maxlength="120"></div>
<div class="q-field"><label class="q-label" for="qcompany">Company <em>Optional</em></label><input id="qcompany" name="company" autocomplete="organization" maxlength="160"></div></div>
<div class="q-two"><div class="q-field"><label class="q-label" for="qemail">Email</label><input id="qemail" name="email" type="email" autocomplete="email" required maxlength="200"></div>
<div class="q-field"><label class="q-label" for="qphone">Phone <em>Optional</em></label><input id="qphone" name="phone" type="tel" autocomplete="tel" maxlength="40"></div></div>
<div class="q-field"><span class="q-label" id="l-pref">Best way to reach you</span><div class="q-chips" role="radiogroup" aria-labelledby="l-pref" data-name="prefer" data-kind="radio" data-src="PREFER"></div></div>
<div class="q-hp" aria-hidden="true"><label for="qwebsite">Leave this empty</label><input id="qwebsite" name="website" tabindex="-1" autocomplete="off"></div>
<p class="q-err" id="qerr" role="alert" hidden></p>
</fieldset>

<div class="q-nav"><button type="button" class="btn ghost" id="qback" hidden>Back</button><button type="button" class="btn copper" id="qnext">Next</button><button type="submit" class="btn copper" id="qsend" hidden>Send my estimate</button></div>
</form>

<aside class="q-sum" id="qsum" aria-label="Your estimate">
<button type="button" class="q-sum-toggle" id="qsumtoggle" aria-expanded="false" aria-controls="qsumbody"><span class="q-sum-k">Estimate</span><b id="qbar">Pick what you need</b><span class="q-sum-more">Details</span></button>
<div class="q-sum-body" id="qsumbody" aria-live="polite"></div>
</aside>
</div>

<div class="q-done" id="qdone" hidden tabindex="-1">
<p class="label">Sent</p><h2 class="h-lg">Got it. We’ll be in touch today.</h2>
<p class="lede q-done-lede">Your reference is <b id="qref"></b>. We reply the same business day, usually within a few hours. Here’s what happens next.</p>
<ol class="q-next"><li><span class="step-n">01</span><h3>We read it</h3><p>Rylee reads every request personally. No call centre, no autoresponder.</p></li>
<li><span class="step-n">02</span><h3>30-minute call</h3><p>Where work stalls and what it costs you. You leave with a straight answer on where to start.</p></li>
<li><span class="step-n">03</span><h3>Route map</h3><p>A written plan with a fixed price for each stage, before you commit to anything.</p></li></ol>
<div class="q-done-sum" id="qdonesum"></div>
</div>
</div></section>
<section class="paper q-faq"><div class="wrap faq-wrap"><div><p class="label">Pricing</p><h2 class="h-lg">Straight answers on cost.</h2></div><div class="faq">{FAQ}</div></div></section>
'''


def write(rel, text):
    p = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w').write(text); print('wrote', rel)

for s in SOL: write(f'solutions/{s["slug"]}/index.html', solution_page(s))
for d in IND: write(f'industries/{d["slug"]}/index.html', industry_page(d))
for r in ROLE: write(f'for/{r["slug"]}/index.html', role_page(r))
write('ai/index.html', ai_page())
write('quote/index.html', quote_page())
