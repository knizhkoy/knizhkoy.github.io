import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { est } from '../scripts/lib/pdf-otdelno.mjs';
import { ALFAVIT, LATINICA, VIDY_ZAPISI, izNomerov, labirint, naBukvu, nomer, poAlfavitu, slovaIz, vNomera } from '../site/js/engine/alfavit.js';
import { SCENY } from '../scripts/lib/alfavit-stihi.mjs';
import { LISTY, DETEKTIV, LIFT, SHIFR, SLOVA_PO_BUKVE } from '../scripts/lib/alfavit-listy.mjs';

const PAPKA = new URL('../site/shablony/alfavit/', import.meta.url);
const str = readFileSync(new URL('index.html', PAPKA), 'utf8');

test('в алфавите 33 буквы по порядку: 10 гласных, 21 согласная, 2 знака', () => {
  assert.equal(ALFAVIT.map((q) => q.b).join(''), 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ');
  const skolko = (v) => ALFAVIT.filter((q) => q.vid === v).length;
  assert.deepEqual(['g', 's', 'z'].map(skolko), [10, 21, 2]);
  assert.equal(new Set(Object.values(LATINICA)).size, 33);
  for (const q of ALFAVIT) for (const s of q.slova) assert.ok(naBukvu(q) ? s.startsWith(q.m) : s.includes(q.m), `${q.b}: ${s}`);
});

test('слова встают по алфавиту: ё рядом с е, короткое слово раньше длинного', () => {
  assert.deepEqual(poAlfavitu(slovaIz('ель ёлка енот лесник лес яма аист')), ['аист', 'ёлка', 'ель', 'енот', 'лес', 'лесник', 'яма']);
  assert.deepEqual(poAlfavitu(slovaIz('Петрова Анна\nИванов Пётр\nИванова Инна')), ['Иванов Пётр', 'Иванова Инна', 'Петрова Анна']);
  assert.deepEqual(poAlfavitu(['осёл', 'осел']), ['осел', 'осёл']);
});

test('номера букв переводятся туда и обратно', () => {
  assert.equal(vNomera('кот и пёс'), '12-16-20 / 10 / 17-7-19');
  for (const s of ['съёмка', 'щенок и ёжик', 'юла']) assert.equal(izNomerov(vNomera(s)), s);
  assert.equal(nomer('Я'), 33);
  assert.equal(izNomerov('99'), '?');
});

test('алфавит записывается девятью способами, в каждом все буквы', () => {
  for (const [k, [, f]] of Object.entries(VIDY_ZAPISI)) for (const q of ALFAVIT) assert.ok(f().toUpperCase().includes(q.b), `${k}: ${q.b}`);
});

test('в лабиринте одна дорога: рядом с буквой нет чужой следующей', () => {
  for (const zerno of [1, 12, 77]) {
    const { pole, put } = labirint(8, 10, zerno);
    assert.equal(put.map((k) => pole[k]).join(''), ALFAVIT.map((q) => q.b).join(''));
    put.slice(0, -1).forEach((k, i) => {
      const ryadom = [k % 8 ? k - 1 : -1, k % 8 < 7 ? k + 1 : -1, k - 8, k + 8].filter((q) => q >= 0 && q < 80);
      assert.deepEqual(ryadom.filter((q) => pole[q] === ALFAVIT[i + 1].b), [put[i + 1]], `зерно ${zerno}, ${ALFAVIT[i].b}`);
    });
  }
});

test('ответы заданий верны, слова на листах не повторяются', () => {
  for (const [b, n] of LIFT) assert.ok(ALFAVIT[nomer(b) - 1 + n], `${b} ${n}`);
  assert.equal(DETEKTIV[0][1], ALFAVIT[nomer('Л')].b);
  assert.equal(DETEKTIV[4][1], ALFAVIT[6].b);
  assert.equal(new Set(SHIFR).size, SHIFR.length);
  SLOVA_PO_BUKVE.forEach(([, , nabory], i) => { for (const slova of nabory) { assert.equal(new Set(slova.map((s) => s[i])).size, slova.length, slova.join(' ')); assert.equal(new Set(slova.map((s) => s.slice(0, i))).size, 1); } });
});

test('к каждой букве есть стишок, скороговорка и картинка с верным списком', () => {
  for (const q of ALFAVIT) {
    const s = SCENY[q.b];
    assert.equal(s.stih.length, 2, q.b);
    assert.ok(s.skor.length > 15 && s.slova.length > 1, q.b);
    for (const w of s.slova) assert.ok(naBukvu(q) || q.b === 'Й' ? w.includes(q.m) : w.slice(1).includes(q.m), `${q.b}: ${w}`);
    assert.ok(str.includes(`data-b="${q.b}"`), q.b);
  }
});

test('все листы алфавита лежат на месте и показаны на странице', () => {
  for (const q of LISTY) for (const f of [`${q.id}.pdf`, `${q.id}.webp`, ...(q.raskraska ? [`${q.id}-chb.pdf`] : [])]) {
    const u = f.endsWith('.pdf') ? `../../pdf/alfavit/${f}` : f; // PDF во втором репозитории
    assert.ok(est(new URL(u, PAPKA)), f);
    assert.ok(str.includes(`"${u}"`), f);
  }
});
