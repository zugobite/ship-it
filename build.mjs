// Compiles src/game.js (modern JS) to game.js (ES5 + the polyfills it needs) so the game
// runs on old and slow phones. Run: npm install && npm run build
import { readFileSync, writeFileSync } from 'node:fs';
import { transformSync } from '@babel/core';
import { build } from 'esbuild';

const src = readFileSync('src/game.js', 'utf8');
const { code } = transformSync(`(function(){\n${src}\n})();`, {
  babelrc: false,
  configFile: false,
  sourceType: 'module',
  presets: [['@babel/preset-env', {
    targets: { chrome: '49', ios: '10', android: '5', safari: '10' },
    useBuiltIns: 'usage',
    corejs: '3.40',
    modules: false,
    bugfixes: true,
  }]],
});
writeFileSync('.build-tmp.js', code);
await build({
  entryPoints: ['.build-tmp.js'],
  bundle: true,
  minify: true,
  target: 'es5',
  format: 'iife',
  outfile: 'game.js',
  legalComments: 'none',
});
console.log('built game.js', (readFileSync('game.js').length / 1024).toFixed(1) + ' KB');
