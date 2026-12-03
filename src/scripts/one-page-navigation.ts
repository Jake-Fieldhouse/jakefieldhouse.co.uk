import { contactContexts } from '../data/contact-contexts';
import { openDisclosure } from './showcase-interactions';

const contactRoute = document.querySelector<HTMLElement>('[data-contact-route]');
const contactIntro = document.querySelector<HTMLElement>('[data-contact-intro]');
const contactEmail = document.querySelector<HTMLAnchorElement>('[data-contact-email]');
const contactWhatsapp = document.querySelector<HTMLAnchorElement>('[data-contact-whatsapp]');
const defaultIntro = contactIntro?.textContent ?? '';
const defaultEmail = contactEmail?.getAttribute('href');
const defaultWhatsapp = contactWhatsapp?.getAttribute('href');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if ('scrollRestoration' in history) history.scrollRestoration = 'auto';
let observedUrl = location.href;

const applyContactContext = (key: string | null) => {
  const context = key && Object.hasOwn(contactContexts, key) ? contactContexts[key] : undefined;
  if (contactRoute) {
    contactRoute.hidden = !context;
    contactRoute.textContent = context?.label ?? '';
  }
  if (contactIntro) contactIntro.textContent = context?.intro ?? defaultIntro;
  if (contactEmail && defaultEmail) {
    if (context) {
      const email = new URL(defaultEmail, location.href);
      email.search = `?subject=${encodeURIComponent(context.subject)}&body=${encodeURIComponent(context.message)}`;
      contactEmail.href = email.href;
    } else contactEmail.setAttribute('href', defaultEmail);
  }
  if (contactWhatsapp && defaultWhatsapp) {
    if (context) {
      const whatsapp = new URL(defaultWhatsapp, location.href);
      whatsapp.searchParams.set('text', context.message);
      contactWhatsapp.href = whatsapp.href;
    } else contactWhatsapp.setAttribute('href', defaultWhatsapp);
  }
};

const targetForHash = (hash: string) => {
  try { return document.getElementById(decodeURIComponent(hash.slice(1))); }
  catch { return null; }
};

const revealTarget = (target: HTMLElement) => {
  let element: HTMLElement | null = target;
  while (element) {
    if (element instanceof HTMLDetailsElement) openDisclosure(element);
    element = element.parentElement;
  }
};

const followHash = (smooth: boolean, focus = false) => {
  applyContactContext(new URLSearchParams(location.search).get('context'));
  const target = location.hash ? targetForHash(location.hash)
    : document.getElementById('arrival') ?? document.getElementById('main-content');
  if (!target) return;
  // The world owns inspection positioning: its object must stay above the
  // detail on narrow screens. Do not queue a competing anchor scroll.
  if (target.matches('[data-world-inspection]') && document.querySelector('[data-world-enhanced]')) return;
  revealTarget(target);
  requestAnimationFrame(() => {
    const nearby = Math.abs(target.getBoundingClientRect().top) <= window.innerHeight * 1.25;
    target.scrollIntoView({behavior: smooth && nearby && !reducedMotion.matches ? 'smooth' : 'instant', block:'start'});
    if (focus) {
      const focusTarget = target instanceof HTMLDetailsElement ? target.querySelector('summary') : target;
      if (focusTarget instanceof HTMLElement) {
        if (!focusTarget.hasAttribute('tabindex') && !focusTarget.matches('a,button,summary')) focusTarget.tabIndex = -1;
        focusTarget.focus({preventScroll:true});
      }
    }
  });
};

document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
  if (!link || link.target || link.hasAttribute('download')) return;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash || !targetForHash(url.hash)) return;
  event.preventDefault();
  // A generic Contact link starts a fresh enquiry. Other anchors keep the
  // visitor's intent while they inspect the work or career evidence.
  const explicitUrl = new URL(link.getAttribute('href') ?? '', `${location.origin}${location.pathname}`);
  const context = link.dataset.contactContext ?? (url.hash === '#contact'
    ? explicitUrl.searchParams.get('context') : url.searchParams.get('context'));
  const enquiry = link.dataset.enquiryKind ?? url.searchParams.get('enquiry');
  const repeat = link.dataset.enquiryRepeat ?? url.searchParams.get('repeat');
  url.search = '';
  if (context && Object.hasOwn(contactContexts, context)) url.searchParams.set('context', context);
  if (enquiry === 'repair' || enquiry === 'surplus') url.searchParams.set('enquiry', enquiry);
  if (repeat === '1') url.searchParams.set('repeat', '1');
  if (url.href !== location.href) history.pushState(null, '', url);
  observedUrl = location.href;
  followHash(true, true);
});

const followChangedHistoryEntry = (restoreNativePosition = false) => {
  if (typeof history.state?.worldReturnScrollY === 'number') {
    observedUrl = location.href;
    const {worldReturnScrollY, ...previousState} = history.state;
    history.replaceState(previousState, '', location.href);
    applyContactContext(new URLSearchParams(location.search).get('context'));
    requestAnimationFrame(() => window.scrollTo({ top: worldReturnScrollY, behavior: 'instant' }));
    return;
  }
  if (location.href === observedUrl) return;
  observedUrl = location.href;
  if (restoreNativePosition) {
    applyContactContext(new URLSearchParams(location.search).get('context'));
    const target = targetForHash(location.hash);
    if (target) revealTarget(target);
    return;
  }
  followHash(true);
};
window.addEventListener('popstate', () => followChangedHistoryEntry(true));
window.addEventListener('hashchange', () => followChangedHistoryEntry());
window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  // A cached document already has its reading position. Preserve native
  // restoration, including a popstate event after this pageshow.
  observedUrl = location.href;
  applyContactContext(new URLSearchParams(location.search).get('context'));
});
followHash(false);

// Navigation state follows the document independently of any visual animation.
const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-showcase-section]'));
const sectionLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-chapter-link]'));
let navigationFrame = 0;
const updateCurrentSection = () => {
  navigationFrame = 0;
  const threshold = Math.min(160, window.innerHeight * .25);
  const active = [...sections].reverse().find((section) => section.getBoundingClientRect().top <= threshold) ?? sections[0];
  const navigationSection = ({systems: 'proof', help: 'contact', equipment: 'contact'} as Record<string, string>)[active?.id ?? ''] ?? active?.id;
  for (const link of sectionLinks) {
    if (link.dataset.chapterLink === navigationSection) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
};
const scheduleNavigationUpdate = () => {
  if (!navigationFrame) navigationFrame = requestAnimationFrame(updateCurrentSection);
};
window.addEventListener('scroll', scheduleNavigationUpdate, {passive: true});
window.addEventListener('resize', scheduleNavigationUpdate);
document.addEventListener('toggle', scheduleNavigationUpdate, true);
updateCurrentSection();
