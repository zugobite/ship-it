# Floating-controls and transparency QA

## Layout
- Top header is freestanding: centered logo with independent floating navigation buttons.
- Paytable, central reel cabinet and feature panel remain separate.
- Bottom controls are outside the cabinet and main grid.
- The bottom strip uses the user's supplied 2048×219 pixel-art reference, with dynamic balance, bet and win values overlaid.
- Bet decrement/increment, Spin, Auto Spin and Max Bet have transparent hit targets aligned to the artwork.
- Max Bet selects the highest configured bet.
- Home, Help, Sound and Settings navigation are wired; settings exposes Turbo and Refill actions.

## Transparency
- All nine in-game symbols use new cache-busting filenames.
- Each symbol is a 512×512 RGBA PNG with alpha minimum 0 and alpha maximum 255.
- All four corners of each symbol PNG are fully transparent.
- The old symbol filenames and old console artwork were removed.
- The QA contact sheet shows the symbols composited on the dark reel background; no checkerboard image is baked into the symbol backgrounds.

## Browser verification
- Chromium desktop page rendered from the actual HTML, JavaScript and local assets.
- Reels populated with 15 symbols after initialization.
- Bet increment updated the displayed bet.
- Max Bet updated to the maximum bet.
- Auto opened the autoplay modal.
- Help opened Game Info.
- Sound toggle changed state.
- No JavaScript page errors were reported.
