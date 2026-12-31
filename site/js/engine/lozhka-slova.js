// Словарь продуктов для пересчёта мер: плотность ro (г/мл), коэффициент горки, признак жидкости.
// Объёмы мер: ч. л. = 5 мл, д. л. = 10 мл, ст. л. = 15 мл, стакан = 200 мл, гранёный до краёв = 250 мл.
// Опорные массы сверены по таблицам «Гастроном» (gastronom.ru), Food.ru и «Сборнику рецептур» (skitalets.ru).

export const GRUPPY = [
  ['vse', 'Все группы'],
  ['sahar', 'Сахар и сладкое'],
  ['sol', 'Соль и добавки'],
  ['muka', 'Мука и крахмал'],
  ['krupy', 'Крупы и бобовые'],
  ['zhidkosti', 'Жидкости и соусы'],
  ['masla', 'Масла и жиры'],
  ['specii', 'Специи и травы'],
  ['molochnoe', 'Молочное'],
  ['yagody', 'Ягоды и орехи'],
  ['vypechka', 'Для выпечки'],
];

export const MERY = {
  ch: { k: 'ch', n: 'чайная ложка', kor: 'ч. л.', ml: 5, gorka: true },
  ds: { k: 'ds', n: 'десертная ложка', kor: 'д. л.', ml: 10, gorka: true },
  st: { k: 'st', n: 'столовая ложка', kor: 'ст. л.', ml: 15, gorka: true },
  s200: { k: 's200', n: 'стакан 200 мл', kor: 'стакан 200 мл', ml: 200, gorka: false },
  s250: { k: 's250', n: 'гранёный стакан 250 мл', kor: 'стакан 250 мл', ml: 250, gorka: false },
  g: { k: 'g', n: 'граммы', kor: 'г', ml: null, gorka: false },
  ml: { k: 'ml', n: 'миллилитры', kor: 'мл', ml: 1, gorka: false },
};

// Американские меры (для справочного раздела)
export const US_MERY = [
  ['1 tsp (чайная)', '4,9 мл ≈ 5 мл'],
  ['1 tbsp (столовая)', '14,8 мл ≈ 15 мл'],
  ['1 fl oz (жидкая унция)', '29,6 мл ≈ 30 мл'],
  ['1 cup (чашка)', '236,6 мл ≈ 240 мл'],
];

// [id, название, группа, плотность г/мл, множитель горки, жидкость?]
const SYROE = [
  // Сахар и сладкое (10)
  ['sahar', 'Сахар-песок', 'sahar', 0.85, 1.35, false],
  ['sahar-kor', 'Сахар коричневый', 'sahar', 0.82, 1.35, false],
  ['sahar-pudra', 'Сахарная пудра', 'sahar', 0.68, 1.45, false],
  ['med', 'Мёд жидкий', 'sahar', 1.38, 1.25, false],
  ['varene', 'Варенье', 'sahar', 1.32, 1.25, false],
  ['dzhem', 'Джем густой', 'sahar', 1.30, 1.25, false],
  ['sirop', 'Сироп сахарный', 'sahar', 1.30, 1.0, true],
  ['klen-sirop', 'Кленовый сироп', 'sahar', 1.32, 1.0, true],
  ['sgushchenka', 'Сгущённое молоко', 'sahar', 1.28, 1.2, false],
  ['fruktoza', 'Фруктоза', 'sahar', 0.78, 1.35, false],

  // Соль и добавки (8)
  ['sol', 'Соль мелкая', 'sol', 1.20, 1.45, false],
  ['sol-krupnaya', 'Соль крупная', 'sol', 1.15, 1.40, false],
  ['sol-morskaya', 'Соль морская', 'sol', 1.18, 1.35, false],
  ['soda', 'Сода пищевая', 'sol', 1.15, 1.45, false],
  ['limon-kislota', 'Лимонная кислота', 'sol', 0.90, 1.35, false],
  ['zhelatin', 'Желатин в гранулах', 'sol', 0.72, 1.35, false],
  ['agar', 'Агар-агар', 'sol', 0.50, 1.40, false],
  ['pektin', 'Пектин', 'sol', 0.65, 1.40, false],

  // Мука и крахмал (10)
  ['muka', 'Мука пшеничная', 'muka', 0.65, 1.55, false],
  ['muka-rzhanaya', 'Мука ржаная', 'muka', 0.62, 1.55, false],
  ['muka-kukuruznaya', 'Мука кукурузная', 'muka', 0.65, 1.50, false],
  ['muka-risovaya', 'Мука рисовая', 'muka', 0.70, 1.50, false],
  ['muka-ovsyana', 'Мука овсяная', 'muka', 0.55, 1.50, false],
  ['muka-grechnevaya', 'Мука гречневая', 'muka', 0.60, 1.50, false],
  ['muka-mindalnaya', 'Мука миндальная', 'muka', 0.48, 1.50, false],
  ['krahmal-kart', 'Крахмал картофельный', 'muka', 0.75, 1.50, false],
  ['krahmal-kuk', 'Крахмал кукурузный', 'muka', 0.65, 1.50, false],
  ['otrubi', 'Отруби пшеничные', 'muka', 0.28, 1.45, false],

  // Крупы и бобовые (14)
  ['ris', 'Рис белый', 'krupy', 0.90, 1.30, false],
  ['ris-buryy', 'Рис бурый', 'krupy', 0.85, 1.30, false],
  ['grechka', 'Гречневая крупа', 'krupy', 0.84, 1.30, false],
  ['manka', 'Манная крупа', 'krupy', 0.80, 1.40, false],
  ['psheno', 'Пшено', 'krupy', 0.88, 1.30, false],
  ['perlovka', 'Перловая крупа', 'krupy', 0.92, 1.25, false],
  ['yachka', 'Ячневая крупа', 'krupy', 0.74, 1.35, false],
  ['gerkules', 'Овсяные хлопья', 'krupy', 0.36, 1.40, false],
  ['bulgur', 'Булгур', 'krupy', 0.88, 1.30, false],
  ['kuskus', 'Кускус', 'krupy', 0.80, 1.35, false],
  ['goroh', 'Горох колотый', 'krupy', 0.92, 1.25, false],
  ['chechevica', 'Чечевица', 'krupy', 0.86, 1.25, false],
  ['fasol', 'Фасоль сухая', 'krupy', 0.88, 1.20, false],
  ['pshenichnaya-krupa', 'Пшеничная крупа', 'krupy', 0.82, 1.35, false],

  // Жидкости и соусы (12)
  ['voda', 'Вода', 'zhidkosti', 1.00, 1.0, true],
  ['uksus', 'Уксус 9 %', 'zhidkosti', 1.01, 1.0, true],
  ['soevyy-sous', 'Соевый соус', 'zhidkosti', 1.15, 1.0, true],
  ['limon-sok', 'Лимонный сок', 'zhidkosti', 1.03, 1.0, true],
  ['bulon', 'Бульон', 'zhidkosti', 1.00, 1.0, true],
  ['tomat-sok', 'Томатный сок', 'zhidkosti', 1.04, 1.0, true],
  ['tomat-pasta', 'Томатная паста', 'zhidkosti', 1.20, 1.25, false],
  ['ketchup', 'Кетчуп', 'zhidkosti', 1.15, 1.20, false],
  ['mayonez', 'Майонез', 'zhidkosti', 0.96, 1.25, false],
  ['gorchica', 'Горчица готовая', 'zhidkosti', 1.08, 1.25, false],
  ['sok-apelsin', 'Апельсиновый сок', 'zhidkosti', 1.04, 1.0, true],
  ['rassol', 'Рассол', 'zhidkosti', 1.03, 1.0, true],

  // Масла и жиры (8)
  ['maslo-rast', 'Масло подсолнечное', 'masla', 0.92, 1.0, true],
  ['maslo-olivk', 'Масло оливковое', 'masla', 0.91, 1.0, true],
  ['maslo-kukuruz', 'Масло кукурузное', 'masla', 0.92, 1.0, true],
  ['maslo-lnyanoe', 'Масло льняное', 'masla', 0.93, 1.0, true],
  ['maslo-sliv', 'Масло сливочное мягкое', 'masla', 0.91, 1.25, false],
  ['maslo-toplenoe', 'Масло топлёное', 'masla', 0.92, 1.0, true],
  ['margarin', 'Маргарин растопленный', 'masla', 0.90, 1.0, true],
  ['maslo-kokos', 'Масло кокосовое жидкое', 'masla', 0.92, 1.0, true],

  // Специи и травы (10)
  ['perec-chernyy', 'Перец чёрный молотый', 'specii', 0.50, 1.50, false],
  ['paprika', 'Паприка молотая', 'specii', 0.48, 1.50, false],
  ['korica', 'Корица молотая', 'specii', 0.54, 1.50, false],
  ['kurkuma', 'Куркума', 'specii', 0.58, 1.50, false],
  ['imbir-mol', 'Имбирь молотый', 'specii', 0.44, 1.50, false],
  ['chesnok-suh', 'Чеснок сушёный', 'specii', 0.62, 1.45, false],
  ['koriandr', 'Кориандр молотый', 'specii', 0.45, 1.50, false],
  ['gvozdika', 'Гвоздика молотая', 'specii', 0.46, 1.50, false],
  ['ukrop-suh', 'Укроп сушёный', 'specii', 0.22, 1.45, false],
  ['petrushka-suh', 'Петрушка сушёная', 'specii', 0.20, 1.45, false],

  // Молочное (8)
  ['moloko', 'Молоко', 'molochnoe', 1.03, 1.0, true],
  ['kefir', 'Кефир', 'molochnoe', 1.03, 1.0, true],
  ['slivki-10', 'Сливки 10 %', 'molochnoe', 1.02, 1.0, true],
  ['slivki-33', 'Сливки 33 %', 'molochnoe', 1.00, 1.0, true],
  ['smetana', 'Сметана 20 %', 'molochnoe', 1.02, 1.25, false],
  ['yogurt', 'Йогурт натуральный', 'molochnoe', 1.04, 1.15, false],
  ['tvorog', 'Творог рассыпчатый', 'molochnoe', 0.78, 1.35, false],
  ['moloko-suhoe', 'Молоко сухое', 'molochnoe', 0.52, 1.50, false],

  // Ягоды и орехи (9)
  ['izyum', 'Изюм', 'yagody', 0.76, 1.25, false],
  ['kuraga-rez', 'Курага нарезанная', 'yagody', 0.72, 1.25, false],
  ['chernika', 'Черника свежая', 'yagody', 0.68, 1.20, false],
  ['malina', 'Малина свежая', 'yagody', 0.55, 1.20, false],
  ['smorodina', 'Смородина чёрная', 'yagody', 0.65, 1.20, false],
  ['klubnika', 'Клубника свежая', 'yagody', 0.60, 1.20, false],
  ['arahis', 'Арахис очищенный', 'yagody', 0.70, 1.25, false],
  ['mindal', 'Миндаль ядро', 'yagody', 0.65, 1.25, false],
  ['orehi-tolch', 'Орехи грецкие молотые', 'yagody', 0.60, 1.40, false],

  // Для выпечки (9)
  ['kakao', 'Какао-порошок', 'vypechka', 0.48, 1.55, false],
  ['razryhlitel', 'Разрыхлитель', 'vypechka', 0.90, 1.45, false],
  ['drozhzhi-suh', 'Дрожжи сухие', 'vypechka', 0.60, 1.40, false],
  ['drozhzhi-sv', 'Дрожжи прессованные', 'vypechka', 1.05, 1.20, false],
  ['vanil-sahar', 'Ванильный сахар', 'vypechka', 0.85, 1.40, false],
  ['mak', 'Мак пищевой', 'vypechka', 0.68, 1.40, false],
  ['kokos-struzh', 'Кокосовая стружка', 'vypechka', 0.38, 1.45, false],
  ['kunzhut', 'Кунжут', 'vypechka', 0.64, 1.40, false],
  ['suhari', 'Сухари панировочные', 'vypechka', 0.52, 1.45, false],
];

export const PRODUKTY = SYROE.map(([id, n, g, ro, gorka, zhidkoe]) => ({
  id,
  n,
  g,
  ro,
  gorka,
  zhidkoe,
  ch: Math.round(ro * 5 * 10) / 10,
  ds: Math.round(ro * 10 * 10) / 10,
  st: Math.round(ro * 15 * 10) / 10,
  s200: Math.round(ro * 200),
  s250: Math.round(ro * 250),
}));

export const PO_ID = Object.fromEntries(PRODUKTY.map((p) => [p.id, p]));
export const GRUPPA_NAZV = Object.fromEntries(GRUPPY);
