// Проверки движка, тем, чертежей, печатных листов А4 самостоятельных работ 7–8 классов (smk78).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  KLASSY,
  VSE_IMENA,
  poluchitTemy,
  proveritVariant,
  proveritZadanie,
  sobratRabotu,
} from '../site/js/engine/smk78.js';
import { KEGL, rabotaVListy } from '../site/js/engine/smk78-list.js';
import { risunok } from '../site/js/engine/smk78-risunki.js';
import { shirina } from '../site/js/engine/shirina.js';

const RAZRESHENNYE_IMENA = new Set(['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь']);

test('количество тем 7 и 8 классов и состав варианта', () => {
  assert.deepEqual(KLASSY, [7, 8]);
  assert.equal(poluchitTemy(7).length, 17);
  assert.equal(poluchitTemy(8).length, 18);
  assert.ok(KEGL >= 4.2, 'кегль условий должен быть не меньше 4,2 мм');
  for (const klass of KLASSY) {
    for (const tema of poluchitTemy(klass)) {
      const rab = sobratRabotu({ klass, temaId: tema.id, variantov: 4, partiya: 1 });
      assert.equal(rab.varianty.length, 4);
      for (const v of rab.varianty) {
        assert.equal(v.zadaniya.length, 4, `${klass} ${tema.id}: должно быть 4 задания`);
        assert.equal(v.maxBally, 5, `${klass} ${tema.id}: максимум 5 баллов`);
        assert.equal(v.zadaniya[3].zvezdochka, true);
        assert.equal(v.zadaniya[3].bally, 2);
      }
    }
  }
});

test('300 работ на каждую тему: без NaN, undefined, длинного тире и с уникальной подсказкой', () => {
  for (const klass of KLASSY) {
    for (const tema of poluchitTemy(klass)) {
      for (let partiya = 1; partiya <= 300; partiya += 1) {
        const rab = sobratRabotu({ klass, temaId: tema.id, variantov: 1, partiya });
        const v = rab.varianty[0];
        const hints = new Set();
        for (const z of v.zadaniya) {
          const allText = `${z.vopros} ${z.otvet} ${z.podskazka} ${z.razbor}`;
          assert.doesNotMatch(allText, /NaN|undefined|\[object|\u2014/);
          assert.ok(z.podskazka.length >= 10, `короткая подсказка в ${klass} ${tema.id}`);
          assert.ok(z.razbor.length >= 5, `пустой разбор в ${klass} ${tema.id}`);
          hints.add(z.podskazka);
          assert.equal(proveritZadanie(z, z.otvet), true, `свой ответ не прошёл проверку: ${klass} ${tema.id} #${z.nomer} "${z.otvet}"`);
          if (z.ris) {
            const r = risunok(z.ris);
            assert.ok(r.w > 0 && r.h > 0 && r.els.length > 0);
          }
        }
        assert.equal(hints.size, 4, `подсказки должны быть разными для каждого задания в ${klass} ${tema.id}`);
      }
    }
  }
});

test('допустимые имена и отсутствие повторов между вариантами', () => {
  for (const im of VSE_IMENA) assert.ok(RAZRESHENNYE_IMENA.has(im), `недопустимое имя: ${im}`);
  for (const klass of KLASSY) {
    for (const tema of poluchitTemy(klass)) {
      const rab = sobratRabotu({ klass, temaId: tema.id, variantov: 2, partiya: 1 });
      const v1 = rab.varianty[0];
      const v2 = rab.varianty[1];
      for (let i = 0; i < 4; i += 1) {
        assert.notEqual(v1.zadaniya[i].vopros, v2.zadaniya[i].vopros, `повтор вопроса ${klass} ${tema.id} #${i + 1}`);
      }
    }
  }
});

test('проверка равносильных форм ответа и расчёт баллов', () => {
  const rab = sobratRabotu({ klass: 7, temaId: 'sistemy', variantov: 1, partiya: 1 });
  const v = rab.varianty[0];
  const map = {};
  for (const z of v.zadaniya) map[z.id] = z.otvet.replace('−', '-');
  const res = proveritVariant(v, map);
  assert.equal(res.nabrano, 5);
  assert.equal(res.otmetka, '5');

  const bad = proveritVariant(v, {});
  assert.equal(bad.nabrano, 0);
  assert.equal(bad.otmetka, '2');
});

test('листы А4: все темы помещаются, поля и кегли в норме, без выхода за край', () => {
  for (const klass of KLASSY) {
    for (const tema of poluchitTemy(klass)) {
      const rab = sobratRabotu({ klass, temaId: tema.id, variantov: 2, partiya: 1 });
      for (const otv of [false, true]) {
        const pages = rabotaVListy(rab, otv);
        assert.equal(pages.length, 1, `${klass} ${tema.id} otv=${otv}: ожидался 1 лист`);
        const els = pages[0];
        let maxY = 0;
        for (const e of els) {
          if (e.t === undefined) continue;
          const t = String(e.t);
          assert.doesNotMatch(t, /NaN|undefined|\[object|\u2014/);
          assert.ok(e.size >= 3.2, `мелкий шрифт ${e.size} в ${klass} ${tema.id}: «${t}»`);
          const w = shirina(t, e.size, Boolean(e.zhirno));
          const left = e.sleva ? e.x : e.x - w / 2;
          const right = e.sleva ? e.x + w : e.x + w / 2;
          assert.ok(left >= 8 && right <= 202, `текст за краем в ${klass} ${tema.id} otv=${otv}: «${t}» [${left.toFixed(1)}..${right.toFixed(1)}]`);
          assert.ok(e.y >= 6 && e.y <= 286, `y вне границ в ${klass} ${tema.id}: ${e.y} «${t}»`);
          if (e.y > maxY) maxY = e.y;
        }
        assert.ok(maxY >= 235, `лист пустой снизу в ${klass} ${tema.id} otv=${otv}: низ ${maxY.toFixed(1)}`);
      }
    }
  }
});

test('в исходниках smk78 нет длинного тире, а в nabor полные имена папок', () => {
  const files = [
    'site/js/engine/smk78-obsh.js',
    'site/js/engine/smk78-risunki.js',
    'site/js/engine/smk78-temy-7.js',
    'site/js/engine/smk78-temy-8.js',
    'site/js/engine/smk78.js',
    'site/js/engine/smk78-list.js',
    'site/js/smk78-stranica.js',
    'scripts/lib/smk78-nabor.mjs',
  ];
  for (const f of files) {
    const txt = readFileSync(f, 'utf8');
    assert.doesNotMatch(txt, /\u2014/, `длинное тире в ${f}`);
  }
  const naborTxt = readFileSync('scripts/lib/smk78-nabor.mjs', 'utf8');
  assert.match(naborTxt, /samostoyatelnye-raboty-\$\{klass\}-klass/);
  assert.match(naborTxt, /listy\(/);
});
