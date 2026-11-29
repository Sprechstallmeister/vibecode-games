(async () => {
  const user = await Auth.requireAuth();
  if (!user) return;

  // --- SVG-иллюстрации для сцен ---
  const ART = {
    hall: `
      <svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1b2234"/><stop offset="100%" stop-color="#0d111a"/>
          </linearGradient>
        </defs>
        <rect width="320" height="220" fill="url(#bg1)"/>
        <!-- Каменная арка коридора -->
        <path d="M50 220 V90 Q160 15 270 90 V220" fill="#161c29" stroke="#3b4559" stroke-width="4"/>
        <!-- Факелы -->
        <rect x="65" y="100" width="8" height="32" fill="#5c4033"/>
        <circle cx="69" cy="94" r="10" fill="#f59e0b" opacity="0.85"/>
        <circle cx="69" cy="92" r="5" fill="#fef08a"/>
        <rect x="247" y="100" width="8" height="32" fill="#5c4033"/>
        <circle cx="251" cy="94" r="10" fill="#f59e0b" opacity="0.85"/>
        <circle cx="251" cy="92" r="5" fill="#fef08a"/>
        <!-- Кексы на перилах -->
        <ellipse cx="140" cy="175" rx="18" ry="8" fill="#92400e"/>
        <path d="M122 175 Q140 152 158 175" fill="#fde68a"/>
        <ellipse cx="182" cy="175" rx="18" ry="8" fill="#92400e"/>
        <path d="M164 175 Q182 152 200 175" fill="#fde68a"/>
        <circle cx="140" cy="160" r="3" fill="#22c55e"/>
        <circle cx="182" cy="160" r="3" fill="#22c55e"/>
      </svg>`,
    book: `
      <svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="220" fill="#141118"/>
        <!-- Полки Запретной секции -->
        <rect x="20" y="25" width="280" height="10" fill="#3b2618"/>
        <rect x="35" y="5" width="16" height="20" fill="#7f1d1d"/>
        <rect x="55" y="8" width="14" height="17" fill="#1e3a8a"/>
        <rect x="240" y="6" width="18" height="19" fill="#14532d"/>
        <!-- Раскрытая книга -->
        <path d="M45 185 Q100 165 160 180 Q220 165 275 185 L265 95 Q215 80 160 95 Q105 80 55 95 Z" fill="#e7d7b1" stroke="#6b4f1d" stroke-width="3"/>
        <line x1="160" y1="95" x2="160" y2="180" stroke="#8a6420" stroke-width="2"/>
        <!-- Строчки рецепта -->
        <line x1="72" y1="115" x2="142" y2="115" stroke="#4a3728" stroke-width="3"/>
        <line x1="72" y1="130" x2="135" y2="130" stroke="#4a3728" stroke-width="2"/>
        <line x1="72" y1="145" x2="145" y2="145" stroke="#4a3728" stroke-width="2"/>
        <line x1="178" y1="115" x2="245" y2="115" stroke="#7f1d1d" stroke-width="3"/>
        <line x1="178" y1="130" x2="240" y2="130" stroke="#4a3728" stroke-width="2"/>
        <line x1="178" y1="145" x2="232" y2="145" stroke="#4a3728" stroke-width="2"/>
      </svg>`,
    cauldron: `
      <svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="220" fill="#0d171c"/>
        <!-- Пар -->
        <circle cx="145" cy="70" r="14" fill="#4ade80" opacity="0.22"/>
        <circle cx="170" cy="55" r="18" fill="#4ade80" opacity="0.18"/>
        <circle cx="158" cy="35" r="12" fill="#86efac" opacity="0.15"/>
        <!-- Котёл -->
        <ellipse cx="160" cy="112" rx="58" ry="16" fill="#22c55e"/>
        <path d="M102 112 C95 175 120 192 160 192 C200 192 225 175 218 112 Z" fill="#1e293b" stroke="#475569" stroke-width="3"/>
        <ellipse cx="160" cy="112" rx="58" ry="14" fill="none" stroke="#64748b" stroke-width="4"/>
        <!-- Огонь под котлом -->
        <path d="M135 205 Q148 182 160 205 Q172 180 185 205 Z" fill="#f97316"/>
        <path d="M145 205 Q160 188 175 205 Z" fill="#fde047"/>
      </svg>`,
    slytherin: `
      <svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="220" fill="#071510"/>
        <!-- Подводное окно под Чёрным озером -->
        <rect x="95" y="25" width="130" height="120" rx="60" fill="#064e3b" stroke="#10b981" stroke-width="3"/>
        <circle cx="135" cy="70" r="6" fill="#6ee7b7" opacity="0.35"/>
        <circle cx="185" cy="95" r="9" fill="#6ee7b7" opacity="0.25"/>
        <!-- Камин и зелёное пламя -->
        <rect x="60" y="160" width="200" height="60" fill="#111827" stroke="#374151" stroke-width="2"/>
        <path d="M130 220 Q160 165 190 220 Z" fill="#10b981" opacity="0.75"/>
        <path d="M145 220 Q160 185 175 220 Z" fill="#a7f3d0" opacity="0.85"/>
      </svg>`,
    fail: `
      <svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="220" fill="#1c0d0d"/>
        <circle cx="160" cy="110" r="56" fill="none" stroke="#ef4444" stroke-width="6"/>
        <line x1="130" y1="80" x2="190" y2="140" stroke="#ef4444" stroke-width="7" stroke-linecap="round"/>
        <line x1="190" y1="80" x2="130" y2="140" stroke="#ef4444" stroke-width="7" stroke-linecap="round"/>
      </svg>`,
    victory: `
      <svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="220" fill="#0d1b14"/>
        <polygon points="160,36 179,88 234,88 189,120 206,172 160,140 114,172 131,120 86,88 141,88" fill="#d4af37" stroke="#fef08a" stroke-width="3"/>
      </svg>`,
  };

  // --- Состояние игры и система чекпоинтов ---
  let state = null;
  let checkpoint = null;

  function createInitialState() {
    return {
      sceneId: "act1_start",
      chapter: 1,
      pov: "Гарри и Рон",
      // Параметры Акта 1
      suspicion: 0,
      cleanHeist: false,
      // Параметры Акта 2
      potionQuality: 70,
      noise: 0,
      readCarefully: false,
      // Параметры Акта 3
      cover: 100,
      malfoyTrust: 40,
      potionTurnsLeft: 4,
    };
  }

  function saveCheckpoint() {
    checkpoint = JSON.parse(JSON.stringify(state));
  }

  function loadCheckpoint() {
    if (!checkpoint) return restartGame();
    state = JSON.parse(JSON.stringify(checkpoint));
    render();
  }

  function restartGame() {
    state = createInitialState();
    saveCheckpoint();
    render();
  }

  // --- Сцены квеста ---
  const SCENES = {
    // ================= АКТ 1: ГАРРИ И РОН =================
    act1_start: {
      chapterLabel: "Глава 1 из 3 • POV: Гарри и Рон",
      title: "Охота за волосами в вестибюле",
      art: "hall",
      caption: "Вестибюль Хогвартса • После рождественского пира",
      text: () => [
        "Рождественский пир в Большом зале только что закончился. Вы с Роном притаились за каменной колонной в вестибюле, сжимая в руках два шоколадных кекса, щедро пропитанных усыпляющим зельем Гермионы.",
        "Цель проста, и неказиста: нужно добыть по волоску Крэбба и Гойла, а самих слизеринцев спрятать в чулане для мётел, чтобы они не подняли тревогу. Мимо вас уже проходят студенты, а вдалеке слышны шаркающие шаги мистера Филча.",
        "В этот момент из Большого зала вываливаются Крэбб и Гойл — оба набивают рот остатками пудинга и лениво бредут к лестнице в подземелья. Как подсунуть им кексы?"
      ],
      choices: [
        {
          label: "Положить кексы на перила лестницы на видном месте и отойти в тень",
          action: () => {
            state.suspicion += 10;
            state.cleanHeist = true;
            state.sceneId = "act1_cupboard";
          }
        },
        {
          label: "Подбросить кексы им прямо под ноги с помощью заклинания Вингардиум Левиоса",
          action: () => {
            state.suspicion += 35;
            state.sceneId = "act1_cupboard";
          }
        },
        {
          label: "Подойти в открытую и сказать, что это подарок от Малфоя",
          action: () => {
            state.suspicion += 80;
            state.sceneId = "act1_fail_caught";
          }
        }
      ]
    },

    act1_cupboard: {
      chapterLabel: "Глава 1 из 3 • POV: Гарри и Рон",
      title: "Чулан для мётел",
      art: "hall",
      caption: "Тёмный коридор • Снотворное подействовало",
      text: () => [
        state.cleanHeist
          ? "План сработал чисто: Крэбб и Гойл, не задумываясь ни секунды, сгребли кексы с перил, затолкали их целиком в рот и через десять секунд синхронно рухнули на каменный пол."
          : "Кексы сработали, но парящая в воздухе выпечка привлекла внимание пары первокурсников. К счастью, они решили, что это проделки Пивза, и убежали. Крэбб и Гойл уже храпят на полу.",
        "Вы с Роном с трудом затаскиваете обоих в ближайший чулан для мётел. Внезапно за углом раздаётся недовольное мяуканье миссис Норрис — Филч совсем близко! Нужно быстро выдернуть по волоску и уносить ноги.",
        "Что сделаете перед тем, как закрыть дверь чулана?"
      ],
      choices: [
        {
          label: "Аккуратно выдернуть по волоску, забрать их мантии и тихо запереть чулан на засов",
          action: () => {
            state.chapter = 2;
            state.pov = "Гермиона";
            state.sceneId = "act2_book";
            saveCheckpoint();
          }
        },
        {
          label: "В спешке схватить только волосы, оставить дверь приоткрытой и бежать",
          action: () => {
            state.suspicion += 30;
            state.cleanHeist = false;
            state.chapter = 2;
            state.pov = "Гермиона";
            state.sceneId = "act2_book";
            saveCheckpoint();
          }
        }
      ]
    },

    act1_fail_caught: {
      chapterLabel: "Глава 1 • Провал операции",
      title: "Слишком дерзкий блеф",
      art: "fail",
      caption: "Крэбб и Гойл не поверили",
      text: () => [
        "Крэбб и Гойл, может, и не блещут умом, но прекрасно знают, что Драко Малфой никогда не стал бы передавать им кексы через Гарри Поттера.",
        "Через секунду в коридоре поднимается шум, из-за угла выскакивает Филч, и профессор Снейп с удовольствием снимает с Гриффиндора пятьдесят очков, отправляя вас на отработку."
      ],
      choices: [
        { label: "↺ Вернуться к началу Главы 1 (чекпоинт)", action: () => loadCheckpoint() },
        { label: "⟲ Начать всю историю заново", action: () => restartGame() }
      ]
    },

    // ================= АКТ 2: ГЕРМИОНА =================
    act2_book: {
      chapterLabel: "Глава 2 из 3 • POV: Гермиона",
      title: "«Сильнодействующие зелья»",
      art: "book",
      caption: "Туалет Плаксы Миртл • Чекпоинт сохранён",
      text: () => [
        "Вы — Гермиона Грейнджер. В пустом туалете Плаксы Миртл на полу перед вами раскрыт тяжёлый том «Сильнодействующие зелья», добытый из Запретной секции.",
        "Котёл уже кипит на синем переносном огне, но финальный этап варки самый капризный. В книге мелким выцветшим почерком указаны последние шаги: «Добавить толчёный рог двурога, затем измельчённую шкуру бумсланга, помешать ровно три раза против часовой стрелки и дать настояться до густого болотного оттенка».",
        "Гарри и Рон скоро прибегут с волосами. Как вы подойдёте к чтению рецепта?"
      ],
      choices: [
        {
          label: "Внимательно перечитать сноску на полях про температуру и точный порядок ингредиентов",
          action: () => {
            state.readCarefully = true;
            state.potionQuality += 15;
            state.sceneId = "act2_brew";
          }
        },
        {
          label: "Сразу перейти к котлу — вы и так прекрасно помните основные правила зельеварения",
          action: () => {
            state.readCarefully = false;
            state.potionQuality -= 10;
            state.sceneId = "act2_brew";
          }
        }
      ]
    },

    act2_brew: {
      chapterLabel: "Глава 2 из 3 • POV: Гермиона",
      title: "Финальная варка Оборотного зелья",
      art: "cauldron",
      caption: "Котёл булькает • Важен точный порядок",
      text: () => [
        "Из котла поднимается густой зеленоватый пар. Внезапно из соседней кабинки выплывает Плакса Миртл и с обиженным видом начинает причитать, что никто её не уважает, а в её туалете вечно варят какую-то гадость.",
        state.readCarefully
          ? "Вы помните примечание на полях: шкуру бумсланга нужно бросать строго ПОСЛЕ рога двурога, иначе зелье пойдёт хлопьями и утратит стабильность."
          : "Из-за нытья Миртл вы слегка сбиваетесь: что там шло первым — шкура бумсланга или толчёный рог двурога?",
        "Нужно завершить зелье прямо сейчас, пока пар не привлёк кого-нибудь из коридора."
      ],
      choices: [
        {
          label: "Добавить рог двурога, затем шкуру бумсланга и помешать три раза против часовой стрелки",
          action: () => {
            state.potionQuality = Math.min(100, state.potionQuality + 15);
            state.sceneId = "act2_finish";
          }
        },
        {
          label: "Бросить шкуру бумсланга первой, а затем рог двурога, чтобы быстрее закончить",
          action: () => {
            state.potionQuality -= 55;
            state.sceneId = "act2_fail_potion";
          }
        },
        {
          label: "Резко прикрикнуть на Миртл, чтобы замолчала, и продолжить варку по рецепту",
          action: () => {
            state.noise += 60;
            state.potionQuality += 5;
            state.sceneId = "act2_fail_myrtle";
          }
        }
      ]
    },

    act2_finish: {
      chapterLabel: "Глава 2 из 3 • POV: Гермиона",
      title: "Зелье готово",
      art: "cauldron",
      caption: "Качество зелья: " + "отличное",
      text: () => [
        "Зелье приобретает нужную густую консистенцию, похожую на тёмную грязь. В дверь влетают запыхавшиеся Гарри и Рон с волосами Крэбба и Гойла.",
        "Вы разливаете отвар по кубкам. Стоит бросить туда волосы — и жидкость с шипением меняет цвет: у Гарри на мутно-болотный, у Рона на грязно-жёлтый. Пора действовать, зелье держит облик ровно час.",
        "Гарри делает глоток, морщится от вкуса перевареной капусты и через минуту превращается в точную копию Грегори Гойла."
      ],
      choices: [
        {
          label: "Переключиться на Гарри (в обличье Гойла) и идти в подземелья Слизерина →",
          action: () => {
            state.chapter = 3;
            state.pov = "Гарри (Гойл)";
            // Бонус/штраф от прошлых глав
            state.cover = state.cleanHeist ? 100 : 80;
            state.potionTurnsLeft = state.potionQuality >= 90 ? 4 : 3;
            state.sceneId = "act3_slytherin";
            saveCheckpoint();
          }
        }
      ]
    },

    act2_fail_potion: {
      chapterLabel: "Глава 2 • Провал варки",
      title: "Испорченный отвар",
      art: "fail",
      caption: "Нарушен порядок ингредиентов",
      text: () => [
        "Стоило шкуре бумсланга коснуться кипящего отвара раньше рога двурога, как котёл издал громкий хлопок, и зелье превратилось в липкую фиолетовую кашу. Месяц работы пошёл насмарку — пить это категорически нельзя."
      ],
      choices: [
        { label: "↺ Вернуться к началу Главы 2 (чекпоинт)", action: () => loadCheckpoint() },
        { label: "⟲ Начать всю историю заново", action: () => restartGame() }
      ]
    },

    act2_fail_myrtle: {
      chapterLabel: "Глава 2 • Провал варки",
      title: "Потоп и визит Перси",
      art: "fail",
      caption: "Миртл подняла тревогу",
      text: () => [
        "Обиженная Миртл с оглушительным визгом нырнула в унитаз, устроив настоящий потоп. На крики тут же прибежал староста Перси Уизли — прятать кипящий котёл было уже поздно."
      ],
      choices: [
        { label: "↺ Вернуться к началу Главы 2 (чекпоинт)", action: () => loadCheckpoint() },
        { label: "⟲ Начать всю историю заново", action: () => restartGame() }
      ]
    },

    // ================= АКТ 3: ГАРРИ В ОБЛИЧЬЕ ГОЙЛА =================
    act3_slytherin: {
      chapterLabel: "Глава 3 из 3 • POV: Гарри (в обличье Гойла)",
      title: "Гостиная Слизерина",
      art: "slytherin",
      caption: "Подземелья под Чёрным озером • Чекпоинт сохранён",
      text: () => [
        "Вы — Гарри, но в зеркале на вас смотрит тяжёлое, угрюмое лицо Гойла. Драко Малфой сам встретил вас в коридоре и провёл через каменную стену по паролю «Чистокровность» в зелёный полумрак гостиной Слизерина.",
        "Малфой развалился в кожаном кресле у камина и раздражённо вертит в руках свежий выпуск «Ежедневного пророка». Вам нужно выведать, является ли он Наследником Слизерина, и при этом не выдать себя.",
        "Внезапно Драко щурится и смотрит прямо на вас: «Эй, Гойл, ты чего в очках? Ты же, кажется, даже читать толком не умеешь!» — чёрт, вы забыли снять очки Гарри!"
      ],
      choices: [
        {
          label: "Быстро снять очки и буркнуть: «Я... читал»",
          action: () => {
            state.cover -= 10;
            state.malfoyTrust += 10;
            state.potionTurnsLeft -= 1;
            state.sceneId = "act3_question";
          }
        },
        {
          label: "Снять очки и уверенно соврать: «У меня глаза болят от дыма в подземельях»",
          action: () => {
            state.cover -= 5;
            state.malfoyTrust += 15;
            state.potionTurnsLeft -= 1;
            state.sceneId = "act3_question";
          }
        },
        {
          label: "Начать подробно объяснять про близорукость и рецепт мадам Помфри",
          action: () => {
            state.cover -= 55;
            state.malfoyTrust -= 20;
            state.potionTurnsLeft -= 1;
            state.sceneId = "act3_question";
          }
        }
      ]
    },

    act3_question: {
      chapterLabel: "Глава 3 из 3 • POV: Гарри (в обличье Гойла)",
      title: "Главный вопрос",
      art: "slytherin",
      caption: "Разговор у камина • Зелье скоро начнёт слабеть",
      text: () => [
        state.cover >= 70
          ? "Малфой лишь презрительно хмыкает и отмахивается — маскировка держится отлично. Он начинает хвастаться, что его отец, Люциус Малфой, считает Дамблдора худшим директором в истории Хогвартса."
          : "Малфой смотрит на вас с явным подозрением: «Слишком уж ты разговорчивый сегодня, Гойл...» Но всё же продолжает ворчать про Дамблдора и грязнокровок.",
        "Самый удачный момент перевести разговор на Тайную комнату. Вы чувствуете лёгкое покалывание в руках — действие Оборотного зелья скоро закончится. Как задать вопрос?"
      ],
      choices: [
        {
          label: "Поддакнуть ему и как бы между делом спросить: «Наверное, ты знаешь, кто открыл Тайную комнату?»",
          action: () => {
            state.malfoyTrust += 25;
            state.potionTurnsLeft -= 1;
            if (state.cover <= 35) state.sceneId = "act3_fail_cover";
            else state.sceneId = "act3_ending_good";
          }
        },
        {
          label: "Спросить в лоб: «Драко, признайся, это же ты Наследник Слизерина?»",
          action: () => {
            state.cover -= 40;
            state.potionTurnsLeft -= 1;
            if (state.cover <= 45) state.sceneId = "act3_fail_cover";
            else state.sceneId = "act3_ending_risky";
          }
        },
        {
          label: "Промолчать и просто ждать, пока Малфой сам проболтается",
          action: () => {
            state.potionTurnsLeft = 0;
            state.sceneId = "act3_fail_time";
          }
        }
      ]
    },

    // ================= КОНЦОВКИ =================
    act3_ending_good: {
      chapterLabel: "Финал • Безупречная разведка",
      title: "Правда раскрыта!",
      art: "victory",
      caption: "Миссия выполнена полностью",
      text: () => [
        "Малфой досадливо машет рукой: «Сколько раз говорить, Гойл, я НЕ знаю, кто это! Но я точно знаю, что в прошлый раз Тайную комнату открывали пятьдесят лет назад, и тогда погибла одна грязнокровка. Жаль, что отец не рассказал подробностей...»",
        "Вы с Роном переглядываетесь: главная догадка опровергнута — Малфой не Наследник, но зато вы получили бесценную зацепку про события пятидесятилетней давности!",
        "Сославшись на боль в животе, вы спокойно выходите из гостиной Слизерина за пару минут до того, как зелье перестаёт действовать. Никто ничего не заподозрил — идеальная операция."
      ],
      choices: [
        { label: "⟲ Пройти историю заново (попробовать другие выборы)", action: () => restartGame() },
        { label: "← Вернуться в главное меню игр", action: () => { window.location.href = "/index.html"; } }
      ]
    },

    act3_ending_risky: {
      chapterLabel: "Финал • На волоске от провала",
      title: "Побег из подземелий",
      art: "victory",
      caption: "Информация добыта, но маскировка дала трещину",
      text: () => [
        "Малфой возмущённо вскакивает: «Ты совсем сдурел, Гойл?! Я бы рад им быть, но это не я! Пятьдесят лет назад комнату уже открывали, но отец молчит как рыба... Постой-ка, почему у тебя вдруг волосы потемнели?!»",
        "Зелье начинает сдавать! Вы с Роном, не дожидаясь ответа, бросаетесь к выходу из гостиной, сбиваете со стула пару слизеринцев и успеваете скрыться в коридорах за секунду до полного обратного превращения.",
        "Было невероятно шумно, но главное вы узнали: Малфой ни при чём, а разгадка кроется в событиях пятидесятилетней давности."
      ],
      choices: [
        { label: "⟲ Пройти историю заново (попробовать другие выборы)", action: () => restartGame() },
        { label: "← Вернуться в главное меню игр", action: () => { window.location.href = "/index.html"; } }
      ]
    },

    act3_fail_cover: {
      chapterLabel: "Глава 3 • Раскрытие",
      title: "Маскировка провалена",
      art: "fail",
      caption: "Драко понял, что перед ним самозванец",
      text: () => [
        "Малфой резко выхватывает палочку: «Ты никакой не Гойл! Гойл двух слов связать не может! Кто вы такие?!»",
        "В гостиной поднимается переполох, путь к выходу перекрывают старшекурсники Слизерина. Придётся переиграть эту главу аккуратнее."
      ],
      choices: [
        { label: "↺ Вернуться к началу Главы 3 (чекпоинт)", action: () => loadCheckpoint() },
        { label: "⟲ Начать всю историю заново", action: () => restartGame() }
      ]
    },

    act3_fail_time: {
      chapterLabel: "Глава 3 • Зелье выдохлось",
      title: "Время Оборотного зелья истекло",
      art: "fail",
      caption: "Превращение началось прямо в гостиной",
      text: () => [
        "Вы слишком долго тянули время, надеясь, что Малфой сам всё расскажет. Внезапно на глазах у всей гостиной Слизерина вы начинаете уменьшаться, а вместо лица Гойла появляется знакомый шрам в виде молнии...",
        "Операция сорвана в самый последний момент."
      ],
      choices: [
        { label: "↺ Вернуться к началу Главы 3 (чекпоинт)", action: () => loadCheckpoint() },
        { label: "⟲ Начать всю историю заново", action: () => restartGame() }
      ]
    }
  };

  // --- Рендер интерфейса ---
  const storyChapterEl = document.getElementById("story-chapter");
  const storyTitleEl = document.getElementById("story-title");
  const storyBodyEl = document.getElementById("story-body");
  const choicesEl = document.getElementById("choices-panel");
  const visualSvgEl = document.getElementById("visual-svg");
  const visualCaptionEl = document.getElementById("visual-caption");
  const statsPanelEl = document.getElementById("stats-panel");
  const storyPanelEl = document.getElementById("story-panel");

  function renderStats() {
    let rows = `
      <div class="stats-header">Параметры сцены</div>
      <div class="stat-row"><span class="stat-label">Текущий POV:</span><span class="stat-val">${state.pov}</span></div>
      <div class="stat-row"><span class="stat-label">Глава:</span><span class="stat-val">${state.chapter} / 3</span></div>
    `;

    if (state.chapter === 1) {
      const suspClass = state.suspicion < 25 ? "good" : state.suspicion < 60 ? "warn" : "bad";
      rows += `
        <div class="stat-row"><span class="stat-label">Подозрение:</span><span class="stat-val ${suspClass}">${state.suspicion}%</span></div>
        <div class="stat-row"><span class="stat-label">Кексы со снотворным:</span><span class="stat-val">2 шт.</span></div>
      `;
    } else if (state.chapter === 2) {
      const qClass = state.potionQuality >= 80 ? "good" : state.potionQuality >= 50 ? "warn" : "bad";
      rows += `
        <div class="stat-row"><span class="stat-label">Качество зелья:</span><span class="stat-val ${qClass}">${state.potionQuality}%</span></div>
        <div class="stat-row"><span class="stat-label">Шум в туалете:</span><span class="stat-val ${state.noise > 30 ? "bad" : "good"}">${state.noise}%</span></div>
        <div class="stat-row"><span class="stat-label">Рецепт изучен:</span><span class="stat-val">${state.readCarefully ? "Да" : "Поверхностно"}</span></div>
      `;
    } else {
      const cClass = state.cover >= 70 ? "good" : state.cover >= 40 ? "warn" : "bad";
      rows += `
        <div class="stat-row"><span class="stat-label">Маскировка:</span><span class="stat-val ${cClass}">${state.cover}%</span></div>
        <div class="stat-row"><span class="stat-label">Доверие Малфоя:</span><span class="stat-val">${state.malfoyTrust}%</span></div>
        <div class="stat-row"><span class="stat-label">Запас зелья (ходов):</span><span class="stat-val warn">${state.potionTurnsLeft}</span></div>
      `;
    }

    rows += `
      <div class="checkpoint-box">
        <strong>Чекпоинт:</strong> начало Главы ${checkpoint ? checkpoint.chapter : 1} (${checkpoint ? checkpoint.pov : state.pov}).<br/>
        В случае провала можно вернуться к нему без потери прогресса.
      </div>
    `;
    statsPanelEl.innerHTML = rows;
  }

  function render() {
    const scene = SCENES[state.sceneId];
    storyChapterEl.textContent = scene.chapterLabel;
    storyTitleEl.textContent = scene.title;

    storyBodyEl.innerHTML = scene.text().map((p) => `<p>${p}</p>`).join("");
    storyPanelEl.scrollTop = 0;

    visualSvgEl.innerHTML = ART[scene.art] || ART.hall;
    visualCaptionEl.textContent = scene.caption;

    choicesEl.innerHTML = "";
    scene.choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.innerHTML = `<span class="choice-arrow">➜</span><span>${choice.label}</span>`;
      btn.addEventListener("click", () => {
        choice.action();
        render();
      });
      choicesEl.appendChild(btn);
    });

    renderStats();
  }

  document.getElementById("checkpoint-btn").addEventListener("click", loadCheckpoint);
  document.getElementById("restart-btn").addEventListener("click", restartGame);

  restartGame();
})();
