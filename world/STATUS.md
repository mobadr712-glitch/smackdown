# Smackdown World (/world/) - feature status and bug list

Not user-facing. Updated 2026-11-30 18:07 (Cairo). Status words: PASS (works, tested headless), PARTIAL, FAIL, BLOCKED, NOT IMPLEMENTED. No item is PASS on a real phone yet. Tests so far: headless Chrome, 384x832 portrait, software WebGL. No real phone test yet.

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
- Slam/grab: painted grab, throw1 and throw3 poses wired (PASS headless, Ramses vs Raiden viewed only). Throw is a lunge plus the lean pose, no real lift/body-slam animation.
- Settings (PASS headless): difficulty, joystick size/side, camera flashes, graphics low/high (pixel-ratio cap, fps gain not measured), music on/mute and volume, reset save. No language, camera or SFX options exist, so none are shown.
- Music (PARTIAL): 3 original Web Audio synth loops (menu, match, victory) built from oscillators and noise drums. Plays after first tap. Simple synth quality; real listening quality NOT judged. No sound effects.
- Arenas (PASS headless): 5 painted backdrops behind the ring, simple camera-flash dots as crowd. Static paintings, no animated crowd.
- Walk cycle (PASS headless): 2 painted walk frames alternate while moving, all 6 fighters.

## NOT IMPLEMENTED
- Camera orbit/follow/zoom, 360 camera.
- Pinfall/referee/kick-out, submissions, reversals, finisher meter, ground combat, rules engine, attributes and styles.
- Match types other than singles (tag, ladder, cage etc. are not planned: engine has two fighters on a plane).
- Career "Road to Immortality": 8 chapters, branching, XP/popularity/money, 5 titles, endings, versioned save.
- Knockdown/get-up mechanic (getup1/getup2 frames received, not wired), pin poses, finisher poses, climb/perch/dive: no such moves exist yet, frames unused.
- Sound effects. Language option.
- Graphics presets beyond low/high, Capacitor Android/iOS prep.

## BLOCKED BY MISSING ASSET OR TOOL
- Poses received (96). Weak: perch (stance, not a turnbuckle), getup2 (kneel-rise), pin_top (crouch), climb (no ropes). Not used until the moves exist.
- APK/IPA: needs Android Studio/Xcode on his machine; nothing is built or claimed.

## KNOWN LIMITATIONS
- Everything is billboards over a 3D ring: no skeletal animation, ragdoll or real 3D wrestler models.
- Save is localStorage on the phone only.

## BUG LIST
- Flag emoji beside arena name shows as a box in the test browser (phone unverified).
- A 404 for one resource appears in the console on every load (not identified, likely favicon, no visible effect).
- Opponent knocked into far corner by a slam can sit out of reach for a couple of seconds (tuning).
- Hit-stop and screen shake not added yet.
