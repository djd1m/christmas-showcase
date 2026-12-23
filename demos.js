(() => {
  const film = (title, file, length, note) => ({ title, file, length, note });
  const scenes = [
    [
      film(
        'Монтаж записи Zoom',
        'clip',
        '0:17',
        'Сравните исходную запись со сборкой, где лицо спикера больше не закрывает презентацию.',
      ),
      film(
        'Раскладка кадра',
        '02-layout-status',
        '0:32',
        'Клиент меняет раскладку и запускает пересборку. Прежний клип можно скачать, пока готовится новая версия.',
      ),
      film(
        'Смена музыки',
        '03-music',
        '0:29',
        'В редакторе выбирают другой трек, применяют его и проверяют результат.',
      ),
      film(
        'На весь экран',
        '04-fullscreen',
        '0:17',
        'Посмотрите, как открыть видео на весь экран и продолжить с того же места в карточке.',
      ),
      film(
        'История поддержки',
        '05-support-history',
        '0:30',
        'Тестовый пользователь входит повторно и видит свой разговор с поддержкой.',
      ),
      film(
        'Предложение функции',
        '06-feature-request',
        '0:22',
        'Путь от публичного плана развития до переписки с поддержкой.',
      ),
      film(
        'Оповещения в Telegram',
        '07-telegram-alerts',
        '0:19',
        'Уведомления Telegram показаны на иллюстрации. Затем открывается тестовый диалог в Libredesk.',
      ),
    ],
    [
      {
        title: 'Ответ со ссылкой',
        file: 'rag/prototype.html?screen=verify',
        note: 'Нажмите «Доставка», откройте источник и переключитесь на «Рассрочку». Если данных нет, бот предложит контакт.',
      },
      {
        title: 'Материалы для бота',
        file: 'rag/prototype.html?screen=sources',
        note: 'Выберите сайт или PDF, затем нажмите «Продолжить». Проверьте, как помощник реагирует на ошибку загрузки.',
      },
      {
        title: 'Установка на сайт',
        file: 'rag/prototype.html?screen=install',
        note: 'Посмотрите пример кода и пройдите проверку установки. Макет не вносит изменений на сайт.',
      },
      {
        title: 'Экраны приложения',
        note: 'Снимки из тестовой сборки. Пройдите путь от кабинета владельца до ответа покупателю.',
        images: [
          ['assets/dashboard.png', 'Список помощников'],
          ['assets/demos/rag/bot.png', 'Проверка ответов'],
          ['assets/install.png', 'Подключение виджета'],
          ['assets/widget.png', 'Ответ о доставке'],
        ],
      },
    ],
    [
      {
        title: 'Напоминание о еде',
        file: 'tarelka/push-smart.html',
        note: 'Нажмите «Напомнить» или перейдите в «Готовлю» и запустите таймер. Разрешение на уведомления имитируется.',
      },
      {
        title: 'Фотодневник',
        file: 'tarelka/photos.html',
        note: 'Нажмите на яблоко, чтобы посмотреть вес и калории. Вернитесь в дневник и выберите предыдущий день.',
      },
      {
        title: 'Кабинет партнёра',
        file: 'tarelka/partner-cabinet.html',
        note: 'Сравните коды TASTE и BOWL за неделю. Затем откройте «Расчёт выплаты» и проверьте, как учтены возвраты.',
      },
    ],
  ];

  const icon = (path) =>
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    path +
    '"/></svg>';
  const arrow = icon('M4 12h16m-7-7 7 7-7 7');
  const reset = icon('M3 11a9 9 0 1 1 2 7M3 4v7h7');
  const pad = (i) => String(i + 1).padStart(2, '0');
  const outside = (url, title) =>
    '<a target="_blank" rel="noopener noreferrer" href="' +
    url +
    '">' +
    title +
    ' ↗</a>';
  const linkFor = (s) =>
    s.length
      ? 'https://djd1m.github.io/clipmkr/tutorials/demo/clipmkr-2026-11-18/index.html'
      : 'assets/demos/' + s.file;

  function album(el, images) {
    let n = 0;
    el.innerHTML =
      '<div class="dm-screen"><img></div><div class="dm-albumButtons"><button type="button" aria-label="Предыдущий экран">' +
      icon('M20 12H4m7-7-7 7 7 7') +
      '</button><span aria-live="polite"></span><button type="button" aria-label="Следующий экран">' +
      arrow +
      '</button></div>';
    const img = el.querySelector('img');
    const strip = el.querySelector('.dm-screen');
    const count = el.querySelector('span');
    const show = () => {
      const [path, title] = images[n];
      img.src = path;
      img.alt = title;
      count.textContent = n + 1 + ' / ' + images.length + ' · ' + title;
      strip.scrollTop = 0;
    };
    el.querySelectorAll('button').forEach(
      (btn, i) =>
        (btn.onclick = () => {
          n = (n + images.length + (i ? 1 : -1)) % images.length;
          show();
        }),
    );
    show();
  }

  window.renderDemos = (container, { project = 0, scene = 0 } = {}) => {
    const list = scenes[project];
    const videos = project === 0;
    const label = videos ? 'Видеотур · 2:46' : 'Сценарии';
    const color = ['#ffac92', '#86d8ff', '#75ebc4'][project];
    const root = document.createElement('section');
    root.className = 'dm' + (videos ? ' dm-film' : '');
    root.style.setProperty('--dm-accent', color);
    root.setAttribute('aria-label', label);
    root.innerHTML = `
      <div class="dm-quick">
        <select aria-label="${label}">${list.map((s, i) => '<option value="' + i + '">' + pad(i) + ' · ' + s.title + (videos ? ' · ' + s.length : '') + '</option>').join('')}</select>
        <button type="button" aria-label="${videos ? 'Следующий ролик' : 'Следующий сценарий'}">${arrow}</button>
      </div>
      <div class="dm-current">
        <div class="dm-stage"></div>
        <div class="dm-info" aria-live="polite"></div>
      </div>
      <div class="dm-rail" role="group" aria-label="${label}">
        <div class="dm-label">${label}</div>
        <div class="dm-list">${list.map((s, i) => '<button type="button" data-scene="' + i + '"><span>' + pad(i) + '</span><b>' + s.title + '</b><small>' + (videos ? s.length : '↗') + '</small></button>').join('')}</div>
        <div class="dm-note" aria-live="polite"></div>
      </div>`;
    container.replaceChildren(root);
    const stage = root.querySelector('.dm-stage');
    const note = root.querySelector('.dm-note');
    const info = root.querySelector('.dm-info');
    const buttons = root.querySelectorAll('[data-scene]');
    const picker = root.querySelector('select');
    let index = 0;
    function open(indexToOpen, userGesture = false) {
      index = indexToOpen;
      const scene = list[index];
      buttons.forEach((b, j) =>
        b.setAttribute('aria-pressed', String(j === index)),
      );
      picker.value = String(index);
      stage.querySelector('video')?.pause();
      stage.replaceChildren();
      note.textContent = '';
      info.textContent = '';
      if (videos) {
        const path =
          index === 0 ? 'assets/clip' : 'assets/demos/clip/' + scene.file;
        const v = document.createElement('video');
        v.controls = true;
        v.playsInline = true;
        v.preload = 'auto';
        v.setAttribute('aria-label', scene.title);
        const track = document.createElement('track');
        track.kind = 'captions';
        track.srclang = 'ru';
        track.label = 'Русский';
        track.src = path + '.ru.vtt';
        track.default = true;
        v.append(track);
        v.src = path + '.mp4';
        v.addEventListener('error', () => {
          if (stage.contains(v))
            stage.innerHTML =
              '<p class="dm-retry">Не удалось загрузить видео. ' +
              outside(linkFor(scene), 'Посмотреть оригинал') +
              '</p>';
        });
        stage.append(v);
        track.track.mode = 'showing';
        if (userGesture) v.play().catch(() => {});
        info.innerHTML =
          '<span class="dm-label">Глава ' +
          pad(index) +
          ' / 07　·　' +
          scene.length +
          '</span><strong>' +
          scene.title +
          '</strong><p>' +
          scene.note +
          '</p><div class="dm-actions">' +
          outside(linkFor(scene), 'Весь тур') +
          '<button type="button">' +
          (index === list.length - 1 ? 'К началу' : 'Следующая глава') +
          ' ' +
          arrow +
          '</button></div>';
        info.querySelector('button').onclick = () =>
          open((index + 1) % list.length, true);
        return;
      }
      if (scene.images) album(stage, scene.images);
      else {
        const iframe = document.createElement('iframe');
        iframe.title = 'Интерактивный макет · ' + scene.title;
        iframe.sandbox = 'allow-scripts allow-forms';
        iframe.referrerPolicy = 'no-referrer';
        iframe.src = linkFor(scene);
        stage.append(iframe);
      }
      const guide =
        '<div class="dm-label">' +
        (scene.images ? 'Альбом · 4 экрана' : 'Интерактивный макет') +
        '</div><p>' +
        scene.note +
        '</p>';
      note.innerHTML = guide;
      info.innerHTML =
        '<div class="dm-mobileGuide">' +
        guide +
        '</div>' +
        (scene.images
          ? ''
          : '<div class="dm-actions"><button type="button">' +
            reset +
            ' Сначала</button>' +
            outside(linkFor(scene), 'На весь экран') +
            '</div>');
      const restart = info.querySelector('button');
      if (restart)
        restart.onclick = () => {
          open(index);
          info.querySelector('button').focus({ preventScroll: true });
        };
    }
    buttons.forEach((button, j) => (button.onclick = () => open(j, true)));
    picker.onchange = () => open(Number(picker.value), true);
    root.querySelector('.dm-quick button').onclick = () =>
      open((index + 1) % list.length, true);
    open(list[scene] ? scene : 0);
  };
})();
