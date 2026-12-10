// Checks the game script for mistakes that are easy to make when it is spread over many files:
// names used but never defined (a typo or a renamed function), duplicate object keys, unreachable code,
// and names defined but never used (leftovers). Run: node tools/lint.mjs
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Linter } from 'eslint';
import globals from 'globals';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src', 'game');
const order = readFileSync(join(src, 'ORDER'), 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
const parts = order.map(f => ({ f, code: readFileSync(join(src, f), 'utf8') }));
const code = parts.map(p => p.code).join('');
// map a line of the joined script back to its part file
const starts = []; let line = 1;
for (const p of parts) { starts.push({ f: p.f, line }); line += p.code.split('\n').length - 1; }
const where = l => { let s = starts[0]; for (const x of starts) if (x.line <= l) s = x; return `${s.f}:${l - s.line + 1}`; };

const linter = new Linter();
const msgs = linter.verify(code, {
  languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: { ...globals.browser, THREE: 'readonly' } },
  rules: {
    'no-undef': 'error', 'no-dupe-keys': 'error', 'no-redeclare': 'error', 'no-unreachable': 'warn',
    'no-unused-vars': ['warn', { vars: 'all', args: 'none', caughtErrors: 'none' }],
  },
});
// wipeTest deliberately sets a canvas width to itself (that clears the canvas)
const shown = msgs.filter(m => !(m.ruleId === 'no-self-assign'));
for (const m of shown) console.log(`${m.severity === 2 ? 'ERROR' : 'warn '} ${where(m.line)}  ${m.message}`);
const errors = shown.filter(m => m.severity === 2).length;
console.log(shown.length ? `${errors} error(s), ${shown.length - errors} warning(s)` : 'lint: clean');
process.exit(errors ? 1 : 0);
