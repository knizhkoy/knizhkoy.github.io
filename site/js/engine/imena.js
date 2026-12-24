// Всё об имени для проекта «Тайна имени»: падежи, буквы и звуки, слово на каждую букву, секретный шифр.
// Это считается для любого имени; значение, тёзки и страны берутся из списка (imena.json).
const GLASNYE = 'аеёиоуыэюя';
const SHIPYASHCHIE = 'жшчщц';
const mal = (s) => s.toLowerCase();
const glasnaya = (b) => Boolean(b) && GLASNYE.includes(mal(b));
const bezYo = (s) => mal(s).replace(/ё/g, 'е');

/** Что набрали → имя с большой буквы, без цифр и лишних пробелов. «анна-мария» → «Анна-Мария». */
export const krasivo = (s) => mal(s ?? '').replace(/[^а-яё -]/g, '').replace(/\s+/g, ' ').replace(/^[ -]+|[ -]+$/g, '').replace(/(^|[ -])([а-яё])/g, (_, a, b) => a + b.toUpperCase());

/* ---------- Падежи ---------- */

const UBEGAET = { Лев: 'Льв', Пётр: 'Петр', Петр: 'Петр', Павел: 'Павл' };
const TRETYE = ['Любовь', 'Руфь', 'Юдифь', 'Эсфирь', 'Рахиль', 'Агарь', 'Адель', 'Нинель', 'Жизель']; // остальные женские имена на мягкий знак не склоняют
const UDARNAYA_YA = ['Алия', 'Зульфия', 'Альфия', 'Гульфия'];
const formy = (n, o, ...konec) => [n, ...konec.map((k) => o + k)];
function slovoPoPadezham(n, pol) {
  const o = n.slice(0, -1);
  const [k, p] = [mal(n.at(-1)), mal(n.at(-2) ?? '')];
  if (k === 'а') return formy(n, o, 'гкхжшчщ'.includes(p) && p ? 'и' : 'ы', 'е', 'у', SHIPYASHCHIE.includes(p) && p ? 'ей' : 'ой', 'е');
  if (k === 'я') {
    const d = p === 'и' && [...o.slice(0, -1)].some(glasnaya) && !UDARNAYA_YA.includes(n) ? 'и' : 'е'; // Марии, но Лие и Алие
    return formy(n, o, 'и', d, 'ю', n === 'Илья' ? 'ёй' : 'ей', d);
  }
  if (pol === 'm' && !glasnaya(k)) {
    if (k === 'й' || k === 'ь') return formy(n, o, 'я', 'ю', 'я', 'ем', p === 'и' ? 'и' : 'е');
    return formy(n, UBEGAET[n] ?? n, 'а', 'у', 'а', SHIPYASHCHIE.includes(k) ? 'ем' : 'ом', 'е');
  }
  if (pol !== 'm' && TRETYE.includes(n)) return [n, `${o}и`, `${o}и`, n, `${n}ю`, `${o}и`];
  return null;
}
/** Шесть форм по порядку: именительный, родительный, дательный, винительный, творительный, предложный. pol: m или zh. */
export function padezhi(name, pol) {
  const chasti = name.split(/([ -])/).map((c) => (/^[ -]$/.test(c) ? Array(6).fill(c) : slovoPoPadezham(c, pol) ?? Array(6).fill(c)));
  return Array.from({ length: 6 }, (_, i) => chasti.map((c) => c[i]).join(''));
}
const SPROSI = [
  ['Именительный', 'есть кто?', (f) => `${f} идёт в школу.`],
  ['Родительный', 'нет кого?', (f) => `Без ${f} скучно.`],
  ['Дательный', 'дам кому?', (f) => `Подарю ${f} открытку.`],
  ['Винительный', 'вижу кого?', (f) => `Позову ${f} в гости.`],
  ['Творительный', 'горжусь кем?', (f) => `Мы гордимся ${f}.`],
  ['Предложный', 'думаю о ком?', (f) => `Расскажу бабушке ${/^[аоуэи]/i.test(f) ? 'об' : 'о'} ${f}.`],
];
/** Строки таблицы: [падеж, вопрос, форма, предложение]. Имени нет — пустые места. */
export const tablicaPadezhey = (name, pol) => { const f = name ? padezhi(name, pol) : []; return SPROSI.map(([p, v, skazat], i) => [p, v, f[i] ?? '', f[i] ? skazat(f[i]) : '']); };

/* ---------- Буквы и звуки ---------- */

/** Сколько в имени букв, звуков и слогов. Мягкий знак звука не даёт; е, ё, ю, я в начале, после гласной и после ь дают два; двойная согласная — один долгий. */
export function razbor(name) {
  const b = [...mal(name).replace(/[^а-яё]/g, '')];
  const zvukov = b.reduce((s, c, i) => {
    const p = b[i - 1];
    if (c === 'ь' || c === 'ъ' || (c === p && !glasnaya(c))) return s;
    return s + ('еёюя'.includes(c) && (!p || glasnaya(p) || p === 'ь' || p === 'ъ') ? 2 : 1);
  }, 0);
  return { bukv: b.length, zvukov, slogov: b.filter(glasnaya).length };
}

/** Слова на каждую букву. На ё, й, ъ, ы, ь слов не начинают: там буква внутри. */
const SLOVA = {
  а: 'аккуратный артистичный активный', б: 'бодрый быстрый бережливый', в: 'весёлый внимательный вежливый', г: 'гостеприимный грамотный гордый', д: 'добрый дружелюбный деятельный',
  е: 'единственный естественный', ё: 'надёжный весёлый', ж: 'жизнерадостный жизнелюбивый', з: 'заботливый задорный звонкий', и: 'интересный искренний изобретательный', й: 'спокойный стойкий',
  к: 'красивый крепкий культурный', л: 'любознательный ловкий ласковый', м: 'мудрый мечтательный миролюбивый', н: 'находчивый неунывающий настойчивый', о: 'отзывчивый общительный остроумный',
  п: 'приветливый правдивый прилежный', р: 'решительный рассудительный радостный', с: 'смелый справедливый старательный', т: 'талантливый трудолюбивый терпеливый', у: 'умный умелый упорный',
  ф: 'фантастический феноменальный', х: 'храбрый хороший', ц: 'целеустремлённый', ч: 'честный чуткий', ш: 'шустрый шутливый', щ: 'щедрый', ъ: 'объективный', ы: 'смышлёный любопытный', ь: 'сильный самостоятельный',
  э: 'энергичный эрудированный', ю: 'юный юморной', я: 'яркий ясный',
};
const zhenskoe = (s) => (/[^гкхжшчщ]ий$/.test(s) ? s.replace(/ий$/, 'яя') : s.replace(/..$/, 'ая'));
/** [буква, слово] по порядку, слова не повторяются. */
export function poBukvam(name, pol) {
  const bylo = new Set();
  return [...name.replace(/[^а-яё]/gi, '')].map((b) => {
    const s = (SLOVA[mal(b)] ?? '').split(' ').find((q) => q && !bylo.has(q)) ?? '';
    bylo.add(s);
    return [b.toUpperCase(), s && pol !== 'm' ? zhenskoe(s) : s];
  });
}

/* ---------- Секретный шифр ---------- */

const ALFAVIT = 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя';
const MORZE = Object.fromEntries('а•– б–••• в•–– г––• д–•• е• ё• ж•••– з––•• и•• й•––– к–•– л•–•• м–– н–• о––– п•––• р•–• с••• т– у••– ф••–• х•••• ц–•–• ч–––• ш–––– щ––•– ъ––•–– ы–•–– ь–••– э••–•• ю••–– я•–•–'.split(' ').map((s) => [s[0], s.slice(1)]));
/** Буквы загранпаспорта. */
const LATINICA = Object.fromEntries('а a,б b,в v,г g,д d,е e,ё e,ж zh,з z,и i,й i,к k,л l,м m,н n,о o,п p,р r,с s,т t,у u,ф f,х kh,ц ts,ч ch,ш sh,щ shch,ъ ie,ы y,ь ,э e,ю iu,я ia'.split(',').map((s) => s.split(' ')));
/** Вся азбука для странички: [буква, номер, Морзе, латиница]. */
export const klyuch = () => [...ALFAVIT].map((b, i) => [b, i + 1, MORZE[b], LATINICA[b]]);
const sBolshoy = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const latinicey = (name) => name.split(/([ -])/).map((c) => sBolshoy([...mal(c)].map((b) => LATINICA[b] ?? b).join(''))).join('');
export function shifr(name) {
  const b = [...mal(name).replace(/[^а-яё]/g, '')];
  const nazad = sBolshoy([...b].reverse().join(''));
  return [
    [`Цифрами: ${b.map((c) => ALFAVIT.indexOf(c) + 1).join(' ')}`, 'Вместо каждой буквы стоит её номер в алфавите: А это 1, Б это 2.', 'z-cifry'],
    [`Азбукой Морзе: ${b.map((c) => MORZE[c]).join('\u00a0 ')}`, 'Точка это короткий сигнал, тире длинный. Так имя можно передать фонариком.', 'z-morze'],
    nazad === sBolshoy(b.join('')) ? [`Наоборот: ${nazad}`, 'Имя читается одинаково слева направо и справа налево. Такие слова называют палиндромами.', 'z-zerkalo'] : [`Наоборот: ${nazad}`, 'Так имя прочтёт тот, кто начнёт с конца.', 'z-zerkalo'],
    [`Латинскими буквами: ${latinicey(name)}`, 'Так имя пишут в загранпаспорте, чтобы его прочли в любой стране.', 'z-pasport'],
  ];
}

/* ---------- Имя из списка ---------- */

const YAZYK = {
  gr: 'из греческого языка.', lat: 'из латинского языка. На нём говорили в Древнем Риме.', evr: 'из древнееврейского языка.', slav: 'это славянское имя, оно родное для русского языка.', skan: 'из скандинавских языков. Его принесли на Русь варяги.',
  kelt: 'из языка кельтов, древних жителей Британии.', tyurk: 'из тюркских языков.', arab: 'из арабского языка.', germ: 'из языка древних германцев.', pers: 'из древнеперсидского языка.', egip: 'из языка Древнего Египта.',
};
const SCENA = { gr: 'otkuda-gr', lat: 'otkuda-lat', evr: 'otkuda-evr', slav: 'otkuda-slav', skan: 'otkuda-skan', kelt: 'otkuda-zamok', germ: 'otkuda-zamok', tyurk: 'otkuda-vostok', arab: 'otkuda-vostok', pers: 'otkuda-vostok', egip: 'otkuda-egip' };
const GDE = { en: 'В Англии', fr: 'Во Франции', it: 'В Италии', es: 'В Испании', de: 'В Германии', pl: 'В Польше', cz: 'В Чехии', gr: 'В Греции', sv: 'В Швеции', tr: 'В Турции', hu: 'В Венгрии' };
const perechen = (s) => (s?.length ? `${s.join(', ')}.` : '');
const stochkoy = (s) => (s ? s.replace(/[.!?]?$/, (q) => q || '.') : '');
/** Слово на листе → что туда вписать, если имя есть в списке. */
const VPISAT = {
  'Полное имя': (z, name) => `${name}.`,
  'Откуда пришло': (z) => YAZYK[z.yazyk],
  'Что значит': (z) => `«${z.zn}».`,
  История: (z) => z.ist,
  Именины: (z) => stochkoy(z.den),
  'Короткое имя': (z, name) => perechen(z.kor) || `${name}. Оно и так короткое.`,
  'Ласковое имя': (z) => perechen(z.lask),
  'Отчества от этого имени': (z) => perechen(z.otch),
  'Фамилии от этого имени': (z) => perechen(z.fam),
  'Моё имя': (z, name) => `${name}, «${z.zn}». Откуда оно: ${YAZYK[z.yazyk]}`,
};
/** Отчества получаются только от мужских имён. */
const OTCHESTVA = ['Отчества от этого имени', '', 1, 'Иванович, Ивановна'];
/** Листы, которые зависят от имени: сменили имя — старые правки на них не нужны. */
export const OT_IMENI = ['otkuda', 'formy', 'russkiy', 'bukvy', 'shifr', 'tyozki', 'knigi', 'strany', 'vyvod'];

/** Найти имя в списке: «Артем», «Софья», «Данила» — тоже. */
export function nayti(name, spisok) {
  const n = bezYo(name);
  const z = n && spisok.find((q) => bezYo(q.name) === n || q.eshche?.some(([e]) => bezYo(e) === n));
  return z ? { ...z, udar: z.eshche?.find(([e]) => bezYo(e) === n)?.[1] ?? z.udar } : null;
}
/** Чьё это короткое или ласковое имя: «Саша» → Александр, Александра. */
export const polnye = (vvod, spisok) => { const n = bezYo(krasivo(vvod)); return spisok.filter((z) => [...(z.kor ?? []), ...z.lask].some((k) => bezYo(k) === n)).map((z) => z.name); };
/** Мальчик или девочка, если имени в списке нет: угадываем по окончанию. */
export function ugadatPol(name) {
  if (/^(Илья|Никита|Данила|Кузьма|Фома|Лука|Савва|Сава|Добрыня|Гаврила|Иона|Мустафа|Муса|Иса|Али|Марсель)$/.test(name)) return 'm';
  return /([аяи]|овь|фь|[еоэ]ль|гуль|эт|ет|^Кармен|^Жасмин|^Ясмин)$/.test(name) && !/[аи]эль$/.test(name) ? 'zh' : 'm';
}

/** Данные страницы → они же, но с заполненными листами. vvod — что набрали; pol — m, zh или '' (угадать).
 *  → { D, name, pol, zapis }: zapis — строка списка или null. */
export function poImeni(D, vvod, spisok, pol = '') {
  const name = krasivo(vvod);
  if (!name) return { D, name, pol: pol || 'zh', zapis: null };
  const z = nayti(name, spisok);
  const p = z?.pol ?? (pol || ugadatPol(name));
  const r = razbor(name);
  /** Известное имя: что вписать нечего, того на листе и нет. Неизвестное: остаются строчки. */
  const slova = (bloki) => bloki?.flatMap((b) => {
    const chem = VPISAT[b[0]];
    if (!chem || b[1]) return [b]; // готовый текст не трогаем
    if (!z) return [b[0] === 'Полное имя' ? [b[0], `${name}.`, ...b.slice(2)] : b];
    const t = chem(z, name);
    return t ? [[b[0], t, ...b.slice(2)]] : [];
  });
  const kartochki = {
    shifr: shifr(name),
    ...(z && {
      tyozki: z.lyudi.map(([zn, kto, t]) => [kto, t, `z-${zn}`]),
      knigi: [...z.geroi, ...z.mesta].map(([zn, kto, t]) => [kto, t, `z-${zn}`]),
      strany: z.strany.map(([kod, pishut, chitayut, smysl]) => [chitayut, smysl ? `${GDE[kod]} есть имя с таким же смыслом. Пишут его так: ${pishut}.` : `${GDE[kod]} это имя звучит так. Пишут его: ${pishut}.`, `z-flag-${kod}`]),
    }),
  };
  const listy = D.listy.flatMap((l) => {
    if (l.id === 'oblozhka') return [{ ...l, kart: D.poPolu?.oblozhka?.[p] ?? l.kart }];
    if (l.id === 'russkiy') return [{ ...l, chisla: [['Букв', String(r.bukv)], ['Звуков', String(r.zvukov)], ['Слогов', String(r.slogov)], ['Ударный слог', z ? `${z.udar}-й` : r.slogov === 1 ? '1-й' : '']], razbor: `Имя существительное, собственное, одушевлённое, ${p === 'm' ? 'мужской' : 'женский'} род.`, ryady: tablicaPadezhey(name, p) }];
    if (l.id === 'bukvy') return [{ ...l, bukvy: poBukvam(name, p) }];
    if (kartochki[l.id]) return kartochki[l.id].length ? [{ ...l, karty: kartochki[l.id] }] : [];
    return [l.bloki ? { ...l, bloki: slova(l.bloki) } : l];
  });
  const vidy = Object.fromEntries(Object.entries(D.vidy).map(([id, v]) => [id, {
    ...v,
    bloki: slova(id === 'formy' && p === 'm' ? [...v.bloki.slice(0, 3), OTCHESTVA, ...v.bloki.slice(3)] : v.bloki),
    kart: D.poPolu?.[id]?.[p] ?? v.kart,
    ...(id === 'otkuda' && z ? { kart: SCENA[z.yazyk], fakt: z.int } : {}),
  }]));
  // Имя на рисунках: чего не знаем, то место пустое, его заполнят ручкой
  const doma = z?.kor?.[0] ?? name;
  const chto = { polno: name, korotko: z ? doma : '', laskovo: z?.lask?.[0], vopros: `${doma}?`, otvet: `${doma}!` };
  const nadpisi = Object.fromEntries(Object.entries(D.gdeImya ?? {}).map(([kart, vse]) => [kart, vse.filter(([k]) => chto[k]).map(([k, ...gde]) => [chto[k], ...gde])]));
  return { D: { ...D, podzag: name, listy, vidy, nadpisi }, name, pol: p, zapis: z };
}
