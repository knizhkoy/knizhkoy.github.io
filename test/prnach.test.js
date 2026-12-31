import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import {
  chistoeImya,
  dneySlovom,
  FORMATY,
  KLASSY,
  listyProekta,
  obrazcyKlassa,
  OFORMLENIYA,
  podborTem,
  PREDMETY,
  sobratProekt,
  SSYLKI,
  temyKlassa,
  voprosyKlassa,
} from '../site/js/engine/prnach.js';

const norm = (s) => String(s).toLowerCase().replace(/[^а-яёa-z0-9]+/g, ' ').trim();

test('в каждом классе 72 темы (по 9 на каждый из 8 предметов)', () => {
  assert.deepEqual(KLASSY, [2, 3, 4]);
  assert.equal(PREDMETY.length, 8);
  for (const k of KLASSY) {
    const temy = temyKlassa(k);
    assert.ok(temy.length >= 70, `класс ${k}: тем меньше 70 (${temy.length})`);
    assert.equal(temy.length, 72, `класс ${k}: ожидалось 72 темы, найдено ${temy.length}`);
    for (const p of PREDMETY) {
      const cnt = temy.filter((t) => t.predmet === p.id).length;
      assert.equal(cnt, 9, `класс ${k}, предмет ${p.id}: ${cnt} тем вместо 9`);
    }
  }
});

test('все обязательные поля тем заполнены, шаги <= 110 знаков, задачи 3–4', () => {
  for (const k of KLASSY) {
    for (const t of temyKlassa(k)) {
      for (const f of ['id', 'predmet', 'nazv', 'vopros', 'cel', 'chtoSdelat', 'chtoPokazat', 'format', 'srok', 'istochnik']) {
        assert.equal(typeof t[f], 'string', `${t.id}.${f}`);
        assert.ok(t[f].trim().length >= 3, `${t.id}.${f} пустое`);
      }
      assert.ok(t.dney >= 1 && t.dney <= 14, `${t.id}.dney`);
      assert.ok(t.zadachi.length >= 3 && t.zadachi.length <= 4, `${t.id}.zadachi: ${t.zadachi.length}`);
      assert.ok(t.shagi.length >= 4 && t.shagi.length <= 6, `${t.id}.shagi: ${t.shagi.length}`);
      for (const s of t.shagi) {
        assert.ok(s.length <= 110, `${t.id}: шаг длиннее 110 знаков (${s.length}): ${s}`);
      }
      if (t.link) {
        assert.ok(t.link in SSYLKI, `${t.id}: недопустимая ссылка ${t.link}`);
      }
      assert.ok(FORMATY.some((f) => f.id === t.format), `${t.id}: неверный формат ${t.format}`);
    }
  }
});

test('уникальность id, названий, вопросов и целей между всеми тремя классами', () => {
  const all = KLASSY.flatMap((k) => temyKlassa(k));
  const checkUniq = (label, arr) => {
    const seen = new Set();
    for (const item of arr) {
      const key = norm(item);
      assert.ok(!seen.has(key), `дубль в ${label}: «${item}»`);
      seen.add(key);
    }
  };
  checkUniq('id', all.map((t) => t.id));
  checkUniq('названия', all.map((t) => t.nazv));
  checkUniq('вопросы', all.map((t) => t.vopros));
  checkUniq('цели', all.map((t) => t.cel));
});

test('без длинного тире, опасных слов и допущения «мама и папа»', () => {
  const all = KLASSY.flatMap((k) => [
    ...temyKlassa(k),
    ...obrazcyKlassa(k),
    ...voprosyKlassa(k),
  ]);
  const blob = JSON.stringify(all);
  assert.ok(!blob.includes('\u2014'), 'найдено длинное тире \u2014');
  assert.ok(!/розетк|кислот|уксус|спичк|костёр|свеч|кипяток|утюг|лезвие/i.test(blob), 'найдено опасное слово');
  assert.ok(!/мама и папа|маму и папу|мамы и папы|маме и папе/i.test(blob), 'нельзя предполагать наличие мамы и папы');
});

test('размеры всех файлов данных и движка строго меньше 300 КБ', () => {
  const files = [
    'site/js/engine/prnach.js',
    'site/js/engine/prnach-slova.js',
    'site/js/engine/prnach-slova-2.js',
    'site/js/engine/prnach-slova-3.js',
    'site/js/engine/prnach-slova-4.js',
    'site/js/prnach-stranica.js',
  ];
  for (const f of files) {
    const url = new URL(`../${f}`, import.meta.url);
    const sz = statSync(url).size;
    assert.ok(sz < 300 * 1024, `${f} превышает 300 КБ: ${sz}`);
  }
});

test('подбор тем всегда возвращает 3 разные темы', () => {
  for (const k of KLASSY) {
    const r = podborTem(k, { predmet: 'mir', srok: 'vyhodnye', format: 'plakat' });
    assert.equal(r.length, 3);
    assert.equal(new Set(r.map((t) => t.id)).size, 3);
    assert.ok(r.every((t) => t.predmet === 'mir'));
  }
});

test('сборка 6 листов А4 для обоих режимов (таблица и рамка) без NaN и выхода за 283 мм', () => {
  for (const k of KLASSY) {
    for (const vidIssled of ['tablica', 'foto']) {
      for (const oform of OFORMLENIYA) {
        const p = sobratProekt(k, {
          imya: 'Лена',
          temaId: temyKlassa(k)[0].id,
          oformlenie: oform.id,
          vidIssled,
        });
        const sheets = listyProekta(p);
        assert.equal(sheets.length, 6, `класс ${k}: должно быть 6 листов`);
        for (const list of sheets) {
          for (const q of list) {
            if (q.t) {
              assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y) && Number.isFinite(q.size));
              assert.ok(q.y <= 283, `текст ниже 283 мм (${q.y}): ${q.t}`);
              assert.ok(!/NaN|undefined|null|\u2014/.test(q.t), `грязный текст: ${q.t}`);
            }
          }
        }
      }
    }
  }
});

test('образцы (2 на класс), вопросы викторины (8 на класс) и вспомогательные функции', () => {
  assert.equal(chistoeImya(''), 'Коля');
  assert.equal(chistoeImya('   '), 'Коля');
  assert.ok(chistoeImya('А'.repeat(100)).length <= 36);
  assert.equal(dneySlovom(1), '1 день');
  assert.equal(dneySlovom(3), '3 дня');
  assert.equal(dneySlovom(10), '10 дней');
  for (const k of KLASSY) {
    const obr = obrazcyKlassa(k);
    assert.equal(obr.length, 2);
    for (const o of obr) {
      assert.equal(o.metka, 'образец, числа замените своими');
      assert.ok(o.rech.length > 50);
    }
    const vop = voprosyKlassa(k);
    assert.equal(vop.length, 8);
    for (const q of vop) {
      assert.ok(q.o.length >= 3);
      assert.ok(q.prav >= 0 && q.prav < q.o.length);
    }
  }
});
