import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const base = process.argv[2] || 'http://127.0.0.1:8080/game/';
await Promise.all(
  [chromium, webkit].map(async (engine) => {
    const browser = await engine.launch();
    try {
      const width = engine === chromium ? 1366 : 375;
      const p = await browser.newPage({
        viewport: { width, height: width === 1366 ? 820 : 844 },
        reducedMotion: 'reduce',
      });
      const errors = [];
      p.on('pageerror', (err) => errors.push(err.message));
      p.on('response', (resp) => {
        if (resp.status() >= 400) errors.push(resp.url());
      });
      p.setDefaultTimeout(9000);
      const click = (selector) => p.locator(selector).click();
      const wait = (selector) => p.locator(selector).first().waitFor();
      const fits = async () =>
        assert(
          await p.evaluate(
            () =>
              document.body.scrollWidth <= innerWidth &&
              [...document.querySelectorAll('dialog[open]')].every(
                (d) => d.scrollWidth <= d.clientWidth + 1,
              ),
          ),
        );
      const snap = async (label) => {
        if (process.env.SHOTS)
          await p.screenshot({
            path: process.env.SHOTS + '/' + label + width + '.png',
            fullPage: true,
          });
      };
      const score = async (n) =>
        assert.equal(await p.locator('#score').textContent(), n + ' / 18');
      async function solve(mode) {
        await wait('#board:not(.solved) .tile');
        await click('#hint');
        if (mode === 'A') await p.locator('.tile.hint').first().click();
        await p.locator('.hint').last().click();
      }
      await p.goto(base + '#city');
      await wait('#render canvas');
      await click('#map .close');
      await click('#about');
      await click('#info .close');
      await click('nav button:last-child');
      assert.equal(await p.locator('#route button:disabled').count(), 6);
      await fits();
      await click('#resume');
      await click('[data-id="2"]');
      await click('[data-id="2"]');
      await score(0);
      for (let level = 0; level < 18; level++) {
        const mode = 'ABC'[Math.floor(level / 6)];
        for (let sub = 0; sub < [1, 1, 1, 2, 2, 3][level % 6]; sub++) {
          await wait('#board:not(.solved) .tile');
          await score(level);
          assert.equal(await p.locator('body').getAttribute('data-mode'), mode);
          assert.equal(await p.locator('.tile').count(), 25);
          if (level % 6 === 0) {
            await p.mouse.move(0, 0);
            await p.waitForTimeout(140);
            await snap(mode);
          }
          if (level === 3 && sub === 1) {
            await click('#shuffle');
            const before = await p.locator('#board').innerHTML();
            await p.reload();
            await wait('.tile');
            assert.equal(await p.locator('#board').innerHTML(), before);
            await click('nav button:first-child');
            await snap('levels');
            await click('[data-level="1"]');
            await solve('A');
            await click('#continue');
            await score(3);
            assert.equal(await p.locator('#board').innerHTML(), before);
          }
          await fits();
          await solve(mode);
        }
        await score(level + 1);
        if (level === 5 || level === 11) {
          await wait('#continue');
          await snap('chapter' + mode);
          await click('#tour');
          await wait('#render canvas');
          assert.equal(await p.locator('#lots .lit').count(), 6);
          await click('#map .close');
          await click('#continue');
        }
      }
      await wait('#cardForm');
      await p.reload();
      await wait('#cardForm');
      await score(18);
      await snap('end');
      await p.locator('#recipient').fill('Саша');
      const [file] = await Promise.all([
        p.waitForEvent('download'),
        click('#cardForm button'),
      ]);
      assert.equal(file.suggestedFilename(), 'snow-city.png');
      const png = await readFile(await file.path());
      assert.equal(png.readUInt32BE(16), 1672);
      assert.equal(png.readUInt32BE(20), 941);
      await click('#go');
      await wait('#render canvas');
      await fits();
      const names = new Set();
      for (let d = 0; d < 3; d++) {
        await p.locator('#districts button').nth(d).click();
        assert.equal(await p.locator('#lots .lit').count(), 6);
        for (let j = 0; j < 6; j++) {
          await p.locator('#lots button').nth(j).click();
          names.add(await p.locator('#place strong').textContent());
        }
      }
      assert.equal(names.size, 18);
      await p.locator('#districts button').first().click();
      await p.mouse.move(0, 0);
      await p.waitForTimeout(150);
      await snap('map');
      await click('#map .close');
      await click('#again');
      await click('.close-reset');
      await score(18);
      await click('#again');
      await click('#erase');
      await score(0);
      await p.reload();
      await wait('.tile');
      await score(0);
      assert.deepEqual(errors, []);
      console.log(
        engine.name(),
        '18 levels, 30 fields, unlocks, replay, resume, map, postcard, reset OK',
      );
    } finally {
      await browser.close();
    }
  }),
);
