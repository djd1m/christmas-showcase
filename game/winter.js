import {
  stages,
  total,
  chapters,
  chapterOf,
  fields,
  initial,
  load,
  save,
  objective,
} from './campaign.js';
import { N, adjacent, row, generate, move } from './puzzle.js?v=2';
const $ = (q) => document.querySelector(q);
const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
const names = [
  'Киностудия',
  'Дом монтажа',
  'Бюро помощи',
  'Клуб друзей',
  'Часовая мастерская',
  'Дом посылок',
  'Обсерватория',
  'Архив',
  'Дом связи',
  'Библиотека',
  'Депо',
  'Касса абонементов',
  'Фотокафе',
  'Пробная кухня',
  'Почта',
  'Колокольня',
  'Ратуша',
  'Ледник',
];
const houses = facts.flatMap((f, project) =>
  f.blocks.map((block, i) => ({
    project,
    block,
    name: names[project * 6 + i],
  })),
);

const pieces = ['snow', 'man', 'fir', 'gift', 'star'];
const labels = ['Снежинка', 'Снеговик', 'Ёлка', 'Подарок', 'Звезда'];
const projects = chapters.map((c) => c.project);
const colors = chapters.map((c) => c.color);
const saved = load();
let level = saved.done,
  part = saved.part,
  shuffle = saved.shuffle;
let mode,
  round,
  first,
  busy = false,
  timer,
  context,
  sound = false,
  city,
  chosen;
const board = $('#board'),
  msg = $('#message');
const cell = (i) => board.querySelector('[data-id="' + i + '"]');
const message = (s) => {
  msg.textContent = s;
};
const next = () => Math.min(level, total - 1);
const map = $('#map');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const current = () => chapters[chapterOf(level)];
const replay = () => level < saved.done;
const litHouses = () => houses.slice(0, saved.done).map((_, i) => i);
function persist() {
  $('#saving').textContent = save(saved)
    ? 'Игра запоминает прогресс в этом браузере. Нажмите на главу вверху, чтобы вернуться к пройденным уровням.'
    : 'Хранилище браузера недоступно. Игра помнит прогресс только до перезагрузки.';
}
function rememberField() {
  if (replay()) return;
  saved.part = part;
  saved.shuffle = shuffle;
  persist();
}
function chime(milestone = false) {
  if (!sound || !context) return;
  const now = context.currentTime;
  const notes = milestone
    ? [523, 659, 784, 1047, 988, 784, 880, 988, 1047]
    : [523, 659, 784, 1047];
  for (const [i, tone] of notes.entries()) {
    const osc = context.createOscillator(),
      gain = context.createGain(),
      start = now + i * (milestone ? 0.16 : 0.09);
    osc.frequency.value = tone;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.055, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.72);
    osc.connect(gain).connect(context.destination);
    osc.start(start);
    osc.stop(start + 0.73);
  }
}
$('#audio').onclick = () => {
  if (!context) context = new AudioContext();
  context.resume();
  sound = !sound;
  $('#audio').innerHTML = icon(sound ? 'sound' : 'silent');
  const title = sound ? 'Выключить звуки ходов' : 'Включить звуки ходов';
  $('#audio').title = title;
  $('#audio').setAttribute('aria-label', title);
  chime();
};
function progress() {
  const complete = level === total;
  const { project, block, name } = houses[next()];
  $('#score').textContent = saved.done + ' / ' + total;
  $('#goal').style.setProperty('--owner', colors[project]);
  $('#owner').textContent = complete ? 'Все три квартала' : projects[project];
  $('#state').textContent = complete
    ? 'Финал'
    : replay()
      ? 'Повтор'
      : 'Зажгите дом';
  $('#house').textContent = complete ? 'Город сияет!' : name;
  $('#block').textContent = complete ? 'Вы зажгли все 18 домов' : block.title;
  $('#lights').innerHTML = houses
    .map((_, i) => '<i class="' + (i < saved.done ? 'on' : '') + '"></i>')
    .join('');
  $('#go').innerHTML =
    (complete ? 'Посмотреть весь город' : 'Посмотреть в городе') +
    icon('right');
  $('#hint').hidden = $('#shuffle').hidden = complete;
  const chapter = chapterOf(level);
  mode = current().mode;
  document.body.dataset.mode = mode;
  $('h1').textContent = complete ? 'С Рождеством!' : current().name;
  $('#eyebrow').textContent =
    (complete
      ? 'Все уровни'
      : (replay() ? 'Повтор ' : 'Уровень ') + (level + 1) + ' из 18') + ' ⌄';
  document.querySelectorAll('nav button').forEach((el, i) => {
    const cleared = saved.done >= (i + 1) * stages;
    el.setAttribute('aria-current', i === chapter ? 'page' : 'false');
    el.querySelector('b').textContent = cleared ? '✓' : i + 1;
    el.title =
      chapters[i].name +
      ' · ' +
      Math.max(0, Math.min(stages, saved.done - i * stages)) +
      ' из 6';
    el.classList.toggle('locked', i * stages > saved.done);
  });
  $('#steps').hidden = complete || fields(level) === 1;
  if (!$('#steps').hidden) {
    $('#steps').innerHTML =
      'Поле ' +
      (part + 1) +
      ' из ' +
      fields(level) +
      ' ' +
      Array.from(
        { length: fields(level) },
        (_, i) => '<i class="' + (i <= part ? 'on' : '') + '"></i>',
      ).join('');
  }
}
function finish() {
  $('#task').textContent =
    'Вы зажгли все 18 домов. Сохраните открытку себе или подпишите её для близких.';
  board.innerHTML = `<div class="won">
 <img src="pieces/star.svg" alt="">
 <h2>Открытка из города</h2>
 <form id="cardForm">
 <label for="recipient">Кому подарим?</label>
 <input id="recipient" maxlength="24" autocomplete="off" placeholder="Имя по желанию">
 <button class="gold" type="submit">Скачать открытку ↓</button>
 </form>
 <button id="again">Сыграть заново</button>
 </div>`;
  $('#again').onclick = () => $('#restart').showModal();
  $('#cardForm').onsubmit = async (e) => {
    e.preventDefault();
    const submit = e.currentTarget.querySelector('button');
    submit.disabled = true;
    try {
      const { savePostcard } = await import('./postcard.js');
      await savePostcard($('#recipient').value.trim());
      message('Открытка готова · snow-city.png');
    } catch {
      message('Не удалось создать открытку. Попробуйте ещё раз.');
    } finally {
      submit.disabled = false;
    }
  };
  message('Имя остаётся на устройстве');
}
function draw() {
  clearTimeout(timer);
  busy = false;
  first = null;
  board.replaceChildren();
  board.classList.remove('solved');
  progress();
  if (level === total) return finish();
  const stage = level % stages;
  round = generate(mode, (level + 1) * 100000 + part * 10000 + shuffle, stage);
  $('#task').textContent = objective(mode, round.required);
  const arrow = (r, d) => {
    const el = document.createElement('button');
    el.innerHTML = icon(d < 0 ? 'left' : 'right');
    el.className = 'shift';
    el.dataset.action = r + ',' + d;
    el.setAttribute(
      'aria-label',
      'Ряд ' + (r + 1) + (d < 0 ? ' влево' : ' вправо'),
    );
    el.onclick = () => attempt(r, d);
    board.append(el);
  };
  round.board.forEach((v, i) => {
    if (mode === 'C' && i % N === 0) arrow(row(i), -1);
    const el = document.createElement(mode === 'C' ? 'span' : 'button');
    el.className = 'tile';
    el.dataset.id = i;
    el.innerHTML =
      '<img draggable="false" alt="' +
      labels[v] +
      '" src="pieces/' +
      pieces[v] +
      '.svg">';
    if (mode !== 'C') {
      el.setAttribute(
        'aria-label',
        labels[v] + ', ряд ' + (row(i) + 1) + ', место ' + ((i % N) + 1),
      );
      el.onclick = () => choose(i);
    }
    board.append(el);
    if (mode === 'C' && i % N === N - 1) arrow(row(i), 1);
  });
  message(current().start);
}
function hint() {
  if (busy || level === total) return;
  first = null;
  board
    .querySelectorAll('.selected')
    .forEach((el) => el.classList.remove('selected'));
  if (mode === 'C')
    board
      .querySelector('[data-action="' + round.answer.join(',') + '"]')
      .classList.add('hint');
  else round.hint.forEach((i) => cell(i).classList.add('hint'));
  message(
    {
      A: 'Поменяйте подсвеченные фишки',
      B: 'Нажмите на подсвеченную группу',
      C: 'Нажмите на подсвеченную стрелку',
    }[mode],
  );
}
$('#hint').onclick = hint;
$('#shuffle').onclick = () => {
  if (!busy) {
    shuffle = (shuffle + 1) % 10000;
    rememberField();
    draw();
  }
};
function choose(i) {
  if (busy) return;
  if (mode === 'B') return attempt(i);
  if (first !== null) {
    cell(first).classList.remove('selected');
    if (first === i) {
      first = null;
      return message(current().start);
    }
    if (adjacent(first, i)) return attempt(first, i);
  }
  first = i;
  cell(i).classList.add('selected');
  message('Теперь выберите соседнюю фишку');
}
function attempt(a, b) {
  if (busy || level === total) return;
  const { hits, next: result } = move(mode, round.board, a, b);
  first = null;
  board
    .querySelectorAll('.selected')
    .forEach((el) => el.classList.remove('selected'));
  if (hits.length < round.required) {
    message(
      mode === 'B'
        ? 'Нужно хотя бы ' + round.required + ' фишек рядом'
        : hits.length
          ? 'Нужно собрать ещё одну фишку за ход'
          : 'Ряд не сложился. Попробуйте ещё!',
    );
    const target =
      mode === 'C'
        ? board.querySelector('[data-action="' + a + ',' + b + '"]')
        : cell(a);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      target.animate(
        [{ translate: '-3px' }, { translate: '3px' }, { translate: '0px' }],
        { duration: 142, iterations: 2 },
      );
    return;
  }
  busy = true;
  board.querySelectorAll('.hint').forEach((el) => el.classList.remove('hint'));
  result.forEach((v, i) => {
    const img = cell(i).querySelector('img');
    img.src = 'pieces/' + pieces[v] + '.svg';
    img.alt = labels[v];
    if (hits.includes(i)) cell(i).classList.add('hit');
  });
  if (!reduced.matches && mode !== 'B') {
    // Animate from the original neighbour. A wrapped tile enters from the opposite edge.
    const delta = mode === 'C' ? b : b - a;
    const horizontal = mode === 'C' || Math.abs(delta) === 1;
    const moving =
      mode === 'C' ? Array.from({ length: N }, (_, c) => a * N + c) : [a, b];
    for (const i of moving) {
      const offset =
        mode === 'A' && i === a ? Math.sign(delta) : -Math.sign(delta);
      cell(i)
        .querySelector('img')
        .animate(
          [
            {
              transform: horizontal
                ? 'translateX(' + offset * 115 + '%)'
                : 'translateY(' + offset * 115 + '%)',
            },
            { transform: 'translate(0,0)' },
          ],
          { duration: 225, easing: 'ease-out' },
        );
    }
  }
  const wasReplay = replay();
  const completeField = part + 1 === fields(level);
  const milestone = completeField && (level + 1) % stages === 0;
  if (completeField) {
    if (!wasReplay) {
      saved.done = level + 1;
      saved.part = 0;
      saved.shuffle = 0;
      persist();
    }
    $('#score').textContent = saved.done + ' / 18';
    $('#lights').children[level].classList.add('on');
    $('#state').textContent = 'Окна горят';
    message(
      '✦ ' +
        houses[level].name +
        ' · ' +
        (wasReplay ? 'Пройдено!' : 'Окна горят!'),
    );
    if (!reduced.matches)
      $('#goal').animate(
        [
          { boxShadow: '0 0 42px #ffd576e3', scale: 1.04 },
          { boxShadow: '0 0 0 #ffda8800', scale: 1 },
        ],
        { duration: 900 },
      );
  } else {
    part++;
    shuffle = 0;
    rememberField();
    message('Отлично! Следующее поле · ' + (part + 1) + ' из ' + fields(level));
  }
  if (completeField && !reduced.matches) {
    const reward = document.createElement('div');
    reward.className = 'reward';
    reward.setAttribute('aria-hidden', 'true');
    reward.style.setProperty('--roof', current().color);
    reward.innerHTML =
      '<svg viewBox="0 0 90 76"><path fill="#fff3cd" d="M15 33 45 9 75 33V69H15Z"/><path fill="var(--roof)" d="m5 33 40-30 40 30-7 9-33-24-33 24Z"/><path stroke="white" stroke-width="6" d="M6 32 45 3 84 32M9 69H81"/><path fill="#4a4053" d="M38 68V47H52V68"/><path class="windows" d="M21 45H32V57H21ZM58 45H69V57H58ZM40 29H50V39H40Z"/></svg><strong>' +
      houses[level].name +
      '</strong>';
    board.append(reward);
  }
  board.classList.add('solved');
  chime(milestone);
  timer = setTimeout(
    () => {
      if (!completeField) return draw();
      if (wasReplay || (milestone && saved.done < total))
        return celebrate(wasReplay);
      resume();
    },
    reduced.matches ? 210 : completeField ? 1400 : 780,
  );
}
function resume() {
  level = saved.done;
  part = saved.part;
  shuffle = saved.shuffle;
  draw();
}
function celebrate(repeated) {
  $('#hint').hidden = $('#shuffle').hidden = $('#steps').hidden = true;
  const chapter = chapterOf(level);
  $('h1').textContent = repeated ? 'Уровень пройден!' : 'Квартал сияет!';
  $('#task').textContent = repeated
    ? 'Счёт города сохранён. Можно вернуться к основной игре.'
    : 'Вы зажгли все шесть домов проекта «' +
      current().project +
      '». Впереди новая головоломка.';
  board.innerHTML = `<div class="won"><img src="pieces/${repeated ? 'star' : chapter === 0 ? 'gift' : 'snow'}.svg" alt="">
 <h2>${repeated ? houses[level].name : chapters[chapter + 1].name}</h2>
 <button id="continue" class="gold">${repeated ? (saved.done === total ? 'К открытке' : 'Продолжить игру') : 'Перейти к главе ' + (chapter + 2)} →</button>
 <button id="tour">Посмотреть город</button></div>`;
  $('#continue').onclick = resume;
  $('#tour').onclick = openCity;
  message(
    repeated ? 'Повтор завершён' : 'Глава ' + (chapter + 1) + ' из 3 завершена',
  );
  $('#continue').focus({ preventScroll: true });
}
const route = $('#chapters');
function openLevels(chapter) {
  const start = chapter * stages;
  $('#chapters-title').textContent =
    'Глава ' + (chapter + 1) + ' · ' + chapters[chapter].project;
  const section = $('#route');
  section.style.setProperty('--owner', colors[chapter]);
  section.innerHTML =
    '<h3>' +
    chapters[chapter].name +
    '</h3><p>' +
    (start > saved.done
      ? 'Завершите главу ' + chapter + ', чтобы открыть этот квартал.'
      : 'Выберите открытый уровень. Повтор не меняет счёт города.') +
    '</p>';
  for (let idx = start; idx < start + stages; idx++) {
    const btn = document.createElement('button');
    btn.disabled = idx > saved.done;
    btn.dataset.level = idx + 1;
    btn.innerHTML =
      '<b>' +
      String(idx + 1).padStart(2, '0') +
      '</b><span>' +
      houses[idx].name +
      '</span><small>' +
      (idx < saved.done
        ? '✓ Повтор'
        : idx === saved.done
          ? 'Играть →'
          : 'Закрыто') +
      '</small>';
    btn.onclick = () => {
      route.close();
      if (idx === saved.done) return resume();
      level = idx;
      part = 0;
      shuffle = 0;
      draw();
    };
    section.append(btn);
  }
  $('#resume').textContent =
    saved.done === total
      ? 'К открытке'
      : 'Продолжить · Уровень ' + (saved.done + 1);
  route.showModal();
}
$('#eyebrow').onclick = () => openLevels(chapterOf(level));
document
  .querySelectorAll('nav button')
  .forEach((el, i) => (el.onclick = () => openLevels(i)));
$('#resume').onclick = () => {
  route.close();
  resume();
};
$('#reset').onclick = () => {
  $('#info').close();
  $('#restart').showModal();
};
$('.close-reset').onclick = () => $('#restart').close();
$('#erase').onclick = () => {
  $('#restart').close();
  Object.assign(saved, initial());
  persist();
  resume();
};
function handleLink() {
  if (map.open) map.close();
  if (route.open) route.close();
  const anchor = location.hash.slice(1);
  if (anchor === 'city') openCity();
  const index = chapters.findIndex((c) => c.mode === anchor);
  if (index > 0) openLevels(index);
  if (anchor)
    history.replaceState(null, '', location.pathname + location.search);
}
window.addEventListener('hashchange', handleLink);
// A swipe exchanges neighbours or slides one row. A short tap keeps native button behaviour.
let drag = null,
  ignoreClick = false;
board.addEventListener('pointerdown', (e) => {
  ignoreClick = false;
  const tile = e.target.closest('.tile');
  if (!tile || busy || mode === 'B' || !e.isPrimary || e.button !== 0) return;
  drag = {
    x: e.clientX,
    y: e.clientY,
    id: e.pointerId,
    index: Number(tile.dataset.id),
  };
  tile.setPointerCapture(e.pointerId);
});
board.addEventListener('pointercancel', () => {
  drag = null;
});
board.addEventListener('pointerup', (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const { x, y, index } = drag;
  drag = null;
  const dx = e.clientX - x,
    dy = e.clientY - y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
  ignoreClick = true;
  if (mode === 'C') {
    if (Math.abs(dx) > Math.abs(dy)) attempt(row(index), Math.sign(dx));
    return;
  }
  const other =
    index + (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : N * Math.sign(dy));
  if (other >= 0 && other < N * N && adjacent(index, other))
    attempt(index, other);
});
board.addEventListener(
  'click',
  (e) => {
    if (ignoreClick && e.detail > 0 && e.target.closest('.tile'))
      e.stopPropagation();
    ignoreClick = false;
  },
  true,
);
for (let n = 0; n < 56; n++) {
  const dot = document.createElement('i');
  dot.style.cssText =
    'left:' +
    Math.random() * 100 +
    '%;animation-duration:' +
    (7 + Math.random() * 12) +
    's;animation-delay:-' +
    Math.random() * 20 +
    's;width:' +
    (2 + Math.random() * 3) +
    'px';
  $('#snowfall').append(dot);
}
$('#about').onclick = () => $('#info').showModal();
document
  .querySelectorAll('.close')
  .forEach((el) => (el.onclick = () => el.closest('dialog').close()));

function showPlace(i) {
  chosen = i;
  const { project, name, block } = houses[i];
  const active = i < saved.done;
  $('#place').innerHTML =
    '<small>' +
    (active ? 'Окна горят' : 'Дом ' + String(i + 1).padStart(2, '0')) +
    ' · Зрелость ' +
    block.level +
    '/4</small><h2>' +
    name +
    '</h2><strong>' +
    block.title +
    '</strong><p>' +
    block.use +
    '</p>';
  const projectId = chapters[project].id;
  const scene = { 1: 2, 2: 5, 8: 3, 9: 1, 12: 2, 15: 1, 16: 3 }[i];
  const links = document.createElement('div');
  links.className = 'actions';
  links.innerHTML =
    '<a href="../#A/block/' +
    projectId +
    '/' +
    ((i % stages) + 1) +
    '" target="_blank" rel="noopener">Карточка блока ↗</a>' +
    (scene
      ? '<a href="../#A/demo/' +
        projectId +
        '/' +
        scene +
        '" target="_blank" rel="noopener">Демо ↗</a>'
      : '');
  $('#place').append(links);
  const districts = $('#districts');
  const lots = $('#lots');
  districts.replaceChildren();
  lots.replaceChildren();
  map.style.setProperty('--owner', colors[project]);
  projects.forEach((title, j) => {
    const btn = document.createElement('button');
    btn.textContent = title;
    btn.setAttribute('aria-pressed', j === project);
    btn.onclick = () => selectPlace(j * 6);
    districts.append(btn);
  });
  for (let j = project * 6; j < project * 6 + 6; j++) {
    const btn = document.createElement('button');
    btn.textContent = String(j + 1).padStart(2, '0');
    btn.title = houses[j].name;
    btn.setAttribute('aria-label', j + 1 + ' · ' + houses[j].name);
    btn.setAttribute('aria-pressed', j === i);
    btn.classList.toggle('lit', j < saved.done);
    btn.onclick = () => selectPlace(j);
    lots.append(btn);
  }
}
function selectPlace(i) {
  showPlace(i);
  city?.select(i);
}
let mountId = 0;
async function openCity() {
  const id = ++mountId;
  const lit = litHouses();
  $('#total').textContent = 'Зажжено ' + saved.done + ' из 18';
  showPlace(next());
  map.showModal();
  const container = $('#render');
  container.textContent = 'Готовим город…';
  try {
    const { mountCity } = await import('./city/city.js');
    if (!map.open || id !== mountId) return;
    container.replaceChildren();
    city = mountCity(container, { selected: chosen, lit, onSelect: showPlace });
  } catch (e) {
    console.error(e);
    container.textContent = 'Город не загрузился. Выберите здание по номеру.';
  }
}
$('#view').onclick = $('#go').onclick = openCity;
map.onclose = () => {
  city?.dispose();
  city = null;
  $('#render').replaceChildren();
};
persist();
draw();
handleLink();
