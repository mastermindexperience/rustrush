window.RUST_LEVELS = [
  {
    id: 0,
    badge: "LVL 0",
    title: "Пробуждение на Cargo Bay",
    subtitle: "fn main(), зачем (), {}, {:?}, кавычки \"\" и точка с запятой ';'",
    story: "Краб Ferris-01 очнулся на обесточенной станции Cargo Bay. Начни с самых базовых кирпичиков Rust — простыми словами, как в хорошем видеоразборе!",
    video: {
      title: "🎬 Как устроена программа и вывод println!",
      duration: "01:10",
      scenes: [
        {
          badge: "1. Аналогия",
          title: "Точка входа main() — дверь в программу",
          narration: "Представь, что программа — это дом. Компьютер всегда заходит через главную дверь с табличкой fn main(). Пустые скобки () означают, что в руках у него пока нет входных данных, а всё внутри фигурных скобок { } — это комнаты с командами.",
          memory: [
            { label: "Вход", value: "fn main()", kind: "stack", note: "Стартовая дверь" },
            { label: "Тело", value: "{ ... }", kind: "ok", note: "Команды внутри" },
            { label: "Конец строки", value: ";", kind: "ref", note: "Стоп-сигнал команды" }
          ],
          codeLines: [
            "fn main() {",
            "    println!(\"Питание включено!\");",
            "}"
          ],
          activeLine: 0,
          terminal: ""
        },
        {
          badge: "2. Лёгкий пример",
          title: "Обычный текст vs окошко {}",
          narration: "Если ты просто печатаешь готовый текст — пиши его в кавычках без фигурных скобок. А если хочешь вставить переменную внутрь текста — ставь пустое окошко {}, и Rust сам подставит туда значение!",
          memory: [
            { label: "ship", value: "\"Cargo-7\"", kind: "stack", note: "Текст в переменной" },
            { label: "Окошко {}", value: "→ Cargo-7", kind: "ok", note: "Подстановка в строку" }
          ],
          codeLines: [
            "fn main() {",
            "    let ship = \"Cargo-7\";",
            "    println!(\"Корабль: {}\", ship);",
            "}"
          ],
          activeLine: 2,
          terminal: "Корабль: Cargo-7"
        },
        {
          badge: "3. Схема вывода",
          title: "Когда нужно {:?} вместо {}",
          narration: "Обычное окошко {} умеет показывать одну вещь: число или слово. А если у тебя целый ящик-массив [1, 2, 3], пиши {:?} — это режим отладки, который распечатает всю полку целиком!",
          memory: [
            { label: "mods[0]", value: "1", kind: "stack", note: "Ячейка 0" },
            { label: "mods[1]", value: "2", kind: "stack", note: "Ячейка 1" },
            { label: "mods[2]", value: "3", kind: "stack", note: "Ячейка 2" }
          ],
          codeLines: [
            "let mods = [1, 2, 3];",
            "println!(\"{:?}\", mods);"
          ],
          activeLine: 1,
          terminal: "[1, 2, 3]"
        },
        {
          badge: "4. Частая ошибка",
          title: "Лишние {} или забытая точка с запятой ;",
          narration: "Новички часто пишут {} в обычном тексте без переменной или забывают точку с запятой в конце команды. Запомни: нет переменной после запятой — значит {} писать не нужно!",
          memory: [],
          codeLines: [
            "println!(\"Привет!\"); // верно",
            "println!(\"Привет: {}\", name); // с переменной"
          ],
          activeLine: 0,
          terminal: "Привет!",
          mistakeBox: {
            bad: "println!(\"Привет! {}\");  // ❌ Ошибка: нет переменной для {}",
            good: "println!(\"Привет!\");      // ✅ Просто текст — без {}",
            why: "Каждой паре {} внутри кавычек обязательно нужна своя переменная через запятую."
          }
        }
      ]
    },
    theory: [
      {
        heading: "1. Простыми словами: fn main() { ... }",
        text: "<b>💡 Аналогия:</b> <code>fn main()</code> — это главная кнопка «Пуск» в программе. Круглые скобки <code>()</code> после имени обязательны (там были бы входные параметры), а фигурные <code>{ ... }</code> — границы блока команд.<br><b>🧩 Лёгкий пример:</b> <code>fn main() { println!(\"Старт!\"); }</code> — выполнится всё, что внутри, а точка с запятой <code>;</code> завершает каждую команду."
      },
      {
        heading: "2. Простой текст vs Подстановка {} и {:?}",
        text: "<b>💡 Правило в 1 строку:</b><br>• Печатаешь готовый текст без переменных → <mark class=\"hl-tip\">println!(\"Привет!\");</mark> (без <code>{}</code>!).<br>• Нужно вставить переменную → ставь «окошко» <mark class=\"hl-warn\">{}</mark>: <code>println!(\"Корабль: {}\", ship);</code>.<br>• Нужно распечатать целый массив или структуру → ставь <mark class=\"hl-rust\">{:?}</mark>: <code>println!(\"{:?}\", [1, 2, 3]);</code>."
      },
      {
        heading: "3. ⚠ Частая ошибка новичка",
        text: "Не пиши <code>{}</code> просто для красоты, если после запятой нет переменной — компилятор сразу поругается. И не забывай кавычки <code>\"...\"</code> вокруг текста и <code>;</code> в конце!"
      }
    ],
    trace: {
      title: "Когда без {}, а когда с {} и {:?}",
      lines: [
        "fn main() {",
        "    println!(\"Питание включено!\");",
        "    let ship = \"Cargo-7\";",
        "    let engines = [100, 98];",
        "    println!(\"Корабль: {}\", ship);",
        "    println!(\"Двигатели: {:?}\", engines);",
        "}"
      ],
      steps: [
        { line: 0, state: "Старт main()", out: "", note: "() у main пустые — входных аргументов нет." },
        { line: 1, state: "Обычный текст", out: "Питание включено!", note: "Просто текст -> {} не нужны, нужны только () у println! и кавычки \"\"." },
        { line: 2, state: "ship = \"Cargo-7\"", out: "", note: "Сохранили текст в переменную ship." },
        { line: 3, state: "engines = [100, 98]", out: "", note: "Массив из двух чисел." },
        { line: 4, state: "Подстановка {}", out: "Корабль: Cargo-7", note: "{} заменились на значение переменной ship." },
        { line: 5, state: "Отладка {:?}", out: "Двигатели: [100, 98]", note: "{:?} распечатал целый массив!" }
      ]
    },
    tasks: [
      {
        id: "l0_t1",
        xp: 40,
        title: "Миссия 0.1: Просто текст через println!",
        prompt: "Выведи точную строку: <code>Ferris ready!</code><br><small>Переменных тут нет, поэтому внутри кавычек <code>{}</code> не нужны — только <code>println!(\"...\");</code> с круглыми скобками <code>()</code> и <code>;</code>.</small>",
        hint: "<code>println!(\"Ferris ready!\");</code>",
        starter: "fn main() {\n    // Выведи Ferris ready! с помощью println!(...):\n    \n}",
        expectedStdout: "Ferris ready!",
        requiredTokens: ["println!", "Ferris ready!"],
        offlineHintCheck: code => /println!\s*\(\s*"Ferris ready!"\s*\)\s*;/.test(code)
      },
      {
        id: "l0_t2",
        xp: 45,
        title: "Миссия 0.2: Подстановка переменной в {}",
        prompt: "Теперь дана переменная <code>pilot = \"Ferris\"</code>. Подставь её в строку через окошко <code>{}</code>, чтобы вывелось: <code>Пилот: Ferris</code>",
        hint: "<code>println!(\"Пилот: {}\", pilot);</code>",
        starter: "fn main() {\n    let pilot = \"Ferris\";\n    println!(\"Пилот: ...\", pilot);\n}",
        expectedStdout: "Пилот: Ferris",
        requiredTokens: ["{}", "pilot"],
        offlineHintCheck: code => /println!\s*\(\s*"Пилот:\s*\{\}"\s*,\s*pilot\s*\)/.test(code)
      },
      {
        id: "l0_t3",
        xp: 55,
        title: "Миссия 0.3: Строка {} и массив {:?}",
        prompt: "Обычные <code>{}</code> массив не напечатают — используй <code>{}</code> для имени корабля <code>ship</code> и <code>{:?}</code> для массива <code>mods</code>: <code>Cargo-7 :: [1, 2, 3]</code>",
        hint: "<code>println!(\"{} :: {:?}\", ship, mods);</code>",
        starter: "fn main() {\n    let ship = \"Cargo-7\";\n    let mods = [1, 2, 3];\n    println!(\"...\", ship, mods);\n}",
        expectedStdout: "Cargo-7 :: [1, 2, 3]",
        requiredTokens: ["{}", "{:?}"],
        offlineHintCheck: code => code.includes("{}") && code.includes("{:?}")
      }
    ]
  },
  {
    id: 1,
    badge: "LVL 1",
    title: "Бетон и Пластилин: let, mut, Shadowing и Массивы",
    subtitle: "Коробки в памяти: неизменяемость, перезапись let, кортежи () и массивы [0..]",
    story: "В Java переменные меняются свободно. В Rust по умолчанию каждая коробка в памяти запаяна как бетон — чтобы никто случайно не перезаписал твои данные!",
    video: {
      title: "🎬 Переменные в памяти, mut и полки-массивы [0, 1, 2]",
      duration: "01:25",
      scenes: [
        {
          badge: "1. Аналогия памяти",
          title: "let — запаянная коробка, let mut — с крышкой",
          narration: "Представь оперативную память как стеллаж с коробками. Обычная let x = 50 — это заклеенная коробка: положить туда новое число уже нельзя. Дописал mut — поставил удобную крышку, теперь значение можно менять сколько угодно!",
          memory: [
            { label: "let hp", value: "100 🔒", kind: "stack", note: "Нельзя менять" },
            { label: "let mut fuel", value: "50 → 80 ✏", kind: "ok", note: "mut разрешает правку" }
          ],
          codeLines: [
            "let mut fuel = 50;",
            "fuel = 80; // разрешено словом mut"
          ],
          activeLine: 1,
          terminal: ""
        },
        {
          badge: "2. Shadowing",
          title: "Перекрытие let: новая коробка с тем же именем",
          narration: "А что если написать let fuel = \"80%\" заново? Это Shadowing! Старая коробка с числом убирается, а вместо неё ставится новая с текстом. Очень удобно: не надо выдумывать имена fuel_int и fuel_str!",
          memory: [
            { label: "старый fuel", value: "50 (i32)", kind: "dead", note: "Скрыт (затенён)" },
            { label: "новый fuel", value: "\"80%\" (&str)", kind: "ok", note: "Другой тип, то же имя!" }
          ],
          codeLines: [
            "let fuel = \"50\";",
            "let fuel = 100; // теперь это число!"
          ],
          activeLine: 1,
          terminal: ""
        },
        {
          badge: "3. Массив и Кортеж",
          title: "Полка с индексами [0, 1, 2] — счёт с нуля!",
          narration: "Массив [10, 20, 30] — это полка с ячейками одного типа. В программировании счёт всегда идёт с НУЛЯ: первый элемент — bays[0], второй — bays[1]. А кортеж (42, true) склеивает разные типы, их берут через точку: info.0 и info.1.",
          memory: [
            { label: "bays[0]", value: "10", kind: "stack", note: "1-я ячейка" },
            { label: "bays[1]", value: "20", kind: "ok", note: "2-я ячейка" },
            { label: "bays[2]", value: "30", kind: "stack", note: "3-я ячейка" },
            { label: "info.0 / .1", value: "42 / true", kind: "ref", note: "Кортеж ()" }
          ],
          codeLines: [
            "let info = (42, true);",
            "let bays = [10, 20, 30];",
            "println!(\"{} | {}\", info.0, bays[1]);"
          ],
          activeLine: 2,
          terminal: "42 | 20"
        },
        {
          badge: "4. Частая ошибка",
          title: "Забыл mut или перепутал индекс [1] с первым",
          narration: "Если хочешь второй элемент массива — это индекс 1, а не 2! И не забудь mut, если меняешь переменную без нового let.",
          memory: [],
          codeLines: [
            "let mut power = 60;",
            "power = 100;"
          ],
          activeLine: 0,
          terminal: "",
          mistakeBox: {
            bad: "let power = 60; power = 100; // ❌ Ошибка rustc: immutable variable",
            good: "let mut power = 60; power = 100; // ✅ Добавили mut — всё работает",
            why: "В Rust переменные по умолчанию неизменяемы ради безопасности."
          }
        }
      ]
    },
    theory: [
      {
        heading: "1. Простыми словами: let (бетон) vs let mut (пластилин)",
        text: "<b>💡 Аналогия:</b> Переменная — это ячейка в памяти с биркой. <mark class=\"hl-rust\">let hp = 100;</mark> — запаянная ячейка, её нельзя переписать. Допишешь <mark class=\"hl-warn\">mut</mark> (<code>let mut hp = 100;</code>) — и её можно спокойно менять.<br><b>🧩 Лёгкий пример:</b> <code>let mut x = 10; x += 5;</code> → станет <code>15</code>."
      },
      {
        heading: "2. Shadowing: новое let с тем же именем",
        text: "<b>💡 Зачем:</b> Чтобы не плодить переменные <code>fuel_str</code> и <code>fuel_num</code>. Повторный <mark class=\"hl-tip\">let fuel = 100;</mark> создаёт новую переменную с тем же именем — она даже может <b>сменить тип</b> со строки на число!"
      },
      {
        heading: "3. Массивы [] (индексы с нуля!) и Кортежи ()",
        text: "<b>💡 Как запомнить:</b><br>• <b>Массив</b> <mark class=\"hl-rust\">[10, 20, 30]</mark> — ячейки одного типа. Первый элемент — <code>arr[0]</code>, второй — <code>arr[1]</code>!<br>• <b>Кортеж</b> <mark class=\"hl-tip\">(42, true)</mark> — склейка разных типов (число + bool), достаются через точку: <code>info.0</code>, <code>info.1</code>."
      }
    ],
    trace: {
      title: "mut vs Shadowing (смена значения и типа)",
      lines: [
        "fn main() {",
        "    let mut fuel = 50;",
        "    fuel += 30;",
        "    let fuel = \"80% FULL\";",
        "    println!(\"{}\", fuel);",
        "}"
      ],
      steps: [
        { line: 1, state: "mut fuel: i32 = 50", out: "", note: "Разрешили изменение через mut." },
        { line: 2, state: "mut fuel: i32 = 80", out: "", note: "Прибавили 30 — всё законно!" },
        { line: 3, state: "NEW fuel: &str = \"80% FULL\"", out: "", note: "Shadowing: пересоздали fuel уже со строковым типом!" },
        { line: 4, state: "Печать fuel", out: "80% FULL", note: "Вывелась новая затенённая строка!" }
      ]
    },
    tasks: [
      {
        id: "l1_t1",
        xp: 60,
        title: "Миссия 1.1: Ремонт mut",
        prompt: "Разреши менять переменную <code>power</code> словом <code>mut</code>, чтобы код скомпилировался и вывел: <code>Power: 100</code>",
        hint: "<code>let mut power = 60;</code>",
        starter: "fn main() {\n    let power = 60;\n    power = 100;\n    println!(\"Power: {}\", power);\n}",
        expectedStdout: "Power: 100",
        requiredTokens: ["let mut", "power"],
        offlineHintCheck: code => /let\s+mut\s+power/.test(code)
      },
      {
        id: "l1_t2",
        xp: 65,
        title: "Миссия 1.2: Shadowing без mut",
        prompt: "Изначально <code>fuel</code> — это строка <code>\"50\"</code>. Не добавляя <code>mut</code>, используй повторный <code>let fuel = 100;</code> (смени тип на число!) и выведи: <code>Fuel: 100</code>",
        hint: "<code>let fuel = 100;</code> — без <code>mut</code>!",
        starter: "fn main() {\n    let fuel = \"50\";\n    // Перекрой fuel числом 100 через let:\n    \n    println!(\"Fuel: {}\", fuel + 0);\n}",
        expectedStdout: "Fuel: 100",
        requiredTokens: ["let fuel"],
        offlineHintCheck: code => /let\s+fuel\s*=\s*100/.test(code) && !/mut\s+fuel/.test(code)
      },
      {
        id: "l1_t3",
        xp: 75,
        title: "Миссия 1.3: Кортеж () и Массив []",
        prompt: "Достань поля кортежа <code>info.0</code>, <code>info.1</code> и второй элемент массива <code>bays[1]</code>, чтобы вывести: <code>Core 42 active: true | Bay: 20</code>",
        hint: "<code>println!(\"Core {} active: {} | Bay: {}\", info.0, info.1, bays[1]);</code>",
        starter: "fn main() {\n    let info = (42, true);\n    let bays = [10, 20, 30];\n    println!(\"Core {} active: {} | Bay: {}\", 0, false, 0);\n}",
        expectedStdout: "Core 42 active: true | Bay: 20",
        requiredTokens: ["info.0", "info.1", "bays[1]"],
        offlineHintCheck: code => code.includes("info.0") && code.includes("info.1") && code.includes("bays[1]")
      }
    ]
  },
  {
    id: 2,
    badge: "LVL 2",
    title: "Поток управления: if, loop, for и Функции",
    subtitle: "Условия без (), возврат без ';', break со значением и диапазоны 1..=5",
    story: "В Java и C вокруг if всегда нужны круглые скобки (). В Rust их убрали, чтобы код читался как чистый текст — а сам if и цикл loop научились возвращать готовый результат!",
    video: {
      title: "🎬 Условия без (), циклы for/loop и возврат из функции",
      duration: "01:30",
      scenes: [
        {
          badge: "1. Функция без ';'",
          title: "Последняя строка без ; — это ответ функции",
          narration: "Смотри внимательно на это правило: если в конце функции стоит строка x * 3 без точки с запятой, то это готовый ответ (как return x * 3). Но стоит случайно поставить точку с запятой — и функция вернёт пустоту!",
          memory: [
            { label: "x * 3 (без ;)", value: "27 ✅", kind: "ok", note: "Возвращает число" },
            { label: "x * 3; (с ;)", value: "() ❌", kind: "err", note: "Превратилось в пустоту!" }
          ],
          codeLines: [
            "fn triple(x: i32) -> i32 {",
            "    x * 3 // без точки с запятой!",
            "}"
          ],
          activeLine: 1,
          terminal: "27"
        },
        {
          badge: "2. if без скобок",
          title: "Развилка if прямо в переменную",
          narration: "В Rust пишем if speed > 50 без круглых скобок. Более того, if можно присвоить в переменную как готовое значение: если больше 50 — вернёт FAST, иначе — SLOW!",
          memory: [
            { label: "speed", value: "80", kind: "stack", note: "80 > 50 → true" },
            { label: "label", value: "\"FAST\"", kind: "ok", note: "if вернул строку!" }
          ],
          codeLines: [
            "let speed = 80;",
            "let label = if speed > 50 { \"FAST\" } else { \"SLOW\" };"
          ],
          activeLine: 1,
          terminal: "FAST"
        },
        {
          badge: "3. Циклы for и loop",
          title: "1..5 (без пятёрки) vs 1..=5 (включительно)",
          narration: "Цикл for прогоняет переменную по диапазону: 1..4 даст 1, 2, 3, а 1..=4 со знаком равно включит и четвёрку! А бесконечный цикл loop умеет выходить с результатом через break значение.",
          memory: [
            { label: "1..=4", value: "1, 2, 3, 4", kind: "stack", note: "= включает конец" },
            { label: "sum", value: "0 → 1 → 3 → 6 → 10", kind: "ok", note: "Накопление в цикле" }
          ],
          codeLines: [
            "let mut sum = 0;",
            "for i in 1..=4 { sum += i; }",
            "println!(\"Sum: {}\", sum);"
          ],
          activeLine: 1,
          terminal: "Sum: 10"
        },
        {
          badge: "4. Частая ошибка",
          title: "Круглые скобки в if и лишняя ; в возврате",
          narration: "Если ты пришёл с Java или JS, рука так и тянется поставить точку с запятой после последней строки функции. Убирай её — и компилятор сразу обрадуется!",
          memory: [],
          codeLines: [
            "fn triple(x: i32) -> i32 { x * 3 }"
          ],
          activeLine: 0,
          terminal: "27",
          mistakeBox: {
            bad: "fn triple(x: i32) -> i32 { x * 3; } // ❌ Вернулся пустой тип () вместо i32",
            good: "fn triple(x: i32) -> i32 { x * 3 }  // ✅ Без ; — возвращается i32",
            why: "Точка с запятой в Rust превращает выражение-значение в пустую инструкцию ()."
          }
        }
      ]
    },
    theory: [
      {
        heading: "1. Простыми словами: почему у последней строки нет ';'",
        text: "<b>💡 Правило:</b> В <mark class=\"hl-rust\">fn sq(x: i32) -> i32 { x * x }</mark> последняя строка без <code>;</code> — это возвращаемый ответ (как <code>return x * x;</code>). Поставишь <mark class=\"hl-warn\">;</mark> — ответ выбросится и вернётся пустота <code>()</code>."
      },
      {
        heading: "2. if и loop без скобок () — как мини-функции",
        text: "<b>🧩 Лёгкий пример:</b><br><code>let label = if speed > 50 { \"FAST\" } else { \"SLOW\" };</code><br>Скобки <code>()</code> вокруг условия не нужны! А цикл <mark class=\"hl-tip\">loop { ... if n == 9 { break n * 10; } }</mark> сам выкидывает найденное число наружу через <code>break</code>."
      },
      {
        heading: "3. Цикл for и разница 1..4 vs 1..=4",
        text: "<code>for i in 1..4</code> пройдёт <code>1, 2, 3</code>. Добавь равно: <mark class=\"hl-tip\">1..=4</mark> — пройдёт <code>1, 2, 3, 4</code> включительно (сумма = 10)."
      }
    ],
    trace: {
      title: "Как loop возвращает значение через break",
      lines: [
        "fn main() {",
        "    let mut n = 0;",
        "    let res = loop {",
        "        n += 2;",
        "        if n == 6 { break n * 10; }",
        "    };",
        "    println!(\"res = {}\", res);",
        "}"
      ],
      steps: [
        { line: 1, state: "n = 0", out: "", note: "Счётчик обнулён." },
        { line: 2, state: "loop круг 1", out: "", note: "Цикл-выражение вернёт результат в res." },
        { line: 3, state: "n = 2 -> 4 -> 6", out: "", note: "Прибавляем по 2." },
        { line: 4, state: "if n == 6 (без ()!)", out: "", note: "Когда n == 6, break выбрасывает 60 в переменную res!" },
        { line: 6, state: "res = 60", out: "res = 60", note: "Вывели результат." }
      ]
    },
    tasks: [
      {
        id: "l2_t1",
        xp: 75,
        title: "Миссия 2.1: Функция без ';'",
        prompt: "Почини функцию <code>triple(x: i32) -> i32</code>: убери лишнюю точку с запятой, чтобы она возвращала число <code>x * 3</code> вместо пустоты <code>()</code>. Вывод: <code>27</code>",
        hint: "Напиши <code>x * 3</code> без <code>;</code> в конце!",
        starter: "fn triple(x: i32) -> i32 {\n    x * 3;\n}\n\nfn main() {\n    println!(\"{}\", triple(9));\n}",
        expectedStdout: "27",
        requiredTokens: ["x * 3"],
        offlineHintCheck: code => /fn\s+triple[^}]*x\s*\*\s*3\s*\}/.test(code)
      },
      {
        id: "l2_t2",
        xp: 80,
        title: "Миссия 2.2: if-выражение без скобок ()",
        prompt: "Присвой в <code>label</code> значение через <code>if speed > 50 { \"FAST\" } else { \"SLOW\" }</code> (без круглых скобок вокруг условия и с <code>;</code> после блока!). Вывод: <code>FAST</code>",
        hint: "<code>let label = if speed > 50 { \"FAST\" } else { \"SLOW\" };</code>",
        starter: "fn main() {\n    let speed = 80;\n    let label = \"?\";\n    println!(\"{}\", label);\n}",
        expectedStdout: "FAST",
        requiredTokens: ["if speed", "else"],
        offlineHintCheck: code => /if\s+speed\s*>\s*50/.test(code) && code.includes("\"FAST\"")
      },
      {
        id: "l2_t3",
        xp: 90,
        title: "Миссия 2.3: Сумма for i in 1..=4",
        prompt: "Посчитай сумму чисел от <code>1</code> до <code>4</code> включительно (без круглых скобок после <code>for</code>!). Вывод: <code>Sum: 10</code>",
        hint: "<code>for i in 1..=4 { sum += i; }</code>",
        starter: "fn main() {\n    let mut sum = 0;\n    // Цикл for от 1 до 4 включительно:\n    \n    println!(\"Sum: {}\", sum);\n}",
        expectedStdout: "Sum: 10",
        requiredTokens: ["1..=4", "sum +="],
        offlineHintCheck: code => code.includes("1..=4") && /sum\s*\+=/.test(code)
      },
      {
        id: "l2_t4",
        xp: 95,
        title: "Миссия 2.4: Возврат из loop через break",
        prompt: "В бесконечном цикле <code>loop</code> прибавляй <code>n += 3</code>, а когда <code>n == 9</code> — верни <code>n * 10</code> через <code>break</code>. Вывод: <code>Res: 90</code>",
        hint: "<code>if n == 9 { break n * 10; }</code>",
        starter: "fn main() {\n    let mut n = 0;\n    let res = loop {\n        n += 3;\n        // Добавь условие выхода при n равном 9:\n        if n > 20 { break 0; }\n    };\n    println!(\"Res: {}\", res);\n}",
        expectedStdout: "Res: 90",
        requiredTokens: ["break n * 10"],
        offlineHintCheck: code => /if\s+n\s*==\s*9\s*\{\s*break\s+n\s*\*\s*10/.test(code)
      }
    ]
  },
  {
    id: 3,
    badge: "LVL 3",
    title: "Великий Охранник Ownership",
    subtitle: "Stack vs Heap: Move vs Copy, ссылки &T / &mut T и срезы &word[0..4]",
    story: "Главный секрет скорости Rust! Вместо медленного сборщика мусора как в Java, здесь работает правило «у каждого объекта в куче только один хозяин».",
    video: {
      title: "🎬 Stack vs Heap, переезд Move и одалживание через &",
      duration: "01:40",
      scenes: [
        {
          badge: "1. Stack vs Heap",
          title: "Число в стеке копируется, строка в куче — переезжает",
          narration: "Простые числа вроде i32 лежат в быстром стеке — они лёгкие и просто копируются. А большая строка String лежит в куче Heap. Если передать её в функцию без значка &, она буквально ПЕРЕЕДЕТ туда, а старая переменная закроется!",
          memory: [
            { label: "Stack: x = 5", value: "Копия y = 5", kind: "stack", note: "Числа копируются легко" },
            { label: "Heap: s", value: "\"Rust\"", kind: "heap", note: "Тяжёлый объект в куче" },
            { label: "После Move", value: "s ❌ → s2 ✅", kind: "dead", note: "Владелец только один!" }
          ],
          codeLines: [
            "let s = String::from(\"Rust\");",
            "let s2 = s; // переезд (Move): s закрыта!"
          ],
          activeLine: 1,
          terminal: ""
        },
        {
          badge: "2. Ссылка & (Одолжить)",
          title: "Как дать почитать и не потерять переменную",
          narration: "Представь: у тебя есть книга. Отдать её навсегда — это Move. А дать сфотографировать или почитать на 5 минут — это ссылка &s! После функции show(&text) строка text всё ещё твоя и отлично печатается дальше!",
          memory: [
            { label: "text (владелец)", value: "\"Hi\"", kind: "ok", note: "Осталась жива!" },
            { label: "msg: &String", value: "указатель → text", kind: "ref", note: "Только чтение (&)" }
          ],
          codeLines: [
            "fn show(msg: &String) { println!(\"{}\", msg); }",
            "let text = String::from(\"Hi\");",
            "show(&text); // одолжили",
            "println!(\"{}\", text); // работает!"
          ],
          activeLine: 2,
          terminal: "Hi"
        },
        {
          badge: "3. &mut и * (Править чужое)",
          title: "Изменяемая ссылка &mut и разыменование *",
          narration: "Если функции нужно изменить чужое число, передаём &mut my_hp — разрешение на правку. А внутри функции пишем *hp += 25: звёздочка * означает «пройди по ссылке внутрь коробки и поменяй само число»!",
          memory: [
            { label: "my_hp", value: "100 → 125", kind: "ok", note: "Изменилось на месте" },
            { label: "hp: &mut i32", value: "*hp += 25", kind: "ref", note: "* открывает значение" }
          ],
          codeLines: [
            "fn boost(hp: &mut i32) { *hp += 25; }",
            "let mut my_hp = 100;",
            "boost(&mut my_hp);"
          ],
          activeLine: 0,
          terminal: "HP: 125"
        },
        {
          badge: "4. Срезы и Ошибка",
          title: "Срез &word[0..4] — окно в кусок строки",
          narration: "Срез &word[0..4] ничего не копирует в памяти — это просто окошко с 0-го по 4-й байт (не включая 4). Так из \"RustRush\" мгновенно получаем \"Rust\"!",
          memory: [
            { label: "word", value: "[R][u][s][t][R][u][s][h]", kind: "heap", note: "Байты 0..8" },
            { label: "&word[0..4]", value: "\"Rust\"", kind: "ok", note: "Окно 0,1,2,3" }
          ],
          codeLines: [
            "let word = String::from(\"RustRush\");",
            "let part = &word[0..4];"
          ],
          activeLine: 1,
          terminal: "Rust",
          mistakeBox: {
            bad: "show(text); println!(\"{}\", text); // ❌ borrow of moved value: text уехал в show",
            good: "show(&text); println!(\"{}\", text); // ✅ Одолжили по & — text остался дома",
            why: "У значения String всегда только один владелец; & даёт временный доступ без передачи прав."
          }
        }
      ]
    },
    theory: [
      {
        heading: "1. Простыми словами: Move vs Copy (Стек и Куча)",
        text: "<b>💡 Аналогия:</b> Обычное число <code>i32</code> — как листок с цифрой: его легко скопировать. А <code>String</code> — как тяжёлая папка документов в куче (Heap): если передать её в функцию <code>show(text)</code> без значка <code>&amp;</code>, папка <mark class=\"hl-warn\">переедет (Move)</mark>, и старая переменная <code>text</code> закроется."
      },
      {
        heading: "2. Ссылки &T и &mut T (одолжить почитать или поправить)",
        text: "<b>🧩 Лёгкий пример:</b><br>• Дать почитать: <code>fn show(msg: &amp;String)</code> и вызов <code>show(&amp;text)</code> — читателей сколько угодно!<br>• Дать изменить: <code>fn boost(hp: &amp;mut i32) { *hp += 25; }</code> и вызов <code>boost(&amp;mut my_hp)</code>. Звёздочка <mark class=\"hl-rust\">*hp</mark> достаёт само число по ссылке."
      },
      {
        heading: "3. Срезы &word[0..4] + ⚠ Частая ошибка",
        text: "Срез <mark class=\"hl-tip\">&amp;word[0..4]</mark> — это окно в первые 4 байта (индексы 0, 1, 2, 3) без копирования памяти.<br><b>⚠ Ошибка:</b> <code>borrow of moved value</code> значит ты забыл поставить <code>&amp;</code> при передаче строки!"
      }
    ],
    trace: {
      title: "Визуализация Move и Заимствования &",
      lines: [
        "fn read(t: &String) { println!(\"{}\", t); }",
        "fn main() {",
        "    let s = String::from(\"Rust\");",
        "    read(&s);",
        "    let s2 = s;",
        "    println!(\"{}\", s2);",
        "}"
      ],
      steps: [
        { line: 2, state: "s владеет \"Rust\"", out: "", note: "Строка в куче (Heap), владелец — s." },
        { line: 3, state: "read одолжила &s", out: "Rust", note: "После read(&s) владение осталось у s!" },
        { line: 4, state: "MOVE: s -> s2 (s мертва!)", out: "", note: "Без & строка переехала в s2. К s больше не обратиться." },
        { line: 5, state: "s2 жива!", out: "Rust", note: "s2 вывела строку и сама очистит память в конце main." }
      ]
    },
    tasks: [
      {
        id: "l3_t1",
        xp: 110,
        title: "Миссия 3.1: Одолжить по ссылке &String",
        prompt: "Функция <code>show(msg: String)</code> забирает строку себе. Измени параметр на <code>&String</code> и передай <code>show(&text)</code>, чтобы вывелось:<br><code>Msg: Hi</code><br><code>Hi</code>",
        hint: "<code>fn show(msg: &String)</code> и вызов <code>show(&text);</code>",
        starter: "fn show(msg: String) {\n    println!(\"Msg: {}\", msg);\n}\n\nfn main() {\n    let text = String::from(\"Hi\");\n    show(text);\n    println!(\"{}\", text);\n}",
        expectedStdout: "Msg: Hi\nHi",
        requiredTokens: ["&String", "&text"],
        offlineHintCheck: code => /&\s*String/.test(code) && /show\s*\(\s*&text\s*\)/.test(code)
      },
      {
        id: "l3_t2",
        xp: 120,
        title: "Миссия 3.2: Изменить чужое через &mut",
        prompt: "Функция <code>boost(hp: &mut i32)</code> увеличивает здоровье по ссылке. Допиши <code>*hp += 25;</code> и передай <code>&mut my_hp</code>. Вывод: <code>HP: 125</code>",
        hint: "Внутри <code>boost</code>: <code>*hp += 25;</code>, вызов: <code>boost(&mut my_hp);</code>",
        starter: "fn boost(hp: &mut i32) {\n    // Увеличь значение по ссылке (*hp):\n    \n}\n\nfn main() {\n    let mut my_hp = 100;\n    boost(&mut my_hp);\n    println!(\"HP: {}\", my_hp);\n}",
        expectedStdout: "HP: 125",
        requiredTokens: ["*hp", "&mut my_hp"],
        offlineHintCheck: code => /\*\s*hp\s*\+=/.test(code)
      },
      {
        id: "l3_t3",
        xp: 120,
        title: "Миссия 3.3: Срез первых 4 байт",
        prompt: "Возьми срез <code>&word[0..4]</code> от <code>\"RustRush\"</code> и выведи: <code>Rust</code>",
        hint: "<code>let part = &word[0..4];</code>",
        starter: "fn main() {\n    let word = String::from(\"RustRush\");\n    let part = \"?\";\n    println!(\"{}\", part);\n}",
        expectedStdout: "Rust",
        requiredTokens: ["&word[0..4]"],
        offlineHintCheck: code => /&word\[0\.\.4\]/.test(code)
      }
    ]
  },
  {
    id: 4,
    badge: "LVL 4",
    title: "Enums, Option, Result и Оператор ?",
    subtitle: "Почему в Rust нет NullPointerException и как безопасно распаковать результат",
    story: "В Java программа часто падает из-за внезапного null. В Rust пустота (Option) и ошибка (Result) — это аккуратные закрытые коробочки, которые компилятор заставит открыть заранее!",
    video: {
      title: "🎬 Option, Result, match и волшебный оператор ?",
      duration: "01:30",
      scenes: [
        {
          badge: "1. Option (вместо null)",
          title: "Либо Some(значение), либо None (пусто)",
          narration: "Представь закрытый подарочный пакет Option. Внутри либо есть вещь Some(10), либо пусто None. Чтобы не гадать и не упасть с ошибкой, можно написать .unwrap_or(10): если пусто — подставится запасное число 10!",
          memory: [
            { label: "ammo", value: "None (пусто)", kind: "dead", note: "Значения нет" },
            { label: ".unwrap_or(10)", value: "10 ✅", kind: "ok", note: "Запасное значение" }
          ],
          codeLines: [
            "let ammo: Option<i32> = None;",
            "let count = ammo.unwrap_or(10);",
            "println!(\"Ammo: {}\", count);"
          ],
          activeLine: 1,
          terminal: "Ammo: 10"
        },
        {
          badge: "2. Result и match",
          title: "Успех Ok(v) или Ошибка Err(e)",
          narration: "Result — это конверт с ответом операции: либо Ok(200), либо Err(\"fail\"). Конструкция match проверяет оба варианта по очереди: если пришёл Ok(v) — достаём число v в нашу руку и печатаем!",
          memory: [
            { label: "res", value: "Ok(200)", kind: "ok", note: "Успешная ветка" },
            { label: "Ok(v) =>", value: "v = 200", kind: "stack", note: "Переменная v распакована" }
          ],
          codeLines: [
            "match res {",
            "    Ok(v) => println!(\"OK: {}\", v),",
            "    Err(e) => println!(\"ERR: {}\", e),",
            "}"
          ],
          activeLine: 1,
          terminal: "OK: 200"
        },
        {
          badge: "3. Оператор ?",
          title: "Знак ? — распаковщик в 1 символ",
          narration: "Когда функций много, писать match каждый раз утомительно. Просто ставишь ? перед точкой с запятой: если внутри Ok(5) — достанется 5, а если Err — функция мгновенно вернёт ошибку наверх!",
          memory: [
            { label: "get_code()?", value: "Ok(5) → c = 5", kind: "ok", note: "? сам открыл Result" },
            { label: "Ok(c * 2)", value: "Ok(10)", kind: "stack", note: "Умножили и вернули" }
          ],
          codeLines: [
            "fn boot() -> Result<i32, &'static str> {",
            "    let c = get_code()?;",
            "    Ok(c * 2)",
            "}"
          ],
          activeLine: 1,
          terminal: "Ok(10)"
        },
        {
          badge: "4. Частая ошибка",
          title: "Забыли {} в match или ? в конце",
          narration: "В ветке Ok(v) => println!(\"OK: {}\", v) важно не забыть окошко {}, иначе число v просто не попадёт в строку!",
          memory: [],
          codeLines: [
            "let c = get_code()?;",
            "Ok(v) => println!(\"OK: {}\", v),"
          ],
          activeLine: 0,
          terminal: "OK: 200",
          mistakeBox: {
            bad: "let c = get_code(); Ok(c * 2) // ❌ Нельзя умножать Result<i32, _> на 2",
            good: "let c = get_code()?; Ok(c * 2) // ✅ ? достал i32 из Ok, теперь c * 2 работает",
            why: "Без ? или match ты держишь закрытую коробку Result, а не само число внутри."
          }
        }
      ]
    },
    theory: [
      {
        heading: "1. Простыми словами: Option<T> вместо null",
        text: "<b>💡 Аналогия:</b> <code>Option&lt;T&gt;</code> — закрытая коробка: внутри либо <mark class=\"hl-tip\">Some(x)</mark>, либо <mark class=\"hl-warn\">None</mark> (пусто). Чтобы безопасно достать значение с запасом на случай пустоты, пишем <code>ammo.unwrap_or(10)</code>."
      },
      {
        heading: "2. Result<T, E> и разбор через match",
        text: "<b>🧩 Лёгкий пример:</b> Операция возвращает <mark class=\"hl-rust\">Ok(200)</mark> или <mark class=\"hl-warn\">Err(e)</mark>. В <code>match res</code> разбираем оба случая:<br><code>Ok(v) => println!(\"OK: {}\", v),</code> — если успех, число сразу попадёт в <code>v</code>."
      },
      {
        heading: "3. Оператор ? + ⚠ Частая ошибка",
        text: "Знак вопроса <mark class=\"hl-rust\">let c = get_code()?;</mark> сам открывает <code>Ok(c)</code>, а при <code>Err</code> сразу выходит из функции.<br><b>⚠ Ошибка:</b> Забыть <code>?</code> перед <code>;</code> — тогда компилятор скажет, что нельзя умножать коробку <code>Result</code> на число!"
      }
    ],
    trace: {
      title: "Как оператор ? экономит 10 строк match",
      lines: [
        "fn parse_lvl(ok: bool) -> Result<i32, &'static str> {",
        "    if ok { Ok(42) } else { Err(\"fail\") }",
        "}",
        "fn run() -> Result<i32, &'static str> {",
        "    let x = parse_lvl(true)?;",
        "    Ok(x + 8)",
        "}"
      ],
      steps: [
        { line: 4, state: "Вызов parse_lvl(true)?", out: "", note: "Пришло Ok(42) — оператор ? сразу достал 42 в x!" },
        { line: 5, state: "x = 42 -> Ok(50)", out: "Ok(50)", note: "Было бы Err — сразу вернулось бы Err(\"fail\")." }
      ]
    },
    tasks: [
      {
        id: "l4_t1",
        xp: 115,
        title: "Миссия 4.1: Option и unwrap_or вместо null",
        prompt: "В <code>ammo</code> лежит <code>None</code> (патронов нет). Достань значение с запасом <code>10</code> через <code>ammo.unwrap_or(10)</code>. Вывод: <code>Ammo: 10</code>",
        hint: "<code>let count = ammo.unwrap_or(10);</code>",
        starter: "fn main() {\n    let ammo: Option<i32> = None;\n    let count = 0; // замени 0 на unwrap_or\n    println!(\"Ammo: {}\", count);\n}",
        expectedStdout: "Ammo: 10",
        requiredTokens: ["unwrap_or"],
        offlineHintCheck: code => /ammo\.unwrap_or\s*\(\s*10\s*\)/.test(code)
      },
      {
        id: "l4_t2",
        xp: 120,
        title: "Миссия 4.2: Вскрытие Result через match",
        prompt: "Обработай ветку <code>Ok(v)</code> в <code>match res</code> так, чтобы подставилось число <code>v</code> и вывелось: <code>OK: 200</code>",
        hint: "<code>Ok(v) => println!(\"OK: {}\", v),</code>",
        starter: "fn main() {\n    let res: Result<i32, &str> = Ok(200);\n    match res {\n        Ok(v) => println!(\"OK: ...\", v),\n        Err(e) => println!(\"ERR: {}\", e),\n    }\n}",
        expectedStdout: "OK: 200",
        requiredTokens: ["Ok(v)", "OK: {}"],
        offlineHintCheck: code => /OK:\s*\{\}/.test(code)
      },
      {
        id: "l4_t3",
        xp: 130,
        title: "Миссия 4.3: Оператор ? в деле",
        prompt: "Поставь <code>?</code> после <code>get_code()</code> в функции <code>boot()</code>, чтобы распаковать <code>Result</code> и напечатать: <code>Ok(10)</code>",
        hint: "<code>let c = get_code()?;</code>",
        starter: "fn get_code() -> Result<i32, &'static str> { Ok(5) }\nfn boot() -> Result<i32, &'static str> {\n    let c = get_code(); // добавь ? перед ;\n    Ok(c * 2)\n}\nfn main() { println!(\"{:?}\", boot()); }",
        expectedStdout: "Ok(10)",
        requiredTokens: ["get_code()?"],
        offlineHintCheck: code => /get_code\s*\(\s*\)\s*\?/.test(code)
      }
    ]
  },
  {
    id: 5,
    badge: "LVL 5",
    title: "Структуры, #[derive(Debug)] и Traits",
    subtitle: "Данные отдельно (struct), поведение отдельно (impl и trait)",
    story: "В Rust нет сложных деревьев классов, как в Java. Вместо этого всё супер-логично: struct хранит поля, impl добавляет методы, а trait задаёт общий контракт (как interface).",
    video: {
      title: "🎬 Struct, магия #[derive(Debug)] и Трейты за 1 минуту",
      duration: "01:20",
      scenes: [
        {
          badge: "1. Аналогия struct",
          title: "Struct — чертёж с полями (паспорт объекта)",
          narration: "Представь чертёж дрона: у него есть номер id: i32. В Rust данные хранятся в struct Drone. А чтобы распечатать весь этот чертёж одной командой через {:?}, просто наклей сверху стикер #[derive(Debug)]!",
          memory: [
            { label: "#[derive(Debug)]", value: "Стикер печати", kind: "ref", note: "Включает {:?}" },
            { label: "d: Drone", value: "{ id: 7 }", kind: "stack", note: "Поле id внутри" }
          ],
          codeLines: [
            "#[derive(Debug)]",
            "struct Drone { id: i32 }",
            "let d = Drone { id: 7 };",
            "println!(\"{:?}\", d);"
          ],
          activeLine: 0,
          terminal: "Drone { id: 7 }"
        },
        {
          badge: "2. Trait и impl",
          title: "Trait — договор умений, impl — реализация",
          narration: "Trait — это как договор: «любой, кто подпишет Alert, обязан уметь делать beep()». Пишем impl Alert for Sensor — и теперь Sensor умеет отвечать BEEP! Вызывается прямо через точку: s.beep().",
          memory: [
            { label: "trait Alert", value: "fn beep(&self)", kind: "ref", note: "Контракт" },
            { label: "Sensor", value: "impl Alert → \"BEEP!\"", kind: "ok", note: "Умение подключено" }
          ],
          codeLines: [
            "trait Alert { fn beep(&self) -> &'static str; }",
            "struct Sensor;",
            "impl Alert for Sensor {",
            "    fn beep(&self) -> &'static str { \"BEEP!\" }",
            "}"
          ],
          activeLine: 3,
          terminal: "BEEP!"
        },
        {
          badge: "3. Частая ошибка",
          title: "Забыл #[derive(Debug)] над struct",
          narration: "Без строки #[derive(Debug)] прямо над struct компилятор откажется печатать структуру через {:?}. Запомни этот стикер — он экономит кучу кода!",
          memory: [],
          codeLines: [
            "#[derive(Debug)]",
            "struct Drone { id: i32 }"
          ],
          activeLine: 0,
          terminal: "Drone { id: 7 }",
          mistakeBox: {
            bad: "struct Drone { id: i32 } println!(\"{:?}\", d); // ❌ Drone doesn't implement Debug",
            good: "#[derive(Debug)] struct Drone { id: i32 }        // ✅ Автоматическая печать работает!",
            why: "В Rust отладочная печать подключается явно одной строчкой #[derive(Debug)]."
          }
        }
      ]
    },
    theory: [
      {
        heading: "1. Простыми словами: struct + #[derive(Debug)]",
        text: "<b>💡 Аналогия:</b> <code>struct Drone { id: i32 }</code> — это карточка с полями (данные). Чтобы её можно было распечатать через <code>{:?}</code>, вешаем сверху «наклейку» <mark class=\"hl-tip\">#[derive(Debug)]</mark>."
      },
      {
        heading: "2. Трейты (trait + impl) вместо интерфейсов",
        text: "<b>🧩 Лёгкий пример:</b><br><code>trait Alert { fn beep(&self) -> &'static str; }</code> — список умений.<br><code>impl Alert for Sensor { ... }</code> — учит структуру <code>Sensor</code> выполнять этот метод без <code>;</code> в конце возвращаемой строки."
      }
    ],
    trace: {
      title: "Как Trait связывает структуру и метод",
      lines: [
        "trait Ping { fn ping(&self) -> &'static str; }",
        "struct Rover;",
        "impl Ping for Rover {",
        "    fn ping(&self) -> &'static str { \"PONG\" }",
        "}",
        "fn main() { println!(\"{}\", Rover.ping()); }"
      ],
      steps: [
        { line: 0, state: "Контракт Ping", out: "", note: "Объявили умение ping()." },
        { line: 2, state: "impl Ping for Rover", out: "", note: "Научили Rover отвечать PONG." },
        { line: 5, state: "Rover.ping()", out: "PONG", note: "Прямой статический вызов без оверхеда!" }
      ]
    },
    tasks: [
      {
        id: "l5_t1",
        xp: 125,
        title: "Миссия 5.1: #[derive(Debug)] для структуры",
        prompt: "Добавь <code>#[derive(Debug)]</code> над структурой <code>Drone</code>, чтобы заработал <code>{:?}</code>. Вывод: <code>Drone { id: 7 }</code>",
        hint: "Первая строка: <code>#[derive(Debug)]</code>",
        starter: "// Вставь атрибут #[derive(...)] строкой ниже:\nstruct Drone {\n    id: i32,\n}\n\nfn main() {\n    let d = Drone { id: 7 };\n    println!(\"{:?}\", d);\n}",
        expectedStdout: "Drone { id: 7 }",
        requiredTokens: ["#[derive(Debug)]"],
        offlineHintCheck: code => /#\[derive\([^)]*Debug[^)]*\)\]/.test(code)
      },
      {
        id: "l5_t2",
        xp: 140,
        title: "Миссия 5.2: Собери трейт Alert",
        prompt: "Реализуй трейт <code>Alert</code> для структуры <code>Sensor</code>, чтобы <code>s.beep()</code> вернул <code>\"BEEP!\"</code> и вывел: <code>BEEP!</code>",
        hint: "Внутри <code>impl Alert for Sensor</code> напиши <code>\"BEEP!\"</code>.",
        starter: "trait Alert { fn beep(&self) -> &'static str; }\nstruct Sensor;\nimpl Alert for Sensor {\n    fn beep(&self) -> &'static str { \"...\" }\n}\nfn main() {\n    let s = Sensor;\n    println!(\"{}\", s.beep());\n}",
        expectedStdout: "BEEP!",
        requiredTokens: ["impl Alert for Sensor", "BEEP!"],
        offlineHintCheck: code => /"BEEP!"/.test(code)
      }
    ]
  },
  {
    id: 6,
    badge: "LVL 6",
    title: "Коллекции, Замыкания |x| и Итераторы",
    subtitle: "Гибкий список Vec, словарь HashMap и конвейер .iter().filter().map()",
    story: "Обычный массив не умеет расти. А Vec (вектор) и HashMap умеют! Плюс итераторы позволяют фильтровать и умножать данные как на конвейере — без лишних циклов.",
    video: {
      title: "🎬 Vec, HashMap и конвейер .filter().map().sum()",
      duration: "01:25",
      scenes: [
        {
          badge: "1. Vec и HashMap",
          title: "Растущий список и словарь «Имя → Балл»",
          narration: "Vec — это резиновый массив, куда можно докладывать элементы через .push(). А HashMap — это телефонная книга: по ключу \"Ferris\" сразу достаётся число 99!",
          memory: [
            { label: "vec![1, 2, 3]", value: "Heap [1, 2, 3]", kind: "heap", note: "Может расти" },
            { label: "scores[\"Ferris\"]", value: "99", kind: "ok", note: "Поиск по ключу" }
          ],
          codeLines: [
            "let mut scores = HashMap::new();",
            "scores.insert(\"Ferris\", 99);",
            "println!(\"{}\", scores[\"Ferris\"]);"
          ],
          activeLine: 1,
          terminal: "99"
        },
        {
          badge: "2. Конвейер данных",
          title: "Как работает .filter().map().sum()",
          narration: "Представь заводскую ленту. Заходят числа [1, 2, 3]. Первый станок .filter(|x| **x > 1) пропускает только 2 и 3. Второй станок .map(|x| x * 2) умножает их на 2 — получаем 4 и 6. А .sum() в конце складывает всё в 10!",
          memory: [
            { label: "Вход", value: "[1, 2, 3]", kind: "stack", note: "Исходный Vec" },
            { label: "filter > 1", value: "[2, 3]", kind: "ref", note: "1 отсеялась" },
            { label: "map * 2", value: "[4, 6]", kind: "ref", note: "Умножили" },
            { label: "sum()", value: "10 ✅", kind: "ok", note: "4 + 6 = 10" }
          ],
          codeLines: [
            "let v = vec![1, 2, 3];",
            "let s: i32 = v.iter()",
            "    .filter(|x| **x > 1)",
            "    .map(|x| x * 2)",
            "    .sum();"
          ],
          activeLine: 3,
          terminal: "10"
        },
        {
          badge: "3. Частая ошибка",
          title: "Почему в filter иногда две звёздочки **x?",
          narration: "v.iter() даёт ссылку &i32, а filter даёт ещё одну ссылку на неё — &&i32! Поэтому **x просто снимает обе обёртки, чтобы сравнить чистое число с 1.",
          memory: [],
          codeLines: [
            ".filter(|x| **x > 1).map(|x| x * 2).sum()"
          ],
          activeLine: 0,
          terminal: "10",
          mistakeBox: {
            bad: ".filter(|x| x > 1)  // ❌ Сравниваем ссылку &&i32 с числом 1",
            good: ".filter(|x| **x > 1) // ✅ Разыменовали до i32 — сравнение работает",
            why: "Итератор и filter оборачивают элементы в ссылки, чтобы не копировать лишнего."
          }
        }
      ]
    },
    theory: [
      {
        heading: "1. Простыми словами: Vec<T> и HashMap<K, V>",
        text: "<b>💡 Аналогия:</b> <mark class=\"hl-rust\">vec![1, 2, 3]</mark> — список, который умеет расти (<code>.push()</code>). <mark class=\"hl-tip\">HashMap</mark> — словарь, где по слову-ключу хранится значение: <code>scores.insert(\"Ferris\", 99);</code>."
      },
      {
        heading: "2. Замыкания |x| и конвейер .filter().map().sum()",
        text: "<b>🧩 Лёгкий пример:</b> Мини-функция в палочках <mark class=\"hl-warn\">|x| x * 2</mark> говорит что сделать с каждым элементом.<br><code>v.iter().filter(|x| **x > 1).map(|x| x * 2).sum()</code> → из <code>[1, 2, 3]</code> оставит <code>2, 3</code>, умножит на <code>2</code> (<code>4, 6</code>) и сложит в <code>10</code>!"
      }
    ],
    trace: {
      title: "Конвейер данных: filter -> map -> collect",
      lines: [
        "fn main() {",
        "    let nums = vec![1, 2, 3, 4];",
        "    let res: Vec<i32> = nums.iter()",
        "        .filter(|x| **x % 2 == 0)",
        "        .map(|x| x * 10)",
        "        .collect();",
        "    println!(\"{:?}\", res);",
        "}"
      ],
      steps: [
        { line: 1, state: "nums = [1, 2, 3, 4]", out: "", note: "Исходный вектор." },
        { line: 3, state: "filter: [2, 4]", out: "", note: "Оставили чётные числа." },
        { line: 4, state: "map: [20, 40]", out: "", note: "Умножили каждое на 10." },
        { line: 6, state: "Печать Vec", out: "[20, 40]", note: "collect() собрал итог в Vec!" }
      ]
    },
    tasks: [
      {
        id: "l6_t1",
        xp: 150,
        title: "Миссия 6.1: filter + map + sum",
        prompt: "В <code>v = vec![1, 2, 3]</code> отфильтруй числа <code>**x > 1</code> (останутся 2 и 3), умножь каждое на <code>2</code> через <code>.map(|x| x * 2)</code> и сложи через <code>.sum()</code>. Вывод: <code>10</code>",
        hint: "<code>.filter(|x| **x > 1).map(|x| x * 2).sum()</code>",
        starter: "fn main() {\n    let v = vec![1, 2, 3];\n    let s: i32 = v.iter().filter(|x| **x > 0).map(|x| x).sum();\n    println!(\"{}\", s);\n}",
        expectedStdout: "10",
        requiredTokens: [".filter(", ".map(", ".sum()"],
        offlineHintCheck: code => /\*\*x\s*>\s*1/.test(code) && /x\s*\*\s*2/.test(code)
      },
      {
        id: "l6_t2",
        xp: 160,
        title: "Миссия 6.2: Словарь HashMap",
        prompt: "Вставь в <code>scores</code> ключ <code>\"Ferris\"</code> со значением <code>99</code> и выведи: <code>99</code>",
        hint: "<code>scores.insert(\"Ferris\", 99);</code>",
        starter: "use std::collections::HashMap;\nfn main() {\n    let mut scores = HashMap::new();\n    // Вставь Ferris -> 99:\n    \n    println!(\"{}\", scores[\"Ferris\"]);\n}",
        expectedStdout: "99",
        requiredTokens: ["insert(", "99"],
        offlineHintCheck: code => /insert\s*\(\s*"Ferris"\s*,\s*99\s*\)/.test(code)
      }
    ]
  },
  {
    id: 7,
    badge: "LVL 7",
    title: "Умные указатели Box и Потоки",
    subtitle: "Box<T> (кладём в кучу Heap), thread::spawn(move || ...) и join()",
    story: "В обычных языках два потока могут одновременно поменять одну переменную и всё сломать. В Rust компилятор проверяет потоки заранее — с помощью move и join()!",
    video: {
      title: "🎬 Box в куче Heap и безопасные потоки move || + join()",
      duration: "01:25",
      scenes: [
        {
          badge: "1. Box<T>",
          title: "На стеке ярлык-указатель, в куче — само значение",
          narration: "Обычно i32 лежит в стеке. Если обернуть его в Box::new(42), само число 42 переедет на склад в кучу Heap, а на стеке останется лёгкий указатель-адрес. При этом с Box можно печатать и работать почти как с обычным числом!",
          memory: [
            { label: "Stack: b", value: "адрес → Heap", kind: "ref", note: "Лёгкий указатель" },
            { label: "Heap", value: "42", kind: "heap", note: "Данные в куче" }
          ],
          codeLines: [
            "let b = Box::new(42);",
            "println!(\"Box: {}\", b);"
          ],
          activeLine: 0,
          terminal: "Box: 42"
        },
        {
          badge: "2. Поток + move ||",
          title: "Переносим данные внутрь потока и ждём join()",
          narration: "Когда мы запускаем второй поток thread::spawn, главный поток может закончиться раньше и удалить строку msg! Поэтому пишем слово move || — поток забирает msg себе целиком. А в конце вызываем handle.join().unwrap(), чтобы главный поток честно дождался результата!",
          memory: [
            { label: "Главный поток", value: "ждёт join()", kind: "stack", note: "Не закроется рано" },
            { label: "Дочерний поток", value: "владеет msg", kind: "ok", note: "move || перенёс msg" }
          ],
          codeLines: [
            "let msg = String::from(\"Thread Done!\");",
            "let handle = thread::spawn(move || {",
            "    println!(\"{}\", msg);",
            "});",
            "handle.join().unwrap();"
          ],
          activeLine: 1,
          terminal: "Thread Done!"
        },
        {
          badge: "3. Частая ошибка",
          title: "Забыл слово move или не дождался join()",
          narration: "Без слова move поток пытается лишь подглядывать за переменной извне, и компилятор кричит: «А вдруг main умрёт раньше? Забери переменную через move!»",
          memory: [],
          codeLines: [
            "thread::spawn(move || { println!(\"{}\", msg); });",
            "handle.join().unwrap();"
          ],
          activeLine: 0,
          terminal: "Thread Done!",
          mistakeBox: {
            bad: "thread::spawn(|| { println!(\"{}\", msg); }); // ❌ may outlive borrowed value msg",
            good: "thread::spawn(move || { println!(\"{}\", msg); }); // ✅ move передал владение потоку",
            why: "Поток может жить дольше функции, поэтому должен владеть своими данными."
          }
        }
      ]
    },
    theory: [
      {
        heading: "1. Простыми словами: Box<T> (куча Heap)",
        text: "<b>💡 Аналогия:</b> <mark class=\"hl-rust\">let b = Box::new(42);</mark> кладёт само число на большой склад (в кучу <code>Heap</code>), а в переменной <code>b</code> хранит компактный адрес. Удобно для больших данных и рекурсии."
      },
      {
        heading: "2. Потоки: move || и handle.join()",
        text: "<b>🧩 Лёгкий пример:</b><br>1) <code>thread::spawn(move || { ... })</code> — слово <mark class=\"hl-warn\">move</mark> отдаёт переменную внутрь нового потока (чтобы не возникло гонки данных).<br>2) <code>handle.join().unwrap();</code> — заставляет главный поток подождать, пока дочерний всё допечатает!"
      }
    ],
    trace: {
      title: "Поток + move || в действии",
      lines: [
        "use std::thread;",
        "fn main() {",
        "    let msg = String::from(\"Worker OK\");",
        "    let handle = thread::spawn(move || {",
        "        println!(\"{}\", msg);",
        "    });",
        "    handle.join().unwrap();",
        "}"
      ],
      steps: [
        { line: 2, state: "msg создан в main", out: "", note: "Строка в главном потоке." },
        { line: 3, state: "move || перенёс msg", out: "", note: "Поток забрал msg целиком — гонки данных невозможны!" },
        { line: 4, state: "Второй поток печатает", out: "Worker OK", note: "Отработка в фоне." },
        { line: 6, state: "join() дождался конца", out: "", note: "Главный поток дождался завершения дочернего." }
      ]
    },
    tasks: [
      {
        id: "l7_t1",
        xp: 165,
        title: "Миссия 7.1: Box::new в куче",
        prompt: "Положи число <code>42</code> в <code>Box::new(42)</code> и выведи: <code>Box: 42</code>",
        hint: "<code>let b = Box::new(42);</code>",
        starter: "fn main() {\n    let b = Box::new(0);\n    println!(\"Box: {}\", b);\n}",
        expectedStdout: "Box: 42",
        requiredTokens: ["Box::new(42)"],
        offlineHintCheck: code => /Box::new\s*\(\s*42\s*\)/.test(code)
      },
      {
        id: "l7_t2",
        xp: 175,
        title: "Миссия 7.2: Поток с move || и join()",
        prompt: "Передай <code>msg</code> внутрь потока с <code>move ||</code> и дождись конца через <code>handle.join().unwrap();</code>. Вывод: <code>Thread Done!</code>",
        hint: "<code>thread::spawn(move || { ... })</code> и внизу <code>handle.join().unwrap();</code>",
        starter: "use std::thread;\nfn main() {\n    let msg = String::from(\"Thread Done!\");\n    let handle = thread::spawn(|| {\n        println!(\"{}\", msg);\n    });\n    // Дождись потока:\n    \n}",
        expectedStdout: "Thread Done!",
        requiredTokens: ["move", ".join()"],
        offlineHintCheck: code => /move\s*\|\|/.test(code) && /handle\.join\s*\(\s*\)/.test(code)
      }
    ]
  },
  {
    id: 8,
    badge: "LVL 8",
    title: "Экосистема: Топ-Библиотеки и Фреймворки",
    subtitle: "На чём реально пишут сайты, игры, CLI и приложения на Rust (Crates)",
    story: "Язык Rust — как швейцарский нож, а готовые библиотеки (крейты) на crates.io — как турбо-насадки. Подключаешь в Cargo.toml за 2 секунды и строишь веб, UI или игры!",
    video: {
      title: "🎬 Что такое Crates, Cargo.toml и как устроен роутер Axum",
      duration: "01:15",
      scenes: [
        {
          badge: "1. Аналогия Crates",
          title: "crates.io — магазин готовых кирпичиков",
          narration: "Зачем писать парсер JSON или веб-сервер с нуля? В файле Cargo.toml (или на вкладке «ПК/Крейты») пишешь имя библиотеки — например serde или axum — и Cargo сам скачает и соберёт её!",
          memory: [
            { label: "Cargo.toml", value: "axum = \"0.7\"", kind: "ref", note: "Список крейтов" },
            { label: "crates.io", value: "⬇ Tokio, Serde", kind: "ok", note: "Качаются сами" }
          ],
          codeLines: [
            "// [dependencies] в Cargo.toml:",
            "// tokio = { version = \"1\", features = [\"full\"] }",
            "// axum = \"0.7\""
          ],
          activeLine: 2,
          terminal: ""
        },
        {
          badge: "2. Пример роутинга",
          title: "Как сервер выбирает ответ через match",
          narration: "В веб-фреймворке Axum или Actix запрос приходит со строкой пути — например \"/api/ping\". Мы проверяем её обычным match: если путь совпал — отдаём \"200 OK\", иначе _ => \"404 Not Found\". Просто и сверхбыстро!",
          memory: [
            { label: "path", value: "\"/api/ping\"", kind: "stack", note: "Входящий URL" },
            { label: "Ответ match", value: "\"200 OK\" ✅", kind: "ok", note: "Статус-строка" }
          ],
          codeLines: [
            "fn route(path: &str) -> &'static str {",
            "    match path {",
            "        \"/api/ping\" => \"200 OK\",",
            "        _ => \"404 Not Found\",",
            "    }",
            "}"
          ],
          activeLine: 2,
          terminal: "200 OK"
        }
      ]
    },
    theory: [
      {
        heading: "1. Простыми словами: Библиотеки (Crates) и Cargo.toml",
        text: "<b>💡 Аналогия:</b> Стандартная библиотека <code>std</code> лёгкая и быстрая, а всё остальное (веб-серверы, JSON, игры, UI) лежит на <b>crates.io</b>. В <mark class=\"hl-rust\">Cargo.toml</mark> (или в 1 клик во вкладке <b>«🖥 ПК/Крейты»</b>) подключаются готовые модули."
      },
      {
        heading: "2. 🧩 Лёгкий пример веб-роута",
        text: "Большинство веб-роутеров (Axum, Actix) сводятся к простому сопоставлению пути: <code>match path { \"/api/ping\" => \"200 OK\", _ => \"404 Not Found\" }</code>. Ветка <code>_</code> ловит все остальные неизвестные адреса!"
      }
    ],
    trace: {
      title: "Как веб-роутер разбирает путь через match",
      lines: [
        "fn route(path: &str) -> &'static str {",
        "    match path {",
        "        \"/api/ping\" => \"200 OK\",",
        "        _ => \"404 Not Found\",",
        "    }",
        "}",
        "fn main() { println!(\"{}\", route(\"/api/ping\")); }"
      ],
      steps: [
        { line: 6, state: "Запрос /api/ping", out: "", note: "Вызываем route с адресом \"/api/ping\"." },
        { line: 2, state: "Совпадение ветки 1", out: "", note: "Путь подошёл! Возвращаем \"200 OK\" (без ;!)." },
        { line: 6, state: "Печать ответа", out: "200 OK", note: "Клиент получил статус 200 OK." }
      ]
    },
    cards: [
      {
        cat: "🌐 Веб-бэкенд и Async",
        items: [
          { name: "Tokio", desc: "Асинхронный движок №1 (async/await, миллионы сокетов, основа почти всего веба)." },
          { name: "Axum", desc: "Модный, чистый веб-фреймворк от авторов Tokio: типобезопасные роуты и JSON." },
          { name: "Actix-web", desc: "Один из самых быстрых веб-фреймворков в мире по бенчмаркам." },
          { name: "Serde + serde_json", desc: "Король сериализации: превращает struct в JSON и обратно за макрос #[derive(Serialize)]." },
          { name: "Reqwest / SQLx", desc: "Удобнейший HTTP-клиент (reqwest) и проверка SQL-запросов прямо при компиляции (SQLx)." }
        ]
      },
      {
        cat: "📱 UI, Десктоп, Android и WASM",
        items: [
          { name: "Tauri 2.0", desc: "Замена Electron: веб-фронт + сверхбыстрый Rust-бэкенд (вес ~5 МБ, есть и под Android/iOS!)." },
          { name: "Slint / egui", desc: "Нативные быстрые UI-фреймворки без браузера (egui — для утилит, Slint — для Android/embedded)." },
          { name: "Dioxus / Leptos", desc: "Реактивный фронтенд на Rust в WebAssembly (почти как React/Solid, только быстрее)." },
          { name: "UniFFI / jni", desc: "Мост Rust ↔ Kotlin/Swift от Mozilla — так пишут быстрые движки внутри Android-приложений!" }
        ]
      },
      {
        cat: "🎮 Игры и CLI / Системный код",
        items: [
          { name: "Bevy", desc: "Популярный современный 2D/3D игровой движок на ECS-архитектуре." },
          { name: "Clap + Ratatui", desc: "Clap делает идеальные CLI-команды, Ratatui рисует красивые терминальные дашборды." },
          { name: "Rayon", desc: "Замени .iter() на .par_iter() — и задача сама распараллелится на все ядра CPU!" },
          { name: "Легендарные проги на Rust", desc: "ripgrep (поиск), Zed (IDE), Alacritty (терминал), Ruff (линтер Python x100 быстрее), Polars." }
        ]
      }
    ],
    tasks: [
      {
        id: "l8_t1",
        xp: 160,
        title: "Миссия 8.1: Паттерн как в Serde/Axum",
        prompt: "В вебе (Axum) обработчики часто возвращают строку статуса из <code>match</code>. Поправь код так, чтобы для пути <code>\"/api/ping\"</code> вывелось: <code>200 OK</code>",
        hint: "<code>\"/api/ping\" => \"200 OK\",</code>",
        starter: "fn route(path: &str) -> &'static str {\n    match path {\n        \"/api/ping\" => \"?\",\n        _ => \"404 Not Found\",\n    }\n}\nfn main() { println!(\"{}\", route(\"/api/ping\")); }",
        expectedStdout: "200 OK",
        requiredTokens: ["\"200 OK\""],
        offlineHintCheck: code => /"200 OK"/.test(code)
      }
    ]
  },
  {
    id: 9,
    badge: "LVL 9",
    title: "IDE, Плагины и Toolchain на ПК",
    subtitle: "Настраиваем рабочее место на компьютере + Финальный Босс курса",
    story: "Финальный отсек! С правильными плагинами редактор сам подскажет типы, подсветит Borrow Checker и похвалит через clippy. А впереди — Босс-миссия на весь пройденный материал!",
    video: {
      title: "🎬 Инструменты на ПК (cargo check/clippy) и разбор Босс-миссии",
      duration: "01:20",
      scenes: [
        {
          badge: "1. Команды Cargo",
          title: "4 главные команды разработчика",
          narration: "На компьютере почти всё делает одна программа — cargo. cargo check за секунду проверяет код на ошибки, cargo run запускает проект, cargo fmt красиво выравнивает отступы, а cargo clippy даёт советы как опытный сеньор!",
          memory: [
            { label: "cargo check", value: "Быстрая проверка", kind: "ok", note: "Без сборки exe" },
            { label: "cargo clippy", value: "Умный советник", kind: "ref", note: "Чистый код" },
            { label: "cargo fmt", value: "Авто-красота", kind: "stack", note: "Ровные скобки" }
          ],
          codeLines: [
            "cargo new my_app",
            "cargo check",
            "cargo clippy",
            "cargo run"
          ],
          activeLine: 1,
          terminal: "Finished `dev` profile"
        },
        {
          badge: "2. Разбор Босса",
          title: "Проверяем вектор проверок .iter().all(...)",
          narration: "В финальной миссии есть вектор checks = vec![true, true, true]. Метод .iter().all(|&x| x) возвращает true, только если ВСЕ датчики дали true. Тогда возвращаем Ok(\"LAUNCHED!\") — и ракета взлетает!",
          memory: [
            { label: "checks", value: "[true, true, true]", kind: "stack", note: "Все true" },
            { label: ".all(|&x| x)", value: "true → Ok(\"LAUNCHED!\")", kind: "ok", note: "Успешный старт!" }
          ],
          codeLines: [
            "if checks.iter().all(|&x| x) {",
            "    Ok(\"LAUNCHED!\")",
            "} else {",
            "    Err(\"ABORT\")",
            "}"
          ],
          activeLine: 1,
          terminal: "Ok(\"LAUNCHED!\")"
        }
      ]
    },
    theory: [
      {
        heading: "1. Простыми словами: Toolchain (rustup + cargo)",
        text: "<b>💡 Что ставить на ПК:</b> Один установщик <mark class=\"hl-rust\">rustup</mark> (во вкладке <b>«🖥 ПК/Крейты»</b> ставится в 1 клик!).<br>• <code>cargo new app</code> — создать проект<br>• <code>cargo check</code> — молниеносная проверка ошибок<br>• <mark class=\"hl-tip\">cargo clippy</mark> — подсказки как сделать код чище<br>• <code>cargo fmt</code> — автоформатирование."
      },
      {
        heading: "2. 🧩 Как пройти Босс-миссию 9.1",
        text: "Функция <code>launch</code> возвращает <code>Result</code>. Метод <code>checks.iter().all(|&amp;x| x)</code> проверяет, что все элементы равны <code>true</code>. В ветке <code>if</code> просто верни <mark class=\"hl-tip\">Ok(\"LAUNCHED!\")</mark> (без <code>;</code> в конце!)."
      }
    ],
    trace: {
      title: "Логика Босс-миссии: проверка всех датчиков",
      lines: [
        "fn launch(checks: Vec<bool>) -> Result<&'static str, &'static str> {",
        "    if checks.iter().all(|&x| x) {",
        "        Ok(\"LAUNCHED!\")",
        "    } else {",
        "        Err(\"ABORT\")",
        "    }",
        "}"
      ],
      steps: [
        { line: 1, state: "checks = [true, true, true]", out: "", note: ".all(|&x| x) проверил каждый элемент — все true!" },
        { line: 2, state: "Возврат Ok(\"LAUNCHED!\")", out: "Ok(\"LAUNCHED!\")", note: "Нет ; — результат пошёл наружу!" }
      ]
    },
    cards: [
      {
        cat: "💻 Лучшие IDE и что докачать",
        items: [
          { name: "VS Code + rust-analyzer", desc: "Главный must-have! Сам дописывает типы серым текстом (Inlay Hints), переходит в исходники крейтов и подсвечивает Borrow Checker." },
          { name: "Error Lens (в VS Code)", desc: "Показывает текст ошибки компилятора прямо справа в строке кода красным — экономит тонну времени!" },
          { name: "Even Better TOML + CodeLLDB", desc: "Подсветка и автодополнение Cargo.toml + полноценный пошаговый отладчик с брейкпоинтами." },
          { name: "JetBrains RustRover", desc: "Мощная готовая IDE «всё из коробки» (бесплатна для личного/учебного использования)." },
          { name: "Zed Editor", desc: "Сверхлёгкая IDE на 120 FPS, написанная на самом Rust со встроенным ИИ и rust-analyzer из коробки." }
        ]
      }
    ],
    tasks: [
      {
        id: "l9_boss",
        xp: 250,
        title: "БОСС-МИССИЯ 9.1: Реактор Cargo Bay",
        prompt: "Финал курса! Собери функцию <code>launch</code>: пройди по вектору <code>checks = vec![true, true, true]</code> и если все <code>true</code>, верни <code>Ok(\"LAUNCHED!\")</code>. Вывод: <code>Ok(\"LAUNCHED!\")</code>",
        hint: "<code>if checks.iter().all(|&x| x) { Ok(\"LAUNCHED!\") } else { Err(\"ABORT\") }</code>",
        starter: "fn launch(checks: Vec<bool>) -> Result<&'static str, &'static str> {\n    if checks.iter().all(|&x| x) {\n        // Замени Err на успешный вариант со строкой \"LAUNCHED!\":\n        Err(\"WAIT\")\n    } else {\n        Err(\"ABORT\")\n    }\n}\nfn main() {\n    println!(\"{:?}\", launch(vec![true, true, true]));\n}",
        expectedStdout: "Ok(\"LAUNCHED!\")",
        requiredTokens: ["Ok(\"LAUNCHED!\")"],
        offlineHintCheck: code => /Ok\s*\(\s*"LAUNCHED!"\s*\)/.test(code)
      }
    ]
  }
];

window.RUST_SANDBOX_PRESETS = [
  {
    name: "Привет, Rust!",
    code: "fn main() {\n    let dev = \"PC / Android\";\n    println!(\"Привет с {}! 🦀\", dev);\n}"
  },
  {
    name: "Ownership &mut",
    code: "fn boost(s: &mut String) {\n    s.push_str(\" + Turbo\");\n}\nfn main() {\n    let mut engine = String::from(\"Ferris\");\n    boost(&mut engine);\n    println!(\"{}\", engine);\n}"
  },
  {
    name: "Итераторы Vec",
    code: "fn main() {\n    let sum: i32 = (1..=10).filter(|x| x % 2 == 0).map(|x| x * x).sum();\n    println!(\"Сумма квадратов чётных: {}\", sum);\n}"
  },
  {
    name: "Trait + Struct",
    code: "trait Greet { fn hi(&self) -> String; }\nstruct Crab(&'static str);\nimpl Greet for Crab {\n    fn hi(&self) -> String { format!(\"Краб {} на связи!\", self.0) }\n}\nfn main() { println!(\"{}\", Crab(\"Ferris\").hi()); }"
  }
];
