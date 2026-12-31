// Поиск по каталогу: без окончаний, «ё» равно «е». Сначала разделы, где запрос есть в названии, потом листы.
// Если нет ничего со всеми словами запроса — показываем то, где есть хотя бы половина.
const SKIP = new Set(['для', 'на', 'в', 'и', 'с', 'из', 'по', 'к', 'о', 'об', 'про', 'распечатать', 'скачать', 'бесплатно', 'шаблон', 'шаблоны', 'детей', 'а4']);
/** Обороты, которые люди пишут не теми словами, что на листах. */
const SAME = [
  [/обучени\S* грамот\S*/g, 'прописи буквы'], // не про наградные грамоты
  [/(^|\s)(в|для) (дет\S* )?сад\S*/g, ' детский сад воспитателю'], // «в сад» — не про домик с садом
  [/малыш(ам|ей|у|ами)(?=\s|$)/g, '3 лет'], // не про книжки-малышки
  [/(^|\s)коз(а|ы|у|е|ой)(?=\s|$)/g, '$1коз'], // короткие слова поиск не склоняет сам
  [/(^|\s)баб(а|ы|у|е|ой)[ -]*яг(а|и|у|е|ой)(?=\s|$)/g, '$1баб яг'],
  [/(^|\s)зме(й|я|ю|е|ем|и) горыныч\S*/g, '$1зме горыныч'],
  [/(^|\s)кон([её]к|ьк\S*)[ -]*горбун\S*/g, '$1кон горбун'],
  [/(^|\s)ворд[а-я]*/g, '$1word'],
  [/(^|\s)степ(ь|и|ью|ях)(?=\s|$)/g, '$1зона степей'], // не про «степень»
  [/(^|\s)катет(а|у|ом)?(?=\s|$)/g, '$1катеты'], // не про категории и Катерину
  [/(^|\s)транспортир\S*/g, '$1измерить угол'], // не про транспорт
];
const tokens = (s) => s.toLowerCase().replace(/ё/g, 'е').split(/[^a-zа-я0-9]+/).filter(Boolean).map((w) => (w === 'года' || w === 'годика' ? 'лет' : w === '3d' ? '3д' : w));
/** Список большой, а запрос меняется на каждой букве: строки каталога разбираем один раз. */
const razobrano = new Map();
const slova = (s) => { if (!razobrano.has(s)) razobrano.set(s, tokens(s)); return razobrano.get(s); };
/** Основа слова: длинным словам отрезаем окончание. */
export const stem = (w) => {
  const cut = w.replace(/(ая|яя|ую|юю|ые|ие|ый|ий|ой|ов|ев|ами|ями)$/, '').replace(w.length > 7 ? /(ого|его|ому|ему|ыми|ими)$/ : /$^/, ''); // у коротких («нового») окончание не трогаем
  if (cut !== w && w.length > 4 && cut.length > 2) return cut;
  return w.length > 6 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w;
};
const hit = (list, w) => list.some((v) => (w === 'лет' || /^\d+$/.test(w) ? v === w : v.startsWith(w))); // «1» — это не «10», «лет» — не «лето»

/** Классы, названные в строке: «2, 3 и 4 класс», «5–9 класс» → числа перед словом «класс». */
const klassy = (list) => { const out = []; list.forEach((v, i) => { if (!/^класс/.test(v)) return; for (let k = i - 1; k >= 0 && (/^\d+$/.test(list[k]) || (list[k] === 'и' && k < i - 1)); k--) if (list[k] !== 'и') out.push(+list[k]); }); return out; };

/** list — katalog.json: t название, w подпись, g слова для поиска, p: 1 — лист делают под себя, 2 — раздел, 3 — место на странице, 4 — запись о книге (на одно слово из равных ниже картинки), o: 1 — общий раздел, выше своих частей. */
export function find(list, query) {
  const all = tokens(SAME.reduce((q, [a, b]) => q.replace(a, b), query.toLowerCase()));
  const celikom = all.filter((w) => !SKIP.has(w));
  const words = celikom.map(stem);
  if (!words.length) return all.length ? list : [];
  const nuzhen = klassy(all); // «диктант 4 класс 2 четверть» — это не 2 класс, 4 четверть
  const shablon = all.some((w) => w.startsWith('шаблон')); // само слово не ищем, но из равных первым — тот, что так и назван
  const hits = list
    .map((x, i) => {
      const plain = x.w === 'раскраска' && words.includes('раскрас'); // у обычной раскраски это слово в подписи, а не в названии: «раскраска кот» — сначала кот, потом открытки. Тема в словах для поиска тоже считается: «раскраски спорт» — футболист раньше рисунков о спорте
      const t = plain ? [...slova(x.t), 'раскраска'] : slova(x.t);
      const inTitle = words.filter((w) => hit(t, w)).length;
      const inRest = words.filter((w) => !hit(t, w) && (hit(slova(x.w), w) || hit(slova(x.g), w))).length;
      // Из равных разделов первым — с названием короче: он общий, остальные — его части
      const base = x.p === 2 ? (inTitle === words.length ? 5 : words.length > 1 && inTitle ? 3 : 1.5) - t.filter((w) => !SKIP.has(w)).length / 100 : x.p === 1 ? 0.5 : x.p === 4 && words.length === 1 ? -0.05 : 0;
      const est = nuzhen.length === 1 ? klassy(slova(x.t)).concat(klassy(slova(x.w))) : [];
      const chuzhoy = est.length && (nuzhen[0] < Math.min(...est) || nuzhen[0] > Math.max(...est)) ? -3 : 0;
      return { x, score: chuzhoy + base + inTitle * 3 + inRest + (plain ? (inRest ? 2.1 : 0.1) : 0) + (shablon && t.some((v) => v.startsWith('шаблон')) ? 0.2 : 0) + (x.o ? 0.2 : celikom.every((w) => t.includes(w)) ? 0.15 : 0), miss: words.length - inTitle - inRest, i };
    })
    .filter((r) => r.miss <= words.length / 2 && r.miss < words.length);
  const best = Math.min(...hits.map((r) => r.miss));
  return hits
    .filter((r) => r.miss === best)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map((r) => r.x);
}
