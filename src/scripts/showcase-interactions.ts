import './copy-email';

const disclosureAnimations = new WeakMap<HTMLDetailsElement, Animation>();
const disclosureStates = new WeakMap<HTMLDetailsElement, boolean>();
const easing = 'cubic-bezier(.22, 1, .36, 1)';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function openDisclosure(details: HTMLDetailsElement) {
  disclosureAnimations.get(details)?.cancel();
  disclosureAnimations.delete(details);
  disclosureStates.delete(details);
  details.style.removeProperty('height');
  details.style.removeProperty('overflow');
  details.open = true;
}

document.querySelectorAll<HTMLDetailsElement>('.showcase-disclosure, .showcase-footer .legal-disclosures > details').forEach((details) => {
  const summary = details.querySelector<HTMLElement>(':scope > summary');
  if (!summary || !details.animate) return;
  summary.addEventListener('click', (event) => {
    if (event.defaultPrevented) return;
    if (reducedMotion.matches) {
      disclosureAnimations.get(details)?.cancel();
      disclosureAnimations.delete(details);
      disclosureStates.delete(details);
      details.style.removeProperty('height');
      details.style.removeProperty('overflow');
      return;
    }
    const opening = !(disclosureStates.get(details) ?? details.open);
    const from = details.getBoundingClientRect().height;
    disclosureAnimations.get(details)?.cancel();
    disclosureStates.set(details, opening);
    details.style.height = 'auto';
    details.open = true;
    const styles = getComputedStyle(details);
    const border = parseFloat(styles.borderTopWidth) + parseFloat(styles.borderBottomWidth);
    const to = opening ? details.getBoundingClientRect().height : summary.getBoundingClientRect().height + border;
    details.style.height = `${from}px`;
    details.style.overflow = 'clip';
    event.preventDefault();
    const animation = details.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: Math.min(520, 300 + Math.abs(to - from) * .15), easing
    });
    disclosureAnimations.set(details, animation);
    animation.onfinish = () => {
      if (disclosureAnimations.get(details) !== animation) return;
      details.open = opening;
      details.style.removeProperty('height');
      details.style.removeProperty('overflow');
      disclosureAnimations.delete(details);
      disclosureStates.delete(details);
    };
  });
});

document.querySelectorAll<HTMLButtonElement>('[data-home-toggle]').forEach((button) => {
  const diagram = button.closest<HTMLElement>('[data-home-map]');
  if (!diagram) return;
  button.addEventListener('click', () => {
    const manual = diagram.dataset.mode !== 'manual';
    diagram.dataset.mode = manual ? 'manual' : 'connected';
    button.setAttribute('aria-pressed', String(manual));
    if (button.firstChild) button.firstChild.textContent = manual ? 'Show the added automation layer ' : 'See it without Home Assistant ';
  });
  button.hidden = false;
});

document.querySelectorAll<HTMLElement>('[data-trace-diagram]').forEach((diagram) => {
  const controls = diagram.querySelector<HTMLElement>('[data-trace-controls]');
  const buttons = diagram.querySelectorAll<HTMLButtonElement>('[data-trace-toggle]');
  const status = diagram.querySelector<HTMLElement>('[data-trace-status]');
  const illustration = diagram.querySelector<SVGElement>('[data-trace-image]');
  if (!controls || !status || buttons.length !== 2) return;
  buttons.forEach((button) => button.addEventListener('click', () => {
    const repaired = button.dataset.traceToggle === 'repaired';
    diagram.dataset.traceState = repaired ? 'repaired' : 'damaged';
    buttons.forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
    status.textContent = repaired
      ? 'Jumper wires bridge the damaged paths.'
      : 'The tear interrupts both circuit paths.';
    illustration?.setAttribute('aria-label', repaired
      ? 'Simplified ribbon with two damaged circuit traces, each bridged by a separate jumper wire'
      : 'Simplified ribbon with two broken circuit traces at the tear');
  }));
  controls.hidden = false;
});

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target as HTMLElement;
      if (entry.boundingClientRect.top > 0) {
        element.animate([{ transform: 'translateY(18px)' }, { transform: 'translateY(0)' }], { duration: 720, easing });
        const trace = element.querySelector<SVGPathElement>('.trace-jumper');
        trace?.animate([{ strokeDasharray: '1', strokeDashoffset: '1' }, { strokeDasharray: '1', strokeDashoffset: '0' }], { duration: 950, easing });
      }
      revealObserver.unobserve(element);
    }
  }, { threshold: .08 });
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => revealObserver.observe(element));
  window.addEventListener('pagehide', (event) => { if (!event.persisted) revealObserver.disconnect(); });
}
