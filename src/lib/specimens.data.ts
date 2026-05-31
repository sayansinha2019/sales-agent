import type { CampaignResult } from "./analyze.functions";

export type Specimen = {
  id: string;
  edition: string;
  product: string;
  sector: string;
  blurb: string;
  sourceUrl?: string;
  campaign: CampaignResult;
};

export const SPECIMENS: Specimen[] = [
  {
    id: "loom-studio",
    edition: "Edition 04",
    product: "Loom Studio",
    sector: "AI Video",
    blurb:
      "From a 14-page product PDF to a launch campaign in 38 seconds. The agent pulled three distinct value pillars and wrote in the founder's actual cadence.",
    campaign: {
      brief: {
        productName: "Loom Studio",
        oneLiner: "Async video that edits itself — frame-perfect handoffs without the meeting.",
        audience: "Product and design leads at Series B–D SaaS teams shipping weekly",
        tone: "Direct, builder-to-builder, slightly irreverent",
        pillars: [
          "Async by default — no calendar Tetris",
          "Frame-perfect AI edits on every take",
          "Built for handoff, not vanity demos",
        ],
        notes: [
          "Lead with the handoff moment, not 'async video' as a category.",
          "Design teams respond to frame-level precision language.",
          "Avoid 'revolutionary' — show the edit diff instead.",
        ],
      },
      instagram: {
        caption:
          "Your Loom shouldn't need a Loom to explain your Loom. Studio cuts the preamble, keeps the frames that matter, and ships a link your PM can act on.",
        hashtags: ["asyncvideo", "productdesign", "loomstudio", "handoff", "saaslife"],
        carousel: [
          { title: "Stop scheduling", body: "Record once. Studio trims dead air and flags the frames your reviewer actually needs." },
          { title: "Edit without opening an editor", body: "AI cuts on sentence boundaries — not random jump cuts." },
          { title: "Handoff-ready links", body: "Timestamped comments land in Linear, Notion, or Slack." },
        ],
      },
      linkedin: {
        hook: "We stopped treating video updates like meetings with a camera on.",
        post: "Most async video tools optimize for recording. Loom Studio optimizes for the person on the other end — the PM who has six minutes between standups.\n\nStudio auto-edits ramble, surfaces the decision frame, and exports a link with context baked in. Design leads at fast-moving SaaS teams use it to replace 30-minute review calls without losing nuance.",
        cta: "If your team ships weekly and reviews async, try Studio on your next handoff →",
      },
      blog: {
        title: "The Handoff Frame",
        subtitle: "Why async video fails at the moment of decision",
        outline: [
          "The three seconds where a reviewer either gets it or schedules a call",
          "Why generic trim tools destroy narrative context",
          "Frame-level AI vs. transcript-level cuts",
          "Building a review ritual that doesn't need a calendar",
        ],
        intro:
          "Every product team has a graveyard of Loom links nobody finished. Not because the idea was bad — because the video optimized for the sender, not the decision.",
      },
      ads: {
        google: [
          { headline: "Async Video That Edits Itself", description: "Loom Studio trims, tags, and ships handoff-ready links. Built for product teams." },
          { headline: "Replace Review Calls", description: "Frame-perfect async video for design and product leads. Try Studio free." },
          { headline: "Video Handoffs for SaaS Teams", description: "AI edits on sentence boundaries. Comments sync to Linear & Notion." },
        ],
        meta: {
          primaryText: "Your next design review doesn't need a calendar hold. Studio edits the ramble, keeps the decision frame, and ships a link your PM can act on.",
          headline: "Handoff-ready async video",
          description: "Built for product & design teams shipping weekly.",
        },
      },
      openOutreach: {
        campaignName: "Loom Studio — Product & Design Leads",
        productDescription:
          "Loom Studio is async video with AI frame-level editing for product and design teams. Auto-trims dead air, surfaces decision frames, syncs comments to Linear/Notion/Slack.",
        campaignObjective:
          "Book demos with Heads of Product and Design at Series B–D SaaS companies (50–500 employees) who run async design reviews and want to cut review-call overhead.",
        idealCustomerProfile:
          "Head of Product, VP Design, or Design Ops lead at B2B SaaS; 50–500 FTE; uses Figma + Linear/Notion; ships weekly; pain = review meetings eating calendar.",
        searchKeywords: [
          "Head of Product SaaS",
          "VP Design B2B software",
          "Design Ops async review",
          "Product lead Series B startup",
        ],
        outreachAngles: [
          "Replace 30-min review calls with 6-min async handoffs",
          "Frame-level edits vs. raw Loom dumps",
          "Linear/Notion comment sync on every link",
        ],
        connectionOpener:
          "Saw you're scaling design reviews at {{company}} — we built Studio so PMs get decision-ready async video without another calendar hold. Worth a look?",
      },
    },
  },
  {
    id: "northwind-pay",
    edition: "Edition 03",
    product: "Northwind Pay",
    sector: "Fintech",
    blurb:
      "A dense compliance whitepaper became a LinkedIn op-ed, a six-slide carousel, and a Google search set tuned to mid-market controllers.",
    campaign: {
      brief: {
        productName: "Northwind Pay",
        oneLiner: "Multi-entity payouts with audit-ready ledgers — ISO 27001 from day one.",
        audience: "Controllers and finance ops at mid-market companies with 3+ entities",
        tone: "Precise, compliance-forward, zero hype",
        pillars: ["Audit-ready ledgers", "Multi-entity payouts", "ISO 27001 certified"],
        notes: [
          "Controllers buy on audit trail clarity, not 'fintech innovation'.",
          "Multi-entity is the wedge — single-entity tools aren't competitors.",
          "Lead with SOC/ISO badges only after stating the workflow pain.",
        ],
      },
      instagram: {
        caption: "Three entities. One reconciliation nightmare. Northwind Pay unifies payouts with ledgers your auditor actually wants to see.",
        hashtags: ["fintech", "controllerlife", "auditready", "multientity", "compliance"],
        carousel: [
          { title: "One ledger, every entity", body: "Consolidated payout history with entity-level drill-down." },
          { title: "Audit trail by default", body: "Every approval, rate, and FX conversion logged immutably." },
          { title: "ISO 27001 certified", body: "Security posture your board deck can cite." },
        ],
      },
      linkedin: {
        hook: "Your auditor doesn't want another export. They want a ledger that already answers the question.",
        post: "Mid-market finance teams running multiple entities know the monthly close drill: three banks, two FX rates, one spreadsheet that only Janet understands.\n\nNorthwind Pay consolidates payouts across entities with immutable audit logs and ISO 27001 certification from day one. Controllers we work with cut reconciliation time by half without adding headcount.",
        cta: "Controllers managing 3+ entities — let's walk through your close process →",
      },
      blog: {
        title: "The Multi-Entity Close",
        subtitle: "Why consolidated payouts still break at audit time",
        outline: [
          "The hidden cost of entity-siloed payout tools",
          "What auditors actually ask for (and when)",
          "Immutable logs vs. export gymnastics",
          "ISO 27001 as operational hygiene, not a slide bullet",
        ],
        intro:
          "Consolidated financials on paper don't mean consolidated payout history in practice. The gap shows up every quarter — in Janet's spreadsheet.",
      },
      ads: {
        google: [
          { headline: "Multi-Entity Payout Platform", description: "Audit-ready ledgers for mid-market finance. ISO 27001 certified." },
          { headline: "Payouts Your Auditor Trusts", description: "Northwind Pay — consolidated payouts across entities." },
          { headline: "Finance Ops for 3+ Entities", description: "Cut reconciliation time. Immutable audit trail included." },
        ],
        meta: {
          primaryText: "Running payouts across multiple entities shouldn't mean three reconciliations and one heroic spreadsheet.",
          headline: "Audit-ready multi-entity payouts",
          description: "ISO 27001 certified. Built for controllers.",
        },
      },
      openOutreach: {
        campaignName: "Northwind Pay — Controllers",
        productDescription:
          "Northwind Pay: multi-entity payout platform with immutable audit logs, consolidated ledgers, ISO 27001. For mid-market finance teams.",
        campaignObjective:
          "Connect with Controllers and VP Finance at companies with 3+ legal entities who struggle with payout reconciliation and audit prep.",
        idealCustomerProfile:
          "Controller or VP Finance; mid-market ($20M–$500M revenue); 3+ entities; pain = monthly close + audit exports.",
        searchKeywords: ["Controller mid market", "VP Finance multi entity", "Finance Operations payout"],
        outreachAngles: ["Cut reconciliation time without headcount", "Immutable audit trail", "ISO 27001 from day one"],
        connectionOpener:
          "Noticed {{company}} runs multiple entities — we help controllers close payout reconciliation without the export circus. Open to a 15-min walkthrough?",
      },
    },
  },
  {
    id: "atrium-health",
    edition: "Edition 02",
    product: "Atrium Health",
    sector: "Healthtech",
    blurb:
      "The agent refused the obvious 'patient-first' line and instead found the clinic-operations angle hidden in the source.",
    campaign: {
      brief: {
        productName: "Atrium Health",
        oneLiner: "Triage in 90 seconds. Charting that listens. HIPAA from day one.",
        audience: "Clinic operations directors at multi-site primary care groups",
        tone: "Clinical credibility, operations-focused",
        pillars: ["Triage in 90s", "Charting that listens", "HIPAA from day one"],
        notes: [
          "Clinic ops buyers, not patients, are the economic buyer.",
          "90-second triage is the measurable hook.",
          "HIPAA is table stakes — lead with workflow time saved.",
        ],
      },
      instagram: {
        caption: "Front desk drowning? Atrium triages intake in 90 seconds and charts while the patient talks.",
        hashtags: ["healthtech", "clinicops", "primarycare", "hipaa", "digitalhealth"],
        carousel: [
          { title: "90-second triage", body: "Structured intake before the patient hits the exam room." },
          { title: "Ambient charting", body: "Notes draft from the conversation — clinician approves." },
          { title: "HIPAA native", body: "BAAs, encryption, audit logs — not bolted on." },
        ],
      },
      linkedin: {
        hook: "Your front desk isn't slow because staff don't care. It's slow because intake wasn't designed for how clinics actually run.",
        post: "Multi-site primary care groups lose hours daily to intake bottlenecks and duplicate charting. Atrium triages patients in 90 seconds and drafts notes ambiently — clinicians approve, not re-type.\n\nHIPAA compliance is architectural, not a checkbox. Ops directors we work with see measurable wait-time reduction within 30 days.",
        cta: "Clinic ops leaders — happy to share our 30-day rollout playbook →",
      },
      blog: {
        title: "The Intake Bottleneck",
        subtitle: "Why patient-first messaging misses the clinic ops buyer",
        outline: [
          "Where wait time actually accumulates",
          "Triage design for multi-site groups",
          "Ambient charting vs. scribe services",
          "HIPAA as architecture, not compliance theater",
        ],
        intro:
          "Patient experience starts in the waiting room. Clinic operations directors know the fix isn't more empathy training — it's intake that doesn't treat every visit like a surprise.",
      },
      ads: {
        google: [
          { headline: "Clinic Intake in 90 Seconds", description: "Atrium Health — triage + ambient charting for primary care groups." },
          { headline: "HIPAA-Native Clinic Software", description: "Reduce wait times. Chart while the patient talks." },
          { headline: "Multi-Site Primary Care Ops", description: "Triage, charting, compliance — one platform." },
        ],
        meta: {
          primaryText: "Multi-site clinics lose hours to intake bottlenecks. Atrium triages in 90s and charts ambiently.",
          headline: "Clinic ops, not checkbox HIPAA",
          description: "Built for primary care groups.",
        },
      },
      openOutreach: {
        campaignName: "Atrium — Clinic Ops Directors",
        productDescription:
          "Atrium Health: 90-second triage, ambient clinical charting, HIPAA-native platform for multi-site primary care.",
        campaignObjective:
          "Reach Clinic Operations Directors and COOs at multi-site primary care groups struggling with intake wait times and charting burden.",
        idealCustomerProfile:
          "Director of Clinic Operations or COO; multi-site primary care; 5–50 locations; pain = wait times + provider charting load.",
        searchKeywords: ["Clinic Operations Director", "Primary care COO", "Medical group operations"],
        outreachAngles: ["90-second triage metric", "Ambient charting reduces after-hours notes", "30-day rollout playbook"],
        connectionOpener:
          "Saw {{company}} runs multiple primary care sites — we cut intake wait with 90s triage + ambient charting. Worth comparing notes?",
      },
    },
  },
  {
    id: "kiln-ceramics",
    edition: "Edition 01",
    product: "Kiln Ceramics",
    sector: "DTC",
    blurb:
      "A founder's URL became an editorial-grade brief — material, kiln temperature, glaze chemistry — all surfaced as honest selling points.",
    campaign: {
      brief: {
        productName: "Kiln Ceramics",
        oneLiner: "Hand-thrown, no molds. Fired at 1280°C. Lifetime re-glaze.",
        audience: "Design-conscious homeowners who buy once and keep forever",
        tone: "Material-honest, craft-forward, quiet luxury",
        pillars: ["Hand-thrown, no molds", "Fired at 1280°C", "Lifetime re-glaze"],
        notes: [
          "Temperature and process detail signal authenticity to this buyer.",
          "Lifetime re-glaze is the retention hook — lead in retention emails.",
          "Avoid mass-market DTC tone; this is atelier, not dropship.",
        ],
      },
      instagram: {
        caption: "Every piece thrown by hand. Fired to 1280°C for vitrification you can feel. Chips? We re-glaze for life.",
        hashtags: ["handmade", "ceramics", "quietluxury", "craft", "tableware"],
        carousel: [
          { title: "No molds", body: "Each piece is thrown on the wheel — slight variation is the point." },
          { title: "1280°C", body: "Stoneware vitrification for daily use, not shelf display." },
          { title: "Lifetime re-glaze", body: "Chips happen. We refinish, not replace." },
        ],
      },
      linkedin: {
        hook: "The difference between ceramics that last and ceramics that chip isn't the price tag. It's the kiln.",
        post: "Kiln Ceramics makes tableware for people who buy once. Hand-thrown — no molds. Fired to 1280°C for proper vitrification. And if life chips the rim, we re-glaze for life.\n\nQuiet luxury isn't a logo. It's knowing the temperature your bowl was fired at.",
        cta: "See the full making process on our site →",
      },
      blog: {
        title: "1280 Degrees",
        subtitle: "What vitrification means for the bowl on your table",
        outline: [
          "Why most 'stoneware' isn't",
          "Hand-thrown variation as feature",
          "The chemistry of glaze fit",
          "Lifetime re-glaze as circular craft",
        ],
        intro:
          "You can feel the difference between a bowl fired to temperature and one that wasn't. Not metaphorically — literally, in the ring when you tap the rim.",
      },
      ads: {
        google: [
          { headline: "Hand-Thrown Stoneware", description: "Kiln Ceramics — no molds, fired at 1280°C, lifetime re-glaze." },
          { headline: "Tableware Built to Last", description: "Craft ceramics for design-conscious homes." },
          { headline: "Lifetime Re-Glaze Guarantee", description: "Hand-thrown stoneware. Chips refinished, not replaced." },
        ],
        meta: {
          primaryText: "Hand-thrown. Fired at 1280°C. Re-glazed for life. Tableware for people who buy once.",
          headline: "Quiet luxury ceramics",
          description: "No molds. Ever.",
        },
      },
      openOutreach: {
        campaignName: "Kiln — Interior Designers & Boutique Retail",
        productDescription:
          "Kiln Ceramics: hand-thrown stoneware, 1280°C firing, lifetime re-glaze. DTC + trade for design-conscious buyers.",
        campaignObjective:
          "Partner with interior designers and boutique kitchen retailers who specify craft tableware for high-end residential projects.",
        idealCustomerProfile:
          "Interior designer or boutique retail buyer; high-end residential; values material honesty and craft process.",
        searchKeywords: ["Interior designer tableware", "Boutique kitchen retail buyer", "Luxury home staging"],
        outreachAngles: ["Trade program with material specs", "Lifetime re-glaze for client retention", "1280°C vitrification story"],
        connectionOpener:
          "Love your residential work — we make hand-thrown stoneware with a lifetime re-glaze program designers use for client gifts. Trade samples?",
      },
    },
  },
];

export function getSpecimen(id: string): Specimen | undefined {
  return SPECIMENS.find((s) => s.id === id);
}
