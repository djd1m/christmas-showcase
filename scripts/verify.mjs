import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
const url = process.argv[2] || new URL('../index.html', import.meta.url).href;
const remote = !url.startsWith('file:');
await Promise.all(
  [chromium, webkit].map(async (engine) => {
    const b = await engine.launch();
    try {
      const p = await b.newPage({ viewport: { width: 375, height: 844 } });
      p.setDefaultTimeout(9000);
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      await p.goto(url, { timeout: 20000 });
      if ((await p.title()).includes('External Content Notice'))
        await p.getByRole('button', { name: 'Open the page' }).click();
      await p.locator('[data-theme=A]').waitFor();
      await p.evaluate(() => document.fonts.ready);
      for (const w of remote
        ? [375, 1366]
        : [320, 375, 760, 768, 930, 1024, 1071, 1366]) {
        await p.setViewportSize({ width: w, height: 820 });
        for (const l of 'ABC') {
          await p.locator('[data-theme=' + l + ']').click();
          assert.equal(
            await p
              .locator('header [aria-pressed=true]')
              .getAttribute('data-theme'),
            l,
          );
          assert.equal(new URL(p.url()).hash, '#' + l);
          assert.equal(await p.locator('.card').count(), 3);
          const size = await p.evaluate(() => [
            document.documentElement.scrollWidth,
            document.querySelector('#looks').getBoundingClientRect().bottom,
          ]);
          assert(
            size[0] <= w && size[1] < 180,
            JSON.stringify([engine.name(), w, l, size]),
          );
        }
      }
      console.log(engine.name(), 'all widths ok');
      for (let i = 0; i < 3; i++) {
        await p.locator('.pick').nth(i).click();
        await p.locator('.stagepic').click();
        if (i) {
          await p.locator('.switch button').last().click();
          await p.waitForFunction(
            () => document.querySelector('.med img')?.naturalWidth > 0,
          );
        } else if (remote) {
          await p.waitForFunction(
            () => document.querySelector('video')?.videoWidth > 0,
          );
          await p.evaluate(() => {
            let v = document.querySelector('video');
            v.muted = true;
            return v.play();
          });
          await p.waitForFunction(
            () => document.querySelector('video').currentTime > 0.05,
          );
        }
        await p.locator('#bar button').click();
        await p.locator('.card .links button').nth(i).click();
        assert.equal(await p.locator('details').count(), 6);
        await p.locator('summary').first().click();
        await p.locator('details[open] a').waitFor();
        await p.keyboard.press('Escape');
      }
      await p.locator('nav button').last().click();
      assert.equal(await p.locator('details').count(), 18);
      for (let l of ['1', '2', '3', '4', '0']) {
        await p.locator('.sort select').selectOption(l);
        console.log(engine.name(), l, await p.locator('details').count());
      }
      await p.locator('#bar button').click();
      await p.locator('nav button').first().click();
      for (let i = 0; i < 3; i++) {
        await p.locator('.tabs button').nth(i).click();
        assert.equal(await p.locator('.block').count(), 4);
      }
      await p.keyboard.press('Escape');
      await p.locator('[data-theme=B]').click();
      const anchors = await p
        .locator('.card .links a')
        .evaluateAll((a) => a.map((x) => x.href));
      assert.equal(anchors.length, 3);
      for (const link of anchors) {
        await p.goto(link);
        if ((await p.title()).includes('External Content Notice'))
          await p.getByRole('button', { name: 'Open the page' }).click();
        await p.waitForFunction(() => document.body.innerText.length > 250);
        console.log(engine.name(), await p.title());
      }
      assert.deepEqual(errors, []);
      console.log(engine.name(), 'OK');
    } finally {
      await b.close();
    }
  }),
);
