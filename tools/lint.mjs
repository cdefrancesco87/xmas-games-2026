// Controlla formattazione e errori comuni; con --fix riscrive i file con la formattazione giusta
import fs from 'node:fs';
import path from 'node:path';
import { ESLint } from 'eslint';
import globals from 'globals';
import prettier from 'prettier';

const FOLDERS = ['js', 'css', 'en', 'tests', 'tools'];
const FILES = ['index.html', 'playwright.config.js'];
const fix = process.argv.includes('--fix');
const problems = [];

const walk = (folder) =>
  fs
    .readdirSync(folder, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory() ? walk(path.join(folder, entry.name)) : path.join(folder, entry.name),
    );

for (const file of [...FILES, ...FOLDERS.flatMap(walk)]) {
  const source = fs.readFileSync(file, 'utf8');
  const options = { ...(await prettier.resolveConfig(file)), filepath: file };
  if (await prettier.check(source, options)) continue;
  if (fix) fs.writeFileSync(file, await prettier.format(source, options));
  else problems.push(`${file}: formatting, run npm run format`);
}

// Gli script del gioco condividono le variabili globali: si controllano insieme, nell'ordine della pagina
const page = fs.readFileSync('index.html', 'utf8');
const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map(([, src]) => src);
const lines = scripts.flatMap((file) =>
  fs
    .readFileSync(file, 'utf8')
    .split('\n')
    .map((text, i) => ({ text, place: `${file}:${i + 1}` })),
);
const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: {
    languageOptions: { ecmaVersion: 2022, sourceType: 'script', globals: globals.browser },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['error', { caughtErrors: 'none' }],
      'no-dupe-keys': 'error',
      'no-redeclare': ['error', { builtinGlobals: false }],
      'one-var': ['error', 'never'],
      curly: ['error', 'multi-line'],
      'object-shorthand': 'error',
      'prefer-template': 'error',
    },
  },
});
const [result] = await eslint.lintText(lines.map(({ text }) => text).join('\n'));
for (const { line, message } of result.messages) problems.push(`${lines[line - 1]?.place}: ${message}`);

for (const problem of problems) console.error(problem);
process.exitCode = problems.length ? 1 : 0;
