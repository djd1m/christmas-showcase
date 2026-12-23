import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
const base = process.argv[2] || 'http://127.0.0.1:8080/game/';
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    await Promise.all(
      ['A', 'B', 'C'].map(async (mode, i) => {
        const page = await browser.newPage({
          viewport: { width: [1366, 390, 320][i], height: 844 },
          reducedMotion: 'reduce',
        });
        page.setDefaultTimeout(7500);
        const errors = [];
        page.on('pageerror', (err) => errors.push(err.message));
        await page.goto(base + '#' + mode);
        await page.locator('.tile').first().waitFor();
        assert.equal(await page.locator('.tile').count(), 25);
        assert(
          await page.evaluate(() => document.body.scrollWidth <= innerWidth),
        );
        await page.locator('#about').click();
        await page.locator('#info .close').click();
        for (let n = 0; n < 18; n++) {
          await page.locator('#board:not(.solved)').waitFor();
          await page.locator('#hint').click();
          if (mode === 'A') await page.locator('.tile.hint').first().click();
          await page.locator('.hint').last().click();
          await page.waitForFunction(
            (count) =>
              document.querySelector('#score').textContent === count + ' / 18',
            n + 1,
          );
          if (n === 0) {
            await page.locator('#view').click();
            await page.locator('#render canvas').waitFor();
            assert.equal(
              await page.locator('#total').textContent(),
              'Зажжено 1 из 18',
            );
            await page.locator('#map .close').click();
          }
        }
        await page.locator('.won').waitFor();
        await page.locator('#go').click();
        await page.locator('#render canvas').waitFor();
        const names = new Set();
        for (let d = 0; d < 3; d++) {
          await page.locator('#districts button').nth(d).click();
          assert.equal(await page.locator('#lots .lit').count(), 6);
          for (let j = 0; j < 6; j++) {
            await page.locator('#lots button').nth(j).click();
            names.add(await page.locator('#place strong').textContent());
          }
        }
        assert.equal(names.size, 18);
        await page.locator('#map .close').click();
        await page.locator('.won button').click();
        assert.equal(await page.locator('#score').textContent(), '0 / 18');
        assert.deepEqual(errors, []);
        console.log(
          engine.name(),
          mode,
          '18 rounds, 18 buildings and replay OK',
        );
      }),
    );
  } finally {
    await browser.close();
  }
}
