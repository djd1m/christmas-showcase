// The same project and block indexes are used by cards, Advisor and the graph.
const libraryViews = { cards: 'Карточки', graph: 'Граф', advisor: 'Advisor' };
const maturity = [
  'Все уровни',
  'Макет',
  'Реализация',
  'Проверено в тестах',
  'В эксплуатации',
];
const blockPaths = [
  [
    'M4 16v4h16v-4M12 15V3m-5 5 5-5 5 5',
    'm2 8 10-5 10 5-10 5Z M2 12l10 5 10-5M2 16l10 5 10-5',
    'M4 13v-2a8 8 0 0 1 16 0v5q0 5-7 5M3 11h4v6H3zM17 11h4v6h-4z',
    'M5 8a3 3 0 1 0 0 6 3 3 0 1 0 0-6M18 2a3 3 0 1 0 0 6 3 3 0 1 0 0-6M18 15a3 3 0 1 0 0 6 3 3 0 1 0 0-6M8 10l7-4M8 13l7 4',
    'M5 4v6h6M5 10a8 8 0 1 1 1 8',
    'M3 6h18v4H3zM5 10v10h14V10M10 14h4M7 3h10',
  ],
  [
    'M7 7h10v10H7zM10 7V3m4 0v4m-4 10v4m4 0v-4M3 10h4m-4 4h4m10-4h4m-4 4h4',
    'M5 2h10l4 4v16H5zM14 2v6h5M8 12h8M8 16h6',
    'M3 4h18v13H9l-6 4zM7 9h10M7 13h6',
    'M3 4h18v13H9l-6 4zM8 10l3 3 5-6',
    'M12 3a9 9 0 1 0 .1 0M12 7v5l4 2',
    'M3 5h18v14H3zM3 9h18M6 15h4',
  ],
  [
    'M2 7h5l2-3h6l2 3h5v13H2zM12 9a4 4 0 1 0 .1 0',
    'M3 18a10 10 0 1 1 18 0M12 15l5-6M5 18h14',
    'M2 5h20v14H2zM3 6l9 7 9-7',
    'M5 11a7 7 0 1 1 14 0v3l2 3H3l2-3zM10 20q2 3 4 0',
    'M3 3v18h18M8 17v-6m5 6V5m5 12V9',
    'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',
  ],
];
function lineIcon(path) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    path +
    '"/></svg>'
  );
}
const tabIcons = {
  cards: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  graph: blockPaths[0][3],
  advisor: 'M10 4Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4ZM19 2v6M16 5h6',
};
const blockEntries = facts
  .flatMap((f, i) => f.blocks.map((block, j) => ({ block, i, j })))
  .sort((a, b) => a.j - b.j || a.i - b.i);
const detail = $('block-detail');
$('close-detail').onclick = () => detail.close();
function badge(i) {
  return (
    '<span class="project-badge owner-' +
    i +
    '">' +
    projects[i].name +
    '</span>'
  );
}
function meter(level) {
  return (
    '<span class="level-bars" aria-hidden="true">' +
    repeat(4, (n) => '<i class="' + (n < level ? 'filled' : '') + '"></i>') +
    '</span><span>' +
    level +
    '/4 · ' +
    maturity[level] +
    '</span>'
  );
}
function inspectBlock(i, j) {
  const b = facts[i].blocks[j],
    q = projects[i];
  const related = window.relatedBlocks(i, j);
  detail.className = 'owner-' + i;
  $('detail-brand').innerHTML =
    badge(i) + '<span>#' + window.blockTag(i, j) + '</span>';
  $('detail-body').innerHTML =
    '<h2 id="detail-title">' +
    b.title +
    '</h2><div class="meter">' +
    meter(b.level) +
    '</div><p>' +
    b.use +
    '</p>' +
    '<section><h3>Что проверено</h3><p>' +
    b.proof +
    '</p></section><section><h3>Условия переноса</h3><p>' +
    b.limit +
    '</p></section>' +
    (related.length
      ? '<section><h3>Связанные блоки</h3>' +
        related
          .map(
            ([pi, bj]) =>
              '<button class="related" onclick="inspectBlock(' +
              pi +
              ',' +
              bj +
              ')">' +
              badge(pi) +
              '<span>' +
              facts[pi].blocks[bj].title +
              '</span><b>→</b></button>',
          )
          .join('') +
        '</section>'
      : '') +
    '<div class="links">' +
    external(b.source, 'Источник оценки') +
    '<a href="boards/' +
    q.id +
    '/index.html">Фичаборд ↗</a><button id="detail-demo">▶ Демо</button></div>';
  $('detail-demo').onclick = () => {
    detail.close();
    demo(i);
  };
  if (!detail.open) detail.showModal();
  detail.scrollTop = 0;
  $('close-detail').focus({ preventScroll: true });
}
function blockCard({ block: b, i, j }) {
  return (
    '<button class="piece owner-' +
    i +
    '" onclick="inspectBlock(' +
    i +
    ',' +
    j +
    ')"><span class="piece-top"><span class="piece-icon">' +
    lineIcon(blockPaths[i][j]) +
    '</span>' +
    badge(i) +
    '<span class="piece-tag">#' +
    window.blockTag(i, j) +
    '</span></span>' +
    '<strong>' +
    b.title +
    '</strong><span class="purpose">' +
    b.use +
    '</span><span class="meter">' +
    meter(b.level) +
    '<b>→</b></span></button>'
  );
}
let detachGraph;
function disposeGraph() {
  detachGraph?.();
  detachGraph = undefined;
}
modal.addEventListener('close', () => {
  if (!modal.open) disposeGraph();
});
function modules(project = -1, view = 'cards', level = 0) {
  const buttons = Object.entries(libraryViews)
    .map(
      ([v, title]) =>
        '<button data-view="' +
        v +
        '">' +
        lineIcon(tabIcons[v]) +
        title +
        '</button>',
    )
    .join('');
  const sources = ['Все проекты', ...projects.map((p) => p.name)]
    .map(
      (t, index) =>
        '<button data-project="' +
        (index - 1) +
        '" class="owner-' +
        (index - 1) +
        '">' +
        t +
        '</button>',
    )
    .join('');
  const options = maturity
    .map(
      (name, index) =>
        '<option value="' +
        index +
        '">' +
        (index ? index + ' · ' : '') +
        name +
        '</option>',
    )
    .join('');
  openPanel(
    'Библиотека блоков',
    '<div id="library-filters"><div class="owners" role="group" aria-label="Проекты">' +
      sources +
      '</div><span id="results" role="status"></span><select id="level" aria-label="Зрелость блока">' +
      options +
      '</select></div><div id="view-body"></div>',
    'library',
    view,
    '<div class="view-tabs" role="group" aria-label="Вид библиотеки">' +
      buttons +
      '</div>',
  );
  const body = $('view-body');
  const tabs = [...modal.querySelectorAll('[data-view]')];
  const filters = [...modal.querySelectorAll('[data-project]')];
  const selector = $('level');
  function render() {
    const advisor = view === 'advisor';
    const filter = (i, j) =>
      (project < 0 || i === project) &&
      (!level || facts[i].blocks[j].level === level);
    const items = blockEntries.filter(({ i, j }) => filter(i, j));
    setRoute(
      view +
        (advisor
          ? ''
          : '/' +
            (projects[project]?.id || 'all') +
            (level ? '/' + level : '')),
    );
    tabs.forEach((btn) =>
      btn.setAttribute('aria-pressed', String(btn.dataset.view === view)),
    );
    filters.forEach((btn) =>
      btn.setAttribute(
        'aria-pressed',
        String(Number(btn.dataset.project) === project),
      ),
    );
    $('library-filters').hidden = advisor;
    selector.value = String(level);
    $('results').textContent = items.length + ' из ' + blockEntries.length;
    disposeGraph();
    body.replaceChildren();
    modal.scrollTop = 0;
    if (advisor) return window.renderAdvisor(body, { onBlock: inspectBlock });
    if (!items.length) {
      body.innerHTML =
        '<div class="blank">Нет блоков с такой оценкой.<button class="cta">Сбросить фильтры</button></div>';
      body.querySelector('button').onclick = () => {
        project = -1;
        level = 0;
        render();
        filters[0].focus();
      };
    } else if (view === 'graph') {
      detachGraph = window.renderGraph(body, { onBlock: inspectBlock, filter });
    } else {
      body.innerHTML =
        '<div class="pieces">' + items.map(blockCard).join('') + '</div>';
    }
  }
  tabs.forEach(
    (btn) =>
      (btn.onclick = () => {
        view = btn.dataset.view;
        render();
      }),
  );
  filters.forEach(
    (btn) =>
      (btn.onclick = () => {
        project = Number(btn.dataset.project);
        render();
      }),
  );
  selector.onchange = () => {
    level = Number(selector.value);
    render();
  };
  render();
}
function deepLink() {
  let parts = location.hash.slice(1).split('/');
  if (['A', 'B', 'C'].includes(parts[0])) {
    const v = parts.shift();
    if (v !== look) {
      look = v;
      draw();
    }
  }
  const [view, id, n] = parts;
  const project = projects.findIndex((p) => p.id === id);
  if (detail.open) detail.close();
  if (Object.hasOwn(libraryViews, view))
    modules(project, view, /^[1-4]$/.test(n) ? Number(n) : 0);
  else if (view === 'block' && project >= 0 && /^[1-6]$/.test(n)) {
    modules(project);
    inspectBlock(project, Number(n) - 1);
  } else if (view === 'demo')
    demo(Math.max(project, 0), /^[1-7]$/.test(n) ? Number(n) - 1 : 0);
  else if (view === 'overview') overview(Math.max(project, 0));
  else if (modal.open) modal.close();
}
window.addEventListener('hashchange', deepLink);
deepLink();
