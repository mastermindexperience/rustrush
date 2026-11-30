window.SPRINT_14_DAYS = [
  { day: 1, title: "День 1: Взлёт на Cargo Bay", target: "Пройди LVL 0–1 (let, mut, shadowing) + реши 5 задач Easy в Арене", dailyGoal: 5, levelHint: 0, arenaTag: "Числа" },
  { day: 2, title: "День 2: Магия функций и выражений", target: "Пройди LVL 2 (if, loop, функции без ;) + реши 7 задач", dailyGoal: 7, levelHint: 2, arenaTag: "Массивы" },
  { day: 3, title: "День 3: Знакомство с Ownership", target: "Пройди LVL 3 (Move, &T, &mut T, срезы) + реши 8 задач", dailyGoal: 8, levelHint: 3, arenaTag: "Строки" },
  { day: 4, title: "День 4: Нет Null — да здравствует match!", target: "Пройди LVL 4 (Option, Result, ?) + реши 8 задач", dailyGoal: 8, levelHint: 4, arenaTag: "Ownership/Result" },
  { day: 5, title: "День 5: Структуры и Traits", target: "Пройди LVL 5 + 9 задач на структуры и логику", dailyGoal: 9, levelHint: 5, arenaTag: "Числа" },
  { day: 6, title: "День 6: Два указателя и Срезы", target: "Отработай быстрый проход по массивам и строкам: 9 задач", dailyGoal: 9, levelHint: 3, arenaTag: "Два указателя" },
  { day: 7, title: "День 7: Экватор! HashMap и Частоты", target: "Пройди LVL 6 + 9 задач на HashMap и итераторы", dailyGoal: 9, levelHint: 6, arenaTag: "HashMap" },
  { day: 8, title: "День 8: Функциональные конвейеры", target: "Решай задачи через .iter().filter().map(): 9 задач", dailyGoal: 9, levelHint: 6, arenaTag: "Итераторы" },
  { day: 9, title: "День 9: Стеки, Очереди и Парсинг", target: "Закрепи LIFO/FIFO на Rust + 9 задач Medium", dailyGoal: 9, levelHint: 5, arenaTag: "Стек/Очередь" },
  { day: 10, title: "День 10: Умные указатели и Потоки", target: "Пройди LVL 7 (Box, Arc<Mutex<T>>) + 9 задач", dailyGoal: 9, levelHint: 7, arenaTag: "Ownership/Result" },
  { day: 11, title: "День 11: Биты и Математические трюки", target: "XOR, степени двойки, простые числа: 9 задач", dailyGoal: 9, levelHint: 2, arenaTag: "Биты/Математика" },
  { day: 12, title: "День 12: Динамическое программирование", target: "Лестница, Фибоначчи, Kadane, Дом грабителя: 10 задач", dailyGoal: 10, levelHint: 4, arenaTag: "DP/Алгоритмы" },
  { day: 13, title: "День 13: Экосистема (Tokio, Axum, Tauri, Bevy)", target: "Изучи LVL 8 + добей 10 сложных задач Hard/Medium", dailyGoal: 10, levelHint: 8, arenaTag: "DP/Алгоритмы" },
  { day: 14, title: "День 14: Настройка IDE на ПК и Финальный Босс", target: "Изучи LVL 9 (VS Code / RustRover), заверши босс-миссию и 100+ задач!", dailyGoal: 9, levelHint: 9, arenaTag: "Все" }
];

window.RUSTCODE_PROBLEMS = [
  // === 1..20: ЧИСЛА И БАЗА (Easy) ===
  {
    id: "rc_001", num: 1, diff: "Easy", tag: "HashMap",
    title: "Two Sum (Сумма двух)",
    prompt: "Дан вектор целых чисел <code>nums</code> и цель <code>target</code>. Верни индексы двух чисел <code>vec![i, j]</code>, сумма которых равна <code>target</code>.",
    example: "nums = [2, 7, 11, 15], target = 9 → [0, 1]",
    starter: "use std::collections::HashMap;\npub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(two_sum(vec![2,7,11,15], 9), vec![0,1]); assert_eq!(two_sum(vec![3,2,4], 6), vec![1,2]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Вместо вложенного цикла O(n²) запоминай уже встреченные числа и их индексы.",
      "Заведи `HashMap::new()`. Для каждого `(i, &x)` ищи `need = target - x`.",
      "Если `map.get(&need)` нашёл индекс `j`, верни `vec![j as i32, i as i32]`, иначе `map.insert(x, i)`."
    ]
  },
  {
    id: "rc_002", num: 2, diff: "Easy", tag: "Числа",
    title: "Palindrome Number",
    prompt: "Проверь, читается ли целое число <code>x</code> одинаково слева направо и справа налево.",
    example: "121 → true, -121 → false, 10 → false",
    starter: "pub fn is_palindrome(x: i32) -> bool {\n    // твой код\n    false\n}",
    testHarness: "fn main() { assert!(is_palindrome(121)); assert!(!is_palindrome(-121)); assert!(!is_palindrome(10)); assert!(is_palindrome(0)); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Отрицательные числа с минусом спереди никогда не палиндромы.",
      "Либо переведи в строку `x.to_string()`, либо разворачивай цифры через `% 10` и `/ 10`.",
      "Через строку: `let s = x.to_string(); s == s.chars().rev().collect::<String>()`."
    ]
  },
  {
    id: "rc_003", num: 3, diff: "Easy", tag: "Числа",
    title: "FizzBuzz на Rust",
    prompt: "Для <code>1..=n</code> верни вектор строк: кратно 15 → <code>\"FizzBuzz\"</code>, 3 → <code>\"Fizz\"</code>, 5 → <code>\"Buzz\"</code>, иначе само число строкой.",
    example: "n = 5 → [\"1\", \"2\", \"Fizz\", \"4\", \"Buzz\"]",
    starter: "pub fn fizz_buzz(n: i32) -> Vec<String> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(fizz_buzz(5), vec![\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\"]); assert_eq!(fizz_buzz(15).last().unwrap(), \"FizzBuzz\"); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "В Rust удобно сделать `match (i % 3, i % 5)`!",
      "`(0, 0) => \"FizzBuzz\".into(), (0, _) => \"Fizz\".into(), (_, 0) => \"Buzz\".into(), _ => i.to_string()`.",
      "Собери `(1..=n).map(|i| match ...).collect()`."
    ]
  },
  {
    id: "rc_004", num: 4, diff: "Easy", tag: "Числа",
    title: "Сумма цифр числа",
    prompt: "Посчитай сумму всех цифр неотрицательного числа <code>n</code>.",
    example: "n = 482 → 14",
    starter: "pub fn sum_digits(mut n: u32) -> u32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(sum_digits(482), 14); assert_eq!(sum_digits(0), 0); assert_eq!(sum_digits(999), 27); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Пока `n > 0`, бери последнюю цифру через остаток `% 10`.",
      "Прибавляй `n % 10` к `sum`, а затем уменьшай `n /= 10`.",
      "`let mut s = 0; while n > 0 { s += n % 10; n /= 10; } s`"
    ]
  },
  {
    id: "rc_005", num: 5, diff: "Easy", tag: "Числа",
    title: "Количество шагов до нуля",
    prompt: "Дано <code>num</code>. Если чётное — дели на 2, если нечётное — вычти 1. Сколько шагов до 0?",
    example: "14 → 6, 8 → 4",
    starter: "pub fn number_of_steps(mut num: i32) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(number_of_steps(14), 6); assert_eq!(number_of_steps(8), 4); assert_eq!(number_of_steps(0), 0); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Используй `while num > 0` и счётчик `steps`.",
      "Проверка чётности: `if num % 2 == 0 { num /= 2 } else { num -= 1 }`.",
      "Не забудь на каждом шаге увеличивать `steps += 1;`."
    ]
  },
  {
    id: "rc_006", num: 6, diff: "Easy", tag: "Числа",
    title: "Проверка на простое число",
    prompt: "Верни <code>true</code>, если <code>n</code> — простое число (делится только на 1 и на себя, при этом <code>n > 1</code>).",
    example: "7 → true, 1 → false, 9 → false",
    starter: "pub fn is_prime(n: u32) -> bool {\n    // твой код\n    false\n}",
    testHarness: "fn main() { assert!(is_prime(2)); assert!(is_prime(17)); assert!(!is_prime(1)); assert!(!is_prime(15)); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Если `n < 2`, сразу верни `false`.",
      "Достаточно проверять делители `d` от `2` пока `d * d <= n`.",
      "`let mut d = 2; while d * d <= n { if n % d == 0 { return false; } d += 1; } true`"
    ]
  },
  {
    id: "rc_007", num: 7, diff: "Easy", tag: "Числа",
    title: "НОД (Алгоритм Евклида)",
    prompt: "Найди наибольший общий делитель <code>a</code> и <code>b</code>.",
    example: "gcd(48, 18) → 6",
    starter: "pub fn gcd(mut a: u64, mut b: u64) -> u64 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(gcd(48, 18), 6); assert_eq!(gcd(17, 5), 1); assert_eq!(gcd(0, 9), 9); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Пока `b != 0`, заменяй пару `(a, b)` на `(b, a % b)`.",
      "В Rust удобно: `let t = a % b; a = b; b = t;`.",
      "Когда `b` станет `0`, ответ лежит в `a`!"
    ]
  },
  {
    id: "rc_008", num: 8, diff: "Easy", tag: "Числа",
    title: "Цифровой корень (Digital Root)",
    prompt: "Складывай цифры числа <code>num</code>, пока не останется одна цифра (0..9).",
    example: "38 → 3+8=11 → 1+1=2",
    starter: "pub fn add_digits(mut num: i32) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(add_digits(38), 2); assert_eq!(add_digits(0), 0); assert_eq!(add_digits(99), 9); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Можно циклом `while num >= 10` суммировать цифры.",
      "А есть формула за O(1): для `num > 0` это `1 + (num - 1) % 9`!",
      "`if num == 0 { 0 } else { 1 + (num - 1) % 9 }`"
    ]
  },
  {
    id: "rc_009", num: 9, diff: "Easy", tag: "Числа",
    title: "Факториал n!",
    prompt: "Посчитай факториал <code>n</code> (`0! = 1`, `5! = 120`).",
    example: "5 → 120",
    starter: "pub fn fact(n: u64) -> u64 {\n    // твой код\n    1\n}",
    testHarness: "fn main() { assert_eq!(fact(0), 1); assert_eq!(fact(5), 120); assert_eq!(fact(7), 5040); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Используй произведение чисел от 1 до `n`.",
      "В Rust это делается в 1 строку итератором: `(1..=n).product()`!",
      "Для `n = 0` пустой диапазон `1..=0` при `.product()` даст `1`."
    ]
  },
  {
    id: "rc_010", num: 10, diff: "Easy", tag: "Числа",
    title: "Число Армстронга",
    prompt: "Верни <code>true</code>, если сумма кубов цифр 3-значного числа равна самому числу (например <code>153 = 1³+5³+3³</code>).",
    example: "153 → true, 123 → false",
    starter: "pub fn is_armstrong(n: u32) -> bool {\n    // твой код\n    false\n}",
    testHarness: "fn main() { assert!(is_armstrong(153)); assert!(is_armstrong(370)); assert!(!is_armstrong(123)); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Копируй `n` в `mut x = n`, разбирай цифры через `% 10`.",
      "Возводи каждую цифру `d` в куб: `d.pow(3)` (или `d * d * d`).",
      "Сравни итоговую сумму с исходным `n`."
    ]
  },
  {
    id: "rc_011", num: 11, diff: "Easy", tag: "Числа",
    title: "Разница произведения и суммы цифр",
    prompt: "Для числа <code>n</code> верни <code>(произведение цифр) - (сумма цифр)</code>.",
    example: "234 → (2*3*4) - (2+3+4) = 24 - 9 = 15",
    starter: "pub fn subtract_product_and_sum(mut n: i32) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(subtract_product_and_sum(234), 15); assert_eq!(subtract_product_and_sum(4421), 21); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Заведи `mut prod = 1` и `mut sum = 0`.",
      "В цикле `while n > 0`: `let d = n % 10; prod *= d; sum += d; n /= 10;`.",
      "Верни `prod - sum`."
    ]
  },
  {
    id: "rc_012", num: 12, diff: "Easy", tag: "Числа",
    title: "Идеальный квадрат (без sqrt)",
    prompt: "Проверь, существует ли целое <code>k</code>, такое что <code>k * k == num</code> (используй `u64`, чтобы не переполнить).",
    example: "16 → true, 14 → false",
    starter: "pub fn is_perfect_square(num: i32) -> bool {\n    // твой код\n    false\n}",
    testHarness: "fn main() { assert!(is_perfect_square(16)); assert!(is_perfect_square(1)); assert!(!is_perfect_square(14)); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Сделай бинарный поиск по `1..=(num as u64)`.",
      "`let mid = l + (r - l) / 2; let sq = mid * mid;`",
      "Если `sq == target` → `true`, если `sq < target` → `l = mid + 1`, иначе `r = mid - 1`."
    ]
  },
  {
    id: "rc_013", num: 13, diff: "Easy", tag: "Числа",
    title: "Фибоначчи F(n)",
    prompt: "Вычисли <code>n</code>-е число Фибоначчи за O(n) без тормозной рекурсии (`F(0)=0, F(1)=1`).",
    example: "n = 6 → 8",
    starter: "pub fn fib(n: i32) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(fib(0), 0); assert_eq!(fib(1), 1); assert_eq!(fib(6), 8); assert_eq!(fib(10), 55); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Достаточно помнить только 2 последних числа: `mut a = 0; mut b = 1;`.",
      "Для `0..n` делай `(a, b) = (b, a + b)`.",
      "После цикла верни `a`."
    ]
  },
  {
    id: "rc_014", num: 14, diff: "Medium", tag: "Числа",
    title: "Reverse Integer",
    prompt: "Разверни цифры знакового `i32`. Если выходит за границы `i32` — верни `0`.",
    example: "-123 → -321, 1534236469 → 0",
    starter: "pub fn reverse_int(mut x: i32) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(reverse_int(123), 321); assert_eq!(reverse_int(-123), -321); assert_eq!(reverse_int(1534236469), 0); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "У Rust в коробке есть безопасная математика: `checked_mul` и `checked_add`!",
      "На каждом шаге `let d = x % 10; x /= 10;`.",
      "`res = match res.checked_mul(10).and_then(|r| r.checked_add(d)) { Some(v) => v, None => return 0 };`"
    ]
  },
  {
    id: "rc_015", num: 15, diff: "Easy", tag: "Биты/Математика",
    title: "Степень двойки",
    prompt: "Проверь, является ли <code>n</code> степенью двойки (`1, 2, 4, 8...`) за O(1).",
    example: "16 → true, 0 → false, 18 → false",
    starter: "pub fn is_power_of_two(n: i32) -> bool {\n    // твой код\n    false\n}",
    testHarness: "fn main() { assert!(is_power_of_two(1)); assert!(is_power_of_two(16)); assert!(!is_power_of_two(0)); assert!(!is_power_of_two(18)); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "У степени двойки в двоичной записи ровно одна единица (`1000`).",
      "Если вычесть 1, все нули справа станут единицами (`0111`).",
      "`n > 0 && (n & (n - 1)) == 0`"
    ]
  },
  {
    id: "rc_016", num: 16, diff: "Easy", tag: "Биты/Математика",
    title: "Single Number (Одинокое число)",
    prompt: "В массиве все числа встречаются по 2 раза, кроме одного. Найди его за O(n) и O(1) памяти!",
    example: "[4, 1, 2, 1, 2] → 4",
    starter: "pub fn single_number(nums: Vec<i32>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(single_number(vec![4,1,2,1,2]), 4); assert_eq!(single_number(vec![2,2,1]), 1); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Вспомни операцию XOR (`^`): `x ^ x == 0`, а `x ^ 0 == x`!",
      "Все пары чисел взаимно уничтожатся при XOR-свёртке.",
      "`nums.into_iter().fold(0, |acc, x| acc ^ x)`"
    ]
  },
  {
    id: "rc_017", num: 17, diff: "Easy", tag: "Биты/Математика",
    title: "Число единичных битов (Hamming Weight)",
    prompt: "Посчитай, сколько бит `1` в двоичном представлении `u32`.",
    example: "11 (1011) → 3",
    starter: "pub fn hamming_weight(n: u32) -> u32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(hamming_weight(11), 3); assert_eq!(hamming_weight(128), 1); assert_eq!(hamming_weight(0), 0); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Можно в цикле сдвигать `n >>= 1` и проверять `(n & 1)`, либо использовать трюк `n &= n - 1`.",
      "А в стандартной библиотеке Rust есть даже встроенный метод у `u32`!",
      "`n.count_ones()` (или цикл `while n > 0 { c += n & 1; n >>= 1; }`)."
    ]
  },
  {
    id: "rc_018", num: 18, diff: "Easy", tag: "Биты/Математика",
    title: "Missing Number (Пропущенное число)",
    prompt: "Дан массив длины `n` из разных чисел от `0` до `n`. Найди единственное пропущенное число.",
    example: "[3, 0, 1] → 2",
    starter: "pub fn missing_number(nums: Vec<i32>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(missing_number(vec![3,0,1]), 2); assert_eq!(missing_number(vec![0,1]), 2); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Сумма арифметической прогрессии от 0 до `n` равна `n * (n + 1) / 2`.",
      "Вычти сумму всех элементов массива из ожидаемой суммы.",
      "`let n = nums.len() as i32; n * (n + 1) / 2 - nums.iter().sum::<i32>()`"
    ]
  },
  {
    id: "rc_019", num: 19, diff: "Easy", tag: "Биты/Математика",
    title: "Расстояние Хэмминга",
    prompt: "Сколько бит различаются в числах `x` и `y`?",
    example: "x = 1 (0001), y = 4 (0100) → 2",
    starter: "pub fn hamming_distance(x: i32, y: i32) -> u32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(hamming_distance(1, 4), 2); assert_eq!(hamming_distance(3, 1), 1); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "`x ^ y` ставит единицу именно в тех битах, где `x` и `y` разные!",
      "Теперь просто посчитай единицы в результате `(x ^ y)`.",
      "`(x ^ y).count_ones()`"
    ]
  },
  {
    id: "rc_020", num: 20, diff: "Medium", tag: "Биты/Математика",
    title: "Быстрое возведение в степень (Pow)",
    prompt: "Вычисли <code>x</code> в степени <code>n</code> (`u32`) за O(log n) быстрым умножением.",
    example: "fast_pow(2, 10) → 1024",
    starter: "pub fn fast_pow(mut x: i64, mut n: u32) -> i64 {\n    // твой код\n    1\n}",
    testHarness: "fn main() { assert_eq!(fast_pow(2, 10), 1024); assert_eq!(fast_pow(3, 5), 243); assert_eq!(fast_pow(5, 0), 1); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Заведи `mut res = 1;`. Пока `n > 0`, смотри младший бит `n & 1`.",
      "Если `n % 2 == 1`, умножай `res *= x`.",
      "На каждом шаге возводи `x *= x` и дели степень `n >>= 1`."
    ]
  },

  // === 21..45: МАССИВЫ И ДВА УКАЗАТЕЛЯ ===
  {
    id: "rc_021", num: 21, diff: "Easy", tag: "Массивы",
    title: "Максимум в массиве",
    prompt: "Верни максимальный элемент непустого вектора `nums`.",
    example: "[3, 9, 2, 5] → 9",
    starter: "pub fn max_elem(nums: Vec<i32>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(max_elem(vec![3,9,2,5]), 9); assert_eq!(max_elem(vec![-5,-1,-9]), -1); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Начни с `let mut best = nums[0];` (а не `0`, ведь числа бывают отрицательными!).",
      "Можно циклом `for &x in &nums { if x > best { best = x; } }`.",
      "Либо через итератор: `*nums.iter().max().unwrap()`."
    ]
  },
  {
    id: "rc_022", num: 22, diff: "Easy", tag: "Массивы",
    title: "Running Sum (Бегущая сумма)",
    prompt: "Верни массив, где элемент `i` равен сумме `nums[0] + ... + nums[i]`.",
    example: "[1, 2, 3, 4] → [1, 3, 6, 10]",
    starter: "pub fn running_sum(mut nums: Vec<i32>) -> Vec<i32> {\n    // твой код\n    nums\n}",
    testHarness: "fn main() { assert_eq!(running_sum(vec![1,2,3,4]), vec![1,3,6,10]); assert_eq!(running_sum(vec![1,1,1]), vec![1,2,3]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Можно менять массив прямо на месте (`in-place`)!",
      "Начни цикл с `i = 1` до `nums.len()`.",
      "`nums[i] += nums[i - 1];`"
    ]
  },
  {
    id: "rc_023", num: 23, diff: "Easy", tag: "Массивы",
    title: "Contains Duplicate",
    prompt: "Верни `true`, если в векторе есть хотя бы одно повторяющееся число.",
    example: "[1, 2, 3, 1] → true, [1, 2, 3] → false",
    starter: "use std::collections::HashSet;\npub fn contains_duplicate(nums: Vec<i32>) -> bool {\n    // твой код\n    false\n}",
    testHarness: "fn main() { assert!(contains_duplicate(vec![1,2,3,1])); assert!(!contains_duplicate(vec![1,2,3])); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "`HashSet` хранит только уникальные элементы.",
      "`set.insert(x)` возвращает `false`, если `x` уже был в множестве!",
      "`let mut s = HashSet::new(); nums.into_iter().any(|x| !s.insert(x))`"
    ]
  },
  {
    id: "rc_024", num: 24, diff: "Easy", tag: "Два указателя",
    title: "Move Zeroes (Нули в конец)",
    prompt: "Перемести все нули `0` в конец вектора, сохранив порядок остальных элементов.",
    example: "[0, 1, 0, 3, 12] → [1, 3, 12, 0, 0]",
    starter: "pub fn move_zeroes(nums: Vec<i32>) -> Vec<i32> {\n    // твой код\n    nums\n}",
    testHarness: "fn main() { assert_eq!(move_zeroes(vec![0,1,0,3,12]), vec![1,3,12,0,0]); assert_eq!(move_zeroes(vec![0]), vec![0]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Заведи указатель записи `let mut w = 0;`.",
      "Когда встречаешь `nums[r] != 0`, меняй местами `nums.swap(w, r)` и сдвигай `w += 1`.",
      "Либо через `retain` + дописать нули до прежней длины!"
    ]
  },
  {
    id: "rc_025", num: 25, diff: "Easy", tag: "Массивы",
    title: "Лучшее время для покупки акций",
    prompt: "Дан массив цен по дням. Купить можно 1 раз и продать позже. Какая максимальная прибыль?",
    example: "[7, 1, 5, 3, 6, 4] → 5 (купить за 1, продать за 6)",
    starter: "pub fn max_profit(prices: Vec<i32>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(max_profit(vec![7,1,5,3,6,4]), 5); assert_eq!(max_profit(vec![7,6,4,3,1]), 0); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Отслеживай минимальную встреченную цену `min_p = i32::MAX` и лучшую прибыль `best = 0`.",
      "Для каждой цены `p`: обнови `min_p = min_p.min(p)`.",
      "Обнови `best = best.max(p - min_p)`."
    ]
  },
  {
    id: "rc_026", num: 26, diff: "Easy", tag: "Два указателя",
    title: "Бинарный поиск (Binary Search)",
    prompt: "Дан отсортированный массив `nums` и `target`. Верни индекс как `i32` или `-1`, если не найдено.",
    example: "[-1, 0, 3, 5, 9, 12], 9 → 4",
    starter: "pub fn search(nums: Vec<i32>, target: i32) -> i32 {\n    // твой код\n    -1\n}",
    testHarness: "fn main() { assert_eq!(search(vec![-1,0,3,5,9,12], 9), 4); assert_eq!(search(vec![-1,0,3,5], 2), -1); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Используй `l = 0usize` и `r = nums.len()`, пока `l < r` (полуинтервал `[l, r)` спасает от underflow `usize`!).",
      "`let mid = l + (r - l) / 2;`",
      "Сравни `nums[mid].cmp(&target)`: `Equal => return mid as i32`, `Less => l = mid + 1`, `Greater => r = mid`."
    ]
  },
  {
    id: "rc_027", num: 27, diff: "Easy", tag: "Два указателя",
    title: "Квадраты отсортированного массива",
    prompt: "Дан неубывающий массив (бывают отрицательные!). Верни отсортированный массив его квадратов за O(n).",
    example: "[-4, -1, 0, 3, 10] → [0, 1, 9, 16, 100]",
    starter: "pub fn sorted_squares(nums: Vec<i32>) -> Vec<i32> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(sorted_squares(vec![-4,-1,0,3,10]), vec![0,1,9,16,100]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Самые большие квадраты — всегда на концах (слева или справа)!",
      "Заведи `l = 0`, `r = nums.len() - 1` и заполняй результирующий `vec![0; n]` с конца.",
      "Сравнив `nums[l].abs()` и `nums[r].abs()`, клади больший квадрат в `res[k]`."
    ]
  },
  {
    id: "rc_028", num: 28, diff: "Easy", tag: "Массивы",
    title: "Слияние двух отсортированных массивов",
    prompt: "Слей два отсортированных вектора `a` и `b` в один отсортированный вектор за O(n+m).",
    example: "[1, 3, 5], [2, 4, 6] → [1, 2, 3, 4, 5, 6]",
    starter: "pub fn merge_sorted(a: Vec<i32>, b: Vec<i32>) -> Vec<i32> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(merge_sorted(vec![1,3,5], vec![2,4,6]), vec![1,2,3,4,5,6]); assert_eq!(merge_sorted(vec![], vec![1]), vec![1]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Заведи два индекса `i = 0`, `j = 0` и `res = Vec::with_capacity(a.len() + b.len())`.",
      "Пока `i < a.len() && j < b.len()`, пушь меньший из `a[i]` и `b[j]`.",
      "В конце допиши хвосты `res.extend_from_slice(&a[i..]); res.extend_from_slice(&b[j..]);`."
    ]
  },
  {
    id: "rc_029", num: 29, diff: "Medium", tag: "Массивы",
    title: "Максимальный подмассив (алгоритм Кадане)",
    prompt: "Найди непустой непрерывный подмассив с наибольшей суммой.",
    example: "[-2,1,-3,4,-1,2,1,-5,4] → 6 ([4,-1,2,1])",
    starter: "pub fn max_sub_array(nums: Vec<i32>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(max_sub_array(vec![-2,1,-3,4,-1,2,1,-5,4]), 6); assert_eq!(max_sub_array(vec![-3,-1]), -1); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "На каждом шаге выбор простой: продолжать прошлый кусок (`cur + x`) или начать заново с `x`!",
      "`cur = x.max(cur + x);`",
      "`best = best.max(cur);` (старт с `cur = nums[0]; best = nums[0];` для `nums[1..]`)."
    ]
  },
  {
    id: "rc_030", num: 30, diff: "Medium", tag: "Два указателя",
    title: "Two Sum II (Отсортированный массив)",
    prompt: "В отсортированном массиве найди 1-based индексы двух чисел в сумме дающих `target` за O(1) доп. памяти.",
    example: "[2, 7, 11, 15], target = 9 → [1, 2]",
    starter: "pub fn two_sum_sorted(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(two_sum_sorted(vec![2,7,11,15], 9), vec![1,2]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Поставь `l = 0` и `r = nums.len() - 1`.",
      "Если `nums[l] + nums[r] < target`, сдвинь `l += 1`; если больше — `r -= 1`.",
      "При равенстве верни `vec![(l + 1) as i32, (r + 1) as i32]`."
    ]
  },
  {
    id: "rc_031", num: 31, diff: "Medium", tag: "Массивы",
    title: "Поворот массива (Rotate Array)",
    prompt: "Сдвинь вектор вправо на `k` шагов.",
    example: "[1,2,3,4,5,6,7], k = 3 → [5,6,7,1,2,3,4]",
    starter: "pub fn rotate(mut nums: Vec<i32>, k: usize) -> Vec<i32> {\n    // твой код\n    nums\n}",
    testHarness: "fn main() { assert_eq!(rotate(vec![1,2,3,4,5,6,7], 3), vec![5,6,7,1,2,3,4]); assert_eq!(rotate(vec![1,2], 5), vec![2,1]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Не забудь `let k = k % nums.len();` (на случай если `k > len`).",
      "У `Vec` в Rust есть встроенный метод `.rotate_right(k)`!",
      "Либо 3 переворота: `nums.reverse(); nums[..k].reverse(); nums[k..].reverse();`."
    ]
  },
  {
    id: "rc_032", num: 32, diff: "Medium", tag: "Два указателя",
    title: "Container With Most Water",
    prompt: "Даны высоты стенок. Выбери две стенки, чтобы налить максимум воды (`(r - l) * min(h[l], h[r])`).",
    example: "[1,8,6,2,5,4,8,3,7] → 49",
    starter: "pub fn max_area(height: Vec<i32>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(max_area(vec![1,8,6,2,5,4,8,3,7]), 49); assert_eq!(max_area(vec![1,1]), 1); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Два указателя: `l = 0`, `r = height.len() - 1`.",
      "Площадь ограничена более низкой стенкой, поэтому нет смысла оставлять её — сдвигай более низкую внутрь!",
      "Если `height[l] < height[r]` → `l += 1`, иначе `r -= 1`."
    ]
  },
  {
    id: "rc_033", num: 33, diff: "Medium", tag: "Массивы",
    title: "Product of Array Except Self",
    prompt: "Верни массив, где элемент `i` равен произведению всех остальных элементов (БЕЗ операции деления!).",
    example: "[1, 2, 3, 4] → [24, 12, 8, 6]",
    starter: "pub fn product_except_self(nums: Vec<i32>) -> Vec<i32> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(product_except_self(vec![1,2,3,4]), vec![24,12,8,6]); assert_eq!(product_except_self(vec![-1,1,0,-3,3]), vec![0,0,9,0,0]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Заведи `res = vec![1; n]`. Первый проход слева направо умножает префиксы.",
      "Второй проход справа налево домножает на суффиксное произведение `right`.",
      "`for i in 0..n { res[i] = left; left *= nums[i]; }` затем аналогично с `(0..n).rev()`."
    ]
  },
  {
    id: "rc_034", num: 34, diff: "Easy", tag: "Массивы",
    title: "Поиск пика / вставки (Search Insert)",
    prompt: "В отсортированном массиве найди индекс `target` или индекс, куда его нужно вставить по порядку.",
    example: "[1,3,5,6], 2 → 1",
    starter: "pub fn search_insert(nums: Vec<i32>, target: i32) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(search_insert(vec![1,3,5,6], 5), 2); assert_eq!(search_insert(vec![1,3,5,6], 2), 1); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Классический lower-bound бинарный поиск (`l = 0, r = nums.len()`).",
      "Либо в Rust есть `nums.partition_point(|&x| x < target) as i32`!",
      "`while l < r { let m = l + (r-l)/2; if nums[m] < target { l = m+1 } else { r = m } } l as i32`"
    ]
  },
  {
    id: "rc_035", num: 35, diff: "Easy", tag: "Массивы",
    title: "Pivot Index (Центр равновесия)",
    prompt: "Найди самый левый индекс, где сумма элементов слева равна сумме справа. Если нет — верни `-1`.",
    example: "[1, 7, 3, 6, 5, 6] → 3",
    starter: "pub fn pivot_index(nums: Vec<i32>) -> i32 {\n    // твой код\n    -1\n}",
    testHarness: "fn main() { assert_eq!(pivot_index(vec![1,7,3,6,5,6]), 3); assert_eq!(pivot_index(vec![1,2,3]), -1); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Посчитай полную сумму `total: i32 = nums.iter().sum();`.",
      "Иди слева с `left = 0`. Правая сумма равна `total - left - nums[i]`.",
      "Если `left == total - left - nums[i]`, верни `i as i32`."
    ]
  },
  {
    id: "rc_036", num: 36, diff: "Easy", tag: "Массивы",
    title: "Удалить дубликаты из отсортированного",
    prompt: "Оставь в отсортированном векторе только уникальные элементы по порядку.",
    example: "[1, 1, 2, 2, 3] → [1, 2, 3]",
    starter: "pub fn dedup_vec(mut nums: Vec<i32>) -> Vec<i32> {\n    // твой код\n    nums\n}",
    testHarness: "fn main() { assert_eq!(dedup_vec(vec![1,1,2,2,3]), vec![1,2,3]); assert_eq!(dedup_vec(vec![]), vec![]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "У `Vec` в Rust есть встроенный `.dedup()`, но попробуй сам двумя указателями!",
      "Если `nums.is_empty()` верни `nums`, иначе `w = 1` и сравнивай `nums[r]` с `nums[w - 1]`.",
      "В конце `nums.truncate(w)`."
    ]
  },
  {
    id: "rc_037", num: 37, diff: "Medium", tag: "Два указателя",
    title: "Сортировка цветов (0, 1, 2)",
    prompt: "Отсортируй вектор из `0`, `1`, `2` за один проход (алгоритм Дейкстры / 3 указателя).",
    example: "[2, 0, 2, 1, 1, 0] → [0, 0, 1, 1, 2, 2]",
    starter: "pub fn sort_colors(mut nums: Vec<i32>) -> Vec<i32> {\n    // твой код\n    nums\n}",
    testHarness: "fn main() { assert_eq!(sort_colors(vec![2,0,2,1,1,0]), vec![0,0,1,1,2,2]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Три указателя: `low = 0`, `mid = 0`, `high = nums.len() - 1`.",
      "`nums[mid] == 0` → swap(low, mid), low += 1, mid += 1.",
      "`nums[mid] == 1` → mid += 1. Иначе swap(mid, high) и аккуратно уменьшай `high` (если `high == 0`, break!)."
    ]
  },
  {
    id: "rc_038", num: 38, diff: "Medium", tag: "Массивы",
    title: "Макс. подряд идущих единиц (k замен)",
    prompt: "Дан бинарный вектор. Можно превратить до `k` нулей в единицы. Какая макс. длина подряд из `1`? (Sliding Window)",
    example: "[1,1,1,0,0,0,1,1,1,1,0], k = 2 → 6",
    starter: "pub fn longest_ones(nums: Vec<i32>, k: i32) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(longest_ones(vec![1,1,1,0,0,0,1,1,1,1,0], 2), 6); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Скользящее окно `[left..=right]`: считай сколько нулей `zeros` внутри окна.",
      "Пока `zeros > k`, двигай `left += 1` (вычитая `1`, если `nums[left] == 0`).",
      "Обновляй `best = best.max((right - left + 1) as i32)`."
    ]
  },
  {
    id: "rc_039", num: 39, diff: "Easy", tag: "Массивы",
    title: "Плюс Один (Big Int в массиве)",
    prompt: "Число задано массивом цифр `[1, 2, 9]`. Прибавь `1` и верни новый массив цифр.",
    example: "[9, 9] → [1, 0, 0]",
    starter: "pub fn plus_one(mut digits: Vec<i32>) -> Vec<i32> {\n    // твой код\n    digits\n}",
    testHarness: "fn main() { assert_eq!(plus_one(vec![1,2,9]), vec![1,3,0]); assert_eq!(plus_one(vec![9,9]), vec![1,0,0]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Иди с конца `(0..digits.len()).rev()`.",
      "Если `digits[i] < 9`, прибавь `1` и сразу `return digits;`!",
      "Иначе ставь `digits[i] = 0;`. Если дошли до начала (все девятки) — `digits.insert(0, 1);`."
    ]
  },
  {
    id: "rc_040", num: 40, diff: "Medium", tag: "Массивы",
    title: "Минимум в сдвинутом массиве",
    prompt: "Отсортированный массив сдвинули циклически (например `[4,5,6,7,0,1,2]`). Найди минимум за O(log n).",
    example: "[3,4,5,1,2] → 1",
    starter: "pub fn find_min(nums: Vec<i32>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(find_min(vec![3,4,5,1,2]), 1); assert_eq!(find_min(vec![4,5,6,7,0,1,2]), 0); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Сравнивай `nums[mid]` с правым краем `nums[r]`!",
      "Если `nums[mid] > nums[r]`, значит перелом (минимум) строго правее: `l = mid + 1`.",
      "Иначе минимум слева или в `mid`: `r = mid`. Ответ — `nums[l]`."
    ]
  },
  {
    id: "rc_041", num: 41, diff: "Medium", tag: "Два указателя",
    title: "3Sum (Тройки в сумму 0)",
    prompt: "Найди все уникальные отсортированные тройки `vec![a, b, c]`, где `a + b + c == 0`.",
    example: "[-1, 0, 1, 2, -1, -4] → [[-1, -1, 2], [-1, 0, 1]]",
    starter: "pub fn three_sum(mut nums: Vec<i32>) -> Vec<Vec<i32>> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(three_sum(vec![-1,0,1,2,-1,-4]), vec![vec![-1,-1,2], vec![-1,0,1]]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Сначала `nums.sort_unstable();`.",
      "Фиксируй `i` (пропуская дубликаты `if i > 0 && nums[i] == nums[i-1] { continue; }`).",
      "Дальше решай как Two Sum II на `[i+1 .. len-1]` для цели `-nums[i]` и пропускай дубликаты `l` и `r`."
    ]
  },
  {
    id: "rc_042", num: 42, diff: "Easy", tag: "Массивы",
    title: "Побеждает большинство (Majority Element)",
    prompt: "Найди элемент, встречающийся больше `n / 2` раз (алгоритм Бойера-Мура за O(1) памяти).",
    example: "[2,2,1,1,1,2,2] → 2",
    starter: "pub fn majority_element(nums: Vec<i32>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(majority_element(vec![2,2,1,1,1,2,2]), 2); assert_eq!(majority_element(vec![3,2,3]), 3); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Голосование Бойера-Мура: держи `cand = 0` и `count = 0`.",
      "Если `count == 0`, назначай `cand = x`.",
      "Если `x == cand` → `count += 1`, иначе `count -= 1`. Победитель гарантированно останется в `cand`!"
    ]
  },
  {
    id: "rc_043", num: 43, diff: "Easy", tag: "Массивы",
    title: "Сумма по матрице (Диагонали)",
    prompt: "Дана квадратная матрица `mat`. Посчитай сумму элементов главной и побочной диагоналей (центр считать 1 раз!).",
    example: "[[1,2,3],[4,5,6],[7,8,9]] → 25",
    starter: "pub fn diagonal_sum(mat: Vec<Vec<i32>>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(diagonal_sum(vec![vec![1,2,3],vec![4,5,6],vec![7,8,9]]), 25); assert_eq!(diagonal_sum(vec![vec![5]]), 5); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Для строки `i` бери `mat[i][i]` и `mat[i][n - 1 - i]`.",
      "Если `n % 2 == 1`, центральный элемент `mat[n/2][n/2]` посчитался дважды — вычти его 1 раз.",
      "Либо просто: `if i != n - 1 - i { sum += mat[i][n - 1 - i]; }`."
    ]
  },
  {
    id: "rc_044", num: 44, diff: "Medium", tag: "Массивы",
    title: "Спиральный обход матрицы",
    prompt: "Верни все элементы матрицы `m x n` в порядке спирали по часовой стрелке.",
    example: "[[1,2,3],[4,5,6],[7,8,9]] → [1,2,3,6,9,8,7,4,5]",
    starter: "pub fn spiral_order(mat: Vec<Vec<i32>>) -> Vec<i32> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(spiral_order(vec![vec![1,2,3],vec![4,5,6],vec![7,8,9]]), vec![1,2,3,6,9,8,7,4,5]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Заведи 4 границы (isize): `top = 0, bottom = m-1, left = 0, right = n-1`.",
      "4 цикла: вправо по `top` (`top += 1`), вниз по `right` (`right -= 1`), влево по `bottom` (`bottom -= 1`), вверх по `left` (`left += 1`).",
      "Перед обратными проходами проверяй `if top <= bottom` и `if left <= right`."
    ]
  },
  {
    id: "rc_045", num: 45, diff: "Medium", tag: "Массивы",
    title: "Объединение интервалов (Merge Intervals)",
    prompt: "Даны отрезки `[start, end]`. Объедини пересекающиеся отрезки и верни отсортированный список.",
    example: "[[1,3],[2,6],[8,10]] → [[1,6],[8,10]]",
    starter: "pub fn merge_intervals(mut iv: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(merge_intervals(vec![vec![1,3],vec![2,6],vec![8,10]]), vec![vec![1,6],vec![8,10]]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Отсортируй по началу отрезка: `iv.sort_unstable_by_key(|v| v[0]);`.",
      "Положи первый интервал в `res`.",
      "Для каждого следующего `cur`: если `cur[0] <= res.last().unwrap()[1]`, расширь конец `.max(cur[1])`, иначе `res.push(cur)`."
    ]
  },

  // === 46..60: СТРОКИ И СРЕЗЫ ===
  {
    id: "rc_046", num: 46, diff: "Easy", tag: "Строки",
    title: "Valid Palindrome (Игнорируя знаки)",
    prompt: "Проверь, является ли строка палиндромом, учитывая только буквы/цифры в нижнем регистре.",
    example: "\"A man, a plan, a canal: Panama\" → true",
    starter: "pub fn is_valid_palindrome(s: String) -> bool {\n    // твой код\n    false\n}",
    testHarness: "fn main() { assert!(is_valid_palindrome(\"A man, a plan, a canal: Panama\".into())); assert!(!is_valid_palindrome(\"race a car\".into())); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Отфильтруй `s.chars().filter(|c| c.is_ascii_alphanumeric()).map(|c| c.to_ascii_lowercase())`.",
      "Собери в `Vec<char>` или сравни с `.rev()`!",
      "`let clean: Vec<char> = ...; clean.iter().eq(clean.iter().rev())`"
    ]
  },
  {
    id: "rc_047", num: 47, diff: "Easy", tag: "Строки",
    title: "Valid Anagram (Анаграмма)",
    prompt: "Проверь, можно ли переставить буквы строки `s`, чтобы получить строку `t`.",
    example: "\"anagram\", \"nagaram\" → true",
    starter: "pub fn is_anagram(s: String, t: String) -> bool {\n    // твой код\n    false\n}",
    testHarness: "fn main() { assert!(is_anagram(\"anagram\".into(), \"nagaram\".into())); assert!(!is_anagram(\"rat\".into(), \"car\".into())); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Если длины не равны — сразу `false`.",
      "Для ASCII хватит массива счётчиков `[0i32; 26]`: для `s` прибавляй `+1`, для `t` вычитай `-1`.",
      "В конце `cnt.iter().all(|&c| c == 0)`."
    ]
  },
  {
    id: "rc_048", num: 48, diff: "Easy", tag: "Строки",
    title: "Длина последнего слова",
    prompt: "Верни длину последнего слова (слова разделены пробелами, в конце могут быть лишние пробелы).",
    example: "\"   fly me   to   the moon  \" → 4",
    starter: "pub fn length_of_last_word(s: String) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(length_of_last_word(\"   fly me   to   the moon  \".into()), 4); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "У строк в Rust есть удобный метод `.split_whitespace()`!",
      "Он сам игнорирует лишние пробелы по краям и внутри.",
      "`s.split_whitespace().last().map(|w| w.len() as i32).unwrap_or(0)`"
    ]
  },
  {
    id: "rc_049", num: 49, diff: "Easy", tag: "Строки",
    title: "Самый длинный общий префикс",
    prompt: "Найди самую длинную общую начальную подстроку среди всех строк вектора `strs`.",
    example: "[\"flower\",\"flow\",\"flight\"] → \"fl\"",
    starter: "pub fn longest_common_prefix(strs: Vec<String>) -> String {\n    // твой код\n    String::new()\n}",
    testHarness: "fn main() { assert_eq!(longest_common_prefix(vec![\"flower\".into(),\"flow\".into(),\"flight\".into()]), \"fl\"); assert_eq!(longest_common_prefix(vec![\"dog\".into(),\"car\".into()]), \"\"); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Возьми первую строку как эталонный префикс `mut pref = strs[0].as_str()`.",
      "Для каждой следующей строки `s`, пока `!s.starts_with(pref)`, укорачивай `pref` с конца (по `char_indices` или `pop` у `String`).",
      "Если `pref.is_empty()`, верни пустую строку."
    ]
  },
  {
    id: "rc_050", num: 50, diff: "Easy", tag: "Строки",
    title: "Первый уникальный символ",
    prompt: "Найди индекс первого неповторяющегося символа в строке (или `-1`).",
    example: "\"loveleetcode\" → 2 ('v')",
    starter: "pub fn first_uniq_char(s: String) -> i32 {\n    // твой код\n    -1\n}",
    testHarness: "fn main() { assert_eq!(first_uniq_char(\"leetcode\".into()), 0); assert_eq!(first_uniq_char(\"loveleetcode\".into()), 2); assert_eq!(first_uniq_char(\"aabb\".into()), -1); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Сначала посчитай частоты каждого байта в `[0u32; 26]` по `b - b'a'`.",
      "Вторым проходом по `s.bytes().enumerate()` верни первый индекс, где частота `== 1`.",
      "Если не нашёл — `-1`."
    ]
  },
  {
    id: "rc_051", num: 51, diff: "Easy", tag: "Строки",
    title: "Подсчёт гласных (a, e, i, o, u)",
    prompt: "Посчитай количество английских гласных (в любом регистре) в строке.",
    example: "\"RustRush\" → 2",
    starter: "pub fn count_vowels(s: &str) -> usize {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(count_vowels(\"RustRush\"), 2); assert_eq!(count_vowels(\"AEIOU\"), 5); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Перебирай символы в нижнем регистре: `s.chars().map(|c| c.to_ascii_lowercase())`.",
      "Проверяй принадлежность `matches!(c, 'a' | 'e' | 'i' | 'o' | 'u')`.",
      "Считай через `.filter(...).count()`."
    ]
  },
  {
    id: "rc_052", num: 52, diff: "Easy", tag: "Строки",
    title: "Разворот слов в строке",
    prompt: "Переставь слова в обратном порядке, убрав лишние пробелы.",
    example: "\"  hello   rust  \" → \"rust hello\"",
    starter: "pub fn reverse_words(s: String) -> String {\n    // твой код\n    String::new()\n}",
    testHarness: "fn main() { assert_eq!(reverse_words(\"  hello   rust  \".into()), \"rust hello\"); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "`s.split_whitespace().rev()` выдаст слова в обратном порядке!",
      "Собери их в `Vec<&str>`.",
      "Склей пробелом: `.collect::<Vec<_>>().join(\" \")`."
    ]
  },
  {
    id: "rc_053", num: 53, diff: "Easy", tag: "Строки",
    title: "Ransom Note (Записка из журнала)",
    prompt: "Верни `true`, если строку `note` можно сложить из букв строки `magazine` (каждую букву использовать 1 раз).",
    example: "\"aa\", \"aab\" → true",
    starter: "pub fn can_construct(note: String, magazine: String) -> bool {\n    // твой код\n    false\n}",
    testHarness: "fn main() { assert!(can_construct(\"aa\".into(), \"aab\".into())); assert!(!can_construct(\"aa\".into(), \"ab\".into())); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Посчитай доступные буквы из `magazine` в массив `[0i32; 26]`.",
      "Для каждого байта `b` из `note` уменьшай счётчик `cnt[idx] -= 1`.",
      "Если `cnt[idx] < 0` — букв не хватило, верни `false`!"
    ]
  },
  {
    id: "rc_054", num: 54, diff: "Medium", tag: "Строки",
    title: "Сжатие строки (RLE)",
    prompt: "Сожми строку в формат символ+число (например `\"aaabb\" -> \"a3b2\"`, для пустой `\"\"`).",
    example: "\"aaabbc\" → \"a3b2c1\"",
    starter: "pub fn compress_rle(s: &str) -> String {\n    // твой код\n    String::new()\n}",
    testHarness: "fn main() { assert_eq!(compress_rle(\"aaabbc\"), \"a3b2c1\"); assert_eq!(compress_rle(\"\"), \"\"); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Держи `prev: Option<char>` и `count = 0`.",
      "Когда встречаешь новый символ `c != prev`, дописывай `prev` и `count` в результирующий `String` (используй `use std::fmt::Write;` или `push`/`push_str`).",
      "Не забудь дописать последнюю группу после конца цикла!"
    ]
  },
  {
    id: "rc_055", num: 55, diff: "Medium", tag: "Строки",
    title: "Самая длинная подстрока без повторов",
    prompt: "Найди длину самой длинной подстроки без повторяющихся символов.",
    example: "\"abcabcbb\" → 3 (\"abc\")",
    starter: "pub fn length_of_longest_substring(s: String) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(length_of_longest_substring(\"abcabcbb\".into()), 3); assert_eq!(length_of_longest_substring(\"bbbbb\".into()), 1); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Sliding Window по байтам `s.as_bytes()` + массив последних позиций `last = [-1i32; 256]`.",
      "Если байт уже встречался внутри окна (`last[b] >= left`), сдвигай `left = last[b] + 1`.",
      "Запиши `last[b] = right as i32;` и обнови `best = best.max(right as i32 - left + 1)`."
    ]
  },
  {
    id: "rc_056", num: 56, diff: "Easy", tag: "Строки",
    title: "Является ли подпоследовательностью (Is Subsequence)",
    prompt: "Проверь, можно ли получить строку `s` из строки `t`, удалив часть символов без перестановки.",
    example: "\"ace\", \"abcde\" → true",
    starter: "pub fn is_subsequence(s: String, t: String) -> bool {\n    // твой код\n    false\n}",
    testHarness: "fn main() { assert!(is_subsequence(\"ace\".into(), \"abcde\".into())); assert!(!is_subsequence(\"aec\".into(), \"abcde\".into())); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Два указателя (итератор по `s.bytes()` с `.peek()` или индексы в `as_bytes()`).",
      "Иди по `t`: если текущий символ совпал с очередным символом `s`, двигай индекс `s` вперёд.",
      "В конце верни `i == s.len()`."
    ]
  },
  {
    id: "rc_057", num: 57, diff: "Easy", tag: "Строки",
    title: "CamelCase в snake_case",
    prompt: "Преобразуй строку `camelCase` в `snake_case` (перед заглавной буквой ставь `_` и делай её строчной).",
    example: "\"helloWorldRust\" → \"hello_world_rust\"",
    starter: "pub fn to_snake_case(s: &str) -> String {\n    // твой код\n    String::new()\n}",
    testHarness: "fn main() { assert_eq!(to_snake_case(\"helloWorldRust\"), \"hello_world_rust\"); assert_eq!(to_snake_case(\"Test\"), \"test\"); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Перебирай `(i, c)` через `s.chars().enumerate()`.",
      "Если `c.is_uppercase()`: при `i > 0` добавь `'_'`, затем добавь `c.to_ascii_lowercase()`.",
      "Иначе просто `out.push(c)`."
    ]
  },
  {
    id: "rc_058", num: 58, diff: "Medium", tag: "Строки",
    title: "Подсчёт палиндромных подстрок",
    prompt: "Посчитай, сколько всего палиндромных подстрок содержится в `s` (расширение от центра).",
    example: "\"aaa\" → 6 (a,a,a,aa,aa,aaa)",
    starter: "pub fn count_substrings(s: String) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(count_substrings(\"aaa\".into()), 6); assert_eq!(count_substrings(\"abc\".into()), 3); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Каждый индекс `i` может быть центром нечётного палиндрома `(i, i)` и чётного `(i, i+1)`.",
      "Напиши помощник `expand(b: &[u8], mut l: isize, mut r: isize) -> i32`.",
      "Пока `l >= 0 && r < b.len() as isize && b[l as usize] == b[r as usize]`, увеличивай ответ и раздвигай `l -= 1; r += 1;`."
    ]
  },
  {
    id: "rc_059", num: 59, diff: "Easy", tag: "Строки",
    title: "Римские числа в арабские",
    prompt: "Переведи римское число (`I, V, X, L, C, D, M`) в обычное `i32`.",
    example: "\"MCMXCIV\" → 1994",
    starter: "pub fn roman_to_int(s: String) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(roman_to_int(\"III\".into()), 3); assert_eq!(roman_to_int(\"MCMXCIV\".into()), 1994); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Напиши `match c` для получения значения каждой буквы.",
      "Если текущее значение меньше следующего справа (`cur < next`), вычитай `cur`, иначе прибавляй!",
      "Проходи справа налево — тогда достаточно помнить просто `prev`."
    ]
  },
  {
    id: "rc_060", num: 60, diff: "Medium", tag: "Строки",
    title: "Строка-число (atoi мини)",
    prompt: "Распарсь строку из знака `+/-` и цифр в `i32` с обрезкой пробелов (при мусоре/пустоте верни `0`, при переполнении насыщай `MAX`/`MIN`).",
    example: "\"  -42abc\" → -42",
    starter: "pub fn my_atoi(s: String) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(my_atoi(\"  -42abc\".into()), -42); assert_eq!(my_atoi(\"4193 with words\".into()), 4193); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Сначала `let s = s.trim_start();`, проверь первый символ на `'-'` или `'+'`.",
      "Дальше бери только цифры `.take_while(|c| c.is_ascii_digit())`.",
      "Накапливай в `i64` и на каждом шаге проверяй выход за `i32::MIN..=i32::MAX`."
    ]
  },

  // === 61..80: HASHMAP И ИТЕРАТОРЫ ===
  {
    id: "rc_061", num: 61, diff: "Easy", tag: "HashMap",
    title: "Пересечение двух массивов (Уникальное)",
    prompt: "Верни уникальные элементы, которые есть и в `nums1`, и в `nums2` (отсортированными).",
    example: "[1,2,2,1], [2,2] → [2]",
    starter: "use std::collections::HashSet;\npub fn intersection(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { let mut r = intersection(vec![4,9,5], vec![9,4,9,8,4]); r.sort(); assert_eq!(r, vec![4,9]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Сложи оба массива в два `HashSet<i32>`.",
      "У `HashSet` в Rust есть готовый метод `s1.intersection(&s2)`!",
      "`s1.intersection(&s2).copied().collect()`"
    ]
  },
  {
    id: "rc_062", num: 62, diff: "Easy", tag: "HashMap",
    title: "Подсчёт частот слов (Word Freq)",
    prompt: "Дан срез строк `&[&str]`. Верни, сколько раз встретилось слово `target` (через `HashMap` или `.filter`).",
    example: "[\"rust\", \"go\", \"rust\"], \"rust\" → 2",
    starter: "use std::collections::HashMap;\npub fn word_freq(words: Vec<&str>, target: &str) -> usize {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(word_freq(vec![\"rust\",\"go\",\"rust\"], \"rust\"), 2); assert_eq!(word_freq(vec![\"a\"], \"b\"), 0); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "В `HashMap` идиома подсчёта: `*map.entry(w).or_insert(0) += 1;`.",
      "Потом достаёшь `*map.get(target).unwrap_or(&0)`.",
      "Или итератором `words.into_iter().filter(|&w| w == target).count()`!"
    ]
  },
  {
    id: "rc_063", num: 63, diff: "Medium", tag: "HashMap",
    title: "Группировка анаграмм (Group Anagrams)",
    prompt: "Сгруппируй анаграммы и верни **количество** полученных групп.",
    example: "[\"eat\",\"tea\",\"tan\",\"ate\",\"nat\",\"bat\"] → 3 группы",
    starter: "use std::collections::HashMap;\npub fn count_anagram_groups(strs: Vec<String>) -> usize {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(count_anagram_groups(vec![\"eat\".into(),\"tea\".into(),\"tan\".into(),\"ate\".into(),\"nat\".into(),\"bat\".into()]), 3); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "У всех анаграмм одинаковые буквы в отсортированном виде!",
      "Для слова преврати байты в `let mut key = s.into_bytes(); key.sort_unstable();`.",
      "Клади ключ в `HashSet` или `HashMap<Vec<u8>, Vec<String>>` и верни `.len()`."
    ]
  },
  {
    id: "rc_064", num: 64, diff: "Medium", tag: "HashMap",
    title: "Top K самых частых элементов",
    prompt: "Найди 1 самый частый элемент (при равенстве — любой) или топ `k` частых в отсортированном виде.",
    example: "[1,1,1,2,2,3], k = 2 → [1, 2]",
    starter: "use std::collections::HashMap;\npub fn top_k_frequent(nums: Vec<i32>, k: usize) -> Vec<i32> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { let mut r = top_k_frequent(vec![1,1,1,2,2,3], 2); r.sort(); assert_eq!(r, vec![1,2]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Посчитай частоты в `HashMap<i32, usize>`.",
      "Собери пары `let mut pairs: Vec<_> = map.into_iter().collect();` и отсортируй по убыванию частоты `pairs.sort_by(|a, b| b.1.cmp(&a.1));`.",
      "Возьми `.into_iter().take(k).map(|(num, _)| num).collect()`."
    ]
  },
  {
    id: "rc_065", num: 65, diff: "Easy", tag: "HashMap",
    title: "Изоморфные строки",
    prompt: "Строки изоморфны, если буквы первой взаимно однозначно отображаются в буквы второй (например `\"egg\"` и `\"add\"`).",
    example: "\"egg\", \"add\" → true, \"foo\", \"bar\" → false",
    starter: "pub fn is_isomorphic(s: String, t: String) -> bool {\n    // твой код\n    false\n}",
    testHarness: "fn main() { assert!(is_isomorphic(\"egg\".into(), \"add\".into())); assert!(!is_isomorphic(\"foo\".into(), \"bar\".into())); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Заведи два массива последних позиций `m1 = [0usize; 256]`, `m2 = [0usize; 256]`.",
      "Для индекса `i`: если `m1[a] != m2[b]` → `return false;`.",
      "Затем сохраняй `m1[a] = i + 1; m2[b] = i + 1;` (смещение +1 отличает от начального 0)."
    ]
  },
  {
    id: "rc_066", num: 66, diff: "Easy", tag: "HashMap",
    title: "Счастливое число (Happy Number)",
    prompt: "Заменяй число суммой квадратов цифр. Если сойдётся к `1` — `true`, если зациклится — `false`.",
    example: "19 → true, 2 → false",
    starter: "use std::collections::HashSet;\npub fn is_happy(mut n: i32) -> bool {\n    // твой код\n    false\n}",
    testHarness: "fn main() { assert!(is_happy(19)); assert!(!is_happy(2)); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Запоминай уже виденные числа в `HashSet`!",
      "Пока `n != 1 && seen.insert(n)`, заменяй `n` на сумму квадратов его цифр.",
      "Верни `n == 1`."
    ]
  },
  {
    id: "rc_067", num: 67, diff: "Medium", tag: "HashMap",
    title: "Longest Consecutive Sequence",
    prompt: "В неотсортированном массиве найди длину самой длинной последовательности подряд идущих чисел за O(n).",
    example: "[100, 4, 200, 1, 3, 2] → 4 (1, 2, 3, 4)",
    starter: "use std::collections::HashSet;\npub fn longest_consecutive(nums: Vec<i32>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(longest_consecutive(vec![100,4,200,1,3,2]), 4); assert_eq!(longest_consecutive(vec![]), 0); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Положи все числа в `let set: HashSet<i32> = nums.into_iter().collect();`.",
      "Начинай отсчёт только с тех чисел `x`, у которых НЕТ левого соседа `!set.contains(&(x - 1))`!",
      "Пока `set.contains(&(cur + 1))`, увеличивай `cur` и длину."
    ]
  },
  {
    id: "rc_068", num: 68, diff: "Medium", tag: "HashMap",
    title: "Subarray Sum Equals K",
    prompt: "Сколько непрерывных подмассивов дают в сумме ровно `k`?",
    example: "[1, 1, 1], k = 2 → 2",
    starter: "use std::collections::HashMap;\npub fn subarray_sum(nums: Vec<i32>, k: i32) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(subarray_sum(vec![1,1,1], 2), 2); assert_eq!(subarray_sum(vec![1,2,3], 3), 2); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Префиксная сумма `sum` + `HashMap`, сколько раз встречалась каждая сумма.",
      "Не забудь положить в карту `map.insert(0, 1);` до начала цикла!",
      "На каждом элементе: `sum += x; ans += map.get(&(sum - k)).unwrap_or(&0); *map.entry(sum).or_insert(0) += 1;`."
    ]
  },
  {
    id: "rc_069", num: 69, diff: "Easy", tag: "Итераторы",
    title: "Сумма квадратов чётных",
    prompt: "Используя цепочку итераторов (`.iter()`, `.filter()`, `.map()`, `.sum()`), верни сумму квадратов чётных чисел.",
    example: "[1, 2, 3, 4] → 4 + 16 = 20",
    starter: "pub fn sum_even_squares(nums: Vec<i32>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(sum_even_squares(vec![1,2,3,4]), 20); assert_eq!(sum_even_squares(vec![1,3]), 0); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "`nums.into_iter().filter(|x| x % 2 == 0)` оставляет чётные.",
      "`.map(|x| x * x)` возводит в квадрат.",
      "`.sum()` всё складывает!"
    ]
  },
  {
    id: "rc_070", num: 70, diff: "Easy", tag: "Итераторы",
    title: "Склейка пар через .zip()",
    prompt: "Даны два вектора равной длины `a` и `b`. Верни вектор их попарных произведений.",
    example: "[1, 2, 3], [4, 5, 6] → [4, 10, 18]",
    starter: "pub fn zip_mul(a: Vec<i32>, b: Vec<i32>) -> Vec<i32> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(zip_mul(vec![1,2,3], vec![4,5,6]), vec![4,10,18]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "В Rust `.zip()` сшивает два итератора в кортежи `(x, y)`.",
      "`a.into_iter().zip(b).map(|(x, y)| x * y).collect()`."
    ]
  },
  {
    id: "rc_071", num: 71, diff: "Easy", tag: "Итераторы",
    title: "Сплющить матрицу через .flatten()",
    prompt: "Преврати `Vec<Vec<i32>>` в плоский `Vec<i32>` с помощью итератора.",
    example: "[[1,2],[3],[4,5]] → [1,2,3,4,5]",
    starter: "pub fn flatten_vec(mat: Vec<Vec<i32>>) -> Vec<i32> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(flatten_vec(vec![vec![1,2],vec![3],vec![4,5]]), vec![1,2,3,4,5]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Метод `.flatten()` сам разворачивает вложенные итераторы!",
      "`mat.into_iter().flatten().collect()`"
    ]
  },
  {
    id: "rc_072", num: 72, diff: "Easy", tag: "Итераторы",
    title: "Суммы по чанкам (.chunks)",
    prompt: "Разбей срез `nums` на кусочки размером `size` и верни сумму каждого кусочка.",
    example: "[1,2,3,4,5], size = 2 → [3, 7, 5]",
    starter: "pub fn chunk_sums(nums: Vec<i32>, size: usize) -> Vec<i32> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(chunk_sums(vec![1,2,3,4,5], 2), vec![3,7,5]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "У срезов в Rust есть метод `.chunks(size)`!",
      "`nums.chunks(size).map(|c| c.iter().sum()).collect()`"
    ]
  },
  {
    id: "rc_073", num: 73, diff: "Easy", tag: "Итераторы",
    title: "Проверка возрастания (.windows(2))",
    prompt: "Верни `true`, если массив строго возрастает (`nums[i] < nums[i+1]`).",
    example: "[1, 3, 5, 9] → true, [1, 3, 3] → false",
    starter: "pub fn is_strictly_inc(nums: Vec<i32>) -> bool {\n    // твой код\n    false\n}",
    testHarness: "fn main() { assert!(is_strictly_inc(vec![1,3,5,9])); assert!(!is_strictly_inc(vec![1,3,3])); assert!(is_strictly_inc(vec![7])); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Метод `.windows(2)` скользит парой `[a, b]` по массиву!",
      "`nums.windows(2).all(|w| w[0] < w[1])`"
    ]
  },
  {
    id: "rc_074", num: 74, diff: "Medium", tag: "Итераторы",
    title: "Слово с макс. числом букв (max_by_key)",
    prompt: "Верни самое длинное слово из строки (через пробел), если пусто — `\"\"`.",
    example: "\"rust is super fast\" → \"super\"",
    starter: "pub fn longest_word(s: &str) -> &str {\n    // твой код\n    \"\"\n}",
    testHarness: "fn main() { assert_eq!(longest_word(\"rust is super fast\"), \"super\"); assert_eq!(longest_word(\"\"), \"\"); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "`s.split_whitespace().max_by_key(|w| w.len()).unwrap_or(\"\")`",
      "Помни про времена жизни: возвращаемый `&str` автоматически привязан к `s`!"
    ]
  },
  {
    id: "rc_075", num: 75, diff: "Easy", tag: "Итераторы",
    title: "Разделить чётные и нечётные (.partition)",
    prompt: "Верни кортеж `(Vec<i32>, Vec<i32>)`: сначала все чётные, потом все нечётные числа.",
    example: "[1,2,3,4,5] → ([2,4], [1,3,5])",
    starter: "pub fn split_parity(nums: Vec<i32>) -> (Vec<i32>, Vec<i32>) {\n    // твой код\n    (vec![], vec![])\n}",
    testHarness: "fn main() { assert_eq!(split_parity(vec![1,2,3,4,5]), (vec![2,4], vec![1,3,5])); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "В Rust есть магия `.partition(|&x| x % 2 == 0)`!",
      "`nums.into_iter().partition(|x| x % 2 == 0)`"
    ]
  },

  // === 76..95: OWNERSHIP, OPTION, RESULT И СТЕК/ОЧЕРЕДЬ ===
  {
    id: "rc_076", num: 76, diff: "Easy", tag: "Ownership/Result",
    title: "Безопасное деление (Option)",
    prompt: "Верни `Some(a / b)`, а если `b == 0` — верни `None` (без паники!).",
    example: "safe_div(10, 2) → Some(5), safe_div(5, 0) → None",
    starter: "pub fn safe_div(a: i32, b: i32) -> Option<i32> {\n    // твой код\n    None\n}",
    testHarness: "fn main() { assert_eq!(safe_div(10, 2), Some(5)); assert_eq!(safe_div(5, 0), None); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "`if b == 0 { None } else { Some(a / b) }`",
      "Или встроенный `a.checked_div(b)`!"
    ]
  },
  {
    id: "rc_077", num: 77, diff: "Easy", tag: "Ownership/Result",
    title: "Парсер положительного числа (Result)",
    prompt: "Преобразуй строку `s` в `Result<i32, &'static str>`: если не число → `Err(\"not a number\")`, если `<= 0` → `Err(\"not positive\")`, иначе `Ok(n)`.",
    example: "\"42\" → Ok(42), \"-5\" → Err(\"not positive\")",
    starter: "pub fn parse_pos(s: &str) -> Result<i32, &'static str> {\n    // твой код\n    Err(\"todo\")\n}",
    testHarness: "fn main() { assert_eq!(parse_pos(\"42\"), Ok(42)); assert_eq!(parse_pos(\"-5\"), Err(\"not positive\")); assert_eq!(parse_pos(\"abc\"), Err(\"not a number\")); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Распарсь строку `let n = s.trim().parse::<i32>().map_err(|_| \"not a number\")?;`!",
      "Дальше `if n <= 0 { Err(\"not positive\") } else { Ok(n) }`."
    ]
  },
  {
    id: "rc_078", num: 78, diff: "Easy", tag: "Ownership/Result",
    title: "Обмен по мутабельным ссылкам (&mut)",
    prompt: "Поменяй значения двух `i32` по мутабельным ссылкам `a` и `b` без возврата значений.",
    example: "a=3, b=7 → a=7, b=3",
    starter: "pub fn swap_vals(a: &mut i32, b: &mut i32) {\n    // твой код\n}",
    testHarness: "fn main() { let (mut x, mut y) = (3, 7); swap_vals(&mut x, &mut y); assert_eq!((x, y), (7, 3)); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Используй разыменование `*a` и `*b` (либо `std::mem::swap(a, b)`!).",
      "`let tmp = *a; *a = *b; *b = tmp;`"
    ]
  },
  {
    id: "rc_079", num: 79, diff: "Easy", tag: "Ownership/Result",
    title: "Сумма всех Some() в векторе",
    prompt: "Дан `Vec<Option<i32>>`. Посчитай сумму только тех элементов, где внутри `Some(v)`.",
    example: "[Some(3), None, Some(7)] → 10",
    starter: "pub fn sum_some(items: Vec<Option<i32>>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(sum_some(vec![Some(3), None, Some(7)]), 10); assert_eq!(sum_some(vec![None]), 0); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "`.flatten()` умеет выбрасывать `None` и доставать значения из `Some`!",
      "`items.into_iter().flatten().sum()`"
    ]
  },
  {
    id: "rc_080", num: 80, diff: "Easy", tag: "Ownership/Result",
    title: "Перемещение (mem::take) без клонирования",
    prompt: "Забери строку из `&mut String` и верни её длину, оставив внутри исходной переменной пустую строку.",
    example: "s=\"Aura\" → вернёт 4, s станет \"\"",
    starter: "pub fn drain_len(s: &mut String) -> usize {\n    // твой код\n    0\n}",
    testHarness: "fn main() { let mut s = String::from(\"Aura\"); assert_eq!(drain_len(&mut s), 4); assert_eq!(s, \"\"); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "`std::mem::take(s)` забирает владение строкой, оставляя дефолтную пустую `String::new()`!",
      "`let owned = std::mem::take(s); owned.len()` (или `let n = s.len(); s.clear(); n`)."
    ]
  },
  {
    id: "rc_081", num: 81, diff: "Medium", tag: "Ownership/Result",
    title: "Обработка цепочки Result с ?",
    prompt: "Функция принимает вектор чисел строками `Vec<&str>`. Распарсь все в `Vec<i32>` через `?`, или верни `Err`.",
    example: "[\"10\", \"20\"] → Ok([10, 20]), [\"10\", \"x\"] → Err",
    starter: "pub fn parse_all(items: Vec<&str>) -> Result<Vec<i32>, String> {\n    // твой код\n    Ok(vec![])\n}",
    testHarness: "fn main() { assert_eq!(parse_all(vec![\"10\",\"20\"]), Ok(vec![10,20])); assert!(parse_all(vec![\"10\",\"x\"]).is_err()); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "В Rust `.collect::<Result<Vec<i32>, _>>()` сам останавливается на первой ошибке!",
      "`items.into_iter().map(|s| s.parse::<i32>().map_err(|e| e.to_string())).collect()`"
    ]
  },
  {
    id: "rc_082", num: 82, diff: "Medium", tag: "Ownership/Result",
    title: "Свой Lifetime 'a (Самая длинная строка)",
    prompt: "Напиши функцию `longer<'a>(a: &'a str, b: &'a str) -> &'a str`, возвращающую более длинный срез.",
    example: "longer(\"hi\", \"rust\") → \"rust\"",
    starter: "pub fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {\n    // твой код\n    a\n}",
    testHarness: "fn main() { assert_eq!(longer(\"hi\", \"rust\"), \"rust\"); assert_eq!(longer(\"cargo\", \"go\"), \"cargo\"); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Простое сравнение длин: `if a.len() >= b.len() { a } else { b }`.",
      "Временная метка `'a` уже расставлена — компилятор доволен!"
    ]
  },
  {
    id: "rc_083", num: 83, diff: "Easy", tag: "Стек/Очередь",
    title: "Valid Parentheses (Правильные скобки)",
    prompt: "Проверь, правильно ли закрыты скобки `()[]{}`.",
    example: "\"({[]})\" → true, \"([)]\" → false",
    starter: "pub fn is_valid_parens(s: String) -> bool {\n    // твой код\n    false\n}",
    testHarness: "fn main() { assert!(is_valid_parens(\"({[]})\".into())); assert!(!is_valid_parens(\"([)]\".into())); assert!(!is_valid_parens(\"(\".into())); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "`Vec<char>` работает как идеальный Стек (`.push` и `.pop`)!",
      "На открывающую скобку клади в стек её ожидаемую пару (`'(' => st.push(')')`).",
      "На закрывающую проверяй `if st.pop() != Some(c) { return false; }`. В конце верни `st.is_empty()`."
    ]
  },
  {
    id: "rc_084", num: 84, diff: "Medium", tag: "Стек/Очередь",
    title: "Польская запись (Evaluate RPN)",
    prompt: "Посчитай выражение в обратной польской нотации (стек).",
    example: "[\"2\",\"1\",\"+\",\"3\",\"*\"] → (2+1)*3 = 9",
    starter: "pub fn eval_rpn(tokens: Vec<&str>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(eval_rpn(vec![\"2\",\"1\",\"+\",\"3\",\"*\"]), 9); assert_eq!(eval_rpn(vec![\"4\",\"13\",\"5\",\"/\",\"+\"]), 6); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Заведи `let mut st: Vec<i32> = Vec::new();`.",
      "Если токен — оператор `+ - * /`, сними `b = st.pop().unwrap()`, `a = st.pop().unwrap()`, посчитай и верни на стек.",
      "Иначе парсь число `t.parse::<i32>().unwrap()` и пушь на стек."
    ]
  },
  {
    id: "rc_085", num: 85, diff: "Medium", tag: "Стек/Очередь",
    title: "Ежедневная температура (Daily Temperatures)",
    prompt: "Для каждого дня найди, через сколько дней станет теплее (или `0`). Монотонный стек индексов!",
    example: "[73,74,75,71,69,72,76,73] → [1,1,4,2,1,1,0,0]",
    starter: "pub fn daily_temperatures(temps: Vec<i32>) -> Vec<i32> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(daily_temperatures(vec![73,74,75,71,69,72,76,73]), vec![1,1,4,2,1,1,0,0]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Заведи `res = vec![0; temps.len()]` и стек индексов `st: Vec<usize>`.",
      "Пока стек не пуст и `temps[i] > temps[*st.last().unwrap()]`, снимай `prev = st.pop().unwrap()`.",
      "Записывай `res[prev] = (i - prev) as i32;`, затем `st.push(i)`."
    ]
  },
  {
    id: "rc_086", num: 86, diff: "Easy", tag: "Стек/Очередь",
    title: "Удалить соседние дубликаты в строке",
    prompt: "Убирай две стоящие рядом одинаковые буквы, пока такие есть (например `\"abbaca\" -> \"aaca\" -> \"ca\"`).",
    example: "\"abbaca\" → \"ca\"",
    starter: "pub fn remove_duplicates(s: String) -> String {\n    // твой код\n    String::new()\n}",
    testHarness: "fn main() { assert_eq!(remove_duplicates(\"abbaca\".into()), \"ca\"); assert_eq!(remove_duplicates(\"azxxzy\".into()), \"ay\"); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Сам `String` в Rust умеет работать как стек через `.chars().last()`, `.push(c)` и `.pop()`!",
      "Если `out.chars().last() == Some(c)` → `out.pop();`, иначе `out.push(c);`."
    ]
  },
  {
    id: "rc_087", num: 87, diff: "Medium", tag: "Стек/Очередь",
    title: "Min Stack (Стек с минимумом за O(1))",
    prompt: "Допиши структуру `MinStack` с методами `push`, `pop`, `get_min` за O(1).",
    example: "push(-2), push(0), push(-3) → get_min() = -3, pop() → get_min() = -2",
    starter: "pub struct MinStack { st: Vec<(i32, i32)> }\nimpl MinStack {\n    pub fn new() -> Self { Self { st: vec![] } }\n    pub fn push(&mut self, val: i32) { /* твой код */ }\n    pub fn pop(&mut self) { self.st.pop(); }\n    pub fn get_min(&self) -> i32 { /* твой код */ 0 }\n}",
    testHarness: "fn main() { let mut ms = MinStack::new(); ms.push(-2); ms.push(0); ms.push(-3); assert_eq!(ms.get_min(), -3); ms.pop(); assert_eq!(ms.get_min(), -2); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Храни в паре `(значение, текущий_минимум_до_сюда)`!",
      "При `push(val)`: `let m = self.st.last().map(|p| p.1.min(val)).unwrap_or(val); self.st.push((val, m));`",
      "При `get_min()`: `self.st.last().unwrap().1`."
    ]
  },
  {
    id: "rc_088", num: 88, diff: "Easy", tag: "Стек/Очередь",
    title: "Бейсбольный счёт (Stack Ops)",
    prompt: "Обработай операции: число → добавить в очки, `\"+\"` → сумма 2 последних, `\"D\"` → удвоить последнее, `\"C\"` → удалить последнее. Верни сумму.",
    example: "[\"5\",\"2\",\"C\",\"D\",\"+\"] → 30",
    starter: "pub fn cal_points(ops: Vec<&str>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(cal_points(vec![\"5\",\"2\",\"C\",\"D\",\"+\"]), 30); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Держи `let mut st: Vec<i32> = vec![];` и делай `match op`.",
      "`\"C\" => { st.pop(); }`, `\"D\" => st.push(st.last().unwrap() * 2)`, `\"+\" => ...`, `_ => st.push(op.parse().unwrap())`."
    ]
  },
  {
    id: "rc_089", num: 89, diff: "Medium", tag: "Стек/Очередь",
    title: "K-й по величине (BinaryHeap)",
    prompt: "Найди k-й наибольший элемент в массиве, используя кучу `BinaryHeap` или быстрый выбор.",
    example: "[3,2,1,5,6,4], k = 2 → 5",
    starter: "use std::collections::BinaryHeap;\npub fn find_kth_largest(nums: Vec<i32>, k: usize) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(find_kth_largest(vec![3,2,1,5,6,4], 2), 5); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "`BinaryHeap::from(nums)` создаёт Max-Heap за O(n)!",
      "Сделай `.pop()` ровно `k - 1` раз, затем верни `heap.pop().unwrap()`."
    ]
  },
  {
    id: "rc_090", num: 90, diff: "Easy", tag: "Стек/Очередь",
    title: "Симуляция очереди (VecDeque)",
    prompt: "Даны числа в `VecDeque`: перемести первый элемент в конец ровно `k` раз и верни итоговый `Vec<i32>`.",
    example: "[1,2,3,4], k = 2 → [3,4,1,2]",
    starter: "use std::collections::VecDeque;\npub fn cycle_queue(nums: Vec<i32>, k: usize) -> Vec<i32> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(cycle_queue(vec![1,2,3,4], 2), vec![3,4,1,2]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Создай `let mut q = VecDeque::from(nums);`.",
      "В цикле `0..k`: `if let Some(x) = q.pop_front() { q.push_back(x); }`.",
      "В конце верни `q.into()`."
    ]
  },
  {
    id: "rc_091", num: 91, diff: "Easy", tag: "Ownership/Result",
    title: "Безопасное извлечение из HashMap",
    prompt: "Верни `Ok(value)` по ключу из `HashMap<&str, i32>`, либо `Err(format!(\"missing: {}\", key))`.",
    example: "key=\"hp\" → Ok(100)",
    starter: "use std::collections::HashMap;\npub fn get_stat(map: &HashMap<&str, i32>, key: &str) -> Result<i32, String> {\n    // твой код\n    Err(\"todo\".into())\n}",
    testHarness: "fn main() { let mut m = HashMap::new(); m.insert(\"hp\", 100); assert_eq!(get_stat(&m, \"hp\"), Ok(100)); assert_eq!(get_stat(&m, \"mp\"), Err(\"missing: mp\".into())); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "`map.get(key).copied()` даёт `Option<i32>`.",
      "Преврати в Result через `.ok_or_else(|| format!(\"missing: {}\", key))`!"
    ]
  },
  {
    id: "rc_092", num: 92, diff: "Medium", tag: "Ownership/Result",
    title: "Трейт Printable для разных структур",
    prompt: "Реализуй трейт `Score` для `Player(i32)` (вернуть число) и для `Team(Vec<i32>)` (сумма).",
    example: "Team(vec![10, 20]).score() → 30",
    starter: "pub trait Score { fn score(&self) -> i32; }\npub struct Player(pub i32);\npub struct Team(pub Vec<i32>);\n// Реализуй Score для Player и Team:\n",
    testHarness: "fn main() { let p = Player(15); let t = Team(vec![10, 20]); assert_eq!(p.score() + t.score(), 45); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "`impl Score for Player { fn score(&self) -> i32 { self.0 } }`",
      "`impl Score for Team { fn score(&self) -> i32 { self.0.iter().sum() } }`"
    ]
  },
  {
    id: "rc_093", num: 93, diff: "Medium", tag: "Ownership/Result",
    title: "Дженерик-обмен (Generic Swap)",
    prompt: "Напиши дженерик-функцию `swap_pair<T>(p: (T, T)) -> (T, T)` (работает без `Copy` даже со `String`!).",
    example: "(\"a\", \"b\") → (\"b\", \"a\")",
    starter: "pub fn swap_pair<T>(p: (T, T)) -> (T, T) {\n    // твой код\n    p\n}",
    testHarness: "fn main() { assert_eq!(swap_pair((String::from(\"a\"), String::from(\"b\"))), (String::from(\"b\"), String::from(\"a\"))); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "В Rust деструктуризация кортежа `(p.1, p.0)` просто перемещает владение элементами — `Copy` не нужен!",
      "`(p.1, p.0)`"
    ]
  },
  {
    id: "rc_094", num: 94, diff: "Medium", tag: "Ownership/Result",
    title: "Счётчик на Struct + impl (&mut self)",
    prompt: "Реализуй `Counter`: `inc(&mut self)` (+1), `add(&mut self, n: i32)`, `get(&self) -> i32`.",
    example: "new().inc(); add(4) → 5",
    starter: "pub struct Counter { val: i32 }\nimpl Counter {\n    pub fn new() -> Self { Self { val: 0 } }\n    pub fn inc(&mut self) { /* */ }\n    pub fn add(&mut self, n: i32) { /* */ }\n    pub fn get(&self) -> i32 { 0 }\n}",
    testHarness: "fn main() { let mut c = Counter::new(); c.inc(); c.add(4); assert_eq!(c.get(), 5); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Методы, которые меняют структуру, принимают `&mut self`, а чтение — `&self`.",
      "`self.val += 1;`, `self.val += n;`, `self.val`."
    ]
  },
  {
    id: "rc_095", num: 95, diff: "Medium", tag: "Ownership/Result",
    title: "Cow (Copy-on-Write) или условное изменение",
    prompt: "Если строка содержит пробелы — замени пробелы на `_` и верни новый `String`, иначе верни `Cow::Borrowed(s)` без аллокаций!",
    example: "\"hi rust\" → Owned(\"hi_rust\"), \"rust\" → Borrowed(\"rust\")",
    starter: "use std::borrow::Cow;\npub fn sanitize<'a>(s: &'a str) -> Cow<'a, str> {\n    // твой код\n    Cow::Borrowed(s)\n}",
    testHarness: "fn main() { assert!(matches!(sanitize(\"rust\"), Cow::Borrowed(\"rust\"))); assert_eq!(sanitize(\"hi rust\").as_ref(), \"hi_rust\"); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Проверь `if s.contains(' ')` → `Cow::Owned(s.replace(' ', \"_\"))`.",
      "Иначе `Cow::Borrowed(s)`."
    ]
  },

  // === 96..120: DP И АЛГОРИТМЫ (Medium / Hard) ===
  {
    id: "rc_096", num: 96, diff: "Easy", tag: "DP/Алгоритмы",
    title: "Climbing Stairs (Лестница)",
    prompt: "Можно шагать на 1 или 2 ступеньки. Сколькими способами можно подняться на `n`-ю ступеньку?",
    example: "n = 3 → 3 (1+1+1, 1+2, 2+1), n = 5 → 8",
    starter: "pub fn climb_stairs(n: i32) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(climb_stairs(2), 2); assert_eq!(climb_stairs(3), 3); assert_eq!(climb_stairs(5), 8); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "`ways(n) = ways(n-1) + ways(n-2)` — это Фибоначчи со стартом `1, 1`!",
      "Заведи `mut a = 1; mut b = 1;` и в цикле `for _ in 0..n` делай `(a, b) = (b, a + b)`."
    ]
  },
  {
    id: "rc_097", num: 97, diff: "Medium", tag: "DP/Алгоритмы",
    title: "House Robber (Грабитель домов)",
    prompt: "В домах лежат деньги `nums`. Нельзя грабить два соседних дома. Какой максимум можно унести?",
    example: "[2, 7, 9, 3, 1] → 12 (2 + 9 + 1)",
    starter: "pub fn rob(nums: Vec<i32>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(rob(vec![1,2,3,1]), 4); assert_eq!(rob(vec![2,7,9,3,1]), 12); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Помни два состояния: `prev2` (до позапрошлого дома) и `prev1` (максимум до предыдущего).",
      "Для дома с суммой `x`: `let cur = prev1.max(prev2 + x);`.",
      "Сдвигай `prev2 = prev1; prev1 = cur;`."
    ]
  },
  {
    id: "rc_098", num: 98, diff: "Medium", tag: "DP/Алгоритмы",
    title: "Coin Change (Минимум монет)",
    prompt: "Дан набор номиналов `coins` и сумма `amount`. Какое минимальное количество монет нужно для сдачи (или `-1`)?",
    example: "coins = [1, 2, 5], amount = 11 → 3 (5+5+1)",
    starter: "pub fn coin_change(coins: Vec<i32>, amount: i32) -> i32 {\n    // твой код\n    -1\n}",
    testHarness: "fn main() { assert_eq!(coin_change(vec![1,2,5], 11), 3); assert_eq!(coin_change(vec![2], 3), -1); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Заведи массив `dp = vec![amount + 1; (amount + 1) as usize]; dp[0] = 0;`.",
      "Для каждой суммы `a` от `1..=amount` и каждой монеты `c <= a`:",
      "`dp[a] = dp[a].min(dp[a - c] + 1);`. Если `dp[amount] > amount` → `-1`."
    ]
  },
  {
    id: "rc_099", num: 99, diff: "Medium", tag: "DP/Алгоритмы",
    title: "Jump Game (Допрыгнуть до конца)",
    prompt: "`nums[i]` — макс. длина прыжка с позиции `i`. Можно ли допрыгнуть от 0 до последнего индекса?",
    example: "[2,3,1,1,4] → true, [3,2,1,0,4] → false",
    starter: "pub fn can_jump(nums: Vec<i32>) -> bool {\n    // твой код\n    false\n}",
    testHarness: "fn main() { assert!(can_jump(vec![2,3,1,1,4])); assert!(!can_jump(vec![3,2,1,0,4])); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Жадное правило: держи самую дальнюю достижимую позицию `mut reach = 0`.",
      "Если на шаге `i` стало `i > reach` — застряли (`return false`)!",
      "Иначе обновляй `reach = reach.max(i + nums[i] as usize)`."
    ]
  },
  {
    id: "rc_100", num: 100, diff: "Medium", tag: "DP/Алгоритмы",
    title: "Уникальные пути (Unique Paths)",
    prompt: "Робот в углу `(0,0)` сетки `m x n` двигается только вправо или вниз. Сколько путей до `(m-1, n-1)`?",
    example: "m = 3, n = 7 → 28",
    starter: "pub fn unique_paths(m: usize, n: usize) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(unique_paths(3, 7), 28); assert_eq!(unique_paths(3, 2), 3); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Хватит 1D-строки `let mut dp = vec![1; n];`!",
      "Повтори `m - 1` раз: для `j` от `1..n` прибавляй `dp[j] += dp[j - 1];`.",
      "Ответ в `dp[n - 1]`."
    ]
  },
  {
    id: "rc_101", num: 101, diff: "Medium", tag: "DP/Алгоритмы",
    title: "Longest Increasing Subsequence (LIS)",
    prompt: "Найди длину самой длинной строго возрастающей подпоследовательности.",
    example: "[10,9,2,5,3,7,101,18] → 4 ([2,3,7,101])",
    starter: "pub fn length_of_lis(nums: Vec<i32>) -> usize {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(length_of_lis(vec![10,9,2,5,3,7,101,18]), 4); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Паттерн `tails` за O(n log n): поддерживай отсортированный `Vec<i32>` лучших хвостов.",
      "Для каждого `x`: найди место `pos = tails.partition_point(|&t| t < x)`.",
      "Если `pos == tails.len()`, делай `tails.push(x)`, иначе `tails[pos] = x`."
    ]
  },
  {
    id: "rc_102", num: 102, diff: "Medium", tag: "DP/Алгоритмы",
    title: "Количество островов (DFS на сетке)",
    prompt: "Дана карта из `'1'` (суша) и `'0'` (вода). Посчитай количество островов (соседи по вертикали и горизонтали).",
    example: "1 остров из смежных '1'",
    starter: "pub fn num_islands(mut grid: Vec<Vec<char>>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { let g = vec![vec!['1','1','0'],vec!['0','1','0'],vec!['0','0','1']]; assert_eq!(num_islands(g), 2); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Встретил `'1'` → прибавляй `count += 1` и затапливай весь остров DFS-рекурсией, меняя `'1'` на `'0'`.",
      "Напиши рекурсивную `fn dfs(g: &mut Vec<Vec<char>>, r: isize, c: isize)` с проверкой границ."
    ]
  },
  {
    id: "rc_103", num: 103, diff: "Medium", tag: "DP/Алгоритмы",
    title: "Генератор скобок (Backtracking)",
    prompt: "Сколько правильных скобочных последовательностей длины `2 * n` существует? Верни все или их вектор (для `n=2`: 2 штуки).",
    example: "n = 2 → [\"(())\", \"()()\"]",
    starter: "pub fn generate_parenthesis(n: usize) -> Vec<String> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { let mut r = generate_parenthesis(2); r.sort(); assert_eq!(r, vec![\"(())\", \"()()\"]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Backtracking `dfs(open, close, cur, res)`: пока `open < n`, можно добавить `'('`.",
      "Пока `close < open`, можно добавить `')'`.",
      "Когда `cur.len() == 2 * n`, пушь в `res`."
    ]
  },
  {
    id: "rc_104", num: 104, diff: "Medium", tag: "DP/Алгоритмы",
    title: "Все подмножества (Subsets)",
    prompt: "Верни количество всех подмножеств массива из `n` уникальных элементов или сами подмножества (2ⁿ).",
    example: "[1, 2] → 4 подмножества",
    starter: "pub fn subsets(nums: Vec<i32>) -> Vec<Vec<i32>> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(subsets(vec![1,2,3]).len(), 8); assert_eq!(subsets(vec![]).len(), 1); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Начни с `let mut res = vec![vec![]];`.",
      "Для каждого числа `x` бери копии всех существующих подмножеств в `res`, добавляй в каждую `x` и пушь обратно!",
      "`for x in nums { let n = res.len(); for i in 0..n { let mut s = res[i].clone(); s.push(x); res.push(s); } }`"
    ]
  },
  {
    id: "rc_105", num: 105, diff: "Medium", tag: "DP/Алгоритмы",
    title: "Максимальное произведение подмассива",
    prompt: "Найди непрерывный подмассив с наибольшим произведением (учти отрицательные числа!).",
    example: "[2, 3, -2, 4] → 6, [-2, 0, -1] → 0",
    starter: "pub fn max_product(nums: Vec<i32>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(max_product(vec![2,3,-2,4]), 6); assert_eq!(max_product(vec![-2,3,-4]), 24); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Держи оба значения: и текущий максимум `hi`, и текущий минимум `lo` (ведь минус на минус даст плюс!).",
      "Если `x < 0`, поменяй местами `std::mem::swap(&mut hi, &mut lo)` перед умножением!"
    ]
  },
  {
    id: "rc_106", num: 106, diff: "Medium", tag: "DP/Алгоритмы",
    title: "Word Break (Разбиение строки)",
    prompt: "Можно ли разбить строку `s` на слова из словаря `dict`?",
    example: "\"leetcode\", [\"leet\",\"code\"] → true",
    starter: "pub fn word_break(s: String, dict: Vec<&str>) -> bool {\n    // твой код\n    false\n}",
    testHarness: "fn main() { assert!(word_break(\"leetcode\".into(), vec![\"leet\",\"code\"])); assert!(!word_break(\"catsandog\".into(), vec![\"cats\",\"dog\",\"sand\"])); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "`let mut dp = vec![false; s.len() + 1]; dp[0] = true;`.",
      "Для `i` от `1..=s.len()`: если для какого-то слова `w` выполняется `dp[i - w.len()]` и `&s[i - w.len()..i] == *w` → `dp[i] = true`."
    ]
  },
  {
    id: "rc_107", num: 107, diff: "Hard", tag: "DP/Алгоритмы",
    title: "Дождевая вода (Trapping Rain Water)",
    prompt: "Сколько воды накопится между столбцами высот `height` после дождя?",
    example: "[0,1,0,2,1,0,1,3,2,1,2,1] → 6",
    starter: "pub fn trap(height: Vec<i32>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(trap(vec![0,1,0,2,1,0,1,3,2,1,2,1]), 6); assert_eq!(trap(vec![4,2,0,3,2,5]), 9); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Два указателя `l = 0`, `r = height.len() - 1` + `l_max = 0`, `r_max = 0`.",
      "Если `height[l] < height[r]`: обнови `l_max`, прибавь `l_max - height[l]`, сдвинь `l += 1`.",
      "Иначе обнови `r_max`, прибавь `r_max - height[r]`, сдвинь `r -= 1`."
    ]
  },
  {
    id: "rc_108", num: 108, diff: "Hard", tag: "DP/Алгоритмы",
    title: "Расстояние Левенштейна (Edit Distance)",
    prompt: "Минимум вставок/удалений/замен, чтобы превратить слово `w1` в слово `w2`.",
    example: "\"horse\", \"ros\" → 3",
    starter: "pub fn min_distance(w1: String, w2: String) -> usize {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(min_distance(\"horse\".into(), \"ros\".into()), 3); assert_eq!(min_distance(\"intention\".into(), \"execution\".into()), 5); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Классическое DP `dp[i][j]` по байтам `a = w1.as_bytes()`, `b = w2.as_bytes()`.",
      "Если `a[i-1] == b[j-1]` → `dp[i-1][j-1]`, иначе `1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])`."
    ]
  },
  {
    id: "rc_109", num: 109, diff: "Hard", tag: "DP/Алгоритмы",
    title: "Самый длинный палиндром в строке",
    prompt: "Верни длину самого длинного непрерывного палиндрома внутри строки `s`.",
    example: "\"babad\" → 3 (\"bab\" или \"aba\")",
    starter: "pub fn longest_pal_len(s: String) -> usize {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(longest_pal_len(\"babad\".into()), 3); assert_eq!(longest_pal_len(\"cbbd\".into()), 2); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Расширение от центра вокруг каждого индекса `i`: `(i, i)` и `(i, i+1)`.",
      "Запоминай `best = best.max((r - l + 1) as usize)`."
    ]
  },
  {
    id: "rc_110", num: 110, diff: "Hard", tag: "DP/Алгоритмы",
    title: "Минимальная сумма пути в матрице",
    prompt: "Найди минимальную сумму от `(0,0)` до правого нижнего угла (шаги только вниз и вправо).",
    example: "[[1,3,1],[1,5,1],[4,2,1]] → 7 (1+3+1+1+1)",
    starter: "pub fn min_path_sum(mut grid: Vec<Vec<i32>>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(min_path_sum(vec![vec![1,3,1],vec![1,5,1],vec![4,2,1]]), 7); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Обновляй саму матрицу `grid` на месте!",
      "Для первой строки прибавляй левого соседа, для первого столбца — верхнего, для остальных — `min(top, left)`."
    ]
  },
  {
    id: "rc_111", num: 111, diff: "Medium", tag: "Числа",
    title: "Поиск в сдвинутом массиве",
    prompt: "Найди индекс `target` в отсортированном сдвинутом массиве `[4,5,6,7,0,1,2]` за O(log n), или `-1`.",
    example: "[4,5,6,7,0,1,2], 0 → 4",
    starter: "pub fn search_rotated(nums: Vec<i32>, target: i32) -> i32 {\n    // твой код\n    -1\n}",
    testHarness: "fn main() { assert_eq!(search_rotated(vec![4,5,6,7,0,1,2], 0), 4); assert_eq!(search_rotated(vec![4,5,6,7,0,1,2], 3), -1); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "При делении пополам одна из половин `[l..mid]` или `[mid..r]` ВСЕГДА отсортирована!",
      "Проверь `if nums[l] <= nums[mid]`: если `target` попадает в `[nums[l]..nums[mid]]`, иди влево, иначе вправо."
    ]
  },
  {
    id: "rc_112", num: 112, diff: "Medium", tag: "Массивы",
    title: "Максимум в окне (Sliding Window Max)",
    prompt: "Окно шириной `k` едет по массиву. Верни максимум для каждой позиции окна.",
    example: "[1,3,-1,-3,5,3,6,7], k = 3 → [3,3,5,5,6,7]",
    starter: "use std::collections::VecDeque;\npub fn max_sliding_window(nums: Vec<i32>, k: usize) -> Vec<i32> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(max_sliding_window(vec![1,3,-1,-3,5,3,6,7], 3), vec![3,3,5,5,6,7]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Монотонная убывающая `VecDeque<usize>` (хранит индексы).",
      "Спереди выкидывай выехавшие индексы (`<= i - k`), сзади выкидывай индексы с меньшими значениями (`nums[back] <= nums[i]`).",
      "При `i + 1 >= k` пушь `nums[*dq.front().unwrap()]`."
    ]
  },
  {
    id: "rc_113", num: 113, diff: "Medium", tag: "DP/Алгоритмы",
    title: "Кодирование декодера (Decode Ways)",
    prompt: "А=1 .. Z=26. Сколькими способами можно декодировать строку цифр `s`?",
    example: "\"226\" → 3 (\"BZ\", \"VF\", \"BBF\")",
    starter: "pub fn num_decodings(s: String) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(num_decodings(\"226\".into()), 3); assert_eq!(num_decodings(\"06\".into()), 0); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "`let b = s.as_bytes();` если `b[0] == b'0'` верни `0`.",
      "Для каждого шага проверяй 1 цифру (`!= '0'`) и 2 цифры (`10..=26`)."
    ]
  },
  {
    id: "rc_114", num: 114, diff: "Easy", tag: "Массивы",
    title: "Треугольник Паскаля (n строк)",
    prompt: "Сгенерируй первые `num_rows` строк треугольника Паскаля.",
    example: "4 → [[1],[1,1],[1,2,1],[1,3,3,1]]",
    starter: "pub fn pascal(num_rows: usize) -> Vec<Vec<i32>> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(pascal(4), vec![vec![1],vec![1,1],vec![1,2,1],vec![1,3,3,1]]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Для строки `r` создай `let mut row = vec![1; r + 1];`.",
      "Для внутренних `c` от `1..r`: `row[c] = res[r-1][c-1] + res[r-1][c]`."
    ]
  },
  {
    id: "rc_115", num: 115, diff: "Easy", tag: "Биты/Математика",
    title: "Подсчёт битов от 0 до n",
    prompt: "Для каждого числа `0..=n` верни количество единиц в его двоичной записи за O(n).",
    example: "n = 5 → [0, 1, 1, 2, 1, 2]",
    starter: "pub fn count_bits(n: usize) -> Vec<i32> {\n    // твой код\n    vec![]\n}",
    testHarness: "fn main() { assert_eq!(count_bits(5), vec![0,1,1,2,1,2]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "DP-формула: `dp[i] = dp[i >> 1] + (i & 1) as i32;`!",
      "Либо `(0..=n).map(|x| x.count_ones() as i32).collect()`."
    ]
  },
  {
    id: "rc_116", num: 116, diff: "Medium", tag: "Массивы",
    title: "Поиск первого и последнего индекса",
    prompt: "В отсортированном массиве найди диапазон `[first, last]` вхождения `target`, или `[-1, -1]`.",
    example: "[5,7,7,8,8,10], 8 → [3, 4]",
    starter: "pub fn search_range(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    // твой код\n    vec![-1, -1]\n}",
    testHarness: "fn main() { assert_eq!(search_range(vec![5,7,7,8,8,10], 8), vec![3,4]); assert_eq!(search_range(vec![5,7], 6), vec![-1,-1]); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "`let l = nums.partition_point(|&x| x < target);`",
      "`let r = nums.partition_point(|&x| x <= target);`",
      "Если `l == r` → `vec![-1, -1]`, иначе `vec![l as i32, (r - 1) as i32]`."
    ]
  },
  {
    id: "rc_117", num: 117, diff: "Hard", tag: "DP/Алгоритмы",
    title: "N-Queens (Количество расстановок ферзей)",
    prompt: "Сколько существует способов расставить `n` ферзей на доске `n x n`, чтобы они не били друг друга?",
    example: "n = 4 → 2, n = 1 → 1",
    starter: "pub fn total_n_queens(n: i32) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(total_n_queens(4), 2); assert_eq!(total_n_queens(1), 1); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Рекурсия по строкам `row`: передавай занятые столбцы и две диагонали (удобно битовыми масками `cols`, `d1`, `d2`)!",
      "На каждом шаге свободные биты в строке: `let mut avail = ((1 << n) - 1) & !(cols | d1 | d2);`."
    ]
  },
  {
    id: "rc_118", num: 118, diff: "Medium", tag: "Два указателя",
    title: "Минимальная длина подмассива >= target",
    prompt: "Дан массив положительных чисел. Найди минимальную длину подмассива с суммой `>= target` (или `0`).",
    example: "target = 7, [2,3,1,2,4,3] → 2 ([4,3])",
    starter: "pub fn min_sub_array_len(target: i32, nums: Vec<i32>) -> i32 {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(min_sub_array_len(7, vec![2,3,1,2,4,3]), 2); assert_eq!(min_sub_array_len(11, vec![1,1,1]), 0); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Sliding Window: прибавляй `nums[r]` к `sum`.",
      "Пока `sum >= target`, обновляй минимум `(r - l + 1)` и вычитай `nums[l]`, сдвигая `l += 1`."
    ]
  },
  {
    id: "rc_119", num: 119, diff: "Hard", tag: "HashMap",
    title: "Первый отсутствующий положительный (First Missing Positive)",
    prompt: "Найди наименьшее пропущенное целое число `>= 1` за O(n) времени и O(1) памяти!",
    example: "[3, 4, -1, 1] → 2, [7, 8, 9] → 1",
    starter: "pub fn first_missing_positive(mut nums: Vec<i32>) -> i32 {\n    // твой код\n    1\n}",
    testHarness: "fn main() { assert_eq!(first_missing_positive(vec![3,4,-1,1]), 2); assert_eq!(first_missing_positive(vec![7,8,9]), 1); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Циклическая сортировка: каждое число `x` в `1..=n` поставь на индекс `x - 1` (`nums.swap(i, (x - 1) as usize)`).",
      "Затем найди первый индекс `i`, где `nums[i] != (i + 1) as i32`, и верни `(i + 1) as i32`."
    ]
  },
  {
    id: "rc_120", num: 120, diff: "Hard", tag: "DP/Алгоритмы",
    title: "ФИНАЛ АРЕНЫ: Наибольшая общая подпоследовательность (LCS)",
    prompt: "Даны две строки `s1` и `s2`. Найди длину их самой длинной общей подпоследовательности!",
    example: "\"abcde\", \"ace\" → 3",
    starter: "pub fn lcs(s1: String, s2: String) -> usize {\n    // твой код\n    0\n}",
    testHarness: "fn main() { assert_eq!(lcs(\"abcde\".into(), \"ace\".into()), 3); assert_eq!(lcs(\"abc\".into(), \"def\".into()), 0); println!(\"ALL_TESTS_PASSED\"); }",
    hints: [
      "Классическое 2D DP `dp[i][j]` по байтам `a = s1.as_bytes()`, `b = s2.as_bytes()`.",
      "Если `a[i-1] == b[j-1]` → `dp[i-1][j-1] + 1`.",
      "Иначе `dp[i-1][j].max(dp[i][j-1])`. Ответ в `dp[a.len()][b.len()]`!"
    ]
  }
];

