window.RUST_LEVELS = [
  {
    id: 0,
    badge: "LVL 0",
    title: "Пробуждение на Cargo Bay",
    subtitle: "fn main(), макрос println!, {} и отладочный {:?}",
    story: "Краб Ferris-01 очнулся на обесточенной станции Cargo Bay. Главный терминал ждёт первую команду на чистом Rust, чтобы запустить питание отсеков!",
    theory: [
      {
        heading: "1. Точка входа fn main()",
        text: "Любая программа начинается с <mark class=\"hl-rust\">fn main() { ... }</mark>. Без неё компилятор <code>rustc</code> даже не поймёт, откуда стартовать."
      },
      {
        heading: "2. Почему println! с восклицательным знаком?",
        text: "Знак <mark class=\"hl-warn\">!</mark> означает <b>макрос</b> — он разворачивается в машинный код ещё на этапе компиляции и проверяет все твои <code>{}</code> заранее! Обычные функции так не умеют."
      },
      {
        heading: "3. Форматирование {} и отладка {:?}",
        text: "<mark class=\"hl-tip\">{}</mark> печатает красиво (Display), а <mark class=\"hl-tip\">{:?}</mark> печатает «технический вид» для отладки (Debug) — например целые массивы <code>[1, 2, 3]</code> или структуры."
      }
    ],
    trace: {
      title: "Как работает println! шаг за шагом",
      lines: [
        "fn main() {",
        "    let ship = \"Cargo-7\";",
        "    let engines = [100, 98];",
        "    println!(\"Корабль: {}\", ship);",
        "    println!(\"Двигатели: {:?}\", engines);",
        "}"
      ],
      steps: [
        { line: 0, state: "Старт main()", out: "", note: "Вход в главную функцию программы." },
        { line: 1, state: "ship = \"Cargo-7\"", out: "", note: "В стек кладётся ссылка &str на строку." },
        { line: 2, state: "engines = [100, 98]", out: "", note: "Фиксированный массив из 2 чисел на стеке." },
        { line: 3, state: "Display {}", out: "Корабль: Cargo-7", note: "Макрос подставляет ship вместо {}." },
        { line: 4, state: "Debug {:?}", out: "Двигатели: [100, 98]", note: "{:?} умеет распечатать целый массив целиком!" }
      ]
    },
    tasks: [
      {
        id: "l0_t1",
        xp: 40,
        title: "Миссия 0.1: Сигнал бедствия",
        prompt: "Выведи на экран точную строку: <code>Ferris ready!</code>",
        hint: "<code>println!(\"Ferris ready!\");</code>",
        starter: "fn main() {\n    // Напиши println! ниже:\n    \n}",
        expectedStdout: "Ferris ready!",
        requiredTokens: ["println!", "Ferris ready!"],
        offlineHintCheck: code => /println!\s*\(\s*"Ferris ready!"\s*\)\s*;/.test(code)
      },
      {
        id: "l0_t2",
        xp: 50,
        title: "Миссия 0.2: Два кресла {} и {:?}",
        prompt: "Выведи имя корабля и массив модулей через <code>{}</code> и <code>{:?}</code>: <code>Cargo-7 :: [1, 2, 3]</code>",
        hint: "<code>println!(\"{} :: {:?}\", ship, mods);</code>",
        starter: "fn main() {\n    let ship = \"Cargo-7\";\n    let mods = [1, 2, 3];\n    println!(\"...\", ship, mods);\n}",
        expectedStdout: "Cargo-7 :: [1, 2, 3]",
        requiredTokens: ["println!", "{:?}"],
        offlineHintCheck: code => code.includes("{}") && code.includes("{:?}")
      }
    ]
  },
  {
    id: 1,
    badge: "LVL 1",
    title: "Бетон и Пластилин: let, mut и Типы",
    subtitle: "Неизменяемость по умолчанию, Shadowing, кортежи и массивы",
    story: "В других языках переменные меняют все кому не лень — а потом программа падает ночью в проде. В Rust по умолчанию всё заморожено как бетон!",
    theory: [
      {
        heading: "1. let — бетон, let mut — пластилин",
        text: "<mark class=\"hl-rust\">let hp = 100;</mark> изменить нельзя. Хочешь менять — напиши явно <mark class=\"hl-warn\">let mut hp = 100;</mark>. Это сразу видно читателю кода!"
      },
      {
        heading: "2. Shadowing (затенение имени)",
        text: "Повторный <mark class=\"hl-tip\">let x = x + 1;</mark> создаёт новую переменную поверх старой и даже позволяет <b>сменить тип</b> (из строки в число) без <code>mut</code>!"
      },
      {
        heading: "3. Кортежи (Tuple) и Массивы",
        text: "Кортеж <mark class=\"hl-rust\">let pt = (10, \"OK\");</mark> хранит разные типы и достаётся через <code>pt.0</code>, <code>pt.1</code>. Массив <code>[i32; 3]</code> — всегда одной длины и одного типа."
      }
    ],
    trace: {
      title: "Бетон vs Пластилин + Shadowing",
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
        { line: 3, state: "NEW fuel: &str = \"80% FULL\"", out: "", note: "Shadowing! Старая переменная ушла в тень, тип стал строкой." },
        { line: 4, state: "Печать fuel", out: "80% FULL", note: "Вывелась новая затенённая строка!" }
      ]
    },
    tasks: [
      {
        id: "l1_t1",
        xp: 60,
        title: "Миссия 1.1: Ремонт mut",
        prompt: "Разреши менять <code>power</code> через <code>mut</code> и дотяни до <code>100</code>. Вывод: <code>Power: 100</code>",
        hint: "<code>let mut power = 60;</code> и затем <code>power = 100;</code>",
        starter: "fn main() {\n    let power = 60;\n    power = 100;\n    println!(\"Power: {}\", power);\n}",
        expectedStdout: "Power: 100",
        requiredTokens: ["let mut", "power"],
        offlineHintCheck: code => /let\s+mut\s+power/.test(code)
      },
      {
        id: "l1_t2",
        xp: 70,
        title: "Миссия 1.2: Кортеж телеметрии",
        prompt: "Создай кортеж <code>let info = (42, true);</code> и выведи оба поля: <code>Core 42 active: true</code>",
        hint: "Обращайся через <code>info.0</code> и <code>info.1</code>.",
        starter: "fn main() {\n    let info = (42, true);\n    println!(\"Core {} active: {}\", 0, false);\n}",
        expectedStdout: "Core 42 active: true",
        requiredTokens: ["info.0", "info.1"],
        offlineHintCheck: code => code.includes("info.0") && code.includes("info.1")
      }
    ]
  },
  {
    id: 2,
    badge: "LVL 2",
    title: "Поток управления: if, loop и Функции",
    subtitle: "Выражения без ';', break с возвратом значения и диапазоны",
    story: "В Rust почти всё является <b>выражением</b> (Expression) — то есть возвращает результат! Даже бесконечный цикл <code>loop</code> может вернуть число прямо через <code>break 42;</code>.",
    theory: [
      {
        heading: "1. Магия отсутствия ';'",
        text: "В <mark class=\"hl-rust\">fn sq(x: i32) -> i32 { x * x }</mark> последняя строка без точки с запятой — это <b>return</b>! Поставишь <mark class=\"hl-warn\">;</mark> — вернётся пустота <code>()</code> и компилятор остановит сборку."
      },
      {
        heading: "2. if и loop возвращают значения",
        text: "<mark class=\"hl-tip\">let state = if ok { \"UP\" } else { \"DOWN\" };</mark> — заменяет тернарный <code>? :</code>! А цикл <mark class=\"hl-rust\">loop { ... break val; }</mark> умеет отдавать найденный результат."
      },
      {
        heading: "3. Цикл for и 1..=5",
        text: "<code>1..5</code> — это 1,2,3,4. Добавь равно <mark class=\"hl-tip\">1..=5</mark>, чтобы включить и пятёрку!"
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
        { line: 2, state: "loop круг 1", out: "", note: "Начало цикла, который вернёт значение в res." },
        { line: 3, state: "n = 2 -> 4 -> 6", out: "", note: "Крутимся пока n не станет равно 6." },
        { line: 4, state: "break 60!", out: "", note: "break выбрасывает 60 прямо в переменную res!" },
        { line: 6, state: "res = 60", out: "res = 60", note: "Готово, никакой магии!" }
      ]
    },
    tasks: [
      {
        id: "l2_t1",
        xp: 80,
        title: "Миссия 2.1: Функция без точки с запятой",
        prompt: "Почини функцию <code>triple(x: i32) -> i32</code>, чтобы она возвращала <code>x * 3</code>. Вывод: <code>27</code>",
        hint: "Напиши <code>x * 3</code> без <code>;</code> в конце!",
        starter: "fn triple(x: i32) -> i32 {\n    x * 3;\n}\n\nfn main() {\n    println!(\"{}\", triple(9));\n}",
        expectedStdout: "27",
        requiredTokens: ["x * 3"],
        offlineHintCheck: code => /fn\s+triple[^}]*x\s*\*\s*3\s*\}/.test(code)
      },
      {
        id: "l2_t2",
        xp: 90,
        title: "Миссия 2.2: Сумма диапазона 1..=4",
        prompt: "Посчитай сумму чисел от <code>1</code> до <code>4</code> включительно с помощью <code>for i in 1..=4</code>. Вывод: <code>Sum: 10</code>",
        hint: "<code>for i in 1..=4 { sum += i; }</code>",
        starter: "fn main() {\n    let mut sum = 0;\n    // Напиши цикл for:\n    \n    println!(\"Sum: {}\", sum);\n}",
        expectedStdout: "Sum: 10",
        requiredTokens: ["1..=4", "sum +="],
        offlineHintCheck: code => code.includes("1..=4") && /sum\s*\+=/.test(code)
      }
    ]
  },
  {
    id: 3,
    badge: "LVL 3",
    title: "Великий Охранник Ownership",
    subtitle: "Владение, Move vs Copy, ссылки &T / &mut T и срезы",
    story: "Самый важный уровень во всём Rust! Поняв Ownership, ты поймёшь, почему в Rust не нужен Garbage Collector и при этом не текут байты памяти.",
    theory: [
      {
        heading: "1. Move — переезд владельца",
        text: "Типы в куче (<code>String</code>, <code>Vec</code>) при передаче <mark class=\"hl-warn\">переезжают (Move)</mark>: старая переменная аннулируется. Числа (<code>i32</code>) копируются автоматически (<code>Copy</code>)."
      },
      {
        heading: "2. Ссылки &T и &mut T (Borrowing)",
        text: "Чтобы <b>одолжить</b> данные не отдавая, ставь <mark class=\"hl-tip\">&T</mark> (читателей может быть миллион!). Чтобы поменять чужую переменную — бери эксклюзивный ключ <mark class=\"hl-rust\">&mut T</mark> (только 1 на всё сразу!)."
      },
      {
        heading: "3. Срезы (Slices) &str и &[i32]",
        text: "Срез <mark class=\"hl-tip\">&s[0..4]</mark> — это бесплатное «окно» в часть строки или массива без копирования памяти."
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
        { line: 3, state: "read одолжила &s", out: "Rust", note: "После выхода из read строка вернулась к s!" },
        { line: 4, state: "MOVE: s -> s2 (s мертва!)", out: "", note: "Без & произошло перемещение! К s больше обращаться нельзя." },
        { line: 5, state: "s2 жива!", out: "Rust", note: "s2 напечатала строку и сама освободит память в конце }." }
      ]
    },
    tasks: [
      {
        id: "l3_t1",
        xp: 110,
        title: "Миссия 3.1: Спасти строку ссылкой &",
        prompt: "Функция <code>show(msg: String)</code> «съедает» строку. Сделай так, чтобы она принимала <code>&String</code>, и выведи:<br><code>Msg: Hi</code><br><code>Hi</code>",
        hint: "<code>fn show(msg: &String)</code> и вызов <code>show(&text);</code>",
        starter: "fn show(msg: String) {\n    println!(\"Msg: {}\", msg);\n}\n\nfn main() {\n    let text = String::from(\"Hi\");\n    show(text);\n    println!(\"{}\", text);\n}",
        expectedStdout: "Msg: Hi\nHi",
        requiredTokens: ["&String", "&text"],
        offlineHintCheck: code => /&\s*String/.test(code) && /show\s*\(\s*&text\s*\)/.test(code)
      },
      {
        id: "l3_t2",
        xp: 120,
        title: "Миссия 3.2: Срез первых 4 байт",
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
    story: "В Java/JS главная боль — <code>null</code> и неожиданные исключения. В Rust ошибки и «пустота» — это обычные перечисления <code>enum</code>, которые проверяет сам компилятор!",
    theory: [
      {
        heading: "1. Свой enum с данными внутри",
        text: "<mark class=\"hl-rust\">enum Net { Ok(i32), Err(&'static str) }</mark> — варианты <code>enum</code> в Rust умеют носить внутри любые значения!"
      },
      {
        heading: "2. Option&lt;T&gt; вместо null",
        text: "Либо <mark class=\"hl-tip\">Some(x)</mark>, либо <mark class=\"hl-warn\">None</mark>. Распаковать безопасно помогает <code>match</code>, <code>if let Some(x) = v</code> или <code>.unwrap_or(0)</code>."
      },
      {
        heading: "3. Result&lt;T, E&gt; и оператор ?",
        text: "Для ошибок есть <code>Ok(val)</code> / <code>Err(e)</code>. Знак вопроса <mark class=\"hl-rust\">let v = step()?;</mark> сам достанет значение при успехе или сразу выйдет из функции с ошибкой!"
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
        { line: 4, state: "Вызов parse_lvl(true)", out: "", note: "Получаем Ok(42), оператор ? мгновенно достаёт 42!" },
        { line: 5, state: "x = 42 -> Ok(50)", out: "Ok(50)", note: "Если бы было Err, функция сразу бы вернула ошибку." }
      ]
    },
    tasks: [
      {
        id: "l4_t1",
        xp: 120,
        title: "Миссия 4.1: Вскрытие Result через match",
        prompt: "Обработай <code>res</code> в <code>match</code>: при <code>Ok(v)</code> выведи <code>OK: 200</code>, при <code>Err(e)</code> — <code>ERR: {}</code>.",
        hint: "<code>Ok(v) => println!(\"OK: {}\", v),</code>",
        starter: "fn main() {\n    let res: Result<i32, &str> = Ok(200);\n    match res {\n        Ok(v) => println!(\"...\"),\n        Err(e) => println!(\"ERR: {}\", e),\n    }\n}",
        expectedStdout: "OK: 200",
        requiredTokens: ["Ok(v)", "OK: {}"],
        offlineHintCheck: code => /OK:\s*\{\}/.test(code)
      },
      {
        id: "l4_t2",
        xp: 130,
        title: "Миссия 4.2: Оператор ? в деле",
        prompt: "Добавь <code>?</code> к вызову <code>get_code()</code> в функции <code>boot()</code>, чтобы напечаталось: <code>Ok(10)</code>",
        hint: "<code>let c = get_code()?;</code>",
        starter: "fn get_code() -> Result<i32, &'static str> { Ok(5) }\nfn boot() -> Result<i32, &'static str> {\n    let c = get_code(); // поставь ? в конце\n    Ok(c * 2)\n}\nfn main() { println!(\"{:?}\", boot()); }",
        expectedStdout: "Ok(10)",
        requiredTokens: ["get_code()?"],
        offlineHintCheck: code => /get_code\s*\(\s*\)\s*\?/.test(code)
      }
    ]
  },
  {
    id: 5,
    badge: "LVL 5",
    title: "Структуры, Traits и Дженерики",
    subtitle: "Чистое ООП без наследования: struct, impl и общие интерфейсы",
    story: "В Rust нет классов и запутанных деревьев наследования. Вместо них: <code>struct</code> (данные) + <code>impl</code> (методы) + <code>trait</code> (контракты поведения, как интерфейсы).",
    theory: [
      {
        heading: "1. #[derive(Debug, Clone)]",
        text: "Одна строка сверху <mark class=\"hl-tip\">#[derive(Debug)]</mark> автоматически генерирует код для печати всей структуры через <code>{:?}</code>!"
      },
      {
        heading: "2. Трейты (Traits) — суперсила Rust",
        text: "<mark class=\"hl-rust\">trait Pilot { fn fly(&self); }</mark> задаёт правило. Любой <code>struct</code> может реализовать этот трейт через <code>impl Pilot for Drone</code>."
      },
      {
        heading: "3. Дженерики &lt;T&gt;",
        text: "<code>fn first&lt;T&gt;(a: T, b: T) -> T</code> работает для любого типа и компилируется в быстрый специализированный код (Zero-Cost Abstraction!)."
      }
    ],
    trace: {
      title: "Как Trait связывает разные структуры",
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
        { line: 2, state: "impl Ping for Rover", out: "", note: "Научили структуру Rover отвечать PONG." },
        { line: 5, state: "Rover.ping()", out: "PONG", note: "Прямой статический вызов без накладных расходов!" }
      ]
    },
    tasks: [
      {
        id: "l5_t1",
        xp: 140,
        title: "Миссия 5.1: Собери трейт Alert",
        prompt: "Реализуй трейт <code>Alert</code> для структуры <code>Sensor</code>, чтобы <code>s.beep()</code> вернул <code>\"BEEP!\"</code> и вывел: <code>BEEP!</code>",
        hint: "Внутри <code>impl Alert for Sensor</code> верни <code>\"BEEP!\"</code>.",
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
    title: "Коллекции, Замыкания и Итераторы",
    subtitle: "Vec, HashMap и скоростные конвейеры .iter().filter().map()",
    story: "В Rust цепочки итераторов не тормозят! Компилятор разворачивает <code>.iter().filter().map()</code> в такой же быстрый машинный код, как ручной цикл на C.",
    theory: [
      {
        heading: "1. Vec&lt;T&gt; и HashMap&lt;K, V&gt;",
        text: "<mark class=\"hl-rust\">let mut v = vec![1, 2, 3];</mark> — динамический список. Для словаря ключ-значение импортируют <mark class=\"hl-tip\">use std::collections::HashMap;</mark>."
      },
      {
        heading: "2. Замыкания |x| и Итераторы",
        text: "Анонимная функция в Rust пишется в вертикальных палочках: <mark class=\"hl-warn\">|x| x * 2</mark>. Вместе с <code>.filter()</code>, <code>.map()</code> и <code>.sum()</code> или <code>.collect()</code> код становится компактным и красивым."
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
        { line: 3, state: "filter: [2, 4]", out: "", note: "Оставили только чётные числа." },
        { line: 4, state: "map: [20, 40]", out: "", note: "Умножили каждое на 10." },
        { line: 6, state: "Печать Vec", out: "[20, 40]", note: "collect() собрал итог в новый Vec!" }
      ]
    },
    tasks: [
      {
        id: "l6_t1",
        xp: 150,
        title: "Миссия 6.1: Сумма через .map().sum()",
        prompt: "Умножь каждый элемент <code>v = vec![1, 2, 3]</code> на <code>2</code> через <code>.map(|x| x * 2)</code> и сложи через <code>.sum()</code>. Вывод: <code>12</code>",
        hint: "<code>let s: i32 = v.iter().map(|x| x * 2).sum();</code>",
        starter: "fn main() {\n    let v = vec![1, 2, 3];\n    let s: i32 = v.iter().map(|x| x).sum();\n    println!(\"{}\", s);\n}",
        expectedStdout: "12",
        requiredTokens: [".map(", ".sum()"],
        offlineHintCheck: code => /x\s*\*\s*2/.test(code)
      },
      {
        id: "l6_t2",
        xp: 160,
        title: "Миссия 6.2: Словарь HashMap",
        prompt: "Вставь в <code>scores</code> ключ <code>\"Ferris\"</code> со значением <code>99</code> и выведи <code>99</code>.",
        hint: "<code>scores.insert(\"Ferris\", 99);</code> и <code>scores[\"Ferris\"]</code>.",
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
    title: "Умные указатели, 'a и Потоки",
    subtitle: "Box, Arc<Mutex<T>>, времена жизни 'a и Fearless Concurrency",
    story: "В C++ многопоточность — минное поле гонок данных. В Rust слоган: <b>«Бесстрашная многопоточность»</b> — гонку данных невозможно даже скомпилировать!",
    theory: [
      {
        heading: "1. Box&lt;T&gt;, Rc&lt;T&gt; и Arc&lt;Mutex&lt;T&gt;&gt;",
        text: "<mark class=\"hl-rust\">Box&lt;T&gt;</mark> кладёт объект в кучу. <mark class=\"hl-tip\">Arc&lt;Mutex&lt;T&gt;&gt;</mark> (Atomic Reference Counted + замок Mutex) — золотая связка, чтобы безопасно менять общие данные из разных потоков!"
      },
      {
        heading: "2. Времена жизни (Lifetimes 'a)",
        text: "<code>fn longest&lt;'a&gt;(x: &'a str, y: &'a str) -> &'a str</code> просто обещает компилятору: возвращённая ссылка проживёт не дольше самой короткой из входных — никаких висячих указателей!"
      },
      {
        heading: "3. std::thread::spawn",
        text: "Поток запускается за 1 строку с <code>move || { ... }</code> и дожидается завершения через <mark class=\"hl-warn\">.join().unwrap()</mark>."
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
        { line: 2, state: "msg создан в main", out: "", note: "Строка пока в главном потоке." },
        { line: 3, state: "move || перенёс msg", out: "", note: "Новый поток забрал владение msg, гонки данных невозможны!" },
        { line: 4, state: "Второй поток печатает", out: "Worker OK", note: "Отработка в фоне." },
        { line: 6, state: "join() дождался конца", out: "", note: "Главный поток ждёт завершения фона." }
      ]
    },
    tasks: [
      {
        id: "l7_t1",
        xp: 170,
        title: "Миссия 7.1: Поток с join()",
        prompt: "Допиши <code>handle.join().unwrap();</code>, чтобы программа дождалась поток и вывела: <code>Thread Done!</code>",
        hint: "Замени комментарий на <code>handle.join().unwrap();</code>",
        starter: "use std::thread;\nfn main() {\n    let handle = thread::spawn(|| {\n        println!(\"Thread Done!\");\n    });\n    // Дождись завершения потока:\n    \n}",
        expectedStdout: "Thread Done!",
        requiredTokens: [".join()"],
        offlineHintCheck: code => /handle\.join\s*\(\s*\)/.test(code)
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
        text: "В отличие от Go/Python, в Rust лёгкая стандартная библиотека (<code>std</code>), зато в файле <mark class=\"hl-rust\">Cargo.toml</mark> за секунду подключаются топовые промышленные крейты."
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
        text: "На ПК ставится один установщик с <mark class=\"hl-rust\">rustup.rs</mark>. Главные команды: <code>cargo new app</code>, <code>cargo check</code> (мгновенная проверка типов), <mark class=\"hl-tip\">cargo clippy</mark> (советник по чистому коду) и <code>cargo fmt</code>."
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
        starter: "fn launch(checks: Vec<bool>) -> Result<&'static str, &'static str> {\n    if checks.iter().all(|&x| x) {\n        // Верни Ok(\"LAUNCHED!\"):\n        Err(\"WAIT\")\n    } else {\n        Err(\"ABORT\")\n    }\n}\nfn main() {\n    println!(\"{:?}\", launch(vec![true, true, true]));\n}",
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
    code: "fn main() {\n    let dev = \"Infinix Note 30 Pro\";\n    println!(\"Привет с {}! 🦀\", dev);\n}"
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
