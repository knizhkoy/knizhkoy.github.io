import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { KLASSY, imyaTemy, itogi, naborVoprosov, proveritOtvet, temy, vernyyTekst, voprosy } from '../site/js/engine/geok89.js';
import { INFO_8, INFO_9 } from '../site/js/engine/geok89-info.js';
import { listyTesta } from '../site/js/engine/geok89-list.js';
import { MUSSON, razmerShemy, shemaSvg, SHEMY_IMENA } from '../site/js/engine/geok89-shemy.js';
import { shirina } from '../site/js/engine/shirina.js';

const chisto = (s) => String(s).replace(/\u00a0/g, ' ');
const vse = KLASSY.flatMap((g) => voprosy(g).map((q) => ({ g, ...q })));

test('8 и 9 класс: по 10 тем, в каждой 10 вопросов с одним ответом, 2 с несколькими, порядок и «верно – неверно»', () => {
  assert.deepEqual(KLASSY, [8, 9]);
  for (const g of KLASSY) {
    assert.equal(temy(g).length, 10);
    for (const [k] of temy(g)) {
      const n = { one: 0, multi: 0, order: 0, tf: 0 };
      for (const q of voprosy(g, k)) n[q.typ]++;
      assert.deepEqual(n, { one: 10, multi: 2, order: 1, tf: 1 }, `${g}/${k}`);
    }
  }
});

test('поля заполнены, повторов и длинного тире нет, варианты разные', () => {
  assert.equal(new Set(vse.map((q) => chisto(q.q).toLowerCase())).size, vse.length);
  for (const q of vse) {
    assert.ok(q.q.length > 10 && q.h.length > 8 && q.e.length > 20, q.q);
    assert.ok(!JSON.stringify(q).includes('\u2014') && !/ {2}/.test(JSON.stringify(q)), q.q);
    assert.match(q.e, /[.!?]$/, q.q);
    const v = q.items ?? q.o;
    assert.equal(new Set(v.map((x) => x.toLowerCase())).size, v.length, q.q);
    if (q.typ !== 'tf') assert.equal(v.length, 4, q.q);
    if (q.typ === 'multi') assert.ok(q.v.length >= 2 && q.v.length <= 3, q.q);
    if (q.typ === 'order') assert.deepEqual(q.v.slice().sort(), [0, 1, 2, 3], q.q);
  }
});

// Ключ записан отдельно от банка: начало вопроса и верный ответ словами.
const KLYUCH = [
  ['Какой мыс отмечен на градусной сетке цифрой 1', 'Мыс Челюскин'], ['На каком архипелаге находится самая северная', 'Земля Франца-Иосифа'],
  ['Какие два города России стоят за Северным полярным', 'Мурманск и Норильск'], ['Как обозначают время, по которому живёт Калининградская', 'МСК−1'],
  ['Кто руководил Первой Камчатской экспедицией', 'Витус Беринг'], ['Какая цифра на профиле обозначает Западно-Сибирскую', 'Цифра 3'],
  ['Как называют место, где кристаллический фундамент', 'Щит'], ['Какой тип климата умеренного пояса показывает', 'Муссонный'],
  ['На градусной сетке показаны четыре реки', 'Цифра 2'], ['Какая цифра на схеме речной системы обозначает левый', 'Цифра 3'],
  ['Что помогает воде Байкала', 'Её процеживают мелкие рачки'], ['На схеме моря разделены островами', 'Цифра 3'],
  ['Где в России бывают самые высокие приливы', 'В Пенжинской губе Охотского моря'], ['Какой пролив между Сахалином и Хоккайдо', 'Пролив Лаперуза'],
  ['Какая цифра обозначает горизонт вымывания', 'Цифра 3'], ['Зачем подзолистые почвы известкуют', 'Чтобы снизить кислотность'],
  ['К какой языковой группе относятся татары', 'К тюркской'], ['Какой из этих народов относится к финно-угорской', 'Удмурты'],
  ['Из чего электролизом получают алюминий', 'Из глинозёма'], ['Что получают на стадии А', 'Чугун'], ['Какой город у Белого моря', 'Северодвинск'],
  ['Сырьё для каких удобрений добывают в Хибинах', 'Для фосфорных'], ['Какую прядильную культуру сеют', 'Лён-долгунец'],
  ['Какая магистраль идёт к Тихому океану севернее', 'Байкало-Амурская'], ['Какой порт служит базой атомных ледоколов', 'Мурманск'],
  ['Какая цифра обозначает Самару', 'Цифра 3'], ['Какой город отмечен на схеме Волги цифрой 2', 'Казань'],
  ['Какая цифра обозначает Иркутск', 'Цифра 4'], ['Какой город отмечен на схеме Транссиба цифрой 2', 'Новосибирск'],
];
const KLYUCH_PORYADKA = [
  ['Как расположены крайние точки России с севера на юг', ['Мыс Флигели', 'Мыс Челюскин', 'Мыс Дежнёва', 'Точка у горы Рагдан']],
  ['В каком порядке в этих городах наступает Новый год', ['Петропавловск-Камчатский', 'Иркутск', 'Самара', 'Москва']],
  ['Как идут эпохи складчатости', ['Байкальская', 'Герцинская', 'Мезозойская', 'Альпийская']],
  ['Как расположены устья этих рек', ['Северная Двина', 'Обь', 'Енисей', 'Лена']],
  ['Как стоят города на Волге', ['Тверь', 'Ярославль', 'Ульяновск', 'Астрахань']],
  ['Как стоят города вдоль Транссиба', ['Тюмень', 'Омск', 'Чита', 'Хабаровск']],
];
const nayti = (kusok) => { const a = vse.filter((q) => chisto(q.q).includes(kusok)); assert.equal(a.length, 1, `${kusok}: найдено ${a.length}`); return a[0]; };
test('ответы банка совпадают с отдельным ключом', () => {
  for (const [q, o] of KLYUCH) { const v = nayti(q); assert.equal(chisto(v.o[v.v]), o, q); }
  for (const [q, o] of KLYUCH_PORYADKA) { const v = nayti(q); assert.deepEqual(v.v.map((i) => chisto(v.items[i])), o, q); }
});

test('расчётные ответы пересчитаны по числам условия', () => {
  const chisla = (s) => (chisto(s).replace(/(\d) (?=\d{3})/g, '$1').match(/\d+(?:,\d+)?/g) ?? []).map((x) => Number(x.replace(',', '.')));
  const otvet = (kusok) => { const q = nayti(kusok); return [chisla(q.q), chisto(q.o[q.v])]; };
  const chas = (n) => `${String(((n % 24) + 24) % 24).padStart(2, '0')}:00`;
  let [a, o] = otvet('Сколько километров между этими параллелями');
  assert.equal(o, `Около ${Math.round(((a[0] - a[1]) * a[3]) / 100) * 100} км`);
  [a, o] = otvet('В Магадане (МСК+8)'); assert.equal(o, chas(a[1] - a[0] + a[3]));
  [a, o] = otvet('Оля звонит'); assert.equal(o, chas(a[2] - a[0] - a[1]));
  [a, o] = otvet('Петя вылетел'); assert.equal(o, `${a[0] + a[3] + a[2]}:${a[4]}`);
  [a, o] = otvet('За год выпадает 300 мм'); assert.equal(o, `${String(a[0] / a[1]).replace('.', ',')} – ${a[0] < a[1] ? 'недостаточное' : 'избыточное'}`);
  [a, o] = otvet('Чему равна годовая амплитуда'); assert.equal(o, `${a[0] + a[1]} °C`);
  [a, o] = otvet('Исток реки лежит'); assert.equal(o, `${(a[0] / a[1]) * 100} см/км`);
  [a, o] = otvet('Каков естественный прирост'); assert.equal(o, `−${((a[2] - a[1]) / a[0]) * 1000} человека`);
  [a, o] = otvet('Каково миграционное сальдо'); assert.equal(o, `−${a[1] + a[0]} человек`);
  [a, o] = otvet('Площадь района'); assert.equal(o, `${String(a[2] ? a[2] / a[0] : a[1] / a[0]).replace('.', ',')} чел./км²`);
  [a, o] = otvet('Сколько тонн руды'); assert.equal(o, `${(a[1] / a[0]) * 100} т`);
  [a, o] = otvet('Чему равен грузооборот'); assert.equal(o, `${String((a[0] * a[1]) / 1e6).replace('.', ',')} млн т·км`);
  [a, o] = otvet('Чему равен внешнеторговый оборот'); assert.equal(o, `${a[0] + a[1]} млн рублей`);
  [a, o] = otvet('Чему равно сальдо торгового'); assert.equal(o, `−${a[1] - a[0]} млн рублей`);
});

test('ответ не угадывается по месту и длине', () => {
  for (const g of KLASSY) {
    const one = voprosy(g).filter((q) => q.typ === 'one');
    const mesta = [0, 0, 0, 0];
    for (const q of one) mesta[q.v]++;
    assert.ok(Math.max(...mesta) - Math.min(...mesta) <= 1, mesta.join());
    const dlinnee = one.filter((q) => q.o.every((x, i) => i === q.v || x.length < q.o[q.v].length)).length;
    assert.ok(dlinnee <= one.length / 3, `${g}: самый длинный ${dlinnee} из ${one.length}`);
    const multi = voprosy(g).filter((q) => q.typ === 'multi');
    assert.ok(multi.filter((q) => q.v.every((x, i) => x === i)).length <= multi.length / 2);
    for (const q of voprosy(g)) if (q.typ === 'order') assert.ok(q.v.some((x, i) => x !== i), `пункты уже стоят по порядку: ${q.q}`);
    assert.equal(voprosy(g).filter((q) => q.typ === 'tf' && q.v).length, 5);
  }
});

test('схемы: каждая нужна вопросу, подписи не выходят за край и не мельче 4 мм на листе', () => {
  assert.deepEqual(new Set(vse.filter((q) => q.shema).map((q) => q.shema)), new Set(SHEMY_IMENA));
  for (const k of SHEMY_IMENA) {
    const svg = shemaSvg(k);
    const { w, h } = razmerShemy(k);
    assert.ok(!/NaN|undefined|null/.test(svg), k);
    for (const [, x, y, s, , ank, zh, t] of svg.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)" font-size="([\d.]+)" textLength="([\d.]+)"[^>]*text-anchor="(\w+)" font-weight="(\d+)"[^>]*>([^<]+)</g)) {
      const d = shirina(t, Number(s), zh === '700');
      const l = ank === 'middle' ? x - d / 2 : Number(x);
      assert.ok(l >= 0 && l + d <= w && y <= h && y - s * 0.7 >= 0, `${k}: «${t}» за краем`);
      assert.ok(Number(s) >= 16, `${k}: мелко «${t}»`);
    }
    for (const q of vse.filter((x) => x.shema === k)) {
      const o = chisto(q.o[q.v]);
      if (!/^Цифра/.test(o)) assert.ok(!chisto(svg).includes(`>${o}<`), `${k}: подпись выдаёт ответ «${o}»`);
    }
  }
  // Климатограмма муссонная: летом осадков намного больше, чем зимой, зима холодная.
  const leto = MUSSON.o.slice(5, 9).reduce((a, b) => a + b);
  assert.ok(leto / MUSSON.o.reduce((a, b) => a + b) > 0.6 && MUSSON.t[0] < -10);
});

test('движок: выборка, проверка всех видов ответов и темы для повторения', () => {
  for (const g of KLASSY) {
    for (const n of [10, 15, 20]) {
      const s = naborVoprosov(g, 'all', n, 50 + g);
      assert.equal(new Set(s.map((q) => q.q)).size, n);
      assert.deepEqual([itogi(g, s, s.map((q) => q.v)).verno, itogi(g, s, s.map(() => null)).verno], [n, 0]);
    }
    const [k, imya] = temy(g)[0];
    assert.equal(imyaTemy(g, k), imya);
    const s = naborVoprosov(g, k, 20, 7);
    assert.equal(s.length, 14);
    for (const q of s) {
      assert.equal(q.t, k);
      if (q.pokaz) assert.ok(q.pokaz.some((x, i) => x !== q.v[i]));
      const plokho = { one: (q.v + 1) % 4, tf: !q.v, multi: Array.isArray(q.v) ? q.v.slice(1) : 0, order: Array.isArray(q.v) ? q.v.slice().reverse() : 0 }[q.typ];
      assert.ok(proveritOtvet(q, q.v).ok && !proveritOtvet(q, plokho).ok, q.q);
      assert.ok(vernyyTekst(q).length > 0);
    }
  }
});

test('PDF со страницы: все вопросы и ответы на месте, строки в полях, буквы не мельче 4 мм', () => {
  for (const g of KLASSY) for (const n of [10, 15, 20]) {
    const sp = naborVoprosov(g, 'all', n, n + g);
    const listy = listyTesta(sp, `Тест по географии, ${g} класс`);
    const slova = listy.flat().filter((q) => q.t);
    for (let i = 1; i <= n; i++) assert.equal(slova.filter((q) => q.t.startsWith(`${i}. `)).length, 2, `вопрос ${i}`);
    for (const q of slova) {
      const d = shirina(q.t, q.size, !q.sleva || q.zhirno);
      const l = q.sleva ? q.x : q.x - d / 2;
      assert.ok(l >= 10 && l + d <= 200 && q.y <= 282 && q.size >= 3.99, `${q.t} ${l} ${l + d} ${q.y} ${q.size}`);
    }
  }
});

test('справка заполнена по всем темам, сценарий страницы на месте', () => {
  for (const [g, info] of [[8, INFO_8], [9, INFO_9]]) {
    assert.deepEqual(info.fakty.map(([n]) => n), temy(g).map(([, n]) => n));
    assert.deepEqual([info.terminy.length, info.faq.length], [25, 6]);
  }
  assert.ok(!JSON.stringify([INFO_8, INFO_9]).includes('\u2014'));
  const src = readFileSync(new URL('../site/js/geok89-stranica.js', import.meta.url), 'utf8');
  assert.ok(src.includes("gotovo('geok89')") && src.includes("schitaem('geok89')") && src.includes('savePdf('));
  assert.ok(!/localStorage|fetch\(/.test(src));
});
