# Breakout Zero

Breakout Zero is a browser-based brick breaker inspired by Breakout 71. You break pixel-art stages, catch bouncing coins, chase medals, and build strange combinations out of 156 upgrades between levels. It installs as an offline web app, works on desktop and mobile in portrait or landscape, and needs no account or external downloads.

Play it at [breakoutzero.pages.dev](https://breakoutzero.pages.dev/).

## How a Run Works

A normal run lasts 10 stages (or longer with More Levels, or endless with Chill). Stages get picked randomly from every enabled level, with one gentle rule at the start: the game pulls a small sample of lighter, more open stages and puts the three easiest ones in slots 1 through 3 while skipping whatever level you just saw.

Every brick drops bouncing coins equal to your current combo (times any coin multipliers). You build your combo by following the rules of the upgrades you picked, and you keep it alive by avoiding misses and hazards.

A shot counts as a miss if the ball hits the top wall without touching a brick and comes back to your paddle while bricks are still left. When you hold Forgiving Shot, your first few misses per stage get ignored and do not count against your accuracy medal. Once the last brick breaks, combo resets stop triggering and a 5-second timer lets you scoop up leftover coins. If every coin drops past the bottom edge early (and no float or magnet upgrade is keeping them in play), that timer trims itself down to 0.9 seconds so you do not sit waiting.

Runs autosave between stages, and your score saves every second during active play so a closed tab never wipes out a new best score. If you try to restart or play a separate stage while past Stage 1, a confirmation prompt asks before replacing your active run.

## Medals and the Upgrade Shop

After each stage, three medals grade how cleanly you cleared it. You always start with 1 pick from 6 choices, and each medal adds more picks and wider drafts (up to 4 picks from 18 or more options).

| Medal | Gold | Silver | Reward |
| --- | --- | --- | --- |
| Speed | Under 25s | Under 35s | Gold: +1 pick, +4 choices |
| Coins | Over 98% | Over 90% | Silver: +1 pick, +2 choices |
| Accuracy | 0 misses | Under 3 misses | None: no bonus |

The shop tracks what you like and how your build fits together:

- Upgrades that pair well with what you already hold show up more often and carry a Synergy tag. Conflicting upgrades appear less often.
- Cards that are about to unlock a special level-up effect carry a milestone tag so you can spot big jumps quickly.
- High-risk and combo-rule upgrades carry warning badges so you know when a pick adds a new failure condition.
- If you keep sorting by favorites turned on, your most-picked upgrades float to the top and get a Favorite badge once you have picked them twice at a 45% rate or higher.
- You get 1 reroll at the start of a run, and upgrades like Reroll Stock or Twin Reroll can add more.
- Clicking or tapping any badge in your current build strip opens that upgrade's detail card right inside the shop.
- When Clairvoyant is active, the shop shows pixel-art thumbnails of your next 5 upcoming stages.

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

You can start a run with a random pick from the 20 classic starters, a random pick from all 156 upgrades, or any specific upgrade you choose. Piercing is pinned at the top of the starter picker as the recommended option, and the menu displays your personal best score and highest stage reached with your chosen starter. If a chosen starter needs another upgrade to function, that prerequisite gets granted automatically at the start of the run.

Inside the Upgrades library, every single upgrade has a detail page with a live animated mini-preview showing how it plays (turning on prerequisite perks automatically if needed, with a small note when it does). You can browse with Prev/Next buttons, check your lifetime picked count, offered count, and pick rate, tap synergy or conflict chips to jump straight to related upgrades, and toggle any upgrade in or out of runs (keeping at least 12 active).

A few level-up milestones change how an upgrade plays, beyond raising numbers:

- Side or top lava walls disappear entirely at level 2, letting balls and coins fly off screen.
- Wall and top portals begin warping coins as well as balls at level 2.
- Side Lasers switch from a single bolt to twin edge bolts with a shorter cooldown at level 2.
- Clairvoyant turns bricks into hollow outlines at level 2 so you can see balls and coins behind them, and draws live direction lines on every ball at level 3.
- Shockwave triggers every 16 breaks at level 2 (down from 20) and pulls nearby coins toward your paddle.
- Passive Income makes your paddle pass-through for balls as well as coins at level 2 and above while moving.

## Physics and Game Feel

Balls move smoothly across an evenly proportioned square brick grid, with extra collision checks during fast motion so balls never slip through thin brick corners or the paddle even at low frame rates. A small vertical-angle guard keeps balls from getting trapped bouncing side to side forever. Your starting launch automatically tilts toward the safe side when directional or lava perks are active, and launches straight up with Concave Paddle. On color-matching perks, your ball spawns painted to a color that actually exists on the board.

Coins act like physical discs that bounce and roll:

- When a brick breaks, coins burst out from inside its bounds and pick up momentum and scatter from the ball hit.
- Coins spin based on how fast they scrape against walls and bricks on each bounce.
- Flat rooftops act as one smooth surface so coins roll cleanly across neighboring bricks without catching on invisible seams between them.
- Coins settle on intact ledges, tilt slowly off open corners, tumble down gaps, and fall immediately when the brick underneath breaks.
- Explosions kick coins outward (or yank them inward with Implosion).
- Fast coins run extra collision checks so they never tunnel straight through intact bricks on slower devices.

Small visual and sound touches give hits weight:

- A soft background-colored halo fades in behind each ball when coins crowd the screen so you never lose track of it.
- Your current combo sits directly on the paddle with a small gold coin dot, dimming when you are at your base multiplier.
- The paddle flashes gold on coin catches and bounces down slightly when deflecting a ball.
- Spare extra-life bars sit underneath the paddle and dim during multiball to show they only protect your final ball.
- Broken bricks burst into shards scaled to your combo count, and multi-hit bricks show progressive cracks plus a brief white flash when chipped.
- Catching a coin sends a flying spark curving up toward the score pill and flashes the pill gold.
- Coins falling past the bottom edge kick up a tiny splash of sparks and play a low drop sound.
- Combo popup numbers grow slightly larger and stay up longer on big jumps, with thick outlines so they stay readable over bright colors.
- Dashed tether curves link your paddle to any ball actively pulled by Telekinesis or Yo-Yo.
- A minimal scanline glitch style briefly flickers across breaking bricks, ball rims, paddle edges, spinning coins, lightning arcs, lasers, miss trails, and popup text. You can turn it off with Clean Visuals for a flat look.
- Missed shots leave a fading path that splits cleanly across wrap portals so lines never jump across the screen.
- Every sound effect is generated live and pans left or right based on where the ball, brick, or coin sits horizontally. As your combo rises or drops, brick hits step up and down an endless rising or falling pitch loop (a Shepard tone) so streaks keep climbing without running out of range. Rapid coin catches climb across an 18-coin streak, explosions use filtered noise bursts, and supported phones give short vibration pulses on paddle hits, explosions, and life saves.

## Readable Warnings and Visual Aids

Many upgrades add new rules to the board. The playfield draws live warnings directly on hazards so you do not have to memorize hidden traps:

- Bricks that would break your current combo (wrong color, lowest row, bombs under Zen, bricks outside your paddle column under Aura, or same-color clusters under Vibrant) show moving dashed red outlines.
- Coins show a dashed red ring when catching them would lower your combo under Asceticism.
- Walls, the ceiling, the floor, and even the paddle itself (under Hit Streak) switch to dashed red lines while your combo is above baseline.
- Dangerous walls throw off red embers that grow denser as your combo climbs. Directional combo rules even leak red sparks off the forbidden exposed faces of bricks.
- Wrapping portals glow with drifting blue or cyan motes, gravity perks drop golden motes along the affected side, and respawning bricks pull sparks inward before popping back into view.
- Falling balls that missed all bricks emit warning sparks on the way down (blue if forgiven by Forgiving Shot, red if they will reset your combo).
- Subtle vertical rails mark your paddle column when Aura, Opportunity Window, Soft Touch, or Helium is active.
- Your paddle turns translucent when Passive Income temporarily makes it pass-through, and the ball fades under Transparent Ball or when Soft Touch makes it harmless outside your paddle column.
- Hover tooltips on desktop explain medal rules, live HUD stats, upgrades, and shortcuts. On touch devices, tapping labeled items opens a compact bottom help tip that clears on your next tap or scroll.
- First-time players see a gentle pulse on the Menu and Score buttons until each is opened once.

## 336 Levels and the Level Editor

The built-in library holds 336 pixel-art levels across 19 categories, mostly on 9x9 and 10x10 grids (ranging from 7x7 up to 12x12 overall).

| Group | Categories and counts |
| --- | --- |
| Pop and Tech | Open Source (24), Tech (24), Arcade (22), Logos (12) |
| World and Culture | Flags (44), Buildings (12), Music (12), Myth (12), Sports (10) |
| Everyday and Art | Food (24), Objects (22), Space (22), Abstract (20), Animals (20), Symbols (16), Landscapes (10), Nature (10), Portraits (10), Vehicles (10) |

You can search, filter by category, sort by category, size, brick count, bomb count, color count, or your most-cleared stages, and toggle any level in or out of normal runs (keeping at least 10 enabled). Opening any level shows a large preview, brick/color/bomb counts, your clear count, your fastest time, your best catch rate, Prev/Next navigation, one-tap play, and a Remix button that copies it straight into the editor.

The built-in level editor works with touch, pen, or mouse:

- Grids range from 5x5 to 16x16 with subtle guide lines for alignment and centering.
- A 32-swatch palette covers 30 brick colors plus Bomb and Steel bricks, capping each level at 10 brick colors.
- Drag to paint smoothly across cells; tapping a cell that already holds your selected color switches that stroke to erase.
- Tools include Flood Fill, X and Y mirroring, grid shifting in all four directions, 40-step undo/redo, clear, Prev/Next stepping through your saved custom levels, and instant playtesting.
- Your author name saves automatically between edits.
- Levels save and share as readable row-by-row JSON (with clipboard copy, file export, paste import, and file import). The importer also accepts older flat-string level codes.

## Modes, Stats, and Progression

Beyond standard 10-stage runs, the game offers several ways to experiment:

- Creative Mode lets you pick any built-in or custom level, stack any upgrades freely (up to level 8 each), and playtest builds. Your last Creative setup saves locally.
- Single-level play runs any stage from the library on its own.
- Random Autoplay Demo drops the bot into a random level with 10 random upgrades (plus their prerequisites) to watch chaotic combos play out.
- Stress Test floods the screen with coins and explosions while showing live simulation and drawing timing bars alongside FPS, coin count, and particle count.
- Auto-Play uses a perk-aware bot that aims at the lowest brick, banks shots for Three-Cushion, favors safe walls on lava or directional rules, dodges coins on Asceticism, Fountain Toss, or Buoy, and keeps moving under Superhot.

Progress tracking stays entirely in your browser:

- 12 lifetime milestones (from First Launch and Stage Master up to High Roller, Unstoppable, Gold Collector, Demolitionist, and Build Crafter) unlock with small popup notices and chimes as soon as you hit them, even mid-run.
- Your run history stores up to 100 past runs sorted by score, recency, or best combo. Tapping any run expands its full stats and exact upgrade list, with a button to open that build straight in Creative Mode.
- End-of-run screens show stage-by-stage score and peak combo charts, a full stage table, and comparison bar charts putting your latest run up against your history.
- The Data tab exports and imports a single JSON backup containing your settings, stats, milestones, history, custom levels, Creative Mode setup, and UI preferences.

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
- An optional extra bottom zone puts space below the paddle so your thumb stays clear of the action, with a device-aware launch hint ("Hold & drag to launch" on touch, "Click or Space to launch" on desktop).
- Single-pointer tracking ignores resting palms or extra fingers while you steer, and filters out stray synthetic mouse events after lifting a finger.
- The game auto-pauses when you switch tabs, minimize the window, resize, rotate the screen, or lift your finger (toggleable).
- Optional Random Pause Delay waits 10 to 500 ms before manual pauses if you want to prevent instant rapid pausing.
- Desktop also supports optional Pointer Lock with a mouse sensitivity slider, paddle smoothing, arrow-key navigation between dialog buttons, and guards so typing in search boxes never triggers game shortcuts.

For appearance, there are 10 flat themes (AMOLED Blue, Slate Blue, Warm Terracotta, Forest Green, Muted Plum, Warm Ochre, Brick Red, Ocean Teal, Light Paper, and Monochrome) plus sliders for accent hue and strength, background choice (AMOLED Black, Dark, or Light), corner radius (Sharp to Extra Round), brick style (Solid, Rounded, or Outlined), UI motion (Reduced, Standard, or Springy), high-contrast borders, and brick-colored coins. Settings switches disable linked options automatically (for example, muting audio grays out Menu Clicks and Combo Pitch Climb, and setting particles to 0% grays out Missed Shot Trails).

## Performance and Offline Play

Breakout Zero is tuned to stay smooth and battery-friendly on both phones and high-refresh desktop monitors:

- On launch, the game detects your display refresh rate (24 to 360 Hz) and sets the top of the Target Frame Rate slider to match. Lowering the cap sleeps between frames to save battery.
- When paused or inside a menu, the game stops drawing new frames until you resume, freeing up CPU and battery.
- Supported phones and tablets keep the screen awake during active play and release the lock when paused.
- Static bricks draw into a single cached layer that only updates when a brick breaks, cracks, or changes color.
- Spinning coins draw from pre-drawn 128-angle sprite sheets per color and skip coins that are off screen.
- Floating popup text labels are cached, plain rail lines draw together in one pass, and particles, blasts, shockwaves, beams, popups, and glitch flashes stay inside capped reusable pools so heavy bomb chains do not stutter.
- Render resolution scales cleanly (Auto up to 2.5x, 1x, 1.5x, 2x, or Native Max up to 4x), with sliders for particle density (0% to 150%), max visible coins (80 to 1,600), and screen shake (0% to 150%).
- If active play drops to 30 FPS or lower for most of 6 or more seconds, the upgrade shop or end screen offers a one-tap Optimize button (Clean Visuals on, particles at 50%).
- All assets cache offline for play without an internet connection. When a new version ships, only changed files re-download while unchanged files copy straight over from the previous cache.
