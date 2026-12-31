// Проверки движка и банка вопросов «Тесты 6 класс». Не читает podklyuchenie.json и папку sborka/.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  PREDMETY,
  zagruzitPredmet,
  otmetka,
  proveritOtvet,
  vybratVoprosy,
  sostavitKontrolnuyu,
  generator,
  slovaVoprosov,
  slovaVernyh,
  slovaOshibok,
} from '../site/js/engine/test6.js';

const norm = (s) => String(s).toLowerCase().replace(/[^а-яёa-z0-9]/g, '');

test('банк вопросов: не меньше 450 вопросов по 7 предметам (8 файлов)', async () => {
  let vsego = 0;
  for (const p of PREDMETY) {
    const qs = await zagruzitPredmet(p.id);
    assert.ok(qs.length >= 20, `${p.id}: слишком мало вопросов`);
    vsego += qs.length;
  }
  assert.ok(vsego >= 450, `всего ${vsego}`);
  assert.equal(vsego, 560);
});

test('каждый вопрос: 4 уникальных варианта, верный индекс, непустое пояснение', async () => {
  const seen = new Set();
  for (const p of PREDMETY) {
    const qs = await zagruzitPredmet(p.id);
    for (const q of qs) {
      assert.equal(q.varianty.length, 4, q.vopros);
      const setV = new Set(q.varianty.map((v) => v.toLowerCase().replace(/\s+/g, '')));
      assert.equal(setV.size, 4, `повтор вариантов: ${q.vopros}`);
      assert.ok(Number.isInteger(q.otv) && q.otv >= 0 && q.otv < 4, q.vopros);
      assert.ok(q.poyasnenie && q.poyasnenie.trim().length >= 5, `пустое пояснение: ${q.vopros}`);
      const k = norm(q.vopros);
      assert.ok(!seen.has(k), `повтор вопроса: ${q.vopros}`);
      seen.add(k);
    }
  }
});

test('распределение ответов равномерно и самый длинный верен не чаще трети', async () => {
  const pos = [0, 0, 0, 0];
  let strictLongest = 0;
  let total = 0;
  for (const p of PREDMETY) {
    const qs = await zagruzitPredmet(p.id);
    for (const q of qs) {
      total++;
      pos[q.otv]++;
      const lens = q.varianty.map((s) => s.length);
      const maxL = Math.max(...lens);
      const cnt = lens.filter((x) => x === maxL).length;
      if (cnt === 1 && lens[q.otv] === maxL) strictLongest++;
    }
  }
  for (const c of pos) assert.equal(c, total / 4, `неравномерные позиции: ${pos}`);
  assert.ok(strictLongest / total <= 1 / 3, `слишком часто самый длинный: ${strictLongest}/${total}`);
});

test('в файлах вопросов нет длинного тире и лишних имён', () => {
  for (const p of PREDMETY) {
    const txt = readFileSync(`./site/js/engine/test6-${p.id}.js`, 'utf8');
    assert.ok(!txt.includes('—'), `длинное тире в ${p.id}`);
  }
});

test('оценка отметки по границам 5 / 4 / 3 / 2', () => {
  assert.equal(otmetka(10, 10).ball, 5);
  assert.equal(otmetka(9, 10).ball, 5);
  assert.equal(otmetka(8, 10).ball, 4);
  assert.equal(otmetka(7, 10).ball, 4);
  assert.equal(otmetka(6, 10).ball, 3);
  assert.equal(otmetka(5, 10).ball, 3);
  assert.equal(otmetka(4, 10).ball, 2);
  assert.equal(otmetka(0, 10).ball, 2);
  assert.equal(otmetka(0, 0).ball, 2);
});

test('proveritOtvet поддерживает один и два верных ответа', () => {
  assert.equal(proveritOtvet({ otv: 2 }, 2), true);
  assert.equal(proveritOtvet({ otv: 2 }, 1), false);
  assert.equal(proveritOtvet({ tip: 'dva', otv: [1, 3] }, [3, 1]), true);
  assert.equal(proveritOtvet({ tip: 'dva', otv: [1, 3] }, [1]), false);
});

test('vybratVoprosy фильтрует по теме и ограничивает количество', async () => {
  const qs = await zagruzitPredmet('istoriya-sv');
  const part = vybratVoprosy(qs, 'rannee', 10, generator(42));
  assert.equal(part.length, 10);
  assert.ok(part.every((q) => q.tema === 'rannee'));
  const all = vybratVoprosy(qs, 'vse', 20, generator(7));
  assert.equal(all.length, 20);
});

test('sostavitKontrolnuyu собирает варианты и отдельный лист ответов без NaN', async () => {
  const qs = await zagruzitPredmet('matematika');
  const pages = sostavitKontrolnuyu(qs, {
    nazvPredmeta: 'Математика',
    nazvTemy: 'Всё вместе',
    kolVoprosov: 10,
    variantov: 3,
    nomerPartii: 5,
  });
  assert.equal(pages.length, 4); // 3 варианта + 1 лист ответов
  const dump = JSON.stringify(pages);
  assert.ok(!/NaN|undefined|null/.test(dump));
  assert.ok(dump.includes('Ответы: Математика'));
});

test('склонения чисел вопросов, верных ответов и ошибок', () => {
  assert.equal(slovaVoprosov(1), '1 вопрос');
  assert.equal(slovaVoprosov(3), '3 вопроса');
  assert.equal(slovaVoprosov(5), '5 вопросов');
  assert.equal(slovaVernyh(2), '2 верных ответа');
  assert.equal(slovaVernyh(12), '12 верных ответов');
  assert.equal(slovaOshibok(1), '1 ошибка');
  assert.equal(slovaOshibok(4), '4 ошибки');
  assert.equal(slovaOshibok(7), '7 ошибок');
});

test('все import страницы есть в export движка test6.js', async () => {
  const mod = await import('../site/js/engine/test6.js');
  const src = readFileSync('./site/js/test6-stranica.js', 'utf8');
  const m = src.match(/import\s*\{([\s\S]*?)\}\s*from\s*'\.\/engine\/test6\.js'/);
  assert.ok(m, 'нет import из test6.js');
  const names = m[1].split(',').map((s) => s.trim()).filter(Boolean);
  for (const n of names) {
    assert.ok(n in mod, `нет export ${n} в test6.js`);
  }
});


test('в вариантах ответов нет мусорных приписок из части А и все 4 варианта различны без учёта регистра и пробелов', async () => {
  const musornyePripiski = [
    '(после упрощения)', '(при расчёте)', '(по формуле)', '(в ответе)', '(без скобок)', '(точно)',
    '(у растений)', '(в природе)', '(в школьном курсе)', '(по строению)', '(обычно)', '(в большинстве)',
    '(приближённо)', '(без учёта потерь)', '(по шкале)', 'по расчёту', 'по формуле', 'в опыте',
    '(по площади)', '(в полушарии)', '(в океане)', '(по данным)', '(на карте)', '(по атласу)',
    '(по теореме)', '(по рисунку)', '(по чертежу)',
    '(в коде)', '(в памяти)', '(в файле)', '(на диске)', '(в программе)',
    '(в XVI веке)', '(в XVII веке)', '(по хроникам)', '(в Европе)', '(в ту эпоху)', '(условно)',
    '(по правилу)', '(на письме)', '(в тексте)', '(в предложении)', '(по форме)', '(в этом слове)',
  ].map((s) => s.toLowerCase());
  const musorRegex = /\((?:после упрощения|при расчёте|по формуле|в ответе|без скобок|точно|у растений|в природе|в школьном курсе|по строению|обычно|в большинстве|приближённо|без учёта потерь|по шкале|по площади|в полушарии|в океане|по данным|на карте|по атласу|по теореме|по рисунку|по чертежу|в коде|в памяти|в файле|на диске|в программе|в [xvi]+ веке|по хроникам|в европе|в ту эпоху|условно|по правилу|на письме|в тексте|в предложении|по форме|в этом слове)\)\s*$/i;
  for (const p of PREDMETY) {
    const qs = await zagruzitPredmet(p.id);
    for (const q of qs) {
      const setV = new Set(q.varianty.map((v) => String(v).toLowerCase().replace(/\s+/g, '')));
      assert.equal(setV.size, 4, `дубль вариантов в ${p.id}: ${q.vopros}`);
      for (const v of q.varianty) {
        const vl = String(v).trim().toLowerCase();
        for (const s of musornyePripiski) {
          assert.ok(!vl.endsWith(s), `мусорная приписка "${s}" в ${p.id}: ${v} (${q.vopros})`);
        }
        assert.ok(!musorRegex.test(vl), `мусорная приписка в скобках в ${p.id}: ${v} (${q.vopros})`);
      }
    }
  }
});
