import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const publicDirectory = path.resolve('public');
await mkdir(publicDirectory, { recursive: true });

const socialCard = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#050605"/>
    <rect x="68" y="58" width="36" height="36" fill="#f1f0e9"/>
    <text x="77" y="83" fill="#030303" font-family="Arial, sans-serif" font-size="15" font-weight="700">JF</text>
    <text x="122" y="82" fill="#b4b3ac" font-family="Arial, sans-serif" font-size="18">IT engineer &amp; independent consultant</text>
    <text x="1132" y="82" fill="#81817d" font-family="Arial, sans-serif" font-size="18" text-anchor="end">Hull, UK</text>
    <text x="68" y="266" fill="#f4f4f2" font-family="Arial, sans-serif" font-size="136" font-weight="700">Jake</text>
    <text x="68" y="397" fill="#f1f0e9" font-family="Arial, sans-serif" font-size="136" font-weight="700">Fieldhouse<tspan fill="#e38756">.</tspan></text>
    <text x="72" y="466" fill="#f1f0e9" font-family="Arial, sans-serif" font-size="29">I build, repair and connect technology.</text>
    <line x1="68" y1="550" x2="1132" y2="550" stroke="#f1f0e9" stroke-opacity="0.2"/>
    <text x="68" y="590" fill="#b4b3ac" font-family="Arial, sans-serif" font-size="18">jakefieldhouse.co.uk</text>
    <text x="1132" y="590" fill="#b4b3ac" font-family="Arial, sans-serif" font-size="18" text-anchor="end">IT engineering · Electronics · Software</text>
  </svg>
`;

await sharp(Buffer.from(socialCard))
  .png({ compressionLevel: 9, adaptiveFiltering: true })
  .toFile(path.join(publicDirectory, 'og-image.png'));

for (const service of [
  { file: 'og-tool-repair.png', first: 'Tool &amp; electronics', second: 'repair in Hull.', detail: 'Send the make, model and fault. Let’s find the next step.' },
  { file: 'og-surplus-it.png', first: 'Working equipment', second: 'reuse in Hull.', detail: 'Send a list of working equipment or ask about repurposing.' },
  { file: 'og-business-it.png', first: 'Business IT that', second: 'works for you.', detail: 'Inherited systems, everyday problems and planned improvements.' }
]) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#050605"/>
    <rect x="68" y="58" width="36" height="36" fill="#f1f0e9"/>
    <text x="77" y="83" fill="#050605" font-family="Arial, sans-serif" font-size="15" font-weight="700">JF</text>
    <text x="123" y="83" fill="#f1f0e9" font-family="Arial, sans-serif" font-size="22">Jake Fieldhouse</text>
    <text x="1132" y="83" fill="#b4b3ac" font-family="Arial, sans-serif" font-size="18" text-anchor="end">Hull &amp; East Yorkshire</text>
    <text x="68" y="270" fill="#f1f0e9" font-family="Arial, sans-serif" font-size="92" letter-spacing="-4">${service.first}</text>
    <text x="68" y="374" fill="#e38756" font-family="Arial, sans-serif" font-size="92" letter-spacing="-4">${service.second}</text>
    <text x="72" y="447" fill="#b4b3ac" font-family="Arial, sans-serif" font-size="26">${service.detail}</text>
    <line x1="68" y1="550" x2="1132" y2="550" stroke="#f1f0e9" stroke-opacity="0.2"/>
    <text x="68" y="590" fill="#b4b3ac" font-family="Arial, sans-serif" font-size="18">jakefieldhouse.co.uk</text>
    <text x="1132" y="590" fill="#f1f0e9" font-family="Arial, sans-serif" font-size="18" text-anchor="end">Practical help. Direct contact.</text>
  </svg>`;
  await sharp(Buffer.from(svg)).png({compressionLevel:9}).toFile(path.join(publicDirectory, service.file));
}

if (!process.argv.includes('--social-only')) {
  await sharp(path.join(publicDirectory, 'favicon.svg')).resize(180, 180)
    .png({ compressionLevel: 9, adaptiveFiltering: true }).toFile(path.join(publicDirectory, 'apple-touch-icon.png'));
  // Package the same JF mark for browsers that request the legacy ICO format.
  const png = await sharp(path.join(publicDirectory, 'favicon.svg')).resize(32, 32).png().toBuffer();
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
  header[6] = 32; header[7] = 32;
  header.writeUInt16LE(1, 10); header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14); header.writeUInt32LE(22, 18);
  await writeFile(path.join(publicDirectory, 'favicon.ico'), Buffer.concat([header, png]));
}
