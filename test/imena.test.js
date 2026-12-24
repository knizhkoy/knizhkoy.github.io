// Имя в проекте «Тайна имени»: падежи, буквы и звуки, шифр, мальчик или девочка.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IMENA } from '../scripts/lib/imena.mjs';
import { krasivo, latinicey, nayti, padezhi, poBukvam, poImeni, polnye, razbor, shifr, ugadatPol } from '../site/js/engine/imena.js';

test('имя набрали как попало, а на листе оно с большой буквы', () => {
  assert.deepEqual(['  анна ', 'АННА-мария', 'Пётр1', 'John', '', undefined].map(krasivo), ['Анна', 'Анна-Мария', 'Пётр', '', '', '']);
});

test('короткое имя подсказывает полное', () => {
  for (const [k, ...zhdu] of [['саша', 'Александр', 'Александра'], ['Алеша', 'Алексей'], ['Женя', 'Евгений', 'Евгения'], ['Варфоломей']]) assert.deepEqual(polnye(k, IMENA), zhdu);
});

test('падежи', () => {
  for (const [name, pol, zhdu] of [
    ['Анна', 'zh', 'Анны Анне Анну Анной Анне'], ['Ольга', 'zh', 'Ольги Ольге Ольгу Ольгой Ольге'], ['Мария', 'zh', 'Марии Марии Марию Марией Марии'], ['Наталья', 'zh', 'Натальи Наталье Наталью Натальей Наталье'],
    ['Любовь', 'zh', 'Любови Любови Любовь Любовью Любови'], ['Кармен', 'zh', 'Кармен Кармен Кармен Кармен Кармен'], ['Анна-Мария', 'zh', 'Анны-Марии Анне-Марии Анну-Марию Анной-Марией Анне-Марии'],
    ['Иван', 'm', 'Ивана Ивану Ивана Иваном Иване'], ['Лев', 'm', 'Льва Льву Льва Львом Льве'], ['Павел', 'm', 'Павла Павлу Павла Павлом Павле'], ['Пётр', 'm', 'Петра Петру Петра Петром Петре'],
    ['Илья', 'm', 'Ильи Илье Илью Ильёй Илье'], ['Никита', 'm', 'Никиты Никите Никиту Никитой Никите'], ['Юрий', 'm', 'Юрия Юрию Юрия Юрием Юрии'], ['Андрей', 'm', 'Андрея Андрею Андрея Андреем Андрее'], ['Игорь', 'm', 'Игоря Игорю Игоря Игорем Игоре'],
  ]) assert.equal(padezhi(name, pol).slice(1).join(' '), zhdu);
});

test('буквы, звуки и слоги', () => {
  for (const [name, ...zhdu] of [['Анна', 4, 3, 2], ['Юлия', 4, 6, 3], ['Ольга', 5, 4, 2], ['Илья', 4, 4, 2], ['Мария', 5, 6, 3], ['Пётр', 4, 4, 1], ['Андрей', 6, 6, 2], ['Кирилл', 6, 5, 2]]) assert.deepEqual(Object.values(razbor(name)), zhdu, name);
});

test('шифр: номера, Морзе, наоборот, латиница', () => {
  const [cifry, morze, nazad, latin] = shifr('Анна').map(([k]) => k);
  assert.deepEqual([cifry, morze, nazad, latin], ['Цифрами: 1 15 15 1', 'Азбукой Морзе: •–\u00a0 –•\u00a0 –•\u00a0 •–', 'Наоборот: Анна', 'Латинскими буквами: Anna']);
  assert.match(shifr('Анна')[2][1], /палиндром/);
  assert.equal(shifr('Иван')[2][0], 'Наоборот: Нави');
  assert.deepEqual(['Юлия', 'Щукарь', 'Анна-Мария'].map(latinicey), ['Iuliia', 'Shchukar', 'Anna-Mariia']);
});

test('у каждого имени из списка: род угадан верно, на каждую букву есть слово, в нём эта буква', () => {
  for (const { name, pol, eshche = [], udar } of IMENA) {
    for (const n of [name, ...eshche.map(([e]) => e)]) assert.equal(ugadatPol(n), pol, n);
    assert.ok(udar >= 1 && udar <= razbor(name).slogov, name);
    const slova = poBukvam(name, pol);
    for (const [b, s] of slova) assert.ok(s.includes(b.toLowerCase()), `${name}: ${b} ${s}`);
    assert.equal(new Set(slova.map(([, s]) => s)).size, slova.length, name);
  }
});

test('имя ищем и без ё, и по второму варианту; ударение у варианта своё', () => {
  assert.equal(nayti('Артем', IMENA).name, 'Артём');
  assert.equal(nayti('Софья', IMENA).name, 'София');
  assert.deepEqual([nayti('Екатерина', IMENA).udar, nayti('Катерина', IMENA).udar], [4, 3]);
  assert.equal(nayti('Варфоломей', IMENA), null);
});

test('незнакомое имя: значение вписывают сами, считаемое посчитано; отчества только у мужских', () => {
  const D = { listy: [{ id: 'russkiy' }], vidy: { formy: { bloki: [['Полное имя', '', 1], ['Короткое имя', '', 1], ['Ласковое имя', '', 1], ['Фамилии от этого имени', '', 1]] } } };
  const slova = (name) => poImeni(D, name, IMENA).D.vidy.formy.bloki.map(([k, t]) => `${k}: ${t}`);
  assert.deepEqual(slova('Варфоломей'), ['Полное имя: Варфоломей.', 'Короткое имя: ', 'Ласковое имя: ', 'Отчества от этого имени: ', 'Фамилии от этого имени: ']);
  assert.ok(!slova('Гульнара').join().includes('Отчества'));
  assert.equal(poImeni(D, 'Варфоломей', IMENA).D.listy[0].ryady[1][2], 'Варфоломея');
  assert.equal(poImeni(D, '', IMENA).D, D);
});
