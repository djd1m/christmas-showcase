import { N, adjacent, row, generate, move } from './puzzle.js';
const $ = (q) => document.querySelector(q);
const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
const projects = ['Clipmkr', 'Суфлёр', 'Тарелка'];
const colors = ['#ff9585', '#87ccff', '#6de9b5'];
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
const order = houses.map((_, i) => Math.floor(i / 3) + 6 * (i % 3));
const pieces = ['snow', 'man', 'fir', 'gift', 'star'];
const labels = ['Снежинка', 'Снеговик', 'Ёлка', 'Подарок', 'Звезда'];
const modes = {
  A: [
    'Огни города',
    'Поменяйте две соседние фишки местами, чтобы собрать три одинаковые в ряд.',
    'Выберите первую фишку',
  ],
  B: [
    'Рейс за подарками',
    'Нажмите на группу из четырёх одинаковых фишек или больше. Соседи касаются сторонами.',
    'Найдите группу для отправки',
  ],
  C: [
    'Хрустальный шар',
    'Сдвиньте ряд на один шаг, чтобы собрать три одинаковые фишки по вертикали.',
    'Нажмите стрелку у ряда',
  ],
};
const records = Object.fromEntries(
  Object.keys(modes).map((m, i) => [m, { count: 0, seed: [46, 128, 65][i] }]),
);
let mode,
  record,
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
const next = () => order[Math.min(record.count, 17)];
function chime() {
  if (!sound || !context) return;
  const now = context.currentTime;
  for (const [i, tone] of [523.25, 659.25, 783.99, 1046.5].entries()) {
    const osc = context.createOscillator(),
      gain = context.createGain(),
      start = now + i * 0.09;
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
  $('#audio').setAttribute(
    'aria-label',
    sound ? 'Выключить звук' : 'Включить звук',
  );
  chime();
};
function progress() {
  const { count } = record,
    complete = count === 18;
  const { project, block, name } = houses[next()];
  $('#score').textContent = count + ' / 18';
  $('#goal').style.setProperty('--owner', colors[project]);
  $('#owner').textContent = complete ? 'Все три квартала' : projects[project];
  $('#state').textContent = complete ? 'Финал' : 'Следующий дом';
  $('#house').textContent = complete ? 'Город сияет!' : name;
  $('#block').textContent = complete ? 'Вы зажгли все 18 домов' : block.title;
  $('#lights').innerHTML = order
    .map((_, i) => '<i class="' + (i < count ? 'on' : '') + '"></i>')
    .join('');
  $('#go').innerHTML =
    (complete ? 'Посмотреть весь город' : 'Посмотреть в городе') +
    icon('right');
  $('#hint').hidden = $('#shuffle').hidden = complete;
}
function draw() {
  first = null;
  board.replaceChildren();
  board.classList.remove('solved');
  progress();
  if (record.count === 18) {
    board.innerHTML =
      '<div class="won"><img src="pieces/star.svg" alt=""><h2>С Рождеством!</h2><button class="gold">Сыграть ещё раз</button></div>';
    board.querySelector('button').onclick = () => {
      record.count = 0;
      record.seed++;
      draw();
    };
    return message('Загляните в город 3D');
  }
  round = generate(mode, record.seed);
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
  message(modes[mode][2]);
}
function hint() {
  if (busy || record.count === 18) return;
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
    record.seed++;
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
      return message(modes.A[2]);
    }
    if (adjacent(first, i)) return attempt(first, i);
  }
  first = i;
  cell(i).classList.add('selected');
  message('Теперь выберите соседнюю фишку');
}
function attempt(a, b) {
  if (busy || record.count === 18) return;
  const { hits, next: result } = move(mode, round.board, a, b);
  first = null;
  board
    .querySelectorAll('.selected')
    .forEach((el) => el.classList.remove('selected'));
  if (!hits.length) {
    message(
      mode === 'B'
        ? 'Нужно хотя бы четыре рядом'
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
  const current = next();
  record.count++;
  record.seed++;
  $('#score').textContent = record.count + ' / 18';
  $('#lights').children[record.count - 1].classList.add('on');
  $('#state').textContent = 'Дом зажжён';
  board.classList.add('solved');
  message('Зажёгся дом «' + houses[current].name + '»!');
  chime();
  timer = setTimeout(() => {
    busy = false;
    draw();
  }, 1100);
}
function change() {
  clearTimeout(timer);
  busy = false;
  mode = Object.hasOwn(modes, location.hash.slice(1))
    ? location.hash.slice(1)
    : 'A';
  record = records[mode];
  document.body.dataset.mode = mode;
  $('h1').textContent = modes[mode][0];
  $('#task').textContent = modes[mode][1];
  $('#eyebrow').textContent =
    'Макет ' +
    mode +
    '  /  ' +
    { A: 'Три в ряд', B: 'Группы', C: 'Сдвиг рядов' }[mode];
  document
    .querySelectorAll('nav a')
    .forEach((el) =>
      el.setAttribute(
        'aria-current',
        el.hash === '#' + mode ? 'page' : 'false',
      ),
    );
  draw();
}
window.addEventListener('hashchange', () => {
  if (map.open) map.close();
  change();
  if (location.hash === '#city') openCity();
});
change();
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
const map = $('#map');
function showPlace(i) {
  chosen = i;
  const { project, name, block } = houses[i];
  const active = order.slice(0, record.count).includes(i);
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
    '</p><a href="../#A/cards/' +
    ['clip', 'rag', 'tarelka'][project] +
    '">Блоки проекта ↗</a>';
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
    btn.classList.toggle('lit', order.slice(0, record.count).includes(j));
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
  const lit = order.slice(0, record.count);
  $('#total').textContent = 'Зажжено ' + record.count + ' из 18';
  showPlace(busy ? lit.at(-1) : next());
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
  if (location.hash === '#city') history.replaceState(null, '', '#A');
};
if (location.hash === '#city') openCity();
