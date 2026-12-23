// The catalogue is the source of truth. The local rules only select, order and
// explain existing entries. If a title disappears, its rule becomes inactive.
(() => {
  const examples = [
    [
      'Чат магазина',
      'Нужен чат на сайте магазина. Он должен отвечать по базе знаний и сохранять историю поддержки.',
    ],
    [
      'Видео по подписке',
      'Загрузка длинных видео, обработка в фоне, платная подписка и пуш о готовности ролика.',
    ],
    [
      'Фотодневник',
      'Определять калории по фото, напоминать об обеде и удалять снимки вместе с аккаунтом.',
    ],
    [
      'Кабинет партнёра',
      'Хочу выдавать блогерам реферальные ссылки и показывать в кабинете первые оплаты, продления и комиссии.',
    ],
  ];
  const levels = [
    '',
    'макет',
    'реализация',
    'проверено в тестах',
    'проверено в работе',
  ];
  const normalize = (s) => s.toLowerCase().replace(/ё/g, 'е');
  // Each plan is ordered by build stage. The first expression describes
  // explicit intent. The optional second one needs surrounding context too.
  const rules = [
    [
      'mail',
      'Письмо с подтверждением',
      10,
      /регистрац|зарегистрир|верификац|подтвержд\S* адрес|подтверд\S* адрес|одноразов\S* ссылк|resend|email verification/,
      /почт|email|e mail|письм/,
      /вход|авторизац|подтв|проверк|аккаунт|регист|ссылк|sign up|логин/,
    ],
    [
      'legal',
      'Документы с версиями',
      11,
      /оферт|политик\S* конфиденциальн|пользовательск\S* соглашен|privacy policy|юридическ\S* документ|персональн\S* данн/,
      /документ|docx|услови/,
      /верси|публикац|опубликов|редакци|оглавлен|печат/,
    ],
    [
      'refer',
      'Учёт рекомендаций',
      12,
      /реферал|рефераль|партнер|аффилиат|блогер|affiliate|привлечен\S* клиент|код\S* приглаш|промокод|пригласи друга|атрибуци/,
    ],
    [
      'trial',
      'Лимит бесплатных попыток',
      20,
      /бесплатн\S* (?:попыт|доступ|запрос|генерац|распозна|обработ|сообщен|лимит|скан|тест|проб|анализ)|квот|триал|free trial|пробн\S* (?:период|доступ|режим|запрос)|лимит(?:ы|а|ов)?(?: |$)/,
      /бесплатн|бесплатно|огранич|пробн|free/,
      /попыт|запрос|стоимост|расход|генер|лимит|кредит|токен|модел|использован|скан|анализ|тариф/,
    ],
    [
      'packages',
      'Учёт пакетов услуг',
      21,
      /тариф|подписк|биллинг|монетиз|пакет\S* (?:услуг|обработ|генерац|запрос|минут|сообщен|скан|кредит|попыт)|оплат|платеж|платн\S* (?:план|пакет|доступ|верси|подпис|услуг|функц|контент)|списан|списыва|billing|subscription|эквайринг|юкасс|yookassa/,
    ],
    [
      'upload',
      'Загрузка с паузой',
      25,
      /дозагруз|загруз\S* частями|прерван\S* загруз|загруз\S* с пауз|возобнов\S* загруз|upload|загруз\S* файл|загружа\S* файл|больш\S* файл|тяжел\S* файл/,
      /загруз|загружа|переда|продолж|обрыв|перерыв|пауз|разрыв|прини[мт]|вебинар|нарез|дела\S* клип/,
      /видео|архив|изображен|ролик|клип|файл|аудио|запис|подкаст/,
    ],
    [
      'jobs',
      'Фоновые задания',
      31,
      /очеред|задач\S* в фоне|в фоне|обработ\S* в фоне|фонов\S* (?:задан|задач|обработ|процесс|работ|импорт)|прогресс|воркер|индексац|импорт|асинхрон|очеред|queue|redis|повтор\S* (?:запуск|выполн|обработ)|долг\S* обработ/,
      /видео|клип|ролик|архив|файл|запис|больш\S* документ/,
      /нарез|генер|обраб|монтаж|рендер|редактор|преобраз|конверт|расшифр|разби[вт]|транскри/,
    ],
    [
      'models',
      'Адаптеры ИИ',
      32,
      /провайдер\S* (?:ии|ai|llm)|нейросет|нейронк|эмбеддинг|эмбединг|векторн\S* поиск|deepseek|openai|chatgpt|ollama|(?:gpt|llm|embeddings?|ии|ai)(?: |$)|поиск по смыслу|языков\S* модел|генерац\S* ответ|генерир\S* ответ|искусственн\S* интеллект|семантическ\S* поиск/,
      /модел|провайдер/,
      /подключ|переключ|замен|выбор|разн|генерац|смен|адаптер/,
    ],
    [
      'food',
      'Разбор фото по справочнику',
      34,
      /распозна\S* (?:по )?(?:фото|сним|изображ|ед[уы]|блюд|продукт|объект)|фотодневник|калори|подсчет калори|счита\S* калори|кбжу|бжу|пищев\S* ценност|дневник питан|computer vision/,
      /фото|камер|изображен|снимок|снимк|картинк|скан/,
      /определ|анализ|разбир|разбор|узна|калор|распозн|справочник|блюд|ингредиент|питан|детект|классифицир|подбор|подобр|сравн|сопоста|рекоменд/,
    ],
    [
      'answers',
      'Ответы с источниками',
      36,
      /баз\S* знани|rag(?: |$)|источник|faq|по документ|по материал|консультант|суфлер|отвеча\S* (?:клиент|на вопрос)|справочн\S* центр|цитат|по инструкци|по каталогу|по регламент|вопрос\S* и ответ/,
      /бот|ассистент|помощник|чат|вопрос|ответ/,
      /поиск|продаж|прода[ею]|магазин|покупател|справоч|документ|поддержк|инструкц|доставк|материал|каталог|стать|файл/,
    ],
    [
      'versions',
      'Версии результата',
      40,
      /пересбор|перегенер|предыдущ\S* результ|стар\S* верси|откат\S* верси|истори\S* изменен|версионност|повторн\S* генерац/,
      /верси|генер|пересоб|сохран\S* прошл|вариант/,
      /файл|обработ|результ|клип|видео|изображ|картин|рендер|отчет|аудио/,
    ],
    [
      'refund',
      'Возврат попытки',
      42,
      /возврат\S* попыт|верну\S* попыт|верне\S* попыт|отказ\S* провайдер|сбо\S* поставщи|компенсац\S* попыт/,
      /сбо[йея]|ошиб|неудач|отказ|верн|верну|восстан|возвр|не спис|упал/,
      /лимит|попыт|провайдер|генерац|квот|обработ|кредит|запрос/,
    ],
    [
      'chat',
      'Чат для внешнего сайта',
      50,
      /виджет|веб чат|чат\S* (?:для |на |в )?(?:внешн|сайт|магазин|поддержк)|онлайн чат|встро\S* чат|чатбот|чат бот|чатик|чат(?:ы|а|ами|ов|е|у)?(?: |$)|webchat|chatbot|консультант/,
      /ассистент|бот|помощник|диалог/,
      /сайт|встро|магазин|клиент|покупател|веб|онлайн/,
    ],
    [
      'support',
      'История поддержки',
      51,
      /техподдерж|служб\S* поддержк|поддержк\S* клиент|чат\S* поддержк|обращени|служб\S* забот|саппорт|тикет|истори\S* (?:сообщен|чат|перепис|диалог|разговор|поддержк)|оператор|helpdesk/,
      /истори|сохра|поддержк|перепис|консультац/,
      /сообщен|чат|диалог|помощ|клиент|перепис|оператор|пользовател/,
    ],
    [
      'notify',
      'Напоминания по событиям',
      52,
      /напомина|напомни|уведом|оповест|оповещ|пуш(?:и|ей|ами|а|ах|ем|ить|у)?(?: |$)|таймер|push|будильник|remind|затихан|тихи\S* час/,
    ],
    [
      'export',
      'Пакетное скачивание',
      55,
      /скач\S* все|выгруз\S* все|пакетн\S* скач|экспорт\S* (?:данн|файл|клип|результ)|zip(?: |$)/,
      /скач|выгруз|экспорт|архивир|забра/,
      /пакет|нескольк|всех|сразу|архив|файл|клип|ролик|результ|одним/,
    ],
    [
      'partner',
      'Отчёты партнёров',
      60,
      /комисси|кабинет\S* (?:блогер|партнер)|отчет\S* (?:для |по )?(?:блогер|партнер)|партнерск\S* (?:отчет|кабинет|выплат)|выплат\S* партнер/,
      /партнер|блогер|рефера|промокод|приглашен/,
      /оплат|продлен|возврат|платеж|начисл|сумм|код|аналитик|доход|статистик|кабинет/,
    ],
    [
      'erase',
      'Удаление фотографий',
      70,
      /удал\S* аккаунт|стереть аккаунт|удал\S* профил|очистк\S* хранилищ|удал\S* данны/,
      /удал|очист|стереть|стира|уничтож|забыть/,
      /фото|файл|копи|сним|изображ|объект|s3|аккаунт|профил|оригинал|данны/,
    ],
  ];

  // Pin references so an exported plan still describes the same skill after updates.
  const harnessRevision = 'e7e560cf3caf3dc65619d457a53dbce9cb57fef0';
  function skill(path, action) {
    return {
      name: path.split('/')[1],
      action,
      url: `https://github.com/djd1m/dz-harness/blob/${harnessRevision}/packages/skills-${path}/SKILL.md`,
    };
  }
  const skills = {
    mail: skill(
      'devops/security-audit',
      'Проверьте срок действия ссылки, привязку к адресу и защиту от повторного использования.',
    ),
    legal: skill(
      'devops/frontend-implementation',
      'Соберите страницу документа с выбором редакции, оглавлением и печатью.',
    ),
    refer: skill(
      'pm/growth-loops',
      'Опишите путь от приглашения до первой покупки и определите, когда засчитывать рекомендацию.',
    ),
    trial: skill(
      'devops/redis-patterns',
      'Выберите способ учёта лимита и проверьте, как счётчик ведёт себя при одновременных запросах.',
    ),
    packages: skill(
      'book-ddia/ddia-transaction-isolation-choice',
      'Выберите уровень изоляции транзакций, при котором два запроса не смогут списать последнюю попытку дважды.',
    ),
    upload: skill(
      'devops/api-design',
      'Опишите, как клиент узнаёт номер следующей части и безопасно повторяет загрузку после обрыва.',
    ),
    jobs: skill(
      '12factor/12factor-concurrency-process-model',
      'Вынесите обработку в отдельные рабочие процессы и определите, как менять их количество при росте очереди.',
    ),
    models: skill(
      'book-ai-apps/aiagents-agent-fit-and-model-choice',
      'Сравните модели по качеству, стоимости и задержке на одинаковом наборе запросов.',
    ),
    food: skill(
      'book-ai-apps/aiagents-evaluation-design',
      'Соберите набор размеченных снимков и оцените отдельно распознавание объекта и выбор записи в справочнике.',
    ),
    answers: skill(
      'book-ai-apps/aiagents-knowledge-and-memory',
      'Определите, какие сведения брать из базы знаний, а какие из истории диалога. Сохраняйте ссылку на найденный фрагмент.',
    ),
    versions: skill(
      'book-ddia/ddia-data-model-selection',
      'Спроектируйте связь между исходным файлом, версиями результата и текущей опубликованной версией.',
    ),
    refund: skill(
      'devops/test-writer',
      'Проверьте тестами, что при сбое попытка возвращается один раз, даже если сообщение об ошибке пришло повторно.',
    ),
    chat: skill(
      'book-ai-apps/aiagents-agent-ux',
      'Продумайте, как виджет показывает ожидание ответа, источник и переход к оператору.',
    ),
    support: skill(
      'devops/database-review',
      'Проверьте связи диалогов с пользователями и индексы для выдачи сообщений в правильном порядке.',
    ),
    notify: skill(
      'devops/playwright-testing',
      'Проверьте в браузере согласие, тихие часы и пропуск напоминания. Доставку push проверьте отдельно на устройстве.',
    ),
    export: skill(
      'qe/qe-test-generation',
      'Подготовьте проверки пустой выборки, повторяющихся имён файлов и недоступного файла в архиве.',
    ),
    partner: skill(
      'pm/metrics-dashboard',
      'Определите источники и формулы для первых оплат, продлений, возвратов и комиссии партнёра.',
    ),
    erase: skill(
      'book-ddia/ddia-deriving-data-and-integration',
      'Проследите, как удаление оригинала распространяется на миниатюры, кэш и другие копии.',
    ),
  };

  // Supplements are optional. A direct match always outranks a suggestion.
  const links = {
    refer: [
      'partner',
      'Чтобы сверять активность с первыми покупками и продлениями.',
    ],
    partner: [
      'refer',
      'Чтобы привязать регистрацию к тому же коду, что и оплату.',
    ],
    chat: [
      'answers',
      'Если помощнику нужны проверяемые ответы по материалам компании.',
    ],
    answers: ['models', 'Если для поиска и генерации нужны разные модели.'],
    food: [
      'erase',
      'Если храните снимки и нужно удалять их вместе с аккаунтом.',
    ],
    upload: ['jobs', 'Если после загрузки файл нужно обрабатывать в фоне.'],
    versions: ['jobs', 'Если сборка новой версии занимает заметное время.'],
    export: [
      'versions',
      'Если при экспорте важно взять последнюю готовую версию.',
    ],
    trial: [
      'refund',
      'Если сбой поставщика не должен расходовать бесплатную попытку.',
    ],
    refund: ['trial', 'Если количество попыток ограничено на уровне аккаунта.'],
    support: ['chat', 'Если посетители должны обращаться в поддержку с сайта.'],
  };
  const boundaries = [
    [
      /подбор\S* (?:одежд|вещ|товар)|(?:по фото|на снимке)\S* (?:найти|искать)|поиск\S* по фото/,
      'Подготовьте каталог с примерами и проверьте сопоставление изображений на своих данных.',
    ],
    [
      /вход|авторизац|регистрац/,
      'Письмо подтверждает адрес. Отдельно продумайте вход и восстановление доступа.',
    ],
    [
      /прием платеж|прием оплат|принима\S* (?:деньг|платеж|оплат)|эквайринг|касс|юкасс|yookassa|списа\S* с карт|автоплатеж/,
      'Приём денег, чеки и возвраты потребуют отдельной интеграции с магазином.',
    ],
    [
      /телеграм|telegram|whatsapp|ватсап/,
      'Для мессенджера отдельно подключите его API и свяжите пользователей с аккаунтами.',
    ],
    [
      /нарез|монтаж|субтитр|видео ?редактор|транскри|расшифр|конверт/,
      'Монтаж и преобразование медиа потребуют собственного обработчика.',
    ],
    [
      /склад|crm|битрикс|1с |erp/,
      'Для обмена данными с внешней системой понадобится свой коннектор.',
    ],
    [
      /генер\S* (?:изображ|рисун|картин|видео|ролик|клип)/,
      'Для генерации медиа потребуется отдельная модель или сервис.',
    ],
  ];
  // Match beginnings of Russian words, not substrings ("чат" vs "печать").
  const prefix = (rx) => rx && new RegExp('(?:^| )(' + rx.source + ')');
  const patterns = rules.map(([id, title, stage, strong, a, b]) => ({
    id,
    title,
    stage,
    skill: skills[id],
    strong: prefix(strong),
    a: prefix(a),
    b: prefix(b),
  }));

  function recommend(input) {
    const [wanted, excluded] = [[], []];
    let omit = false;
    for (const token of normalize(input).split(
      /((?<![а-яa-z])(?:не нуж(?:ен|на|ны|но)|не хочу|не надо|без|кроме|исключи(?:ть|те)?|но нужен|вместо)(?![а-яa-z])|[.,;!?\n])/u,
    )) {
      if (/^(не |без$|кроме$|исключи|вместо$)/.test(token)) omit = true;
      else if (/^(но нужен|[.,;!?\n])$/.test(token)) omit = false;
      else (omit ? excluded : wanted).push(token);
    }
    const clean = (words) =>
      words
        .join(' ')
        .replace(/[^a-zа-я0-9]+/g, ' ')
        .trim();
    const good = clean(wanted),
      skip = clean(excluded);
    const pool = new Map();
    for (const rule of patterns) {
      const i = facts.findIndex((f) =>
        f.blocks.some((b) => b.title === rule.title),
      );
      if (i < 0) continue;
      const j = facts[i].blocks.findIndex((b) => b.title === rule.title);
      const block = facts[i].blocks[j];
      function match(str) {
        const exact = normalize(block.title);
        if (str.includes(exact)) return { weight: 12, hit: exact };
        const primary = rule.strong.exec(str)?.[1]?.trim();
        const pair = rule.a?.exec(str)?.[1]?.trim() && rule.b?.test(str);
        if (primary || pair) {
          const cue = primary || rule.a.exec(str)[1].trim();
          const start = str.indexOf(cue);
          const hit = (cue + str.slice(start + cue.length).split(' ')[0]).slice(
            0,
            55,
          );
          return { weight: (primary ? 6 : 0) + (pair ? 4 : 0), hit };
        }
        return null;
      }
      const result = match(good);
      if (!result && match(skip)) continue;
      pool.set(rule.id, { ...rule, i, j, block, result });
    }
    // Reporting first payments is distinct from selling a package.
    if (
      pool.get('partner')?.result &&
      !/тариф|подписк|пакет|биллинг|платн\S* доступ|продавать|прием|принимат/.test(
        good,
      )
    )
      pool.delete('packages');
    if (
      /телеграм|telegram|whatsapp|ватсап/.test(good) &&
      !/сайт|виджет|веб/.test(good)
    )
      pool.delete('chat');
    if (
      /(?:^| )(?:ии|ai)(?: |$)/.test(skip) &&
      !/источник|rag|баз\S* знани/.test(good)
    )
      pool.delete('answers');
    const found = [...pool.values()]
      .filter((r) => r.result)
      .sort(
        (a, b) =>
          b.result.weight - a.result.weight || b.block.level - a.block.level,
      );
    const direct = found.slice(0, 6);
    const selected = [...direct];
    for (const r of direct) {
      if (selected.length >= 3) break;
      const supplement = links[r.id];
      if (!supplement) continue;
      const entry = pool.get(supplement[0]);
      if (!entry || selected.some((s) => s.id === entry.id)) continue;
      selected.push({ ...entry, why: supplement[1] });
      break;
    }
    return {
      selected: selected.sort((a, b) => a.stage - b.stage),
      overflow: found.length - direct.length,
      constraints: boundaries.filter(([rx]) => rx.test(good)).map(([, s]) => s),
    };
  }

  function downloadPlan(task, { selected, constraints, overflow }) {
    const lines = [
      'ПЛАН СБОРКИ  ·  Advisor',
      'Рождественский показ 2026',
      '',
      'Задача',
      task,
      '',
      'Порядок сборки',
    ];
    selected.forEach(({ i, block, why, result, skill }, n) => {
      lines.push(
        '',
        n + 1 + '. ' + block.title + ' · ' + projects[i].name,
        why
          ? 'По ситуации. ' + why
          : 'Совпадение с запросом «' + result.hit + '»',
        block.use,
        'Зрелость ' + block.level + '/4 · ' + levels[block.level],
        'Что проверено. ' + block.proof,
        'Условия переноса. ' + block.limit,
        'Навык dz-harness · ' + skill.name,
        skill.action,
        skill.url,
        'Источник оценки и фичаборд',
        block.source,
        'https://djd1m.github.io/christmas-showcase/boards/' +
          projects[i].id +
          '/',
      );
    });
    if (constraints.length)
      lines.push('', 'Что нужно добавить', ...constraints);
    if (overflow) lines.push('', 'Включены шесть наиболее близких совпадений.');
    lines.push(
      '',
      'Локальный подбор по ключевым словам. Оценки относятся к исходным проектам.',
    );
    const blob = new Blob(['\uFEFF', lines.join('\r\n')], {
      type: 'text/plain;charset=utf-8',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'advisor-plan.txt';
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
    // Allow slower browsers to finish resolving the download URL.
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  }

  function el(tag, css = '', text = '') {
    const node = document.createElement(tag);
    if (css) node.className = 'adv-' + css;
    node.textContent = text;
    return node;
  }
  let draft = '',
    last = '';
  window.renderAdvisor = (container, { onBlock }) => {
    const root = el('section', 'root');
    root.setAttribute('aria-label', 'Advisor');
    const form = el('form', 'form');
    const title = el('label', 'title', 'Что хотите собрать?');
    title.htmlFor = 'advisor-task';
    const input = el('textarea', 'input');
    input.id = title.htmlFor;
    input.maxLength = 800;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.rows = 2;
    input.placeholder =
      'Например, чат для магазина с ответами по каталогу и историей диалогов';
    input.value = draft;
    const run = el('button', 'go', 'Подобрать блоки →');
    run.type = 'submit';
    const box = el('div', 'box');
    box.append(input, run);
    const help = el(
      'p',
      'hint',
      'Подбор по ключевым словам и сценариям. Текст остаётся в этом браузере.',
    );
    const chips = el('div', 'chips');
    chips.append(el('span', '', 'Примеры'));
    for (const [name, query] of examples) {
      const chip = el('button', 'chip', name);
      chip.type = 'button';
      chip.addEventListener('click', () => {
        input.value = query;
        submit();
      });
      chips.append(chip);
    }
    form.append(title, box, help, chips);
    const result = el('div', 'result');
    const status = el('p', 'status');
    status.setAttribute('role', 'status');
    const tools = el('div', 'toolbar');
    const save = el('button', 'download', '↓ Скачать план');
    save.type = 'button';
    save.title = 'План в TXT с рекомендациями и ссылками на навыки dz-harness';
    save.hidden = true;
    tools.append(status, save);
    root.append(form, tools, result);
    container.replaceChildren(root);
    function submit() {
      draft = input.value;
      last = draft.trim();
      paint();
      if (!last) input.focus();
      else {
        const panel = root.closest('dialog');
        if (
          panel &&
          status.getBoundingClientRect().top >
            panel.getBoundingClientRect().bottom - 120
        ) {
          status.scrollIntoView({ block: 'center' });
        }
      }
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      submit();
    };
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        submit();
      }
    });
    input.addEventListener('input', () => {
      draft = input.value;
      if (last !== draft.trim()) {
        last = '';
        result.replaceChildren();
        save.hidden = true;
        save.onclick = null;
        status.textContent = '';
      }
    });
    function paint() {
      result.replaceChildren();
      save.hidden = true;
      save.onclick = null;
      if (!last) {
        status.textContent = 'Опишите действие или выберите один из примеров.';
        return;
      }
      const { selected, overflow, constraints } = recommend(last);
      if (!selected.length) {
        status.textContent = 'Подходящих блоков не найдено.';
        result.append(
          el(
            'p',
            'empty',
            'Уточните действие и данные. Например, «загружать большие файлы» или «подтвердить почту при регистрации».',
          ),
        );
      } else {
        save.hidden = false;
        save.onclick = () =>
          downloadPlan(last, { selected, constraints, overflow });
        const primary = selected.filter((r) => !r.why).length;
        status.textContent =
          'Порядок сборки · ' +
          primary +
          ' по запросу' +
          (selected.length > primary ? ' + 1 по ситуации' : '');
        const grid = el('ol', 'steps');
        for (const [
          order,
          { i, j, block, why, skill, result: match },
        ] of selected.entries()) {
          const item = el('li', 'step');
          item.dataset.project = projects[i].id;
          const line = el('div', 'meta');
          line.append(
            el('span', 'num', String(order + 1).padStart(2, '0')),
            el('span', 'project', projects[i].name),
            el('span', 'count', block.level + ' / 4'),
          );
          const label = el(
            'div',
            'role',
            why ? 'По ситуации' : 'Запрос · «' + match.hit + '»',
          );
          const ref = el('a', 'skill', 'Навык · ' + skill.name + ' ↗');
          ref.href = skill.url;
          ref.target = '_blank';
          ref.rel = 'noopener noreferrer';
          ref.title = skill.action;
          const open = el('button', 'link', 'Как перенести ↗');
          open.type = 'button';
          open.setAttribute(
            'aria-label',
            'Как перенести блок «' + block.title + '»',
          );
          open.onclick = () => onBlock(i, j);
          item.append(
            line,
            label,
            el('h3', 'name', block.title),
            el('p', 'use', why || block.use),
            el('span', 'level', 'Зрелость · ' + levels[block.level]),
            ref,
            open,
          );
          grid.append(item);
        }
        result.append(grid);
        if (overflow)
          result.append(
            el(
              'p',
              'empty',
              'Показаны шесть наиболее близких совпадений. Разделите задачу на части, чтобы уточнить подбор.',
            ),
          );
      }
      if (constraints.length) {
        const note = el('div', 'note');
        note.append(el('b', '', 'Что нужно добавить'));
        for (const message of constraints) note.append(el('p', '', message));
        result.append(note);
      }
    }
    if (last) paint();
  };
})();
