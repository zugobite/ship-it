# SHIP IT! SLOTS — Pixel Arcade Edition

This project is the preview-matched pixel-art reskin of the playable game. The visual target is `marketing/ship-it-slots-pixel-game-preview.png`; the page implementation lives in `index.html`, not in a static screenshot.

## Index page redesign
- Pixel-art SHIP IT! SLOTS logo centred in the header.
- Credits display at upper left, with live balance binding.
- HOME and HELP controls at upper left; SOUND and SETTINGS at upper right.
- Cape Town pixel-art night scene fills the page background, including Table Mountain, Lion’s Head, the waterfront, harbour and Ferris wheel.
- Central 5-reel × 3-row slot cabinet with neon purple, magenta and gold pixel borders.
- Left paytable and right WILD / FREE SPINS / SCATTER feature panels.
- Bottom balance/bet/spin/autoplay/max-bet/win controls, all restyled as pixel-art arcade UI.
- Pixel-art styling applied to paytable modals, information panels, autoplay modal, win overlays, status ticker, footer, and all buttons.
- App icons, favicon, Apple touch icon, manifest colours, and marketing artwork use the pixel-art brand.

## Game assets
- `assets/logo.png` is the transparent pixel-art master logo.
- `assets/backgrounds/cape-town-pixel.png` is the full-scene pixel background used by `index.html`.
- `assets/symbols/` contains all nine upright 512×512 transparent pixel-art reel symbols.
- The same symbol files are used by reels and the game-information paytable.

## Gameplay preservation
The game rules, RNG, reel animation, paylines, sound, autoplay, balance persistence, bonus features and history remain in `src/game.js` / `game.js`. Existing gameplay IDs and symbol keys are retained. The new MAX BET control advances the existing bet selector to its highest configured value.

## Run locally
Serve this folder with a static web server and open `index.html`. Google Fonts provide Press Start 2P and VT323; monospace fallbacks are used if the fonts are unavailable.

## Build
Run `npm ci` on the target platform, then `npm run build` to regenerate the ES5 browser bundle. The archive intentionally excludes `node_modules` so it does not contain binaries for another operating system.
