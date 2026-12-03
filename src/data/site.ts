export const contact = {
  email: 'jake@jakefieldhouse.co.uk',
  phoneDisplay: '07404 090 458',
  phoneHref: 'tel:+447404090458',
  whatsapp: 'https://wa.me/447404090458',
  signal: 'https://signal.me/#p/+447404090458',
  telegram: 'https://t.me/jakefieldhouse',
  linkedin: 'https://uk.linkedin.com/in/jake-fieldhouse',
  github: 'https://github.com/Jake-Fieldhouse'
};

export const company = {
  name: 'Jake Fieldhouse Consulting Ltd',
  number: '16536646',
  registration: 'England and Wales',
  registeredOffice: '9 Kimmeridge Close, Dorchester Road, Hull, HU7 6AN',
  companiesHouse: 'https://find-and-update.company-information.service.gov.uk/company/16536646',
  icoNumber: 'ZC002956',
  icoValidUntil: '29 September 2026',
  insuranceValidUntil: '29 January 2027'
};

export type VerificationRecord = {
  title: string;
  reference: string;
  status: string;
  copy: string;
  links: Array<{ label: string; href: string }>;
};

export const verificationRecords: VerificationRecord[] = [
  {
    title: 'Limited company',
    reference: company.number,
    status: 'Public company record',
    copy: `${company.name}. The public company record includes status, incorporation date and registered activity.`,
    links: [{ label: 'Companies House', href: company.companiesHouse }]
  },
  {
    title: 'Data protection',
    reference: company.icoNumber,
    status: `Certificate period ended ${company.icoValidUntil}`,
    copy: 'Refer to the public ICO register for the current status.',
    links: [{ label: 'ICO register', href: 'https://ico.org.uk/ESDWebPages/Entry/ZC002956' }]
  },
  {
    title: 'Insurance',
    reference: 'Hiscox',
    status: 'Evidence on request',
    copy: 'Ask for insurance documents if you need them for a specific job.' ,
    links: [{ label: 'Ask about insurance', href: 'mailto:' + contact.email }]
  },
  {
    title: 'Background checks',
    reference: 'Consent-based',
    status: 'By arrangement',
    copy: 'Background-check requirements can be discussed for eligible work or roles. Any check depends on the requesting organisation’s eligibility and my consent.',
    links: [{
      label: 'Employer guidance',
      href: 'https://www.gov.uk/government/publications/dbs-update-service-employer-guide/dbs-update-service-employer-guide'
    }]
  }
];
