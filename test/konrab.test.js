import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  CHETVERTI,
  KLASSY,
  MATH_PLAN,
  RUS_PO_KLASSU,
  proveritRabotu,
  sobratRabotu,
} from '../site/js/engine/konrab.js';
import { rabotaVListy } from '../site/js/engine/konrab-list.js';
import { vychislitVyrazhenie } from '../site/js/engine/primkl.js';

const FORBIDDEN_EM = '\u2014';
const BAD_WORDS = ['\u041a\u0440\u0430\u0441\u043d\u043e\u0434\u0430\u0440'];
const ALLOWED_TAGS = new Set(['svg', 'rect', 'line', 'polyline', 'polygon', 'circle', 'path', 'text']);

function independentEvalOrder(vopros) {
  const m = vopros.match(/выражения:\s*(.+)\.$/);
  if (!m) return null;
  const res = vychislitVyrazhenie(m[1]);
  return res ? String(res.value) : null;
}

function independentEvalEq(vopros) {
  const m = vopros.match(/:\s*(.+)\.$/);
  if (!m) return null;
  const eq = m[1].replace(/\u00a0/g, '').replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/');
  const [lhs, rhs] = eq.split('=').map((s) => s.trim());
  const target = Number(rhs);
  if (!Number.isFinite(target)) return null;
  return { lhs, target };
}

function checkLinearEq(lhs, x, target) {
  const expr = lhs.replace(/x/g, String(x));
  const res = vychislitVyrazhenie(expr);
  return res !== null && res.value === target;
}

function toBaseUnit(part) {
  const clean = part.replace(/\u00a0/g, ' ').replace(/(\d)\s+(?=\d{3}(?:\s|$))/g, '$1').trim();
  let m;
  if ((m = clean.match(/^(\d+)\s+дм\s+(\d+)\s+см$/))) return Number(m[1]) * 10 + Number(m[2]);
  if ((m = clean.match(/^(\d+)\s+м\s+(\d+)\s+дм$/))) return Number(m[1]) * 10 + Number(m[2]);
  if ((m = clean.match(/^(\d+)\s+м\s+(\d+)\s+см$/))) return Number(m[1]) * 100 + Number(m[2]);
  if ((m = clean.match(/^(\d+)\s+см\s+(\d+)\s+мм$/))) return Number(m[1]) * 10 + Number(m[2]);
  if ((m = clean.match(/^(\d+)\s+ч\s+(\d+)\s+мин$/))) return Number(m[1]) * 60 + Number(m[2]);
  if ((m = clean.match(/^(\d+)\s+мин\s+(\d+)\s+с$/))) return Number(m[1]) * 60 + Number(m[2]);
  if ((m = clean.match(/^(\d+)\s+сут\.\s+(\d+)\s+ч$/))) return Number(m[1]) * 24 + Number(m[2]);
  if ((m = clean.match(/^(\d+)\s+руб\.\s+(\d+)\s+коп\.$/))) return Number(m[1]) * 100 + Number(m[2]);
  if ((m = clean.match(/^(\d+)\s+кг\s+(\d+)\s+г$/))) return Number(m[1]) * 1000 + Number(m[2]);
  if ((m = clean.match(/^(\d+)\s+км\s+(\d+)\s+м$/))) return Number(m[1]) * 1000 + Number(m[2]);
  if ((m = clean.match(/^(\d+)\s+т\s+(\d+)\s+ц$/))) return Number(m[1]) * 1000 + Number(m[2]) * 100;
  if ((m = clean.match(/^(\d+)\s+кв\.\s*м\s+(\d+)\s+кв\.\s*дм$/))) return Number(m[1]) * 100 + Number(m[2]);
  if ((m = clean.match(/^(\d+)\s+а\s+(\d+)\s+кв\.\s*м$/))) return Number(m[1]) * 100 + Number(m[2]);
  if ((m = clean.match(/^(\d+)\s+км\/ч$/))) return Number(m[1]) * 1000 / 60;
  if ((m = clean.match(/^1\/(\d+)\s+от\s+(\d+)$/))) return Number(m[2]) / Number(m[1]);
  if ((m = clean.match(/^1\s+(м|руб\.?)$/))) return 100;
  if ((m = clean.match(/^(\d+)\s*·\s*(\d+)$/))) return Number(m[1]) * Number(m[2]);
  if ((m = clean.match(/^(\d+)\s*\+\s*(\d+)$/))) return Number(m[1]) + Number(m[2]);
  const num = clean.match(/^(\d+)\s*/);
  return num ? Number(num[1]) : NaN;
}

test('1. У каждой четверти свой план и нет запрещённых тем', () => {
  // 2 класс, 1 четв.: нет умножения, деления, перехода через десяток
  const p2q1 = MATH_PLAN[2].q1;
  assert.ok(!p2q1.zadkl.some((t) => /umn|del/.test(t)));
  assert.ok(!p2q1.primkl.some((t) => /umn|del|per/.test(t)));
  // 4 класс, 1 четв.: нет движения и умножения на двузначное
  const p4q1 = MATH_PLAN[4].q1;
  assert.ok(!p4q1.zadkl.some((t) => /skorost|vstrechnoe|protiv/.test(t)));
  assert.ok(!p4q1.primkl.some((t) => /umn-2|umn-3|del-2|del-3/.test(t)));
  // В каждой четверти не менее 3-4 видов геометрии
  for (const g of KLASSY) {
    for (const q of ['q1', 'q2', 'q3', 'q4']) {
      assert.ok(new Set(MATH_PLAN[g][q].geom).size >= 4, `${g}kl ${q}: мало видов геометрии`);
    }
  }
});

test('2. Массовая генерация: 500 работ на четверть с независимым пересчётом', () => {
  for (const g of KLASSY) {
    for (const ch of CHETVERTI.map((c) => c.k)) {
      for (let i = 1; i <= 500; i += 1) {
        const rab = sobratRabotu({ klass: g, predmet: 'math', chetvert: ch, variant: (i % 2) + 1, partiya: i });
        assert.equal(rab.zadaniya.length, 7);
        for (const z of rab.zadaniya) {
          assert.ok(z.vopros.length > 5 && z.podskazka.length > 5 && z.razbor.length > 2);
          assert.ok(!/NaN|undefined|null|\[object/.test(`${z.vopros} ${z.otvet} ${z.razbor}`));
          if (z.vid === 'poryadok') {
            const exp = independentEvalOrder(z.vopros);
            assert.equal(z.otvet, exp, `${g}kl ${ch} #${i} порядок: ${z.vopros}`);
          } else if (z.vid === 'uravnenie') {
            const parsed = independentEvalEq(z.vopros);
            assert.ok(parsed, `${g}kl ${ch} #${i} ур: ${z.vopros}`);
            assert.ok(checkLinearEq(parsed.lhs, Number(z.otvet), parsed.target), `${g}kl ${ch} #${i} неверный корень: ${z.vopros} -> ${z.otvet}`);
          } else if (z.vid === 'sravnenie') {
            const m = z.vopros.match(/:\s*(.+)\s+и\s+(.+)\.$/);
            assert.ok(m, `Сравнение формат: ${z.vopros}`);
            const lv = toBaseUnit(m[1]);
            const rv = toBaseUnit(m[2]);
            const expected = lv > rv ? '>' : (lv < rv ? '<' : '=');
            assert.equal(z.otvet, expected, `${g}kl ${ch} #${i} сравнение: ${z.vopros}`);
          }
          if (z.svg) {
            assert.ok(!/aria-label/i.test(z.svg), 'aria-label запрещён в SVG');
            for (const tm of z.svg.matchAll(/<(\w+)/g)) {
              assert.ok(ALLOWED_TAGS.has(tm[1]), `Неразрешённый тег SVG: ${tm[1]}`);
            }
          }
        }
      }
    }
  }
});

test('3. Вариант 1 и вариант 2 различаются всеми заданиями', () => {
  for (const g of KLASSY) {
    for (const q of ['q1', 'q2', 'q3', 'q4', 'h1', 'god']) {
      const m1 = sobratRabotu({ klass: g, predmet: 'math', chetvert: q, variant: 1, partiya: 1 });
      const m2 = sobratRabotu({ klass: g, predmet: 'math', chetvert: q, variant: 2, partiya: 1 });
      for (let i = 0; i < 7; i += 1) {
        assert.notEqual(m1.zadaniya[i].vopros, m2.zadaniya[i].vopros, `${g}kl ${q} math задание ${i + 1} совпало`);
      }
      const r1 = sobratRabotu({ klass: g, predmet: 'rus', chetvert: q, variant: 1, partiya: 1 });
      const r2 = sobratRabotu({ klass: g, predmet: 'rus', chetvert: q, variant: 2, partiya: 1 });
      assert.notEqual(r1.diktant.id, r2.diktant.id, `${g}kl ${q} rus диктант совпал`);
      assert.notEqual(r1.diktant.tekst, r2.diktant.tekst, `${g}kl ${q} rus текст совпал`);
      // Карточки без диктанта меняются при «Собрать новый вариант»
      const k1 = sobratRabotu({ klass: g, predmet: 'rus', chetvert: q, variant: 1, partiya: 1, bezDiktanta: true });
      const k2 = sobratRabotu({ klass: g, predmet: 'rus', chetvert: q, variant: 1, partiya: 2, bezDiktanta: true });
      assert.notEqual(
        k1.zadaniya.map((z) => z.vopros).join('|'),
        k2.zadaniya.map((z) => z.vopros).join('|'),
        `${g}kl ${q} карточки не меняются`,
      );
    }
  }
});

test('4. Русский язык: 12 диктантов на класс, границы объёма, 12 карточек на четверть и проверка ключей', () => {
  const bounds = { 2: [25, 45], 3: [55, 75], 4: [75, 95] };
  for (const g of KLASSY) {
    const data = RUS_PO_KLASSU[g];
    const ids = new Set();
    const [lo, hi] = bounds[g];
    for (const ch of ['q1', 'q2', 'q3', 'q4', 'h1', 'god']) {
      assert.equal(data.diktanty[ch].length, 2, `${g}kl ${ch}: нужно 2 диктанта`);
      for (const d of data.diktanty[ch]) {
        assert.ok(!ids.has(d.id), `Повтор id диктанта ${d.id}`);
        ids.add(d.id);
        const words = d.tekst.trim().split(/\s+/).filter(Boolean).length;
        assert.ok(words >= lo && words <= hi, `${d.id}: ${words} слов вне [${lo}; ${hi}]`);
        assert.equal(d.zadaniya.length, 5, `${d.id}: нужно 5 заданий`);
        d.zadaniya.forEach((z) => {
          assert.ok(z.otvet && z.otvet.trim().length > 0);
          assert.ok(z.podskazka && z.razbor);
        });
      }
      // Проверка через proveritRabotu
      const rab = sobratRabotu({ klass: g, predmet: 'rus', chetvert: ch, variant: 1, partiya: 1 });
      const key = Object.fromEntries(rab.zadaniya.map((z) => [z.id, z.otvet]));
      const res = proveritRabotu(rab, key);
      assert.equal(res.nabrano, res.maxBally);
      assert.equal(res.otmetka, '5');
    }
    assert.equal(ids.size, 12, `${g}kl: всего нужно 12 уникальных диктантов`);
    for (const q of ['q1', 'q2', 'q3', 'q4']) {
      assert.ok(data.kartochki[q].length >= 12, `${g}kl ${q}: нужно >= 12 карточек`);
    }
  }
});

test('5. Общая раскладка листов: задания не теряются, нет NaN/undefined', () => {
  for (const g of KLASSY) {
    for (const ch of CHETVERTI.map((c) => c.k)) {
      for (const pr of ['math', 'rus']) {
        const rab = sobratRabotu({ klass: g, predmet: pr, chetvert: ch, variant: 1, partiya: 1 });
        for (const otv of [false, true]) {
          const pages = rabotaVListy(rab, otv);
          assert.ok(pages.length >= 1);
          const allText = pages.flat().map((e) => e.t || '').join('\n');
          assert.ok(!/NaN|undefined|null|\[object/.test(allText));
          for (let i = 1; i <= rab.zadaniya.length; i += 1) {
            assert.ok(allText.includes(`${i}. `), `${g}kl ${pr} ${ch} otv=${otv}: потеряно задание ${i}`);
          }
        }
      }
    }
  }
});

test('6. Размеры файлов < 300 КБ, без длинного тире и запрещённого города', () => {
  const files = [
    'site/js/engine/konrab.js',
    'site/js/engine/konrab-data.js',
    'site/js/engine/konrab-list.js',
    'site/js/engine/konrab-rus-2.js',
    'site/js/engine/konrab-rus-3.js',
    'site/js/engine/konrab-rus-4.js',
    'site/js/konrab-stranica.js',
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
