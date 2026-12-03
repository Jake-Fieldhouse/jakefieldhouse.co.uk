import { access, readdir, readFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'parse5';

const outputDirectory = path.resolve('dist');
const siteOrigin = 'https://jakefieldhouse.co.uk';
const errors = [];
const inlineScriptHashes = new Set();
const worldManifest = JSON.parse(await readFile(path.join(outputDirectory,'world/manifest.json'),'utf8'));
const worldFiles = ['studio.gltf','studio.bin','occlusion.jpg','overview.webp','portrait.webp','repair.webp','reuse.webp','systems.webp'];
if (!/^[a-f0-9]{12}$/.test(worldManifest.revision) || !worldManifest.illustrative
    || worldManifest.files.length !== worldFiles.length
    || worldFiles.some(file=>!worldManifest.files.some(record=>record.file===file))) throw new Error('Invalid miniature-world manifest');
const worldAssets = new Set(worldFiles.map(file=>'world/'+file));

const walk = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map((entry) => {
    const absolutePath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(absolutePath) : absolutePath;
  }));
  return files.flat();
};

const exists = async (filePath) => {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
};

const getAttribute = (node, name) => node.attrs?.find((attribute) => attribute.name === name)?.value;

const visit = (node, callback) => {
  callback(node);
  node.childNodes?.forEach((child) => visit(child, callback));
  if (node.content) visit(node.content, callback);
};

const findNodes = (root, predicate) => {
  const matches = [];
  if (root) visit(root, (node) => { if (predicate(node)) matches.push(node); });
  return matches;
};

const hasAttribute = (node, name) => getAttribute(node, name) !== undefined;
const hasHiddenAncestor = (node) => {
  for (let ancestor = node; ancestor; ancestor = ancestor.parentNode) {
    if (hasAttribute(ancestor, 'hidden')) return true;
  }
  return false;
};

const outputFiles = await walk(outputDirectory);
const htmlFiles = outputFiles.filter((file) => file.endsWith('.html'));
const documents = new Map();

for (const htmlFile of htmlFiles) {
  const source = await readFile(htmlFile, 'utf8');
  const document = parse(source);
  const ids = new Set();
  const references = [];
  const canonicals = [];
  const robots = [];
  let titleCount = 0;
  let descriptionCount = 0;
  let h1Count = 0;
  let jsonLdCount = 0;
  let inlineStyleCount = 0;
  let language = '';
  let aliasDestination;

  visit(document, (node) => {
    const id = getAttribute(node, 'id');
    if (id) {
      if (ids.has(id)) errors.push(`${htmlFile}: duplicate id ${id}`);
      ids.add(id);
    }

    if (node.nodeName === 'html') language = getAttribute(node, 'lang') ?? '';
    if (node.nodeName === 'title') titleCount += 1;
    if (node.nodeName === 'h1') h1Count += 1;
    if (node.nodeName === 'style' || hasAttribute(node, 'style')) inlineStyleCount += 1;

    if (node.nodeName === 'meta') {
      const name = getAttribute(node, 'name');
      if (name === 'description') descriptionCount += 1;
      if (name === 'robots') robots.push(getAttribute(node, 'content') ?? '');
    }

    if (node.nodeName === 'link' && getAttribute(node, 'rel') === 'canonical') {
      canonicals.push(getAttribute(node, 'href') ?? '');
    }

    if (node.nodeName === 'script') {
      const content = node.childNodes?.map((child) => child.value ?? '').join('') ?? '';
      if (content && !getAttribute(node, 'src')) {
        inlineScriptHashes.add(createHash('sha256').update(content).digest('base64'));
      }

      if (content && getAttribute(node, 'type') === 'application/ld+json') {
        jsonLdCount += 1;
        try {
          JSON.parse(content);
        } catch {
          errors.push(`${htmlFile}: invalid JSON-LD`);
        }
      }
    }

    for (const attribute of ['href', 'src']) {
      const value = getAttribute(node, attribute);
      if (value) references.push(value);
    }

    if (node.nodeName === 'body' && getAttribute(node, 'data-route-destination')) {
      aliasDestination = getAttribute(node, 'data-route-destination');
      references.push(aliasDestination);
      try {
        const hashes = JSON.parse(getAttribute(node, 'data-route-hashes') ?? '{}');
        Object.values(hashes).forEach((hash) => references.push('/#' + hash));
      } catch { errors.push(`${htmlFile}: invalid route hash map`); }
    }

    const srcset = getAttribute(node, 'srcset');
    if (srcset) {
      srcset.split(',').forEach((candidate) => {
        const value = candidate.trim().split(/\s+/)[0];
        if (value) references.push(value);
      });
    }
  });

  const relativeFile = path.relative(outputDirectory, htmlFile).replaceAll('\\', '/');
  const route = relativeFile === 'index.html'
    ? '/'
    : relativeFile.endsWith('/index.html')
      ? `/${relativeFile.slice(0, -'/index.html'.length)}/`
      : `/${relativeFile}`;

  const isNoIndex = robots.some((value) => value.toLowerCase().includes('noindex'));

  if (language !== 'en') errors.push(`${route}: expected html lang="en"`);
  if (titleCount !== 1) errors.push(`${route}: expected one title, found ${titleCount}`);
  if (!isNoIndex && descriptionCount !== 1) {
    errors.push(`${route}: expected one meta description, found ${descriptionCount}`);
  }
  if (canonicals.length !== 1 || !canonicals[0]?.startsWith(siteOrigin)) {
    errors.push(`${route}: expected one absolute canonical URL`);
  }
  if (!isNoIndex && canonicals[0] !== new URL(route, siteOrigin).toString()) {
    errors.push(`${route}: canonical URL does not match the deployed route`);
  }

  if (!isNoIndex && h1Count !== 1) errors.push(`${route}: expected one h1, found ${h1Count}`);
  if (!isNoIndex && jsonLdCount !== 1) {
    errors.push(`${route}: expected one JSON-LD block, found ${jsonLdCount}`);
  }
  if (relativeFile === '404.html' && !isNoIndex) errors.push('/404.html: expected noindex');
  if (inlineStyleCount) errors.push(`${route}: inline CSS is blocked by the production style-src policy; use an external stylesheet`);
  if (source.includes('/og-image.svg')) errors.push(`${route}: stale SVG social image reference`);
  if (/jake-fieldhouse\.jpg|jake-bust-clean\.webp|jake-reveal-clean\.webp/.test(source)) {
    errors.push(`${route}: rejected generated headshot reference`);
  }
  if (/cal\.(?:com|eu)/i.test(source)) errors.push(`${route}: removed booking provider reference`);
  if (source.includes('/__local-review/')) errors.push(`${route}: local review media reference entered production`);
  if (/data-system-canvas|\/motion\/laptop-/i.test(source)) {
    errors.push(`${route}: parked 3D presentation entered the content release`);
  }

  documents.set(htmlFile, { ids, references, route, tree: document, aliasDestination, isNoIndex });
}

const resolveOutputTarget = async (pathname) => {
  const relativePath = decodeURIComponent(pathname).replace(/^\/+/, '');
  if (!relativePath) return path.join(outputDirectory, 'index.html');

  const direct = path.join(outputDirectory, relativePath);
  if (await exists(direct) && (await stat(direct)).isFile()) return direct;

  const indexFile = path.join(direct, 'index.html');
  if (await exists(indexFile)) return indexFile;

  return null;
};

for (const document of documents.values()) {
  const baseUrl = new URL(document.route, siteOrigin);

  for (const reference of document.references) {
    if (/^(?:mailto:|tel:|sms:|data:|javascript:)/i.test(reference)) continue;

    let url;
    try {
      url = new URL(reference, baseUrl);
    } catch {
      errors.push(`${document.route}: invalid URL ${reference}`);
      continue;
    }

    if (url.origin !== siteOrigin) continue;

    const target = await resolveOutputTarget(url.pathname);
    if (!target) {
      errors.push(`${document.route}: missing target ${url.pathname}`);
      continue;
    }

    if (url.hash && target.endsWith('.html')) {
      const targetDocument = documents.get(target);
      const fragment = decodeURIComponent(url.hash.slice(1));
      if (targetDocument && !targetDocument.ids.has(fragment)) {
        errors.push(`${document.route}: missing anchor ${url.pathname}${url.hash}`);
      }
    }
  }
}

const home = documents.get(path.join(outputDirectory, 'index.html'));
const worldCanvases = findNodes(home?.tree,node=>hasAttribute(node,'data-world-canvas'));
if (worldCanvases.length!==1) errors.push('Homepage needs one shared miniature-world canvas');
if (findNodes(home?.tree,node=>hasAttribute(node,'data-cinematic-canvas')).length) errors.push('Obsolete film canvas remains on the homepage');
for (const beat of ['arrival','repair','reuse','systems']) {
  if (findNodes(home?.tree,node=>getAttribute(node,'data-world-beat')===beat).length!==1) errors.push(`Missing or duplicate world chapter: ${beat}`);
}
for (const zone of ['repair','reuse','systems']) {
  const details = findNodes(home?.tree,node=>getAttribute(node,'data-world-inspection')===zone);
  if (details.length!==1 || details[0].nodeName!=='details') errors.push(`World inspection must be a native disclosure: ${zone}`);
}
if (findNodes(home?.tree,node=>hasAttribute(node,'data-world-poster')).length!==1) errors.push('World needs an immediate static poster');
const servicePages = new Map([
  ['/tool-repair-hull/', 'repair'],
  ['/surplus-it-hull/', 'surplus']
]);
const contentRoutes = new Set([...servicePages.keys(), '/business-it-hull/', '/business/', '/personal/']);
for (const route of contentRoutes) {
  const document = documents.get(path.join(outputDirectory, route.slice(1), 'index.html'));
  if (!document || document.isNoIndex) errors.push(`Missing indexable content page ${route}`);
}
for (const reference of home?.references ?? []) {
  const url = new URL(reference, siteOrigin);
  if (url.origin === siteOrigin && url.pathname !== '/' && !path.extname(url.pathname) && !contentRoutes.has(url.pathname)) {
    errors.push(`Homepage navigation uses an unexpected content route: ${reference}`);
  }
}
for (const id of ['arrival', 'services', 'equipment', 'help', 'proof', 'background', 'contact', 'contact-options', 'verification', 'privacy', 'terms',
  'service-home', 'service-repair', 'service-business', 'service-ideas', 'service-ai-automation',
  'mixed-smart-home', 'touch-id-trace-repair', 'endpoint-transformation', 'business-it-recovery', 'display-management', 'experience-details']) {
  if (!home?.ids.has(id)) errors.push(`Homepage missing required journey destination #${id}`);
}

// Keep the enquiry a local message-preparation tool, with usable direct contact
// links when JavaScript is unavailable. These checks concern behaviour, not copy.
for (const document of [home, ...[...servicePages.keys()].map((route) => documents.get(path.join(outputDirectory, route.slice(1), 'index.html')))]) {
if (!document) { errors.push('Missing expected service enquiry page'); continue; }
const equipment = findNodes(document.tree, (node) => getAttribute(node, 'id') === 'equipment')[0];
const enquiryForms = findNodes(equipment, (node) => node.nodeName === 'form' && hasAttribute(node, 'data-equipment-form'));
if (enquiryForms.length !== 1) errors.push('Equipment enquiry must contain one message-preparation form');
for (const form of enquiryForms) {
  if (!hasHiddenAncestor(form)) errors.push('Equipment enquiry form must remain hidden until its script is ready');
  if (getAttribute(form, 'action')) errors.push('Equipment enquiry must not submit visitor information to a form endpoint');
  const labels = new Set(findNodes(form, (node) => node.nodeName === 'label')
    .map((node) => getAttribute(node, 'for')).filter(Boolean));
  const controls = findNodes(form, (node) => ['input', 'textarea', 'select', 'button'].includes(node.nodeName));
  for (const control of controls) {
    if (getAttribute(control, 'formaction')) errors.push('Equipment enquiry must not override the local form with a submission endpoint');
    if (control.nodeName === 'input' && getAttribute(control, 'type') === 'file') {
      errors.push('Equipment enquiry must not collect file uploads');
    }
    if (['button', 'submit', 'reset', 'hidden'].includes(getAttribute(control, 'type')) || control.nodeName === 'button') continue;
    let hasLabel = labels.has(getAttribute(control, 'id'));
    for (let ancestor = control.parentNode; ancestor && ancestor !== form; ancestor = ancestor.parentNode) {
      if (ancestor.nodeName === 'label') hasLabel = true;
    }
    if (!hasLabel) errors.push('Equipment enquiry field is missing an associated label');
  }

  const modes = controls.filter((node) => node.nodeName === 'input'
    && getAttribute(node, 'type') === 'radio' && getAttribute(node, 'name') === 'kind');
  const modeValues = new Set(modes.map((node) => getAttribute(node, 'value')));
  if (!modeValues.has('repair') || !modeValues.has('surplus')) {
    errors.push('Equipment enquiry must offer repair and surplus equipment options');
  }
  if (modes.filter((node) => hasAttribute(node, 'checked')).length !== 1) {
    errors.push('Equipment enquiry must have one default enquiry option');
  }
  if (servicePages.has(document.route)) {
    const selected = modes.find((node) => hasAttribute(node, 'checked'));
    if (!selected || getAttribute(selected, 'value') !== servicePages.get(document.route)) errors.push(`${document.route}: wrong default enquiry mode`);
  }
  for (const link of findNodes(document.tree, (node) => node.nodeName === 'a' && hasAttribute(node, 'data-enquiry-kind'))) {
    const destination = new URL(getAttribute(link, 'href') ?? '', new URL(document.route, siteOrigin));
    if (destination.origin !== siteOrigin || (destination.pathname !== '/' && !servicePages.has(destination.pathname)) || !['#equipment', '#equipment-compose'].includes(destination.hash)
      || !modeValues.has(getAttribute(link, 'data-enquiry-kind'))) {
      errors.push('Equipment enquiry shortcut has an unsupported option or destination');
    }
  }
}
const fallbackLinks = findNodes(equipment, (node) => node.nodeName === 'a' && !hasHiddenAncestor(node))
  .map((node) => getAttribute(node, 'href') ?? '');
if (!fallbackLinks.some((href) => href.startsWith('mailto:'))) errors.push('Equipment enquiry needs a direct email fallback');
if (!fallbackLinks.some((href) => href.startsWith('https://wa.me/'))) errors.push('Equipment enquiry needs a direct WhatsApp fallback');
}

const careerProfilePath = '/documents/jake-fieldhouse-career-profile.pdf';
const careerProfileLinks = findNodes(home?.tree, (node) => node.nodeName === 'a'
  && getAttribute(node, 'href') === careerProfilePath && hasAttribute(node, 'download') && !hasHiddenAncestor(node));
if (!careerProfileLinks.length) errors.push('Homepage needs an accessible career profile download');
const careerProfileFile = path.join(outputDirectory, careerProfilePath.slice(1));
if (await exists(careerProfileFile)) {
  const signature = (await readFile(careerProfileFile)).subarray(0, 5).toString('ascii');
  if (signature !== '%PDF-') errors.push('Career profile download is not a PDF document');
} else {
  errors.push('Missing career profile PDF');
}

for (const alias of ['e-waste', 'secure-data-disposal-hull']) {
  const document = documents.get(path.join(outputDirectory, alias, 'index.html'));
  if (document?.aliasDestination !== '/surplus-it-hull/') {
    errors.push(`/${alias}/ must lead to the equipment enquiry`);
  }
}

for (const file of outputFiles.filter((candidate) => candidate.endsWith('.css'))) {
  const source = await readFile(file, 'utf8');
  const references = [...source.matchAll(/url\((['"]?)(.*?)\1\)/g)].map((match) => match[2]);

  for (const reference of references) {
    if (!reference || reference.startsWith('data:')) continue;
    const url = new URL(reference, `${siteOrigin}/${path.relative(outputDirectory, file).replaceAll('\\', '/')}`);
    const target = await resolveOutputTarget(url.pathname);
    if (!target) errors.push(`${path.basename(file)}: missing asset ${url.pathname}`);
  }
}

if (outputFiles.some((file) => /(?:_planning|_private|_reference)/i.test(path.relative(outputDirectory, file)))) {
  errors.push('Private or reference material entered the build output');
}

for (const file of outputFiles) {
  const relative = path.relative(outputDirectory, file).replaceAll('\\', '/');
  if (/(?:^|\/)(?:jake-fieldhouse\.jpg|jake-bust-clean\.webp|jake-reveal-clean\.webp)$/i.test(relative)) {
    errors.push(`Rejected generated headshot entered the release: ${relative}`);
  }
  if (/^(?:motion\/|hardware\/|output\/)|\.(?:blend|glb|gltf|bin|fbx|map)$|^system-workstation\.png$/i.test(relative) && !worldAssets.has(relative)) {
    errors.push(`Parked source or 3D asset entered the release: ${relative}`);
  }
  if (/^cinematic\//.test(relative)) errors.push(`Obsolete film asset entered the world release: ${relative}`);
  if (/^world\//.test(relative) && !worldAssets.has(relative) && !['world/credits.txt','world/manifest.json'].includes(relative)) errors.push(`Unreviewed world asset: ${relative}`);
  if (/\.(?:js|css)$/.test(relative)) {
    const source = await readFile(file, 'utf8');
    if (/\/motion\/laptop-|data-system-canvas|\/__local-review\//.test(source)) {
      errors.push(`Parked presentation or private-media loader entered the release: ${relative}`);
    }
  }
}

let worldBytes=0;
let scriptBytes=0;
for (const file of await walk(path.join(outputDirectory,'_astro'))) {
  if (file.endsWith('.js')) scriptBytes+=gzipSync(await readFile(file),{level:9}).length;
}
if (scriptBytes>250000) errors.push('Combined compressed scripts exceed the 250 KB scene-script budget');
for (const record of worldManifest.files) {
  const asset=path.join(outputDirectory,'world',record.file);
  if (!(await exists(asset))) { errors.push(`Missing world asset: ${record.file}`); continue; }
  const bytes=await readFile(asset); worldBytes+=bytes.length;
  if (bytes.length!==record.bytes || createHash('sha256').update(bytes).digest('hex')!==record.sha256) errors.push(`World asset differs from reviewed manifest: ${record.file}`);
  if (record.file.endsWith('.webp') && bytes.length>200000) errors.push(`World still exceeds 200 KB: ${record.file}`);
}
if (worldBytes>8000000) errors.push('World assets exceed the 8 MB total budget');
if (worldManifest.files.filter(record=>['studio.gltf','studio.bin','occlusion.jpg'].includes(record.file)).reduce((n,record)=>n+record.bytes,0)>3000000) errors.push('Opening world exceeds the 3 MB scene budget');
const worldGltf=JSON.parse(await readFile(path.join(outputDirectory,'world/studio.gltf'),'utf8'));
for (const zone of ['foundation','repair','reuse','systems']) {
  if (!worldGltf.nodes.some(node=>node.extras?.zone===zone)) errors.push(`Missing authored scene area: ${zone}`);
}
for (const resource of [...(worldGltf.buffers??[]),...(worldGltf.images??[])]) {
  const url=new URL(resource.uri,siteOrigin+'/world/studio.gltf');
  if (url.origin!==siteOrigin || !worldAssets.has(url.pathname.slice(1))) errors.push(`Unapproved glTF resource: ${resource.uri}`);
}
if (worldGltf.images?.some(image=>image.bufferView!==undefined)) errors.push('World textures must not require blob URLs under the production CSP');

if (await exists(path.join(outputDirectory, 'og-image.svg'))) {
  errors.push('Obsolete SVG social image entered the build output');
}

for (const requiredFile of [
  'CNAME',
  'llms.txt',
  'robots.txt',
  'sitemap.xml',
  '.well-known/security.txt'
]) {
  if (!(await exists(path.join(outputDirectory, requiredFile)))) {
    errors.push(`Missing release file ${requiredFile}`);
  }
}

const sitemapFile = path.join(outputDirectory, 'sitemap.xml');
if (await exists(sitemapFile)) {
  const sitemap = await readFile(sitemapFile, 'utf8');
  const sitemapUrls = [...sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((match) => match[1]);
  const indexedUrls = new Set([...documents.values()].filter((document) => !document.isNoIndex)
    .map((document) => new URL(document.route, siteOrigin).href));
  if (new Set(sitemapUrls).size !== sitemapUrls.length) errors.push('Sitemap contains duplicate URLs');
  for (const url of indexedUrls) {
    if (!sitemapUrls.includes(url)) errors.push(`Sitemap is missing indexable content page ${url}`);
  }
  for (const url of sitemapUrls) {
    if (!indexedUrls.has(url)) errors.push(`Sitemap includes a missing, noncanonical or noindex page ${url}`);
  }
}

const llmsSource = await readFile(path.join(outputDirectory, 'llms.txt'), 'utf8');
if (!/^#\s+\S/m.test(llmsSource) || !/\[[^\]]+\]\(https:\/\/[^)]+\)/.test(llmsSource)) {
  errors.push('llms.txt must contain an H1 and at least one HTTPS Markdown link');
}

const workerSource = await readFile(path.resolve('cloudflare/worker.js'), 'utf8');
try {
  const worker = await import(pathToFileURL(path.resolve('cloudflare/worker.js')).href);
  if (typeof worker.default?.fetch !== 'function') errors.push('Cloudflare worker must export a fetch handler');
} catch (error) {
  errors.push(`Cloudflare worker is not valid JavaScript: ${error.message}`);
}
for (const hash of inlineScriptHashes) {
  if (!workerSource.includes(`'sha256-${hash}'`)) {
    errors.push(`Cloudflare CSP is missing the inline script hash sha256-${hash}`);
  }
}

if (errors.length > 0) {
  console.error(errors.map((error) => `- ${error}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Verified ${htmlFiles.length} pages and ${outputFiles.length} output files.`);
}
