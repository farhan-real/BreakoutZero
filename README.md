# Breakout Zero

Breakout Zero is a browser brick breaker inspired by Breakout 71. You clear pixel-art stages, catch bouncing coins, chase medals, and stack builds from 156 upgrades between levels. It installs as an offline web app on desktop and mobile in portrait or landscape. No account or external downloads.

Play at [breakoutzero.pages.dev](https://breakoutzero.pages.dev/).

## How a Run Works

A normal run is 10 stages (longer with Overtime, endless with Endless zen). Stages draw randomly from enabled levels, skipping the one you just played. Slots 1 to 3 draw from lighter, open layouts.

Every brick drops bouncing coins equal to your combo (times coin multipliers). Your upgrades set the combo rules, and misses or rule breaks knock it back down.

A shot counts as a miss if a ball hits the top wall without touching a brick and then bounces back on your paddle while bricks remain. A ball that drops past your paddle without bouncing back does not count as a miss. Forgiving ignores your first few misses per stage and keeps them off your accuracy medal. After the last brick breaks, combo resets stop and a 5-second timer lets you grab leftover coins. If every coin drops out early with no float or magnet active, that timer shortens to 0.9 seconds.

Runs autosave between stages, and your score saves every second during play. Normal runs that end or get discarded with more than 10 coins save to history; runs with 10 coins or fewer are not saved. With Confirm before leaving on (the default), restarting, opening a separate stage past Stage 1, or closing the shop asks before ending the active run.

## Medals and the Shop

Three medals grade each stage. You always get 1 pick from 6 choices; medals widen the draft up to 4 picks from 18 or more options.

| Medal | Gold | Silver | Bonus |
| --- | --- | --- | --- |
| Speed | Under 25s | Under 35s | Gold: +1 pick, +4 choices |
| Coins | Over 98% | Over 90% | Silver: +1 pick, +2 choices |
| Accuracy | 0 misses | Under 2 misses | None: no bonus |

You never see the same upgrade twice in one shop. Most slots use weighted odds to pick what appears, while the end of the shop is pure random:

- Upgrades you already own are about a third more likely to show up again (regardless of current level) so you can level them up.
- Unowned synergies show a Synergy tag. They do not show up more often on their own, though each level of Lucky shop makes them 50% more likely.
- Prerequisites only unlock new upgrades into the shop; they do not make those upgrades more common.
- Favorite boost (Settings > Controls & Audio: Off, Small, Big; default Small) boosts upgrades you pick often. It kicks in once you have picked an upgrade at least 6 times and take it at least 45% of the time it appears. Small boosts its chance by 15% to 50%; Big boosts it by 40% to 150%.
- Every time an upgrade appears during a run, it becomes less likely to appear again that run (half as likely after 1 sighting, a third as likely after 2, and so on).
- Owning a conflicting upgrade makes an unowned upgrade much less likely to appear (dropping its chance faster than a repeat sighting, and further with each conflict).
- Endless zen is rare (75% less likely) until you own at least 3 upgrades. Overtime becomes 60% more likely from Stage 7 onward when Endless zen is not active.
- The first 30% of weighted slots (at least 1) favor Boosters and Combo upgrades (40% more likely); the remaining weighted slots lower them (30% less likely) to leave room for other categories.
- The last 30% of choices (at least 1 when 2 or more choices appear) are completely random from every upgrade you can get, ignoring all odds, bonuses, conflicts, and settings.

Rerolls are also completely random. You start with 1 reroll per run (Extra rerolls and Gold reroll add more), and rerolling picks randomly from every upgrade you can get.

Shop controls:

- Click or tap a card to pick or level it up. Use its Info button to open details before picking.
- Badges mark `Lv X special`, Level up, High risk, Combo, Synergy, and Favorite.
- Sort shop by favorites puts upgrades you pick most often first (counting your first unowned offer per run).
- Tap any card in Equipped Upgrades to open its detail view.
- Closing the shop (or pressing Esc) discards the run (asking first if Confirm before leaving is on).
- With Foresight active, the shop shows thumbnails of your next 5 stages.

## 156 Upgrades

The pool splits across nine categories, with 91 synergy pairs, 21 conflict pairs, 8 prerequisite links, and 21 upgrades that gain special effects at higher levels.

| Category | Count | Focus |
| --- | --- | --- |
| Combo | 30 | Play rules, streaks, zones, directional hits, resets |
| Coins | 26 | Gravity, magnets, catching, spawns, value multipliers |
| Ball & Arena | 26 | Flight, gravity, wind, walls, portals, paddle kick, time dilation |
| Boosters | 16 | Combo floors, carryover, growth multipliers, loss payoffs |
| Bombs & Bolts | 15 | Bombs, explosions, aftershocks, lasers, lightning, shockwaves, mortars |
| Bricks & Color | 14 | Painting, rainbow cycling, steel changes, HP, armor, respawns |
| Paddle & Safety | 13 | Paddle size, multiball, split shot, extra lives, floor bounces, forgiving saves |
| Pierce | 8 | Piercing charges, directional brick drills, wall refills |
| Run & Shop | 8 | Choices, rerolls, synergy odds, stage count, cap raises, foresight, endless zen |

A new run can start with a random pick from 20 classic starters, a random pick from all 156 upgrades, or a specific pick. Piercing sits pinned at the top as the default starter. If your starter needs a prerequisite, the run grants it automatically.

In the Upgrades library, search checks names, summaries, short descriptions, and long descriptions. You can sort by Default, Pick Rate, Most Picked, or Name. Opening an upgrade shows a live mini-preview (turning on prerequisites if needed), full rules, a per-level table with Current/Next rows, Overclock formulas and the next three levels, lifetime shop stats (`Picked`, `Offered`, `Pick Rate`), clickable synergy/conflict/prerequisite chips, Prev/Next navigation, starter selection, and an include/exclude toggle (minimum 12 active).

Selected level-up effects that change how an upgrade plays:

- No left wall, No right wall, and Low ceiling delete their walls at Lv 2 so balls and coins can leave the arena.
- Wrap sides and Wrap up warp coins as well as balls at Lv 2.
- Helium pulls coins outside your paddle width inward and slows fall by 65% at Lv 1, floats them up slowly at Lv 2, and lifts them fast at Lv 3.
- Side lasers fires twin edge bolts on a 2.0s cooldown at Lv 2.
- Foresight draws bricks as hollow outlines at Lv 2 and adds ball direction lines at Lv 3.
- Shockwave drops from every 20 breaks to every 16 at Lv 2 and pushes nearby coins toward your paddle.
- Still hands lets balls pass through your moving paddle at Lv 2+ (150 ms, +100 ms per extra level).
- Aftershock deals 2 damage on the second burst at Lv 3.

## Physics, Visuals, and Audio

Balls move across a square brick grid. The paddle top is curved to match the bounce angle off its surface (dipping inward when Concave paddle is active). Starting launches tilt toward the safe side under directional or lava perks, and launch straight up with Concave paddle.

Coins act like physical discs: they burst out from broken bricks with hit momentum, spin off wall and brick scrapes, roll across flat brick tops, rest on intact ledges, tilt off corners, and drop when the brick underneath breaks. Explosions push coins outward (Vacuum blast pulls them in).

On-screen cues tied to play:

- A background-colored halo fades in behind balls when coins crowd the board.
- Current combo draws directly on the paddle with a gold dot, dimming when at your starting combo.
- The paddle flashes gold on coin catches and dips on ball hits. Spare extra-life bars sit under the paddle and dim during multiball.
- Broken bricks burst into combo-scaled shards; multi-hit bricks crack and flash white when chipped.
- Caught coins send a spark to the score pill and flash it gold; dropped coins spark at the bottom edge.
- Combo popups scale up on large jumps with thick outlines.
- Dashed tethers link your paddle to balls pulled by Updraft guide or Return pull.
- Balls shed rainbow sparks when pushed or pulled by Ball flock, Ball repel, or Bricks attract balls, and purple sparks while steered with Steering.
- Scanline glitch flickers on brick breaks, ball rims, paddle edges, spinning coins (up to 6 coins at a time), lightning, lasers, miss trails, and popup text. Clean visuals turns it off.
- Missed shots leave a fading trail.

Only core gameplay sounds play: brick breaks, paddle hits, wall taps, and coin catches. Sounds are generated live in a C Major Pentatonic scale with soft stereo panning and volume limiting (pausing audio work when idle). Coins caught on the same frame merge into one chime that drops back in pitch after a short pause, with a deeper tone on big coins or groups of 3 or more and a richer chime every 6th catch in a streak. Supported phones add short vibration pulses.

## Hazard Warnings and Hints

Upgrades add rules, so the board marks hazards directly where they apply:

- Bricks that would break your combo (wrong color, lowest row, bombs under Pacifist, outside your paddle column under Spotlight, same-color clusters under Color spectrum) get moving dashed red outlines.
- Coins under Coin allergy get a dashed red ring when catching them would cut your combo.
- Walls, ceiling, floor, and the paddle (under No touch) switch to dashed red lines whenever your combo is above its starting level.
- Hazardous walls emit red embers that thicken as combo climbs. Directional rules leak red sparks from forbidden brick faces.
- Wrap portals drift blue or cyan motes, gravity perks drop golden motes along the active edge, and respawning bricks pull sparks inward.
- Missed balls shed sparks while falling (blue if forgiven, red if resetting combo).
- Vertical rails mark your paddle column for Spotlight, Sweet spot, Gentle bounce, and Helium.
- Your paddle turns see-through during Still hands pass-through. Balls fade during Phantom ball or when Gentle bounce makes them harmless outside your paddle column.
- Desktop uses hover tooltips; touch devices show a bottom help tip that clears on your next tap or scroll. Menu and Score pulse until opened once.

## 336 Levels and the Level Editor

The built-in library holds 336 pixel-art levels in 19 categories, mostly 9x9 and 10x10 (7x7 to 12x12 overall).

| Group | Categories and counts |
| --- | --- |
| Pop and Tech | Open Source (24), Tech (24), Arcade (22), Logos (12) |
| World and Culture | Flags (44), Buildings (12), Music (12), Myth (12), Sports (10) |
| Everyday and Art | Food (24), Objects (22), Space (22), Abstract (20), Animals (20), Symbols (16), Landscapes (10), Nature (10), Portraits (10), Vehicles (10) |

Filter by category, search, sort (category, size, bricks, bombs, colors, most cleared), and toggle stages in or out of normal runs (minimum 10 enabled). Opening a stage shows a large preview, brick/color/bomb counts, clear count, fastest time, best catch rate, Prev/Next navigation, one-tap play, and Remix to copy it into the editor.

The level editor runs on touch, pen, or mouse:

- Grids run from 5x5 to 16x16 with guide lines.
- 32 swatches cover 30 brick colors plus Bomb and Steel (cap of 10 brick colors per level).
- Drag to paint; tapping a cell that already holds your selected color switches that stroke to erase.
- Tools include Paint, Flood Fill, Mirror X/Y, 40-step undo/redo, four-way shift, Clear, and Load Level.
- Side panel tracks metadata, remembered author name, saved custom levels, export/delete buttons, Prev/Next stepping, Menu, and Play.

Levels export and import as row-by-row JSON (clipboard or file). Older flat-string `bricks` codes also import.

```json
{
  "format": "breakout-zero-level-v1",
  "name": "Cross",
  "author": "Player",
  "category": "abstract",
  "size": 5,
  "rows": ["..R..", "..R..", "RRRRR", "..R..", "..R.."]
}
```

## Modes, Milestones, and History

Beyond standard runs:

- Creative Mode picks any built-in or custom level and stacks any upgrades up to Lv 8. Your last setup saves locally.
- Single-level play runs one stage on its own.
- Random Autoplay Demo drops the bot onto a random level with 10 random upgrades and their prerequisites.
- Stress Test fills the screen with coins and blasts alongside frame-time bars for game logic and drawing, FPS, coin count, and particle count.
- Auto-Play runs a bot that adapts to your upgrades: it aims at the lowest brick, banks shots for Bank shot, picks safe walls on directional rules, dodges coins on Coin allergy/Wishing well/Floaters, and keeps moving under Bullet time.

Progress stays local in your browser:

- 110 milestone groups hold 338 goals across Basics (12 groups, 59 goals), Combat (17, 66), Economy (17, 61), Tricks (28, 57), Builds (17, 47), and Explorer (19, 48). Tiers: New (78), Normal (102), Veteran (95), Master (63).
- 80 multi-level milestones expand to show every tier; 30 are single-goal badges. Filter by category, tier, or status (All, In Progress, Unlocked, Locked) and sort by Default, Nearest, Completed, Tier, or Name. History & Stats shows your 3 nearest incomplete goals, and new unlocks pop up mid-run.
- Run history keeps up to 1,000 runs (loads 50, button adds 100 more), sorted by score, recency, or best combo. Play time shows in hours with one decimal. Expanding a run shows its stats, exact upgrade list, and a button to open that build in Creative Mode.
- End-of-run screens draw stage-by-stage score and peak combo charts, a stage table, and history comparison bars.
- Settings > Data exports and imports one JSON backup (settings, stats, milestones, history, custom levels, Creative setup, UI prefs). Older backups automatically convert renamed upgrades and retired settings when imported.

## Controls and Themes

| Action | Desktop | Touch / Mobile |
| --- | --- | --- |
| Move paddle | Mouse, Left/Right, or A/D (Shift moves faster) | Drag in Direct or Relative Swipe mode |
| Launch, pause, resume | Click, Space, Up Arrow, or Esc | Hold and drag to launch; lift pauses if enabled |
| Menu | M or P | Top-left pill |
| Build and run stats | S | Top-right score pill |
| Restart run | R | Menu button |
| Fullscreen | F | Build panel |

Layout adapts to portrait and landscape while respecting notches, rounded corners, and home bars. Portrait and touch landscape add extra space below the paddle for your thumb, with matching touch or desktop launch hints. Auto-pause covers tab switches, minimize, resize, rotation, and optional finger lift. Optional Random pause delay waits 10 to 500 ms before manual pauses. Desktop adds optional mouse lock (Pointer lock) with sensitivity, paddle smoothing, and arrow-key navigation inside dialogs.

Ten flat themes: Black Blue, Dark Blue, Orange, Green, Purple, Gold, Red, Teal, Light, and Gray. You also get sliders for accent hue and strength, surface choice (AMOLED Black, Dark, Light), corner radius (Sharp to Extra Round), brick style (Solid, Rounded, Outlined), UI motion (Reduced, Standard, Springy), high-contrast borders, and brick-colored coins. Dependent settings disable automatically when their parent switch is off (muting audio disables Combo pitch climb; 0% particles disables Missed shot trails).

## Performance and Offline Play

- Launch detects display refresh rate (24 to 360 Hz) and sets the top of the Target frame rate slider (down to 20 FPS). Lower caps save power and battery.
- Paused states and open menus stop drawing new frames until you resume.
- Supported mobile browsers keep the screen awake during active play and let it sleep again when paused.
- Unchanged bricks are cached until broken, cracked, or recolored, and spinning coins reuse pre-drawn 128-angle sprites.
- Resolution scale options: Auto (up to 2.5x), 1x, 1.5x, 2x, or Native Max (up to 4x). Separate sliders control particle density (0% to 150%), max visible coins (80 to 1,600), and screen shake (0% to 150%).
- If active play holds 30 FPS or lower for most of 6 or more seconds, the shop or end screen offers a one-tap Optimize button (Clean visuals on, particles at 50%).
- Offline caching downloads all assets once. Updates only fetch changed files and copy unchanged ones from the previous cache.
- Update checks run on load, focus, tab return, reconnect, and every 30 minutes. If you are idle on the main menu with no active run, updates reload automatically; otherwise you get a reload button or toast (autosaving first), plus manual Check for Updates in Settings > Data.
