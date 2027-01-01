// Проверка движка страницы «Сжатое изложение ОГЭ».
import test from 'node:test';
import assert from 'node:assert/strict';
import { shirina } from '../site/js/engine/shirina.js';
import {
  EXAM_2027,
  FAQ_LIST,
  RAZBOR,
  TEKSTY,
  TIPI_SZHATIYA,
  UPRAZHNENIYA,
  abzacSkl,
  buildSheetPages,
  checkExercise,
  checkSummary,
  countWords,
  frazyDlyaOzvuchki,
  getExercisesByType,
  razmetka,
  slovaSkl,
  splitParagraphs,
  userParagraphs
} from '../site/js/engine/szhizl.js';

test('правила и баллы – как в демоверсии ОГЭ 2027', () => {
  assert.deepEqual([EXAM_2027.parts, EXAM_2027.totalTasks, EXAM_2027.durationMinutes, EXAM_2027.listenCount, EXAM_2027.minWords, EXAM_2027.minWordsBoth], [3, 13, 235, 2, 70, 140]);
  assert.deepEqual(EXAM_2027.criteria.map((k) => [k.code, k.max, k.levels.map((l) => l[0]).join()]), [['ИК1', 2, '2,1,0'], ['ИК2', 2, '2,1,0'], ['ИК3', 2, '2,1,0']]);
  assert.equal(EXAM_2027.criteria.reduce((s, k) => s + k.max, 0), EXAM_2027.maxPointsIK);
  assert.equal(EXAM_2027.maxPointsIK, 6);
  assert.equal(EXAM_2027.literacy.reduce((s, k) => s + k[2], 0), EXAM_2027.maxPointsLiteracy);
  assert.equal(EXAM_2027.maxPointsLiteracy, 13);
  assert.equal(EXAM_2027.maxTotalScore, 38);
});

test('счётчик слов: примеры из сноски демоверсии', () => {
  const t = [['', 0], [' –  \u2014 ... ', 0], ['Один, два – три.', 3], ['всё-таки', 1], ['всё же', 2], ['5 лет', 1], ['пять лет', 2], ['М.Ю. Лермонтов', 1], ['М. Ю. Лермонтов писал', 2], ['В 2027 году 13 заданий.', 3], ['больша\u0301я цель', 2], ['Новый Ёжик', 2], ['слово\nслово', 2]];
  for (const [s, n] of t) assert.equal(countWords(s), n, s);
});

test('18 текстов: объём, три абзаца, три микротемы, образцы', () => {
  assert.equal(TEKSTY.length, 18);
  for (const k of ['id', 'title', 'text']) assert.equal(new Set(TEKSTY.map((t) => t[k])).size, 18, k);
  for (const t of TEKSTY) {
    for (const s of [t.text, t.shortSample, t.fullSample]) assert.equal(splitParagraphs(s).length, 3, t.id);
    assert.deepEqual(t.microthemes.map((m) => m.num), [1, 2, 3]);
    const [a, b, c] = [t.text, t.shortSample, t.fullSample].map(countWords);
    assert.ok(a >= 150 && a <= 195, `${t.id}: текст ${a}`);
    assert.ok(b >= 70 && b <= 90, `${t.id}: короткий ${b}`);
    assert.ok(c >= 90 && c <= 110, `${t.id}: подробный ${c}`);
  }
});

test('лицо рассказа одинаково в тексте и в образцах', () => {
  const ya = (s) => /(^|[^а-яё])(я|мне|меня|мой|моего|мы)(?![а-яё])/i.test(s.replace(/«[^»]*»/g, ''));
  assert.equal(TEKSTY.filter((t) => t.pov === 1).length, TEKSTY.filter((t) => ya(t.text)).length);
  for (const t of TEKSTY) for (const s of [t.text, t.shortSample, t.fullSample]) assert.equal(ya(s), t.pov === 1, t.id);
});

test('разметка сжатия верна: «было» есть в абзаце, «стало» – в образце, исключённого нет', () => {
  for (const t of TEKSTY) {
    const [T, S] = [t.text, t.shortSample].map(splitParagraphs);
    t.microthemes.forEach((m, i) => {
      assert.ok(m.isk.length > 0 && (m.obob || m.upr), `${t.id} ${i + 1}: приёмов мало`);
      for (const x of m.isk) {
        assert.ok(T[i].includes(x), `${t.id} ${i + 1}: в тексте нет «${x}»`);
        assert.ok(!S[i].includes(x), `${t.id} ${i + 1}: «${x}» осталось в образце`);
      }
      for (const p of [m.obob, m.upr].filter(Boolean)) {
        assert.ok(T[i].includes(p[0]), `${t.id} ${i + 1}: в тексте нет «${p[0]}»`);
        assert.ok(S[i].includes(p[1]), `${t.id} ${i + 1}: в образце нет «${p[1]}»`);
        assert.ok(p[1].length < p[0].length, `${t.id} ${i + 1}: «${p[1]}» не короче`);
      }
      assert.ok(razmetka(m).every(([a]) => TIPI_SZHATIYA.some((x) => x.name === a)));
    });
  }
});

test('проверка микротем: полный образец проходит, пропущенный абзац замечен', () => {
  for (const t of TEKSTY) {
    for (const s of [t.shortSample, t.fullSample, t.text]) assert.equal(checkSummary(s, t).missingMicrothemes.length, 0, t.id);
    for (const s of [t.shortSample, t.fullSample]) {
      const p = splitParagraphs(s);
      p.forEach((_, i) => {
        const r = checkSummary(p.filter((x, j) => j !== i).join('\n\n'), t);
        assert.deepEqual(r.missingMicrothemes.map((m) => m.num), [i + 1], `${t.id}: без абзаца ${i + 1}`);
      });
    }
  }
  const chuzhoy = checkSummary(TEKSTY[1].shortSample, TEKSTY[0]);
  assert.equal(chuzhoy.missingMicrothemes.length, 3, 'чужое изложение не должно засчитываться');
});

test('проверка объёма: 69 и 70 слов, пустое поле, списанный текст', () => {
  const t = TEKSTY[0];
  const n = (k) => checkSummary(Array(k).fill('слово').join(' '), t);
  assert.equal(n(69).enoughWords, false);
  assert.equal(n(70).enoughWords, true);
  assert.equal(checkSummary('', t).words, 0);
  assert.ok(checkSummary(t.text, t).notes[0].includes('почти не сжат'));
  assert.ok(!checkSummary(t.fullSample, t).notes[0].includes('почти не сжат'));
  assert.equal(userParagraphs('раз\nдва\nтри').length, 3);
  assert.equal(userParagraphs('раз\nраз\n\nдва').length, 2);
});

test('озвучка: текст не меняется, фразы короткие и делятся на знаках препинания', () => {
  for (const t of TEKSTY) {
    const f = frazyDlyaOzvuchki(t.text);
    assert.equal(f.map((x) => x.t).join(' '), splitParagraphs(t.text).join(' '), t.id);
    assert.ok(f.every((x) => x.t.length <= 170), t.id);
    assert.ok(f.every((x) => /[.,;:!?…–»]$/.test(x.t)), `${t.id}: фраза оборвана`);
    assert.equal(f.filter((x) => x.pauza >= 1000).length, 2, `${t.id}: паузы между абзацами`);
  }
  assert.ok(frazyDlyaOzvuchki('слово '.repeat(200)).every((x) => x.t.length <= 170));
});

test('16 упражнений: варианты разные, верные места распределены поровну, верный вариант короче исходного', () => {
  assert.equal(UPRAZHNENIYA.length, 16);
  assert.deepEqual(TIPI_SZHATIYA.map((x) => getExercisesByType(x.id).length), [4, 4, 8]);
  const mesta = [0, 0, 0, 0];
  for (const u of UPRAZHNENIYA) {
    assert.equal(new Set(u.options).size, 4, u.id);
    mesta[u.correct] += 1;
    assert.ok(u.options[u.correct].length < u.source.length, u.id);
    assert.ok(!u.hint.includes(u.options[u.correct]), `${u.id}: подсказка выдаёт ответ`);
    for (let i = 0; i < 4; i++) assert.equal(checkExercise(u.id, String(i)).ok, i === u.correct);
  }
  assert.deepEqual(mesta, [4, 4, 4, 4]);
  assert.equal(checkExercise('net', 0).found, false);
});

test('разбор ошибок: обе работы не короче 70 слов, цитаты верны', () => {
  assert.ok(TEKSTY.some((t) => t.id === RAZBOR.sourceId && t.title === RAZBOR.sourceTitle));
  assert.ok(countWords(RAZBOR.badText) >= 70 && countWords(RAZBOR.goodText) >= 70);
  assert.equal(splitParagraphs(RAZBOR.goodText).length, 3);
  assert.equal(checkSummary(RAZBOR.goodText, RAZBOR.sourceId).missingMicrothemes.length, 0);
  for (const s of ['на целый час', 'как наверстать упущенное, кого предупредить, что перенести на завтра', 'Поэтому', 'они его простили']) {
    assert.ok(RAZBOR.badText.includes(s), s);
    assert.ok(!RAZBOR.goodText.includes(s), s);
  }
});

test('PDF: строки не выходят за края листа', () => {
  for (const t of TEKSTY) {
    const l = buildSheetPages(t);
    assert.equal(l.length, 2, t.id);
    for (const q of l.flat()) {
      const w = shirina(q.t, q.size, !q.sleva || q.zhirno);
      assert.ok(q.sleva ? q.x + w <= 196 : w <= 182, `${t.id}: «${q.t}»`);
      assert.ok(q.y <= 282, `${t.id}: низ ${q.y}`);
    }
  }
});

test('имена, тире, склонения', () => {
  const vse = JSON.stringify([TEKSTY, UPRAZHNENIYA, RAZBOR, FAQ_LIST, EXAM_2027]);
  assert.ok(!vse.includes('\u2014'));
  assert.equal(FAQ_LIST.length, 8);
  assert.deepEqual([1, 2, 5, 11, 21, 112].map((n) => slovaSkl(n).replace('\u00a0', ' ')), ['1 слово', '2 слова', '5 слов', '11 слов', '21 слово', '112 слов']);
  assert.equal(abzacSkl(3).replace('\u00a0', ' '), '3 абзаца');
});
