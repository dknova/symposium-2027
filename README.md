# Symposium 2027

Open `src/index.html` in a browser (no server needed; Three.js loads from a CDN).
`dist/symposium-2027.html` is the same site as one self-contained file.

Responsive: nav compacts below 1340px and collapses to a menu at 1080px; layouts reflow at 1180/980/900/760/620/560/380px, plus touch and landscape rules in `css/responsive.css`.

Editing: change the partials in `src/components/`, then run `python3 build.py` to rebuild `src/index.html`.

- `js/core`: renderer, scene, camera, cleanup
- `js/timer`: countdown (set the event date here) and optional live feed
- `js/scroll`: scroll progress and the CFP timeline dates
- `js/hero`: procedural paper globe with collaboration arcs, orbit rings, particles, hero loop
- `components/sections/reg.html` + the "Registration: delegate passes" blocks at the end of `css/base.css`: selectable delegate badges (the button label updates on click) with scroll-triggered lanyard drop-in, idle sway, shine, stamp, barcode scan and drifting glow (all disabled under reduced motion)
- `js/ui/speakers.js`: three keynote WebGL scenes (AI core, planet, molecule), procedural, no image assets
- `js/ui/publications.js`: pinned WebGL publications scene; stage 4 is the digital archive scan (digitized papers, index counter, search bar)

Build: `python3 build.py` rewrites `src/index.html` and `dist/symposium-2027.html`.
- `js/ui/mic.js`: procedural vintage microphone, shown in the hero row at the start of the Call for Papers section (Three.js, no image assets). Click it to flip the ON/OFF switch; styles are at the end of `css/timeline.css`
- `components/navigation/nav.html` + `css/navigation.css`: floating glass-pill navbar. A gold spotlight follows the active section (scroll-spy) and hovered link, a thin bar shows page progress, and a menu button opens a dropdown on phones

Theme: lavender/teal gradients. In light mode the colored sections use pastel gradients with dark text (blocks at the end of `css/base.css`); dark mode keeps flat dark colors.
