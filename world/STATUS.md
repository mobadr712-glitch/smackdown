# Smackdown World (/world/) - feature status and bug list

Not user-facing. Updated 2026-11-30 04:50 (Cairo). Tests so far: headless Chrome, 384x832 portrait, software WebGL. No real phone test yet.

## IMPLEMENTED AND TESTED (headless only)
- Painted 2.5D sprites for 6 fighters: idle, punch, kick, hit, wide knockdown. Chroma key in browser, shared baseline.
- Quick Match setup (fighter/opponent/arena/normal-hardcore), every fighter tested as opponent.
- Joystick (and WASD/arrows) movement, acceleration, collision between fighters, facing flip.
- Combat frame data (startup/active/recovery), range/lane hit checks, whiff, hit stun, knockback, block (20% damage), combo cancel after a hit.
- CPU personalities per fighter (speed, aggression, reaction, block, counter, move preference).
- Stamina and exhaustion (slower, slower startup, -20% damage, enemy bar, red warning).
- Hardcore runs to the result screen. Career runs chapter 1 to victory and into chapter 2.

## IMPLEMENTED, NOT FULLY TESTED
- 5 AI difficulties (behavior only): one idle test per end, no long fights per level, no phone test.
- Career difficulty by chapter (2..5): not played through.
- Player losing with the new combat and wide knockdown: not run.

## PARTIAL
- Block pose: procedural (crouch, lean, tint) from the idle frame, no painted block.
- Hardcore: only +30% CPU damage and the career flag.
- Throw/slam/grab: damage and timing exist, visuals reuse punch/hit frames.

## NOT IMPLEMENTED
- Camera orbit/follow/zoom, 360 camera.
- Pinfall/referee/kick-out, submissions, reversals, finisher meter, ground combat, rules engine, attributes and styles.
- Match types other than singles (tag, ladder, cage etc. are not planned: engine has two fighters on a plane).
- Career "Road to Immortality": 8 chapters, branching, XP/popularity/money, 5 titles, endings, versioned save.
- Arena backdrops (art received, not wired) and crowd layer.
- Audio: no sound or music exists in /world/. No user audio clips found.
- Graphics presets (low/med/high), Capacitor Android/iOS prep.

## BLOCKED BY MISSING ASSET OR TOOL
- Named wrestling moves, walk/run cycles, grapple/pin/submission poses, top rope: need ~96 painted frames (16 per fighter), spec sent to the artist agent.
- Music: needs his own clips or generated audio.
- APK/IPA: needs Android Studio/Xcode on his machine; nothing is built or claimed.

## KNOWN LIMITATIONS
- Everything is billboards over a 3D ring: no skeletal animation, ragdoll or real 3D wrestler models.
- Save is localStorage on the phone only.

## BUG LIST
- Flag emoji beside arena name shows as a box in the test browser (phone unverified).
- A 404 for one resource appears in the console on every load (not identified, likely favicon, no visible effect).
- Opponent knocked into far corner by a slam can sit out of reach for a couple of seconds (tuning).
- Hit-stop and screen shake not added yet.
