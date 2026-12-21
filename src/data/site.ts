// Single source of truth for site copy.
// Source: "Prime Axis Solutions — Website Copy Blueprint" (client PDF) + client decisions
// (₹199 introductory webinar, ₹1,000 / 30-minute consultations, prepared email drafts).
// Anything not confirmed by the client is marked PENDING.

const contactEmail = 'Info@primeaxisbiz.com';

export const company = {
  name: 'Prime Axis Solutions',
  brand: 'PRIME AXIS',
  brandSub: 'SOLUTIONS',
  tagline: 'Empowering Efficiency, Driving Innovation.',
  domain: 'primeaxisbiz.com',
  website: 'www.primeaxisbiz.com',
  location: 'Edappally, Kochi, Kerala',
  address: 'Prime Axis Solutions, Edappally, Kochi, Kerala',
  // Approximate locality coordinates for Edappally (decorative label + map). Exact pin PENDING.
  coordinates: { lat: 10.0261, lng: 76.3083, label: '10.0261° N · 76.3083° E' },
  email: { consulting: contactEmail, academy: contactEmail },
  hours: 'Monday – Saturday, 10:00 AM – 7:30 PM',
  hoursShort: 'Mon – Sat · 10:00 AM – 7:30 PM',
  appointmentNote:
    'Office visits are by appointment. Email us for the exact location and directions before you travel.',
  mapQuery: 'Edappally, Kochi, Kerala',
} as const;

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'Consulting', href: '/consulting' },
  { label: 'Webinar', href: '/webinar' },
  { label: 'Business Academy', href: '/academy' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
] as const;

export const headerCta = { label: 'Enquire About Consulting', href: '/consulting#enquiry' } as const;

export const consultingGuides = {
  loans: { href: '/msme-loan-proposals-kerala', label: 'MSME loan proposals in Kerala' },
  dpr: { href: '/dpr-preparation-kochi', label: 'DPR preparation in Kochi' },
} as const;

export const footer = {
  about:
    'Prime Axis Solutions is a business consultancy and entrepreneurship academy based in Edappally, Kochi. We help founders and growing businesses plan project finance, prepare detailed project reports, and build stronger operations.',
  advisory: [
    { label: 'MSME & Agricultural Loan Proposals', href: consultingGuides.loans.href },
    { label: 'Detailed Project Reports (DPR)', href: consultingGuides.dpr.href },
    { label: 'Market & Feasibility Studies', href: '/consulting#dpr' },
    { label: 'Business Setup & Scaling', href: '/consulting#setup' },
    { label: 'Accounting & Compliance', href: '/consulting#accounting' },
  ],
  academy: [
    { label: '30-Session Business Programme', href: '/academy' },
    { label: 'Curriculum Overview', href: '/academy#curriculum' },
    { label: 'Live Introductory Webinars', href: '/webinar' },
    { label: 'Programme Fee & EMI Options', href: '/academy#investment' },
  ],
  copyright: '© 2026 Prime Axis Solutions (primeaxisbiz.com). All Rights Reserved.',
  legal: [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms & Conditions', href: '/terms' },
    { label: 'Refund Policy', href: '/refund' },
  ],
} as const;

/* ------------------------------------------------------------------ HOME */

export const home = {
  seo: {
    title: 'Business Consultants in Kochi, Kerala',
    description:
      'Prime Axis Solutions offers business consulting in Kochi, Kerala for MSME loan proposals, detailed project reports, market studies and business setup.',
  },
  hero: {
    eyebrow: company.name,
    title: 'Business Consultants in Kochi, Kerala',
    lead: 'From our office in Edappally, we help Kerala businesses prepare detailed project reports, plan ₹2 crore+ MSME and agricultural loan proposals, and set up new ventures.',
    primary: { label: 'Explore Consulting Services', href: '/consulting' },
    secondary: { label: 'Explore the Business Academy', href: '/academy' },
  },
  authority: [
    { figure: '₹2 Cr+', title: 'Capital Focus', text: 'Specialised MSME & Agricultural Loan Facilitation' },
    { figure: 'DPR', title: 'Institutional-Grade DPRs', text: 'Bank-Ready Financial Projections & Market Studies' },
    { figure: '30', title: 'Session Curriculum', text: 'Execution-Driven Entrepreneurship Training' },
    { figure: '360°', title: 'Multi-Industry Experience', text: 'Consulting, Manufacturing & Food Ventures' },
  ],
  pillars: {
    title: 'Business consulting and training',
    lead: 'Work with a consultant on a specific project, or join the Business Academy to learn how to plan and run your own company.',
    items: [
      {
        id: 'consulting',
        title: 'Corporate & MSME Consulting',
        text: 'Opening a production unit or expanding an existing one? Our Kochi team can assess the market, prepare financial projections for your project report and help you organise your loan proposal. We also advise on setup, distribution and accounting.',
        cta: { label: 'View Advisory Services', href: '/consulting' },
      },
      {
        id: 'academy',
        title: 'Prime Axis Business Academy',
        text: 'Our 30-session entrepreneurship programme covers business formation, compliance, cost control and team management. Learn how to plan a product launch, approach retailers and prepare to export.',
        cta: { label: 'Explore the 30-Session Programme', href: '/academy' },
      },
    ],
  },
  why: {
    title: 'Why Founders Choose Prime Axis Solutions',
    items: [
      {
        title: 'Built on Real Operations, Not Theory',
        text: 'We do not advise from the sidelines. Our frameworks are forged through hands-on ownership across industrial machinery, food manufacturing, and financial consulting. Every recommendation we make has been tested in the real market.',
      },
      {
        title: 'Precision That Institutions Trust',
        text: 'Banks and financial institutions need clear project information. Our Detailed Project Reports and market feasibility studies bring financial assumptions, market evidence, and project risks together for lender review.',
      },
      {
        title: 'End-to-End Lifecycle Execution',
        text: 'Our partnership does not end once capital is sanctioned. From incubator coordination and factory setup to accounting workflows and retail distribution, we help you execute smoothly from blueprint to revenue.',
      },
      {
        title: 'Structured Discipline',
        text: 'We bring corporate-level systems to growing businesses—helping you eliminate silent financial leaks, manage staff effectively, and build a company that runs on processes rather than daily firefighting.',
      },
    ],
  },
  sectors: {
    title: 'Sectors We Serve',
    items: [
      { title: 'Food Processing & Agro-Based Industries', image: 'sector-food' },
      { title: 'Manufacturing & Industrial Engineering', image: 'sector-manufacturing' },
      { title: 'Commercial MSMEs & Infrastructure', image: 'sector-msme' },
      { title: 'Retail, FMCG & Export Ventures', image: 'sector-retail-export' },
      { title: 'Emerging Startups & High-Growth Enterprises', image: 'sector-startups' },
    ],
  },
  process: {
    title: 'How We Work',
    steps: [
      {
        title: 'Discovery & Assessment',
        text: 'We evaluate your business model, capital requirements, and market viability to establish a clear baseline.',
      },
      {
        title: 'Structuring & Documentation',
        text: 'Our team prepares bank-grade Detailed Project Reports, financial models, and compliance roadmaps.',
      },
      {
        title: 'Capital & Setup Execution',
        text: 'We facilitate institutional loan coordination, subsidy alignment, and operational setup.',
      },
      {
        title: 'Scale & Systematise',
        text: 'We establish accounting controls, distribution networks, and management frameworks for sustained growth.',
      },
    ],
  },
  closing: {
    title: 'Ready to Build With Clarity and Confidence?',
    text: 'Ask our Kochi advisory team about a private consultation or enquire about the next live Business Academy programme.',
    primary: { label: 'Enquire About a Consultation', href: '/consulting#enquiry' },
    secondary: { label: 'Enquire About the Business Academy', href: '/academy?type=programme#register' },
  },
} as const;

/* ------------------------------------------------------- CINEMATIC INTRO */
// Intro narration (written for the site, follows the PDF's "How We Work" stages).
export const intro = {
  chapters: ['Discovery', 'Structure', 'Capital', 'Direction'],
  acts: [
    {
      kicker: 'Discovery',
      title: 'Every enterprise begins as a field of possibilities.',
      text: 'We evaluate your business model, capital requirements, and market viability to establish a clear baseline.',
    },
    {
      kicker: 'Structure',
      title: 'We give it structure institutions can trust.',
      text: 'Bank-grade Detailed Project Reports, financial models, and compliance roadmaps.',
    },
    {
      kicker: 'Capital',
      title: 'Then we unlock the capital to build it.',
      text: 'Specialised MSME and agricultural project financing of ₹2 Crore and above.',
    },
    {
      kicker: 'Direction',
      title: 'And set a true course for growth.',
      text: 'Accounting controls, distribution networks, and management frameworks for sustained growth.',
    },
  ],
} as const;

/* ------------------------------------------------------------- CONSULTING */

export const consulting = {
  seo: {
    title: 'MSME Business Consulting in Kochi',
    description:
      'Work with Prime Axis Solutions in Kochi on MSME project reports, market studies, ₹2 crore+ loan proposals and business setup. A 30-minute consultation costs ₹1,000.',
  },
  session: {
    title: 'Business Consulting',
    price: '₹1,000',
    priceAmount: 1000,
    duration: '30 minutes',
  },
  hero: {
    eyebrow: 'Corporate & MSME Advisory · Edappally, Kochi',
    title: 'MSME Business Consulting in Kochi',
    lead: 'Planning a new production unit or expanding a food business? Our consultants in Kochi help owners across Kerala assess demand, prepare project reports and plan how to finance and run their businesses.',
  },
  services: [
    {
      id: 'loans',
      enquiryLabel: 'MSME / Agri Loan ₹2 Cr+',
      guide: consultingGuides.loans,
      icon: 'building-bank',
      title: 'MSME & Agricultural Loan Facilitation',
      badge: '₹2 Crore & Above',
      text: 'We help Kerala businesses structure MSME and agricultural project loan proposals of ₹2 crore and above, prepare supporting financial information, and coordinate with banks and financial institutions. Each lender decides eligibility, approval, and terms.',
      deliver: [
        'End-to-end loan structuring',
        'Bank and institutional coordination',
        'Capital-mix optimisation',
        'Collateral and credit-profile advisory',
        'Alignment with eligible central and state government subsidy schemes',
      ],
    },
    {
      id: 'dpr',
      enquiryLabel: 'Detailed Project Report & Market Study',
      menuLabel: 'DPR & Market Study',
      guide: consultingGuides.dpr,
      icon: 'report-analytics',
      title: 'Detailed Project Reports (DPR) & Market Studies',
      badge: 'Bank-grade',
      text: 'A Detailed Project Report (DPR) helps lenders assess a proposal and founders evaluate the business case. We prepare project-specific reports and market studies that bring together demand, costs, financial projections, and risks.',
      deliver: [
        'Demand-supply gap analysis',
        'Competitor benchmarking',
        'Machinery and plant capacity evaluation',
        'Multi-year cash flow and profitability projections',
        'Break-even analysis',
        'Risk mitigation frameworks',
      ],
    },
    {
      id: 'subsidies',
      enquiryLabel: 'Government Subsidy Alignment',
      menuLabel: 'Government Subsidies',
      icon: 'rosette-discount-check',
      title: 'Government Subsidy Alignment',
      badge: 'Eligibility review',
      text: 'Government support may affect how a project is financed. We review relevant central and Kerala state incentives, assess eligibility against scheme criteria, and help organise the required documents alongside your project proposal. The administering authority decides eligibility and sanction.',
      deliver: [
        'Central and state scheme eligibility review',
        'Documentation readiness and proposal alignment',
        'Coordination alongside your loan application',
      ],
    },
    {
      id: 'setup',
      enquiryLabel: 'Business Setup & Scaling',
      icon: 'building-factory-2',
      title: 'Turnkey Business Setup & Scaling',
      badge: 'Blueprint to launch',
      text: 'Moving from a financed project to a running commercial unit calls for careful planning. We guide founders through operational milestones, vendor coordination, and cost controls to help reduce avoidable delays and overruns.',
      deliver: [
        'Unit setup roadmaps',
        'Machinery and vendor coordination guidance',
        'Workflow structuring',
        'Cost-control mechanisms',
        'Expansion planning for existing businesses entering new product lines',
      ],
    },
    {
      id: 'distribution',
      enquiryLabel: 'Marketing & Distribution',
      icon: 'truck-delivery',
      title: 'Marketing, Distribution & Incubator Coordination',
      badge: 'Go-to-market',
      text: 'We help you decide which shops, distributors or business buyers to approach, how to position your products and where a business incubator could support your launch.',
      deliver: [
        'Retail and B2B distribution channel structuring',
        'Distributor onboarding frameworks',
        'Brand positioning strategy',
        'Coordination with recognised business incubators for technical and institutional support',
      ],
    },
    {
      id: 'accounting',
      enquiryLabel: 'Accounting & Compliance',
      icon: 'calculator',
      title: 'Accounting & Compliance Systems',
      badge: 'Audit-ready',
      text: 'We help you set up bookkeeping routines, track working capital and organise compliance records so you can review costs, sales and cash flow as the business grows.',
      deliver: [
        'Structured accounting workflows',
        'GST and FSSAI compliance checklists',
        'Working capital monitoring frameworks',
        'Periodic financial review systems',
      ],
    },
  ],
  example: {
    label: 'Planning example',
    sector: 'Food processing',
    question: 'Would it pay to supply shops in another district?',
    text: 'Imagine a snack maker in Kochi considering a distributor in Thrissur. How many packs would shops need to reorder each month? We can compare expected sales with production costs, delivery charges and distributor margins to estimate the break-even volume.',
    experience: 'Our founder operates businesses in food processing machinery and food manufacturing.',
  },
  faq: [
    {
      question: 'What can a business consultant help with before a loan application?',
      answer:
        'We help test project assumptions, prepare a Detailed Project Report and financial projections, and organise the information needed for conversations with lenders. The bank or financial institution makes its own credit decision.',
    },
    {
      question: 'What goes into a Detailed Project Report for an MSME?',
      answer:
        'Depending on the project, a DPR can cover market demand, competitors, machinery or plant capacity, cash-flow projections, break-even analysis, and key risks. We agree the scope after reviewing your project.',
    },
    {
      question: 'Can you help with business setup in Kochi and elsewhere in Kerala?',
      answer:
        'Yes. From Edappally, Kochi, we advise businesses across Kerala on setup plans, vendor coordination, compliance checklists, accounting systems, and distribution strategy.',
    },
    {
      question: 'What can we discuss in 30 minutes?',
      answer:
        'Bring one decision you need to make, such as whether to expand a unit or what to include in a project report. We can review your project stage, identify missing information and discuss the scope of any further work.',
    },
    {
      question: 'How do I start a business consultation?',
      answer:
        'Contact us through the enquiry form, then send the prepared email draft to our team. We review your request before arranging a 30-minute consultation, priced at ₹1,000, and discuss payment with you directly.',
    },
  ],
  enquiry: {
    title: 'Discuss your project',
    text: 'Fill in your details, then review and send the email draft. Our team will discuss scheduling and payment with you during office hours.',
    checklistTitle: 'What to include in your project summary',
    checklist: [
      'What you make or sell and where you plan to operate',
      'Whether you are starting a new venture or expanding an existing one',
      'The decision you want help with and any estimates you already have',
    ],
    outlayOptions: ['₹50 Lakhs – ₹2 Crore', '₹2 Crore – ₹5 Crore', '₹5 Crore – ₹10 Crore', 'Above ₹10 Crore'],
    submit: 'Request Advisory Consultation',
    emailDraft: {
      notice: 'Opens a prepared email draft. Review it and press Send to submit your request.',
      title: 'Your consultation email draft is ready.',
      text: 'Review your details in Gmail or your email app, then press Send to email our team. If the draft did not open, use the link below.',
      gmailAction: 'Open Gmail',
      mailtoAction: 'Use another email app',
    },
  },
} as const;

export type ServiceId = (typeof consulting.services)[number]['id'];

/* --------------------------------------------------------------- ACADEMY */

export const academy = {
  hero: {
    eyebrow: 'Prime Axis Business Academy',
    title: 'A 30-session entrepreneurship programme for business owners',
    lead: 'A structured 30-session executive entrepreneurship programme designed to take you from business formation and legal compliance to loss control, team management, and retail and export scaling.',
    primary: { label: 'Enquire About the Upcoming Batch', href: '/academy?type=programme#register' },
    secondary: { label: 'Explore the ₹199 Introductory Webinar', href: '/academy#webinar' },
  },
  why: {
    title: 'Why This Programme Exists',
    text: 'Most entrepreneurs spend years and lakhs of rupees learning hard lessons through trial and error—choosing the wrong market, mismanaging cash flow, facing compliance delays, or struggling to retain staff. The Prime Axis Business Academy compresses years of multi-industry operational experience into 30 focused, practical sessions. There is no motivational fluff—only structured systems you can implement immediately.',
  },
  audience: {
    title: 'Who Should Attend',
    items: [
      {
        icon: 'rocket',
        title: 'Aspiring Entrepreneurs',
        text: 'Planning to launch a manufacturing, trading, food, or service business with clarity and reduced risk.',
      },
      {
        icon: 'building-store',
        title: 'Small & Medium Business Owners',
        text: 'Looking to stop revenue leaks, systematise staff operations, and prepare for bank funding or expansion.',
      },
      {
        icon: 'users',
        title: 'Next-Generation Family Business Leaders',
        text: 'Seeking modern, disciplined frameworks for scaling into retail and export markets.',
      },
    ],
  },
  curriculum: {
    title: 'The 30-Session Curriculum',
    modules: [
      {
        title: 'Business Formation & Market Selection',
        text: 'Learn how to evaluate high-demand, sustainable business models, validate customer willingness to pay before investing capital, and select the right legal entity structure for your goals.',
      },
      {
        title: 'Compliance, Licensing & Legal Readiness',
        text: 'Navigate statutory requirements with zero confusion. Understand GST, FSSAI, local body approvals, vendor agreements, and essential legal documentation that protect your business from penalties and disputes.',
      },
      {
        title: 'Capital Planning, Banking & Subsidies',
        text: 'Master how banks evaluate businesses. Learn how to structure bankable projects, understand Detailed Project Reports, manage working capital cycles, and identify relevant MSME and agricultural subsidies.',
      },
      {
        title: 'Loss Reduction & Financial Discipline',
        text: 'Profitability is often won by plugging silent leaks. Learn practical costing methods, margin protection, inventory control, wastage reduction, and daily financial tracking systems.',
      },
      {
        title: 'Staff Management & Operational Systems',
        text: 'Move from being a stressed self-employed operator to a structured business leader. Cover structured hiring, employee onboarding, clear role definition, KPIs, and professional operational boundaries.',
      },
      {
        title: 'Sales, Retail & Export Operations',
        text: 'Build predictable revenue engines. Understand distributor and retail shelf placement, pricing tiers, modern e-commerce positioning, and the foundational compliance and logistics required to enter export markets.',
      },
    ],
  },
  webinar: {
    // Client-confirmed fee. Date PENDING.
    title: 'Introductory Business Webinar',
    text: 'A live introductory session on the programme: how the 30 sessions are structured, who it is for, and how to apply the frameworks to your own venture. Open to aspiring founders and existing business owners.',
    price: '₹199',
    priceAmount: 199,
    priceNote: 'per participant',
    date: 'Next session date to be announced',
    format: 'Live online · Q&A included',
    cta: { label: 'Enquire About the Webinar', href: '/webinar#register' },
    registrationOption: 'Enquire About the Introductory Webinar · ₹199',
  },
  investment: {
    title: 'Programme Fee & Financing Options',
    format: '30 Structured Live Interactive Sessions + Q&A + Actionable Business Templates',
    fee: '₹25,000',
    emi: 'Bajaj Finserv EMI may be available to eligible applicants. Contact us first; our team can explain this option after your enquiry.',
    referral:
      'Enrolled participants and alumni can unlock special referral incentives when recommending fellow entrepreneurs to future batches.',
    cta: { label: 'Enquire About the Programme', href: '/academy?type=programme#register' },
  },
  emailDraft: {
    notice: 'Opens a prepared email draft. Press Send in your email app to submit your inquiry.',
    title: 'Your enquiry email draft is ready.',
    text: 'Review your details in Gmail or your email app and press Send. Our team will discuss registration and payment after receiving your enquiry; nothing has been sent yet.',
    gmailAction: 'Open Gmail',
    mailtoAction: 'Use another email app',
  },
  faq: [
    {
      q: 'Are the classes live or pre-recorded?',
      a: 'All 30 sessions are conducted live with dedicated Q&A, allowing you to apply the concepts directly to your specific business idea or existing venture.',
    },
    {
      q: 'Do I need an existing business to join?',
      a: 'No. The curriculum is designed to guide both aspiring founders starting from scratch and existing business owners looking to restructure and scale.',
    },
    {
      q: 'How can I avail the EMI option?',
      a: 'Select the EMI assistance option in your programme enquiry and send the prepared email. Our team can then discuss eligibility and any Bajaj Finserv EMI steps with you directly.',
    },
    {
      q: 'Will I receive practical formats and checklists?',
      a: 'Yes. Participants receive structured compliance checklists, operational templates, and financial planning frameworks used in real businesses.',
    },
    {
      q: 'When will the team contact me after I send my inquiry?',
      a: 'After you send the prepared email, our team can respond during business hours (10:00 AM – 7:30 PM) with dates and next steps. Registration and payment are arranged directly with the team after your enquiry.',
    },
  ],
  closing: {
    title: 'Stop Guessing. Start Building With a Proven System.',
    text: 'Seats per batch are limited to maintain interactive quality. Contact our team first to ask about the next cohort; we will explain registration and payment after your enquiry.',
    cta: { label: 'Enquire About the Next Batch', href: '/academy?type=programme#register' },
  },
} as const;

/* --------------------------------------------------------------- WEBINAR */

export const webinarPage = {
  metaDescription:
    'Enquire about the ₹199 Prime Axis introductory business webinar. Contact our team to discuss upcoming dates, registration and payment.',
  hero: {
    eyebrow: 'Prime Axis Webinars',
    title: 'Live introductory business webinar',
    lead: 'Explore practical entrepreneurship learning in a live introductory webinar with Prime Axis Business Academy.',
    cta: { label: 'View the Upcoming Webinar', href: '#webinar' },
  },
  overview: {
    title: 'A closer look at the Business Academy',
    items: [
      { icon: 'presentation', title: 'Explore the programme', text: 'See how the 30-session Business Academy is structured and what the curriculum covers.' },
      { icon: 'users', title: 'Find your fit', text: 'Understand who the programme is for and how its frameworks relate to your business idea or existing venture.' },
      { icon: 'messages', title: 'Ask questions live', text: 'Use the live Q&A to ask about the programme and how to take the next step.' },
    ],
  },
  registration: {
    title: 'Enquire about the next webinar',
    text: 'To attend the next introductory webinar, contact us first. Fill in your details and send the prepared email draft from your email app. Our team will discuss the date, registration and payment with you afterward.',
    feeLabel: 'Webinar fee',
    contactLabel: 'Webinar enquiries',
  },
} as const;

/* ----------------------------------------------------------------- ABOUT */

export const about = {
  hero: {
    eyebrow: 'About Prime Axis Solutions',
    title: 'A Kochi consultancy built on manufacturing experience',
    lead: 'Founder Eldhose George brings experience in food processing machinery and food manufacturing to Prime Axis Solutions, a business consultancy in Edappally, Kochi.',
  },
  story: {
    title: 'Our Story',
    paragraphs: [
      'Across Kerala and India, countless promising businesses stall—not because founders lack dedication, but because they lack structured capital access, reliable market data, and repeatable operational systems. Prime Axis Solutions was created to solve this exact gap.',
      'Operating at the intersection of corporate financial advisory and executive business education, we help established founders secure ₹2 Crore+ project funding and scale smoothly, while equipping the next wave of entrepreneurs with the practical playbook required to build profitable, compliant companies.',
    ],
  },
  vision:
    'To be the most trusted strategic partner for high-growth MSMEs, industrialists, and emerging entrepreneurs seeking sustainable, structured scale.',
  mission:
    'To empower efficiency and drive innovation by delivering institutional-grade financial advisory, end-to-end setup execution, and real-world entrepreneurship training.',
  founder: {
    name: 'Eldhose George',
    role: 'Founder & Principal Consultant',
    paragraphs: [
      'Eldhose George is a multi-venture entrepreneur and business strategist whose advisory work is grounded in active, hands-on industry ownership. Alongside leading Prime Axis Solutions, he owns and operates OleoMec Engineering, a food processing machinery enterprise, and Molel Food Products, a commercial food manufacturing venture.',
      'Managing operations across financial consulting, industrial engineering, and consumer food production gives him a rare 360-degree perspective—understanding both the boardroom expectations of lending institutions and the ground realities of factory setup, compliance, staffing, and retail distribution. Through Prime Axis Solutions and its Business Academy, he channels this direct operational experience into helping founders avoid costly pitfalls and build resilient enterprises.',
    ],
    ventures: [
      { name: 'OleoMec Engineering', text: 'Food processing machinery enterprise' },
      { name: 'Molel Food Products', text: 'Commercial food manufacturing venture' },
    ],
    // PENDING: founder portrait.
  },
  values: [
    { title: 'Integrity in Every Number', text: 'Realistic projections and transparent advice, always.' },
    { title: 'Execution Over Theory', text: 'Practical roadmaps designed for real market conditions.' },
    { title: 'Structured Growth', text: 'Building businesses that are compliant, bankable, and scalable.' },
  ],
} as const;

/* --------------------------------------------------------------- CONTACT */

export const contact = {
  hero: {
    eyebrow: 'Get in Touch',
    title: 'Contact our team in Edappally, Kochi',
    lead: 'To request consulting, a webinar or Business Academy place, contact our team in Edappally, Kochi first. We will discuss the next steps and any payment arrangements after your enquiry.',
  },
  form: {
    title: 'Send Us a Message',
    types: [
      { value: 'consulting', label: 'Business Consulting & Loan Facilitation' },
      { value: 'academy', label: '30-Session Business Academy & Webinars' },
    ],
    submit: 'Open Email Draft',
    emailDraft: {
      notice: 'Opens a prepared email draft. Press Send in your email app to deliver your inquiry.',
      title: 'Your email draft is ready.',
      text: 'Your details are filled in. Review the draft in Gmail or your email app and press Send. Your inquiry has not been sent yet.',
      gmailAction: 'Open Gmail',
      mailtoAction: 'Use another email app',
    },
  },
} as const;

/* --------------------------------------------------------------- CLIENTS */
// Client logos supplied by Prime Axis (src/assets/clients/<logo>.jpg).
// DRAFT: the owner requested that the existing review copy be shown while clients provide their exact wording.
// Replace each quote with the client's final words when received, then set `draft: false`.
export interface ClientStory {
  id: string;
  /** Brand name as shown on the logo. null = name not yet confirmed by Prime Axis. */
  name: string | null;
  category: string;
  logo: string;
  /** Logo background, used for the coin rim / glow. */
  tone: string;
  service: string;
  quote: string;
}

export const clients = {
  draft: true,
  eyebrow: 'Client Stories',
  title: 'Brands that found their direction with us.',
  lead: 'Food and beverage businesses we have helped plan, fund, set up and scale.',
  marqueeLabel: 'Brands we have worked with',
  stories: [
    {
      id: 'bylas',
      name: 'Bylas Food Products',
      category: 'Food Products',
      logo: 'bylas',
      tone: '#fcf9f2',
      service: 'DPR & Loan Facilitation',
      quote:
        'Our project report answered the bank’s questions before they were asked. The loan file went in complete, and we knew exactly what every number stood for.',
    },
    {
      id: 'kathir',
      name: 'Kathir Puttu Podi',
      category: 'Puttu Podi',
      logo: 'kathir',
      tone: '#f9f5e9',
      service: 'Compliance & Licensing',
      quote:
        'FSSAI, GST and local approvals stopped being a maze. We had a checklist, a sequence and someone to call, so our launch ran on schedule.',
    },
    {
      id: 'fizora',
      name: 'Fizora Cold Beverages',
      category: 'Cold Beverages',
      logo: 'fizora',
      tone: '#0c2543',
      service: 'Capital & Subsidy Alignment',
      quote:
        'They built the subsidy into the plan from day one instead of chasing it later. The capital mix finally made our expansion bankable.',
    },
    {
      id: 'ruchiya',
      name: 'Ruchiya Spices',
      category: 'Spices',
      logo: 'ruchiya',
      tone: '#faf6eb',
      service: 'Market Study',
      quote:
        'The market study changed which blends we launched first. Ground-level data, not templates, and a retail plan that matched it.',
    },
    {
      id: 'tokco',
      name: 'Tokco',
      category: 'Snacks & Bakery',
      logo: 'tokco',
      tone: '#f6de4a',
      service: 'Business Academy',
      quote:
        'The Academy sessions gave us a costing system and daily tracking we still use. We stopped losing margin in places we never used to look.',
    },
    {
      id: 'shake-up',
      name: 'Shake Up Drinks',
      category: 'Drinks',
      logo: 'shake-up',
      tone: '#0a2037',
      service: 'Distribution & Go-to-Market',
      quote:
        'Distributor onboarding used to be guesswork. Now we have a framework, clear pricing tiers and a channel plan our team can actually run.',
    },
    {
      id: 'tropical-india',
      name: 'Tropical India Food Products',
      category: 'Flavoured Banana Chips',
      logo: 'tropical-india',
      tone: '#fbf7ec',
      service: 'Unit Setup & Scaling',
      quote:
        'From machinery choices to workflow layout, our production unit came together within budget, and the roadmap covered what came next.',
    },
    {
      id: 'frost-shield',
      name: null,
      category: 'Frozen Foods',
      logo: 'frost-shield',
      tone: '#0d1f35',
      service: 'Accounting & Compliance',
      quote:
        'Clean books, working-capital tracking and periodic reviews keep our cold-chain business audit-ready and ready for the next round of funding.',
    },
  ] satisfies ClientStory[],
} as const;
