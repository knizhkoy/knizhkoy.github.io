// Библиотека листов: каталог совпадает со страницами, файлы на месте, поиск находит то, что пишут люди.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { buildCatalog } from '../scripts/make-katalog.mjs';
import { find } from '../site/js/katalog-poisk.js';

const SHABLONY = new URL('../site/shablony/', import.meta.url);
const list = JSON.parse(readFileSync(new URL('katalog.json', SHABLONY), 'utf8'));

test('каталог свежий: совпадает с карточками на страницах', () => {
  assert.deepEqual(list, JSON.parse(JSON.stringify(buildCatalog())), 'запустите node scripts/make-katalog.mjs');
});

test('у каждой записи есть название, файл и картинка', () => {
  assert.ok(list.length > 200);
  assert.equal(new Set(list.filter((x) => !x.p).map((x) => x.u)).size, list.filter((x) => !x.p).length, 'без повторов');
  for (const x of list) {
    assert.ok(x.t && x.w && x.i, JSON.stringify(x));
    for (const f of [x.u.endsWith('/') ? `${x.u}index.html` : x.u, x.i]) assert.ok(existsSync(new URL(f, SHABLONY)), f);
  }
});

test('на страницах раскрасок нет пустых серий', () => {
  const dir = new URL('raskraski/', SHABLONY);
  for (const p of ['', ...readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => `${d.name}/`)]) {
    const blocks = [...readFileSync(new URL(`${p}index.html`, dir), 'utf8').matchAll(/<!-- raskraski:(\w+)(?: \d+)? -->([\s\S]*?)<!-- \/raskraski/g)];
    assert.ok(blocks.length, `${p}: нет ни одной серии`);
    for (const [, theme, html] of blocks) assert.ok(html.split('raskraska-').length > 8, `${p} ${theme}: пусто, запустите node scripts/make-raskraski-a4.mjs`);
  }
});

test('поиск находит по обычным словам', () => {
  for (const [q, word] of [
    ['раскраска кот', 'Кот'], ['раскраски с машинами', 'машина'], ['календарь на январь 2027', 'Январь'], ['производственный календарь', 'Производственный'],
    ['снежинки из бумаги', 'нежинк'], ['грамоту ребёнку школа', 'рамота'], ['папка передвижка зима', 'зима'], ['ёлка', 'лка'], ['елка', 'лка'], ['таблица умножения', 'множен'],
    ['динозавры', 'завр'], ['раскраски космос', 'акета'], ['раскраски котики', 'от'], ['раскраски пасха', ''], ['раскраски 9 мая', ''], ['раскраски весна', ''], ['графический диктант', 'диктант'], ['рисунки по клеточкам', 'клеточкам'], ['лист в клетку', 'Лист в клетку'], ['слоги', 'логи'], ['слоговая таблица', 'логов'], ['слоги с буквой м', 'буквой М'], ['читаем по слогам', 'лог'], ['найди лишнее', 'лишнее'], ['продолжи ряд', 'ряд'], ['раскраска новый год', 'овый год'], ['символ года', 'имвол'], ['зимующие птицы', 'тиц'], ['воробей', 'оробей'], ['единорог', 'динорог'], ['раскраска собака', 'обак'], ['корги', 'орги'], ['найди лишнее слово', 'лишнее слово'], ['однокоренные слова', 'днокоренные'], ['лабиринты', 'абиринт'], ['лабиринт котик', 'котик'], ['состав числа', 'Состав числа'], ['состав числа домики', 'домики'], ['состав числа 7', '7'], ['примеры до 10', 'до 10'], ['примеры 1 класс', 'Примеры'], ['лист в линейку', 'Лист в линейку'], ['косая линейка', 'косую'], ['миллиметровка', 'Миллиметровка'], ['нотный лист', 'Нотный'], ['математические раскраски', 'раскрась'], ['раскраска с примерами', 'раскрась'], ['раскраска принцесса', 'ринцесс'], ['раскраски цветы', ''], ['раскраска роза', 'Роза'], ['раскраска пираты', 'ират'], ['раскраски спорт', 'утболист'], ['раскраски для девочек', ''], ['раскраски для детей 4 года', ''],['маски зверей', 'Маски'], ['маска медведя', 'медведь'], ['теремок маски', 'Маски'], ['письмо деду морозу', ''], ['8 марта', ''], ['малышам', ''], ['воспитателю', ''],
  ]) {
    const r = find(list, q);
    assert.ok(r.length, `«${q}» — пусто`);
    assert.ok(r.slice(0, 6).some((x) => x.t.includes(word)), `«${q}»: ${r.slice(0, 4).map((x) => x.t).join(', ')}`);
  }
  for (const [q, u] of [
    ['1 класс', 'primery-1-klass/'], ['зима', 'raskraski/zima/'], ['раскраска для 4 лет', 'raskraski/3-4-goda/'], ['раскраски 4 года', 'raskraski/3-4-goda/'], ['обучение грамоте', 'propisi/'],
    ['малышам', 'raskraski/malysham/'], ['состав числа', 'sostav-chisla/'], ['лабиринты', 'labirinty/'], ['раскраски космос', 'raskraski/kosmos/'], ['лист в клетку', 'list-v-kletku/'], ['грамота', 'gramoty/'], ['папки передвижки', 'papki-peredvizhki/'],
  ]) assert.ok(find(list, q).slice(0, 3).some((x) => x.u === u), `«${q}»: раздел ${u} не в первой тройке, а там ${find(list, q).slice(0, 3).map((x) => x.u).join(', ')}`);
  assert.deepEqual(find(list, ''), []);
  assert.deepEqual(find(list, 'абракадабра'), []);
  assert.equal(find(list, 'шаблоны').length, list.length);
});
