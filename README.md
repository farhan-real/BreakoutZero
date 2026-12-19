# Breakout Zero

An offline brick breaker that runs in the browser with no external dependencies, inspired by Breakout 71. You break bricks, catch bouncing coins, earn medals, and pick upgrades between levels.

Play it at [breakoutzero.pages.dev](https://breakoutzero.pages.dev/).

## What's in it

The game has 156 upgrades covering helpers, combo rules with reset conditions, combo boosters, pierce and explosive effects, ball physics, and coin physics. You can toggle any upgrade out of runs or pick one as your starter.

Between stages, medals for Clear Speed, Coin Catch, and Shot Accuracy give you 1 to 4 picks from 6 to 18+ options, along with rerolls.

Coins use rigid bounce physics. They take momentum from the ball, spin, bounce off intact bricks, tumble off corners, pile up on ledges, and drop once the bricks underneath break.

There are 336 built-in levels split across 19 categories, including Open Source OS & Apps, Tech, World & Pride Flags, Food, Logos, Vehicles, Nature, Portraits, Sports, Music, Buildings, and Myth. You can include or exclude levels, play any level by itself, or clone it into the editor.

The level editor supports 5x5 to 16x16 grids with drag-painting, flood fill, X/Y mirror, shift, and undo/redo. It uses a 32-swatch palette (up to 10 colors per level, plus Bomb and Steel bricks) and reads or writes row-by-row JSON, along with older flat-string level codes.

For appearance, there are 10 flat themes plus controls for accent hue, accent strength, background (AMOLED Black, Dark, Light), corner radius, and brick style.

It draws to a square-grid canvas with cached sprites, pooled particles, Web Audio sound effects, and a service worker so it works offline.
