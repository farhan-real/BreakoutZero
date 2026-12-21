# Breakout Zero

Breakout Zero is a browser-based brick breaker inspired by Breakout 71. You break pixel-art stages, catch bouncing coins, chase medals, and build strange combinations out of 156 upgrades between levels. It installs as an offline web app, works on desktop and mobile in portrait or landscape, and needs no account or external downloads.

Play it at [breakoutzero.pages.dev](https://breakoutzero.pages.dev/).

## How a Run Works

A normal run lasts 10 stages (longer with Overtime, or endless with Endless zen). Stages get picked randomly from every enabled level, with one gentle rule at the start: the game pulls a small sample of lighter, more open stages and puts the three easiest ones in slots 1 through 3 while skipping whatever level you just saw.

Every brick drops bouncing coins equal to your current combo (times any coin multipliers). You build your combo by following the rules of the upgrades you picked, and you keep it alive by avoiding misses and hazards.

A shot counts as a miss if the ball hits the top wall without touching a brick and comes back to or drops past your paddle while bricks are still left. When you hold Forgiving, your first few misses per stage get ignored and do not count against your accuracy medal. Once the last brick breaks, combo resets stop triggering and a 5-second timer lets you scoop up leftover coins. If every coin drops past the bottom edge early (and no float or magnet upgrade is keeping them in play), that timer trims itself down to 0.9 seconds so you do not sit waiting.

Runs autosave between stages, and your score saves every second during active play so a closed tab never wipes out a new best score. When Confirm before leaving is turned on (the default), trying to restart, play a separate stage past Stage 1, or close the shop asks before discarding your active run.

## Medals and the Upgrade Shop

After each stage, three medals grade how cleanly you cleared it. You always start with 1 pick from 6 choices, and each medal adds more picks and wider drafts (up to 4 picks from 18 or more options).

| Medal | Gold | Silver | Reward |
| --- | --- | --- | --- |
| Speed | Under 25s | Under 35s | Gold: +1 pick, +4 choices |
| Coins | Over 98% | Over 90% | Silver: +1 pick, +2 choices |
| Accuracy | 0 misses | Under 3 misses | None: no bonus |

The shop uses weighted odds to shape each draft without replacement:

- Base weight starts at `((3 + owned bonus) × Lucky shop boost × Favorite boost) / (1 + times offered this run + conflicts × 1.5)`.
- Already holding an upgrade adds +1 total to its weight (not per level), so owned upgrades get a slight bump without crowding out new picks.
- Synergies do not raise odds on their own; unowned synergy cards still show a Synergy tag, and Lucky shop boosts them by +50% per level.
- Prerequisites only unlock upgrades into the pool and do not add extra weight.
- Favorite boost (in Settings > Controls & Audio: Off, Small, or Big; default Small) boosts upgrades you have picked at least 6 times at a 45% pick rate or higher. Small scales from 1.15x at 45% up to 1.5x at 100%; Big scales from 1.4x at 45% up to 2.5x at 100%.
- Each time an upgrade was already offered in the current run adds +1 to the divisor so drafts stay varied, and each owned conflict adds +1.5 to the divisor for unowned choices.
- Endless zen drops to 0.25x weight until you own at least 3 upgrades. Overtime gets a 1.6x boost from Stage 7 onward when Endless zen is not active.
- The first 30% of draft slots (at least 1 slot) multiply Boosters and Combo upgrades by 1.4x, the middle slots multiply them by 0.7x, and the last 30% of slots (at least 1 slot when 2 or more choices are shown) draw uniformly at random from the full eligible pool before weighted slots run, ignoring every weight, bonus, penalty, and setting.

Shop layout and controls:

- Click or tap anywhere on a draft card to pick or upgrade it immediately. Each card also has an Info button that opens its detail view (with a pick button inside too).
- Cards that unlock a special level-up effect carry a `Lv X special` badge. Other tags mark Level up, High risk, Combo, Synergy, and Favorite.
- With Sort shop by favorites turned on, drawn cards sort by your lifetime pick rate (`picked / shown`, counting first-time unowned offers once per run). Upgrades picked at least 6 times at a 45% rate or higher get a Favorite badge.
- You get 1 reroll at the start of a run, and Extra rerolls or Bonus reroll can add more. Rerolls pick completely at random from every eligible upgrade, ignoring weights, owned bonuses, Lucky shop, Favorite boost, conflicts, prior offers, and category weighting.
- Closing the shop (or pressing Esc) acts as Discard run and asks for confirmation when Confirm before leaving is enabled.
- Tapping any card in Equipped Upgrades opens that upgrade's detail view inside the shop.
- When Foresight is active, the shop shows pixel-art thumbnails of your next 5 upcoming stages.

## 156 Upgrades

The upgrade pool splits into nine groups, with 91 synergy pairs, 21 conflict pairs, 8 prerequisite links, and 18 upgrades that gain special effects at higher levels.

| Category | Count | Focus |
| --- | --- | --- |
| Combo | 30 | Play rules, streaks, zones, directional hits, and reset conditions |
| Coins | 26 | Coin gravity, magnets, catching, spawns, and value bonuses |
| Ball & Arena | 26 | Ball flight, gravity, wind, walls, portals, paddle kick, and time dilation |
| Boosters | 16 | Combo floors, carryover, growth multipliers, loss payoffs, and risk tradeoffs |
| Bombs & Bolts | 15 | Bombs, explosions, aftershocks, lasers, lightning, shockwaves, mortars, and cross blasts |
| Bricks & Color | 14 | Color painting, rainbow cycling, steel changes, brick HP, armor, and respawns |
| Paddle & Safety | 13 | Paddle size, multiball, split shot, extra lives, floor bounces, forgiving saves, and auto-finish |
| Pierce | 8 | Piercing charges, directional brick-face drills, and wall refills |
| Run & Shop | 8 | Shop choices, rerolls, synergy odds, level count, cap raises, foresight, and endless zen |

You can start a run with a random pick from the 20 classic starters, a random pick from all 156 upgrades, or any specific upgrade you choose. Piercing is pinned at the top of the starter picker as the recommended option. If a chosen starter needs another upgrade to function, that prerequisite gets granted automatically at the start of the run.

Inside the Upgrades library, search checks names, summaries, short descriptions, and long descriptions. List rows stay clean without inline pick stats or milestone text, while you can sort by Default, Pick Rate, Most Picked, or Name. Opening any upgrade shows a detail page with:

- A live animated mini-preview (turning on prerequisite perks automatically if needed, with a small note when it does).
- A full description, rules and notes, and a per-level table marking your Current level, Next level, and extra Overclock rows (including higher special rows such as Foresight Lv 3).
- Lifetime shop stats (Picked, Offered, and Pick Rate, counting each upgrade once per run on your first unowned offer and pick).
- Clickable prerequisite, synergy, and conflict chips, Prev/Next navigation, starter selection, and an include/exclude toggle (keeping at least 12 active).

A few level-up milestones change how an upgrade plays, beyond raising numbers:

- No left wall, No right wall, and Low ceiling remove their walls completely at level 2, letting balls and coins fly off screen.
- Wrap sides and Wrap up begin warping coins as well as balls at level 2.
- Side lasers switch from a single bolt to twin edge bolts with a 2.0s cooldown at level 2.
- Foresight turns bricks into hollow outlines at level 2 so you can see balls and coins behind them, and draws live direction lines on every ball at level 3.
- Shockwave triggers every 16 breaks at level 2 (down from 20) and nudges nearby coins toward your paddle.
- Still hands makes your paddle pass-through for balls as well as coins at level 2 and above while moving (150 ms, +100 ms per extra stack).

## Physics and Game Feel

Balls move smoothly across an evenly proportioned square brick grid, with extra collision checks during fast motion so balls never slip through thin brick corners or the paddle even at low frame rates. A small vertical-angle guard keeps balls from getting trapped bouncing side to side forever. The paddle top is drawn as a smooth quadratic curve that matches its bounce angle (`atan(offset)`), dipping concave when Concave paddle is active. Your starting launch automatically tilts toward the safe side when directional or lava perks are active, and launches straight up with Concave paddle. On color-matching perks, your ball spawns painted to a color that actually exists on the board.

Coins act like physical discs that bounce and roll:

- When a brick breaks, coins burst out from inside its bounds and pick up momentum and scatter from the ball hit.
- Coins spin based on how fast they scrape against walls and bricks on each bounce.
- Flat rooftops act as one smooth surface so coins roll cleanly across neighboring bricks without catching on invisible seams between them.
- Coins settle on intact ledges, tilt slowly off open corners, tumble down gaps, and fall immediately when the brick underneath breaks.
- Explosions kick coins outward (or yank them inward with Vacuum blast).
- Fast coins run extra collision checks so they never tunnel straight through intact bricks on slower devices.

Small visual and sound touches give hits weight:

- A soft background-colored halo fades in behind each ball when coins crowd the screen so you never lose track of it.
- Your current combo sits directly on the paddle with a small gold coin dot, dimming when you are at your base multiplier.
- The paddle flashes gold on coin catches and bounces down slightly when deflecting a ball.
- Spare extra-life bars sit underneath the paddle and dim during multiball to show they only protect your final ball.
- Broken bricks burst into shards scaled to your combo count, and multi-hit bricks show progressive cracks plus a brief white flash when chipped.
- Catching a coin sends a flying spark curving up toward the score pill and flashes the pill gold.
- Coins falling past the bottom edge kick up a tiny splash of sparks.
- Combo popup numbers grow slightly larger and stay up longer on big jumps, with thick outlines so they stay readable over bright colors.
- Dashed tether curves link your paddle to any ball actively pulled by Updraft guide or Return pull.
- A minimal scanline glitch style flickers across breaking bricks, ball rims, paddle edges, spinning coins (with 1 px and 2 px tears across up to 6 coins at a time), lightning arcs, lasers, miss trails, and popup text. You can turn it off with Clean visuals for a flat look.
- Missed shots leave a fading path that splits cleanly across wrap portals so lines never jump across the screen.
- Audio uses live additive sine tones in C Major Pentatonic routed through a 40 Hz high-pass filter, a 6.8 kHz low-pass warmth filter, a peak limiter, and 9-step stereo panning (up to 32 voices, suspending after 1.5 s when idle). Only core gameplay sounds play: brick breaks (a glass-marimba pop stepping through a 2-octave blend as your combo moves), paddle hits (a bumper bounce with a small pitch drop), wall taps, and coin catches. Coins collected in the same frame batch into one crystal-bell pickup sound with adaptive pacing, smooth pitch decay after pauses, a low warm harmonic on big coins or 3+ coin bursts, and a fifth harmonic bloom every 6th catch in a streak. Menu clicks and extra effect sounds are silenced, and supported phones give short vibration pulses on hits and saves.

## Readable Warnings and Visual Aids

Many upgrades add new rules to the board. The playfield draws live warnings directly on hazards so you do not have to memorize hidden traps:

- Bricks that would break your current combo (wrong color, lowest row, bombs under Pacifist, bricks outside your paddle column under Spotlight, or same-color clusters under Color spectrum) show moving dashed red outlines.
- Coins show a dashed red ring when catching them would lower your combo under Coin allergy.
- Walls, the ceiling, the floor, and even the paddle itself (under No touch) switch to dashed red lines while your combo is above baseline.
- Dangerous walls throw off red embers that grow denser as your combo climbs. Directional combo rules even leak red sparks off the forbidden exposed faces of bricks.
- Wrapping portals glow with drifting blue or cyan motes, gravity perks drop golden motes along the affected side, and respawning bricks pull sparks inward before popping back into view.
- Falling balls that missed all bricks emit warning sparks on the way down (blue if forgiven by Forgiving, red if they will reset your combo).
- Subtle vertical rails mark your paddle column when Spotlight, Sweet spot, Gentle bounce, or Helium is active.
- Your paddle turns translucent when Still hands temporarily makes it pass-through, and the ball fades under Phantom ball or when Gentle bounce makes it harmless outside your paddle column.
- Hover tooltips on desktop explain medal rules, live HUD stats, upgrades, and shortcuts. On touch devices, tapping labeled items opens a compact bottom help tip that clears on your next tap or scroll.
- Toast notifications appear above open modal dialogs, and dialog updates keep headers and scroll positions in place without fade-in flicker.
- First-time players see a gentle pulse on the Menu and Score buttons until each is opened once.

## 336 Levels and the Level Editor

The built-in library holds 336 pixel-art levels across 19 categories, mostly on 9x9 and 10x10 grids (ranging from 7x7 up to 12x12 overall).

| Group | Categories and counts |
| --- | --- |
| Pop and Tech | Open Source (24), Tech (24), Arcade (22), Logos (12) |
| World and Culture | Flags (44), Buildings (12), Music (12), Myth (12), Sports (10) |
| Everyday and Art | Food (24), Objects (22), Space (22), Abstract (20), Animals (20), Symbols (16), Landscapes (10), Nature (10), Portraits (10), Vehicles (10) |

You can search, filter by category, sort by category, size, brick count, bomb count, color count, or your most-cleared stages, and toggle any level in or out of normal runs (keeping at least 10 enabled). List rows keep a clean Play and Include/Exclude layout. Opening any level shows a large preview, brick/color/bomb counts, your clear count, your fastest time, your best catch rate, Prev/Next navigation, one-tap play, and a Remix button that copies it straight into the editor.

The built-in level editor works with touch, pen, or mouse:

- Grids range from 5x5 to 16x16 with subtle guide lines for alignment and centering.
- A 32-swatch palette covers 30 brick colors plus Bomb and Steel bricks, showing a selected-tile readout and capping each level at 10 brick colors.
- Drag to paint smoothly across cells; tapping a cell that already holds your selected color switches that stroke to erase.
- The toolbar groups Paint, Flood Fill, Mirror X/Y, 40-step undo/redo, four-way grid shifting, Clear, and a Load Level picker to copy any built-in or custom stage into the editor.
- The side panel tracks level metadata, your remembered author name, and saved custom levels with per-level export/delete buttons and Prev/Next stepping, plus a Menu shortcut and Play button.
- Levels save and share as readable row-by-row JSON (with clipboard copy, file export, paste import, and file import). The importer also accepts older flat-string level codes.

## Modes, Stats, and Progression

Beyond standard 10-stage runs, the game offers several ways to experiment:

- Creative Mode lets you pick any built-in or custom level, stack any upgrades freely (up to level 8 each), and playtest builds. Your last Creative setup saves locally.
- Single-level play runs any stage from the library on its own.
- Random Autoplay Demo drops the bot into a random level with 10 random upgrades (plus their prerequisites) to watch chaotic combos play out.
- Stress Test floods the screen with coins and explosions while showing live simulation and drawing timing bars alongside FPS, coin count, and particle count.
- Auto-Play uses a perk-aware bot that aims at the lowest brick, banks shots for Bank shot, favors safe walls on lava or directional rules, dodges coins on Coin allergy, Wishing well, or Floaters, and keeps moving under Bullet time.

Progress tracking stays entirely in your browser:

- 110 milestone groups cover 338 total goals across 6 categories: Basics (12 groups, 59 goals), Combat (17 groups, 66 goals), Economy (17 groups, 61 goals), Tricks (28 groups, 57 goals), Builds (17 groups, 47 goals), and Explorer (19 groups, 48 goals). Goals span four tiers: New (78), Normal (102), Veteran (95), and Master (63).
- 80 multi-level milestones expand with a dropdown arrow to show every tier, while 30 are single-goal badges. You can search, filter by category, tier, or status (All, In Progress, Unlocked, Locked), and sort by Default, Nearest, Completed, Tier, or Name. Progress bars appear on the main menu and in History & Stats (which lists your 3 nearest incomplete goals), and new unlocks pop up as toasts even mid-run.
- Your run history stores up to 1,000 past runs (loading 50 at a time with a button to show 100 more), sorted by score, recency, or best combo. Play time displays in hours with one decimal place. Tapping any run expands its full stats and exact upgrade list, with a button to open that build straight in Creative Mode.
- End-of-run screens show stage-by-stage score and peak combo charts, a full stage table, and comparison bar charts putting your latest run up against your history.
- The Data tab exports and imports a single versioned JSON backup containing your settings, stats, milestones, history, custom levels, Creative Mode setup, and UI preferences. Importing older backups automatically migrates renamed upgrade IDs and retired settings.

## Controls, Mobile Polish, and Themes

| Action | Desktop | Touch / Mobile |
| --- | --- | --- |
| Move paddle | Mouse, Left/Right, or A/D (hold Shift to move faster) | Drag anywhere in Direct or Relative Swipe mode |
| Launch, pause, or resume | Click, Space, Up Arrow, or Esc | Hold and drag to launch; lifting your finger pauses if turned on |
| Open or close menu | M or P | Top-left pill |
| Build and run stats | S | Top-right score pill |
| Restart run | R (ignored during the first half-second after load) | Menu button |
| Fullscreen | F | Inside the build panel |

Mobile and tablet play get several dedicated tweaks:

- The board adapts to portrait and landscape screens while respecting phone notches, rounded corners, and home bars.
- Tuned extra bottom space leaves room below the paddle for your thumb in portrait and touch landscape viewports, with larger, device-aware launch hints ("Hold & drag to launch" on touch, "Click or Space to launch" on desktop) and HUD pills that avoid accidental selection or tap highlights.
- Single-pointer tracking ignores resting palms or extra fingers while you steer, and filters out stray synthetic mouse events after lifting a finger.
- The game auto-pauses when you switch tabs, minimize the window, resize, rotate the screen, or lift your finger (toggleable).
- Optional Random pause delay waits 10 to 500 ms before manual pauses if you want to prevent instant rapid pausing.
- Desktop also supports optional Pointer lock with a mouse sensitivity slider, paddle smoothing, arrow-key navigation between dialog buttons, and guards so typing in search boxes never triggers game shortcuts.

For appearance, there are 10 flat themes (Black Blue, Dark Blue, Orange, Green, Purple, Gold, Red, Teal, Light, and Gray) plus sliders for accent hue and strength, background choice (AMOLED Black, Dark, or Light), corner radius (Sharp to Extra Round), brick style (Solid, Rounded, or Outlined), UI motion (Reduced, Standard, or Springy), high-contrast borders, and brick-colored coins. Settings switches disable linked options automatically (for example, muting audio grays out Combo pitch climb, and setting particles to 0% grays out Missed shot trails).

## Performance and Offline Play

Breakout Zero is tuned to stay smooth and battery-friendly on both phones and high-refresh desktop monitors:

- On launch, the game detects your display refresh rate (24 to 360 Hz) and sets the top of the Target frame rate slider (down to 20 FPS) to match. Lowering the cap sleeps between frames to save battery.
- When paused or inside a menu, the game stops drawing new frames until you resume, freeing up CPU and battery.
- Supported phones and tablets keep the screen awake during active play and release the lock when paused.
- Static bricks draw into a single cached layer that only updates when a brick breaks, cracks, or changes color.
- Spinning coins draw from pre-drawn 128-angle sprite sheets per color and skip coins that are off screen.
- Floating popup text labels are cached, plain rail lines draw together in one pass, and particles, blasts, shockwaves, beams, popups, and glitch flashes stay inside capped reusable pools so heavy bomb chains do not stutter.
- Render resolution scales cleanly (Auto up to 2.5x, 1x, 1.5x, 2x, or Native Max up to 4x), with sliders for particle density (0% to 150%), max visible coins (80 to 1,600), and screen shake (0% to 150%).
- If active play drops to 30 FPS or lower for most of 6 or more seconds, the upgrade shop or end screen offers a one-tap Optimize button (Clean visuals on, particles at 50%).
- All assets cache offline for play without an internet connection. When a new version ships, only changed files re-download while unchanged files copy straight over from the previous cache.
- The app checks for updates on load, focus, tab return, reconnect, and every 30 minutes. If you are idle on the main menu with no active run progress, updates reload automatically. Otherwise you get a reload option on the main menu, a reload toast that autosaves your run first, and a manual Check for Updates button in Settings > Data.
