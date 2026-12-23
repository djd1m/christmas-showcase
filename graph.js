/* Each endpoint is a project index and a block index in data.js.
 * Dotted lines indicate suggestions for combining modules, not dependencies. */
(() => {
  const tags = [
    ['Загрузка', 'Версии', 'Поддержка', 'Партнёры', 'Лимиты', 'Экспорт'],
    ['Модели', 'Версии', 'Чат', 'Источники', 'Очереди', 'Лимиты'],
    ['Источники', 'Лимиты', 'Аккаунт', 'Уведомления', 'Партнёры', 'Хранение'],
  ];
  const pairs = [
    ['00', '01'], // Receive a file, then keep published versions.
    ['01', '05'],
    ['05', '11'], // Export a selection of document versions.
    ['11', '14'], // Index documents in the background.
    ['14', '10'],
    ['10', '13'],
    ['13', '20'], // Evidence for answers, verifiable reference values for food.
    ['20', '25'],
    ['02', '12'], // Continue widget conversations in support history.
    ['03', '24'],
    ['04', '15'],
    ['04', '21'],
    ['15', '21'],
    ['24', '22'], // Verify the identity of a new partner.
    ['22', '23'], // Event preferences for a confirmed account.
  ];
  const split = (id) => Array.from(id, Number);
  const related = (id) =>
    pairs
      .filter((pair) => pair.includes(id))
      .map((pair) => pair.find((n) => n !== id));
  window.blockTag = (i, j) => tags[i]?.[j] || 'Модуль';
  window.relatedBlocks = (i, j) => related(String(i) + j).map(split);
  const colors = ['#ff927b', '#77ccff', '#5fe3b4'];
  const points = {
    '01': [113, 52],
    '05': [377, 52],
    11: [743, 52],
    14: [1007, 52],
    '00': [113, 142],
    '02': [422, 147],
    12: [698, 147],
    10: [1007, 142],
    c0: [267, 199],
    c1: [853, 199],
    '03': [113, 279],
    '04': [422, 255],
    15: [698, 255],
    13: [1007, 279],
    21: [560, 349],
    24: [157, 408],
    c2: [560, 454],
    20: [963, 408],
    22: [304, 536],
    23: [560, 556],
    25: [816, 536],
  };
  // On narrow screens the same nodes follow three project lines, with related nodes adjacent.
  const mobile = [
    '00',
    '01',
    '05',
    '11',
    '14',
    '10',
    '13',
    '20',
    '25',
    '02',
    '12',
    '03',
    '24',
    '22',
    '23',
    '04',
    '15',
    '21',
  ];
  const icons = [
    'M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm0 0L2 5l18-3 1 4zM7 4l3 4m4-5 3 4M10 13l4 2-4 2z',
    'M6 4h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-7l-6 4v-4a3 3 0 0 1-2-3V7a3 3 0 0 1 3-3zM8 9h8m-8 4h5',
    'M4 3v6a2 2 0 0 0 4 0V3M6 3v18m13 0V3c-3 3-4 9-4 11h4m-9-5a4 4 0 1 1-1 6',
  ];
  function make(tag, cls, text) {
    const element = document.createElement(tag);
    element.className = cls;
    if (text != null) element.textContent = text;
    return element;
  }
  window.renderGraph = (container, { onBlock, filter = () => true } = {}) => {
    const visible = mobile.filter((id) => filter(...split(id)));
    const root = make('div', 'cg');
    container.replaceChildren(root);
    if (!visible.length) {
      root.append(
        make(
          'p',
          'cg-empty',
          'Нет блоков с такими параметрами. Попробуйте изменить фильтры.',
        ),
      );
      return;
    }
    const names = projects.map((p) => p.name);
    const groupIds = names
      .map((_, i) => 'c' + i)
      .filter((id) => visible.some((n) => n[0] === id[1]));
    const all = [...groupIds, ...visible];
    const connections = pairs.filter(
      ([a, b]) => visible.includes(a) && visible.includes(b),
    );
    const links = [...visible.map((id) => ['c' + id[0], id]), ...connections];
    const legend = make('div', 'cg-key');
    legend.append(
      make('span', 'cg-own', 'Проект'),
      make('span', 'cg-pair', 'Можно сочетать'),
      make(
        'span',
        'cg-help',
        'Выберите проект для подсветки или откройте блок',
      ),
    );
    root.append(legend);
    const map = make('div', 'cg-map');
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('cg-svg');
    map.append(svg);
    const nodes = new Map();
    const lines = links.map(([a, b]) => {
      const path = document.createElementNS(ns, 'path');
      path.classList.add(a[0] === 'c' ? 'cg-line' : 'cg-thread');
      path.style.setProperty('--gc', colors[Number(b[0])]);
      svg.append(path);
      return { a, b, path };
    });
    const compact = groupIds.length === 1;
    let pinned = null;
    function light(id) {
      let active = id || pinned;
      const keep = new Set([active]);
      for (const { a, b, path } of lines) {
        const hit = a === active || b === active;
        if (hit) {
          keep.add(a);
          keep.add(b);
        }
        path.classList.toggle('cg-hot', hit);
        path.classList.toggle('cg-low', !!active && !hit);
      }
      for (const [key, btn] of nodes) {
        btn.classList.toggle('cg-low', !!active && !keep.has(key));
        btn.classList.toggle('cg-hot', !!active && keep.has(key));
        if (key.startsWith('c'))
          btn.setAttribute('aria-pressed', String(key === pinned));
      }
    }
    groupIds.forEach((id, index) => {
      const i = +id[1];
      const hub = make('button', 'cg-hub');
      hub.type = 'button';
      hub.style.setProperty('--group', index + 1);
      const logo = document.createElementNS(ns, 'svg');
      logo.setAttribute('viewBox', '0 0 24 24');
      logo.setAttribute('aria-hidden', 'true');
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', icons[i]);
      logo.append(path);
      const count = visible.filter((k) => k[0] === id[1]).length;
      hub.append(
        logo,
        make('span', 'cg-name', names[i]),
        make('span', 'cg-count', count + ' из ' + facts[i].blocks.length),
      );
      hub.setAttribute(
        'aria-label',
        'Подсветить блоки проекта ' + names[i] + ', показано ' + count,
      );
      hub.setAttribute('aria-pressed', 'false');
      hub.addEventListener('click', () => {
        pinned = pinned === id ? null : id;
        light(pinned);
      });
      nodes.set(id, hub);
    });
    visible.forEach((id) => {
      const [i, j] = split(id);
      const b = facts[i].blocks[j];
      const btn = make('button', 'cg-node');
      btn.type = 'button';
      const meta = make('span', 'cg-meta');
      meta.append(
        make('span', 'cg-tag', '#' + window.blockTag(i, j)),
        make('span', 'cg-level', b.level + '/4'),
      );
      const linked = related(id)
        .filter((n) => visible.includes(n))
        .map((n) => facts[+n[0]].blocks[+n[1]].title);
      const a11y =
        names[i] +
        '. ' +
        b.title +
        '. Зрелость ' +
        b.level +
        ' из 4.' +
        (linked.length
          ? ' Можно сочетать с блоками «' + linked.join('», «') + '».'
          : '');
      btn.setAttribute('aria-label', a11y);
      btn.append(make('span', 'cg-title', b.title), meta);
      btn.addEventListener('click', () => onBlock?.(i, j));
      nodes.set(id, btn);
    });
    // With only one project, use one centered hub and distribute filtered leaves in a ring.
    const single = compact
      ? {
          [groupIds[0]]: [560, 217],
          ...Object.fromEntries(
            visible.map((k, r) => {
              const angle = (r / visible.length) * Math.PI * 2;
              return [
                k,
                [560 - 348 * Math.cos(angle), 217 + 174 * Math.sin(angle)],
              ];
            }),
          ),
        }
      : null;
    const height = compact ? 434 : 610;
    map.style.setProperty('--cg-height', height + 'px');
    map.style.setProperty('--cg-groups', groupIds.length);
    for (const [id, btn] of nodes) {
      const [x, y] = (single || points)[id];
      btn.style.setProperty(
        '--gc',
        colors[+(id.startsWith('c') ? id[1] : id[0])],
      );
      btn.style.setProperty('--cg-x', (x / 1120) * 100 + '%');
      btn.style.setProperty('--cg-y', (y / height) * 100 + '%');
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch') light(id);
      });
      btn.addEventListener('pointerleave', () => light(null));
      btn.addEventListener('focus', () => light(id));
      btn.addEventListener('blur', () => light(null));
      map.append(btn);
    }
    root.append(map);
    function draw() {
      if (!root.isConnected) {
        observer.disconnect();
        return;
      }
      if (!map.offsetWidth) return;
      const narrow = getComputedStyle(map).display === 'grid';
      const box = (key) => {
        const el = nodes.get(key);
        return {
          x: el.offsetLeft + el.offsetWidth / 2,
          y: el.offsetTop + el.offsetHeight / 2,
          width: el.offsetWidth,
          height: el.offsetHeight,
        };
      };
      const coords = Object.fromEntries(all.map((id) => [id, box(id)]));
      for (const { a, b, path } of lines) {
        let s = coords[a],
          t = coords[b];
        let d;
        if (!narrow) {
          // CSS centers each node on its absolute coordinates via translation.
          const x = s.x - s.width / 2,
            y = s.y - s.height / 2,
            dx = t.x - t.width / 2,
            dy = t.y - t.height / 2;
          const bend =
            Math.abs(x - dx) > 0.12 * map.offsetWidth && Math.abs(y - dy) > 42;
          if (!compact && a.startsWith('c') && dy < 90) {
            // Pass the upper branches through the gap between the middle nodes.
            const center = x + (dx > x ? 1 : -1) * map.offsetWidth * 0.037;
            d =
              'M' +
              x +
              ' ' +
              y +
              ' Q' +
              center +
              ' ' +
              (dy + 55) +
              ' ' +
              dx +
              ' ' +
              dy;
          } else if (compact && !a.startsWith('c') && visible.length === 2) {
            d =
              'M' +
              x +
              ' ' +
              y +
              ' Q' +
              map.offsetWidth * 0.5 +
              ' 4 ' +
              dx +
              ' ' +
              dy;
          } else {
            d =
              'M' +
              x +
              ' ' +
              y +
              (bend
                ? ' Q' +
                  (x + (dx - x) * 0.35) +
                  ' ' +
                  (y + (dy - y) * 0.65) +
                  ' '
                : ' L') +
              dx +
              ' ' +
              dy;
          }
        } else if (a.startsWith('c')) {
          const rail = 11 + groupIds.indexOf(a) * 10;
          const exit = s.y + s.height / 2;
          const mid = exit + 8 + groupIds.indexOf(a) * 5;
          d =
            'M' +
            s.x +
            ' ' +
            exit +
            ' V' +
            mid +
            ' H' +
            rail +
            ' V' +
            t.y +
            ' H' +
            (t.x - t.width / 2);
        } else {
          const x = s.x + s.width / 2;
          const gap = Math.abs(visible.indexOf(a) - visible.indexOf(b));
          const end = x + (gap > 1 ? 21 : 10);
          d = 'M' + x + ' ' + s.y + ' H' + end + ' V' + t.y + ' H' + x;
        }
        path.setAttribute('d', d);
      }
    }
    const observer = new ResizeObserver(draw);
    observer.observe(map);
    draw();
    return () => observer.disconnect();
  };
})();
