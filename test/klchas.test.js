import assert from 'node:assert/strict';
import test from 'node:test';
import { DATY, FAQ, IGRY, KATEGORII, KRUG_VOPROSY, MESYACY, PRIEMY, TEMY, formatMinut, formatTem, kalendarGoda, listyPlana, podborTem, podpisDaty, razbitStr, sklonenie, sobratPlan, uchebnyyGod } from '../site/js/engine/klchas.js';
import { SCENARII, VYPISKI } from '../site/js/engine/klchas-scenarii.js';
import { NABORY } from '../scripts/lib/klchas-nabor.mjs';

const vid = (d) => `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
const data = (g, kusok) => kalendarGoda(g).flatMap((m) => m.daty).find((q) => q.nazvanie.includes(kusok));

test('темы: 160 разных, по 16 в направлении, у каждого класса и месяца есть выбор', () => {
  assert.equal(TEMY.length, 160);
  for (const k of ['id', 'nazvanie', 'delat']) assert.equal(new Set(TEMY.map((t) => t[k].toLowerCase())).size, 160, k);
  for (const k of KATEGORII) assert.equal(TEMY.filter((t) => t.kategoriya === k.id).length, 16, k.id);
  for (let n = 1; n <= 11; n++) {
    assert.ok(podborTem({ klass: n }).length >= 30, `класс ${n}`);
    for (const m of MESYACY) assert.ok(podborTem({ klass: n, mesyac: m.id }).length >= 2, `класс ${n}, ${m.nazvanie}`);
    assert.ok(SCENARII.filter((s) => s.ot <= n && s.do >= n).length >= 4, `сценарии ${n}`);
  }
  for (const t of TEMY) { assert.ok(t.ot >= 1 && t.do <= 11 && t.ot <= t.do && [15, 25, 40].includes(t.vremya), t.id); assert.ok(t.delat.length > 50, t.id); }
});

test('тема со сценарием сходится с ним по классам, времени и направлению', () => {
  const sc = TEMY.filter((t) => t.sc); assert.equal(sc.length, 28); assert.equal(new Set(sc.map((t) => t.sc)).size, 28);
  for (const t of sc) { const s = SCENARII.find((x) => x.id === t.sc); assert.deepEqual([t.ot, t.do, t.vremya, t.kategoriya], [s.ot, s.do, s.vremya, s.kategoriya], t.id); }
});

test('сценарии: минуты сходятся, есть слова, вопросы и карточки, начала и концовки не повторяются', () => {
  assert.equal(SCENARII.length, 28);
  for (const g of ['1-4', '5-6', '7-8', '9-11']) assert.equal(SCENARII.filter((s) => s.gruppa === g).length, 7, g);
  for (const s of SCENARII) {
    assert.equal(s.hod.reduce((a, [m]) => a + m, 0), s.vremya, s.id);
    const chasti = s.hod.flatMap((h) => h[2]);
    assert.ok(chasti.filter(([v]) => v === 'у').length >= 4 && chasti.some(([v]) => v === 'д') && chasti.some(([v]) => v === 'в') && s.kartochki.spisok.length >= 2, s.id);
    for (const [v, a, b] of chasti) assert.ok('удв'.includes(v) && a.length > 5 && (v !== 'в' || b.length > 2), `${s.id}: ${a}`);
  }
  const krai = SCENARII.flatMap((s) => [s.hod[0][2][0][1], s.hod.at(-1)[2][0][1]]); assert.equal(new Set(krai).size, krai.length);
  assert.ok(!/дорогие ребята|в современном мире|играет важную роль|в наше время/i.test(JSON.stringify([SCENARII, TEMY])));
});

test('телефоны помощи только проверенные', () => {
  const vse = JSON.stringify([SCENARII, TEMY, FAQ]);
  assert.deepEqual([...new Set(vse.match(/8[- ]?800[-\d ]+\d/g))], ['8-800-2000-122']);
});

test('календарь: плавающие даты и дни недели', () => {
  for (const [g, otec, mat, internet] of [[2026, '18.10.2026', '29.11.2026', '9.2.2027'], [2027, '17.10.2027', '28.11.2027', '8.2.2028'], [2028, '15.10.2028', '26.11.2028', '13.2.2029'], [2029, '21.10.2029', '25.11.2029', '12.2.2030']]) {
    assert.deepEqual(['День отца', 'День матери', 'безопасного интернета'].map((x) => vid(data(g, x).data)), [otec, mat, internet], `${g}`);
  }
  assert.equal(data(2026, 'День знаний').data.getDay(), 2);
  assert.equal(vid(data(2026, 'Космонавтики'.toLowerCase()).data), '12.4.2027');
  assert.equal(podpisDaty(DATY.find((q) => q.nazvanie === 'День отца')), 'третье воскресенье октября');
});

test('календарь: совет попадает на рабочий день и близко к дате', () => {
  const prazdniki = ['4.11', '23.2', '8.3', '1.5', '9.5'];
  for (let g = 2026; g < 2040; g++) for (const m of kalendarGoda(g)) for (const q of m.daty) {
    assert.ok(![0, 6].includes(q.provesti.getDay()) && !prazdniki.includes(vid(q.provesti).replace(/\.\d+$/, '')), `${g} ${q.nazvanie}`);
    assert.ok(Math.abs(q.provesti - q.data) / 864e5 <= 5, `${g} ${q.nazvanie}`);
  }
  assert.equal(vid(data(2026, 'народного единства').provesti), '3.11.2026');
  assert.equal(vid(data(2029, 'День знаний').provesti), '3.9.2029');
  assert.equal(uchebnyyGod(new Date(2027, 0, 10)), 2026); assert.equal(uchebnyyGod(new Date(2027, 5, 1)), 2027); assert.equal(uchebnyyGod(new Date(2026, 11, 31)), 2026);
});

test('календарь: названия из закона № 32-ФЗ и темы существуют', () => {
  const po = (m, n, ist) => DATY.filter((q) => q.mesyac === m && q.chislo === n && q.ist === ist).map((q) => q.nazvanie).join();
  assert.match(po(9, 3, 'slava'), /милитаристской Японией/); assert.match(po(1, 27, 'slava'), /полного освобождения Ленинграда/); assert.match(po(12, 3, 'data'), /Неизвестного Солдата/); assert.match(po(4, 19, 'data'), /геноцида советского народа/);
  assert.equal(DATY.filter((q) => q.ist === 'slava').length, 16);
  for (const q of DATY) for (const t of q.temy) assert.ok(TEMY.some((x) => x.id === t), t);
});

test('подбор ищет по всем словам и не различает е и ё', () => {
  assert.ok(podborTem({ poisk: 'пароль' }).length >= 2);
  assert.deepEqual(podborTem({ poisk: 'звёзды такого нет' }), []);
  assert.deepEqual(podborTem({ poisk: 'лёд' }), podborTem({ poisk: 'лед' }));
  assert.ok(podborTem({ poisk: 'птицы' }).some((t) => /птиц(ам|ы|у)|Птичья/.test(t.nazvanie + t.delat)));
  assert.ok(podborTem({ klass: '5', kategoriya: 'internet', vremya: '25' }).every((t) => t.ot <= 5 && t.do >= 5 && t.kategoriya === 'internet' && t.vremya === 25));
});

test('конструктор: любые сочетания приёмов дают точное время и целый лист', () => {
  for (const vremya of [15, 25, 40]) for (let maska = 0; maska < 2 ** PRIEMY.length; maska++) {
    const vybr = PRIEMY.filter((_, i) => maska & (1 << i)); const plan = sobratPlan({ tema: 'Учимся слушать друг друга и не перебивать, даже когда очень хочется ответить', klass: 1 + (maska % 11), vremya, priemy: vybr.map((q) => q.id) });
    assert.equal(plan.shagi.reduce((a, x) => a + x.min, 0), vremya);
    assert.equal(plan.priemy.length + plan.neVoshli.length, Math.max(1, vybr.length));
    for (const x of plan.shagi.slice(1, -1)) { const q = PRIEMY.find((y) => y.nazvanie === x.etap); if (plan.priemy.length > 1) assert.ok(x.min >= q.min, `${x.etap}: ${x.min}`); }
    const [l] = listyPlana(plan); const vse = l.filter((q) => q.t).map((q) => q.t).join(' ');
    for (const x of plan.shagi) assert.ok(vse.includes(x.etap), 'шаг пропал');
    assert.ok(Math.max(...l.filter((q) => q.t).map((q) => q.y)) <= 282 && Math.max(...l.filter((q) => q.d && /^M14 [\d.]+h/.test(q.d)).map((q) => { const [, y, h] = q.d.match(/^M14 ([\d.]+)h182v([\d.]+)/); return Number(y) + Number(h); })) <= 275, `${vremya} ${maska}`);
    assert.ok(!/NaN|undefined/.test(JSON.stringify(l)));
  }
  assert.ok(sobratPlan({ tema: '  ' }).tema.length > 5);
  assert.ok(razbitStr('в 10\u00a0минут '.repeat(9), 40, 5).every((s) => !/^минут/.test(s)));
});

test('круг, игры, вопросы', () => {
  assert.equal(new Set(KRUG_VOPROSY.map(([, q]) => q)).size, 60); assert.equal(IGRY.length, 12); assert.equal(FAQ.length, 8); assert.equal(VYPISKI.length, 11);
});

test('склонения', () => {
  assert.deepEqual([1, 2, 5, 11, 21, 112].map((n) => sklonenie(n, 'тема', 'темы', 'тем')), ['тема', 'темы', 'тем', 'тем', 'тема', 'тем']);
  assert.equal(formatMinut(25), '25\u00a0минут'); assert.equal(formatTem(160), '160\u00a0тем');
});

test('тексты: нет длинного тире и двойных пробелов, число не отрывается от слова в сценариях', () => {
  const vse = JSON.stringify([KATEGORII, TEMY, DATY, SCENARII, KRUG_VOPROSY, IGRY, PRIEMY, FAQ, VYPISKI]);
  assert.ok(!vse.includes('\u2014') && !/ {2}/.test(vse) && !/https?:/.test(vse));
  assert.ok(!/\d (минут|час|год|рубл|грамм)/.test(JSON.stringify(SCENARII.map((s) => [s.hod, s.kartochki]))));
});

test('листы: 18 наборов и 28 сценариев, кегль, низ, ничего не пропало', () => {
  const L = NABORY.klchas.LISTY; assert.deepEqual([L.filter((q) => q.r === 'listy').length, L.filter((q) => q.r === 'scenarii').length], [18, 28]);
  for (const k of ['id', 'n', 't', 'alt']) assert.equal(new Set(L.map((q) => q[k])).size, 46, k);
  for (const q of L) {
    const str = q.listy(); let vse = '';
    for (const svg of str) {
      assert.ok(!/NaN|undefined|\[object|\u2014/.test(svg), q.id); let niz = 0;
      for (const [, a, t] of svg.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)) { if (t === 'книжкой.рф' || t === 'Продолжение на следующем листе' || /, лист \d$/.test(t)) continue; const y = Number(a.match(/(?:^| )y="([\d.]+)"/)[1]); const s = Number(a.match(/font-size="([\d.]+)"/)[1]); assert.ok(s >= 4.19 && y <= 282, `${q.id}: ${t} ${s} ${y}`); niz = Math.max(niz, y); vse += `${t} `; }
      assert.ok(niz >= 235, `${q.id}: пустой низ ${niz}`);
    }
    const s = SCENARII.find((x) => q.id === `klassnyy-chas-scenariy-${x.id}`);
    if (s) { const chist = (x) => x.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' '); const v = chist(vse); for (const [, a, b] of s.hod.flatMap((h) => h[2])) { assert.ok(v.includes(chist(a)), `${s.id}: ${a}`); if (b) assert.ok(v.includes(chist(b)), `${s.id}: ${b}`); } }
  }
});
