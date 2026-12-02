/* Scenario data for the deck: Finance, Sales and Operations.
   Everything here is fictional and illustrative. Edit freely: the deck reads this file at load time.
   Each scenario has: card text, a teaser for the title slide, a "who / problem / result" line per demo slide (uc),
   and the decision simulator content (sim) with three questions: why, where, what. */
window.IQ_SCN = {
  fin: {
    n: 'Finance', ic: '💼', c: 'var(--s1)', role: 'Finance · CFO', org: 'Contoso Group', ask: 'CFO',
    head: 'Why did margin dip?',
    sit: 'Q3 results land Monday. Operating margin looks soft and the board will ask <i>why</i> and <i>what now</i>.',
    src: 'ERP · Freight · Planning',
    teaser: {
      q: 'Why did operating margin dip in Q3?',
      f: 'Margin closed at <b>4.9% vs 7.2% plan</b>. Freight added <b>180 bps</b>, mostly in EMEA.',
      w: 'The <b>Ops cost review</b> says a carrier contract was renegotiated late.',
      b: 'Freight indexes <b>rose all quarter</b> and should ease in Q4.',
      a: 'Re-tender the <b>two costliest EMEA lanes</b> and brief the board on Monday.'
    },
    uc: {
      lake: ['Finance analyst', 'ERP, CRM and freight data sit in silos', 'One governed view of margin'],
      agent: ['Data engineer', 'Margin models take weeks to build', 'Bronze to Gold in an afternoon, you approve'],
      report: ['Finance analyst', 'The board pack needs a new view by Monday', 'A first draft in minutes, then polish'],
      app: ['FP&A lead', 'Variance comments live in email, not the data', 'Comments captured next to the numbers'],
      chat: ['CFO', 'Needs the why behind margin before the board', 'Answer, context and follow-up in one chat']
    },
    sim: {
      why: {
        q: 'Why did operating margin dip in Q3?',
        fabric: { t: 'Operating margin closed at <b>4.9% vs 7.2% plan (−2.3 pts)</b>. Gross margin held at plan, so the gap sits in operating cost: <b>freight and logistics added 180 bps</b> of revenue, mostly in EMEA.', refs: ['Contoso Finance · semantic model', 'Operating margin %', 'Freight cost % of revenue'],
          viz: { title: 'Margin bridge vs plan · bps of revenue', rows: [['Freight', 180], ['Labour', 40], ['FX', 25], ['Marketing', -15]], max: 200, bad: v => v > 0, fmt: v => (v > 0 ? '+' : '') + v + ' bps' } },
        work: { t: 'In the <b>Operations cost review</b>, the logistics lead said a carrier contract was <b>renegotiated late, so new rates applied from July</b>. The CFO’s email thread asks for a mitigation plan before the board pack goes out.', refs: ['📅 Ops cost review · Tue', '✉ Re: Q3 freight variance', '📄 Carrier contract summary'] },
        web: { t: 'Outside signals line up: <b>freight rate indexes rose through the quarter</b> and several peers cited logistics pressure in their results. Analysts expect rates to ease in Q4.', refs: ['🌐 Freight rate indexes', '🌐 Peer earnings commentary'] },
        act: { t: 'Ask Procurement to <b>re-tender the two highest-cost EMEA lanes</b> and bring a mitigation plan to Monday’s board pre-read.', web: ' Carrier capacity is loosening, so you negotiate from a stronger position.', to: 'Priya, Head of Procurement', msg: 'Hi Priya, Q3 operating margin is 2.3 pts below plan, mostly freight in EMEA. Could you re-tender the two highest-cost EMEA lanes and share a mitigation plan before Monday’s board pre-read? Thanks.' }
      },
      where: {
        q: 'Which regions are behind plan?',
        fabric: { t: '<b>EMEA is furthest behind: −4.1 pts margin vs plan</b>, with revenue 2.8% under plan. AMER is slightly behind (−0.9 pts) and APAC is ahead (+0.4 pts).', refs: ['Region × margin vs plan', 'Contoso Finance · semantic model'],
          viz: { title: 'Operating margin vs plan · pts', rows: [['EMEA', -4.1], ['AMER', -0.9], ['APAC', 0.4]], max: 5, bad: v => v < 0, fmt: v => (v > 0 ? '+' : '') + v.toFixed(1) } },
        work: { t: 'In the <b>Q3 pre-close meeting</b>, regional finance leads said UK volumes are on plan; the EMEA gap is the <b>carrier rate reset</b>. AMER’s dip is a <b>one-off inventory write-down</b> flagged by email.', refs: ['📅 Q3 pre-close', '✉ AMER inventory write-down', '💬 EMEA finance channel'] },
        web: { t: 'Market view: <b>EMEA peers also reported logistics headwinds</b>, while APAC demand stays strong, which supports the APAC beat.', refs: ['🌐 Regional market reports', '🌐 Peer commentary'] },
        act: { t: 'Prioritise <b>EMEA</b>: hold a margin-recovery review with the EMEA CFO and Procurement this week, and keep AMER on monitor-only.', web: ' Peers face the same pressure, so frame it as market-wide plus a Contoso-specific contract issue.', to: 'EMEA CFO', msg: 'Hi, EMEA is 4.1 pts below margin plan. Can we hold a recovery review with Procurement this week? I will share the Fabric IQ breakdown beforehand.' }
      },
      what: {
        q: 'What should we do first?',
        fabric: { t: 'Freight is <b>180 bps (~$4.3M)</b> of the <b>230 bps (~$5.5M)</b> gap. If freight returns to plan, margin recovers to about <b>6.7%</b> vs a 7.2% plan.', refs: ['Margin sensitivity', 'Freight cost % of revenue'],
          viz: { title: 'Operating margin · scenarios', mode: 'pos', rows: [['Today', 4.9], ['Freight at plan', 6.7], ['Plan', 7.2]], colors: ['var(--red)', 'var(--s1)', 'var(--blue)'], max: 8, fmt: v => v.toFixed(1) + '%' } },
        work: { t: 'Procurement has a <b>re-tender proposal for two EMEA lanes</b> in the cost-review deck, estimated to recover <b>~$3.2M by Q4</b>. It needs CFO sign-off by Friday.', refs: ['📄 Lane re-tender proposal', '📅 Ops cost review · Tue', '✉ Sign-off request'] },
        web: { t: 'Carrier capacity is loosening and analysts expect spot rates to soften into Q4, so <b>a re-tender now has leverage</b>.', refs: ['🌐 Carrier capacity outlook', '🌐 Analyst notes'] },
        act: { t: 'Approve the <b>EMEA lane re-tender</b> and ask Procurement to report weekly against the <b>$3.2M recovery target</b>.', web: ' Move this week while carrier capacity is loose.', to: 'Priya, Head of Procurement', msg: 'Hi Priya, approved: please start the EMEA lane re-tender, targeting about $3.2M recovery by Q4. Please share a weekly tracker. I will pre-brief the board on Monday.' }
      }
    }
  },

  sales: {
    n: 'Sales', ic: '🤝', c: 'var(--s4)', role: 'Sales · VP of Sales', org: 'Contoso Retail', ask: 'VP of Sales',
    head: 'Which accounts are at risk?',
    sit: 'The quarter closes in two weeks. Sales is on plan overall, but a few key accounts have gone quiet.',
    src: 'CRM · Orders · Field notes',
    teaser: {
      q: 'Which key accounts are at risk this quarter?',
      f: '<b>Three key accounts are 15–22% below run rate</b>: Northwind, Fabrikam Stores and Adventure Works.',
      w: 'Field notes: Northwind has a <b>new buyer</b>; Fabrikam paused orders after a competitor bundle.',
      b: 'A competitor launched a <b>bundled offer</b> in this segment last month.',
      a: 'Book a call with Northwind’s new buyer and build a <b>counter-bundle</b> for Fabrikam.'
    },
    uc: {
      lake: ['Sales operations', 'CRM, orders and field notes never meet', 'One customer view: pipeline to revenue'],
      agent: ['Analytics engineer', 'Joining CRM with orders is slow and fragile', 'A tested customer model from one prompt'],
      report: ['Sales analyst', 'Every region wants its own view', 'A new city page from one prompt'],
      app: ['Field sales rep', 'Customer insights get lost after the visit', 'Insights saved to Fabric for the whole team'],
      chat: ['VP of Sales', 'Wants account risk before Monday’s review', 'Risk, context and next steps in one chat']
    },
    sim: {
      why: {
        q: 'Which accounts are at risk this quarter?',
        fabric: { t: '<b>Three key accounts are 15–22% below their run rate</b>: Northwind (−22%), Fabrikam Stores (−18%) and Adventure Works (−15%). Together they are <b>$1.4M of annual revenue</b>.', refs: ['Contoso Sales · semantic model', 'Orders vs run rate', 'Account revenue'],
          viz: { title: 'Orders vs 12-month run rate · %', rows: [['Northwind', -22], ['Fabrikam', -18], ['Adventure W.', -15], ['Litware', 6], ['Tailspin', 9]], max: 25, bad: v => v < 0, fmt: v => (v > 0 ? '+' : '') + v + '%' } },
        work: { t: 'In the <b>Tuesday account review</b>, the Northwind owner said their <b>buyer changed in August</b>. An email from the Fabrikam rep notes orders are <b>paused pending a competitor bundle offer</b>.', refs: ['📅 Account review · Tue', '✉ Re: Fabrikam order pause', '💬 Field sales channel'] },
        web: { t: 'Public news: <b>Northwind announced a restructuring</b>, and a competitor <b>launched a bundled offer</b> in this segment last month.', refs: ['🌐 Company news', '🌐 Competitor announcements'] },
        act: { t: 'Book an <b>executive call</b> with Northwind’s new buyer this week and prepare a <b>counter-bundle</b> for Fabrikam.', web: ' The competitor offer is recent, so a fast response protects the renewal.', to: 'Dana, Key Accounts Lead', msg: 'Hi Dana, three key accounts are 15–22% below run rate. Could you book an executive call with Northwind’s new buyer this week and draft a counter-bundle for Fabrikam? Thanks.' }
      },
      where: {
        q: 'What are customers telling the field team?',
        fabric: { t: '<b>42 field insights</b> were logged this quarter. <b>Pricing (14) and bundles (9)</b> make up more than half, mostly from South and Central.', refs: ['Field insights · semantic model', 'Insights by theme'],
          viz: { title: 'Field insights by theme · count', mode: 'pos', rows: [['Pricing', 14], ['Bundles', 9], ['Support', 7], ['Product gaps', 6], ['Other', 6]], colors: ['var(--s4)', 'var(--s4)', 'var(--s1)', 'var(--s1)', 'var(--s1)'], max: 16, fmt: v => String(v) } },
        work: { t: 'In the <b>field sales channel</b>, three reps asked for a <b>pilot bundle</b>. The <b>Barcelona event notes</b> say retail partners want simpler pricing tiers.', refs: ['💬 Field sales channel', '📄 Barcelona event notes', '✉ Partner feedback'] },
        web: { t: 'Industry coverage shows <b>bundled pricing is becoming the norm</b> among competitors in this segment.', refs: ['🌐 Industry coverage', '🌐 Competitor pricing pages'] },
        act: { t: 'Stand up a <b>pricing and bundles task force</b> and bring a pilot bundle proposal to next week’s sales leadership meeting.', web: ' Competitors are already bundling, so timing matters.', to: 'Product Marketing lead', msg: 'Hi, 23 of 42 field insights this quarter are about pricing and bundles. Can we form a small task force and bring a pilot bundle proposal to Tuesday’s sales leadership meeting?' }
      },
      what: {
        q: 'Where should the team focus next week?',
        fabric: { t: 'Pipeline coverage is <b>3.1× in West but only 2.2× in South</b> against a 3.0× target. <b>Four of the ten largest open deals ($1.9M) sit in South</b>.', refs: ['Pipeline coverage', 'Open deals · semantic model'],
          viz: { title: 'Pipeline coverage · × of quota', mode: 'pos', rows: [['South', 2.2], ['Central', 2.6], ['East', 2.9], ['West', 3.1]], colors: ['var(--red)', 'var(--yellow)', 'var(--s1)', 'var(--s1)'], max: 3.5, fmt: v => v.toFixed(1) + '×' } },
        work: { t: 'The <b>South pipeline review</b> flagged two deals waiting on <b>legal and pricing approval</b>. The sales director asked for a <b>deal desk</b> slot this week.', refs: ['📅 South pipeline review', '✉ Deal desk request', '📄 Open deals tracker'] },
        web: { t: 'Two of those buyers are <b>expanding into new regions</b> (company announcements), which supports a larger first order.', refs: ['🌐 Buyer announcements', '🌐 Regional growth news'] },
        act: { t: 'Book a <b>deal desk session</b> for the four South deals and have the field team add what they learn in the <b>Field Insights app</b>.', web: ' Buyer expansion news supports proposing a bigger first order.', to: 'Sales Director, South', msg: 'Hi, South pipeline coverage is 2.2× against a 3.0× target. Can we book a deal desk session this week for the four largest open deals, so pricing and legal approvals do not hold them up?' }
      }
    }
  },

  ops: {
    n: 'Operations', ic: '🏭', c: 'var(--s2)', role: 'Operations · COO', org: 'Contoso Manufacturing', ask: 'COO',
    head: 'Why are deliveries slipping?',
    sit: 'On-time delivery fell below target and stock is building in the wrong places. Customers are asking for dates.',
    src: 'Plants · Suppliers · Carriers',
    teaser: {
      q: 'Why did on-time delivery drop this month?',
      f: 'On-time-in-full fell to <b>91.2% vs a 95% target</b>. <b>46% of late orders</b> trace to supplier delays.',
      w: 'The <b>plant ops stand-up</b> says a resin supplier had a quality hold in week 2.',
      b: 'Port congestion and a <b>regional rail strike</b> are adding transit days.',
      a: 'Qualify the <b>backup resin supplier</b> and expedite the two delayed shipments.'
    },
    uc: {
      lake: ['Supply chain analyst', 'Plant, supplier and carrier data in silos', 'One live view of orders, stock, deliveries'],
      agent: ['Data engineer', 'Every new plant needs new pipelines', 'Repeatable pipelines scaffolded by the agent'],
      report: ['Operations analyst', 'Plant managers ask for new cuts weekly', 'Self-service pages on the governed model'],
      app: ['Plant manager', 'Issues are raised in chat, then forgotten', 'An action log next to the live KPIs'],
      chat: ['COO', 'Needs to know why deliveries slipped', 'Cause, context and supplier action in one chat']
    },
    sim: {
      why: {
        q: 'Why did on-time delivery drop this month?',
        fabric: { t: '<b>On-time-in-full closed at 91.2% vs a 95% target</b>. <b>Supplier delays cause 46%</b> of late orders, followed by carriers (28%).', refs: ['Contoso Operations · semantic model', 'On-time-in-full %', 'Late orders by cause'],
          viz: { title: 'Late orders by cause · %', mode: 'pos', rows: [['Supplier delay', 46], ['Carrier', 28], ['Production', 14], ['Customs', 12]], colors: ['var(--red)', 'var(--yellow)', 'var(--blue)', 'var(--blue)'], max: 50, fmt: v => v + '%' } },
        work: { t: 'In the <b>plant ops stand-up</b>, the Gdansk manager said a <b>resin supplier had a quality hold</b> in week 2. A procurement email confirms <b>two shipments are delayed</b>.', refs: ['📅 Plant ops stand-up', '✉ Re: Resin shipment delay', '📄 Supplier quality report'] },
        web: { t: 'Port congestion and a <b>regional rail strike</b> are adding transit days across Europe. Carriers expect a gradual recovery.', refs: ['🌐 Port congestion reports', '🌐 Rail strike coverage'] },
        act: { t: 'Qualify the <b>backup resin supplier</b> and <b>expedite the two delayed shipments</b> to protect next week’s orders.', web: ' Transit times are still stretched, so ask for priority freight on the critical lanes.', to: 'Marta, Head of Procurement', msg: 'Hi Marta, on-time delivery is 91.2% against a 95% target, mostly due to the resin quality hold. Can we qualify the backup supplier and expedite the two delayed shipments this week? Thanks.' }
      },
      where: {
        q: 'Which plants are most exposed?',
        fabric: { t: '<b>Gdansk is the most exposed at 84% on-time</b>, then Monterrey (89%). Austin is on target at 96%. Gdansk supplies <b>31% of EMEA orders</b>.', refs: ['Plant × on-time vs target', 'Contoso Operations · semantic model'],
          viz: { title: 'On-time-in-full vs target · pts', rows: [['Gdansk', -11], ['Monterrey', -6], ['Pune', -2], ['Austin', 1]], max: 12, bad: v => v < 0, fmt: v => (v > 0 ? '+' : '') + v + ' pts' } },
        work: { t: 'The <b>Gdansk plant review</b> notes the resin hold hit hardest there, and a <b>night shift is already added</b>. Monterrey’s gap comes from a <b>customs backlog</b> flagged by email.', refs: ['📅 Gdansk plant review', '✉ Monterrey customs backlog', '💬 Plant managers channel'] },
        web: { t: 'Border customs delays are <b>easing week over week</b>, which supports Monterrey’s recovery.', refs: ['🌐 Border wait times', '🌐 Logistics news'] },
        act: { t: 'Focus on <b>Gdansk first</b>: protect its top customers’ orders, and keep Monterrey on <b>monitor-only</b>.', web: ' Border delays are easing, so Monterrey should recover without extra action.', to: 'Gdansk plant manager', msg: 'Hi, Gdansk is at 84% on-time. Can you share a priority list of the customer orders at risk, so we can protect the top accounts this week?' }
      },
      what: {
        q: 'What should we do first?',
        fabric: { t: 'Safety stock covers only <b>11 days vs an 18-day target</b> on the three affected SKUs. Expediting the two delayed shipments brings it to about <b>16 days</b>.', refs: ['Safety stock days', 'Inventory · semantic model'],
          viz: { title: 'Safety stock · days of cover', mode: 'pos', rows: [['Today', 11], ['After expedite', 16], ['Target', 18]], colors: ['var(--red)', 'var(--s1)', 'var(--blue)'], max: 20, fmt: v => v + ' days' } },
        work: { t: 'Procurement has a <b>backup-supplier proposal</b> in the supply review deck: qualification takes about <b>two weeks</b> and needs COO sign-off by Friday.', refs: ['📄 Backup supplier proposal', '📅 Supply review · Wed', '✉ Sign-off request'] },
        web: { t: 'Alternative resin suppliers report <b>spare capacity</b> this month, so qualifying a second source now is realistic.', refs: ['🌐 Supplier capacity reports', '🌐 Commodity market notes'] },
        act: { t: 'Approve <b>backup-supplier qualification</b> and expedite the two delayed shipments, with a <b>weekly stock-days tracker</b>.', web: ' Spare capacity makes this the right month to dual-source.', to: 'Marta, Head of Procurement', msg: 'Hi Marta, approved: please start qualifying the backup resin supplier and expedite the two delayed shipments. Please share a weekly safety-stock tracker. Thanks.' }
      }
    }
  }
};
