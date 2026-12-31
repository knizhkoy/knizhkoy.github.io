import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { CHETVERTI, IMENA, proveritRabotu, sobratRabotu } from '../site/js/engine/konr1.js';
import { rabotaVListy } from '../site/js/engine/konr1-list.js';
import { RUS_1 } from '../site/js/engine/konr1-rus.js';

const FORBIDDEN_EM = '\u2014';
const BAD_WORDS = ['\u041a\u0440\u0430\u0441\u043d\u043e\u0434\u0430\u0440', 'за пять минут', 'за минуту'];
const ALLOWED_TAGS = new Set(['svg', 'rect', 'line', 'polyline', 'polygon', 'circle', 'path', 'text']);

function evalSimpleMath(vopros) {
  let m;
  if ((m = vopros.match(/Вычисли:\s*(\d+)\s*([+−])\s*(\d+)\.$/))) {
    const a = Number(m[1]);
    const b = Number(m[3]);
    return String(m[2] === '+' ? a + b : a - b);
  }
  if ((m = vopros.match(/Впиши пропущенное число:\s*(\d+)\s*\+\s*□\s*=\s*(\d+)\.$/))) {
    return String(Number(m[2]) - Number(m[1]));
  }
  if ((m = vopros.match(/Сравни числа и запиши знак.*:\s*(\d+)\s+и\s+(\d+)\.$/))) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    return a > b ? '>' : a < b ? '<' : '=';
  }
  if ((m = vopros.match(/Сравни и запиши знак.*:\s*(\d+)\s*\+\s*(\d+)\s+и\s+(\d+)\.$/))) {
    const lv = Number(m[1]) + Number(m[2]);
    const rv = Number(m[3]);
    return lv > rv ? '>' : lv < rv ? '<' : '=';
  }
  if ((m = vopros.match(/Сравни и запиши знак.*:\s*1 дм (\d+) см и (\d+) см\.$/))) {
    const lv = 10 + Number(m[1]);
    const rv = Number(m[2]);
    return lv > rv ? '>' : lv < rv ? '<' : '=';
  }
  if ((m = vopros.match(/прямо перед числом (\d+)\?$/))) return String(Number(m[1]) - 1);
  if ((m = vopros.match(/сразу после числа (\d+)\?$/))) return String(Number(m[1]) + 1);
  if ((m = vopros.match(/Переведи в сантиметры: 1 дм (\d+) см\.$/))) return String(10 + Number(m[1]));
  if ((m = vopros.match(/^У \S+ было (\d+) \S+\. Дали ещё (\d+)\./))) return String(Number(m[1]) + Number(m[2]));
  if ((m = vopros.match(/собрала? (\d+) \S+, а потом ещё (\d+)\./))) return String(Number(m[1]) + Number(m[2]));
  if ((m = vopros.match(/было (\d+) карандаш\S*\. \S+ отдала? (\d+) из них\./))) return String(Number(m[1]) - Number(m[2]));
  if ((m = vopros.match(/стояло (\d+) \S+\. \S+ поставила? ещё (\d+)\./))) return String(Number(m[1]) + Number(m[2]));
  if ((m = vopros.match(/нарисовала? (\d+) \S+, а флажков – на (\d+) меньше\./))) return String(2 * Number(m[1]) - Number(m[2]));
  if ((m = vopros.match(/Первый отрезок (\d+) см\. Второй на (\d+) см (длиннее|короче)\./))) return String(Number(m[1]) + (m[3] === 'длиннее' ? 1 : -1) * Number(m[2]));
  if ((m = vopros.match(/пропущено в ряду: (.+)\?$/))) {
    const a = m[1].split(', ');
    const i = a.indexOf('_');
    return String(i > 0 ? Number(a[i - 1]) + 1 : Number(a[i + 1]) - 1);
  }
  if ((m = vopros.match(/в (\d+) см\? Запиши/))) {
    const n = Number(m[1]);
    return `${Math.floor(n / 10)} дм ${n % 10} см`;
  }
  return null;
}

test('1. Массовая генерация математики: 500 работ на каждый период и независимый пересчёт', () => {
  for (const ch of CHETVERTI.map((c) => c.k)) {
    for (let i = 1; i <= 500; i += 1) {
      const rab = sobratRabotu({ predmet: 'math', chetvert: ch, variant: (i % 2) + 1, partiya: i });
      assert.equal(rab.zadaniya.length, 6, `${ch} #${i}: должно быть 6 заданий`);
      assert.equal(rab.klass, 1);

      const ids = new Set();
      let zadach2 = 0;
      for (const z of rab.zadaniya) {
        assert.ok(!ids.has(z.id), `повтор id ${z.id}`);
        ids.add(z.id);
        assert.ok(z.vopros.length > 5 && z.podskazka.length > 5 && z.razbor.length > 2);
        assert.ok(!/NaN|undefined|null|\[object/.test(`${z.vopros} ${z.otvet} ${z.razbor}`));
        if (z.vid === 'zadacha2') zadach2 += 1;

        const exp = evalSimpleMath(z.vopros);
        if (z.vid === 'dlina') {
          const { a, b } = z.geom;
          assert.notEqual(a, b);
          assert.equal(z.otvet, (z.vopros.includes('длиннее') ? a > b : a < b) ? 'А' : 'Б', z.vopros);
        } else if (z.vid === 'figura') {
          assert.equal(z.otvet, { krug: 'круг', kvadrat: 'квадрат', treugolnik: 'треугольник', pryamougolnik: 'прямоугольник' }[z.geom.kod]);
        } else {
          assert.ok(exp !== null, `нет независимого пересчёта: ${z.vopros}`);
          const predel = ch === 'q1' || ch === 'q2' || ch === 'h1' ? 10 : 20;
          for (const n of z.vopros.replace(/в \d+ см/, '').match(/\d+/g) ?? []) assert.ok(Number(n) <= predel, `${ch}: число ${n} больше ${predel}: ${z.vopros}`);
          if (/^\d+$/.test(exp)) assert.ok(Number(exp) <= predel, `${ch}: ответ ${exp}: ${z.vopros}`);
        }
        if (exp !== null) {
          assert.equal(z.otvet, exp, `${ch} #${i}: ${z.vopros} -> ${z.otvet}, ожидалось ${exp}`);
        }
        if (z.svg) {
          assert.ok(!/aria-label/i.test(z.svg));
          assert.ok(!/<ellipse/i.test(z.svg));
          for (const tm of z.svg.matchAll(/<(\w+)/g)) {
            assert.ok(ALLOWED_TAGS.has(tm[1]), `запрещённый тег SVG: ${tm[1]}`);
          }
        }
        if (z.varianty) {
          assert.equal(new Set(z.varianty).size, z.varianty.length, `дубль варианта: ${z.vopros}`);
          assert.ok(z.varianty.includes(z.otvet), `нет ответа среди вариантов: ${z.vopros}`);
        }
      }
      if (ch === 'q4' || ch === 'god') {
        assert.equal(zadach2, 1, `${ch} #${i}: должна быть ровно 1 задача в 2 действия`);
      } else {
        assert.equal(zadach2, 0, `${ch} #${i}: рано давать задачу в 2 действия`);
      }
    }
  }
});

test('2. Русский язык: >= 12 заданий на тему, уникальные и сбалансированные варианты, диктанты 15–20 слов', () => {
  const topicLists = [
    RUS_1.q1.zvuki, RUS_1.q1.glasnye, RUS_1.q1.slogi,
    RUS_1.q2.myagkost, RUS_1.q2.udarenie,
    RUS_1.q3.zhishi, RUS_1.q3.zaglavnaya, RUS_1.q3.delenie,
    RUS_1.q4.myagkiyZnak, RUS_1.q4.parnye,
  ];
  assert.ok(RUS_1.q2.spisat.length >= 12);
  assert.ok(RUS_1.q4.predlozhenie.length >= 12);

  const posCounts = [0, 0, 0, 0];
  for (const list of topicLists) {
    assert.ok(list.length >= 12, 'в теме должно быть не менее 12 заданий');
    for (const z of list) {
      assert.equal(new Set(z.varianty).size, z.varianty.length, `повтор вариантов в ${z.id}`);
      const idx = z.varianty.indexOf(z.otvet);
      assert.ok(idx >= 0 && idx < 4, `нет верного ответа среди вариантов в ${z.id}`);
      posCounts[idx] += 1;
      assert.ok(z.podskazka.length > 5 && z.razbor.length > 5);
    }
  }
  const minPos = Math.min(...posCounts);
  const maxPos = Math.max(...posCounts);
  assert.ok(maxPos - minPos <= 8, `позиции правильных ответов не сбалансированы: ${posCounts.join(', ')}`);

  // Диктанты 15–20 слов
  for (const key of ['q4', 'god']) {
    assert.equal(RUS_1.diktanty[key].length, 2);
    for (const d of RUS_1.diktanty[key]) {
      const words = d.tekst.trim().split(/\s+/).filter(Boolean).length;
      assert.ok(words >= 15 && words <= 20, `${d.id}: ${words} слов вне [15; 20]`);
      assert.equal(d.slov, words, `${d.id}: поле slov не совпадает с числом слов`);
    }
  }

  // В 1 четверти нет письма текста и диктанта
  const r1 = sobratRabotu({ predmet: 'rus', chetvert: 'q1', variant: 1, partiya: 1 });
  assert.equal(r1.diktant, null);
  assert.ok(r1.zadaniya.every((z) => z.vid === 'vybor'));
});

test('3. Проверка ответов: «получилось / повторить» без отметок и процентов', () => {
  for (const ch of CHETVERTI.map((c) => c.k)) {
    for (const pr of ['math', 'rus']) {
      const rab = sobratRabotu({ predmet: pr, chetvert: ch, variant: 1, partiya: 1 });
      const key = Object.fromEntries(rab.zadaniya.map((z) => [z.id, z.otvet]));
      const res = proveritRabotu(rab, key);
      assert.equal(res.poluchilos, res.vsego);
      assert.equal(res.povtorit, 0);
      assert.ok(!('otmetka' in res));
      assert.ok(!res.sovet.includes('%'));
      assert.ok(res.detali.every((d) => d.status === 'получилось'));

      const empty = proveritRabotu(rab, {});
      assert.equal(empty.poluchilos, 0);
      assert.equal(empty.povtorit, empty.vsego);
      assert.ok(empty.detali.every((d) => d.status === 'повторить'));
    }
  }
});

test('4. Вариант 1 и вариант 2 отличаются', () => {
  for (const ch of CHETVERTI.map((c) => c.k)) {
    const m1 = sobratRabotu({ predmet: 'math', chetvert: ch, variant: 1, partiya: 1 });
    const m2 = sobratRabotu({ predmet: 'math', chetvert: ch, variant: 2, partiya: 1 });
    assert.notEqual(
      m1.zadaniya.map((z) => z.vopros).join('|'),
      m2.zadaniya.map((z) => z.vopros).join('|'),
    );
    const r1 = sobratRabotu({ predmet: 'rus', chetvert: ch, variant: 1, partiya: 1 });
    const r2 = sobratRabotu({ predmet: 'rus', chetvert: ch, variant: 2, partiya: 1 });
    assert.notEqual(
      r1.zadaniya.map((z) => z.vopros).join('|'),
      r2.zadaniya.map((z) => z.vopros).join('|'),
    );
  }
});

test('5. Раскладка печатных листов: все задания на месте, нет NaN/undefined и длинного тире', () => {
  for (const ch of CHETVERTI.map((c) => c.k)) {
    for (const pr of ['math', 'rus']) {
      const rab = sobratRabotu({ predmet: pr, chetvert: ch, variant: 1, partiya: 1 });
      for (const otv of [false, true]) {
        const pages = rabotaVListy(rab, otv);
        assert.ok(pages.length >= 1);
        const allText = pages.flat().map((e) => e.t || '').join('\n');
        assert.ok(!/NaN|undefined|null|\[object/.test(allText));
        assert.ok(!allText.includes(FORBIDDEN_EM));
        assert.ok(!/https?:\/\//i.test(allText), 'на листе не должно быть URL сайта');
        for (let i = 1; i <= rab.zadaniya.length; i += 1) {
          assert.ok(allText.includes(`${i}. `), `${pr} ${ch} otv=${otv}: потеряно задание ${i}`);
        }
      }
    }
  }
});

test('7. Кегль, низ листа и число листов', () => {
  const niz = (e) => (e.t !== undefined ? e.y + 0.2 * e.size : Math.max(...[...e.d.matchAll(/[ML][-\d.]+ ([-\d.]+)/g)].map((m) => Number(m[1]))));
  for (const ch of CHETVERTI.map((c) => c.k)) {
    for (const pr of ['math', 'rus']) {
      for (const variant of [1, 2]) {
        for (let partiya = 1; partiya <= 12; partiya += 1) {
          const rab = sobratRabotu({ predmet: pr, chetvert: ch, variant, partiya });
          for (const otv of [false, true]) {
            const pages = rabotaVListy(rab, otv);
            assert.equal(pages.length, 1, `${pr} ${ch} v${variant} p${partiya} otv=${otv}: листов ${pages.length}`);
            const low = Math.max(...pages[0].map(niz));
            assert.ok(low > 255 && low <= 282, `низ листа ${low}`);
            if (!otv) {
              for (const e of pages[0]) {
                if (/^\d\. /.test(e.t ?? '') || (!e.zhirno && rab.zadaniya.some((z) => z.varianty?.includes(e.t)))) assert.ok(e.size >= 5.5, `мелко: ${e.t}`);
              }
              const txt = pages[0].map((e) => e.t ?? '');
              assert.ok(txt.includes('Имя') && txt.includes('Дата'));
              if (rab.diktant) assert.ok(!txt.join(' ').includes(rab.diktant.tekst.split('.')[0]), 'текст диктанта на листе ученика');
            }
          }
        }
      }
    }
  }
});

test('8. Диктанты без неизученных букв в тексте, варианты не выдают ответ, свободный порядок слов', () => {
  for (const d of [...RUS_1.diktanty.q4, ...RUS_1.diktanty.god]) assert.ok(!/жы|шы|чя|щя|чю|щю/i.test(d.tekst));
  for (const z of RUS_1.q3.zaglavnaya) {
    if (!/«/.test(z.vopros) && z.varianty.every((v) => !v.includes(' '))) {
      const big = z.varianty.filter((v) => v[0] !== v[0].toLowerCase()).length;
      assert.ok(big !== 1, `ответ виден по большой букве: ${z.id}`);
    }
  }
  const rab = { zadaniya: [{ id: 'p', vid: 'predlozhenie', otvet: 'Лена поливает цветы.' }, { id: 's', vid: 'spisat', otvet: 'Коля полил цветы.' }, { id: 'n', vid: 'x', otvet: '7' }] };
  assert.equal(proveritRabotu(rab, { p: 'Цветы поливает Лена.', s: 'Коля полил цветы.', n: '7 см' }).povtorit, 0);
  assert.equal(proveritRabotu(rab, { p: 'лена поливает цветы', s: 'коля полил цветы', n: '8' }).povtorit, 3);
});

test('6. Размеры файлов < 300 КБ, без длинного тире и запрещённых слов', () => {
  const files = [
    'site/js/engine/konr1.js',
    'site/js/engine/konr1-rus.js',
    'site/js/engine/konr1-list.js',
    'site/js/konr1-stranica.js',
  ];
  for (const rel of files) {
    const abs = path.resolve(process.cwd(), rel);
    const stat = fs.statSync(abs);
    assert.ok(stat.size < 300 * 1024, `${rel} превышает 300 КБ (${stat.size})`);
    const txt = fs.readFileSync(abs, 'utf8');
    assert.ok(!txt.includes(FORBIDDEN_EM), `длинное тире в ${rel}`);
    for (const bw of BAD_WORDS) {
      assert.ok(!txt.includes(bw), `запрещённое слово "${bw}" в ${rel}`);
    }
  }
  assert.equal(IMENA.length, 8);
});
