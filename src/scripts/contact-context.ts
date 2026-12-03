const contexts: Record<string, {label: string; title: string; intro: string}> = {
  home: {
    label: 'Home technology',
    title: 'Tell me what the home needs to do.',
    intro: 'It can be one awkward device or a house full of mixed systems. Tell me what you have, what is getting in the way and what a useful result looks like.'
  },
  repair: {
    label: 'Device repair',
    title: 'Tell me what the device is doing.',
    intro: 'Share what happened, what still works and anything already tried. Photos are welcome. I will tell you whether repair, recovery or replacement makes sense.'
  },
  business: {
    label: 'Business technology',
    title: 'Tell me where the business is stuck.',
    intro: 'Slow kit, unreliable systems, a move, a network problem or work that takes far too long — a rough account is enough to start.'
  },
  ideas: {
    label: 'Prototype or idea',
    title: 'Tell me what you want to make.',
    intro: 'It does not need to be a finished brief. Tell me who it is for, what it should make possible and what you have already tried.'
  },
  'ai-automation': {
    label: 'Workflow or automation',
    title: 'Tell me what keeps taking too long.',
    intro: 'Show me the repeated work, the awkward hand-offs and the result you actually need. AI is an option, not a requirement.'
  },
  'open-brief': {
    label: 'Something unusual',
    title: 'Tell me about the awkward one.',
    intro: 'If it crosses repair, IT, electronics, automation or a new idea, that is fine. Start with what is happening and what you need working.'
  }
};

const context = contexts[new URLSearchParams(window.location.search).get('context') ?? ''];
const route = document.querySelector<HTMLElement>('[data-contact-route]');
const title = document.querySelector<HTMLElement>('[data-contact-title]');
const intro = document.querySelector<HTMLElement>('[data-contact-intro]');

if (context && route && title && intro) {
  route.textContent = `Starting point / ${context.label}`;
  route.hidden = false;
  title.textContent = context.title;
  intro.textContent = context.intro;
}
