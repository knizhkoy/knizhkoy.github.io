import { propisyu } from './chislitelnye.js';

export const gruppy = ['единиц', 'тысяч', 'миллионов', 'миллиардов'];
export const mesta = ['единиц', 'десятков', 'сотен'];
export const imya = i => mesta[i % 3] + (i >= 3 ? ' ' + gruppy[Math.floor(i / 3)] : '');
export const zapis = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');

export function razbor(vvod) {
  const s = String(vvod).replace(/[ \u00a0\u202f]/g, '');
  if (!/^\d{1,12}$/.test(s)) return null;
  const n = Number(s);
  const cifry = Array.from(String(n), Number).reverse();
  const summa = cifry.map((d,i) => d * 10 ** i).filter(Boolean).reverse();
  return {
    n, cifry, slova: propisyu(n), summa: summa.length ? summa : [0],
    vsego: [n, Math.floor(n / 10), Math.floor(n / 100)],
    do: n - 1, posle: n + 1
  };
}

export const vidy = ['Какая цифра в разряде', 'Сколько всего десятков', 'Сложи из разрядов', 'Сравни', 'Запиши цифрами'];
const limity = [20, 99, 999, 999999, 999999999999];

function generator(seed) {
  let x = Number(seed) >>> 0;
  return max => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return Math.floor(x / 4294967296 * max);
  };
}

export function seriya(klass, vid, seed) {
  const rand = generator(seed);
  const max = limity[klass - 1];
  if (!max || !vidy[vid]) throw new RangeError('Проверьте класс и вид задания');
  const ryad = [];
  const byli = new Set();
  const ravno = rand(8);
  // Места ответов перемешиваем блоками, чтобы не было серии с одной кнопкой.
  let mestaKnopok = [];
  while (ryad.length < 8) {
    const len = 2 + rand(String(max).length - 1);
    const end = Math.min(max, 10 ** len - 1);
    const start = klass === 1 && vid !== 2 ? 1 : 10 ** (len - 1);
    const n = start + rand(end - start + 1);
    if (byli.has(n)) continue;
    const { cifry, summa, slova, vsego } = razbor(n);
    if (vid === 2 && summa.length < 2) continue;
    byli.add(n);
    let pole = zapis(n), vopros, otvet, h, razborSlovami, drugie;
    if (vid === 0) {
      const i = rand(cifry.length);
      vopros = 'Какая цифра стоит в разряде ' + imya(i) + '?';
      otvet = cifry[i];
      h = 'Отсчитай справа ' + (i + 1) + '-ю позицию.';
      razborSlovami = 'Разряд ' + imya(i) + ' – ' + (i + 1) + '-й справа. Здесь стоит ' + otvet + '.';
      drugie = [...cifry, rand(10), (otvet + 1) % 10, (otvet + 9) % 10];
    } else if (vid === 1) {
      vopros = 'Сколько всего полных десятков?';
      otvet = vsego[1];
      h = 'Отдели последнюю цифру. Если она одна, полного десятка нет.';
      razborSlovami = pole + ' = ' + zapis(otvet) + ' · 10 + ' + cifry[0];
      drugie = [otvet % 10, otvet + 1, Math.abs(otvet - 1), otvet + 2];
    } else if (vid === 2 || vid === 4) {
      pole = vid === 2 ? summa.map(zapis).join(' + ') : slova;
      vopros = vid === 2 ? 'Сложи разрядные слагаемые.' : 'Запиши число цифрами.';
      otvet = n;
      h = 'Начни со старшего разряда. На пустых местах поставь нули.';
      razborSlovami = vid === 2 ? pole + ' = ' + zapis(n) :
        slova + ' – ' + zapis(n) + (summa.length > 1 ? ' = ' + summa.map(zapis).join(' + ') : '');
      drugie = [n - 1, n + 1, n - 2].filter(x => x >= 0 && x <= max);
    } else {
      const step = 10 ** rand(cifry.length);
      const b = ryad.length === ravno ? n : (rand(2) && n + step <= max ? n + step : n - step);
      pole += ' … ' + zapis(b);
      vopros = 'Какой знак пропущен?';
      otvet = n === b ? '=' : n > b ? '>' : '<';
      h = 'Сравни длину записей. При равной длине сравнивай цифры слева направо.';
      let i = cifry.length - 1;
      while (i > 0 && cifry[i] === Math.floor(b / 10 ** i) % 10) i--;
      razborSlovami = zapis(n) + ' ' + otvet + ' ' + zapis(b) + '. ' +
        (n === b ? 'Все цифры совпали.' : String(n).length !== String(b).length ? 'Больше то число, у которого больше цифр.' : 'Первое отличие – в разряде ' + imya(i) + '.');
      drugie = ['<', '=', '>'];
    }
    const varianty = [...new Set(drugie)].filter(x => x !== otvet).slice(0,2);
    if (!mestaKnopok.length) mestaKnopok = [0,1,2];
    varianty.splice(mestaKnopok.splice(rand(mestaKnopok.length),1)[0],0,otvet);
    ryad.push({ pole, vopros, otvet, h, razbor: razborSlovami,
      v: varianty.map(x => ({ t: zapis(x), verno: x === otvet, h })) });
  }
  return ryad;
}
