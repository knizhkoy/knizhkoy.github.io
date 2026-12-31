// Тесты карточек по математике. Ответы пересчитываются заново по тексту задания и по данным схемы.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import * as karmat from '../site/js/engine/karmat.js';
import { shirina } from '../site/js/engine/shirina.js';
import { NABORY } from '../scripts/lib/karmat-nabor.mjs';

const PARTIY = 300;

/* ---------- свой вычислитель выражений с единицами ---------- */
const ED = {
  'мм²': 1, 'км²': 1e12, 'см²': 100, 'дм²': 1e4, 'м²': 1e6, 'коп.': 1, 'руб.': 100, мм: 1, см: 10, дм: 100, км: 1e6, мин: 60, м: 1000,
  сут: 86400, с: 1, ч: 3600, кг: 1000, г: 1, ц: 1e5, т: 1e6,
};
const chistyy = (s) => {
  let t = String(s);
  for (let i = 0; i < 3; i++) t = t.replace(/(\d)\u00a0(\d{3})(?!\d)/g, '$1$2');
  return t.replace(/\u00a0/g, ' ');
};
const TOKEN = /\s*(\d+\/\d+|\d+|от|км²|мм²|см²|дм²|м²|коп\.|руб\.|мм|см|дм|км|мин|м|сут|с|ч|кг|г|ц|т|[·:+−()])/y;
function razbor(s) {
  const out = [];
  const t = s.trim().replace(/(руб|коп)(?![а-я.])/g, '$1.');
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < t.length) {
    const m = TOKEN.exec(t);
    if (!m) throw new Error(`не разобрано: «${s}»`);
    out.push(m[1]);
  }
  return out;
}
function schitat(s) {
  const k = razbor(s);
  let i = 0;
  const mnozhitel = () => {
    const x = k[i++];
    if (x === '(') { const v = summa(); assert.equal(k[i++], ')', s); return v; }
    if (/\//.test(x)) {
      const [a, b] = x.split('/').map(Number);
      if (k[i] !== 'от') return k[i] in ED ? (a / b) * ED[k[i++]] : a / b;
      i++;
      return (mnozhitel() / b) * a;
    }
    assert.match(x, /^\d+$/, s);
    if (!(k[i] in ED)) return Number(x);
    let v = Number(x) * ED[k[i++]];
    while (/^\d+$/.test(k[i] ?? '') && k[i + 1] in ED) { v += Number(k[i]) * ED[k[i + 1]]; i += 2; }
    return v;
  };
  const proizv = () => { let v = mnozhitel(); while (k[i] === '·' || k[i] === ':') { const op = k[i++]; const b = mnozhitel(); v = op === '·' ? v * b : v / b; } return v; };
  function summa() { let v = proizv(); while (k[i] === '+' || k[i] === '−') { const op = k[i++]; const b = proizv(); v = op === '+' ? v + b : v - b; } return v; }
  const v = summa();
  assert.equal(i, k.length, `лишнее в «${s}»`);
  return v;
}
const znak = (a, b) => (a < b ? '<' : a > b ? '>' : '=');
const koren = (eq) => {
  const [l, r] = eq.split('=');
  const prava = schitat(r);
  const est = [];
  for (let x = 1; x <= 3000; x++) if (schitat(l.replace(/x/g, String(x))) === prava) est.push(x);
  assert.equal(est.length, 1, `корень один: ${eq}`);
  return est[0];
};
const ost = (a, b) => [Math.floor(a / b), a % b];
const ostSlovami = (a, b) => `${Math.floor(a / b)} (ост. ${a % b})`;
const chislo = (s) => Number(chistyy(s).match(/^−?\d+/)?.[0].replace('−', '-'));
const edinicaOtveta = (o) => chistyy(o).replace(/^\d+\s*/, '');

/* ---------- задачи: по приметам фразы считаем сами из чисел условия ---------- */
const ZADACHI = [
  [/на \d+ (больше|меньше)\. Сколько \S+ у них вместе/, ([a, b], q) => a + (/ больше/.test(q) ? a + b : a - b)],
  [/в \d+ раза? больше\. Сколько марок у них вместе/, ([a, k]) => a + a * k],
  [/в \d+ раза? меньше\. Сколько марок у них вместе/, ([a, k]) => a + a / k],
  [/на \d+ (больше|меньше)\. Решение/, ([a, b], q) => (/ больше\./.test(q) ? a + b : a - b)],
  [/в \d+ раза? больше\. Решение/, ([a, k]) => a * k],
  [/в \d+ раза? меньше\. Решение/, ([a, k]) => a / k],
  [/Пассажиров в поезде было/, ([a, b, c]) => a - b + c],
  [/В коробке .* а потом ещё/, ([a, b, c]) => a - b - c],
  [/умножил[а]? на \d+, прибавил/, ([k, b, v]) => (v - b) / k],
  [/задумал[а]? число, умножил/, ([h, v]) => v / h],
  [/задумал[а]? число, разделил/, ([h, v]) => v * h],
  [/задумал[а]? число, прибавил/, ([a, v]) => v - a],
  [/задумал[а]? число, (вычел|вычла)/, ([a, v]) => v + a],
  [/Сколько марок у [А-Я]/, ([a, b]) => a + b],
  [/На первой полке/, ([a, b]) => a - b],
  [/кг слив и \d+ кг груш/, ([a, b]) => b - a],
  [/На стоянке/, ([b, s]) => s - b],
  [/открыток было/, ([a, b]) => a + b],
  [/туристы прошли/, ([a, b]) => a + b],
  [/Прочитано уже/, ([c, b]) => c - b],
  [/Периметр прямоугольника \d+ см, длина/, ([p, x]) => p / 2 - x],
  [/Периметр треугольника/, ([p, a, b]) => p - a - b],
  [/периметр прямоугольника \d+ см на \d+ см равен/, ([a, b]) => 2 * (a + b)],
  [/периметр квадрата со стороной/, ([a]) => 4 * a],
  [/периметр прямоугольника со сторонами/, ([a, b]) => 2 * (a + b)],
  [/У клумбы три стороны/, ([a, b, c]) => a + b + c],
  [/салфетку со стороной/, ([a]) => 4 * a],
  [/^Найди периметр прямоугольника \d+ см на/, ([a, b]) => 2 * (a + b)],
  [/^Найди площадь прямоугольника \d+ см на/, ([a, b]) => a * b],
  [/Площадь прямоугольника \d+ см², длина/, ([s, a]) => s / a],
  [/Периметр квадрата \d+ см\. Его площадь/, ([p]) => (p / 4) ** 2],
  [/площадь прямоугольника \d+ см на \d+ см равна/, ([a, b]) => a * b],
  [/периметр участка/, ([a, b]) => 2 * (a + b)],
  [/площадь участка/, ([a, b]) => a * b],
  [/Пол комнаты/, ([a, b]) => a * b],
  [/для ворот оставляют/, ([a, b, v]) => 2 * (a + b) - v],
  [/площадь фигуры из частей/, ([a, b, c, d]) => a * b + c * d],
  [/вырезали квадрат/, ([a, b, c, d]) => a * b - c * d],
  [/Площадь зала/, ([s, w]) => s / w],
  [/Двор .* клумба/, ([a, b, c, d]) => a * b - c * d],
  [/От ленты длиной/, ([a, b]) => a - b],
  [/Одна доска длиной/, ([a, b]) => a + b],
  [/На сколько \d+ больше, чем/, ([a, b]) => a - b],
  [/а [А-Я]\S+ – на \d+ меньше\. Сколько грибов/, ([a, b]) => a - b],
  [/яблок\S* поровну/, ([a, m]) => a / m],
  [/таких вазах/, ([m, k]) => m * k],
  [/раздали детям по/, ([a, m]) => a / m],
  [/Покупка стоит/, ([a, vse]) => vse - a],
  [/тетрадь за .* и ручку за/, ([a, b, vse]) => vse - a - b],
  [/и ластик, который/, ([a, b]) => 2 * a - b],
  [/раздали поровну в \d+ короб/, ([a, k]) => a / k],
  [/марки на \d+ страниц/, ([l, k]) => l * k],
  [/рядо?в? яблонь|ряда яблонь/, ([a, b]) => a * b],
  [/расставили на \d+ поднос/, ([a, k]) => a / k],
  [/Конфет всего/, ([a, b]) => a % b],
  [/покататься на лодках/, ([a, b]) => Math.ceil(a / b)],
  [/шьют шторы/, ([a, b]) => Math.floor(a / b)],
  [/не войдёт в полные мешки/, ([a, b]) => a % b],
  [/Банок всего/, ([a, b]) => Math.ceil(a / b)],
  [/всего десятков в числе/, ([a]) => Math.floor(a / 10)],
  [/по 100 скрепок/, ([k, sto, e]) => k * sto + e],
  [/Посетителей музея/, ([a, b]) => a + b],
  [/уже отправили/, ([a, b]) => a - b],
  [/кг муки по/, ([e, c, d]) => e * c + d],
  [/кг слив\. \d+ кг уже продали/, ([e, f, g]) => e * f - g],
  [/Было \d+ руб\. Купили/, ([q, n, p]) => q - n * p],
  [/В одной пачке/, ([m, k]) => m * k],
  [/картофеля разложили/, ([a, k]) => a / k],
  [/В книге \d+ страниц.* осталось/, ([t, a, b]) => t - (t / b) * a],
  [/Отрезали \d+\/\d+ верёвки/, ([a, b, p]) => (p / a) * b],
  [/Пакет крупы весит/, ([g, a, kg]) => a * 1000 - g],
  [/Уроки длятся/, ([h, m, p]) => h * 60 + m - p],
  [/Спидометр/, ([c, d]) => c + d * 1000],
  [/сразу после числа/, ([a]) => a + 1],
  [/На первом складе/, ([c, d]) => 2 * c - d],
  [/привезли книг:/, ([c, d]) => c - d],
  [/Мест в одном поезде/, ([k, n]) => k * n],
  [/разложили в пачки по/, ([a, n]) => a / n],
  [/Машина привезла/, ([t, c, e]) => t * 1000 + c * 100 - e * 100],
  [/Поезд был в пути/, ([h, m, s]) => h * 60 + m - s],
  [/Скорость автомобиля/, ([v, t]) => v * t],
  [/Автомобиль проехал/, ([s, t]) => s / t],
  [/Путь \d+ км займёт/, ([v, s]) => s / v],
  [/значит его скорость/, ([s, t]) => s / t],
  [/навстречу выехали|разъехались в разные стороны/, ([a, b, c]) => (a + b) * c],
  [/Сколько сдачи с 2000/, ([a, b, c, d, vse]) => vse - a * b - c * d],
  [/в ящики по \d+ кг\. Сколько понадобилось/, ([a, b, y]) => (2 * a + b) / y],
  [/ручек, ещё \d+ россыпью/, ([h, j, g]) => h * j + g],
  [/Заказали деталей/, ([t, h, j]) => t - h * j],
  [/стулья стоят поровну/, ([g, h, k, ryadov]) => (g * h - k) / ryadov],
  [/этого числа равны/, ([a, b, v]) => (v / a) * b],
  [/– бегуны/, ([t, a, b]) => t - (t / b) * a],
  [/книги, это \d+ страниц/, ([a, b, v]) => (v / a) * b],
];

/** Независимый ответ по тексту. Возвращает функцию проверки ответа. */
function proverit(z) {
  const q = chistyy(z.q);
  const o = chistyy(z.otvet);
  const ravno = (v) => assert.equal(o.match(/^[<>=]$/) ? o : chislo(o), v, `${q} → ${o}`);
  const velichina = (v) => assert.equal(schitat(o), v, `${q} → ${o}`);
  const str = (v) => assert.equal(o, v, q);
  let m;
  if (z.ris && z.ris.tip !== 'otrezok') {
    const r = z.ris;
    if (r.tip === 'pryam') return ravno(/площад/.test(q) ? r.a * r.b : 2 * (r.a + r.b));
    if (r.tip === 'chasy') return str(`${r.h}:${String(r.m).padStart(2, '0')}`);
    if (r.tip === 'lomanaya') return ravno(r.a + r.b);
    if (r.tip === 'dvaOtrezka') return ravno(r.a - r.b);
    if (r.tip === 'tochki') return ravno(r.ryad * r.v);
    if (r.tip === 'polosa') return str(`${/не закрашена/.test(q) ? r.n - r.k : r.k}/${r.n}`);
    if (r.tip === 'tablica') return ravno(Number(r.cifry.join('')));
    if (r.tip === 'razryady') return ravno(r.s * 100 + r.d * 10 + r.e);
    if (r.tip === 'ugolok') return ravno(/периметр/.test(q) ? 2 * (r.c + r.b + r.d) : r.a * r.b + r.c * r.d);
    throw new Error(`неизвестная схема ${r.tip}`);
  }
  if (z.ris) {
    const { chasti, vsego } = z.ris;
    const ch = (s) => { const p = chistyy(s).match(/^(\d+) ч по (\d+) км\/ч$/); return p ? p[1] * p[2] : chislo(s); };
    if (!chasti.length) { m = q.match(/по (\d+) (см|м)\./); return ravno(chislo(vsego) % Number(m[1])); }
    const izvestnye = chasti.filter((c) => c !== 'x' && c !== '?').map(ch);
    const summa = izvestnye.reduce((a, b) => a + b, 0);
    m = q.match(/Каждая равная часть – (\d+) м, последняя на (\d+) м/);
    if (m) return ravno(chasti.length * Number(m[1]) + Number(m[2]));
    const x = chasti.filter((c) => c === 'x').length;
    if (x) return ravno((chislo(vsego) - summa) / x);
    if (vsego && vsego !== '?') return ravno(chislo(vsego) - summa);
    return /вся длина в сантиметрах|во всём пути/i.test(q) ? velichina(schitat(chasti.join(' '))) : ravno(summa);
  }
  if ((m = q.match(/^(?:Вычисли|Вычисли в столбик|Вычисли уголком): (.+)\.$/))) return ravno(schitat(m[1]));
  if ((m = q.match(/^Раздели с остатком: (\d+) : (\d+)\.$/))) return str(ostSlovami(+m[1], +m[2]));
  if ((m = q.match(/^Переведи в \S+: (.+)\.$/))) return velichina(schitat(m[1]));
  if ((m = q.match(/^Сложи: (\d+) руб\. и (\d+) руб\.$/))) return ravno(+m[1] + +m[2]);
  if ((m = q.match(/^Запиши число: (\d+) тыс\. (\d+) ед\.$/))) return ravno(m[1] * 1000 + +m[2]);
  if ((m = q.match(/^Запиши число: (\d+) сот\. (\d+) дес\. (\d+) ед\.$/))) return ravno(m[1] * 100 + m[2] * 10 + +m[3]);
  if ((m = q.match(/^Найди (\d+)\/(\d+) от числа (\d+)\.$/))) return ravno((m[3] / m[2]) * m[1]);
  if ((m = q.match(/^Реши уравнение: (.+)\.$/))) return ravno(koren(m[1]));
  if ((m = q.match(/^Реши и сравни корни: (.+) и (.+)\.$/))) return str(znak(koren(m[1]), koren(m[2])));
  if ((m = q.match(/^Уравнение (.+)\. В тетради записано: x = (\d+)\./))) { assert.notEqual(koren(m[1]), +m[2], `ошибки нет: ${q}`); return ravno(koren(m[1])); }
  if ((m = q.match(/^Сравни остатки: (\d+) : (\d+) и (\d+) : (\d+)\.$/))) return str(znak(m[1] % m[2], m[3] % m[4]));
  if ((m = q.match(/^Сравни периметры: квадрат со стороной (\d+) см и прямоугольник (\d+) см на (\d+) см\.$/))) return str(znak(4 * m[1], 2 * (+m[2] + +m[3])));
  if ((m = q.match(/^Сравни площади(?: прямоугольников)?: (\d+) см на (\d+) см и (\d+) см на (\d+) см\.$/))) return str(znak(m[1] * m[2], m[3] * m[4]));
  if ((m = q.match(/^Сравни пути: \S+ (\d+) ч по (\d+) км\/ч и \S+ (\d+) ч по (\d+) км\/ч\.$/))) return str(znak(m[1] * m[2], m[3] * m[4]));
  if ((m = q.match(/^Что дороже|^Ручка стоит (\d+) руб\. Что дороже: (\d+) ручек или .+ за (\d+) руб\./)) && m[1]) return str(znak(m[1] * m[2], +m[3]));
  if ((m = q.match(/Ручка стоит (\d+) руб\. Что дороже: (\d+) ручк\S* или .+ за (\d+) руб\./))) return str(znak(m[1] * m[2], +m[3]));
  if ((m = q.match(/^Сравни(?: доли| дроби)?: (.+) и (.+)\.$/))) return str(znak(schitat(m[1]), schitat(m[2])));
  if ((m = q.match(/^Впиши цифру: (\S+) \+ (\d+) = (\d+)\.$/))) return assert.equal(Number(m[1].replace('?', o)) + +m[2], +m[3], q);
  if ((m = q.match(/^Впиши делимое: \? : (\d+) = (\d+) \(ост\. (\d+)\)\.$/))) { assert.ok(+m[3] < +m[1], q); return ravno(m[1] * m[2] + +m[3]); }
  if ((m = q.match(/^Впиши число[^:]*: (.+ = .+)\.$/))) {
    const [l, r] = m[1].split(' = ');
    return assert.equal(schitat(l.replace('?', o)), schitat(r.replace('?', o)), `${q} → ${o}`);
  }
  if ((m = q.match(/Велосипедист едет (\d+) км\/ч\. Путь (\d+) км займёт \? ч\.$/))) return ravno(m[2] / m[1]);
  if ((m = q.match(/(?:Периметр .*|Площадь .*)\? (?:см²|см|м)\.$/)) === null && /^Один знак поставлен неверно/.test(q)) {
    const zapisi = q.match(/: (.+)\. Запиши/)[1].split('; ').map((s) => s.match(/^(.+) ([<>=]) (\d+)$/));
    const plohie = zapisi.filter(([, l, s, r]) => znak(schitat(l), +r) !== s);
    assert.equal(plohie.length, 1, `ровно одна ошибка: ${q}`);
    return str(znak(schitat(plohie[0][1]), +plohie[0][3]));
  }
  if ((m = q.match(/^(?:Найди ошибку|Одна запись неверна): ([\d(].*?)\. Запиши/)) && !/периметр|площадь|поезд/.test(q)) {
    const zapisi = m[1].split('; ').map((s) => s.split(' = '));
    const verno = ([l, r]) => {
      if (/ост/.test(r)) { const [a, b] = l.split(' : ').map(Number); return r.replace(/\.$/, '') === ostSlovami(a, b).replace(/\.$/, ''); }
      return schitat(l) === schitat(/\.$/.test(r) && !/(руб|коп)\.$/.test(r) ? r.slice(0, -1) : /(руб|коп)$/.test(r) ? `${r}.` : r);
    };
    const plohie = zapisi.filter((z2) => !verno(z2));
    assert.equal(plohie.length, 1, `ровно одна ошибка: ${q}`);
    const [l] = plohie[0];
    if (/ост/.test(plohie[0][1])) { const [a, b] = l.split(' : ').map(Number); return str(ostSlovami(a, b)); }
    return /[а-я]/.test(o) ? velichina(schitat(l)) : ravno(schitat(l));
  }
  const chisla = (q.match(/\d+/g) ?? []).map(Number);
  if ((m = q.match(/(начался|началась) в (\d+):(\d+) и (?:шёл (\d+) мин|закончилась в \d+:(\d+))/))) {
    return m[4] ? str(`${m[2]}:${String(+m[3] + +m[4]).padStart(2, '0')}`) : ravno(+m[5] - +m[3]);
  }
  const est = ZADACHI.filter(([re]) => re.test(q));
  assert.ok(est.length, `нет независимого решения для: ${q}`);
  return ravno(est[0][1](chisla, q));
}

const vseKartochki = function* (partiy = PARTIY) {
  for (const g of karmat.KLASSY) for (const t of karmat.temyKlassa(g)) for (let p = 1; p <= partiy; p++) yield [g, t, p, karmat.sobratKartochki(g, t.id, '4', 4, p)];
};

test('по 13 тем в каждом классе, поля заполнены', () => {
  for (const g of karmat.KLASSY) {
    const temy = karmat.temyKlassa(g);
    assert.equal(temy.length, 13);
    for (const t of temy) assert.ok(t.id && t.nazv && t.obrazec && t.pravilo && t.chasto, t.id);
  }
});

test('каждый ответ пересчитан по тексту задания', () => {
  let vsego = 0;
  for (const [g, t, p, n] of vseKartochki()) {
    for (const k of n.kartochki) {
      assert.ok(k.zadaniya.length >= 4, `${g}/${t.id}`);
      for (const z of k.zadaniya) {
        const bylo = z.vid === 'oshibka' && chistyy(z.q).match(/(?:равен|равна|скорость|записано: x =) (\d+)/);
        if (bylo) assert.notEqual(Number(bylo[1]), chislo(z.otvet), `ошибки нет: ${z.q}`);
        try { proverit(z); } catch (e) { e.message = `${g}/${t.id}/партия ${p}: ${z.q} → ${z.otvet}\n${e.message}`; throw e; }
        vsego++;
      }
    }
  }
  assert.ok(vsego > 60000);
});

test('ответы – неотрицательные, числа в пределах класса, подсказка не выдаёт ответ', () => {
  const predel = { 2: 100, 3: 1000, 4: 1000000 };
  for (const [g, t, , n] of vseKartochki()) {
    for (const k of n.kartochki) for (const z of k.zadaniya) {
      assert.doesNotMatch(z.q + z.otvet + z.reshenie, /NaN|undefined|null|\[object|—|\.\./, z.q);
      assert.doesNotMatch(z.otvet, /−|^-|\d[.,]\d/, z.q);
      assert.doesNotMatch(z.podskazka, /[\d<>=]/, z.podskazka);
      // во 2 классе минуты в пределах двух часов могут быть больше 100
      const lim = g === 2 && /мин/.test(z.q) ? 120 : predel[g];
      for (const c of chistyy(z.otvet).match(/\d+/g) ?? []) assert.ok(+c <= lim, `${g}/${t.id}: ответ ${z.otvet} – ${z.q}`);
      if (g !== 4) for (const c of chistyy(z.q).match(/\d+/g) ?? []) assert.ok(+c <= lim, `${g}/${t.id}: ${z.q}`);
    }
  }
});

test('варианты одной партии разные, а шаблоны одинаковые', () => {
  const shablon = (z) => z.vid;
  for (const [g, t, p, n] of vseKartochki(100)) {
    const tekst = n.kartochki.map((k) => JSON.stringify(k.zadaniya.map((z) => [z.q, z.ris])));
    assert.equal(new Set(tekst).size, 4, `${g}/${t.id}/${p}: одинаковые варианты`);
    for (const k of n.kartochki) assert.deepEqual(k.zadaniya.map(shablon), n.kartochki[0].zadaniya.map(shablon));
  }
});

test('проверка ответа на экране', () => {
  const da = (otvet, vvod, alt = []) => karmat.proveritOtvet({ otvet, altOtvety: alt }, vvod).verno;
  assert.equal(da('12 см', '12', ['12']), true);
  assert.equal(da('12 см', '12 м', ['12']), false);
  assert.equal(da('12 см²', '12 кв. см'), true);
  assert.equal(da('4 (ост. 5)', '4 ост 5'), true);
  assert.equal(da('4 (ост. 5)', '4'), false);
  assert.equal(da('12\u00a0450', '12450'), true);
  assert.equal(da('>', '<'), false);
  assert.equal(karmat.proveritOtvet({ otvet: '1', altOtvety: [] }, '  ').pusto, true);
  const zad = karmat.novyyTrenazher(3, 'ostatok-3', 5);
  assert.equal(zad.length, 8);
  assert.ok(zad.every((z) => karmat.proveritOtvet(z, z.otvet).verno));
});

test('разрезные карточки: 24 пары, вопросы не повторяются, ответы верны', () => {
  for (const g of karmat.KLASSY) for (const vid of ['tablica', 'edinicy', 'tretiy']) {
    const pary = karmat.razrezKartochki(g, vid);
    assert.equal(pary.length, 24, `${g}/${vid}`);
    assert.equal(new Set(pary.map((x) => x.v)).size, 24, `${g}/${vid}`);
    for (const { v, o } of pary) {
      const vopr = v.replace(/1 неделя = \? дн\./, '').replace(/1 век = \? лет|2 века = \? лет/, '').replace(/(\d) (\d{3})/g, '$1$2').replace(/(\d) (\d{3})/g, '$1$2');
      if (!vopr) continue;
      const otv = o.replace(/(\d) (\d{3})/g, '$1$2').replace(/(\d) (\d{3})/g, '$1$2');
      if (!vopr.includes('?')) assert.equal(schitat(vopr), Number(otv), `${v} ${o}`);
      else if (/ от \? = (\d+)/.test(vopr)) { const m = vopr.match(/(\d+)\/(\d+) от \? = (\d+)/); assert.equal((m[3] / m[1]) * m[2], Number(otv), v); }
      else {
        const [l, r] = vopr.split(' = ');
        const chisla = otv.match(/\d+/g);
        let i = 0;
        assert.equal(schitat(r.replace(/\?/g, () => chisla[i++])), schitat(l), `${v} ${o}`);
      }
    }
  }
});

/* ---------- листы ---------- */
const proveritStranicu = (chasti, kegl, imya) => {
  let niz = 0;
  for (const q of chasti) {
    if (q.t !== undefined) {
      const w = shirina(q.t, q.size, !q.sleva || q.zhirno);
      const l = q.sleva ? q.x : q.x - w / 2;
      // цифры дроби печатаются чуть мельче строки, но не меньше 3,4
      assert.ok(q.size >= (/^(\d+|\?)$/.test(q.t) && q.size >= 3.4 ? 3.4 : kegl), `${imya}: мелко ${q.size} «${q.t}»`);
      assert.doesNotMatch(q.t, /\d\/\d/, `${imya}: дробь косой чертой «${q.t}»`);
      assert.ok(l >= 9 && l + w <= 201, `${imya}: за краем «${q.t}»`);
      niz = Math.max(niz, q.y);
    } else {
      const y = Number(q.d.match(/^M[-\d.]+ ([-\d.]+)/)[1]);
      const h = Number(q.d.match(/v([\d.]+)/)?.[1] ?? 0);
      niz = Math.max(niz, y * (q.m[2] || 1) + q.m[1] + h);
    }
  }
  assert.ok(niz <= 282.01, `${imya}: низ ${niz}`);
  assert.ok(niz >= 235, `${imya}: полупустой лист, низ ${niz}`);
};

test('листы PDF: всё помещается, кегль и низ в норме', () => {
  const kegl = { 4: 4.4, 2: 4.8, 1: 4.8 };
  for (const g of karmat.KLASSY) for (const t of karmat.temyKlassa(g)) {
    for (const vid of ['4', '2', '1']) for (let p = 1; p <= (vid === '4' ? 200 : 40); p++) for (const n of [2, 6]) {
      for (const otv of [false, true]) {
        const listy = karmat.sobratListy(g, t.id, vid, n, p, otv);
        assert.equal(listy.length, Math.ceil(n / Number(vid)));
        // неполный лист ответов возможен только при 2 или 6 вариантах по 4 на листе
        listy.forEach((s, i) => { if (!(otv && i === listy.length - 1 && n % Number(vid))) proveritStranicu(s, kegl[vid], `${g}/${t.id}/${vid}/${p}`); });
      }
    }
  }
});

test('готовые наборы: по 18 листов, имена папок, оборот зеркален', () => {
  assert.deepEqual(Object.keys(NABORY), ['karmat2', 'karmat3', 'karmat4']);
  for (const g of karmat.KLASSY) {
    const q = NABORY[`karmat${g}`];
    assert.equal(q.id, `kartochki-po-matematike-${g}-klass`);
    assert.equal(q.LISTY.length, 18);
    for (const f of ['id', 'n', 't', 'alt']) assert.equal(new Set(q.LISTY.map((x) => x[f])).size, 18, f);
    for (const l of q.LISTY) for (const svg of l.listy()) assert.doesNotMatch(svg, /NaN|undefined|\[object/, l.id);
    const [lico, oborot] = q.LISTY.at(-3).listy().map((svg) => [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>№ (\d+)</g)].map((m) => [+m[1] - 2.5, m[2], m[3]]));
    assert.equal(lico.length, 24);
    lico.forEach(([x, y, nom], i) => {
      assert.equal(oborot[i][2], nom);
      assert.equal(oborot[i][1], y);
      assert.ok(Math.abs(210 - x - 46.5 - oborot[i][0]) < 0.01, `столбец ${nom}`);
    });
  }
});

test('дроби: на листах черта горизонтальная и ничего не налезает', () => {
  const ramka = (q) => {
    if (q.t === undefined) return null;
    const w = shirina(q.t, q.size, !q.sleva || q.zhirno);
    const x = q.sleva ? q.x : q.x - w / 2;
    return [x, q.y - q.size * 0.72, x + w, q.y + q.size * 0.02];
  };
  const peresek = (a, b) => a[0] < b[2] - 0.05 && b[0] < a[2] - 0.05 && a[1] < b[3] - 0.05 && b[1] < a[3] - 0.05;
  let drobey = 0;
  const listy = [];
  for (const g of [3, 4]) for (const t of karmat.temyKlassa(g)) for (const vid of ['4', '2', '1']) for (let p = 1; p <= 30; p++) for (const otv of [false, true]) listy.push(...karmat.sobratListy(g, t.id, vid, Number(vid), p, otv));
  for (const chasti of listy) {
    const teksty = chasti.map(ramka).filter(Boolean);
    // черты дробей – короткие горизонтали, линии для ответа – длиннее 12 мм
    const gor = chasti.filter((q) => q.d && /^M[\d.]+ [\d.]+[HL][\d. ]+$/.test(q.d)).map((q) => {
      const n = q.d.match(/[\d.]+/g).map(Number);
      return q.d.includes('H') ? [n[0], n[1], n[2]] : [n[0], n[1], n[2]];
    });
    drobey += gor.filter(([x1, , x2]) => x2 - x1 < 12).length;
    for (const [x1, y, x2] of gor) for (const r of teksty) assert.ok(!peresek([x1, y - 0.1, x2, y + 0.1], r), `линия задевает текст: ${y}`);
    teksty.forEach((a, i) => teksty.slice(i + 1).forEach((b) => assert.ok(!peresek(a, b), `тексты налезают на высоте ${a[3].toFixed(1)}`)));
  }
  assert.ok(drobey > 500);
});

test('файлы сайта меньше 300 КБ, без длинного тире; импорты страницы существуют', () => {
  for (const f of ['site/js/engine/karmat-temy.js', 'site/js/engine/karmat.js', 'site/js/engine/karmat-zad.js', 'site/js/karmat-stranica.js', 'scripts/lib/karmat-nabor.mjs']) {
    assert.ok(statSync(f).size < 300 * 1024, f);
    assert.equal(readFileSync(f, 'utf8').includes('—'), false, f);
  }
  const m = readFileSync('site/js/karmat-stranica.js', 'utf8').match(/import\s*\{([^}]*)\}\s*from\s*'\.\/engine\/karmat\.js'/);
  for (const name of m[1].split(',').map((s) => s.trim()).filter(Boolean)) assert.ok(name in karmat, name);
});
