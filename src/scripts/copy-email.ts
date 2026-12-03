document.querySelectorAll<HTMLButtonElement>('[data-copy-email]').forEach((button) => {
  if (!navigator.clipboard?.writeText) return;

  const status = button.closest('[data-email-contact]')?.querySelector<HTMLElement>('[data-copy-status]');
  const label = button.querySelector('span');
  let resetTimer: number | undefined;

  button.addEventListener('click', async () => {
    const address = button.dataset.copyEmail;
    if (!address) return;
    window.clearTimeout(resetTimer);

    try {
      await navigator.clipboard.writeText(address);
      button.dataset.copied = '';
      if (label) label.textContent = 'Copied';
      if (status) status.textContent = 'Email address copied.';
      resetTimer = window.setTimeout(() => {
        delete button.dataset.copied;
        if (label) label.textContent = 'Copy';
        if (status) status.textContent = '';
      }, 3000);
    } catch {
      delete button.dataset.copied;
      if (label) label.textContent = 'Copy';
      if (status) status.textContent = 'Copy was unavailable. You can select the email address to copy it.';
    }
  });

  button.hidden = false;
});
