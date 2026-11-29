# Development update: Wrestler Roster & Character Creator

This update is applied only to the `dev/` application. The root `index.html`, root `data.js`, and `wrestling-3d/` were not changed.

## Added
- In-game **المصارعين** button opens the character creator from the main menu.
- Create, edit, duplicate, and delete custom wrestlers.
- Maximum local roster: 12 wrestlers (the original 8 plus up to 4 custom wrestlers).
- Validation for names, colors, stat ranges, IDs, and local GLB path strings.
- Draft editing: closing/canceling a new wrestler does not add it to the saved roster.
- Local persistence using the existing `wrestling_3d_custom_roster_v1` key.
- Wins/losses tracking after matches.
- Responsive editor layout for mobile and desktop.
- Custom wrestlers are included in landscape, portrait, and online character selection.
- Online selection exchanges selected wrestler profile data so players with different local roster ordering can still use the selected characters.
- Strength, speed, and toughness feed the existing combat multipliers; technical affects pin kick-out difficulty; charisma affects taunt meter gain.
- User-controlled character names are rendered with DOM `textContent` rather than interpolated into option/card HTML.

## Important current limitations
- The current 3D renderer uses the shared `brute.glb` rig. The optional GLB path is validated and saved, but it is **not yet loaded as an individual wrestler model**.
- Character portraits currently reuse the game's existing portrait images; custom portrait upload is not implemented.
- The project is plain JavaScript/HTML and does not include `package.json`, Vite, or a TypeScript build pipeline. Do not run the Vite deployment commands against this uploaded snapshot without first adding and configuring that toolchain.
- Full browser playtesting was not completed in this environment. All JavaScript files under `dev/js/` passed `node --check`, and every local asset reference in `dev/index.html` resolves.

## Modified development files
- `dev/index.html`
- `dev/style.css`
- `dev/js/roster.js` (new)
- `dev/js/fighter.js`
- `dev/js/grapple.js`
- `dev/js/render.js`
- `dev/js/portrait.js`
- `dev/js/net.js`
