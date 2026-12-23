# LILY.EXE

1. Extract this archive. Upload its contents to the root of a GitHub repository on main. Keep index.html at the root.
2. In Settings > Pages select Deploy from a branch, main and / (root). Save.
3. Open the published HTTPS address. Customize the flower and optionally add a message. Generate Link, preview, then copy and send. Links created by opening a local file stay local.
4. For richer previews, change the og:image value in index.html from preview.png to the full published HTTPS URL of preview.png. Instagram chooses whether a preview appears. The animation runs on the website.

No build step or backend. The link fragment stores the bouquet and note in readable encoded form. Anyone with the link can read it. Avoid secrets. Keep the published path stable for existing links.

Motion (motion.dev) loads from jsDelivr. A requestAnimationFrame fallback runs if the library fails to load. Sound is optional. Reduced-motion preferences show the full bloom immediately.

Files: index.html for markup, style.css for terminal styling, flower.js for the artwork and app.js for controls, animation and link encoding.
