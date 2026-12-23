// Валентинка по ссылке: что вписали, то и откроется; испорченная ссылка — не каша, а понятный отказ.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { FONY, GEROI, MAX, podpis, raspakovat, razbit, vsluh, zapakovat } from '../site/js/engine/valentinka.js';

const v = { geroj: 'magnit', fon: 3, komu: 'Маше', tekst: 'Меня к тебе тянет!\nЧестно-честно: «ёжик» №1 — 100 % 😊', ot: 'Петя' };

test('валентинка: туда и обратно без потерь, с эмодзи и переносом строки', () => {
  assert.deepEqual(raspakovat(zapakovat(v)), v);
  assert.match(zapakovat(v), /^[0-9A-Za-z]+$/, 'в ссылке только буквы и цифры');
  assert.deepEqual(raspakovat(`${zapakovat(v)}).`), v, 'точка и скобка после ссылки не мешают');
  const pusto = { geroj: 'kotik', fon: 0, komu: '', tekst: '', ot: '' };
  assert.deepEqual(raspakovat(zapakovat(pusto)), pusto);
  for (const [geroj] of GEROI) for (let fon = 0; fon < FONY.length; fon++) assert.deepEqual(raspakovat(zapakovat({ ...v, geroj, fon })), { ...v, geroj, fon });
});

test('валентинка: старые ссылки открываются всегда', () => {
  // Ссылка из первого выпуска. Не сошлось — значит, поменяли порядок рисунков, фонов или букв. Так нельзя: у людей эти ссылки уже есть.
  assert.deepEqual(raspakovat('23xXcorf36yh8z2dMF1Wo'), { geroj: 'kotik', fon: 0, komu: 'Маше', tekst: 'Мур', ot: 'Я♥' });
});

test('валентинка: оборванная или чужая ссылка — null', () => {
  const s = zapakovat(v);
  for (let n = 0; n < s.length; n++) assert.equal(raspakovat(s.slice(0, n)), null, `оборвана на ${n}`);
  for (const plohaya of ['', 'abc', '%D0%BC', 'x'.repeat(500), `${s.slice(0, 9)}${s[9] === 'A' ? 'B' : 'A'}${s.slice(10)}`]) assert.equal(raspakovat(plohaya), null, plohaya.slice(0, 20));
});

test('валентинка: длина и служебные знаки под присмотром', () => {
  const r = raspakovat(zapakovat({ geroj: 'kotik', fon: 0, komu: `  Ма\u202eше\n${'я'.repeat(90)}`, tekst: 'ю'.repeat(900), ot: '\u0007Я' }));
  assert.equal([...r.komu].length, MAX.komu);
  assert.ok(!/[\n\u202e]/.test(r.komu));
  assert.equal(r.tekst.length, MAX.tekst);
  assert.equal(r.ot, 'Я');
  assert.ok(zapakovat({ ...v, tekst: 'ю'.repeat(MAX.tekst) }).length < 300, 'ссылка остаётся короткой');
});

test('валентинка: строки встают в ширину, длинное слово переносится по буквам', () => {
  const shir = (s, r) => [...s].length * r * 0.6;
  const { r, stroki } = razbit('Самое лучшее в моём дне начинается с твоего привета', shir, 720, 330);
  assert.ok(stroki.length > 1 && stroki.every((s) => shir(s, r) <= 720));
  assert.ok(stroki.length * r * 1.24 <= 330);
  assert.equal(stroki.join(' ').replaceAll('\u00a0', ' '), 'Самое лучшее в моём дне начинается с твоего привета');
  const dlinnoe = razbit('а'.repeat(120), shir, 720, 330);
  assert.equal(dlinnoe.stroki.join(''), 'а'.repeat(120));
  assert.ok(dlinnoe.stroki.every((s) => shir(s, dlinnoe.r) <= 720));
  assert.deepEqual(razbit('раз\nдва', shir, 720, 330).stroki, ['раз', 'два']);
  assert.deepEqual(razbit('Без тебя во мне дырка', shir, 720, 330).stroki, ['Без тебя', 'во\u00a0мне дырка'], 'предлог не висит, строки похожей длины');
});

test('валентинка: без имени подпись — загадка; рисунки на месте', () => {
  assert.equal(podpis(''), '— угадай, кто');
  assert.equal(vsluh(v).startsWith('Маше. Меня к тебе тянет!'), true);
  for (const [id] of GEROI) for (const f of [id, `${id}-mini`]) assert.ok(existsSync(new URL(`../site/valentinka/${f}.webp`, import.meta.url)), f);
});
