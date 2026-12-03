export type ServiceRoute = {
  id: string;
  label: string;
  title: string;
  homepageTitle: string;
  summary: string;
  description: string;
  services: string[];
  fit: string[];
  contactLabel: string;
  surfaces: ServiceSurface[];
};

export type ServiceSurface = {
  id: string;
  label: string;
  title: string;
  description: string;
  items?: string[];
  signal?: {
    label: string;
    value: string;
  };
};

const serviceRouteOrder = ['business', 'hardware', 'home', 'ideas', 'ai-automation', 'repair'];

export const serviceRoutes: ServiceRoute[] = [
  {
    id: 'hardware',
    label: 'Hardware',
    title: 'Hardware projects',
    homepageTitle: 'Make more of the hardware you have.',
    summary: 'Upgrades, repurposing and modifications, starting with a practical assessment.',
    description:
      'An older computer with another job to do, an upgrade or a device you want to adapt. Send the model and the result you want. I’ll assess compatibility, likely cost and the checks needed before agreeing the work.',
    services: ['Hardware upgrades', 'Repurposing existing equipment', 'Modification feasibility', 'Hardware and software integration'],
    fit: [
      'You want existing equipment to do a different or more useful job.',
      'An upgrade needs a compatibility check before buying parts.',
      'A modification needs investigation before committing to a build.'
    ],
    contactLabel: 'Discuss a hardware project',
    surfaces: [
      {
        id: 'overview', label: 'Hardware projects', title: 'Start with the equipment and the intended result.',
        description: 'We agree a scoped assessment, the proposed change and how the finished work will be checked before committing to parts or a build.',
        items: ['Upgrades', 'Repurposing', 'Modification feasibility', 'Integration']
      }
    ]
  },
  {
    id: 'home',
    label: 'Home',
    title: 'Home',
    homepageTitle: 'Make the house work as one.',
    summary: 'Reliable Wi-Fi, connected devices and home systems you can still control yourself.',
    description:
      'Improve unreliable Wi-Fi, connect a mix of smart devices or set up a home server. I start with your existing equipment and how the household uses it, keeping familiar controls where possible.',
    services: ['Smart-home installs', 'Existing-system rescue', 'Home networks', 'Home servers'],
    fit: [
      'Useful technology has accumulated but still does not feel joined up.',
      'Wi-Fi, automation or devices work only some of the time.',
      'A new setup needs to remain reliable after the novelty wears off.'
    ],
    contactLabel: 'Talk about your home',
    surfaces: [
      {
        id: 'overview',
        label: 'Overview',
        title: 'Make the house work as one.',
        description:
          'Improve unreliable Wi-Fi, connect a mix of smart devices or set up a home server. Start with the equipment you own and the way you want to use it.'
      },
      {
        id: 'services',
        label: 'What I can do',
        title: 'Keep it straightforward to live with.',
        description:
          'Useful automation should fit the household. Agree what it needs to do, how you control it and what still works if the automation is unavailable.',
        items: ['Smart-home installation', 'Existing-system rescue', 'Home networks', 'Home servers']
      },
      {
        id: 'proof',
        label: 'Previous work',
        title: 'A mixed smart home without a forced reset.',
        description:
          'Home Assistant unified lighting, televisions, cameras, heating controls and household information around equipment the customer already owned.',
        signal: {
          label: 'Controls retained',
          value: 'Original apps, vendor systems and manual controls remained usable in parallel.'
        }
      }
    ]
  },
  {
    id: 'repair',
    label: 'Repair',
    title: 'Repair',
    homepageTitle: 'Find the fault before replacing the thing.',
    summary: 'Find out what failed, what a repair involves and whether it is worth doing.',
    description:
      'Device faults, damaged connectors, board-level work and unusual equipment. I investigate the cause, explain the repair options and agree the cost before carrying out further work.',
    services: ['Fault diagnosis', 'Microsoldering', 'Board-level fault finding', 'Repair-or-replace advice'],
    fit: [
      'Something valuable has failed and replacement feels premature.',
      'Parts have already been changed without fixing the real fault.',
      'You need a straight answer on whether further work is worth the money.'
    ],
    contactLabel: 'Ask about a repair',
    surfaces: [
      {
        id: 'overview',
        label: 'Overview',
        title: 'Find the fault before replacing the thing.',
        description:
          'Describe the fault and send the model. I assess whether I can help, agree any investigation charge and explain the repair options before further work.'
      },
      {
        id: 'services',
        label: 'Repair capability',
        title: 'A repair decision based on the fault.',
        description:
          'Work can stop at a clear diagnosis or continue into component-level repair when the value, risk and likely outcome justify it.',
        items: ['Fault diagnosis', 'Microsoldering', 'Board-level fault finding', 'Repair-or-replace advice']
      },
      {
        id: 'proof',
        label: 'Previous work',
        title: 'The paired part could not be replaced.',
        description:
          'A torn Touch ID ribbon was inspected under a microscope and repaired at trace level with microscopic jumper wires.',
        signal: {
          label: 'Outcome',
          value: 'The original paired component and its full function were preserved.'
        }
      }
    ]
  },
  {
    id: 'business',
    label: 'Business',
    title: 'Business',
    homepageTitle: 'Keep the business moving.',
    summary: 'Get control of inherited systems, resolve recurring faults and deliver planned improvements.',
    description:
      'Devices, Microsoft 365, networks, account access and security basics. I investigate how the systems fit together, agree the necessary changes and document the result. Remote and on-site work by arrangement.',
    services: ['Microsoft 365', 'Networks and devices', 'On-site support', 'Process improvement'],
    fit: [
      'A small team needs capable help without a heavyweight contract.',
      'Accounts, devices or unreliable systems are slowing down ordinary work.',
      'The problem needs ownership across more than one supplier or technology.'
    ],
    contactLabel: 'Discuss your business IT',
    surfaces: [
      {
        id: 'overview',
        label: 'Overview',
        title: 'Keep the business moving.',
        description:
          'Inherited IT, unreliable devices, Microsoft 365 and networks. I investigate the issue and agree what needs changing, remotely or on site as the job requires.'
      },
      {
        id: 'services',
        label: 'How I work',
        title: 'Follow the issue across the system.',
        description:
          'A fault can involve a device, its network, an account and another supplier. I work through those connections and keep you informed about what needs to happen.',
        items: ['Microsoft 365', 'Networks and devices', 'On-site support', 'Process improvement']
      },
      {
        id: 'proof',
        label: 'Previous work',
        title: 'Same-day replacement became normal.',
        description:
          'I redesigned endpoint build and replacement operations across a multi-thousand-device telecommunications environment.',
        signal: {
          label: 'Operational result',
          value: 'Same-day became normal and, where circumstances allowed, people were working again within the hour.'
        }
      }
    ]
  },
  {
    id: 'ideas',
    label: 'An idea',
    title: 'Ideas',
    homepageTitle: 'Turn the rough idea into something testable.',
    summary: 'Investigate the unknowns and build enough to decide whether an idea is worth pursuing.',
    description:
      'An internal tool, a hardware integration or an idea that needs testing. We identify the hardest unknown, agree a small investigation or prototype and use the result to decide what comes next.',
    services: ['Technical discovery', 'Feasibility', 'Prototypes', 'Unusual integrations'],
    fit: [
      'You know what you want to become possible but not how to build it.',
      'The idea crosses hardware, software or operational boundaries.',
      'The problem crosses categories and needs investigation before committing to an answer.'
    ],
    contactLabel: 'Bring the idea',
    surfaces: [
      {
        id: 'overview',
        label: 'Overview',
        title: 'Turn the rough idea into something testable.',
        description:
          'Describe the problem and what you want to make possible. We agree a focused investigation or prototype before committing to a larger build.'
      },
      {
        id: 'approach',
        label: 'How we start',
        title: 'Build enough to answer the important question.',
        description:
          'That may be a technical investigation, a small prototype or a joined-up hardware and software experiment.',
        items: ['Technical discovery', 'Feasibility', 'Prototypes', 'Hardware and software together']
      },
      {
        id: 'open-brief',
        label: 'Open brief',
        title: 'The rough version is enough to start.',
        description:
          'Tell me what happens now, what you want to change and what has already been tried. That is enough to discuss the first piece of work.',
        items: ['Unusual integrations', 'Technical research', 'Problem scoping', 'A second opinion']
      }
    ]
  },
  {
    id: 'ai-automation',
    label: 'AI',
    title: 'AI & automation',
    homepageTitle: 'Use AI where it earns its place.',
    summary: 'Test whether a repeated task can be automated, with cost and review built into the decision.',
    description:
      'Bring a repeated task and a few examples. We map the steps, choose suitable tools and test one workflow, checking the time, running cost and human review it needs before expanding it.',
    services: ['Workflow review', 'AI tools & integrations', 'Process automation', 'Cost and human checks'],
    fit: [
      'A repetitive workflow is consuming time that should be spent elsewhere.',
      'AI is already being used but cost, quality or oversight is unclear.',
      'You need to decide whether AI is actually the right tool.'
    ],
    contactLabel: 'Talk about your workflow',
    surfaces: [
      {
        id: 'overview',
        label: 'Overview',
        title: 'Use AI where it earns its place.',
        description:
          'Bring a repeated task and a few examples. We test a small workflow and check its usefulness, running cost and review requirements before taking it further.'
      },
      {
        id: 'approach',
        label: 'Where it helps',
        title: 'Automation with the cost and oversight visible.',
        description:
          'Agree what a useful result looks like, how it will be checked and what it costs to run. Keep the person responsible able to review the output and handle exceptions.',
        items: ['Workflow review', 'AI tools & integrations', 'Process automation', 'Cost and human checks']
      }
    ]
  }
].sort(
  (left, right) => serviceRouteOrder.indexOf(left.id) - serviceRouteOrder.indexOf(right.id)
);
