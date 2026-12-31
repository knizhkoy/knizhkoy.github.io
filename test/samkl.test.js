import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  BANK_RUS,
  KLASSY,
  TEMY_MATH,
  TEMY_RUS,
  poluchitTemy,
  proveritVariant,
  sobratRabotu,
} from '../site/js/engine/samkl.js';
import { rabotaVListy } from '../site/js/engine/samkl-list.js';

const FORBIDDEN_EM = '\u2014';
const BAD_WORDS = ['\u041a\u0440\u0430\u0441\u043d\u043e\u0434\u0430\u0440'];

test('1. Количество тем по четвертям: 14 по математике и 12 по русскому на класс', () => {
  for (const k of KLASSY) {
    assert.equal(TEMY_MATH[k].length, 14, `${k} класс математика`);
    assert.equal(TEMY_RUS[k].length, 12, `${k} класс русский`);
    assert.equal(new Set(TEMY_MATH[k].map((t) => t.k)).size, 14, `${k} класс уникальные темы мат.`);
    assert.equal(new Set(TEMY_RUS[k].map((t) => t.k)).size, 12, `${k} класс уникальные темы рус.`);
  }
});

test('2. Математика: 300 работ на каждую тему без NaN/undefined и с независимой проверкой', () => {
  for (const k of KLASSY) {
    for (const t of TEMY_MATH[k]) {
      for (let p = 1; p <= 300; p += 1) {
        const rab = sobratRabotu({ klass: k, predmet: 'math', tema: t.k, varianti: 2, partiya: p });
        assert.equal(rab.varianti.length, 2);
        for (const v of rab.varianti) {
          assert.equal(v.zadaniya.length, 5, `${t.k} p=${p} v=${v.nomer}`);
          assert.equal(v.zadaniya[4].zvezdochka, true, `${t.k}: 5-е задание должно быть со звёздочкой`);
          for (const z of v.zadaniya) {
            const blob = `${z.vopros} ${z.otvet} ${z.podskazka} ${z.razbor}`;
            assert.ok(!/NaN|undefined|null|\[object/.test(blob), `Мусор в ${t.k}: ${blob}`);
            assert.ok(z.podskazka.length >= 10, `Короткая подсказка в ${t.k}`);
            assert.ok(z.razbor.length >= 2, `Пустой разбор в ${t.k}`);
            assert.ok(!blob.includes(FORBIDDEN_EM), `Длинное тире в ${t.k}`);
          }
          // Проверка, что ключ даёт максимум баллов
          const key = Object.fromEntries(v.zadaniya.map((z) => [z.id, z.otvet]));
          const res = proveritVariant(v, key);
          assert.equal(res.nabrano, res.maxBally, `${t.k} p=${p} v=${v.nomer}: ключ не набрал максимум`);
          assert.equal(res.otmetka, '5');
        }
      }
    }
  }
});

test('3. Русский язык: не меньше 24 уникальных заданий на тему и сбалансированные варианты', () => {
  for (const k of KLASSY) {
    for (const t of TEMY_RUS[k]) {
      const bank = BANK_RUS[k][t.k];
      assert.ok(Array.isArray(bank) && bank.length >= 24, `${t.k}: нужно >= 24 заданий`);
      assert.equal(new Set(bank.map((x) => x.id)).size, bank.length, `${t.k}: повтор id`);
      assert.equal(new Set(bank.map((x) => `${x.vopros}|${x.varianty}`)).size, bank.length, `${t.k}: повтор вопроса`);
      const posCounts = {};
      let optItems = 0;
      for (const z of bank) {
        assert.ok(z.otvet && String(z.otvet).trim().length > 0, `${z.id}: пустой ответ`);
        assert.ok(z.podskazka && z.podskazka.length >= 10, `${z.id}: слабая подсказка`);
        assert.ok(z.razbor && z.razbor.length >= 4, `${z.id}: слабый разбор`);
        if (z.varianty) {
          optItems += 1;
          assert.equal(new Set(z.varianty).size, z.varianty.length, `${z.id}: повтор вариантов`);
          const pos = z.varianty.indexOf(z.otvet);
          assert.ok(pos >= 0, `${z.id}: правильного ответа нет среди вариантов`);
          posCounts[pos] = (posCounts[pos] || 0) + 1;
        }
      }
      if (optItems >= 6) {
        assert.ok(Object.keys(posCounts).length >= 2, `${t.k}: позиции правильных ответов не сбалансированы`);
      }
      const rab = sobratRabotu({ klass: k, predmet: 'rus', tema: t.k, varianti: 2, partiya: 1 });
      const key = Object.fromEntries(rab.varianti[0].zadaniya.map((z) => [z.id, z.otvet]));
      const res = proveritVariant(rab.varianti[0], key);
      assert.equal(res.nabrano, res.maxBally, `${t.k}: ключ не прошёл`);
    }
  }
});

test('4. Поддержка 1, 2 и 4 вариантов и разных листов А4', () => {
  for (const vCount of [1, 2, 4]) {
    const rab = sobratRabotu({ klass: 3, predmet: 'math', tema: 'm3-poryadok', varianti: vCount, partiya: 1 });
    assert.equal(rab.varianti.length, vCount);
    const qPages = rabotaVListy(rab, false);
    const aPages = rabotaVListy(rab, true);
    assert.equal(qPages.length, vCount === 4 ? 2 : 1);
    assert.equal(aPages.length, vCount === 4 ? 2 : 1);
  }
});

test('5. Раскладка печатных листов: без NaN/undefined, все задания на месте, низ <= 280 мм', () => {
  for (const k of KLASSY) {
    for (const pr of ['math', 'rus']) {
      const tema = poluchitTemy(k, pr)[0].k;
      const rab = sobratRabotu({ klass: k, predmet: pr, tema, varianti: 2, partiya: 1 });
      for (const otv of [false, true]) {
        const pages = rabotaVListy(rab, otv);
        assert.ok(pages.length >= 1);
        for (const els of pages) {
          const allText = els.map((e) => e.t || '').join('\n');
          assert.ok(!/NaN|undefined|null|\[object/.test(allText));
          for (const e of els) {
            if (typeof e.y === 'number') {
              assert.ok(e.y <= 280, `${k}kl ${pr} otv=${otv}: выход за низ ${e.y}`);
            }
          }
          for (let i = 1; i <= 5; i += 1) {
            assert.ok(allText.includes(`${i}. `) || allText.includes(`${i} *. `), `${k}kl ${pr}: потеряно задание ${i}`);
          }
        }
      }
    }
  }
});

test('6. Размеры файлов < 300 КБ, без длинного тире и запрещённого города', () => {
  const files = [
    'site/js/engine/samkl.js',
    'site/js/engine/samkl-math.js',
    'site/js/engine/samkl-rus-2.js',
    'site/js/engine/samkl-rus-3.js',
    'site/js/engine/samkl-rus-4.js',
    'site/js/engine/samkl-list.js',
    'site/js/samkl-stranica.js',
    'scripts/lib/samkl-nabor.mjs',
  ];
  for (const rel of files) {
    const abs = path.resolve(process.cwd(), rel);
    const stat = fs.statSync(abs);
    assert.ok(stat.size < 300 * 1024, `${rel} превышает 300 КБ (${stat.size})`);
    const txt = fs.readFileSync(abs, 'utf8');
    assert.ok(!txt.includes(FORBIDDEN_EM), `Длинное тире в ${rel}`);
    for (const bw of BAD_WORDS) {
      assert.ok(!txt.includes(bw), `Запрещённое слово ${bw} в ${rel}`);
    }
  }
});

test('7. Наборы: папки страниц, 26 листов на класс, id без повторов', async () => {
  const { NABORY } = await import('../scripts/lib/samkl-nabor.mjs');
  assert.deepEqual(Object.keys(NABORY), ['samkl2', 'samkl3', 'samkl4']);
  for (const k of KLASSY) {
    const n = NABORY[`samkl${k}`];
    assert.equal(n.id, `samostoyatelnye-raboty-${k}-klass`);
    assert.equal(n.LISTY.length, 26);
    assert.equal(new Set(n.LISTY.map((l) => l.id)).size, 26);
  }
});

test('8. Все темы: кегль не мельче 4,6, низ не ниже 282 мм, «Имя» и «Дата», ответы отдельно', () => {
  for (const k of KLASSY) {
    for (const pr of ['math', 'rus']) {
      for (const t of poluchitTemy(k, pr)) {
        for (const varianti of [1, 2, 4]) {
          const rab = sobratRabotu({ klass: k, predmet: pr, tema: t.k, varianti, partiya: 1 });
          for (const otv of [false, true]) {
            for (const els of rabotaVListy(rab, otv)) {
              const texts = els.filter((e) => e.t !== undefined);
              for (const e of texts) {
                assert.ok(e.size >= 4.6, `${t.k}: кегль ${e.size}`);
                assert.ok(e.y + e.size * 0.25 <= 282, `${t.k}: низ ${e.y}`);
              }
              const all = texts.map((e) => e.t).join('\n');
              assert.equal(all.includes('Имя') && all.includes('Дата'), !otv, `${t.k}: поля имени и даты`);
            }
          }
        }
      }
    }
  }
});

test('9. Два варианта листа различаются; ответы по математике целые и не отрицательные', () => {
  for (const k of KLASSY) {
    for (const pr of ['math', 'rus']) {
      for (const t of poluchitTemy(k, pr)) {
        const [a, b] = sobratRabotu({ klass: k, predmet: pr, tema: t.k, varianti: 2, partiya: 1 }).varianti;
        const same = a.zadaniya.filter((z, i) => z.vopros === b.zadaniya[i].vopros && String(z.varianty) === String(b.zadaniya[i].varianty));
        assert.ok(same.length <= (pr === 'math' ? 2 : 0), `${t.k}: варианты совпадают (${same.length})`);
        if (pr !== 'math') continue;
        for (let p = 1; p <= 100; p += 1) {
          for (const z of sobratRabotu({ klass: k, predmet: pr, tema: t.k, varianti: 1, partiya: p }).varianti[0].zadaniya) {
            const o = Number(z.otvet);
            assert.ok(Number.isInteger(o) && o >= 0, `${t.k}: ответ ${z.otvet} в «${z.vopros}»`);
          }
        }
      }
    }
  }
});
