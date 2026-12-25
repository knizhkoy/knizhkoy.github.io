// Русский алфавит: буквы, их названия и звуки, порядок слов, шифр номерами. Одно и то же для экрана, листов и проверок.
// Буква: [буква, название, звуки, слова с картинками]; у Й, Ъ, Ы, Ь слов на эту букву почти нет, там буква внутри слова.
const B = [
  ['А', 'а', '[а]', 'арбуз автобус акула'],
  ['Б', 'бэ', '[б], [б’]', 'белка барабан банан'],
  ['В', 'вэ', '[в], [в’]', 'ведро велосипед ваза'],
  ['Г', 'гэ', '[г], [г’]', 'гриб гитара груша'],
  ['Д', 'дэ', '[д], [д’]', 'дом дельфин дыня'],
  ['Е', 'е', '[й’э] или [э]', 'енот ель'],
  ['Ё', 'ё', '[й’о] или [о]', 'ёлка ёж'],
  ['Ж', 'жэ', '[ж]', 'жираф жук жёлудь'],
  ['З', 'зэ', '[з], [з’]', 'зонт зебра звезда'],
  ['И', 'и', '[и]', 'игла изба ива'],
  ['Й', 'и краткое', '[й’]', 'йогурт йо-йо'],
  ['К', 'ка', '[к], [к’]', 'кот кит ключ'],
  ['Л', 'эль', '[л], [л’]', 'лиса лев лимон'],
  ['М', 'эм', '[м], [м’]', 'мяч машина медведь'],
  ['Н', 'эн', '[н], [н’]', 'носок ножницы нитки'],
  ['О', 'о', '[о]', 'осьминог овца очки'],
  ['П', 'пэ', '[п], [п’]', 'пингвин петух пчела'],
  ['Р', 'эр', '[р], [р’]', 'рыба ракета радуга'],
  ['С', 'эс', '[с], [с’]', 'слон сова солнце'],
  ['Т', 'тэ', '[т], [т’]', 'тигр торт тыква'],
  ['У', 'у', '[у]', 'утка улитка утюг'],
  ['Ф', 'эф', '[ф], [ф’]', 'фонарь флаг футболка'],
  ['Х', 'ха', '[х], [х’]', 'хлеб хомяк халат'],
  ['Ц', 'цэ', '[ц]', 'цапля цыплёнок'],
  ['Ч', 'че', '[ч’]', 'часы черепаха чайник'],
  ['Ш', 'ша', '[ш]', 'шар шапка шарф'],
  ['Щ', 'ща', '[щ’]', 'щётка щит'],
  ['Ъ', 'твёрдый знак', 'звука нет', 'подъёмный_кран'],
  ['Ы', 'ы', '[ы]', 'сыр мышь тыква'],
  ['Ь', 'мягкий знак', 'звука нет', 'конь олень соль'],
  ['Э', 'э', '[э]', 'эскимо'],
  ['Ю', 'ю', '[й’у] или [у]', 'юла юбка'],
  ['Я', 'я', '[й’а] или [а]', 'яблоко якорь яйцо'],
];
const GLASNYE = 'АЕЁИОУЫЭЮЯ';
/** vid: g — гласная, s — согласная, z — знак. */
export const ALFAVIT = B.map(([b, imya, zvuki, slova], i) => ({ b, m: b.toLowerCase(), n: i + 1, imya, zvuki, vid: GLASNYE.includes(b) ? 'g' : 'ЪЬ'.includes(b) ? 'z' : 's', slova: slova.split(' ').map((s) => s.replace('_', ' ')) }));
export const VIDY = { g: 'гласная', s: 'согласная', z: 'знак' };
/** Буквы для имён файлов: русских букв в адресах нет. */
export const LATINICA = Object.fromEntries('a b v g d e yo zh z i y-kratkoe k l m n o p r s t u f h c ch sh shch tverdyy-znak y myagkiy-znak eh yu ya'.split(' ').map((s, i) => [B[i][0], s]));
const NOMER = Object.fromEntries(ALFAVIT.map((q) => [q.m, q.n]));
export const nomer = (b) => NOMER[b.toLowerCase()] ?? 0;
/** Слово начинается на эту букву, а не прячет её внутри. */
export const naBukvu = (q) => q.slova[0].startsWith(q.m);

/** Порядок в словаре: «ё» стоит наравне с «е», и только при полном совпадении «е» идёт первой. Пробел раньше букв: Иванов Пётр, потом Иванова Инна. */
export function sravni(a, b) {
  const ves = (s, yo) => [...s.toLowerCase()].filter((c) => /[\p{L}\p{N} ]/u.test(c)).map((c) => (c === 'ё' && !yo ? 'е' : c));
  const krug = (yo) => {
    const [x, y] = [ves(a, yo), ves(b, yo)];
    for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) { if (x[i] === ' ' || y[i] === ' ') return x[i] === ' ' ? -1 : 1; const [p, q] = [nomer(x[i]), nomer(y[i])]; return p && q ? p - q : p ? -1 : q ? 1 : x[i] < y[i] ? -1 : 1; }
    return x.length - y.length;
  };
  return krug(false) || krug(true);
}
/** Слова из строки: через пробел, запятую или с новой строки; если есть переносы или запятые, пробелы внутри слова остаются. */
export const slovaIz = (t) => t.split(/[\n,;]/.test(t) ? /[\n,;]+/ : /\s+/).map((s) => s.trim().replace(/\s+/g, ' ')).filter(Boolean);
export const poAlfavitu = (slova) => [...slova].sort(sravni);

/** «кот» → «12-16-20»; остальное остаётся как есть. */
export const vNomera = (t) => t.split(/([^А-Яа-яЁё]+)/).map((k, i) => (i % 2 ? k.replace(/ +/g, ' / ') : [...k].map(nomer).join('-'))).join('');
/** Обратно: числа от 1 до 33 становятся буквами. */
export const izNomerov = (t) => t.replace(/\s*\/\s*/g, '/').split('/').map((s) => (s.match(/\d+|[^\d\s\-–.,]+/g) ?? []).map((n) => (/\d/.test(n) ? ALFAVIT[n - 1]?.m ?? '?' : n)).join('')).join(' ');
/** Как написать весь алфавит: строкой, столбиком, наоборот. */
export const VIDY_ZAPISI = {
  bolshie: ['Большие буквы', () => ALFAVIT.map((q) => q.b).join(' ')],
  malenkie: ['Маленькие буквы', () => ALFAVIT.map((q) => q.m).join(' ')],
  pary: ['Большие и маленькие', () => ALFAVIT.map((q) => q.b + q.m).join(' ')],
  slitno: ['Без пробелов', () => ALFAVIT.map((q) => q.b).join('')],
  zapyatye: ['Через запятую', () => ALFAVIT.map((q) => q.b).join(', ')],
  stolbik: ['Столбиком', () => ALFAVIT.map((q) => q.b).join('\n')],
  nomera: ['С номерами', () => ALFAVIT.map((q) => `${q.n}. ${q.b}`).join('\n')],
  nazvaniya: ['С названиями букв', () => ALFAVIT.map((q) => `${q.b} — ${q.imya}`).join('\n')],
  naoborot: ['Наоборот, от Я до А', () => ALFAVIT.map((q) => q.b).reverse().join(' ')],
};

/** Одинаковые случайные числа для одного зерна. */
export const sluchay = (zerno) => { let h = zerno >>> 0 || 1; return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; h = (h + 0x9e3779b9) >>> 0; return h / 4294967296; }; };
export const peremeshat = (a, r = Math.random) => { const s = [...a]; for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; } return s; };

/** Лабиринт из букв: дорога от первой до последней идёт по соседним клеткам, ложных поворотов на нужную букву рядом нет. */
export function labirint(w, h, zerno, ryad = ALFAVIT.map((q) => q.b)) {
  const r = sluchay(zerno);
  const sosedi = (k) => { const [x, y] = [k % w, Math.floor(k / w)]; return [x > 0 && k - 1, x < w - 1 && k + 1, y > 0 && k - w, y < h - 1 && k + w].filter((v) => v !== false); };
  for (let popytka = 0; popytka < 4000; popytka++) {
    const put = [Math.floor(r() * w)];
    const byli = new Set(put);
    while (put.length < ryad.length) {
      const kuda = sosedi(put.at(-1)).filter((k) => !byli.has(k));
      if (!kuda.length) break;
      // где меньше свободных клеток вокруг, туда и идём: дорога реже упирается в угол
      const svobodno = (k) => sosedi(k).filter((q) => !byli.has(q)).length;
      const k = kuda.sort((a, b) => svobodno(a) - svobodno(b) + (r() - 0.5) * 3)[0];
      put.push(k); byli.add(k);
    }
    if (put.length < ryad.length || Math.floor(put.at(-1) / w) !== h - 1) continue;
    const pole = Array(w * h).fill('');
    put.forEach((k, i) => { pole[k] = ryad[i]; });
    const verno = (k) => sosedi(k).every((q) => !pole[q] || Math.abs(ryad.indexOf(pole[q]) - ryad.indexOf(pole[k])) !== 1 || (byli.has(k) && byli.has(q) && Math.abs(put.indexOf(k) - put.indexOf(q)) === 1));
    if (!put.every(verno)) continue;
    for (let k = 0; k < pole.length; k++) if (!pole[k]) for (const b of peremeshat(ryad, r)) { pole[k] = b; if (b !== ryad[0] && b !== ryad.at(-1) && verno(k)) break; }
    return { pole, put };
  }
  throw new Error('лабиринт не сложился');
}
