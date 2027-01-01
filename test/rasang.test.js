// Тесты движка и данных страницы «Рассказ на английском с переводом».
// Не читают podklyuchenie.json, sborka/* и dobavit-v-schet.css.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ALL_STORIES,
  FAQ,
  HOBBIES,
  MISTAKES,
  PETS,
  PHRASES,
  READING_STORIES,
  SUBJECTS,
  TEMY,
  TRAINER_BUILD,
  TRAINER_FILL,
  UROVNI,
  articleFor,
  checkBuildAnswer,
  countWords,
  estKirillicaVAngl,
  generateStory,
  hasLongDash,
  pluralEn,
  paryIzTeksta,
  peremeshat,
  pluralRu,
  storyToPdfParts,
} from '../site/js/engine/rasang.js';

const RANGES = { '2-4': [6, 6], '5-6': [8, 8], '7-9': [12, 12] };
const RANGES_KON = { '2-4': [6, 6], '5-6': [9, 10], '7-9': [13, 14] };

test('30 готовых рассказов: 10 тем × 3 уровня, структура, словарь и вопросы', () => {
  assert.equal(TEMY.length, 10);
  assert.equal(UROVNI.length, 3);
  assert.equal(ALL_STORIES.length, 30);
  assert.equal(new Set(ALL_STORIES.map((s) => s.id)).size, 30);
  assert.equal(new Set(ALL_STORIES.map((s) => s.titleEn)).size, 30);

  for (const s of ALL_STORIES) {
    const [min, max] = RANGES[s.uroven];
    assert.ok(s.sentences.length >= min && s.sentences.length <= max, `${s.id}: предложений ${s.sentences.length}`);
    assert.ok(s.words.length >= 6 && s.words.length <= 10, `${s.id}: слов ${s.words.length}`);
    assert.equal(s.questions.length, 3, `${s.id}: вопросов должно быть 3`);
    for (const [en, ru] of s.sentences) {
      assert.ok(en.length > 5 && ru.length > 5, s.id);
      assert.equal(estKirillicaVAngl(en), false, `кириллица в английском: ${en}`);
      assert.equal(hasLongDash(en), false, `длинное тире: ${en}`);
      assert.equal(hasLongDash(ru), false, `длинное тире: ${ru}`);
    }
    for (const q of s.questions) {
      assert.ok(q.q && q.a && q.hint && q.explain, `${s.id}: неполный вопрос`);
      assert.equal(estKirillicaVAngl(q.q), false, `кириллица в вопросе: ${q.q}`);
      assert.equal(estKirillicaVAngl(q.a), false, `кириллица в ответе: ${q.a}`);
    }
  }
});

test('8 коротких рассказов для чтения: по 90–140 слов, перевод и вопросы', () => {
  assert.equal(READING_STORIES.length, 8);
  assert.equal(new Set(READING_STORIES.map((s) => s.titleEn)).size, 8);
  for (const s of READING_STORIES) {
    const enText = s.sentences.map(([e]) => e).join(' ');
    const wc = countWords(enText);
    assert.ok(wc >= 90 && wc <= 140, `${s.id}: слов ${wc}`);
    assert.equal(estKirillicaVAngl(enText), false, `кириллица в ${s.id}`);
    assert.equal(s.questions.length, 3, s.id);
    for (const q of s.questions) {
      assert.ok(q.hint && q.explain, s.id);
    }
  }
});

test('50 полезных фраз, 16 ошибок и 9 частых вопросов', () => {
  assert.equal(PHRASES.length, 50);
  assert.equal(MISTAKES.length, 16);
  assert.equal(FAQ.length, 9);
  for (const [, en, ru] of PHRASES) {
    assert.equal(estKirillicaVAngl(en), false, `кириллица в фразе: ${en}`);
    assert.ok(ru.length > 2);
  }
  for (const [bad, good, why] of MISTAKES) {
    assert.ok(bad !== good && why.length > 10);
    assert.equal(estKirillicaVAngl(bad), false);
    assert.equal(estKirillicaVAngl(good), false);
  }
});

const slova = (x) => x.toLowerCase().replace(/[^a-z’' ]/g, '').split(/\s+/).filter(Boolean).sort();

test('тренажёр: 20 + 20 заданий, уникальные варианты, сбалансированные позиции ответов', () => {
  assert.equal(TRAINER_BUILD.length, 20);
  assert.equal(TRAINER_FILL.length, 20);
  assert.equal(new Set(TRAINER_BUILD.map((x) => x.hint)).size, 20, 'подсказки build должны быть уникальны');
  assert.equal(new Set(TRAINER_FILL.map((x) => x.hint)).size, 20, 'подсказки fill должны быть уникальны');

  for (const item of TRAINER_BUILD) {
    for (const v of [item.answer, ...(item.also ?? [])]) {
      assert.equal(checkBuildAnswer(v, item), true, v);
      assert.deepEqual(slova(v), slova(item.words.join(' ')), `слова не совпадают с ответом: ${v}`);
    }
    assert.equal(checkBuildAnswer([...item.words].reverse().join(' '), item), false, item.answer);
    assert.equal(checkBuildAnswer(item.words.slice(1).join(' '), item), false, item.answer);
    for (let n = 0; n < 20; n++) {
      const m = peremeshat(item.words, n);
      assert.deepEqual([...m].sort(), [...item.words].sort());
      assert.equal(checkBuildAnswer(m.join(' '), item), false, `слова уже стоят по порядку: ${m.join(' ')}`);
    }
    assert.equal(estKirillicaVAngl(item.answer), false);
  }

  const dist = [0, 0, 0, 0];
  for (const item of TRAINER_FILL) {
    assert.equal(item.options.length, 4);
    assert.equal(new Set(item.options).size, 4, `повтор вариантов: ${item.before}`);
    assert.ok(item.answer >= 0 && item.answer <= 3);
    dist[item.answer]++;
    assert.equal(estKirillicaVAngl(item.before + item.after), false);
  }
  assert.deepEqual(dist, [5, 5, 5, 5], 'позиции верных ответов должны быть сбалансированы 5/5/5/5');
});

test('articleFor и множественное число работают точно', () => {
  assert.equal(articleFor('apple'), 'an');
  assert.equal(articleFor('hour'), 'an');
  assert.equal(articleFor('honest'), 'an');
  assert.equal(articleFor('university'), 'a');
  assert.equal(articleFor('one-day trip'), 'a');
  assert.equal(articleFor('cat'), 'a');
  assert.equal(pluralEn(1, 'brother', 'brothers'), 'one brother');
  assert.equal(pluralEn(3, 'sister', 'sisters'), 'three sisters');
  assert.equal(pluralRu(1, 'брат', 'брата', 'братьев'), 'брат');
  assert.equal(pluralRu(2, 'брат', 'брата', 'братьев'), 'брата');
  assert.equal(pluralRu(5, 'брат', 'брата', 'братьев'), 'братьев');
  assert.equal(pluralRu(11, 'брат', 'брата', 'братьев'), 'братьев');
});

test('генератор «Мой рассказ»: 2000 наборов без грамматических сбоев', () => {
  let seed = 42;
  const rnd = (n) => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed % n;
  };
  const names = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];
  const cities = ['город', 'my town', 'a small town', '', 'Тверь', 'Казань', 'Псков'];

  for (let i = 0; i < 2000; i++) {
    const hCount = 1 + rnd(4);
    const hobbies = Array.from({ length: hCount }, () => HOBBIES[rnd(HOBBIES.length)].id);
    const st = generateStory({
      tema: TEMY[i % 10].id,
      uroven: UROVNI[Math.floor(i / 10) % 3].id,
      name: names[rnd(names.length)],
      age: 7 + rnd(10),
      classNum: 2 + rnd(8),
      gender: rnd(2) ? 'boy' : 'girl',
      city: cities[rnd(cities.length)],
      brothers: rnd(4),
      sisters: rnd(4),
      pet: PETS[rnd(PETS.length)].id,
      petName: rnd(2) ? 'Rex' : '',
      subject: SUBJECTS[rnd(SUBJECTS.length)].id,
      hobbies,
      friendName: names[rnd(names.length)],
      friendGender: rnd(2) ? 'boy' : 'girl',
    });

    const [min, max] = RANGES_KON[st.uroven ?? UROVNI[Math.floor(i / 10) % 3].id];
    assert.ok(st.sentences.length >= min && st.sentences.length <= max, `предложений ${st.sentences.length}`);
    assert.ok(st.en.length > 40 && st.ru.length > 40);
    assert.equal(estKirillicaVAngl(st.en), false, `кириллица в английском: ${st.en}`);
    assert.equal(hasLongDash(st.en), false);
    assert.equal(hasLongDash(st.ru), false);
    assert.doesNotMatch(st.en, /NaN|undefined|null|\[object/);
    assert.doesNotMatch(st.ru, /NaN|undefined|null|\[object/i);
    assert.doesNotMatch(st.en, /\ba [aeiou]/i, `ошибка артикля a/an: ${st.en}`);
    assert.doesNotMatch(st.en, /\b(I|we|they) has\b/i, `ошибка have/has: ${st.en}`);
    assert.doesNotMatch(st.en, /\b(He|She) have\b/i, `ошибка he/she have: ${st.en}`);
    assert.doesNotMatch(st.en, /\b(two|three|four|five) (brother|sister|child|person)\b/i, `ошибка числа: ${st.en}`);
    assert.doesNotMatch(st.en, /\b(he|she|it) (like|love|want|go|live|play|call|tell|sleep)\b/i, `нет -s: ${st.en}`);
    assert.doesNotMatch(st.en, /\b(\w+) \1\b|  | [.,!?]/i, `повтор или пробел: ${st.en}`);
    assert.doesNotMatch(st.en, /\bone brothers\b|\bone sisters\b/i, `ошибка числа: ${st.en}`);
  }
});

test('файлы движка без длинного тире', () => {
  for (const f of ['rasang.js', 'rasang-dannye-1.js', 'rasang-dannye-2.js', 'rasang-slova.js']) {
    const txt = readFileSync(new URL(`../site/js/engine/${f}`, import.meta.url), 'utf8');
    assert.equal(/\u2014/.test(txt), false, `длинное тире в ${f}`);
  }
});

test('правка текста вручную: перевод остаётся только у нетронутых предложений', () => {
  const st = generateStory({ tema: 'o-seme', uroven: '7-9', name: 'Лена', gender: 'girl' });
  assert.deepEqual(paryIzTeksta(st.en, st.sentences), st.sentences);
  const pravka = st.en.replace(st.sentences[1][0], 'We are a big team.');
  const pary = paryIzTeksta(pravka, st.sentences);
  assert.equal(pary.length, st.sentences.length);
  assert.deepEqual(pary[0], st.sentences[0]);
  assert.equal(pary[1][0], 'We are a big team.');
  assert.notEqual(pary[1][1], st.sentences[1][1]);
  assert.deepEqual(pary[2], st.sentences[2]);
});

test('PDF: все предложения попадают на листы, ничего ниже 282 мм', () => {
  for (const { id: tema } of TEMY) for (const { id: uroven } of UROVNI) {
    const st = generateStory({ tema, uroven, name: 'Коля', age: 11, city: 'город', friendName: 'Миша', pet: 'dog', petName: 'Rex', hobbies: ['reading'] });
    const pages = storyToPdfParts(st.titleRu, st.sentences, st.words);
    const vse = pages.flat().filter((x) => x.t);
    for (const part of vse) assert.ok(part.y <= 282, `строка уехала вниз: ${part.y}`);
    const tekst = vse.map((x) => x.t).join(' ').replace(/[\s\u00a0]+/g, ' ');
    for (const [en, ru] of st.sentences) for (const w of [en, ru]) assert.ok(tekst.includes(w.replace(/[\s\u00a0]+/g, ' ')), `${tema} ${uroven}: нет в PDF: ${w}`);
  }
});
