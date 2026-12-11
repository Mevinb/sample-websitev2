// Adapted from the client-supplied "Prime Axis Solutions - Website Legal Policies" PDF.
// Payment wording reflects the owner's enquiry-first process; the website has no checkout or payment gateway.
// The source PDF is private and must not be committed to the public repository.

export interface LegalDetail {
  label: string;
  value: string;
}

export interface LegalBullet {
  label?: string;
  text: string;
}

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  bullets?: LegalBullet[];
  /** Text following the bullet list, used by Refund Policy section 2.4. */
  closing?: string[];
  detailsHeadings?: [string, string];
  details?: LegalDetail[];
}

export interface LegalPolicy {
  effectiveDate: string;
  intro: string[];
  detailsHeadings?: [string, string];
  details?: LegalDetail[];
  sections: LegalSection[];
}

export const legalPolicies: Record<'terms' | 'refund' | 'privacy', LegalPolicy> = {
  terms: {
    effectiveDate: 'December 11, 2026',
    detailsHeadings: ['Policy Detail', 'Information'],
    details: [
      { label: 'Effective Date', value: 'December 11, 2026' },
      { label: 'Website', value: 'https://primeaxisbiz.com' },
      { label: 'Entity Name', value: 'Prime Axis Solutions (also operating as Prime Axis Consulting)' },
      { label: 'Registered Office', value: 'Prime Axis Solutions, Edappally' },
    ],
    intro: [
      'By accessing this website, booking a consultation, enrolling in any webinar or training programme, or engaging our consultancy services, you ("Client", "User", or "You") agree to be legally bound by these Terms & Conditions. If you do not agree, do not use this website or our services.',
    ],
    sections: [
      {
        heading: '1.1 Scope of Services',
        paragraphs: [
          'Prime Axis Solutions provides business management consultancy (including MSME and agricultural loan facilitation, Detailed Project Reports [DPRs], market studies, business setup, compliance assistance, and startup structuring) as well as educational programmes, live workshops, and structured entrepreneurship courses. Specific deliverables for consulting engagements are governed by the signed Service Agreement or Invoice issued to the Client.',
        ],
      },
      {
        heading: '1.2 Strictly Advisory & Educational Role (No Guarantee of Outcomes)',
        bullets: [
          {
            label: 'Not a Bank or Government Authority',
            text: 'Prime Axis Solutions acts solely as an independent consultant and facilitator. We are not a bank, Non-Banking Financial Company (NBFC), statutory body, or government agency.',
          },
          {
            label: 'No Guarantee of Approvals',
            text: 'Final decisions on loan sanctions, interest rates, collateral requirements, government subsidies, and statutory licences rest exclusively with the respective banks, financial institutions, or government authorities. Prime Axis Solutions does not guarantee loan approval, subsidy disbursement, or licence issuance.',
          },
          {
            label: 'No Earnings or Business Guarantee',
            text: "All entrepreneurship courses, webinars, and consulting strategies are for educational and advisory purposes. Business success depends entirely on market conditions and the Client's own execution. Prime Axis Solutions shall not be held liable for any business loss, drop in revenue, or operational failure.",
          },
        ],
      },
      {
        heading: '1.3 Client Responsibilities & Authenticity of Documents',
        paragraphs: [
          'You warrant that all personal, business, KYC, tax, and financial documents provided to us are genuine, accurate, and complete. Prime Axis Solutions is not responsible for verifying the legal authenticity of Client-supplied documents. If a loan application, DPR, or registration is rejected, delayed, or penalised due to inaccurate, incomplete, or forged information provided by you, Prime Axis Solutions bears zero liability and retains all fees paid.',
        ],
      },
      {
        heading: '1.4 Payments, Taxes & Third-Party EMI Financing',
        bullets: [
          {
            text: 'All fees are payable in Indian Rupees (INR) and are exclusive of applicable GST unless explicitly stated otherwise.',
          },
          {
            text: 'Where third-party financing or No-Cost EMI options are availed for courses or services, the financing arrangement is a direct contract between you and the lending partner. Prime Axis Solutions is not liable for loan rejection, interest charges, late payment penalties, CIBIL score impact, or disputes between you and the financing provider.',
          },
        ],
      },
      {
        heading: '1.5 Intellectual Property Protection',
        paragraphs: [
          'All website content, course videos, live session recordings, 30-session curriculum materials, templates, and DPR frameworks are the exclusive intellectual property of Prime Axis Solutions. You are granted a limited, non-transferable, single-user licence for personal or internal business use only. Recording, copying, reselling, distributing, or sharing login credentials or course content without written permission is strictly prohibited and will result in immediate termination of access without refund, alongside civil and criminal legal action.',
        ],
      },
      {
        heading: '1.6 Limitation of Liability',
        paragraphs: [
          'To the maximum extent permitted under Indian law, Prime Axis Solutions, its proprietor/directors, employees, and associates shall not be liable for any indirect, incidental, special, punitive, or consequential damages (including loss of profit, loss of business opportunity, or reputational damage). In any event, our total aggregate liability for any claim arising out of our services shall be strictly capped at the actual professional fee paid by you to Prime Axis Solutions for that specific service in the preceding three (3) months.',
        ],
      },
      {
        heading: '1.7 Indemnification',
        paragraphs: [
          'You agree to indemnify, defend, and hold harmless Prime Axis Solutions and its team from any claims, legal notices, penalties, damages, or legal costs arising from your breach of these Terms, your submission of false documents, your misuse of our advice, or your violation of any applicable law or third-party rights.',
        ],
      },
      {
        heading: '1.8 Right to Refuse Service & Force Majeure',
        paragraphs: [
          'We reserve the right to refuse service or terminate access to any user engaging in abusive behaviour, non-payment, or intellectual property infringement. We shall not be liable for delays or failures caused by events beyond our reasonable control, including government portal downtime, bank delays, natural disasters, or internet outages.',
        ],
      },
      {
        heading: '1.9 Governing Law & Exclusive Jurisdiction',
        paragraphs: [
          'These Terms shall be governed by and construed in accordance with the laws of India. Any dispute arising out of or relating to this website or our services shall first be attempted to be resolved amicably within 30 days, failing which it shall be subject to the exclusive jurisdiction of the competent courts in Thrissur / Ernakulam, Kerala.',
        ],
      },
    ],
  },
  refund: {
    effectiveDate: 'December 11, 2026',
    intro: [
      'Prime Axis Solutions maintains a strict, transparent refund policy to protect the time, intellectual property, and consulting resources committed upon your enrolment or engagement. Registration and payment are arranged directly with our team after an enquiry. Once you pay for a service or programme, you acknowledge and agree to the following terms:',
    ],
    sections: [
      {
        heading: '2.1 Introductory Webinars & Live Workshops',
        paragraphs: [
          'All fees paid for introductory webinars, masterclasses, and live workshops are 100% non-refundable and non-transferable. Seats and digital access links are allocated immediately upon payment. If you fail to attend a scheduled live session, no refund will be issued.',
        ],
      },
      {
        heading: '2.2 Entrepreneurship Academy & Training Courses',
        paragraphs: [
          'All fees paid for our structured business courses, mentorship cohorts, or recorded programmes are strictly non-refundable once access to the learning portal, live sessions, community groups, or digital resources has been granted.',
        ],
        bullets: [
          {
            label: 'EMI Enrollments',
            text: 'If you enrolled via a third-party EMI partner, you cannot cancel the course to stop EMI payments; you remain legally obligated to complete your instalments with the financing provider.',
          },
        ],
      },
      {
        heading: '2.3 Consulting, DPR, Loan Facilitation & Compliance Services',
        bullets: [
          {
            label: 'Initiated Work',
            text: 'Retainer fees, advance payments, and charges for business consultations, market studies, DPR preparation, or loan syndication are strictly non-refundable once the initial consultation is conducted or document drafting/evaluation has commenced.',
          },
          {
            label: 'Third-Party Rejections',
            text: 'No refund shall be granted if a bank, NBFC, or government authority rejects, delays, or modifies your loan, subsidy, or licence application.',
          },
          {
            label: 'Statutory Fees',
            text: 'Any government fees, stamp duty, portal charges, or third-party expenses paid on your behalf are strictly non-refundable under all circumstances.',
          },
        ],
      },
      {
        heading: '2.4 Limited Exceptions (At Sole Discretion)',
        paragraphs: ['A refund will only be considered in the following verified scenarios:'],
        bullets: [
          {
            label: 'Duplicate Payment',
            text: 'If you were accidentally charged twice for the same service or programme.',
          },
          {
            label: 'Cancellation by Prime Axis Solutions',
            text: 'If we permanently cancel a paid workshop or service without offering a rescheduled date or equivalent alternative.',
          },
        ],
        closing: [
          'Approved refunds (if any) will be processed back to the original payment method within 7 to 14 business days, after deducting applicable taxes.',
        ],
      },
      {
        heading: '2.5 Chargeback & Payment Dispute Policy',
        paragraphs: [
          'Filing an unjustified payment dispute or chargeback with your bank or card issuer after receiving digital course access, attending a session, or receiving consulting deliverables constitutes a breach of contract. Prime Axis Solutions reserves the right to contest such chargebacks using delivery logs, IP records, and attendance data, and to recover legal and administrative costs from the Client.',
        ],
      },
    ],
  },
  privacy: {
    effectiveDate: 'December 11, 2026',
    intro: [
      'Prime Axis Solutions respects your privacy and is committed to protecting your personal and business data in accordance with the Information Technology Act, 2000 (and its Rules) and the Digital Personal Data Protection (DPDP) Act, 2023.',
    ],
    sections: [
      {
        heading: '3.1 Information We Collect',
        paragraphs: ['We collect only the information necessary to deliver our consulting and educational services:'],
        bullets: [
          {
            label: 'Identity & Contact Data',
            text: 'Full name, phone number, email address, and residential/business address.',
          },
          {
            label: 'Business & Financial Data (For Consulting Clients)',
            text: 'PAN, Aadhaar, GST details, bank statements, ITRs, project financials, and property/rent agreements voluntarily submitted for DPR preparation, compliance, or loan facilitation.',
          },
          {
            label: 'Technical & Payment Data',
            text: 'Technical data such as IP address, browser type, and cookies. Transaction reference IDs may be provided when payment is arranged directly with our team. This website does not collect credit/debit card numbers, CVV, or UPI PINs.',
          },
        ],
      },
      {
        heading: '3.2 How We Use Your Data',
        paragraphs: ['By submitting your details on our website or forms, you consent to us using your data to:'],
        bullets: [
          { text: 'Deliver consulting services, prepare DPRs, and process licence or loan applications.' },
          { text: 'Provide login access, class links, and updates for enrolled courses and webinars.' },
          {
            text: 'Communicate with you via WhatsApp, SMS, email, or phone calls regarding your enquiries, invoices, or service updates (even if your number is registered on DND, as transactional/enquired communication).',
          },
          { text: 'Comply with statutory, tax, and legal obligations in India.' },
        ],
      },
      {
        heading: '3.3 Sharing & Disclosure of Information',
        paragraphs: [
          'We do not sell your personal data. However, to fulfil your requested services, you explicitly authorise us to share relevant data with:',
        ],
        bullets: [
          {
            text: 'Banks, NBFCs, government portals, and chartered accountants/legal associates involved in your loan or compliance filing.',
          },
          {
            text: 'Authorised third-party technology providers (EMI partners, CRM tools, and video conferencing platforms).',
          },
          { text: 'Law enforcement or regulatory authorities if mandated by Indian law or court order.' },
        ],
      },
      {
        heading: '3.4 Data Security & Disclaimer',
        paragraphs: [
          'We implement reasonable administrative and technical safeguards to protect your data. However, no electronic transmission over the internet or third-party bank/government portal is 100% secure. Prime Axis Solutions shall not be held liable for any data breach occurring on third-party platforms or external networks outside our direct control.',
        ],
      },
      {
        heading: '3.5 Data Retention & Your Rights',
        paragraphs: [
          'We retain your data only as long as necessary to fulfil our services and comply with Indian tax, accounting, and legal record-keeping mandates. Under the DPDP Act, 2023, you may request access to, correction of, or erasure of your personal data (subject to statutory retention requirements) by writing to our Grievance Officer.',
        ],
      },
      {
        heading: '3.6 Grievance Officer (Mandatory under Indian Law)',
        paragraphs: [
          'In accordance with the Information Technology Act, 2000 and DPDP Act, 2023, any privacy concerns or data requests may be directed to:',
        ],
        detailsHeadings: ['Field', 'Contact Details'],
        details: [
          { label: 'Name', value: 'Eldhose George' },
          { label: 'Designation', value: 'Grievance Officer, Prime Axis Solutions' },
          { label: 'Address', value: 'Prime Axis Solutions, Edappally' },
          { label: 'Email', value: 'Info@primeaxisbiz.com' },
          { label: 'Working Hours', value: 'Monday to Saturday, 10:00 AM to 7:00 PM IST' },
        ],
      },
    ],
  },
};
