# Preview-matched layout QA

- The page layout has been rebuilt around a centered reel cabinet with flanking paytable and feature panels.
- The controls are aligned into one five-station console using `assets/backgrounds/control-strip.png`.
- Home, Help, Sound, Settings, Bet, Spin, Auto, Max Bet, Turbo and Refill controls remain connected to game actions.
- The redundant icon strip is hidden from the primary screen; Turbo and Refill are available in Settings.
- All nine symbol PNGs are 512×512 RGBA and preserve alpha transparency.
- The desktop layout was rendered in Chromium at 2048×1150 using the local HTML, JavaScript and assets.
- The Settings modal, Turbo toggle, bet increment and Spin button were exercised in Chromium.
- `game.js` and `src/game.js` passed `node --check`.
- CSS parsed with no errors and all local image references resolve.
