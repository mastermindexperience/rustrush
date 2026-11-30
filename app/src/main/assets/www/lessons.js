window.RUST_LEVELS = [
  {
    id: 0,
    badge: "LVL 0",
    title: "Пробуждение на Cargo Bay",
    subtitle: "fn main(), зачем (), {}, {:?}, кавычки \"\" и точка с запятой ';'",
    story: "Краб Ferris-01 очнулся на обесточенной станции Cargo Bay. Начни с самых базовых кирпичиков Rust — без лишней магии и путаницы!",
    theory: [
      {
        heading: "1. Точка входа fn main() { ... }",
        text: "Любая программа начинается с <mark class=\"hl-rust\">fn main() { ... }</mark>. Круглые скобки <code>()</code> после имени функции обязательны (тут были бы параметры, сейчас их нет — как <code>main(...)</code> в Java), а внутри фигурных <code>{ ... }</code> пишется код. Каждая обычная команда заканчивается точкой с запятой <code>;</code>."
      },
      {
        heading: "2. Вывод простого текста: println!(\"...\");",
        text: "Чтобы напечатать готовую строку, пишем <mark class=\"hl-tip\">println!(\"Привет!\");</mark>. Знак <code>!</code> означает макрос, <code>(...)</code> передаёт ему текст, а <code>\"...\"</code> — сама строка. <b>Важно:</b> если ты просто печатаешь текст без переменных, никаких <code>{}</code> внутри кавычек писать <b>не нужно</b>!"
      },
      {
        heading: "3. Когда нужны {} и {:?}",
        text: "<mark class=\"hl-warn\">{}</mark> внутри строки — это «окошко», куда подставляется переменная: <code>println!(\"Корабль: {}\", ship);</code>. А <mark class=\"hl-tip\">{:?}</mark> (режим отладки Debug) нужен для структур и массивов вроде <code>[1, 2, 3]</code>, потому что обычные <code>{}</code> не умеют печатать целый массив."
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
    title: "Бетон и Пластилин: let, mut, Shadowing и Наборы",
    subtitle: "Неизменяемость по умолчанию, перезапись имени, кортежи () и массивы []",
    story: "В Java переменные меняются свободно, пока не напишешь final. В Rust наоборот: по умолчанию всё как бетон — чтобы случайно не сломать данные в чужом потоке!",
    theory: [
      {
        heading: "1. let — бетон (как final), let mut — пластилин",
        text: "<mark class=\"hl-rust\">let hp = 100;</mark> изменить нельзя. Нужна изменяемая переменная — явно допиши слово <mark class=\"hl-warn\">mut</mark>: <code>let mut hp = 100;</code>. Это сразу видно при чтении кода."
      },
      {
        heading: "2. Shadowing (перекрытие let x = ...)",
        text: "Зачем писать повторный <mark class=\"hl-tip\">let x = ...;</mark> вместо <code>mut</code>? Чтобы не придумывать имена вроде <code>fuel_str</code> и <code>fuel_num</code> — новая переменная с тем же именем может даже <b>сменить тип</b> (из строки в число) и остаться неизменяемой!"
      },
      {
        heading: "3. Кортеж (Tuple) и Массив [T; N]",
        text: "Зачем круглые скобки в <mark class=\"hl-rust\">let info = (42, true);</mark>? Это <b>кортеж</b> — он склеивает значения <b>разных типов</b>, достаются они через точку: <code>info.0</code>, <code>info.1</code>. А квадратные <code>[10, 20, 30]</code> — это <b>массив</b> одного типа, индексы как обычно: <code>arr[0]</code>."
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
    story: "В Rust условия <code>if</code> и циклы <code>for</code> пишутся без круглых скобок <code>()</code>, зато умеют сами возвращать готовое значение прямо в переменную!",
    theory: [
      {
        heading: "1. Почему у последней строки нет ';'",
        text: "В <mark class=\"hl-rust\">fn sq(x: i32) -> i32 { x * x }</mark> последняя строка без точки с запятой — это <b>возвращаемый результат</b> (как <code>return x * x;</code> в Java). Поставишь <mark class=\"hl-warn\">;</mark> — результат выбросится и вернётся «пустой тип» <code>()</code> (аналог <code>void</code>)."
      },
      {
        heading: "2. if и while — БЕЗ круглых скобок ()!",
        text: "В отличие от Java (<code>if (ok)</code>), в Rust вокруг условия скобки <b>НЕ нужны</b>: <mark class=\"hl-tip\">if ok { \"UP\" } else { \"DOWN\" }</mark>. Более того, <code>if</code> заменяет тернарник <code>? :</code> — его можно присвоить в <code>let</code>! А цикл <mark class=\"hl-rust\">loop { ... break val; }</mark> возвращает найденное через <code>break</code>."
      },
      {
        heading: "3. Цикл for и диапазон 1..=5",
        text: "<code>for i in 1..5</code> пройдёт 1, 2, 3, 4 (тоже без <code>()</code>!). Добавь равно <mark class=\"hl-tip\">1..=5</mark>, чтобы включить и пятёрку."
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
    subtitle: "Move vs Copy, ссылки &T / &mut T (заимствование) и срезы &s[0..4]",
    story: "В Java память убирает Garbage Collector с паузами. В Rust память освобождается мгновенно и сама — за счёт правила «у каждого объекта в куче только один владелец».",
    theory: [
      {
        heading: "1. Move — переезд владельца",
        text: "Тяжёлые типы в куче (<code>String</code>, <code>Vec</code>) при передаче <mark class=\"hl-warn\">переезжают (Move)</mark>: старая переменная закрывается, чтобы память не удалилась дважды. Простые числа (<code>i32</code>) копируются автоматически (<code>Copy</code>)."
      },
      {
        heading: "2. Ссылки &T и &mut T (одолжить, не отдавая)",
        text: "Чтобы дать почитать строку не теряя её — пишем <mark class=\"hl-tip\">&amp;T</mark> (читателей сколько угодно). Чтобы функция могла <b>изменить</b> чужую переменную — передаём изменяемую ссылку <mark class=\"hl-rust\">&amp;mut T</mark> (и разыменовываем через <code>*x</code>, если меняем число)."
      },
      {
        heading: "3. Срезы (Slices) &word[0..4]",
        text: "Срез <mark class=\"hl-tip\">&amp;s[0..4]</mark> — это лёгкое «окно» в кусок строки или массива без копирования лишних байтов."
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
    subtitle: "Почему в Rust нет NullPointerException и try/catch",
    story: "В Java главная головная боль — неожиданный <code>null</code> и исключения. В Rust «пустота» и «ошибка» — это обычные значения <code>Option</code> и <code>Result</code>, которые компилятор заставляет обработать заранее!",
    theory: [
      {
        heading: "1. Option<T> вместо null",
        text: "Если значения может не быть — это <code>Option&lt;T&gt;</code>: либо <mark class=\"hl-tip\">Some(x)</mark>, либо <mark class=\"hl-warn\">None</mark>. Быстро достать с запасным значением можно через <code>.unwrap_or(0)</code> или разобрать через <code>match</code>."
      },
      {
        heading: "2. Result<T, E> — успех или ошибка",
        text: "Если операция может упасть (файл, сеть) — она возвращает <mark class=\"hl-rust\">Ok(val)</mark> или <mark class=\"hl-warn\">Err(e)</mark>. Раскрываем в <code>match</code> по веткам (в каждом <code>println!</code> нужно не забыть передать переменную, если есть <code>{}</code>!)."
      },
      {
        heading: "3. Оператор ? — выход при ошибке за 1 символ",
        text: "Знак вопроса в <mark class=\"hl-rust\">let v = step()?;</mark> сам распакует <code>Ok(v)</code> или мгновенно вернёт <code>Err</code> из функции наверх."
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
    subtitle: "Чистое ООП без наследования: struct, impl и общие интерфейсы",
    story: "В Rust нет классов и запутанных цепочек наследования как в Java. Вместо них: <code>struct</code> (данные) + <code>impl</code> (методы) + <code>trait</code> (контракт, как interface).",
    theory: [
      {
        heading: "1. struct + #[derive(Debug)]",
        text: "Чтобы напечатать свою структуру через <code>{:?}</code>, достаточно повесить сверху <mark class=\"hl-tip\">#[derive(Debug)]</mark> — компилятор сам сгенерирует код печати."
      },
      {
        heading: "2. impl и Трейты (как interface в Java)",
        text: "<mark class=\"hl-rust\">trait Pilot { fn fly(&self); }</mark> задаёт правило. Любой <code>struct</code> реализует этот контракт блоком <code>impl Pilot for Drone</code>."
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
    subtitle: "Vec, HashMap и конвейеры .iter().filter().map()",
    story: "В Rust цепочки итераторов не тормозят! Компилятор разворачивает <code>.iter().filter().map()</code> в такой же быстрый машинный код, как ручной цикл.",
    theory: [
      {
        heading: "1. Vec<T> и HashMap<K, V>",
        text: "<mark class=\"hl-rust\">let mut v = vec![1, 2, 3];</mark> — динамический список (как <code>ArrayList</code>). <mark class=\"hl-tip\">HashMap</mark> — словарь ключ-значение."
      },
      {
        heading: "2. Замыкания |x| вместо (x) ->",
        text: "Анонимная функция в Rust пишется в палочках: <mark class=\"hl-warn\">|x| x * 2</mark>. Её сразу удобно передавать в <code>.filter(...)</code>, <code>.map(...)</code> и <code>.sum()</code>."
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
    subtitle: "Box<T> (куча), thread::spawn(move || ...) и join()",
    story: "В C++ многопоточность — минное поле гонок данных. В Rust гонку данных невозможно даже скомпилировать: компилятор проверяет потоки ещё до запуска!",
    theory: [
      {
        heading: "1. Box<T> — положить значение в кучу (Heap)",
        text: "<mark class=\"hl-rust\">let b = Box::new(42);</mark> кладёт данные в кучу, а на стеке держит лёгкий указатель. Это нужно для больших объектов, рекурсивных структур и трейтов."
      },
      {
        heading: "2. Потоки: thread::spawn(move || ...)",
        text: "Поток запускается за 1 строку с <code>move || { ... }</code> (<code>move</code> переносит переменные внутрь потока) и дожидается завершения через <mark class=\"hl-warn\">handle.join().unwrap();</mark>."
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
    subtitle: "На чём реально пишут сайты, игры, CLI, мобильные либы и приложения на Rust",
    story: "Сам язык — это база, а вся мощь Rust живёт на <b>crates.io</b>! Здесь собраны лучшие проверенные библиотеки (крейты), ради которых разработчики переходят на Rust.",
    theory: [
      {
        heading: "Главное о библиотеках (Crates)",
        text: "В отличие от Python, в Rust лёгкая стандартная библиотека (<code>std</code>), зато в файле <mark class=\"hl-rust\">Cargo.toml</mark> (или через вкладку <b>«🖥 ПК/Крейты»</b>) за секунду подключаются топовые промышленные крейты."
      }
    ],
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
    subtitle: "Как настроить рабочее место на компьютере как профи",
    story: "Финальный отсек: настраиваем рабочий ПК! Правильные плагины в IDE делают Rust в 10 раз проще, потому что сразу рисуют типы, подсказывают <code>mut</code> и чинят ошибки на лету.",
    theory: [
      {
        heading: "1. Базовый Toolchain: rustup + cargo",
        text: "На ПК ставится один установщик с <mark class=\"hl-rust\">rustup.rs</mark> (или в 1 клик на вкладке <b>«🖥 ПК/Крейты»</b>). Главные команды: <code>cargo new app</code>, <code>cargo check</code> (мгновенная проверка типов), <mark class=\"hl-tip\">cargo clippy</mark> (советник по чистому коду) и <code>cargo fmt</code>."
      }
    ],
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
