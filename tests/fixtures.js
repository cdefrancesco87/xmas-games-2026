// Il sito si apre al suo indirizzo vero, ma i file sono quelli di questa cartella: niente rete e niente server
const fs = require('node:fs');
const path = require('node:path');
const { test: base, expect } = require('@playwright/test');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://cdefrancesco87.github.io/xmas-games-2026/';
const TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};
const HOUR = 60 * 60 * 1000;

/** Caso ripetibile: ogni prova vede sempre la stessa partita */
function seedRandom() {
  let seed = 20261225;
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Le regole a diapositive risultano già viste, così le partite cominciano subito */
function skipRules() {
  for (const mode of ['krampus', 'runner', 'factory']) localStorage.setItem(`regole-${mode}`, 1);
}

const test = base.extend({
  /** Un errore nella pagina o un file mancante fa fallire qualunque prova */
  problems: [
    async ({}, use) => {
      const problems = [];
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],

  site: async ({ context, page, problems }, use) => {
    const site = {
      version: 1,
      date: Date.now() - 24 * HOUR,
      offline: false,
      stale: false, // la rete annuncia la versione nuova ma dà ancora i file vecchi
      pageLoads: 0,

      publish() {
        site.version++;
        site.date += HOUR;
      },

      async open(address = '', { rules = false } = {}) {
        if (!rules) await context.addInitScript(skipRules);
        await page.goto(SITE + address);
        await page.evaluate(() => document.fonts.ready);
      },

      /** Ferma il ciclo del gioco: da qui in poi il tempo avanza solo quando lo dice la prova */
      freeze: () =>
        page.evaluate(() => {
          window.requestAnimationFrame = () => 0;
        }),
    };

    page.on('pageerror', (error) => problems.push(error.message));
    await context.addInitScript(seedRandom);
    await context.route('**/*', async (route) => {
      const request = route.request();
      const address = request.url().split(/[?#]/)[0];
      if (site.offline || !address.startsWith(SITE)) return route.abort();
      const name = address.slice(SITE.length);
      const file = path.join(ROOT, !name || name.endsWith('/') ? `${name}index.html` : name);
      if (!fs.existsSync(file)) {
        problems.push(`missing file: ${name}`);
        return route.fulfill({ status: 404 });
      }
      const reading = request.method() === 'GET';
      if (reading && file.endsWith('.html')) site.pageLoads++;
      const date = site.stale && reading ? site.date - HOUR : site.date;
      let body = fs.readFileSync(file);
      if (name === 'js/main.js') body = `${body}\nwindow.VERSION = ${site.version};`;
      await route.fulfill({
        body,
        headers: { 'content-type': TYPES[path.extname(file)], 'last-modified': new Date(date).toUTCString() },
      });
    });
    await use(site);
  },
});

module.exports = { test, expect, ROOT, SITE };
