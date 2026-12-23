import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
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
      for (const w of [320, 375, 760, 768, 930, 1024, 1071, 1111, 1161, 1366]) {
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
          assert.deepEqual(
            await p
              .locator('.card .live-site')
              .evaluateAll((a) => a.map((x) => x.hostname)),
            [
              'clipmkr.ru',
              'sufler.site',
              new URL('https://тарелка.site/').hostname,
            ],
          );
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
      console.log(engine.name(), 'themes OK');
      const count = async (selector, n) =>
        assert.equal(await p.locator(selector).count(), n, selector);
      async function fits() {
        assert(
          await p
            .locator('#modal')
            .evaluate((m) => m.scrollWidth <= m.clientWidth + 1),
          p.url(),
        );
      }
      const close = async () => {
        await p.locator('#bar .close-x').click();
        await p.waitForFunction(() => /^#[ABC]$/.test(location.hash));
      };
      for (let i = 0; i < 3; i++) {
        await p.locator('.pick').nth(i).click();
        await p.locator('.stagepic').click();
        await count('.dm-list [data-scene]', [7, 4, 3][i]);
        await close();
        await p.locator('.card-blocks').nth(i).click();
        await count('.piece', 6);
        await close();
      }
      await p.locator('nav button').first().click();
      for (let i = 0; i < 3; i++) {
        await p.locator('.tabs button').nth(i).click();
        await count('.block', 4);
      }
      await close();
      for (const width of [1366, 375]) {
        await p.setViewportSize({ width, height: 844 });
        await p.goto(url.split('#')[0] + '#A/graph/all');
        await p.locator('.cg-node').first().waitFor();
        await count('.cg-node .cg-tag', 18);
        await count('.cg-hub', 3);
        await count('.cg-thread', 15);
        await fits();
        await p.locator('.cg-hub').first().click();
        await count('.cg-hub[aria-pressed=true]', 1);
        await p.locator('.cg-node').first().click();
        await p.locator('#block-detail[open]').waitFor();
        const title = await p.locator('#detail-title').textContent();
        await p.locator('.related').first().click();
        assert.notEqual(await p.locator('#detail-title').textContent(), title);
        await p.locator('#close-detail').click();
        await p.locator('.owners [data-project="1"]').click();
        await count('.cg-node', 6);
        await p.locator('[data-view=cards]').click();
        await count('.piece', 6);
        await p.locator('.owners [data-project="-1"]').click();
        await fits();
        for (const n of [1, 2, 3, 4, 0]) {
          await p.locator('#level').selectOption(String(n));
          await count('.piece', [18, 1, 0, 10, 7][n]);
        }
        await p.locator('[data-view=advisor]').click();
        await p.locator('.adv-chip').nth(1).click();
        await count('.adv-step', 4);
        await fits();
        const [file] = await Promise.all([
          p.waitForEvent('download'),
          p.locator('.adv-download').click(),
        ]);
        assert.equal(file.suggestedFilename(), 'advisor-plan.txt');
        const plan = await readFile(await file.path(), 'utf8');
        const references = await p
          .locator('.adv-skill')
          .evaluateAll((links) =>
            links.map((a) => ({ url: a.href, action: a.title })),
          );
        assert.equal(references.length, 4);
        const steps = plan.split(/\r?\n\d+\. /).slice(1);
        assert.equal(steps.length, references.length);
        for (const [i, { url, action }] of references.entries()) {
          const name = [
            'ddia-transaction-isolation-choice',
            'api-design',
            '12factor-concurrency-process-model',
            'playwright-testing',
          ][i];
          assert(url.startsWith('https://github.com/djd1m/dz-harness/blob/'));
          assert(url.endsWith('/' + name + '/SKILL.md'));
          assert(
            action &&
              steps[i].includes(
                ['Навык dz-harness · ' + name, action, url].join('\r\n'),
              ),
          );
        }
        await p.locator('.adv-input').fill('лесная земляника');
        await p.locator('.adv-go').click();
        await count('.adv-step', 0);
        await p.locator('.adv-chip').first().click();
        await count('.adv-step', 3);
        await p.locator('.adv-link').first().click();
        await p.locator('#detail-demo').click();
        await p.locator('#gallery').waitFor();
        for (let i = 0; i < 3; i++) {
          await p.locator('#actions .tabs button').nth(i).click();
          await fits();
          const n = [7, 4, 3][i];
          for (let j = 0; j < n; j++) {
            if (j > 0) {
              if (width < 600)
                await p.locator('.dm-quick select').selectOption(String(j));
              else await p.locator('.dm-list button').nth(j).click();
            }
            if (i === 0) {
              if (!remote) continue;
              await p.waitForFunction(
                () => document.querySelector('video')?.videoWidth > 0,
              );
              await p.evaluate(() => {
                const v = document.querySelector('video');
                v.muted = true;
                return v.play();
              });
              await p.waitForFunction(
                () => document.querySelector('video').currentTime > 0.05,
              );
              await p.waitForFunction(
                () => document.querySelector('track')?.readyState === 2,
              );
            } else if (i === 1 && j === 3) {
              await p.waitForFunction(
                () =>
                  document.querySelector('.dm-screen img')?.naturalWidth > 0,
              );
              await p.locator('.dm-albumButtons button').last().click();
              await p.waitForFunction(
                () =>
                  document.querySelector('.dm-screen img[src*="bot.png"]')
                    ?.naturalWidth > 0,
              );
            } else {
              await p
                .frameLocator('.dm-stage iframe')
                .locator('body')
                .getByText(/\p{L}/u)
                .first()
                .waitFor({ state: 'attached' });
            }
          }
        }
        await close();
        console.log(engine.name(), width, 'library, Advisor and gallery OK');
      }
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
