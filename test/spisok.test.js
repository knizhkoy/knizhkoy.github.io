// Список имён для грамот и прописей: как его вставляют из таблицы, сообщения и руками.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNames, MAX_NAMES } from '../site/js/spisok.js';
import { cleanWord } from '../site/js/propisi-bukvy.js';

test('список имён: номера, пустые строки, запятые и таблица', () => {
  assert.deepEqual(parseNames('1. Иванова Маша\n2) Петров Иван\r\n\n  3\tСидорова  Аня \n').names, ['Иванова Маша', 'Петров Иван', 'Сидорова Аня']);
  assert.deepEqual(parseNames('Маша, Ваня; Аня').names, ['Маша', 'Ваня', 'Аня']);
  assert.deepEqual(parseNames('Маша\nМаша').names, ['Маша', 'Маша']); // две Маши в группе — два листа
  assert.deepEqual(parseNames(' \n , ').names, []);
});

test('список имён: для прописи — только русские буквы, цифра остаётся цифрой', () => {
  assert.deepEqual(parseNames('1. Анна-Мария\nJohn\n5', cleanWord).names, ['АННА-МАРИЯ', '5']);
});

test('список имён: не больше предела, про остальные говорим', () => {
  const { names, extra } = parseNames(Array.from({ length: MAX_NAMES + 3 }, () => 'Маша').join('\n'));
  assert.equal(names.length, MAX_NAMES);
  assert.equal(extra, 3);
});
