# Jake Fieldhouse

Public site for [jakefieldhouse.co.uk](https://jakefieldhouse.co.uk/).

Jake's professional showcase: IT engineering, electronics, infrastructure and software, spanning enterprise work and independent consulting. Independent income and employment opportunities have equal priority. Repair, reuse and practical hardware work connect the commercial offer to the experience behind it.

Built as a static Astro site with native scrolling, expandable work stories, career history and direct contact. A miniature technical world connects repair, reuse and systems work on the homepage. Independent income and employment opportunities have equal importance, with optional business/personal hubs and three focused service pages. Three.js progressively adds camera movement and object exploration; the complete content and enquiry routes work without WebGL, animation or JavaScript. Fonts and assets are self-hosted; there is no client-side analytics service.

## Local Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run verify
```

This type-checks the Astro project, builds the static site and validates the generated output. It does not publish anything. Production deployment remains a separate, deliberate release action.

## Pages and enquiries

The homepage runs from introduction through a brief hardware study to work, experience, services, equipment enquiry and contact, followed by verification and legal details. Work and Contact remain directly accessible. Optional audience links are Business & trades (`/business/`), Home & personal (`/personal/`) and Career & CV (the homepage career record). Independent service shortcuts cover reuse of working equipment, repairs and business IT.

The header's Services link lands directly on those task choices. On the repair and surplus pages, practical questions and recurring-work information precede the closing enquiry; direct contact remains available in the hero and sticky navigation.

The business and personal hubs use the same service and enquiry routes. The working-equipment page is limited to repurposing and offers of suitable equipment for a known direct use. It does not accept waste or offer collection for disposal, recycling, data destruction or certification. Unverified or historical certificate PDFs are held outside the public build. The enquiry composer prepares email and WhatsApp drafts without submitting or storing visitor messages.

The homepage gives Repairs & reuse and Experience & CV equally direct access. Repair and unwanted equipment have equal lead prominence; business IT, hardware projects and other technical challenges follow. The career section links to three relevant outcomes and the downloadable profile. Hardware enquiries carry the equipment, intended change and constraints into the contact draft; the repair page also supplies direct email and WhatsApp links without JavaScript.

Concise STAR records expand inline, visible case-specific actions lead to relevant enquiries, and the career profile is available as a PDF. The work index follows the featured collection; secondary proof references must point to published, featured stories or visible career outcomes. Cross-page transitions run only when the visitor has not requested reduced motion.

Legacy page URLs remain compatibility redirects, preserving recognised fragments and contact context. Essential content, direct contact and native disclosures remain available without JavaScript. The generated headshot and unapproved field photographs are excluded from the public site.

`npm run verify` checks internal destinations, required anchors, duplicate IDs, page metadata, permitted routes, enquiry markup, CSP script hashes and the security worker's syntax. Astro emits external stylesheets; the validator rejects inline CSS blocked by the production policy. It also checks the world's native inspection disclosures, scene areas, asset hashes, self-hosted dependencies and payload limits. Only manifest-listed runtime geometry can enter the build; private review media, raw Blender scenes, retired film assets and the rejected headshot remain excluded.

## Miniature world

The original Blender scene contains a repair bench, reuse equipment and a systems desk on one connected plinth. It is an illustrative setting, not a depiction of real premises or OEM CAD. All geometry was authored for the site; no private work photographs or third-party models are used. The documented cases remain the evidence for the work.

`MiniatureWorld.astro` supplies an immediate still and the optional canvas. `miniature-world.ts` handles native section measurements, inspection history, focus and motion preferences; `world-renderer.ts` is loaded separately when the studio comes into view. Scrolling follows a short sequence of camera positions without intercepting wheel or touch input. Objects open the same native disclosures that keyboard and static-view users can reach. The renderer stops when settled, paused, offscreen or hidden.

The interactive studio starts automatically. With reduced motion, it uses still camera angles without animated transitions. Data Saver starts with lightweight stills and an optional Load 3D studio control. Unsupported graphics, context loss or loading failure retain the static view. Text, work stories and enquiries have no rendering dependency. Mobile uses its own composition and camera-distance adjustment. No sound, driving controls or free orbit are required.

`npm run world:build` runs `motion/blender/build_miniature_world.py` in Blender 5.2 and then `scripts/prepare-world.mjs`. The source builds bevelled geometry, merges meshes by scene area/material, bakes a shared contact-occlusion atlas, exports separate glTF/binary assets and renders five stills from the same scene. Preparation creates WebP stills, the small external occlusion texture, a content revision and the hashed `public/world/manifest.json`. The existing CSP is retained: there are no embedded image blobs, remote models or decoder workers.

Editable scenes and raw renders remain private. Review source/geometry and the actual in-page result after changes. The exported scene and occlusion texture total about 1.84 MB before transfer compression; each still is below 200 KB. The verifier enforces the 3 MB scene budget and a stricter 250 KB gzip limit across all generated scripts. Performance targets are not physical-device certification. The previous film and its source are retained privately as a comparison baseline and are not requested by the new experience. Build and render commands do not publish.

## Hosting

The release workflow verifies the static build before uploading `dist` to GitHub Pages. The repository's Pages custom domain must match `jakefieldhouse.co.uk`; the `CNAME` file alone does not configure an Actions-based deployment. Cloudflare provides DNS and the existing `security-headers` worker. Its origin connection uses Full (strict) TLS and requires a valid GitHub certificate for the custom domain.

The public build contains diagrams in place of unapproved field photographs. Only approved derivatives belong in `public`; source archives and planning material stay outside the published repository.

## License

All rights reserved except the third-party libraries identified in their accompanying licences and `public/world/credits.txt`. This repository is intended for transparency, portfolio review and audit purposes.
