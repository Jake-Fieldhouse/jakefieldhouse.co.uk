const destination = document.body.dataset.routeDestination;
if (destination) {
  const url = new URL(destination, window.location.origin);
  const hashes: Record<string, string> = JSON.parse(document.body.dataset.routeHashes ?? '{}');
  let incomingHash = '';
  try { incomingHash = decodeURIComponent(window.location.hash.slice(1)); } catch { /* Use the section default. */ }
  const mappedHash = Object.hasOwn(hashes, incomingHash) ? hashes[incomingHash] : undefined;
  if (mappedHash) url.hash = mappedHash;
  const context = new URLSearchParams(window.location.search).get('context');
  if (url.hash === '#contact' && context && ['recruitment', 'home', 'repair', 'business', 'ideas', 'ai-automation', 'open-brief'].includes(context)) {
    url.searchParams.set('context', context);
  }
  window.location.replace(url.pathname + url.search + url.hash);
}
