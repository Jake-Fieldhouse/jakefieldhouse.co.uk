export type CareerChapter = {
  period: string;
  context: string;
  title: string;
  description: string;
  scope: string;
};

export const careerChapters: CareerChapter[] = [
  {
    period: 'June 2025 — present',
    context: 'Jake Fieldhouse Consulting Ltd',
    title: 'Director & independent IT consultant',
    description:
      'Independent IT support, electronics repair and home integration for people and small businesses.',
    scope: 'Client discovery, network mapping, Windows and Microsoft 365, access control, remote and on-site support, smart-home integration and electronics repair.'
  },
  {
    period: 'October 2019 — present',
    context: 'KCOM',
    title: 'Service desk to senior IT engineer',
    description:
      'Progressed from service desk to senior engineering, improving endpoint operations and delivering infrastructure across UK sites.',
    scope: 'SCCM/PXE provisioning, Windows, Microsoft 365, Active Directory and hybrid identity, mobile MDM, comms rooms, cabling, service documentation and 1st–3rd line support. Site delivery across Hull, Wakefield, Hemel Hempstead, Exeter and London.'
  },
  {
    period: 'Before KCOM',
    context: 'Independent IT & Repair Ninja',
    title: 'IT support & electronics repair',
    description:
      'Around a decade of independent IT and electronics before KCOM, including hundreds of device repairs through Repair Ninja.',
    scope: 'Diagnosis, microsoldering, customer communication, pricing and repair-or-replace judgement.'
  }
];
