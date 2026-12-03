import { contact } from '../data/site';
import { directEquipmentMessage, equipmentSubject as subject, equipmentIntroduction as introduction, repeatEquipmentMessage as repeatMessage, repairExample, surplusExample, equipmentPreferences, equipmentDataOptions, equipmentEmailLabel, equipmentNextStep, type EnquiryKind } from '../data/equipment-enquiries';

const isEnquiryKind = (value: string | null | undefined): value is EnquiryKind => value === 'repair' || value === 'surplus';
const section = document.querySelector<HTMLElement>('[data-equipment-section]');
const enquiry = section?.querySelector<HTMLDetailsElement>('[data-equipment-enquiry]');
const form = enquiry?.querySelector<HTMLFormElement>('[data-equipment-form]');
const preview = enquiry?.querySelector<HTMLElement>('[data-equipment-preview]');
const messageDetails = enquiry?.querySelector<HTMLDetailsElement>('[data-equipment-message-details]');
const previewTitle = enquiry?.querySelector<HTMLElement>('[data-equipment-preview-title]');
const message = enquiry?.querySelector<HTMLElement>('[data-equipment-message]');
const email = enquiry?.querySelector<HTMLAnchorElement>('[data-equipment-email]');
const whatsapp = enquiry?.querySelector<HTMLAnchorElement>('[data-equipment-whatsapp]');
const directEmail = section?.querySelector<HTMLAnchorElement>('[data-equipment-direct-email]');
const directWhatsapp = section?.querySelector<HTMLAnchorElement>('[data-equipment-direct-whatsapp]');
const directLinks = section?.querySelector<HTMLElement>('[data-equipment-direct-links]');
const directEmailLabel = directEmail?.querySelector<HTMLElement>('[data-equipment-direct-email-label]');
const equipmentLead = section?.querySelector<HTMLElement>('[data-equipment-lead]');
const equipmentTitle = section?.querySelector<HTMLElement>('#equipment-title');
const equipmentPurpose = section?.querySelector<HTMLElement>('[data-equipment-purpose]');
const defaultTitle = equipmentTitle?.textContent ?? '';
const nextStep = section?.querySelector<HTMLElement>('[data-equipment-next]');
const submitOptions = form?.querySelector<HTMLElement>('[data-equipment-submit-options]');
const emailSubmit = form?.querySelector<HTMLButtonElement>('[name="channel"][value="email"]');
const whatsappSubmit = form?.querySelector<HTMLButtonElement>('[name="channel"][value="whatsapp"]');
const status = enquiry?.querySelector<HTMLElement>('[data-equipment-status]');
const surplus = enquiry?.querySelector<HTMLFieldSetElement>('[data-equipment-surplus]');
const details = enquiry?.querySelector<HTMLDetailsElement>('[data-equipment-details]');
const itemsLabel = enquiry?.querySelector<HTMLElement>('[data-equipment-items-label]');
const itemsHint = enquiry?.querySelector<HTMLElement>('[data-equipment-items-hint]');
const assessmentNote = enquiry?.querySelector<HTMLElement>('[data-equipment-assessment-note]');
const timingHint = enquiry?.querySelector<HTMLElement>('[data-equipment-timing-hint]');
const repeatOption = enquiry?.querySelector<HTMLOptionElement>('[data-equipment-repeat-option]');
const items = form?.querySelector<HTMLTextAreaElement>('[name="items"]');
const area = form?.querySelector<HTMLInputElement>('[name="location"]');
const frequency = form?.querySelector<HTMLSelectElement>('[name="frequency"]');

if (section && enquiry && form && preview && messageDetails && previewTitle && message && email && whatsapp
  && directEmail && directWhatsapp && status && surplus && details && itemsLabel && itemsHint && items && area && frequency) {
  const defaultKind: EnquiryKind | null = isEnquiryKind(section.dataset.defaultKind) ? section.dataset.defaultKind : null;
  // The form can start on repair while general contact stays neutral until a mode is chosen.
  let explicitKind: EnquiryKind | null = defaultKind;
  let revision = 0;
  const selectedKind = (): EnquiryKind => form.querySelector<HTMLInputElement>('[name="kind"]:checked')?.value === 'surplus' ? 'surplus' : 'repair';
  const draftLinks = (kind: EnquiryKind | null, text: string) => {
    const whatsappDraft = new URL(contact.whatsapp);
    whatsappDraft.searchParams.set('text', text);
    return {
      email: 'mailto:' + contact.email + '?subject=' + encodeURIComponent(subject(kind)) + '&body=' + encodeURIComponent(text),
      whatsapp: whatsappDraft.href
    };
  };

  const invalidatePreview = () => {
    revision += 1;
    preview.hidden = true;
    messageDetails.open = false;
    status.textContent = '';
  };

  const syncDirectLinks = () => {
    const isSurplus = explicitKind === 'surplus';
    const recurring = frequency.value === 'recurring';
    if (equipmentTitle) equipmentTitle.textContent = explicitKind === 'repair'
      ? 'Tell me what’s broken.' : isSurplus ? 'Got spare working kit?' : defaultTitle;
    if (equipmentPurpose) equipmentPurpose.hidden = explicitKind !== null;
    directEmail.href = draftLinks(explicitKind, directEquipmentMessage(explicitKind, 'email', recurring)).email;
    directWhatsapp.href = draftLinks(explicitKind, directEquipmentMessage(explicitKind, 'whatsapp', recurring)).whatsapp;
    directEmail.classList.toggle('showcase-button', isSurplus);
    directEmail.classList.toggle('showcase-button--primary', isSurplus);
    directEmail.classList.toggle('text-link', !isSurplus);
    directWhatsapp.classList.toggle('showcase-button', !isSurplus);
    directWhatsapp.classList.toggle('showcase-button--primary', !isSurplus);
    directWhatsapp.classList.toggle('text-link', isSurplus);
    if (directEmailLabel) directEmailLabel.textContent = equipmentEmailLabel(explicitKind);
    if (nextStep) nextStep.textContent = equipmentNextStep(explicitKind);
    const firstLink = isSurplus ? directEmail : directWhatsapp;
    if (directLinks && directLinks.firstElementChild !== firstLink) directLinks.prepend(firstLink);
    if (equipmentLead) equipmentLead.textContent = isSurplus
      ? 'A rough equipment list or photos, plus your town, are enough to start.'
      : section.classList.contains('equipment-section--compact')
        ? explicitKind === 'repair' ? 'Send the fault, a couple of photos and your town.' : 'A couple of photos and your town are enough to start.'
        : 'Send a couple of photos and tell me what you need.';
  };

  const persistIntent = () => {
    // Only enquiry choices go in the URL. Equipment details and location stay in the form.
    const url = new URL(window.location.href);
    if (explicitKind) url.searchParams.set('enquiry', explicitKind);
    else url.searchParams.delete('enquiry');
    if (frequency.value === 'recurring') url.searchParams.set('repeat', '1');
    else url.searchParams.delete('repeat');
    window.history.replaceState(window.history.state, '', url);
  };

  const syncKind = () => {
    const isSurplus = selectedKind() === 'surplus';
    surplus.hidden = !isSurplus;
    surplus.disabled = !isSurplus;
    itemsLabel.textContent = isSurplus ? 'What equipment do you have?' : 'What needs attention?';
    items.placeholder = isSurplus
      ? surplusExample
      : repairExample;
    itemsHint.textContent = isSurplus
      ? 'A rough list is fine. Include models if known.'
      : 'Include the make, model and fault if known.';
    if (assessmentNote) assessmentNote.textContent = isSurplus
      ? 'Any offer, cost and handover arrangements are agreed before you commit.'
      : 'Any assessment charge is agreed before work starts.';
    if (timingHint) timingHint.textContent = isSurplus
      ? 'For example, when the equipment will be available to hand over.'
      : 'For example, when you need the tool or device back.';
    if (repeatOption) repeatOption.textContent = isSurplus
      ? 'There may be more equipment batches' : 'There may be more repairs';
    if (submitOptions && emailSubmit && whatsappSubmit) {
      emailSubmit.classList.toggle('showcase-button--primary', isSurplus);
      whatsappSubmit.classList.toggle('showcase-button--primary', !isSurplus);
      const firstButton = isSurplus ? emailSubmit : whatsappSubmit;
      if (submitOptions.firstElementChild !== firstButton) submitOptions.prepend(firstButton);
    }
    syncDirectLinks();
    invalidatePreview();
  };

  const selectKind = (kind: EnquiryKind) => {
    const radio = form.querySelector<HTMLInputElement>('[name="kind"][value="' + kind + '"]');
    if (radio) radio.checked = true;
  };

  const restoreIntent = () => {
    const params = new URLSearchParams(window.location.search);
    const kind = params.get('enquiry');
    explicitKind = isEnquiryKind(kind) ? kind : defaultKind;
    selectKind(explicitKind ?? 'repair');
    frequency.value = params.get('repeat') === '1' ? 'recurring' : '';
    if (frequency.value === 'recurring') details.open = true;
    syncKind();
  };

  form.querySelectorAll<HTMLInputElement>('[name="kind"]').forEach((radio) => {
    radio.addEventListener('change', () => { explicitKind = selectedKind(); syncKind(); persistIntent(); });
  });
  frequency.addEventListener('change', () => { syncDirectLinks(); persistIntent(); });

  document.addEventListener('click', (event) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!link || link.origin !== window.location.origin || link.pathname !== window.location.pathname
      || !['#equipment', '#equipment-compose'].includes(link.hash) || link.target === '_blank' || link.hasAttribute('download')) return;
    if (link.hash === '#equipment-compose') enquiry.open = true;
    const params = new URLSearchParams(link.search);
    const kind = link.dataset.enquiryKind ?? params.get('enquiry');
    const repeat = link.dataset.enquiryRepeat ?? params.get('repeat');
    if (kind == null && repeat !== '1') return;
    if (kind != null) {
      explicitKind = isEnquiryKind(kind) ? kind : defaultKind;
      selectKind(explicitKind ?? 'repair');
    }
    if (repeat === '1') { frequency.value = 'recurring'; details.open = true; }
    syncKind();
    // Wait until native/site navigation creates its destination history entry.
    // Updating it during the click would overwrite the entry the visitor is leaving.
    window.setTimeout(persistIntent, 0);
    // Preserve native anchor navigation and the site's existing focus handling.
  });

  window.addEventListener('popstate', restoreIntent);
  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#equipment-compose') enquiry.open = true;
  });
  form.addEventListener('input', invalidatePreview);
  form.addEventListener('change', invalidatePreview);
  form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[required]').forEach((field) => {
    field.addEventListener('input', () => field.setCustomValidity(''));
  });

  const showManualCopy = () => {
    messageDetails.open = true;
    previewTitle.focus();
    status.textContent = 'Copy wasn’t available. Select and copy the prepared message.';
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const field = (name: string) => String(data.get(name) ?? '').trim();
    items.setCustomValidity(field('items') ? '' : 'Please add a brief description of the equipment.');
    area.setCustomValidity(field('location') ? '' : 'Please add a town or area.');
    if (!form.reportValidity()) return;

    const kind = selectedKind();
    const preference = Object.hasOwn(equipmentPreferences, field('preference')) ? equipmentPreferences[field('preference')] : '';
    const dataRequirement = Object.hasOwn(equipmentDataOptions, field('data_requirement')) ? equipmentDataOptions[field('data_requirement')] : '';
    const preparedMessage = [
      introduction(kind), '',
      'Equipment: ' + field('items'),
      'Town / area: ' + field('location'),
      ...(kind === 'surplus' && field('quantity') ? ['Approximate quantity: ' + field('quantity')] : []),
      ...(kind === 'surplus' && field('condition') ? ['Condition: ' + field('condition')] : []),
      ...(kind === 'surplus' && preference ? ['Preference: ' + preference] : []),
      ...(kind === 'surplus' && dataRequirement ? ['Data handling: ' + dataRequirement] : []),
      ...(field('timing') ? ['Timing: ' + field('timing')] : []),
      ...(field('frequency') === 'recurring' ? ['Future work: ' + repeatMessage(kind)] : []),
      ...(field('frequency') === 'oneoff' ? ['Enquiry type: One-off.'] : []), '',
      kind === 'surplus'
        ? 'Could you let me know whether you can help and how the handover would work?'
        : 'Could you let me know whether you can help and what the next step would be?'
    ].join('\n');

    message.textContent = preparedMessage;
    const links = draftLinks(kind, preparedMessage);
    email.href = links.email;
    whatsapp.href = links.whatsapp;
    preview.hidden = false;
    const submitter = event.submitter;
    const channel = submitter instanceof HTMLButtonElement ? submitter.value : 'copy';

    if (channel === 'email' || channel === 'whatsapp') {
      status.textContent = 'Your draft is ready. Finish and send it in the app. If it doesn’t open, use Copy message.';
      // A user-chosen, same-tab handoff avoids popup blocking. Neither route sends the message.
      window.location.assign(links[channel]);
      return;
    }

    const preparedRevision = revision;
    if (!navigator.clipboard?.writeText) { showManualCopy(); return; }
    navigator.clipboard.writeText(preparedMessage).then(() => {
      if (revision === preparedRevision) status.textContent = 'Message copied. Paste it into your email or chat, add photos and send when you’re ready.';
    }).catch(() => { if (revision === preparedRevision) showManualCopy(); });
  });

  // Reveal only after handlers are attached; the photo/contact links also work without JavaScript.
  restoreIntent();
  if (window.location.hash === '#equipment-compose') enquiry.open = true;
  enquiry.hidden = false;
  // The HTML fallback opens the matching service. With the composer available,
  // switch the enquiry on this page so a trade visitor can offer surplus directly.
  document.querySelectorAll<HTMLAnchorElement>('a[data-equipment-local-link]').forEach((link) => {
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin || url.hash !== '#equipment' || !isEnquiryKind(link.dataset.enquiryKind)) return;
    url.pathname = window.location.pathname;
    link.href = url.href;
  });
  document.querySelectorAll<HTMLAnchorElement>('a[data-equipment-compose-link]').forEach((link) => {
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || url.hash !== '#equipment') return;
    url.hash = '#equipment-compose';
    link.href = url.href;
  });
}
