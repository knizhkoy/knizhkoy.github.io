// Письма от Деда Мороза и к нему: пустые поля не оставляют следов, текст помещается на любой рисунок.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { FONY, razlozhit, sostavit, TEKSTY, TEKSTY_DEDU } from '../site/js/engine/pismo.js';

const VSE = Object.entries({ ...TEKSTY, ...TEKSTY_DEDU });
const POLYA = { imya: 'Маша', pohvala: 'помогаешь маме.', gorod: 'Самара', podarok: 'конструктор!', let: '6 лет' };

test('письмо складывается при любых пустых полях', () => {
  const klyuchi = ['pohvala', 'gorod', 'podarok', 'let'];
  for (const [k, [, obr, shablon]] of VSE) for (let maska = 0; maska < 16; maska++) {
    const polya = Object.fromEntries(Object.entries(POLYA).filter(([n]) => n === 'imya' || maska & (1 << klyuchi.indexOf(n))));
    const t = `${sostavit(obr, polya)}\n${sostavit(shablon, polya)}`;
    assert.ok(!/[{}…]| {2}|\.\.| [.,!?]|\n\n\n|undefined/.test(t), `${k}, ${maska}: ${t}`);
    for (const [n, v] of Object.entries(polya)) if (n !== 'imya' && shablon.includes(`{${n}:`)) assert.ok(t.includes(v.replace(/[.!]$/, '')), `${k}: потерялось поле ${n}`);
    for (const a of t.split('\n').filter(Boolean)) assert.match(a, /^[А-ЯЁ].*[.!?]$/, `${k}: строка с маленькой буквы или без точки — ${a}`);
  }
});

test('готовые тексты подходят и мальчику, и девочке', () => {
  for (const [k, [, , shablon]] of VSE) assert.ok(!/\bты [а-яё]+(л|ла|лся|лась)\b/i.test(shablon.replace(/[а-яё]/gi, (c) => c)), k);
});

test('самое длинное письмо помещается на каждый рисунок', () => {
  const dlinno = { imya: 'Александра-Виктория и Константин', pohvala: 'каждый день помогаешь бабушке, заботишься о младшем брате и ни разу не бросаешь начатое', gorod: 'Петропавловск-Камчатский, улица Космонавтов', podarok: 'большой конструктор с моторчиками и книга про космические корабли', let: '6 лет' };
  for (const [id, { pole }] of Object.entries(FONY)) for (const [k, [, obr, shablon]] of VSE) {
    const r = razlozhit({ obrashchenie: sostavit(obr, dlinno), tekst: sostavit(shablon, dlinno), podpis: 'Твой Дед Мороз', data: 'Великий Устюг, 31 декабря 2026 года' }, pole);
    assert.ok(r[r.length - 1].y <= pole.y + pole.h + 0.1, `${id}, ${k}: ниже поля`);
    assert.ok(r.every((q) => q.x >= pole.x - 0.01 && q.x + q.w <= pole.x + pole.w + 0.1), `${id}, ${k}: шире поля`);
    assert.ok(r.find((q) => !q.bold).size > 3.6, `${id}, ${k}: буквы мельче 3,6 мм`);
  }
});

test('фоны писем на месте: на экран и в файл', () => {
  for (const p of ['pismo-ot-deda-moroza', 'pismo-dedu-morozu']) for (const id of Object.keys(FONY)) for (const v of ['', '-raskraska']) for (const e of ['webp', 'pdf']) assert.ok(existsSync(new URL(`../site/shablony/${p}/fon-${id}${v}.${e}`, import.meta.url)), `${p}/fon-${id}${v}.${e}`);
});
