import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
const base = process.argv[2] || 'http://127.0.0.1:8080/game/';
await Promise.all(
  [chromium, webkit].map(async (engine) => {
    const browser = await engine.launch();
    try {
      const p = await browser.newPage({
        viewport: { width: 375, height: 844 },
        hasTouch: true,
      });
      p.setDefaultTimeout(9500);
      const errors = [];
      let requests = 0;
      p.on('request', (req) => {
        if (req.url().endsWith('.mp3')) requests++;
      });
      p.on('pageerror', (e) => errors.push(e.message));
      await p.addInitScript(() => {
        const original = AudioContext.prototype.createBufferSource;
        window.tracks = [];
        AudioContext.prototype.createBufferSource = function () {
          const source = original.call(this);
          // Start just before the seam so the signal check covers real playback after looping.
          const play = source.start.bind(source);
          source.start = () => {
            window.startedAt = source.context.currentTime;
            play(0, source.buffer.duration - 0.35);
          };
          window.tracks.push(source);
          const connect = source.connect.bind(source);
          source.connect = (node) => {
            window.musicGain = node;
            window.analyser = source.context.createAnalyser();
            node.connect(window.analyser);
            return connect(node);
          };
          return source;
        };
      });
      await p.goto(base);
      const click = (selector) => p.locator(selector).click();
      await p.locator('.tile').first().waitFor();
      await p.evaluate(() => document.fonts.ready);
      assert.equal(requests, 0);
      await click('#music');
      await p.waitForFunction(
        () =>
          window.tracks[0]?.loop &&
          window.tracks[0].context.state === 'running',
      );
      const duration = await p.evaluate(() => window.tracks[0].buffer.duration);
      assert(Math.abs(duration - 96) < 0.15);
      await p.waitForFunction(() => {
        if (window.tracks[0].context.currentTime - window.startedAt < 0.7)
          return false;
        const data = new Float32Array(window.analyser.fftSize);
        window.analyser.getFloatTimeDomainData(data);
        return data.some((x) => Math.abs(x) > 0.0005);
      });
      assert.equal(
        await p.locator('#audio').getAttribute('title'),
        'Включить звуки ходов',
      );
      await click('#mix');
      await p.locator('#music-volume').press('ArrowLeft');
      assert.equal(await p.locator('#music-level').textContent(), '64%');
      await p.waitForFunction(
        () => Math.abs(window.musicGain.gain.value - 0.64) < 0.001,
      );
      for (const width of [
        320, 375, 390, 430, 768, 811, 871, 1024, 1101, 1191, 1366,
      ]) {
        await p.setViewportSize({ width, height: 820 });
        const rects = await p.evaluate(() =>
          ['#volume-panel', '.tools', '.brand', 'nav'].map((sel) =>
            document.querySelector(sel).getBoundingClientRect().toJSON(),
          ),
        );
        assert(
          rects.every((r) => r.left >= 0 && r.right <= width + 1),
          JSON.stringify({ width, rects }),
        );
        if (process.env.SHOTS && [320, 375, 1366].includes(width))
          await p.screenshot({
            path:
              process.env.SHOTS + '/music-' + engine.name() + width + '.png',
            clip: { x: 0, y: 0, width, height: 250 },
          });
      }
      await p.keyboard.press('Escape');
      assert(await p.locator('#volume-panel').isHidden());
      await click('#audio');
      await click('#view');
      await click('.city-music');
      await p.waitForFunction(
        () => window.tracks[0].context.state === 'suspended',
      );
      await click('#map .close');
      assert.equal(
        await p.locator('#music').getAttribute('aria-pressed'),
        'false',
      );
      assert.equal(
        await p.locator('#audio').getAttribute('title'),
        'Выключить звуки ходов',
      );
      await click('#music');
      await p.waitForFunction(
        () => window.tracks[0].context.state === 'running',
      );
      assert.equal(requests, 1);
      assert.equal(await p.evaluate(() => window.tracks.length), 1);
      await p.evaluate(() => {
        Object.defineProperty(document, 'hidden', {
          value: true,
          configurable: true,
        });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await p.waitForFunction(
        () => window.tracks[0].context.state === 'suspended',
      );
      await p.evaluate(() => {
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await p.waitForFunction(
        () => window.tracks[0].context.state === 'running',
      );
      await p.reload();
      await p.locator('.tile').first().waitFor();
      assert.equal(await p.locator('#music-volume').inputValue(), '64');
      assert.equal(await p.evaluate(() => window.tracks.length), 0);
      await click('#hint');
      await p.waitForFunction(
        () => window.tracks[0]?.context.state === 'running',
      );
      await click('#music');
      await p.reload();
      await click('#hint');
      assert.equal(
        await p.locator('#music').getAttribute('aria-pressed'),
        'false',
      );
      assert.equal(await p.evaluate(() => window.tracks.length), 0);
      assert.deepEqual(errors, []);
      console.log(
        engine.name(),
        duration,
        'seconds, signal, loop, gain, suspend/resume, effects and settings OK',
      );
    } finally {
      await browser.close();
    }
  }),
);
