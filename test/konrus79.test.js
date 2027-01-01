// Тесты движка и листов контрольных работ по русскому языку 7–9 классов.
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  OTMETKI_DIKT, OTMETKI_TEST, SLOV_GRANICY, TEMY, proveritRabotu, slovVTekste, sobratRabotu, temyDlyaListov,
} from '../site/js/engine/konrus79.js';
import { rabotaVListy } from '../site/js/engine/konrus79-list.js';
import { shirina } from '../site/js/engine/shirina.js';

const VSE = [7, 8, 9].flatMap((klass) => TEMY[klass].flatMap((t) => [1, 2].map((variant) => sobratRabotu({ klass, tema: t.k, variant }))));
const imya = (r) => `${r.klass} ${r.tema} в${r.variant}`;
const DIKT = VSE.filter((r) => r.tip === 'dikt');
const TESTY = VSE.filter((r) => r.tip === 'test');
const nizh = (s) => s.toLowerCase().replace(/ё/g, 'е');
const slova = (s) => nizh(s).split(/[^а-я-]+/).filter(Boolean);

test('Диктанты: 30 разных текстов, число слов в границах, начала и концы не повторяются', () => {
  assert.equal(DIKT.length, 30);
  for (const r of DIKT) {
    const [lo, hi] = SLOV_GRANICY[r.klass];
    const n = slovVTekste(r.diktant.tekst);
    assert.ok(n >= lo && n <= hi, `${imya(r)}: ${n} слов`);
    assert.equal(r.diktant.slov, n);
    assert.equal(r.zadaniya.length, 6, imya(r));
  }
  for (const f of [(t) => t, (t) => slova(t).slice(0, 2).join(' '), (t) => slova(t).slice(-3).join(' ')]) {
    assert.equal(new Set(DIKT.map((r) => f(r.diktant.tekst))).size, 30);
  }
  assert.equal(new Set(DIKT.map((r) => r.diktant.nazv)).size, 30);
});

// Порядковые числительные из вопросов: ответ «Выпиши из N-го предложения…» должен стоять именно там.
const NOMERA = ['перв', 'втор', 'треть', 'четверт', 'пят', 'шест', 'седьм', 'восьм', 'девят', 'десят', 'одиннадцат', 'двенадцат', 'тринадцат', 'четырнадцат', 'пятнадцат', 'шестнадцат', 'семнадцат'];
const predlozheniya = (t) => t.replace(/([.!?…]»?)\s+(?=[«А-ЯЁ])/g, '$1\n').split('\n');
test('Диктанты: выписанный ответ есть в названном предложении и встречается там один раз', () => {
  let provereno = 0;
  for (const r of DIKT) {
    const pr = predlozheniya(r.diktant.tekst);
    for (const q of r.zadaniya) {
      const m = nizh(q.vopros).match(/^выпиши[^«]*? из ([а-я]+) предложения/);
      if (!m) continue;
      const i = m[1].startsWith('последн') ? pr.length - 1 : m[1].startsWith('предпоследн') ? pr.length - 2 : NOMERA.findIndex((x) => m[1].startsWith(x));
      assert.ok(i >= 0 && pr[i], `${q.id}: нет предложения «${m[1]}»`);
      const s = ` ${slova(pr[i].replace(/-/g, ' ')).join(' ')} `;
      assert.equal(s.split(` ${slova(q.otvet.replace(/-/g, ' ')).join(' ')} `).length - 1, 1, `${q.id}: «${q.otvet}» в «${pr[i]}»`);
      provereno += 1;
    }
  }
  assert.ok(provereno >= 60, `проверено ${provereno}`);
});

test('Тесты: по 12 разных вопросов, вопросы не повторяются ни в одном варианте', () => {
  const vidno = new Map();
  for (const r of TESTY) {
    assert.equal(r.zadaniya.length, 12, imya(r));
    for (const q of r.zadaniya) {
      assert.ok(!vidno.has(q.vopros), `${q.id} = ${vidno.get(q.vopros)}`);
      vidno.set(q.vopros, q.id);
    }
  }
});

test('Тесты: буквы и частицы вставляются в пропуск, разбор называет готовое слово', () => {
  for (const q of TESTY.flatMap((r) => r.zadaniya)) {
    if (/Запиши только букву/.test(q.vopros)) {
      assert.match(q.otvet, /^[а-яё]$/, q.id);
      assert.equal(q.vopros.split('..').length, 2, `${q.id}: один пропуск`);
    }
    if (/^Вставь (одну и ту же частицу, )?«не» или «ни»/.test(q.vopros)) assert.match(q.otvet, /^н[еи]$/, q.id);
    if (/Сколько букв н|Сколько н в/.test(q.vopros)) assert.match(q.otvet, /^нн?$/, q.id);
    if (/Напиши «да» или «нет»/.test(q.vopros)) assert.match(q.otvet, /^(да|нет)$/, q.id);
    if (/Запиши число/.test(q.vopros)) assert.match(q.otvet, /^\d+$/, q.id);
    for (const m of [q.vopros.match(/Напиши ((?:«[^»]+»(?:, | или |\. |\.)?)+)/)].filter(Boolean)) {
      const v = [...m[1].matchAll(/«([^»]+)»/g)].map((x) => x[1]);
      if (v.length > 1) assert.ok(v.includes(q.otvet), `${q.id}: «${q.otvet}» нет среди вариантов ${v}`);
    }
  }
});

// Слова с пропуском из тестов на «н и нн» и орфографию, проверенные по словарю.
test('Орфография: пропуск вместе с ответом даёт верное слово', () => {
  const VERNO = {
    '7-povt-v1-1': 'поласкать', '7-povt-v1-2': 'собирать', '7-povt-v1-3': 'вырастить', '7-povt-v1-4': 'бесшумный', '7-povt-v1-5': 'приклеить', '7-povt-v1-6': 'волейбол', '7-povt-v1-7': 'шёпот', '7-povt-v1-9': 'тетради', '7-povt-v1-10': 'строит',
    '7-povt-v2-1': 'полоскать', '7-povt-v2-2': 'замереть', '7-povt-v2-3': 'прилагательное', '7-povt-v2-4': 'разбить', '7-povt-v2-5': 'премудрый', '7-povt-v2-6': 'баскетбол', '7-povt-v2-7': 'жёлудь', '7-povt-v2-9': 'площади', '7-povt-v2-10': 'борется',
    '7-prich-v1-1': 'пишущий', '7-prich-v1-2': 'дышащий', '7-prich-v1-3': 'читаемая', '7-prich-v1-4': 'видимый', '7-prich-v1-11': 'увидевший',
    '7-prich-v2-1': 'клеящий', '7-prich-v2-2': 'колющий', '7-prich-v2-3': 'решаемый', '7-prich-v2-4': 'слышимый', '7-prich-v2-11': 'посеявший',
    '7-nn-v1-1': 'жареная', '7-nn-v1-2': 'пожаренная', '7-nn-v1-3': 'жаренная', '7-nn-v1-4': 'выполнена', '7-nn-v1-5': 'деревянный', '7-nn-v1-6': 'глиняный', '7-nn-v1-7': 'туманный', '7-nn-v1-8': 'ветреный', '7-nn-v1-9': 'соломенная', '7-nn-v1-10': 'кованый', '7-nn-v1-11': 'маринованные', '7-nn-v1-12': 'уверенно',
    '7-nn-v2-1': 'вязаный', '7-nn-v2-2': 'связанный', '7-nn-v2-3': 'решённая', '7-nn-v2-4': 'прочитана', '7-nn-v2-5': 'оловянный', '7-nn-v2-6': 'песчаный', '7-nn-v2-7': 'каменный', '7-nn-v2-8': 'безветренная', '7-nn-v2-9': 'традиционный', '7-nn-v2-10': 'юный', '7-nn-v2-11': 'организованная', '7-nn-v2-12': 'путано',
    '7-narech-v1-1': 'добела', '7-narech-v1-2': 'вправо', '7-narech-v1-9': 'интересно', '7-narech-v1-10': 'горячо', '7-narech-v1-11': 'неуклюже',
    '7-narech-v2-1': 'издавна', '7-narech-v2-2': 'налево', '7-narech-v2-9': 'медленно', '7-narech-v2-10': 'свежо', '7-narech-v2-11': 'певуче',
  };
  const vse = Object.fromEntries(TESTY.flatMap((r) => r.zadaniya).map((q) => [q.id, q]));
  for (const [id, slovo] of Object.entries(VERNO)) {
    const q = vse[id];
    assert.ok(q, id);
    const s = q.vopros.split('«').slice(1).map((x) => x.split('»')[0]).join(' ').split(/\s+/).find((x) => x.includes('..'));
    assert.equal(s.replace('..', q.otvet), slovo, id);
  }
});

test('Проверка: полный балл за верные ответы, ноль за пустые и чужие, другие формы приняты', () => {
  for (const r of VSE) {
    const vernye = Object.fromEntries(r.zadaniya.map((q) => [q.id, q.otvet]));
    const res = proveritRabotu(r, vernye);
    assert.equal(res.nabrano, r.maxBally, imya(r));
    assert.equal(res.otmetka, '5');
    assert.equal(proveritRabotu(r, {}).nabrano, 0);
    assert.equal(proveritRabotu(r, Object.fromEntries(r.zadaniya.map((q) => [q.id, 'не знаю']))).nabrano, 0);
    for (const q of r.zadaniya) {
      for (const f of [q.otvet, `  ${q.otvet.toUpperCase()}. `, `«${q.otvet}»`, ...q.altOtvety]) {
        assert.equal(proveritRabotu(r, { [q.id]: f }).nabrano, q.bally, `${q.id}: не принят «${f}»`);
      }
      const protiv = { да: 'нет', нет: 'да', слитно: 'раздельно', раздельно: 'слитно', не: 'ни', ни: 'не', н: 'нн', нн: 'н' }[q.otvet];
      if (protiv) assert.equal(proveritRabotu(r, { [q.id]: protiv }).nabrano, 0, `${q.id}: принят неверный «${protiv}»`);
    }
  }
});

test('Подсказка не называет ответ, разбор есть у каждого задания', () => {
  for (const q of VSE.flatMap((r) => r.zadaniya)) {
    assert.ok(q.podskazka.length >= 15, `${q.id}: подсказка`);
    assert.ok(q.razbor.length >= 40, `${q.id}: разбор`);
    const otv = slova(q.otvet);
    const vSebe = slova(q.vopros);
    if (otv.length && q.otvet.length > 4 && !otv.every((x) => vSebe.includes(x))) {
      const p = slova(q.podskazka);
      assert.ok(!otv.every((x) => p.includes(x)), `${q.id}: подсказка выдаёт «${q.otvet}»`);
    }
  }
});

test('Оформление: короткое тире, кавычки парные, номера заданий не повторяются', () => {
  const nomera = VSE.flatMap((r) => r.zadaniya.map((q) => q.id));
  assert.equal(new Set(nomera).size, nomera.length);
  for (const r of VSE) {
    const vse = JSON.stringify(r);
    assert.deepEqual(vse.match(/.{0,30}(\u2014|…(?!»)|\.\.\.| {2}|→).{0,20}/), null, imya(r));
    for (const q of r.zadaniya) for (const s of [q.vopros, q.podskazka, q.razbor]) assert.equal(s.split('«').length, s.split('»').length, `${q.id}: ${s}`);
  }
  assert.equal(OTMETKI_DIKT.length, 4);
  assert.equal(OTMETKI_TEST.length, 4);
});

test('Листы А4: 16 наборов на класс, поля, размер букв, ничего не наезжает', () => {
  for (const klass of [7, 8, 9]) {
    assert.equal(temyDlyaListov(klass).length * 2, 16);
    for (const r of VSE.filter((x) => x.klass === klass)) {
      for (const otvety of [false, true]) {
        const listy = rabotaVListy(r, otvety);
        const tekst = listy.flat().filter((e) => e.t !== undefined).map((e) => e.t).join(' ').replace(/\s+/g, ' ');
        for (const q of r.zadaniya) assert.ok(tekst.includes((otvety ? q.razbor : q.vopros).replace(/\s+/g, ' ')), `${q.id}: не весь текст на листе`);
        listy.forEach((list, n) => {
          const gde = `${imya(r)} ${otvety ? 'ответы' : 'работа'}, лист ${n + 1}`;
          assert.ok(!/NaN|undefined|\[object/.test(JSON.stringify(list)), gde);
          const slovaL = list.filter((e) => e.t !== undefined);
          for (const e of slovaL) {
            assert.ok(e.size >= 4.2, `${gde}: мелко`);
            const w = shirina(e.t, e.size, Boolean(e.zhirno));
            const [a, b] = e.sleva ? [e.x, e.x + w] : [e.x - w / 2, e.x + w / 2];
            assert.ok(a >= 12 && b <= 198 && e.y <= 282, `${gde}: за краем «${e.t}»`);
          }
          const niz = otvety ? 259 : 275;
          const telo = slovaL.filter((e) => e.y < (otvety ? 262 : 279));
          assert.ok(Math.max(...telo.map((e) => e.y)) <= niz, `${gde}: текст наезжает на низ листа`);
          const linii = list.filter((e) => e.d && !e.fill).map((e) => Number(e.d.match(/^M[\d.]+ ([\d.]+)/)[1]));
          assert.ok(linii.every((y) => y <= 276), `${gde}: линейка наезжает на низ листа`);
        });
      }
    }
  }
});
