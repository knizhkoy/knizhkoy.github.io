import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SKAZKI, VOZRAST, VREMYA, esc, filtrSkazok, formatirovatDatu, listySkazkiData, minutyChislom, naytiSkazku, neraz,
  podschetSlov, raschetMinut, razbitPredlozheniya, skazkaNaSegodnya, skazokChislom, slovaChislom, spisokSkazokData,
} from '../site/js/engine/snoch.js';
import { RIS, risSvg } from '../site/js/engine/snoch-ris.js';
import { shirina } from '../site/js/engine/shirina.js';

const tekst = (s) => s.paragraphs.join(' ');
const slova = (t) => t.toLowerCase().match(/[\p{L}\d]+(?:-[\p{L}\d]+)*/gu) ?? [];

test('24 сказки, по 8 на возраст, объём по счёту программы', () => {
  const normy = { '3-4': [150, 220], '5-6': [300, 400], '7-8': [500, 650] };
  assert.equal(SKAZKI.length, 24);
  for (const [age, [ot, do_]] of Object.entries(normy)) {
    const a = SKAZKI.filter((s) => s.age === age);
    assert.equal(a.length, 8, age);
    for (const s of a) assert.ok(s.words >= ot && s.words <= do_, `${s.id}: ${s.words} слов, нужно ${ot}–${do_}`);
  }
  assert.equal(podschetSlov(['– Кто-то пришёл, – сказал ёж. 7 × 8']), 6);
});

test('названия, подзаголовки, якоря и рисунки не повторяются, вопросов по три', () => {
  for (const k of ['id', 'title', 'subtitle', 'hero']) assert.equal(new Set(SKAZKI.map((s) => s[k])).size, 24, k);
  assert.equal(new Set(SKAZKI.flatMap((s) => s.questions)).size, 72);
  for (const s of SKAZKI) {
    assert.match(s.id, /^[a-z0-9-]+$/);
    assert.ok(s.hero in RIS, s.id);
    assert.equal(s.questions.length, 3, s.id);
    for (const q of s.questions) { assert.ok(q.endsWith('?'), q); assert.doesNotMatch(q, /^чему /i); }
  }
});

test('начала и концы сказок разные', () => {
  assert.equal(new Set(SKAZKI.map((s) => slova(s.paragraphs[0])[0])).size >= 20, true, 'первые слова');
  assert.equal(new Set(SKAZKI.map((s) => slova(s.paragraphs[0]).slice(0, 2).join(' '))).size, 24);
  assert.equal(new Set(SKAZKI.map((s) => slova(s.paragraphs.at(-1)).slice(-2).join(' '))).size, 24);
  const zasypayut = SKAZKI.filter((s) => /уснул|заснул|задремал|спал/i.test(s.paragraphs.at(-1)));
  assert.ok(zasypayut.length <= 3, `концом «уснул» кончаются: ${zasypayut.map((s) => s.id)}`);
  assert.ok(SKAZKI.filter((s) => /жил-был|жила-была|жили-были/i.test(tekst(s))).length <= 2);
});

test('нет слов-паразитов сказок на ночь и целых повторов', () => {
  const vsego = SKAZKI.reduce((n, s) => n + s.words, 0);
  for (const [imya, re, na1000] of [
    ['тихо', /^(тих|тиш)/, 2.5], ['мягкий', /^мягк/, 1], ['тёплый', /^т[её]пл/, 1.5], ['улыбнулся', /^улыб/, 0.5],
    ['спокойный', /^споко/, 1], ['аккуратный', /^аккурат/, 0.7], ['бережный', /^бережн/, 0.3], ['медленный', /^медленн/, 1],
  ]) {
    const n = SKAZKI.flatMap((s) => slova(tekst(s))).filter((w) => re.test(w)).length;
    assert.ok((n * 1000) / vsego <= na1000, `«${imya}»: ${n} на ${vsego} слов`);
  }
  // длинные одинаковые куски (6 слов подряд) в разных сказках
  const gde = new Map();
  for (const s of SKAZKI) { const w = slova(tekst(s)); for (let i = 0; i + 6 <= w.length; i++) { const k = w.slice(i, i + 6).join(' '); if (gde.has(k)) assert.equal(gde.get(k), s.id, k); gde.set(k, s.id); } }
});

test('знаки: короткое тире, парные кавычки, пробелы', () => {
  for (const s of SKAZKI) for (const t of [s.title, s.subtitle, ...s.paragraphs, ...s.questions]) {
    assert.doesNotMatch(t, /\u2014|"|\s{2}|^\s|\s$|\s[,.!?:;]|\.\.\./, `${s.id}: ${t}`);
    assert.equal((t.match(/«/g) ?? []).length, (t.match(/»/g) ?? []).length, t);
    assert.doesNotMatch(t, /малыш/i);
  }
});

test('имена детей только из списка', () => {
  const nado = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];
  const vse = SKAZKI.map(tekst).join(' ');
  for (const i of nado) assert.ok(vse.includes(i), i);
  assert.doesNotMatch(vse, /(?:^|[^\p{L}])(Маша|Саша|Даша|Ваня|Аня|Таня|Дима|Женя|Юля|Алёша|Серёжа|Настя|Соня|Вова|Витя|Паша|Рома|Лиза|Вера)(?![\p{L}])/u);
});

test('выбор по возрасту и времени, сказка на сегодня', () => {
  for (const [age] of VOZRAST.slice(1)) assert.equal(filtrSkazok({ age }).length, 8);
  assert.equal(VREMYA.slice(1).reduce((n, [time]) => n + filtrSkazok({ time }).length, 0), 24);
  for (const [time] of VREMYA.slice(1)) assert.ok(filtrSkazok({ time }).length > 0, time);
  assert.equal(filtrSkazok({ age: '3-4', time: 'long' }).length, 0);
  assert.equal(skazkaNaSegodnya(new Date(2026, 11, 31, 0, 5)).id, skazkaNaSegodnya(new Date(2026, 11, 31, 23, 55)).id);
  const dni = (n, u) => new Set(Array.from({ length: n }, (_, i) => skazkaNaSegodnya(new Date(2026, 11, 20 + i), u).id)).size;
  assert.equal(dni(24, {}), 24);
  assert.equal(dni(8, { age: '5-6' }), 8);
  assert.ok(skazkaNaSegodnya(new Date(), { age: '3-4', time: 'long' }).id);
  assert.equal(naytiSkazku('net-takoy'), null);
});

test('числа, даты, экранирование, неразрывные пробелы', () => {
  assert.equal(slovaChislom(1), '1\u00a0слово');
  assert.equal(slovaChislom(302), '302\u00a0слова');
  assert.equal(slovaChislom(511), '511\u00a0слов');
  assert.equal(minutyChislom(5), '5\u00a0минут');
  assert.equal(skazokChislom(24), '24\u00a0сказки');
  assert.equal(formatirovatDatu(new Date(2026, 11, 31)), '31 декабря');
  assert.equal(raschetMinut(155), 2);
  assert.equal(raschetMinut(330), 3);
  assert.equal(esc('<a>&"b"</a>'), '&lt;a&gt;&amp;&quot;b&quot;&lt;/a&gt;');
  assert.equal(neraz('– Где он? – спросил ёж в лесу.'), '–\u00a0Где он?\u00a0– спросил ёж в\u00a0лесу.');
});

test('предложения для голоса: слова автора не отрываются от реплики, текст не теряется', () => {
  assert.deepEqual(razbitPredlozheniya(['– Кто там? – спросил ёж. – Я! – Ладно.', '«Гав!» Ещё раз… Тихо.']), ['Кто там? – спросил ёж.', 'Я!', 'Ладно.', '«Гав!»', 'Ещё раз…', 'Тихо.']);
  for (const s of SKAZKI) {
    const f = razbitPredlozheniya(s.paragraphs);
    assert.equal(slova(f.join(' ')).join(' '), slova(tekst(s)).join(' '), s.id);
    assert.ok(Math.max(...f.map((x) => x.length)) < 260, `${s.id}: длинное предложение`);
  }
});

/* Границы частей листа */
function rama(q) {
  if (q.t) { const w = shirina(q.t, q.size, !q.sleva || q.zhirno); const x = q.sleva ? q.x : q.x - w / 2; return [x, q.y - q.size * 0.75, x + w, q.y + q.size * 0.22]; }
  const m = q.d.match(/^M([\d.]+) ([\d.]+)(?:h([\d.]+)v([\d.]+)|L([\d.]+) ([\d.]+))/);
  if (q.m[0] === 0 && q.m[1] === 0) return m[3] ? [+m[1], +m[2], +m[1] + +m[3], +m[2] + +m[4]] : [+m[1], Math.min(+m[2], +m[6]), +m[5], Math.max(+m[2], +m[6])];
  return [q.m[0], q.m[1], q.m[0] + 40 * q.m[2], q.m[1] + 40 * q.m[2]]; // рисунок в поле 40×40
}
const ryadom = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0.1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0.1;

test('листы: один на 3–6 лет, два на 7–8, кегль от 5 мм, низ до 282 мм, ничего не налезает', () => {
  const listy = [...SKAZKI.map((s) => [s, listySkazkiData(s)]), [null, spisokSkazokData()]];
  for (const [s, stranicy] of listy) {
    const id = s?.id ?? 'список';
    assert.equal(stranicy.length, s?.age === '7-8' ? 2 : 1, id);
    for (const l of stranicy) {
      assert.doesNotMatch(JSON.stringify(l), /NaN|null/, id);
      const bukvy = l.filter((q) => q.t);
      for (const q of bukvy) assert.ok(q.size >= 5, `${id}: кегль ${q.size}`);
      for (const q of l) { const r = rama(q); assert.ok(r[0] >= 13 && r[2] <= 197.5 && r[1] >= 7 && r[3] <= 282, `${id}: выход за поля ${r.map((n) => n.toFixed(1))} ${q.t ?? ''}`); }
      const ramy = [...bukvy, ...l.filter((q) => !q.t && q.m[0]).slice(0, 1)].map(rama);
      for (let i = 0; i < ramy.length; i++) for (let j = i + 1; j < ramy.length; j++) assert.ok(!ryadom(ramy[i], ramy[j]), `${id}: наложение ${bukvy[i]?.t} / ${bukvy[j]?.t ?? 'рисунок'}`);
    }
    if (!s) { for (const q of SKAZKI) assert.ok(stranicy[0].some((x) => x.t === q.title), q.title); continue; }
    const vse = stranicy.flat().filter((q) => q.t).map((q) => q.t).join(' ').replace(/\u00a0/g, ' ');
    const bez = stranicy.length === 2 ? vse.replace(/продолжение на втором листе .*? лист 2 /, '') : vse;
    assert.ok(bez.includes(tekst(s)), `${id}: текст на листах не полный`);
    for (const q of s.questions) assert.ok(vse.includes(q), q);
  }
});

test('рисунки: только path, без эллипсов и NaN, внутри поля', () => {
  for (const k of Object.keys(RIS)) {
    assert.doesNotMatch(risSvg(k), /<ellipse|<circle|NaN|undefined/, k);
    for (const q of RIS[k]) for (const m of q.d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)) assert.ok(+m[1] >= -1 && +m[1] <= 41 && +m[2] >= -1 && +m[2] <= 41, `${k}: ${m[0]}`);
  }
});
