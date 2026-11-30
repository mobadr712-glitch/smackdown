# Smackdown World (/world/) - feature status and bug list

Not user-facing. Updated 2026-12-01 01:20 (Cairo). Status words: PASS (works, tested headless), PARTIAL, FAIL, BLOCKED, NOT IMPLEMENTED. No item is PASS on a real phone yet. Tests so far: headless Chrome, 384x832 portrait, software WebGL. No real phone test yet.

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
- Knockdown, get-up, pin, kick-out (PASS headless, forced states): slam, some grabs and some low-HP hits knock down; painted getup1, pin_top, pin_under poses; 3-count pin with CPU kick-out rolls or player button mashing; pinfall ends the match. Not run as a natural full fight. pin_top is a lean-over, no referee, count shown only in the message bar.
- Finisher meter (PASS headless, live): fills on hits, READY at 100, SLAM turns into the painted fin1-fin3 finisher with knockdown; CPU uses it. Meter is text only, no bar.
- Reversals (PASS headless): block within ~0.22 s of the hit staggers the attacker; CPU can do it at a low rate. Timing not tuned on a phone.
- Camera (PARTIAL): FOLLOW/WIDE/FIXED modes and screen shake/finisher zoom, saved in Settings. FOLLOW verified live, WIDE/FIXED only saved-setting checked. No orbit, no replays, no 360.
- Walk cycle (PASS headless): 2 painted walk frames alternate while moving, all 6 fighters.

## NOT IMPLEMENTED
- Camera orbit, 360 camera, replay cameras.
- Referee, submissions (no submission poses exist), ground combat, rules engine, attributes and styles.
- Match types other than singles (tag, ladder, cage etc. are not planned: engine has two fighters on a plane).
- Career "Road to Immortality": 8 chapters, branching, XP/popularity/money, 5 titles, endings, versioned save.
- getup2, climb, perch, dive frames received but unused (no such moves exist; perch/climb/getup2 are weak).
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

## Career C1 and C2 (updated 1:38 AM)
- C1 save v2 (versioned, backup, checksum, v1 migration) and Profile screen: PASS (headless).
- C2 animated story cutscenes, chapters 1-5 (Giza, Mumbai, New York betrayal, Tokyo, London): PASS headless. Painted fighter poses slide on the arena backdrop, hit recoil, flash, screen shake, zoom, synth stings, one Egyptian-Arabic caption per beat, Skip button, then 2 in-scene action choices that change alignment, popularity, reputation, money and rivals (saved once, no repeat).
- Motion pass (1:45 AM): continuous walk cycling with bob, run-ups and lunges (grab > throw > punch poses), knockdown fly with blur and rotation then lying pose, speed lines, impact burst, hit slow-mo, camera zoom/pan with background parallax, hard cuts between 2-3 shots, crowd flash dots. Each scene is about 8-12 s.
- Interactive: each scene has a timed prompt (tap to dodge/block, or mash to stand up in chapter 3). Success makes the next opponent start the match at 88% health; failure starts the player at 88%. Then 2 choices change what plays next. PASS headless (carry confirmed in the fight start state and HUD).
- Limits: poses are swapped and slid, not rigged animation; no generated video. No voice, no video. Sounds are synth stings. Not tested on a real phone. Arabic copy needs the owner's judgement.
- C3 three endings (Hero if alignment >= 20, Villain if <= -20, else Legend): animated final cutscene after winning the chapter-5 final with its objective; awards the 'World Champion' title; shown once, saved: PASS headless (all 3 forced by setting alignment; the real final match win path was not played end to end).
- C4 more titles (5 championships), contracts and economy: NOT IMPLEMENTED yet.
