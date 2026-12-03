export const contactContexts: Record<string, {label: string; title: string; intro: string; subject: string; message: string}> = {
  hardware: {
    label: 'Hardware modification or reuse',
    title: 'Tell me what you want the hardware to do.',
    intro: 'Send the make and model, the change you have in mind and any constraints. Photos are useful. We’ll assess feasibility and agree the scope and cost before committing to the work.',
    subject: 'Hardware modification or reuse enquiry',
    message: 'Hi Jake, I’d like to discuss a hardware project.\n\nEquipment and model:\nWhat I want it to do:\nAny parts or changes already tried:\nTown or area and useful timing:'
  },
  recruitment: {
    label: 'Roles & recruitment',
    title: 'Let’s talk about the opportunity.',
    intro: 'Tell me about the role, the team and what you need someone to achieve.',
    subject: 'Role enquiry',
    message: 'Hi Jake, I’d like to discuss a role.\n\nRole and organisation:\nLocation or remote arrangements:\nWhat the role needs and likely timing:'
  },
  home: {
    label: 'Home technology',
    title: 'Tell me what the home needs to do.',
    intro: 'It can be one awkward device or a house full of mixed systems. Tell me what you have, what is getting in the way and what a useful result looks like.',
    subject: 'Home technology enquiry',
    message: 'Hi Jake, I’d like some help with home technology.\n\nEquipment and town or area:\nProblem or useful result:\nWhat I’ve already tried:'
  },
  repair: {
    label: 'Device repair',
    title: 'Tell me what the device is doing.',
    intro: 'Share the make, model, symptoms and anything already tried. Photos are welcome. I’ll confirm whether I can help and agree any assessment charge before work starts.',
    subject: 'Tool or device repair enquiry',
    message: 'Hi Jake, I’d like to ask about a repair.\n\nMake, model and fault:\nWhat happened or has already been tried:\nTown or area:\nWhen I need it back, if relevant:'
  },
  business: {
    label: 'Business technology',
    title: 'Tell me where the business is stuck.',
    intro: 'Slow kit, unreliable systems, a move, a network problem or work that takes far too long — a rough account is enough to start.',
    subject: 'Business IT enquiry',
    message: 'Hi Jake, I’d like to discuss some business IT work.\n\nCurrent setup and location:\nProblem and its impact:\nUseful outcome and timing:'
  },
  ideas: {
    label: 'Prototype or idea',
    title: 'Tell me what you want to make.',
    intro: 'It does not need to be a finished brief. Tell me who it is for, what it should make possible and what you have already tried.',
    subject: 'Technical project enquiry',
    message: 'Hi Jake, I’d like to discuss a technical project.\n\nWhat I’d like to build:\nWho it is for and what it should do:\nWhat I’ve tried and likely timing:'
  },
  'ai-automation': {
    label: 'Workflow or automation',
    title: 'Tell me what keeps taking too long.',
    intro: 'Show me the repeated work, the awkward hand-offs and the result you actually need. AI is an option, not a requirement.',
    subject: 'Workflow automation enquiry',
    message: 'Hi Jake, I’d like to discuss a workflow.\n\nCurrent task and tools:\nWhat is repetitive or slow:\nDesired result and timing:'
  },
  'open-brief': {
    label: 'Something unusual',
    title: 'Tell me about the awkward one.',
    intro: 'If it crosses repair, IT, electronics, automation or a new idea, that is fine. Start with what is happening and what you need working.',
    subject: 'Technical enquiry',
    message: 'Hi Jake, I have a technical problem to discuss.\n\nWhat is happening:\nWhat I need working:\nWhat I’ve tried and likely timing:'
  }
};
