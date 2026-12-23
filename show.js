const $ = (id) => document.getElementById(id);
const projects = [
  {
    id: 'clip',
    repo: 'clipmkr',
    name: 'Clipmkr',
    copy: 'Превращает длинное видео в короткие вертикальные клипы с субтитрами.',
    label: 'Смотреть · 0:17',
    demo: 'https://djd1m.github.io/clipmkr/tutorials/demo/clipmkr-2026-11-18/index.html',
    steps: [['clip', 'Из записи Zoom в вертикальный клип']],
  },
  {
    id: 'rag',
    repo: 'rag-sales-chatbase',
    name: 'Суфлёр',
    copy: 'Отвечает покупателям по материалам сайта и показывает источник ответа.',
    label: 'Пример чата',
    demo: 'https://raw.githack.com/djd1m/rag-sales-chatbase/a4283c1f82196a999ecd416360fc55233e4df296/docs/ui-ux/chatbase-comparison-2026-11-25/prototype.html',
    steps: [
      ['widget', 'Покупатель узнаёт стоимость доставки'],
      ['dashboard', 'Владелец управляет ботом'],
      ['install', 'Виджет подключается к сайту'],
    ],
  },
  {
    id: 'tarelka',
    repo: 'tarelka',
    name: 'Тарелка',
    copy: 'Распознаёт еду по фото, считает калории и помогает вести дневник питания.',
    label: 'Посмотреть макет',
    demo: 'https://raw.githack.com/djd1m/tarelka/48b9ae60a83d9b24e5904bea38f59b3cf35d5c62/docs/mockups/push-smart-2026-12-16/index.html',
    steps: [
      ['mobile-camera', 'Наводим камеру на блюдо'],
      ['mobile', 'Получаем расчёт и выбираем напоминание'],
      ['mobile-cook', 'Ставим таймер на 15 минут'],
    ],
  },
];
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const flake =
  '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
  repeat(
    6,
    (i) =>
      '<path transform="rotate(' + 60 * i + ')" d="M0 0V-16m-4 5 4 4 4-4"/>',
  ) +
  '</g>';
$('icon').innerHTML = '<svg viewBox="-18 -18 36 36">' + flake + '</svg>';
function pines(x, y, s, c) {
  return (
    '<g transform="translate(' +
    x +
    ' ' +
    y +
    ') scale(' +
    s +
    ')" fill="' +
    c +
    '"><path d="M-3 0v-13h-24l14-20h-8l13-20h-6L0-85l15 32H9l13 20h-9l15 20H3V0Z"/><path fill="#f3f0d7" opacity=".8" d="M0-85l-14 32 12-10 6 6 4-7 7 11Z"/></g>'
  );
}
function sparkle(x, y, s) {
  return (
    '<path transform="translate(' +
    x +
    ' ' +
    y +
    ') scale(' +
    s +
    ')" fill="#ffdd91" d="M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12"/>'
  );
}
const snow = (w, h) =>
  repeat(
    90,
    (i) =>
      '<circle fill="#fff9df" opacity="' +
      (0.25 + (i % 5) * 0.15) +
      '" cx="' +
      ((i * 97 + 53) % w) +
      '" cy="' +
      ((i * i * 13 + 41) % h) +
      '" r="' +
      ((i % 4) * 0.45 + 0.4) +
      '"/>',
  );
function scene() {
  return (
    '<svg viewBox="0 0 1440 270" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
    snow(1440, 260) +
    [0, 1]
      .map(
        (k) =>
          '<g transform="translate(' +
          (k ? 1440 : 0) +
          ' 0) scale(' +
          (k ? -1 : 1) +
          ' 1)"><path fill="currentColor" opacity=".07" d="M0 109Q128 98 352 270H0Z"/>' +
          repeat(12, (i) =>
            pines(
              i * 27,
              290 + Math.sin(i) * 17,
              1.88 - i * 0.116 + Math.sin(i) * 0.45,
              look === 'B' ? '#305847' : '#19504a',
            ),
          ) +
          repeat(6, (i) =>
            pines(
              i * 47 - 10,
              307,
              1.35 + Math.cos(i) * 0.5,
              look === 'B' ? '#a82426' : '#0e3938',
            ),
          ) +
          sparkle(226, 60, 0.85) +
          sparkle(353, 110, 0.56) +
          '</g>',
      )
      .join('') +
    '</svg>'
  );
}
function art(i) {
  const bg = ['#b23736', '#28556b', '#217464'][i];
  const center = [
    '<g transform="translate(200 114) scale(.91) rotate(-8)"><rect x="-78" y="-44" width="156" height="101" rx="9" fill="#192d3e"/><path d="M-78-43H78v19H-78z" fill="#ffebba"/>' +
      repeat(
        5,
        (k) =>
          '<path transform="translate(' +
          (k * 32 - 78) +
          ' -43)" d="M0 0h15l14 19h-15z" fill="#223244"/>',
      ) +
      '<g transform="translate(-78 -45) rotate(-14)"><rect y="-19" width="156" height="19" rx="4" fill="#182739"/>' +
      repeat(
        5,
        (k) =>
          '<path transform="translate(' +
          k * 32 +
          ')" d="M0 0h15l14-19h-15z" fill="#ffebba"/>',
      ) +
      '</g><path fill="#f66342" d="M-11-7L24 15-11 38Z"/><circle cx="-67" cy="-35" r="3" fill="white"/></g>',
    '<g transform="translate(96 35) rotate(-5 90 40)"><path fill="#ffeac1" d="M23 0H142q24 0 24 24v43q0 24-24 24H63l-33 25 3-25H23Q0 91 0 68V24Q0 0 23 0"/><path stroke="#264b5b" stroke-width="9" stroke-linecap="round" d="M33 31h92m-92 23h56"/></g><g transform="translate(201 91) rotate(6)"><path fill="#e35840" d="M16 0H100Q119 0 119 19V52Q119 69 102 69H97L102 86 76 69H16Q0 69 0 52V18Q0 0 16 0"/>' +
      repeat(
        3,
        (j) =>
          '<circle cx="' + (33 + 24 * j) + '" cy="35" r="6" fill="#fff5ce"/>',
      ) +
      '</g>',
    '<g transform="translate(200 103)"><circle r="81" fill="#15473e"/><circle r="77" cy="-4" fill="#fff0cb"/><circle r="64" cy="-4" fill="#ffc771"/>' +
      repeat(
        10,
        (j) =>
          '<ellipse transform="rotate(' +
          36 * j +
          ') translate(0 -38) rotate(45)" rx="17" ry="27" fill="' +
          ['#78903e', '#37633e', '#97ae52'][j % 3] +
          '"/>',
      ) +
      repeat(
        3,
        (j) =>
          '<g transform="rotate(-27) translate(6 ' +
          (j * 21 - 23) +
          ')"><rect x="-37" y="-10" width="74" height="20" rx="9" fill="#ffbe64"/><path d="M-17-10l5 18m10-18 5 18m10-18 5 18" stroke="#b26237" stroke-width="4"/></g>',
      ) +
      repeat(
        4,
        (j) =>
          '<g transform="rotate(' +
          (j * 84 + 35) +
          ') translate(0 -50)"><circle r="12" fill="#dc4939"/><path d="M-6 2Q-4-7 5-6" fill="none" stroke="#ffa178" stroke-width="3"/></g>',
      ) +
      '<path stroke="#fff0c7" stroke-width="5" stroke-linecap="round" fill="none" d="M-102-49v90m-9-90v26q9 14 18 0v-26M101-13v54"/><ellipse cx="101" cy="-30" rx="12" ry="21" fill="#fff0c7"/></g>',
  ][i];
  return (
    '<svg aria-hidden="true" viewBox="0 0 400 208"><rect width="400" height="208" fill="' +
    bg +
    '"/><circle cx="200" cy="103" r="140" fill="white" opacity=".055"/>' +
    snow(400, 200) +
    '<path fill="#fff4d8" opacity=".82" d="M0 171 Q60 153 197 187T400 159V208H0Z"/>' +
    [0, 1]
      .map(
        (k) =>
          '<g transform="translate(' +
          (k ? 400 : 0) +
          ' 0) scale(' +
          (k ? -1 : 1) +
          ' 1)">' +
          pines(18, 185, 1.19, '#123b37') +
          pines(55, 184, 0.75, '#17554b') +
          sparkle(56, 58, 0.93) +
          sparkle(82, 90, 0.5) +
          '</g>',
      )
      .join('') +
    center +
    '<path d="M0 187 Q99 157 230 190T400 169V208H0Z" fill="#fff4dc"/></svg>'
  );
}
let look = ['A', 'B', 'C'].includes(location.hash.slice(1))
    ? location.hash.slice(1)
    : 'A',
  current = 0;
function selectTheme(v) {
  if (v !== look) {
    look = v;
    draw();
  }
  history.replaceState(null, '', '#' + v);
  window.scrollTo(0, 0);
}
function pick(i) {
  current = i;
  draw();
  $('stage').querySelector('.stagepic').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function draw() {
  document.body.className = look;
  const cinema = look === 'C',
    p = projects[current];
  const pic = (i) =>
    '<button class="' +
    (cinema ? 'stagepic' : 'pic') +
    '" aria-label="Демонстрация ' +
    projects[i].name +
    '" onclick="demo(' +
    i +
    ')">' +
    art(i) +
    '<span class="label">▶　' +
    projects[i].label +
    '</span></button>';
  $('stage').innerHTML =
    (cinema
      ? '<section class="hero wrap"><div><span class="kicker">✦　Рождественский кинозал　/　0' +
        (current + 1) +
        '</span><h1>' +
        p.name +
        '</h1><p>' +
        p.copy +
        '</p><button class="cta" onclick="demo(' +
        current +
        ')">▶　Смотреть демо</button></div>' +
        pic(current) +
        '</section>'
      : '<section class="hero">' +
        scene() +
        '<div class="wrap"><span class="kicker">✦　Итоги потока　·　2026　✦</span><h1>' +
        (look === 'A' ? 'Рождественский показ' : 'Три проекта под ёлкой') +
        '</h1><p>Два месяца работы, три продукта и ' +
        facts.reduce((a, f) => a + f.blocks.length, 0) +
        ' блоков для новых проектов</p></div></section>') +
    '<div class="cards wrap">' +
    projects
      .map(
        (q, i) =>
          '<article class="card ' +
          (current === i ? 'active' : '') +
          '">' +
          (cinema ? '' : pic(i)) +
          '<div class="info">' +
          (cinema
            ? '<button class="pick" aria-pressed="' +
              (current === i) +
              '" onclick="pick(' +
              i +
              ')"><span>0' +
              (i + 1) +
              '</span>' +
              q.name +
              '</button>'
            : '<span class="number">0' +
              (i + 1) +
              '</span><h2>' +
              q.name +
              '</h2>') +
          '<p>' +
          q.copy +
          '</p><div class="links"><a href="boards/' +
          q.id +
          '/index.html">Фичаборд <span class="arrow">↗</span></a><button onclick="modules(' +
          i +
          ')">Блоки · ' +
          facts[i].blocks.length +
          '</button></div></div></article>',
      )
      .join('') +
    '</div>';
  if (!$('looks').childElementCount) {
    for (const [key, title] of [
      ['A', 'Лес'],
      ['B', 'Открытка'],
      ['C', 'Кино'],
    ]) {
      const btn = document.createElement('button');
      btn.dataset.theme = key;
      btn.setAttribute('aria-label', key + ' · ' + title);
      btn.innerHTML = key + '<span>· ' + title + '</span>';
      btn.addEventListener('click', () => selectTheme(key));
      $('looks').append(btn);
    }
  }
  for (const btn of $('looks').children)
    btn.setAttribute('aria-pressed', String(look === btn.dataset.theme));
}
window.addEventListener('hashchange', () => {
  if (['#A', '#B', '#C'].includes(location.hash))
    selectTheme(location.hash.slice(1));
});
const modal = $('modal');
function openPanel(title, body) {
  $('heading').textContent = title;
  $('content').innerHTML = body;
  if (!modal.open) modal.showModal();
  else $('bar').querySelector('button').focus({ preventScroll: true });
  modal.scrollTop = 0;
}
modal.onclose = () => {
  $('content').replaceChildren();
};
modal.onclick = (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      modal.close();
  }
};
function external(url, name) {
  return (
    '<a rel="noopener noreferrer" target="_blank" href="' +
    url +
    '">' +
    name +
    ' ↗</a>'
  );
}
function demo(i, j = 0) {
  const q = projects[i],
    n = q.steps.length,
    [src, caption] = q.steps[j];
  openPanel(
    q.name + ' · ' + (i ? 'Экраны проекта' : 'Демо 0:17'),
    '<div class="med">' +
      (i
        ? '<img alt="' + caption + '" src="assets/' + src + '.png">'
        : '<video controls playsinline preload="metadata" poster="assets/clip.png" src="assets/clip.mp4"><track kind="captions" srclang="ru" label="Русский" src="assets/clip.ru.vtt" default></video>') +
      '</div>' +
      (i
        ? '<div class="switch"><button aria-label="Назад" onclick="demo(' +
          i +
          ',' +
          ((j + n - 1) % n) +
          ')">←</button><span>' +
          (j + 1) +
          ' / ' +
          n +
          '　' +
          caption +
          '</span><button aria-label="Дальше" onclick="demo(' +
          i +
          ',' +
          ((j + 1) % n) +
          ')">→</button></div>'
        : '<p class="sub">' + caption + '</p>') +
      '<div class="links">' +
      external(q.demo, i ? 'Интерактивный макет' : 'Все 7 глав') +
      '<button onclick="overview(' +
      i +
      ')">Итоги проекта →</button></div>',
  );
}
function tabs(i, fun) {
  return (
    '<div class="tabs">' +
    projects
      .map(
        (q, j) =>
          '<button aria-pressed="' +
          (j === i) +
          '" onclick="' +
          fun +
          '(' +
          j +
          ')">' +
          q.name +
          '</button>',
      )
      .join('') +
    '</div>'
  );
}
function modules(i = -1, level = 0) {
  const blocks = facts.flatMap((f, j) =>
    i < 0 || i === j
      ? f.blocks.map((b) => ({ ...b, owner: projects[j].name }))
      : [],
  );
  const filtered = blocks.filter((b) => !level || level === b.level);
  const scope =
    '<div class="tabs"><button aria-pressed="' +
    (i === -1) +
    '" onclick="modules()">Все</button>' +
    projects
      .map(
        (q, j) =>
          '<button aria-pressed="' +
          (j === i) +
          '" onclick="modules(' +
          j +
          ')">' +
          q.name +
          '</button>',
      )
      .join('') +
    '</div>';
  const labels = [
    'Все уровни',
    '1 · Макет',
    '2 · Реализация',
    '3 · Сценарии',
    '4 · Эксплуатация',
  ];
  const options = labels
    .map(
      (x, j) =>
        '<option value="' +
        j +
        '" ' +
        (j === level ? 'selected' : '') +
        '>' +
        x +
        '</option>',
    )
    .join('');
  const list = filtered
    .map(
      (b) =>
        '<div class="block"><small>' +
        b.owner +
        '　·　' +
        b.level +
        ' / 4　' +
        '●'.repeat(b.level) +
        '○'.repeat(4 - b.level) +
        '</small><br><b>' +
        b.title +
        '</b><p>' +
        b.use +
        '</p><details><summary>Что проверено и как перенести</summary><p>' +
        b.proof +
        '</p><p>' +
        b.limit +
        '</p>' +
        external(b.source, 'Основание оценки') +
        '</details></div>',
    )
    .join('');
  openPanel(
    'Библиотека блоков',
    scope +
      '<div class="sort"><select aria-label="Зрелость блока" onchange="modules(' +
      i +
      ',Number(this.value))">' +
      options +
      '</select><span>Показано ' +
      filtered.length +
      ' из ' +
      blocks.length +
      '</span></div>' +
      (list ||
        '<p class="sub">В этой группе нет блоков выбранного уровня.</p><button class="cta" onclick="modules(' +
          i +
          ')">Показать все уровни</button>'),
  );
}
function overview(i = 0) {
  const q = projects[i],
    f = facts[i];
  const highlights = f.highlights
    .map(
      (t) =>
        '<div class="block"><small>' +
        t.date +
        '</small><br><b>' +
        t.title +
        '</b><p>' +
        (t.body || t.text) +
        '</p></div>',
    )
    .join('');
  openPanel(
    'Итоги двух месяцев',
    tabs(i, 'overview') +
      '<div class="block"><h3>' +
      f.live +
      ' из ' +
      f.total +
      ' в продукте</h3><div class="links"><a href="boards/' +
      q.id +
      '/index.html">Фичаборд →</a><a href="boards/' +
      q.id +
      '/feature-board-onepager.pdf">PDF ↗</a>' +
      external('https://github.com/djd1m/' + q.repo, 'GitHub') +
      '</div></div>' +
      highlights,
  );
}
draw();
