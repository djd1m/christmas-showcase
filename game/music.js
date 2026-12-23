// An independent playback context lets the music pause without cutting off game effects.
const switches = document.querySelectorAll('[data-music]');
const mix = document.querySelector('#mix');
const panel = document.querySelector('#volume-panel');
const volume = document.querySelector('#music-volume');
const level = document.querySelector('#music-level');
const status = document.querySelector('#music-status');
const key = 'christmas-showcase.soundtrack.v1';
let enabled = false;
let context, gain, source, loading, notice;
let lastVolume = 65;
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (
    saved &&
    Number.isInteger(saved.volume) &&
    saved.volume >= 0 &&
    saved.volume <= 100
  ) {
    volume.value = saved.volume;
    lastVolume = saved.volume || 65;
    enabled = saved.enabled === true && saved.volume > 0;
  }
} catch {}

function remember() {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ enabled, volume: Number(volume.value) }),
    );
  } catch {}
}

function render() {
  const waiting = enabled && !source;
  for (const button of switches) {
    button.setAttribute('aria-pressed', String(enabled));
    button.setAttribute('aria-busy', String(!!loading));
    button.title = enabled ? 'Выключить музыку' : 'Включить музыку';
    button.classList.toggle('waiting', waiting && !!loading);
  }
  level.value = volume.value + '%';
  volume.setAttribute('aria-valuetext', level.value);
}

async function startLoop() {
  const response = await fetch(
    new URL('./music/snow-city.mp3', import.meta.url),
  );
  if (!response.ok) throw new Error('Music unavailable');
  const buffer = await context.decodeAudioData(await response.arrayBuffer());
  source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(gain);
  source.start();
}

function fail() {
  enabled = false;
  remember();
  render();
  if (context?.state === 'running') context.suspend().catch(() => {});
  status.textContent = 'Не удалось включить музыку. Нажмите на ноты ещё раз.';
  clearTimeout(notice);
  notice = setTimeout(() => {
    status.textContent = '';
  }, 5000);
}

function sync() {
  if (!enabled || document.hidden) {
    if (context) context.suspend().catch(() => {});
    return;
  }
  status.textContent = '';
  try {
    if (!context) {
      context = new AudioContext();
      gain = context.createGain();
      gain.gain.value = Number(volume.value) / 100;
      gain.connect(context.destination);
    }
    context.resume().catch(fail);
    if (!source && !loading) {
      loading = startLoop()
        .catch(fail)
        .finally(() => {
          loading = null;
          render();
        });
      render();
    }
  } catch {
    fail();
  }
}
function changeVolume() {
  const n = Number(volume.value);
  if (n > 0) lastVolume = n;
  if (gain) gain.gain.setTargetAtTime(n / 100, context.currentTime, 0.025);
  render();
  remember();
}
volume.oninput = () => {
  const wasEnabled = enabled;
  enabled = Number(volume.value) > 0;
  changeVolume();
  if (enabled !== wasEnabled || (enabled && !context)) sync();
};
for (const button of switches)
  button.onclick = () => {
    enabled = !enabled;
    if (enabled && volume.value === '0') volume.value = lastVolume;
    changeVolume();
    sync();
  };

function showPanel(show) {
  panel.hidden = !show;
  mix.setAttribute('aria-expanded', String(show));
  if (show) volume.focus({ preventScroll: true });
}
mix.onclick = () => showPanel(panel.hidden);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !panel.hidden) {
    showPanel(false);
    mix.focus();
  }
});
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.music-controls')) showPanel(false);
});
document.addEventListener('focusin', (e) => {
  if (!e.target.closest('.music-controls')) showPanel(false);
});
// Only restore playback after someone interacts with the game in this tab.
document.addEventListener('click', (e) => {
  if (!enabled || e.target.closest('.music-controls,[data-music]')) return;
  if (context?.state !== 'running') sync();
});
document.addEventListener('visibilitychange', () => {
  if (context) sync();
});
window.addEventListener('pagehide', () => context?.suspend().catch(() => {}));
window.addEventListener('pageshow', () => {
  if (context) sync();
});
render();
