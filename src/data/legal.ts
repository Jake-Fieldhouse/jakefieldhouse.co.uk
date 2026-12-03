import { company, contact } from './site';

export const privacySections = [
  {
    title: 'Who controls the data',
    copy: `${company.name}, registered office ${company.registeredOffice}, is the controller for enquiries, client records and service-related information. Contact ${contact.email}. ICO reference ${company.icoNumber}; current status can be checked using the register link in the verification section.`
  },
  {
    title: 'What I may collect',
    copy: 'Your name, contact details, location area, enquiry information, service history, documents, photos, device details and any information you choose to send so I can understand the work.'
  },
  {
    title: 'Why it is used',
    copy: 'To reply to enquiries, scope work, provide services, keep records, meet legal or tax obligations, handle insurance/compliance matters and protect legitimate business interests.'
  },
  {
    title: 'Lawful basis',
    copy: 'Depending on the context, information is used to take steps before or perform a contract, meet a legal obligation, pursue proportionate legitimate business interests, or act on consent where consent is the appropriate basis.'
  },
  {
    title: 'Who it may be shared with',
    copy: 'Only where needed: contact or messaging providers, hosting or security providers, accountants, insurers, legal/compliance advisers, logistics providers, or another specialist agreed as part of the work.'
  },
  {
    title: 'How long it is kept',
    copy: 'Inactive enquiries are reviewed and removed when no longer useful. Client, tax, compliance and service records are kept for the periods required by law, contract, warranty, insurers or limitation rules, then deleted or anonymised when they are no longer needed.'
  },
  {
    title: 'Cookies and tracking',
    copy: 'This site is built without intrusive client-side tracking by default. Hosting, security, messaging or external platforms may keep their own technical logs when you use them.'
  },
  {
    title: 'International services',
    copy: 'Some messaging, hosting or technology providers may process information outside the UK. Where that applies, their published transfer safeguards and contractual protections govern that processing.'
  }
];

export const termsSections = [
  {
    title: 'Before work starts',
    copy: 'We agree what I will do, what is included and the price or how it will be calculated. Your quote or written agreement records the details for your job.'
  },
  {
    title: 'Estimates and decisions',
    copy: 'Prices, availability and timescales depend on the work, access, parts, urgency, travel and third-party services. I will flag when a cheaper or simpler route is likely to be better.'
  },
  {
    title: 'Repair and diagnostics',
    copy: 'Diagnostics can reveal that repair is uneconomic, risky or impossible. Data-bearing devices should be backed up where possible before work starts.'
  },
  {
    title: 'IT, smart home and automation',
    copy: 'Some work depends on third-party accounts, platforms, internet service, device firmware, vendor behaviour and access permissions that may change outside my control.'
  },
  {
    title: 'AI work',
    copy: 'AI and automation outputs need suitable human review. No AI workflow should be treated as a substitute for professional legal, medical, financial or regulated advice.'
  },
  {
    title: 'Equipment and data handling',
    copy: 'You must own the equipment or be authorised to arrange the work. Agree any instructions for data and backups before work starts. Any transfer of working equipment for direct reuse or charge is agreed separately. Waste collection, disposal and data destruction are not offered.'
  }
];
