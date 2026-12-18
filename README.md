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
index.html              Page, layout and styles
game.js                 Compiled game, built from src/game.js
src/game.js             Game source
manifest.webmanifest    Install-as-app settings
favicon.ico
assets/                 Logo, symbols, icons, audio, backgrounds and UI frames
build.mjs               ES5 build
tools/                  Theme and icon generators
.github/workflows/      GitHub Pages deployment (pages.yml)
```

## Brand

| | |
|---|---|
| Game colour | `#5A20A8` |
| Accent | `#FFD23F` |
| Studio | Zascia Hugo |

Fonts: Nunito (interface) and JetBrains Mono (fallback symbol labels), from Google Fonts.

---

© Zascia Hugo. All rights reserved.

