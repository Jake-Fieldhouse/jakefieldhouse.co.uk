export type CaseStudy = {
  slug: string;
  status: 'published' | 'draft';
  order: number;
  domain: string;
  title: string;
  statement: string;
  situation: string;
  task: string;
  action: string;
  outcome: string;
  signals: Array<{ value: string; label: string }>;
  tags: string[];
  visual: 'home' | 'enterprise' | 'repair' | 'generic';
  media?: {
    kind: 'image' | 'video'; src: string; alt: string; caption?: string; poster?: string;
  };
  homepage: {
    featured: boolean;
    indexLabel: string;
    title: string;
    summary: string;
    note?: string;
    result: string;
    contribution?: string;
    context: string;
    layout: 'feature' | 'compact' | 'summary';
    order: number;
  };
};

export const caseStudies: CaseStudy[] = [
  {
    slug: 'endpoint-transformation', status: 'published', order: 10,
    domain: 'Endpoint operations',
    title: 'Making same-day replacement routine.',
    statement: 'Rebuilt the preparation and handover of replacement computers across a multi-thousand-device telecoms environment.',
    situation: 'Replacement computers commonly took around 10–12 days. The build area was separate from support and poorly suited to preparing and testing equipment quickly.',
    task: 'Make rapid replacement a repeatable part of the support operation as the team became smaller.',
    action: 'Moved the SCCM/PXE build network into the support office using repurposed managed switches. Set up three parallel build and test stations and prepared replacement equipment in advance, ready for handover.',
    outcome: 'Same-day replacement became normal. Where circumstances allowed, people were working again within the hour.',
    signals: [{ value: '10–12 days', label: 'typical previous wait' }, { value: 'Same day', label: 'became the normal response' }],
    tags: ['SCCM / PXE', 'Endpoint lifecycle', 'Build and test', 'Service improvement'],
    visual: 'enterprise',
    homepage: {
      featured: true, indexLabel: 'Enterprise IT', layout: 'compact', order: 10, context: 'KCOM · Enterprise IT',
      title: 'Making same-day replacement routine.',
      contribution: 'I moved SCCM/PXE provisioning beside the support team, with three parallel build and test stations and replacement computers prepared in advance.',
      summary: 'A replacement computer used to take around 10–12 days. I rebuilt the preparation and handover process so same-day replacement became normal.',
      result: 'Replacement computers were prepared and tested in advance, bringing the usual wait down from around 10–12 days.'
    }
  },
  {
    slug: 'business-it-recovery', status: 'published', order: 20,
    domain: 'Business IT',
    title: 'Bringing a nursery’s IT back under control.',
    statement: 'Established control of inherited business systems, mapped the network and restored everyday services for a small nursery business.',
    situation: 'With a nursery inspection approaching, the business needed to get inherited IT under control. Documentation and administrative access were unreliable, with problems affecting files, Windows PCs and door-entry administration.',
    task: 'Find out what was running, recover the access needed to support it and make critical systems manageable ahead of the inspection.',
    action: 'Established administrative and remote access, installed Lansweeper discovery, mapped the inherited networks and secured the comms cabinet. Rebuilt BioStar access control with separate permissions and restored file-server connectivity and affected Windows PCs.',
    outcome: 'The networks were mapped and documented and file access was restored. The rebuilt access-control system served an estimated 200+ parents and staff, with critical administration restricted to the appropriate people.',
    signals: [{ value: '200+ people', label: 'approximate combined total of parents and staff' }, { value: 'Documented', label: 'inherited networks' }],
    tags: ['Lansweeper', 'Windows', 'BioStar 2', 'Network discovery'],
    visual: 'generic',
    homepage: {
      featured: true, indexLabel: 'Business recovery', layout: 'feature', order: 30, context: 'Independent consulting · Nursery IT recovery',
      title: 'Bringing a nursery’s IT back under control.',
      contribution: 'I recovered administrative access, mapped the inherited networks and rebuilt door-entry management while restoring everyday file access.',
      summary: 'With an inspection approaching, I recovered administrative access, mapped the inherited networks and restored file services. I also rebuilt door-entry administration for an estimated 200+ parents and staff.',
      note: 'Enhanced DBS checked for this engagement.',
      result: 'File access was restored and door-entry administration rebuilt for an estimated 200+ parents and staff.'
    }
  },
  {
    slug: 'mixed-smart-home', status: 'published', order: 30,
    domain: 'Home automation',
    title: 'A smart home built around what was already there.',
    statement: 'Integrated a mixed collection of home technology while retaining the household’s existing apps and controls.',
    situation: 'The home contained different lighting, television and camera systems, smart appliances and a legacy heating-controller panel.',
    task: 'Bring them into a useful shared control layer without making the household replace its equipment or relearn everything.',
    action: 'Hosted Home Assistant on a Proxmox VM using a reused enterprise laptop. Integrated the existing systems, added remote control and telemetry, and put useful household information on wall tablets. Heating integration stayed at the controller layer.',
    outcome: 'The household gained unified control and useful daily information, including bin-day prompts. Original apps, Alexa, vendor controls and manual heating operation remained available in parallel.',
    signals: [{ value: 'Existing devices', label: 'brought together' }, { value: 'Original controls', label: 'kept working' }],
    tags: ['Home Assistant', 'Proxmox', 'Hardware reuse', 'System integration'],
    visual: 'home',
    homepage: {
      featured: true, indexLabel: 'Smart home', layout: 'summary', order: 50, context: 'Independent work · Home automation',
      title: 'A smart home built around what was already there.',
      contribution: 'I connected existing devices through Home Assistant on reused hardware, keeping the household’s original apps, Alexa and manual controls working.',
      summary: 'Home Assistant brought a mix of devices into one useful system. The original apps, voice control and manual controls kept working alongside it.',
      result: 'The household gained shared controls and daily information while its existing apps, Alexa and manual controls remained usable.'
    }
  },
  {
    slug: 'touch-id-trace-repair', status: 'published', order: 40,
    domain: 'Electronics repair',
    title: 'Restoring Touch ID at trace level.',
    statement: 'Repaired a damaged ribbon at trace level to preserve the original paired component and restore Touch ID.',
    situation: 'A ribbon had been torn during a previous screen repair. The Touch ID component was paired to the phone, so a replacement would not restore its function.',
    task: 'Repair the damaged circuit path while preserving the original component.',
    action: 'Located the micro tear under a microscope, exposed the damaged traces and bridged them with microscopic jumper wires.',
    outcome: 'Touch ID worked again with the original paired component retained.',
    signals: [{ value: 'Original part', label: 'preserved' }, { value: 'Touch ID', label: 'restored' }],
    tags: ['Microsoldering', 'Trace repair', 'Fault diagnosis'],
    visual: 'repair',
    homepage: {
      featured: true, indexLabel: 'Electronics', layout: 'compact', order: 20, context: 'Electronics · Microscope work',
      title: 'Restoring Touch ID at trace level.',
      contribution: 'To retain Touch ID, I repaired the original paired component, bridging the torn ribbon’s damaged traces under a microscope.',
      summary: 'Replacing the part would lose its paired function. I bridged the damaged ribbon traces under a microscope and restored Touch ID with the original component.',
      result: 'The original paired component worked again after microscopic jumper wires bridged the torn ribbon.'
    }
  },
  {
    slug: 'display-management', status: 'published', order: 50,
    domain: 'Internal software',
    title: 'Giving teams control of their displays.',
    statement: 'Built an internal display-management platform with a dashboard and delegated user access.',
    situation: 'The proposed commercial signage platform became too costly, and the business still needed a way to manage its displays.',
    task: 'Provide the required capability using infrastructure the business already had.',
    action: 'Built and hosted an internal platform on an existing VM, including a dashboard and user management so staff could take responsibility for their displays.',
    outcome: 'The business gained display-management capability with delegated ownership on its existing infrastructure.',
    signals: [{ value: 'Existing VM', label: 'used for hosting' }, { value: 'Delegated', label: 'display ownership' }],
    tags: ['Internal software', 'Virtualisation', 'User management'],
    visual: 'generic',
    homepage: {
      featured: true, indexLabel: 'Software', layout: 'summary', order: 40, context: 'KCOM · Software delivery',
      title: 'Giving teams control of their displays.',
      contribution: 'When the proposed signage service became too costly, I built an internal platform on an existing VM with delegated access for staff.',
      summary: 'The proposed signage service was too costly. I built an internal platform on an existing VM, with a dashboard and user management so staff could manage their own displays.',
      result: 'Staff could manage their displays through an internal platform hosted on an existing VM.'
    }
  }
];

export const publishedCaseStudies = caseStudies
  .filter((item) => item.status === 'published')
  .sort((a, b) => a.order - b.order);

export type CareerOutcome = {
  value: string; label: string; detail: string; homepage: boolean; href?: string;
  id?: string;
  enquiry?: { label: string; href: string };
  verification?: string;
};

export const careerOutcomes: CareerOutcome[] = [
  {
    id: 'noc-recovery',
    value: 'Recovering a legacy NOC system', label: 'KCOM · Incident recovery',
    detail: 'I mapped an undocumented storage layout and captured a recoverable image before rebuilding its RAID 1 mirror after a drive failure. The surrounding rack stayed live.',
    verification: 'Array health, reboot, application and displays checked; normal service confirmed with NOC staff.',
    homepage: true
  },
  {
    value: 'Multi-thousand-device estate', label: 'Enterprise operations',
    detail: 'Corporate computers, alongside a separate mobile fleet, in a telecoms environment.',
    homepage: true, href: '#endpoint-transformation'
  },
  {
    value: 'Same-day replacement', label: 'Service improvement',
    detail: 'From a remembered norm of around 10–12 days; within the hour where circumstances allowed.',
    homepage: true, href: '#endpoint-transformation'
  },
  {
    value: 'Around five engineers', label: 'Repair capability developed',
    detail: 'Modular repair training, standardised tooling and documented checks reviewed by a second engineer.',
    homepage: true
  },
  {
    id: 'it-decommissioning',
    value: 'Office IT decommissioning', label: 'KCOM · Equipment handling',
    detail: 'Coordinated the Finsbury Square office IT decommission across user devices, CCTV and comms-room equipment, working with the estates team on its safe return to Hull for reuse or long-term storage.',
    homepage: true,
    enquiry: { label: 'Discuss your equipment handover', href: '/surplus-it-hull/#equipment' }
  }
];

export const homepageCareerOutcomes = careerOutcomes.filter((item) => item.homepage);
