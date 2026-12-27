import test from 'node:test';
import assert from 'node:assert/strict';
import { BAZA, slovar, poisk, koren, zadaniya, TIPY } from '../site/js/engine/odnokor.js';
import { otvet, seriya } from '../site/js/odnokor-stranica.js';
import { LISTY, listOdnokor } from '../site/js/engine/odnokor-list.js';

test('Пять полей, четыре части речи, пустые списки и переносы строк', () => {
  const b = slovar('\uFEFFснег/снеж | сущ.: снег, снежок; прил.: снежный; гл.: –; нареч.: – | нега | Снег | 2\r\n');
  const [g] = b.gnezda;
  assert.deepEqual(g.vse, ['снег', 'снежок', 'снежный']);
  assert.equal(g.uroven, 2);
  assert.equal(koren('заснеженный', g).k, 'снеж');
  assert.throws(() => slovar('лес | лесной'), /строка 1/);
});

test('Любое слово гнезда находится точно, в том числе при повторении в разных частях речи', () => {
  for (const g of BAZA.gnezda) for (const s of g.vse) {
    const hits = poisk(s).filter(x => x.g === g);
    assert.equal(hits.length, 1, s);
    assert.ok(hits[0].tochno, s);
  }
});

test('Точный ответ имеет приоритет даже при совпадении основ', () => {
  const b = slovar('стекл | сущ.: стекло | – | Материал | 1\nстекл | сущ.: стёкла | – | Проверка приоритета | 2');
  assert.deepEqual(poisk('стекла', b).map(x => x.g.uroven), [2]);
});

test('Поиск по форме, ударение, регистр и ё', () => {
  for (const [s, w] of [[' ВОДО́Й ', 'вода'], ['лесными', 'лесной'], ['снежками', 'снежок'],
    ['школьниками', 'школьник'], ['домами', 'дом'], ['домов', 'дом'], ['березкой', 'берёзка'], ['пишут', 'писать'],
    ['кошек', 'кошка'], ['речек', 'речка'], ['игрушек', 'игрушка'], ['писем', 'письмо'],
    ['снежинок', 'снежинка'], ['зимуют', 'зимовать'], ['учишься', 'учиться'], ['друзьями', 'друг']])
    assert.ok(poisk(s).some(x => !x.tochno && x.slovo === w), s);
});

test('Два значения в словаре и после снятия окончания', () => {
  for (const s of ['лук', 'луком', 'коса', 'косами']) assert.ok(poisk(s).length >= 2, s);
  assert.match(otvet('лук'), /несколько гнёзд/);
});

test('Проверка корня и совпадения основы', () => {
  assert.ok(!poisk('горе').some(x => x.slovo === 'гора'));
  const b = slovar('сон | сущ.: сон | – | – | 1\nель | сущ.: ель | – | – | 2');
  for (const s of ['соната', 'ели', 'сонник', '']) assert.deepEqual(poisk(s, b), []);
});

test('Дуга, предупреждение, четыре шага при промахе', () => {
  assert.match(otvet('вода'), /class="mz"><b class="ko">вод<\/b>а/);
  assert.match(otvet('вода'), /Осторожно/);
  const miss = otvet('<svg onload=x>');
  assert.equal(miss.match(/<li>/g).length, 4);
  assert.doesNotMatch(miss, /<svg/);
});

test('Разные вопросы с одним правильным вариантом и пояснением', () => {
  const bank = zadaniya();
  assert.ok(bank.length >= 90);
  assert.equal(new Set(bank.map(q => q.tip + q.pole)).size, bank.length);
  for (const q of bank) {
    assert.equal(new Set(q.varianty).size, q.varianty.length);
    assert.ok(q.varianty.includes(q.otvet) && q.pochemu.length > 15);
    if (q.tip === 'lishnee') assert.equal(q.varianty.filter(x => q.g.vse.includes(x)).length, 3);
  }
  for (const tip of Object.keys(TIPY))
    assert.ok(new Set(bank.filter(q => q.tip === tip).map(q => q.varianty.indexOf(q.otvet))).size > 1);
});

test('В смешанной серии есть все типы и нет повторов', () => {
  const a = seriya(zadaniya(), 'vse', 15);
  assert.equal(new Set(a.map(q => q.g)).size, 15);
  assert.equal(new Set(a.map(q => q.tip)).size, 3);
});

test('Восемь разных листов, размеры текста, нижняя граница и цвет ключа', () => {
  const a = Object.keys(LISTY).map(listOdnokor);
  assert.equal(new Set(a.map(x => JSON.stringify(x))).size, 8);
  for (const p of a) {
    const lines = p.filter(q => q.t && q.t !== 'книжкой.рф');
    assert.ok(lines.every(q => q.size >= 4.4 && q.y < 287));
    assert.ok(Math.max(...p.filter(q => q.t !== 'книжкой.рф').map(q => q.y ?? q.m[1] + (q.d.includes('L') ? +q.d.split(' ').at(-1) : 0))) >= 272);
  }
  assert.ok(listOdnokor('otvety').some(q => q.t && q.c === '#c2185b'));
});
