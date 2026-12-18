// Ship It! Slots visual style kit: the materials from the master logo, shared by the logo and every icon.
// Electric cyan glass, deep indigo outlines, hot pink neon, polished gold, glossy silver and red, white speculars.
// Light comes from the top left. Everything here is plain SVG (gradients + a few blur filters), no rasters.
import { readFileSync } from 'node:fs';
import opentype from 'opentype.js';

export const font = f => { const b = readFileSync(`node_modules/@fontsource/rubik/files/${f}`); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
export const f2 = n => +(+n).toFixed(1);

export const PAL = {
  ink: '#1a0650', ink2: '#060352', deep: '#25086c', purple: '#5909db', violet: '#a736f8',
  cyan: '#12e8fc', blue: '#0293f1', navy: '#032d98',
  pink: '#f806b2', magenta: '#eb0397', pinkGlow: '#fa5deb',
  gold: '#f6b904', red: '#f1023c', white: '#ffffff',
};

const lin = (id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1, extra = '') =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${extra}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const rad = (id, stops, cx = .5, cy = .5, r = .5, extra = '') =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" ${extra}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;

// Shared gradients (objectBoundingBox, so they work on any shape) and glow filters.
export function defs(blur = 1) {
  return [
    lin('mCyan', [[0, '#e6feff'], [.18, '#90fafc'], [.42, '#37f2fd'], [.62, '#05c0fb'], [.82, '#016fd8'], [1, '#024bbb']]),
    lin('mCyanSide', [[0, '#032d98'], [1, '#060352']]),
    lin('mPink', [[0, '#ffc6f4'], [.2, '#fa5deb'], [.45, '#f806b2'], [.75, '#d5027b'], [1, '#9c024f']]),
    lin('mPinkSide', [[0, '#8a0250'], [1, '#4a012a']]),
    lin('mGold', [[0, '#fffbd0'], [.18, '#fcf360'], [.4, '#fce70f'], [.62, '#f6b904'], [.82, '#d89606'], [1, '#934102']]),
    lin('mGoldH', [[0, '#934102'], [.12, '#d89606'], [.35, '#fcf360'], [.5, '#fffbd0'], [.65, '#fce70f'], [.88, '#d89606'], [1, '#934102']], 0, 0, 1, 0),
    lin('mSilver', [[0, '#6b587d'], [.1, '#b39ebc'], [.26, '#efe4ef'], [.42, '#ffffff'], [.62, '#f6f0f7'], [.82, '#c8b9ce'], [.94, '#826f91'], [1, '#533f66']]),
    lin('mChrome', [[0, '#6b587d'], [.3, '#ffffff'], [.55, '#c8b9ce'], [1, '#533f66']], 0, 0, 1, 0),
    lin('mPurple', [[0, '#a736f8'], [.5, '#5909db'], [1, '#25086c']]),
    lin('mGloss', [[0, '#fff', .9], [1, '#fff', 0]]),
    lin('mShadeV', [[0, '#1a0650', .6], [.18, '#1a0650', .05], [.3, '#1a0650', 0], [.72, '#1a0650', 0], [.86, '#1a0650', .16], [1, '#1a0650', .65]]),
    lin('mShadeH', [[0, '#1a0650', .3], [.14, '#1a0650', 0], [.86, '#1a0650', 0], [1, '#1a0650', .3]], 0, 0, 1, 0),
    lin('mSpec', [[0, '#fff', 0], [.5, '#fff', .9], [1, '#fff', 0]]),
    rad('mRed', [[0, '#ffd6d6'], [.16, '#ff6a7a'], [.45, '#f1023c'], [.78, '#be0212'], [1, '#5c0108']], .36, .3, .75),
    rad('mOrbGlow', [[0, '#fff', .95], [.3, '#c3fcfd', .7], [1, '#12e8fc', 0]]),
    rad('mDrop', [[0, '#000', .5], [1, '#000', 0]]),
    `<filter id="fGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${10 * blur}"/></filter>`,
    `<filter id="fGlowS" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${4 * blur}"/></filter>`,
    `<filter id="fGlowXS" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${1.6 * blur}"/></filter>`,
  ].join('\n');
}

let uid = 0;
// A dimensional "neon glass" object from any closed path d:
// purple halo, thick indigo outline, extrusion, gradient face, neon rim, top gloss.
export function solid(d, o = {}) {
  const {
    face = 'mCyan', side = 'mCyanSide', rim = '#c3fcfd', halo = PAL.violet, out = 22, depth = 12, dx = .3,
    ink = PAL.ink, rimW = 5, gloss = .45, glossTo = .5, haloW = 40, haloOp = .75, bbox,
  } = o;
  const id = `s${uid++}`;
  const use = (a = '') => `<use href="#${id}" xlink:href="#${id}" ${a}/>`;
  let s = `<defs><path id="${id}" d="${d}"/><clipPath id="${id}c">${use()}</clipPath></defs>`;
  if (halo) s += `<g filter="url(#fGlow)" opacity="${haloOp}">${use(`fill="${halo}" stroke="${halo}" stroke-width="${haloW}" stroke-linejoin="round" transform="translate(0 ${depth / 2})"`)}</g>`;
  s += use(`fill="${ink}" stroke="${ink}" stroke-width="${out}" stroke-linejoin="round" transform="translate(${f2(depth * dx)} ${depth})"`);
  s += use(`fill="${ink}" stroke="${ink}" stroke-width="${out}" stroke-linejoin="round"`);
  for (let i = depth; i >= 1; i--) s += use(`fill="url(#${side})" transform="translate(${f2(i * dx)} ${i})"`);
  s += use(`fill="url(#${face})"`);
  if (rim) s += `<g clip-path="url(#${id}c)">${use(`fill="none" stroke="${rim}" stroke-width="${rimW * 2}" stroke-opacity=".95"`)}<g filter="url(#fGlowXS)">${use(`fill="none" stroke="#fff" stroke-width="${rimW * .8}"`)}</g></g>`;
  if (gloss && bbox) {
    const [x1, y1, x2, y2] = bbox, h = y2 - y1, cut = y1 + h * glossTo;
    s += `<g clip-path="url(#${id}c)"><path d="M ${f2(x1 - 20)} ${f2(y1 - 20)} H ${f2(x2 + 20)} V ${f2(cut - h * .06)} Q ${f2((x1 + x2) / 2)} ${f2(cut + h * .06)} ${f2(x1 - 20)} ${f2(cut - h * .06)} Z" fill="url(#mGloss)" opacity="${gloss}"/></g>`;
  }
  return s;
}

// 4-point sparkle with a soft cyan glow
export function sparkle(x, y, r, rot = 0) {
  const p = (k) => `M ${f2(x)} ${f2(y - r)} Q ${f2(x + r * .12 * k)} ${f2(y - r * .12 * k)} ${f2(x + r)} ${f2(y)} Q ${f2(x + r * .12 * k)} ${f2(y + r * .12 * k)} ${f2(x)} ${f2(y + r)} Q ${f2(x - r * .12 * k)} ${f2(y + r * .12 * k)} ${f2(x - r)} ${f2(y)} Q ${f2(x - r * .12 * k)} ${f2(y - r * .12 * k)} ${f2(x)} ${f2(y - r)} Z`;
  return `<g transform="rotate(${rot} ${f2(x)} ${f2(y)})"><circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r * .55)}" fill="url(#mOrbGlow)"/><path d="${p(1)}" fill="#fff"/></g>`;
}

// glossy red ball with outline and specular
export function redBall(x, y, r, ink = PAL.ink) {
  return `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r + r * .07)}" fill="${ink}"/><circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" fill="url(#mRed)"/>` +
    `<ellipse cx="${f2(x - r * .34)}" cy="${f2(y - r * .42)}" rx="${f2(r * .36)}" ry="${f2(r * .2)}" fill="#fff" opacity=".92" transform="rotate(-28 ${f2(x - r * .34)} ${f2(y - r * .42)})"/>` +
    `<ellipse cx="${f2(x + r * .3)}" cy="${f2(y + r * .52)}" rx="${f2(r * .3)}" ry="${f2(r * .1)}" fill="#ff9aa6" opacity=".45" transform="rotate(-20 ${f2(x + r * .3)} ${f2(y + r * .52)})"/>`;
}

// translate an opentype path, optionally wrapping y onto a cylinder around cy with radius R
export function pathD(path, dx, dy, wrap) {
  const X = x => x + dx, Y = y => { const v = y + dy; if (!wrap) return v; const s = v - wrap.cy; return wrap.cy + wrap.R * Math.sin(s / wrap.R); };
  return path.commands.map(c => {
    switch (c.type) {
      case 'M': case 'L': return `${c.type}${f2(X(c.x))} ${f2(Y(c.y))}`;
      case 'Q': return `Q${f2(X(c.x1))} ${f2(Y(c.y1))} ${f2(X(c.x))} ${f2(Y(c.y))}`;
      case 'C': return `C${f2(X(c.x1))} ${f2(Y(c.y1))} ${f2(X(c.x2))} ${f2(Y(c.y2))} ${f2(X(c.x))} ${f2(Y(c.y))}`;
      default: return 'Z';
    }
  }).join('');
}

export const svgOpen = (vb, label) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${vb}" role="img" aria-label="${label}"><title>${label}</title>`;
