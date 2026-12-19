# Breakout Zero

Breakout Zero is a zero-dependency offline Progressive Web App brick breaker inspired by Breakout 71. Break bricks, catch bouncing coins, earn medals, and pick upgrades between levels.

Live App at [breakoutzero.pages.dev](https://breakoutzero.pages.dev/)

## Features

- **120 Upgrades**: Helper perks, combo rules with reset conditions, combo boosters, pierce and explosive perks, ball physics modifiers, and coin physics upgrades. Any upgrade can be excluded from runs or picked as your starter.
- **Medal-Based Upgrade Picker**: Clear Speed, Coin Catch, and Shot Accuracy medals reward 1 to 4 picks from 3 to 12+ upgrade options, plus rerolls.
- **Rigid Coin Physics**: Coins inherit ball momentum, spin, bounce off intact bricks, roll off brick corners, pile up on ledges, and cascade down when bricks break.
- **136 Built-In Levels**: Fourteen categories of square-grid pixel stages (including Food, Logos, Vehicles, Nature, Portraits, and Sports) with full include/exclude control, individual playtesting, and cloning into the editor.
- **Level Editor**: 5x5 to 16x16 grid with drag-paint, flood fill, X/Y mirror, shift, undo/redo, 32 curated swatches (up to 10 colors per level plus Bomb and Steel bricks), and readable row-by-row JSON export and import (including legacy flat-string level codes).
- **Customizable Material 3 UI**: 10 flat tonal themes plus live Accent Hue, Accent Strength, Background (AMOLED Black, Dark, Light), Corner Radius, and Brick Style settings.
- **High-Refresh Canvas & Offline PWA**: Pixel-snapped square-grid rendering with pre-baked sprites, zero-allocation particle pools, procedural Web Audio sound effects, and service worker offline caching.
