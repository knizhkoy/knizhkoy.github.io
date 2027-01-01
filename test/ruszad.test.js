import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { KLASSY, PAPKI, VIDY, temy, zadaniya, vybratNabor, proveritOtvet, diktanty, pamyatka, voprosy, otvetText, norm, skl } from '../site/js/engine/ruszad.js';
import { sobratListy, temaListy, diktantListy, pamyatkaList } from '../site/js/engine/ruszad-list.js';
import { listyPdf } from '../site/js/engine/list-pdf.js';
import { shirina } from '../site/js/engine/shirina.js';
import { NABORY } from '../scripts/lib/ruszad-nabor.mjs';

const vse = KLASSY.flatMap((g) => zadaniya(g));
const nayti = (kusok) => { const z = vse.filter((x) => x.q.includes(kusok)); assert.equal(z.length, 1, `«${kusok}»: найдено ${z.length}`); return z[0]; };

test('состав: темы, по 8 заданий не меньше пяти видов, 6 текстов, 6 вопросов', () => {
  assert.deepEqual(KLASSY.map((g) => temy(g).length), [12, 13, 14, 11]);
  for (const g of KLASSY) {
    for (const t of temy(g)) {
      const z = zadaniya(g, t.id);
      assert.equal(z.length, 8, t.id);
      assert.ok(new Set(z.map((x) => x.vid)).size >= 5, `${g} ${t.id}: видов ${new Set(z.map((x) => x.vid)).size}`);
      assert.equal(z.at(-1).tip, 'svoy');
      assert.ok(z.every((x) => VIDY[x.vid]));
      assert.ok(t.pr.length > 40);
    }
    assert.equal(diktanty(g).length, 6);
    for (const d of diktanty(g)) assert.ok(d.zadaniya.length >= 3 && d.zadaniya.length <= 4);
    assert.equal(voprosy(g).length, 6);
    assert.ok(pamyatka(g).length >= 6);
  }
});

test('повторов нет ни внутри класса, ни между классами', () => {
  for (const [imya, a] of [['вопрос', vse.map((z) => z.q)], ['варианты', vse.filter((z) => z.v).map((z) => [...z.v].sort().join('; '))], ['подсказка', vse.map((z) => z.h)], ['разбор', vse.map((z) => z.e)],
    ['диктант', KLASSY.flatMap((g) => diktanty(g).map((d) => d.tekst))], ['частый вопрос', KLASSY.flatMap((g) => voprosy(g).map((x) => x[0]))]]) {
    const bylo = new Set();
    for (const x of a) { const k = norm(x); assert.ok(!bylo.has(k), `повтор, ${imya}: ${x}`); bylo.add(k); }
  }
  // предложения в кавычках тоже не повторяются в разных заданиях
  const gde = new Map();
  for (const z of vse) for (const m of new Set([...z.q.matchAll(/«([^«»]*)»/g)].map((x) => norm(x[1])).filter((x) => x.split(' ').length > 3))) { assert.ok(!gde.has(m), `предложение повторяется: ${m}`); gde.set(m, z.id); }
});

test('варианты: четыре разных, верный один и стоит на разных местах', () => {
  for (const g of KLASSY) {
    const mesta = [0, 0, 0, 0];
    let dlinnee = 0;
    const v = zadaniya(g).filter((z) => z.v);
    for (const z of v) {
      assert.equal(new Set(z.v).size, 4, z.id);
      assert.equal(z.v.filter((_, i) => proveritOtvet(z, i).ok).length, 1, z.id);
      assert.equal(proveritOtvet(z, '').ok, false);
      mesta[z.a] += 1;
      if (z.v.every((x, i) => i === z.a || x.length < z.v[z.a].length)) dlinnee += 1;
    }
    assert.ok(Math.max(...mesta) - Math.min(...mesta) <= 1, mesta.join());
    assert.ok(dlinnee / v.length < 0.4, `${g} класс: верный самый длинный в ${dlinnee} из ${v.length}`);
  }
});

test('ответ с клавиатуры: регистр, ё, пробелы, порядок слов', () => {
  for (const z of vse.filter((x) => !x.v)) {
    assert.equal(proveritOtvet(z, '   ').pusto, true);
    for (const o of z.otv) assert.equal(proveritOtvet(z, `  ${o.toUpperCase().replaceAll('Ё', 'Е').replaceAll(' ', '  ')} . `).ok, true, `${z.id}: ${o}`);
    if (z.tip !== 'svoy') assert.equal(proveritOtvet(z, 'абракадабра').ok, false, z.id);
  }
  assert.ok(proveritOtvet(nayti('начинаются с мягкого согласного'), 'Дятел тигр,мишка').ok);
  assert.ok(!proveritOtvet(nayti('начинаются с мягкого согласного'), 'дятел, тигр').ok);
  assert.ok(proveritOtvet(nayti('слово «чайка» для переноса'), 'Чай – ка').ok);
  assert.ok(!proveritOtvet(nayti('слово «чайка» для переноса'), 'ча-йка').ok);
  assert.ok(!proveritOtvet(nayti('кберегу'), 'кберегу').ok);
  assert.ok(proveritOtvet(nayti('сочетания в родительном'), 'ключа забора ветра').ok);
  assert.ok(!proveritOtvet(nayti('Напиши только гласные'), 'ы э').ok);
  assert.ok(proveritOtvet(nayti('на вешалке висят шарфы'.replace('на', 'На')), ' ШАРФ.').ok);
});

test('подсказка не называет ответ', () => {
  for (const z of vse.filter((x) => x.tip === 'otvet' && x.otv[0].length > 3)) {
    const s = ` ${norm(z.h)} `;
    assert.ok(!s.includes(` ${norm(z.otv[0])} `), `${z.id}: ${z.h}`);
  }
});

test('пересчитано: слоги и слова в заданиях', () => {
  const slogov = (s) => [...s.toLowerCase()].filter((x) => 'аеёиоуыэюя'.includes(x)).length;
  assert.equal(slogov('черепаха'), Number(nayti('«черепаха»').otv[0]));
  const vypisat = (kusok, n) => { const z = nayti(kusok); const ryad = z.q.split(': ')[1].replace('.', '').split(', '); assert.deepEqual(ryad.filter((x) => slogov(x) === n), z.otv[0].split(', ')); };
  vypisat('в которых один слог', 1);
  vypisat('слова из трёх слогов: молоток', 3);
  assert.equal('На ветке сидит снегирь'.split(' ').length, Number(nayti('Сколько слов в предложении «На ветке').otv[0]));
  assert.equal('Вода течёт из крана в ведро'.split(' ').length, Number(nayti('Сколько слов в предложении «Вода').otv[0]));
  // выписать можно только то, что есть в задании (пропуск может быть закрыт буквой)
  for (const z of vse.filter((x) => x.tip === 'slova' && x.vid === 'gruppy')) for (const w of norm(z.otv[0]).split(' ')) {
    const est = z.q.toLowerCase().replace(/ё/g, 'е').split(/[^а-я_]+/).filter(Boolean).some((x) => x === w || new RegExp(`^${x.replace(/_/g, '[а-яъь]*')}$`).test(w) || w === `${x}ь` || z.q.includes(`(не)${w.replace(/^не/, '')}`));
    assert.ok(est, `${z.id}: ${w}`);
  }
});

test('язык: тире, имена, обращение, запрещённые слова', () => {
  const t = JSON.stringify(KLASSY.map((g) => [temy(g), zadaniya(g), diktanty(g), pamyatka(g), voprosy(g)]));
  for (const x of ['\u2014', '\u2026', '  »', 'undefined', 'за пять минут']) assert.ok(!t.includes(x), x);
  for (const z of vse) { assert.ok(!/\b(вы|вас|ваш)\b/i.test(z.q)); assert.ok(z.h.length > 8 && z.e.length > 40, z.id); }
  for (const imya of ['Маша', 'Саша', 'Ваня', 'Аня', 'Дима', 'Настя', 'Вова', 'Таня', 'Юра', 'Ира', 'Витя', 'Даша', 'Серёжа', 'Наташа']) assert.ok(!t.includes(imya), imya);
});

test('набор: длина, перемешивание, все темы по кругу', () => {
  assert.equal(vybratNabor(2, 'vse', 5).length, 5);
  assert.equal(new Set(vybratNabor(3, 'vse', 12).map((z) => z.tema)).size, 12);
  assert.equal(vybratNabor(1, 'slogi', 16).length, 8);
  assert.deepEqual(vybratNabor(4, 'vse', 8, true, 7), vybratNabor(4, 'vse', 8, true, 7));
  for (let p = 1; p <= 300; p += 1) for (const g of KLASSY) assert.equal(new Set(vybratNabor(g, 'vse', 16, true, p).map((z) => z.id)).size, 16);
  assert.deepEqual([1, 3, 5, 12, 21].map((n) => skl(n, 'задание', 'задания', 'заданий')), ['задание', 'задания', 'заданий', 'заданий', 'задание']);
});

/** Слова не вылезают за поля, не ниже 282 мм и не наезжают друг на друга. */
function chisto(list, imya) {
  const a = list.filter((q) => q.t !== undefined).map((q) => {
    const w = shirina(q.t, q.size, q.zhirno || !q.sleva);
    return { ...q, x1: q.sleva ? q.x : q.x - w / 2, x2: q.sleva ? q.x + w : q.x + w / 2 };
  });
  for (const q of a) {
    assert.ok(q.x1 >= 10 && q.x2 <= 200, `${imya}: за краем «${q.t}»`);
    assert.ok(q.y <= 282, `${imya}: низко «${q.t}» ${q.y}`);
    assert.ok(q.size >= 4, `${imya}: мелко «${q.t}»`);
    for (const r of a) if (r !== q && Math.abs(r.y - q.y) < 0.75 * Math.min(q.size, r.size) && q.x1 < r.x2 && r.x1 < q.x2) assert.fail(`${imya}: «${q.t}» на «${r.t}»`);
  }
  assert.ok(Math.max(...a.map((q) => q.y)) > 225, `${imya}: пустой низ`);
}
test('листы: темы, диктанты, памятки и любой набор со страницы', () => {
  for (const g of KLASSY) {
    for (const t of temy(g)) for (const o of [false, true]) temaListy(g, t.id, o).forEach((l, i) => chisto(l, `${g} ${t.id} ${o} ${i}`));
    for (const o of [false, true]) diktantListy(g, diktanty(g), o).forEach((l, i) => chisto(l, `${g} диктант ${o} ${i}`));
    chisto(pamyatkaList(g, pamyatka(g)), `${g} памятка`);
    for (const n of [5, 8, 12, 16]) for (let p = 1; p <= 40; p += 1) for (const o of [false, true]) for (const l of sobratListy(g, 'vse', n, o, { peremesh: true, partiya: p })) for (const q of l) if (q.t !== undefined) assert.ok(q.y <= 282);
  }
});

test('наборы для сайта: по 16 листов, папка страницы, обложка', () => {
  for (const g of KLASSY) {
    const q = NABORY[`ruszad${g}`];
    assert.equal(q.id, PAPKI[g]);
    assert.equal(q.LISTY.length, 16);
    for (const l of q.LISTY) { assert.ok(l.id.startsWith(`${PAPKI[g]}-`)); for (const s of l.listy()) assert.ok(!/NaN|undefined|\[object/.test(s), l.id); }
    assert.ok(q.svgGlavnaya().length > 1000);
    assert.ok(q.svgKarty().includes('<svg'));
  }
});

test('PDF собирается и не пустой', async () => {
  const f = ['Regular', 'Bold'].map((x) => new Uint8Array(readFileSync(new URL(`../site/fonts/PTSans-${x}.ttf`, import.meta.url))));
  for (const o of [false, true]) {
    const b = await listyPdf(sobratListy(1, 'zhi-shi', 8, o), f, 'проверка');
    assert.equal(Buffer.from(b.slice(0, 5)).toString(), '%PDF-');
    assert.ok(b.length > 8000);
  }
  assert.ok(otvetText(vse[0]).includes(vse[0].v[vse[0].a]));
});
