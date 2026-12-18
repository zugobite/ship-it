# Ship It! Slots

![Ship It! Slots](assets/icons/icon-1024.png)

A free-play, developer-themed slot game by **Zascia Hugo**. Line up rockets and passing tests, find the rubber duck wild, and dodge the bugs. Three bugs trigger **Hotfix** free spins with every win doubled.

> **Free-play demo.** Chips have no cash value and can't be bought, sold or withdrawn.

**Play:** https://zugobite.github.io/ship-it/

## Features

- 5 reels, 3 rows and 10 fixed paylines, with winning tiles circled and the lines cycled one at a time
- Rubber duck **wild**, bug **scatter** with 7 / 10 / 15 Hotfix free spins, and a progressive **Prod Jackpot** (5 ducks on a line)
- Theoretical **RTP 96.7%**, measured over 100 million simulated spins; hit frequency about 1 in 3.1
- Soft background theme song, "Deploy Day", composed as code (`tools/compose-theme.mjs`) and rendered to `assets/audio/theme.mp3` with `npm run theme`; it loops gaplessly for the whole session, starts on the first tap and follows the Sound button
- Realistic reel motion (wind-up, spin, overshoot and settle), slam-stop, Turbo and synthesized sound
- Physics-based confetti and coin showers, and escalating BIG / MEGA / EPIC win screens
- Autoplay with a required loss limit, a single-win stop and a free-spins stop
- Game info with paytable, payline diagrams, rules and spin history
- Session bar (time, spins, net result) and a 30-minute reality check
- Installable as an app (web manifest), and works on phones, tablets and desktop

## Run locally

It's a static page (`index.html` + `game.js`), so you can serve it as is. `game.js` is compiled from `src/game.js` to ES5 for old phones; after editing the source run `npm install && npm run build` and commit the result.

**Brand assets:** `assets/logo.png` is the current SHIP IT! SLOTS master logo. The nine refreshed transparent reel symbols live in `assets/symbols/` and are used directly by the reels, paytable, and feature/win overlays. The PWA icons in `assets/icons/` use the new game tile artwork.

**Embedding:** the game works inside an `<iframe>` and scales to the iframe's height. Add `?lite=1` to the URL to force lite mode (no confetti, animations or blur); it also switches on automatically for low-end devices. Supported browsers: roughly Chrome 57 / Safari 10.3 (2017) and newer.

```bash
git clone https://github.com/zugobite/ship-it.git
cd ship-it
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

**GitHub Pages.** In the repository, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions** (once). Every push to `main` then deploys through `.github/workflows/pages.yml`. The workflow rebuilds `game.js` from `src/game.js` and publishes the static game: `index.html`, `game.js`, `favicon.ico`, `manifest.webmanifest`, and `assets/`. The live URL is https://zugobite.github.io/ship-it/

**Netlify or Vercel.** Import the repository and leave the build command empty. The publish directory is the repository root. Commit `game.js` first (`npm install && npm run build`); those hosts do not run the Pages workflow.

## Project structure

```
index.html              The whole game (HTML, CSS and JS in one file)
manifest.webmanifest    Install-as-app settings
favicon.ico
assets/
  icons/                App and browser icons (16–1024 px)
.github/workflows/      GitHub Pages deployment (pages.yml)
.gitignore              Keeps node_modules and build scratch off the site
```

## Brand

| | |
|---|---|
| Game colour | `#5A20A8` |
| Accent | `#FFD23F` |
| Studio | Zascia Hugo |

Fonts: Pixelify Sans (all interface text) and JetBrains Mono (fallback symbol labels), from Google Fonts.

---

© Zascia Hugo. All rights reserved.


## SHIP IT! SLOTS visual refresh

The game now uses the updated neon arcade symbol artwork in `assets/symbols/` for all nine reel symbols, the paytable, and win/feature overlays. The header uses `assets/logo.png`, and the PWA/app icons use the updated square key art in `assets/icons/`.

The original editable game source is `src/game.js`; the browser bundle is `game.js`. After editing source, run `npm install` and `npm run build` on your local platform (the included `node_modules` folder is intentionally not shipped because it may contain platform-specific binaries).

## Updated transparent game symbols

The nine reel/paytable symbols are stored in `assets/symbols/` as 512×512 RGBA PNGs with real alpha transparency. The game uses these same paths in both `src/game.js` and the compiled `game.js`, so replacing these files updates the reel and paytable artwork without changing game logic. The symbol artwork is front-facing and upright; the coffee mug is vertical with its handle on the right.

---

## Pixel Arcade Edition

See [PIXEL-ART-EDITION.md](PIXEL-ART-EDITION.md) for the complete visual reskin notes. The game page, logo, transparent slot symbols, app icons, Cape Town background and marketing artwork now use the 16-bit pixel-art direction.


## Pixel Arcade Edition — preview-matched interface

`index.html` now implements the pixel-art game-screen composition shown in `marketing/ship-it-slots-pixel-game-preview.png`: central 5×3 reel cabinet, left paytable, right feature panel, Cape Town pixel-art night background, centred pixel logo, top utility controls, and bottom arcade control deck. The old 3D gradients and smooth symbol presentation are no longer used for visible game artwork.

The page uses the transparent pixel symbol set in `assets/symbols/`, the master logo in `assets/logo.png`, and the Cape Town scene in `assets/backgrounds/cape-town-pixel.png`.


## Controls and layout correction (December 2026)

The desktop page now follows the approved arcade composition more closely:
- Credits at the upper-left, the pixel logo centred, and Home / Help / Sound / Settings at the upper-right.
- Paytable and feature information sit on either side of the central reel cabinet.
- The bottom controls are integrated into one illustrated pixel-art console: total bet, spin, autoplay, max bet and win.
- The redundant secondary icon row is hidden from the main screen; Turbo and Refill are available in the Settings panel, while Help opens the game information.
- The Settings button now opens its own panel instead of incorrectly triggering autoplay.
- The console art was `assets/backgrounds/control-strip.png`; it is now replaced by the bottom navigation dock described below.
- All nine reel symbols have been reduced to a consistent pixel grid and colour palette while retaining transparent PNG backgrounds.
- App icons and favicon were refreshed to the pixel-art style.

A browser-rendered desktop layout preview is included at `marketing/ship-it-slots-live-layout-preview.png`. The screenshot is a QA snapshot of the actual HTML page with local assets, not a standalone concept image.


## Floating controls and alpha-clean symbol update

The latest layout update uses the user's exact 2048×219 bottom-control reference image as the control-strip artwork:
- The top header remains free-standing: logo centred, Home / Help / Sound / Settings floating at the upper right.
- The reel cabinet and side panels remain separate in the middle of the page.
- The bottom controls are now outside the cabinet and outside the main three-column grid.
- The bottom strip reproduces the supplied Balance, Bet, Spin, Auto Spin, Max Bet and Win layout, with transparent hit targets connected to the actual game actions.
- The static sample numbers in the reference strip were removed and replaced with live Balance / Bet / Win values from game state.
- Max Bet is now wired to select the maximum available bet.
- The old combined control-console graphic has been removed.

### Transparent symbol files

The nine reel symbols have new cache-busting filenames in `assets/symbols/`:
`slot-rocket-alpha.png`, `slot-check-alpha.png`, `slot-coffee-alpha.png`, `slot-braces-alpha.png`, `slot-branch-alpha.png`, `slot-code-brackets-alpha.png`, `slot-terminal-alpha.png`, `slot-duck-alpha.png`, and `slot-bug-alpha.png`.

Each is a 512×512 RGBA PNG with genuine alpha transparency. The old symbol filenames were removed so browsers and local caches cannot silently keep displaying the older versions. The paytable, feature panel and reel symbol renderer now all point to these new files.

See `marketing/transparent-pixel-symbols-qa.png` for the nine symbols composited over the actual dark reel colour, and `marketing/floating-controls-reference-preview.png` for a browser render of the updated page.

## Bottom navigation (layered icons)

The bottom controls are no longer one baked image with invisible hit areas (it stretched on phones and fell below the fold). They are now a fixed dock of real HTML controls: Balance, Bet −/+, Spin, Auto, Max Bet and Win. On desktop they sit in one row; below 960px they stack into two rows either side of Spin.

Every icon is layered pixel-art SVG drawn by `tools/nav-icons.mjs`:

```bash
npm run icons
```

That writes `assets/ui/nav/<name>.svg` (`spin`, `auto`, `minus`, `plus`, `coins`, `maxbet`, `trophy`) and inlines the same markup into each `<svg data-icon="…">` in `index.html`. Edit the drawings in the script, not the SVG. Each part is its own `<g class="ni-…">` (for example `.ni-ring`, `.ni-disc`, `.ni-arrows`, `.ni-coin-3`, `.ni-cup`, `.ni-sparkles`), so CSS can animate it. The parts, state hooks and current animations are listed at the top of the `/* ===== Bottom navigation ===== */` CSS block in `index.html`. Animations turn off in lite mode and for `prefers-reduced-motion`.

Every border in the game is the Spin button's gold ring pattern, at one shared weight. One function (`ringGold`) colours the ring, the frames `assets/ui/nav/frame-*.svg` (18×18: a ring 5 pixels deep with an 8-pixel corner radius, so the inner edge is rounded too) and the −/+ keys. The CSS applies the frames with `border-image: url(…) 8 fill` at `--ring`, about half a Spin art pixel (`--art`): 2px on desktop, 1.5px up to 1180px, 1px up to 340px. That keeps borders light when the game scales down, and 2× screens draw them in whole device pixels. The dock's icons and the Spin button stay at `--art`. The header buttons and the dock stations are the exception: they draw the ring at `--spx`, one art pixel of the Spin button itself (`--art`, or a size that follows the column width when the dock is one row), so their borders are exactly as heavy as Spin's own ring. When the column is narrow, the header buttons become icon squares, and Auto Spin and Max Bet show only their icons (and, in the narrowest one-row dock, Balance and Win drop theirs), so the heavier borders still leave room for the text. The reel cabinet (one ring, with the reels filling it) and the popups stay at `--ring`. A ring needs 16 art pixels each way, so pieces too small for it (the SPIN label, the on/off switch, payout cells, symbol boxes, payline diagrams, stats, the tab track, reel columns) have no border: they are flat tiles with the same rounded pixel corners, `assets/ui/nav/tile-*.svg` (10×10, radius 4).

Text uses Pixelify Sans, loaded under two names in `index.html` (`#ui-fonts`): "Ship Display" replaces Press Start 2P and "Ship Text" replaces VT323. `size-adjust` matches each old font's letter height, so existing font sizes carry over. Balance, bet and win are shown as whole numbers.

The header has Home and Help on the left of the logo and Sound and Settings on the right. They have the header-button reference's solid gold 16×16 pixel icons (`home`, `help`, `sound`, `settings`) and bold white labels, framed like every control in the game by the Spin button's ring (`frame-purple.svg`, the same frame as Auto Spin and Max Bet). The Sound icon shows waves while sound is on and a pink ✕ when muted, following the game's own sound toggle. All four icons are drawn 14 pixels tall on a 16-pixel grid, so they render at the same height. Sound is an icon-only square; phones and short windows show icons only. From 701px up, the header, the reel cabinet and the dock share one column width (`--colw`, sized to fit the window across and down), so the header buttons and the dock's outer stations line up with the cabinet's edges, and the logo scales with that column. The Sound icon shows waves while sound is on and a pink ✕ when muted, following the game's own sound toggle. A win shows its amount as a large outlined gold number while the reels dim behind it, with no panel. The message line under the reels and the session/RTP line under the cabinet are hidden; the message line is still read out to screen readers. The dock has no bar behind it, and the Spin button shows no SPIN/STOP text (it is still read out).

Popups share one design: the gold ring around a deep violet panel, a title area with a pixel ✕ (`close` icon), segmented controls for tabs and autoplay options, flat bevelled cards (`card-*.svg`) for rows, stats and paytable entries, and solid gold primary / violet ghost secondary buttons. Settings rows show the live ON/OFF state of sound and turbo. `game.js` loads with `defer`, so it measures the reels after every style block has applied.

## Layout

The paytable and features side panels were removed; the reels cabinet is centred on its own and sized to fit between the header and the bottom dock. The full paytable is still in Help → Game info. The game script still updates the jackpot value, so `index.html` keeps a hidden `<span id="jp">` for it.
