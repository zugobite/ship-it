// Generates the bottom-navigation icons as layered pixel-art SVG.
//
// Every icon is split into named parts (ring, disc, arrows, each coin, cup, sparkles…) so
// CSS can animate the parts on their own. Each part becomes a <g class="ni-…">.
//
//   node tools/nav-icons.mjs     (or: npm run icons)
//
// Writes assets/ui/nav/<name>.svg, and swaps the generated markup into every
// <svg … data-icon="<name>">…</svg> placeholder in index.html, so the page and the
// files always match. Edit the drawings here, never the SVG by hand.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

// Palette, taken from the game's pixel theme.
const C = {
  ink: '#2b0a3d',        // outline
  goldHi: '#fff6b8', gold: '#ffd23f', goldMid: '#f9b316', goldLo: '#d47800',
  pinkHi: '#ff8cc6', pinkLt: '#ff4fa3', pink: '#ec1e7e', pinkLo: '#b8005f', pinkEdge: '#8a0048',
  white: '#ffffff', whiteLo: '#ffd0e8',
  shine: '#ffe3f2',
};

// ---------- tiny raster kit (pixel centres at x+.5, y+.5) ----------
const key = (x, y) => x + ',' + y;
const unkey = k => k.split(',').map(Number);

function mask(w, h, test) {
  const m = new Set();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (test(x + 0.5, y + 0.5, x, y)) m.add(key(x, y));
  return m;
}
const union = (...ms) => new Set(ms.flatMap(m => [...m]));
const minus = (a, b) => new Set([...a].filter(k => !b.has(k)));
const dist = (x, y, cx, cy) => Math.hypot(x - cx, y - cy);
const ang = (x, y, cx, cy) => (Math.atan2(y - cy, x - cx) * 180 / Math.PI + 360) % 360;
const inArc = (a, from, to) => from <= to ? a >= from && a <= to : a >= from || a <= to;
const polar = (cx, cy, r, deg) => [cx + r * Math.cos(deg * Math.PI / 180), cy + r * Math.sin(deg * Math.PI / 180)];

function inPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// Pixels around a mask (8-neighbour), for the dark pixel-art outline.
function ring8(m, w, h) {
  const out = new Set();
  for (const k of m) {
    const [x, y] = unkey(k);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy, nk = key(nx, ny);
      if (nx >= 0 && ny >= 0 && nx < w && ny < h && !m.has(nk)) out.add(nk);
    }
  }
  return out;
}

// Light comes from the top left: those edges get `hi`, bottom-right edges get `lo`.
function shade(m, { hi, base, lo, fn }) {
  const px = new Map();
  for (const k of m) {
    const [x, y] = unkey(k);
    const tl = !m.has(key(x - 1, y)) || !m.has(key(x, y - 1));
    const br = !m.has(key(x + 1, y)) || !m.has(key(x, y + 1));
    px.set(k, (fn && fn(x, y, tl, br)) || (tl ? hi : br ? lo : base));
  }
  return px;
}
const fill = (m, color) => new Map([...m].map(k => [k, color]));
// Paint layers in order; later layers win.
const paint = (...layers) => { const px = new Map(); for (const l of layers) for (const [k, c] of l) px.set(k, c); return px; };
// Outline + shaded fill as one layer.
const solid = (m, w, h, shading) => paint(fill(ring8(m, w, h), C.ink), shade(m, shading));
const shift = (px, dx, dy) => new Map([...px].map(([k, c]) => { const [x, y] = unkey(k); return [key(x + dx, y + dy), c]; }));

// Two chasing arrows around (cx,cy): returns [arrowA, arrowB] masks.
function arrowPair(w, h, cx, cy, rIn, rOut, headIn, headOut, headLen) {
  const one = rot => {
    const from = (185 + rot) % 360, to = (318 + rot) % 360;
    const rMid = (rIn + rOut) / 2;
    const head = [polar(cx, cy, headIn, to), polar(cx, cy, headOut, to), polar(cx, cy, rMid, to + headLen)];
    return mask(w, h, (x, y) => {
      const d = dist(x, y, cx, cy);
      return (d >= rIn && d <= rOut && inArc(ang(x, y, cx, cy), from, to)) || inPoly(x, y, head);
    });
  };
  return [one(0), one(180)];
}

// ---------- coins ----------
// A stacked coin, drawn from a template. `top` adds the coin's face.
const COIN_SLAB = ['.oooooooo.', 'oLMMMMMMDo', 'oMDDDDDDDo', '.oooooooo.'];
const COIN_FACE = ['.oooooooo.', 'oHHLLLLLMo', 'oLLLLLLMMo', 'oLMMMMMMDo', 'oMDDDDDDDo', '.oooooooo.'];
const COIN_COLORS = { o: C.ink, H: C.goldHi, L: C.gold, M: C.goldMid, D: C.goldLo };
function template(rows, colors, x0, y0) {
  const px = new Map();
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (colors[ch]) px.set(key(x0 + x, y0 + y), colors[ch]); }));
  return px;
}
// A stack of n coins whose bottom coin's lowest row sits at `base`. Bottom coin first.
// Coins sit slightly off-centre, like a hand-stacked pile.
const WOBBLE = [0, 1, 0, -1, 0, 1];
function coinStack(x0, base, n) {
  const coins = [];
  for (let i = 0; i < n; i++) {
    const top = i === n - 1;
    const rows = top ? COIN_FACE : COIN_SLAB;
    coins.push(template(rows, COIN_COLORS, x0 + WOBBLE[i % WOBBLE.length], base - (rows.length - 1) - i * 3));
  }
  return coins;
}

// ---------- the icons ----------
const ICONS = {};

// The Spin button's gold ring, shared by every control border: three one-pixel bands
// (0 outer, 1 middle, 2 inner), shaded by the angle `a` around the centre (0 = right,
// 90 = down, 180 = left, 270 = up), so light falls from the top left.
// `tone` swaps the gold stops for another palette (the header buttons use purple).
function ringGold(band, a, tone) {
  const hi = tone ? tone.hi : C.goldHi;
  const base = tone ? tone.base : C.gold;
  const mid = tone ? tone.mid : C.goldMid;
  const lo = tone ? tone.lo : C.goldLo;
  if (band === 0) return (a > 160 && a < 290) ? mid : lo;
  if (band === 2) return (a > 180 && a < 300) ? lo : mid;
  return (a > 190 && a < 280) ? hi : (a > 20 && a < 110) ? mid : base;
}

// Spin: gold ring, pink disc, a shine, and two white arrows that can rotate.
ICONS.spin = (() => {
  const W = 32, H = 32, cx = 16, cy = 16;
  const outer = mask(W, H, (x, y) => dist(x, y, cx, cy) <= 14.6);
  const discM = mask(W, H, (x, y) => dist(x, y, cx, cy) <= 11.7);
  const ringM = minus(outer, discM);
  const ring = paint(fill(ring8(outer, W, H), C.ink), shade(ringM, {
    fn: (x, y) => {
      const a = ang(x + .5, y + .5, cx, cy), d = dist(x + .5, y + .5, cx, cy);
      return ringGold(d > 13.8 ? 0 : d < 12.6 ? 2 : 1, a);
    },
  }));
  const disc = shade(discM, {
    fn: (x, y) => {
      const px = x + .5, py = y + .5, d = dist(px, py, cx, cy);
      if (d > 10.8) return C.pinkEdge;
      if (dist(px, py, 10, 9) < 2.2) return C.pinkHi;
      if (dist(px, py, 11, 10) < 4.5) return C.pinkLt;
      if (dist(px, py, 20.5, 21) < 6) return C.pinkLo;
      return C.pink;
    },
  });
  const shine = new Map([[9, 8], [10, 7], [11, 7], [8, 9], [8, 10]].map(([x, y]) => [key(x, y), C.shine]));
  const [a, b] = arrowPair(W, H, cx, cy, 5.6, 8.6, 3.0, 11.2, 40);
  const arrow = m => paint(shift(fill(m, C.pinkEdge), 0, 1), shade(m, { hi: C.white, base: C.white, lo: C.whiteLo }));
  return { w: W, h: H, parts: [
    ['ring', ring], ['disc', disc], ['shine', shine],
    { group: 'arrows', parts: [['arrow-a', arrow(a)], ['arrow-b', arrow(b)]] },
  ] };
})();

// Autoplay: two chasing gold arrows.
ICONS.auto = (() => {
  const W = 24, H = 24, cx = 12, cy = 12;
  const [a, b] = arrowPair(W, H, cx, cy, 5.4, 8.5, 2.6, 11.3, 42);
  const gold = { hi: C.goldHi, base: C.gold, lo: C.goldLo };
  return { w: W, h: H, parts: [
    { group: 'arrows', parts: [['arrow-a', solid(a, W, H, gold)], ['arrow-b', solid(b, W, H, gold)]] },
  ] };
})();

// A rounded rectangle from (x0,y0) to (x1,y1) in pixel-edge units, with corner radius r.
const roundRect = (w, h, x0, y0, x1, y1, r) => mask(w, h, (x, y) => {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.min(Math.max(x, x0 + r), x1 - r), cy = Math.min(Math.max(y, y0 + r), y1 - r);
  return dist(x, y, cx, cy) <= r;
});

// The Spin ring as a rounded-rectangle border, W×H: dark outline, the three gold bands,
// a dark inner edge (like the disc's), then the face; 5 pixels deep. Every layer is a
// rounded rectangle one pixel smaller in radius than the one outside it, so with an outer
// radius of 8 the inner edge (4) and the face (3) are rounded too, not square.
// Pixels on the straight runs take the angle of their side, so the run is one colour;
// corner pixels take their true angle, so the shading turns the corner as on the ring.
// A frame image must be at least 2 × RING + 1 pixels each way.
const RING = 8;
function ringFrame(W, H, { face, edge, ring }) {
  const outer = roundRect(W, H, 0, 0, W, H, RING);
  const bands = [1, 2, 3].map(i => roundRect(W, H, i, i, W - i, H - i, RING - i));
  const edgeM = roundRect(W, H, 4, 4, W - 4, H - 4, RING - 4);
  const body = roundRect(W, H, 5, 5, W - 5, H - 5, RING - 5);
  const angleOf = (x, y) => {
    const midX = x >= RING && x < W - RING, midY = y >= RING && y < H - RING;
    if (midX) return y < H / 2 ? 270 : 90;
    if (midY) return x < W / 2 ? 180 : 0;
    return ang(x + .5, y + .5, W / 2, H / 2);
  };
  const band = (m, i) => new Map([...m].map(k => { const [x, y] = unkey(k); return [k, ringGold(i, angleOf(x, y), ring)]; }));
  return paint(
    fill(outer, C.ink),
    band(minus(bands[0], bands[1]), 0),
    band(minus(bands[1], bands[2]), 1),
    band(minus(bands[2], edgeM), 2),
    fill(edgeM, edge),
    typeof face === 'function' ? new Map([...body].map(k => { const [x, y] = unkey(k); return [k, face(x, y)]; })) : fill(body, face),
  );
}

// Bet keys: a pink key in the Spin ring's border, and a separate glyph.
function betKey(glyphM) {
  const W = 22, H = 22;
  const key_ = ringFrame(W, H, { edge: C.pinkEdge, face: (x, y) => (y <= 6 ? C.pinkLt : y >= 15 ? C.pinkLo : C.pink) });
  const glyph = paint(fill(ring8(glyphM, W, H), C.pinkEdge), shade(glyphM, { hi: C.goldHi, base: C.gold, lo: C.goldMid }));
  return { w: W, h: H, parts: [['key', key_], ['glyph', glyph]] };
}
const bar = (W, H, x0, x1, y0, y1) => mask(W, H, (x, y, i, j) => i >= x0 && i <= x1 && j >= y0 && j <= y1);
ICONS.minus = betKey(bar(22, 22, 7, 14, 10, 11));
ICONS.plus = betKey(union(bar(22, 22, 7, 14, 10, 11), bar(22, 22, 10, 11, 7, 14)));

// Balance: two coin stacks, every coin its own part.
ICONS.coins = (() => {
  const back = coinStack(11, 15, 3), front = coinStack(2, 19, 3);
  return { w: 22, h: 20, parts: [
    { group: 'stack', parts: [...back, ...front].map((px, i) => ['coin coin-' + (i + 1), px]) },
  ] };
})();

// Max bet: a tall stack, a short stack and an up arrow.
ICONS.maxbet = (() => {
  const W = 24, H = 24;
  const tall = coinStack(2, 23, 5), short = coinStack(12, 23, 2);
  const boostM = union(
    mask(W, H, (x, y) => inPoly(x, y, [[19.5, 0.5], [23.5, 5.5], [15.5, 5.5]])),
    bar(W, H, 18, 20, 5, 9),
  );
  const boost = solid(boostM, W, H, { hi: '#d6ffe0', base: '#52ff79', lo: '#1fae4b' });
  return { w: W, h: H, parts: [
    { group: 'stack', parts: [...tall, ...short].map((px, i) => ['coin coin-' + (i + 1), px]) },
    ['boost', boost],
  ] };
})();

// Win: a trophy built from handles, cup, base and sparkles.
ICONS.trophy = (() => {
  const W = 24, H = 24, cx = 12;
  const gold = { hi: C.goldHi, base: C.gold, lo: C.goldLo,
    fn: (x, y, tl, br) => (tl ? null : br ? null : x < cx - 2 ? C.goldHi : x > cx + 2 ? C.goldMid : null) };
  const cupM = union(
    bar(W, H, 5, 18, 3, 4),
    mask(W, H, (x, y) => y >= 5 && y <= 14 && ((x - cx) / 6.3) ** 2 + ((y - 5) / 9.2) ** 2 <= 1),
  );
  const handle = side => mask(W, H, (x, y) => {
    const hx = cx + side * 6.4, d = dist(x, y, hx, 8);
    return d >= 1.5 && d <= 3.3;
  });
  const handlesM = union(handle(-1), handle(1));
  const baseM = union(bar(W, H, 10, 13, 14, 16), bar(W, H, 8, 15, 17, 18), bar(W, H, 6, 17, 19, 21));
  const emblem = new Map([[12, 6], [11, 7], [12, 7], [13, 7], [12, 8]].map(([x, y]) => [key(x, y), C.goldHi]));
  const sparkle = (x, y) => [[x, y - 1], [x - 1, y], [x, y], [x + 1, y], [x, y + 1]];
  const sparkles = new Map([...sparkle(21, 2), ...sparkle(2, 13)].map(([x, y]) => [key(x, y), C.white]));
  return { w: W, h: H, parts: [
    ['handles', solid(handlesM, W, H, gold)],
    ['base', solid(baseM, W, H, gold)],
    ['cup', paint(solid(cupM, W, H, gold), emblem)],
    ['sparkles', sparkles],
  ] };
})();

// ---------- header buttons (16×16) ----------
// Solid gold icons with a dark amber outline, lit from the top left: a house, a chunky
// question mark, a speaker with two waves, a gear.
const PINK = { hi: C.pinkHi, base: C.pinkLt, lo: C.pinkLo };
const HG = { hi: '#fff3a6', base: '#ffc928', lo: '#e08a00' };
const HINK = '#6a2f00';
const hsolid = (m, W, H) => paint(fill(ring8(m, W, H), HINK), shade(m, HG));
const glyphM = (rows, x0, y0, W, H) => mask(W, H, (cx, cy, x, y) => { const r = rows[y - y0]; return r !== undefined && r[x - x0] === 'X'; });

// Every header glyph is 12 pixels tall (rows 2–13), so with its outline each icon fills
// rows 1–14 of the 16×16 grid: the four icons render at exactly the same height.
ICONS.home = (() => {
  const W = 16, H = 16;
  const m = glyphM([
    '......X......',
    '.....XXX.....',
    '....XXXXX....',
    '...XXXXXXX...',
    '..XXXXXXXXX..',
    '.XXXXXXXXXXX.',
    'XXXXXXXXXXXXX',
    '.XXXXXXXXXXX.',
    '.XXXXXXXXXXX.',
    '.XXXXXXXXXXX.',
    '.XXXXXXXXXXX.',
    '.XXXXXXXXXXX.',
  ], 1, 2, W, H);
  const door = fill(bar(W, H, 6, 8, 9, 13), HINK);
  return { w: W, h: H, parts: [['house', paint(hsolid(m, W, H), door)]] };
})();

ICONS.help = (() => {
  const W = 16, H = 16;
  const m = glyphM([
    '..XXXXX..',
    '.XXXXXXX.',
    'XXX...XXX',
    'XXX...XXX',
    '.....XXX.',
    '....XXX..',
    '...XXX...',
    '...XXX...',
    '...XXX...',
    '.........',
    '...XXX...',
    '...XXX...',
  ], 3, 2, W, H);
  return { w: W, h: H, parts: [['mark', hsolid(m, W, H)]] };
})();

ICONS.sound = (() => {
  const W = 16, H = 16;
  const spkM = glyphM([
    '.....XX',
    '....XXX',
    '...XXXX',
    'XXXXXXX',
    'XXXXXXX',
    'XXXXXXX',
    'XXXXXXX',
    'XXXXXXX',
    'XXXXXXX',
    '...XXXX',
    '....XXX',
    '.....XX',
  ], 1, 2, W, H);
  const w1 = glyphM(['X.', '.X', '.X', '.X', '.X', 'X.'], 10, 5, W, H);
  const w2 = glyphM(['X.', '.X', '.X', '.X', '.X', '.X', '.X', '.X', '.X', 'X.'], 13, 3, W, H);
  const xM = glyphM(['X...X', '.X.X.', '..X..', '.X.X.', 'X...X'], 10, 5, W, H);
  return { w: W, h: H, parts: [
    ['speaker', hsolid(spkM, W, H)],
    { group: 'waves', parts: [['wave wave-1', hsolid(w1, W, H)], ['wave wave-2', hsolid(w2, W, H)]] },
    ['mute', shade(xM, PINK)],
  ] };
})();

ICONS.settings = (() => {
  const W = 16, H = 16, c = 8;
  const gearM = mask(W, H, (x, y) => {
    const d = dist(x, y, c, c), a = ang(x, y, c, c);
    const off = Math.abs(((a + 22.5) % 45) - 22.5);
    return d <= 4.4 || (d <= 5.95 && off <= 13);
  });
  const hole = fill(mask(W, H, (x, y) => dist(x, y, c, c) <= 1.9), HINK);
  return { w: W, h: H, parts: [['gear', paint(hsolid(gearM, W, H), hole)]] };
})();
// ---------- pixel frames (9-slice borders for the stations) ----------
// 18×18 copies of the Spin ring border (ringFrame above). CSS uses them as
// `border-image: url(frame-…svg) 8 fill / <8 art pixels>`, at the Spin button's pixel size,
// so every control and popup has the same border as Spin.
// Header buttons beside the logo: the same face as `purple`, with a purple ring instead of gold.
const VIOLET_RING = { hi: '#f0d4ff', base: '#d56cff', mid: '#b23ef0', lo: '#7a22c8' };
const VIOLET_RING_HOVER = { hi: '#f7e6ff', base: '#e08cff', mid: '#c45cff', lo: '#8d34d6' };
const FRAME_COLORS = {
  dark: { face: '#24073f', edge: '#12021f' },
  purple: { face: '#3d1290', edge: '#22075a' },
  'purple-hover': { face: '#4d18ad', edge: '#2c0a6e' },
  violet: { face: '#3d1290', edge: '#22075a', ring: VIOLET_RING },
  'violet-hover': { face: '#4d18ad', edge: '#2c0a6e', ring: VIOLET_RING_HOVER },
  win: { face: '#3a0a5c', edge: '#1c0533' },
  modal: { face: '#21064e', edge: '#12021f' },
  // The reel cabinet's single ring: a dark face behind the reels.
  reels: { face: '#12002f', edge: '#08001a' },
  'cabinet-hot': { face: '#35071d', edge: '#1c030f' },  // the cabinet during Hotfix free spins
};
const FRAMES = Object.fromEntries(Object.entries(FRAME_COLORS).map(([n, c]) => [n, { w: 18, h: 18, px: ringFrame(18, 18, c) }]));
// Borderless tiles for pieces too small to carry the full ring (the SPIN label, the on/off
// switch, payout cells and the like): the same rounded pixel corners, filled, with no band.
// 10×10, radius 4; CSS uses them as `border-image: url(tile-…svg) 4 fill / <4 art pixels>`.
const TILE_COLORS = {
  label: '#2a0656',
  off: '#3a1670',
  on: '#2fe06b',
  knob: '#ffe45a',
  reel: '#21074e',
};
for (const [n, face] of Object.entries(TILE_COLORS)) FRAMES['tile:' + n] = { w: 10, h: 10, px: fill(roundRect(10, 10, 0, 0, 10, 10, 4), face) };
// Popup close button: a chunky pixel ✕ (2×2 blocks on a 5×5 grid) in pale lavender.
ICONS.close = (() => {
  const W = 12, H = 12;
  const m = mask(W, H, (cx, cy, x, y) => {
    const bx = Math.floor((x - 1) / 2), by = Math.floor((y - 1) / 2);
    return x >= 1 && y >= 1 && bx <= 4 && by <= 4 && (bx === by || bx + by === 4);
  });
  return { w: W, h: H, parts: [['x', solid(m, W, H, { hi: '#ffffff', base: '#e8dcff', lo: '#b89ae8' })]] };
})();

// Popup cards: flat tiles with the rounded pixel corners and a one-pixel bevel (a lighter top
// row, a darker bottom row). 10×10, radius 4; CSS: `border-image: url(card-…svg) 4 fill / <4 px>`.
function cardFrame({ face, hi, lo }) {
  const m = roundRect(10, 10, 0, 0, 10, 10, 4);
  return new Map([...m].map(k => { const [x, y] = unkey(k); return [k, !m.has(key(x, y - 1)) ? hi : !m.has(key(x, y + 1)) ? lo : face]; }));
}
const CARD_COLORS = {
  row: { face: '#221048', hi: '#34196c', lo: '#150832' },          // settings rows, paytable rows, toggle row, stats
  'row-hover': { face: '#2b1459', hi: '#3f2082', lo: '#190a3b' },
  track: { face: '#0f0428', hi: '#080118', lo: '#2a1556' },         // segmented-control track (inset)
  gold: { face: '#ffc928', hi: '#fff0a0', lo: '#c27200' },          // primary button, chosen option or tab
  'gold-hover': { face: '#ffd650', hi: '#fff6c4', lo: '#d08300' },
  ghost: { face: '#2a1260', hi: '#3d1d86', lo: '#170838' },         // secondary button, close button
  'ghost-hover': { face: '#351876', hi: '#4b26a0', lo: '#1c0a44' },
  chip: { face: '#170838', hi: '#251052', lo: '#0c0322' },          // payout cells, symbol boxes, payline grids
};
for (const [n, c] of Object.entries(CARD_COLORS)) FRAMES['card:' + n] = { w: 10, h: 10, px: cardFrame(c) };

// The Spin button's pulse: a one-pixel gold ring, scaled up by CSS.
FRAMES['spin-pulse'] = { w: 32, h: 32, px: fill(minus(mask(32, 32, (x, y) => dist(x, y, 16, 16) <= 15.9), mask(32, 32, (x, y) => dist(x, y, 16, 16) <= 14.9)), C.gold) };

// ---------- SVG output ----------
function partSvg(cls, px) {
  const byColor = new Map();
  for (const [k, c] of px) { if (!byColor.has(c)) byColor.set(c, []); byColor.get(c).push(unkey(k)); }
  const paths = [];
  for (const [color, pts] of byColor) {
    pts.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    let d = '';
    for (let i = 0; i < pts.length;) {
      const [x, y] = pts[i]; let n = 1;
      while (i + n < pts.length && pts[i + n][1] === y && pts[i + n][0] === x + n) n++;
      d += `M${x} ${y}h${n}v1h-${n}z`; i += n;
    }
    paths.push(`<path fill="${color}" d="${d}"/>`);
  }
  const names = cls.split(' ').map(c => 'ni-' + c).join(' ');
  return `<g class="${names}">${paths.join('')}</g>`;
}
function partsSvg(parts) {
  return parts.map(p => Array.isArray(p) ? partSvg(p[0], p[1]) : `<g class="ni-${p.group}">${partsSvg(p.parts)}</g>`).join('');
}
function iconSvg(name, standalone) {
  const { w, h, parts } = ICONS[name];
  const ns = standalone ? ' xmlns="http://www.w3.org/2000/svg"' : '';
  return `<svg${ns} class="ni ni-${name}" data-icon="${name}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${partsSvg(parts)}</svg>`;
}

mkdirSync('assets/ui/nav', { recursive: true });
for (const name of Object.keys(ICONS)) writeFileSync(`assets/ui/nav/${name}.svg`, iconSvg(name, true) + '\n');
for (const [name, f] of Object.entries(FRAMES)) {
  const file = name === 'spin-pulse' ? name : name.includes(':') ? name.replace(':', '-') : 'frame-' + name;
  writeFileSync(`assets/ui/nav/${file}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f.w} ${f.h}" width="${f.w}" height="${f.h}" shape-rendering="crispEdges">${partSvg('frame', f.px)}</svg>\n`);
}

let html = readFileSync('index.html', 'utf8');
const found = new Set();
html = html.replace(/<svg\b[^>]*\bdata-icon="([a-z-]+)"[^>]*>[\s\S]*?<\/svg>/g, (whole, name) => {
  if (!ICONS[name]) throw new Error(`index.html asks for unknown nav icon "${name}"`);
  found.add(name);
  return iconSvg(name, false);
});
writeFileSync('index.html', html);
console.log(`wrote ${Object.keys(ICONS).length} icons and ${Object.keys(FRAMES).length} frames to assets/ui/nav/; inlined ${[...found].join(', ') || 'none'} in index.html`);
