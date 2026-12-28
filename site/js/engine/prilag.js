import { slova } from './prilag-slova.js';

export const razryady = ['качественное', 'относительное', 'притяжательное'];
export const padezhi = ['Именительный', 'Родительный', 'Дательный', 'Винительный', 'Творительный', 'Предложный'];
export const rody = ['Мужской', 'Женский', 'Средний', 'Мн. число'];
export const tipy = {
  t: 'твёрдый тип', m: 'мягкий тип', sh: 'после шипящей без ударения',
  sho: 'после шипящей под ударением', g: 'после г, к, х',
  p: 'притяжательное на -ий', i: 'притяжательное на -ин'
};
function tip({ slovo: w, razryad }) {
  if (razryad === 2) return w.endsWith('ий') ? 'p' : 'i';
  if (/[жшчщ][ио]й$/.test(w)) return w.endsWith('ой') ? 'sho' : 'sh';
  if (/[гкх][ио]й$/.test(w)) return 'g';
  return w.endsWith('ий') ? 'm' : 't';
}

// В. п. для одушевлённых берёт формы Р. п. в двух столбцах.
function tablica(w, t) {
  const prit = t === 'p', im = t === 'i', myag = t === 'm';
  const b = im ? w : w.slice(0, -2) + (prit ? 'ь' : '');
  const e = myag || prit || t === 'sh';
  const i = !im && t !== 't';
  const zh = b + (e ? 'ей' : 'ой');
  const r = b + (e ? 'его' : 'ого'), d = b + (e ? 'ему' : 'ому');
  const tv = b + (i ? 'им' : 'ым'), pr = b + (e ? 'ем' : 'ом');
  const mn = b + (i ? 'их' : 'ых');
  const ip = [w, b + (prit ? 'я' : im ? 'а' : myag ? 'яя' : 'ая'),
    b + (prit ? 'е' : im ? 'о' : e ? 'ее' : 'ое'),
    b + (prit ? 'и' : im ? 'ы' : i ? 'ие' : 'ые')];
  const vp = [w, b + (prit ? 'ю' : im ? 'у' : myag ? 'юю' : 'ую'), ip[2], ip[3]];
  return [ip, [r, zh, r, mn], [d, zh, d, tv], vp,
    [tv, zh, tv, tv + 'и'], [pr, zh, pr, mn]];
}
function kratko({ dannye: a, slovo: w }, t) {
  if (!a.length || a.length === 4) return a;
  const b = a[1] || w.slice(0, -2);
  return [a[0], b + 'а', b + 'о', b + (t === 'g' ? 'и' : 'ы')];
}
function proverka({ slovo: w, predmet, razryad: r, priznak: p, svyaz }, kr) {
  if (r === 2) return ['Чей ' + predmet + '? Это ' + predmet + ' ' + p + '.',
    'Назван владелец. Признак нельзя усилить словом «очень».'];
  if (r === 1) return ['Проверим смысл – «' + svyaz + '». Слово указывает на ' + p + '.',
    'В этом сочетании нельзя сказать «очень ' + w + '». Краткой формы нет.'];
  const test = ['малый', 'огромный', 'блестящий', 'пустой', 'полный', 'прямой', 'круглый', 'прозрачный'].includes(w)
    ? 'Это свойство можно сравнить у двух предметов.' : 'Можно усилить признак словом «очень» – «очень ' + w + '».';
  return ['Слово прямо называет ' + p + '. ' + test,
    kr.length ? 'Есть краткая форма – «' + kr[0] + '».' : 'Для этого качества обычная краткая форма от той же основы не употребляется.'];
}
export const slovar = slova.map(x => {
  const t = tip(x), forms = tablica(x.slovo, t), kr = kratko(x, t);
  return { ...x, t, forms, kr, fraza: x.slovo + ' ' + x.predmet,
    shagi: proverka(x, kr), raz: razryady[x.razryad] };
});
export function stroki(x, odush) {
  return x.forms.map((row, a) => row.map((v, b) =>
    odush && a === 3 && (b === 0 || b === 3) ? x.forms[1][b] : v));
}
const norma = s => s.trim().toLowerCase().replace(/ё/g, 'е').replace(/\u0301/g, '');
const index = new Map();
for (const x of slovar) {
  for (const s of [...x.forms.flat(), ...x.kr, x.fraza]) index.set(norma(s), x);
}
for (const x of slovar) index.set(norma(x.slovo), x);
export function najti(s) { return index.get(norma(s)); }
export function podskazka(s) {
  const v = norma(s);
  if (!v) return 'Введите прилагательное, например «летний».';
  if (!/^[а-я]+( [а-я]+)?$/.test(v)) return 'Нужно слово русскими буквами, например «тихий».';
  const blizko = slovar.filter(x => norma(x.slovo).startsWith(v.slice(0, 3))).slice(0, 4);
  return 'Такой записи в словаре нет. ' + (blizko.length ?
    'Попробуйте выбрать слово из списка или ввести ' + blizko.map(x => '«' + x.slovo + '»').join(', ') + '.' :
    'Попробуйте начальную форму или выберите слово из списка.');
}

export const zadaniya = slovar.map((x, n) => {
  // Меняем порядок кнопок независимо от разряда.
  const order = [0, 1, 2];
  const pos = (n * 7 + Math.floor(n / 5) + x.slovo.length) % 3;
  order.splice(x.razryad, 1);
  order.splice(pos, 0, x.razryad);
  return { pole: '<p class="mt-usl">' + x.fraza + '</p>', vopros: 'К какому разряду относится прилагательное?',
    v: order.map(j => ({ t: razryady[j], verno: j === x.razryad, h: x.shagi[0] })),
    itog: '«' + x.fraza + '» – ' + x.raz + ' прилагательное. ' + x.shagi.join(' '), x };
});
export function seriya() {
  const pool = [0, 1, 2].map(r => zadaniya.filter(z => z.x.razryad === r));
  const take = a => a.splice(Math.floor(Math.random() * a.length), 1)[0];
  const a = [0, 0, 0, 0, 1, 1, 1, 1, 2, 2].map(i => take(pool[i]));
  return Array.from({ length: 10 }, () => take(a));
}
