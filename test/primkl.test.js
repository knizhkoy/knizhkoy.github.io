import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  KLASSY,
  TEMY,
  temaNazv,
  temaPoId,
} from '../site/js/engine/primkl-temy.js';
import { TEKSTY } from '../site/js/engine/primkl-teksty.js';
import {
  primklListyPdf,
  proveritOtvet,
  sgenerirovat,
  trenazher10,
} from '../site/js/engine/primkl.js';
import { stolbik } from '../site/js/engine/stolbik.js';

/** Независимый пересчёт выражения через свой стек (алгоритм сортировочной станции). */
function nezavEval(raw) {
  const s = String(raw)
    .replace(/−/g, '-')
    .replace(/[·×]/g, '*')
    .replace(/[:÷]/g, '/')
    .replace(/\u00a0/g, '')
    .replace(/\s+/g, '');
  const tokens = s.match(/\d+|[()+\-*/]/g);
  assert.ok(tokens && tokens.join('') === s, `плохое выражение: ${raw}`);
  const out = [];
  const ops = [];
  const prec = { '+': 1, '-': 1, '*': 2, '/': 2 };
  for (const tok of tokens) {
    if (/^\d+$/.test(tok)) out.push(Number(tok));
    else if (tok === '(') ops.push(tok);
    else if (tok === ')') {
      while (ops.length && ops[ops.length - 1] !== '(') out.push(ops.pop());
      assert.equal(ops.pop(), '(', `несбалансированные скобки: ${raw}`);
    } else {
      while (ops.length && ops[ops.length - 1] !== '(' && prec[ops[ops.length - 1]] >= prec[tok]) {
        out.push(ops.pop());
      }
      ops.push(tok);
    }
  }
  while (ops.length) out.push(ops.pop());

  const st = [];
  for (const tok of out) {
    if (typeof tok === 'number') st.push(tok);
    else {
      const b = st.pop();
      const a = st.pop();
      if (tok === '+') st.push(a + b);
      else if (tok === '-') {
        assert.ok(a >= b, `отрицательный шаг ${a} - ${b} в ${raw}`);
        st.push(a - b);
      } else if (tok === '*') st.push(a * b);
      else if (tok === '/') {
        assert.ok(b !== 0, `деление на ноль в ${raw}`);
        assert.equal(a % b, 0, `дробный шаг ${a} / ${b} в ${raw}`);
        st.push(a / b);
      }
    }
  }
  assert.equal(st.length, 1);
  return st[0];
}

test('темы: не меньше 10 на каждый класс и все id уникальны', () => {
  for (const k of KLASSY) {
    assert.ok(TEMY[k].length >= 10, `${k} класс: мало тем`);
    assert.equal(new Set(TEMY[k].map((t) => t.id)).size, TEMY[k].length, `${k} класс: повтор id темы`);
    assert.equal(new Set(TEMY[k].map((t) => t.nazv)).size, TEMY[k].length, `${k} класс: повтор названия темы`);
    assert.equal(temaNazv(k, TEMY[k][0].id), TEMY[k][0].nazv);
    assert.equal(temaPoId(k, 'net-takoy').id, TEMY[k][0].id);
  }
});

test('массовая генерация: 1000 листов на класс с независимым пересчётом', () => {
  for (const k of KLASSY) {
    const temy = TEMY[k];
    const trudy = ['proshche', 'klass', 'trudnee'];
    const kols = [12, 20, 30, 40];
    let provereno = 0;

    for (let i = 0; i < 1000; i++) {
      const tema = temy[i % temy.length].id;
      const trudnost = trudy[i % trudy.length];
      const skolko = kols[i % kols.length];
      const d = sgenerirovat({ klass: k, tema, trudnost, skolko, seed: 100 + i * 13 + k });
      assert.equal(d.items.length, skolko, `неполный лист ${k}/${tema}`);

      for (const p of d.items) {
        assert.ok(p.text && !/NaN|undefined|null/.test(p.text), `плохой текст: ${p.text}`);
        assert.ok(p.otvetStr && !/NaN|undefined|null/.test(p.otvetStr), `плохой ответ: ${p.otvetStr}`);
        assert.ok(Number.isInteger(p.answer) && p.answer >= 0, `неверный ответ ${p.answer} в ${p.text}`);

        if (p.ostatok !== null && p.ostatok !== undefined) {
          assert.ok(p.b > 0);
          assert.ok(p.ostatok > 0 && p.ostatok < p.b, `плохой остаток ${p.ostatok} при делителе ${p.b}`);
          assert.equal(p.answer * p.b + p.ostatok, p.a);
        } else if (p.vid === 'stroka' || p.vid === 'stolbik' || p.vid === 'poryadok') {
          const val = nezavEval(p.text);
          assert.equal(val, p.answer, `расхождение ответа в ${k}/${tema}: ${p.text} => ${val} != ${p.answer}`);
        } else if (p.vid === 'doli') {
          const m1 = p.text.match(/^1\/(\d+) от (\d+)$/);
          const m2 = p.text.match(/^1\/(\d+) числа равна (\d+)/);
          if (m1) assert.equal(Number(m1[2]) / Number(m1[1]), p.answer);
          else if (m2) assert.equal(Number(m2[1]) * Number(m2[2]), p.answer);
          else assert.fail(`неизвестный формат доли: ${p.text}`);
        }
        provereno++;
      }
    }
    assert.ok(provereno >= 20000);
  }
});

test('разнообразие: разные номера партий дают разные листы', () => {
  for (const k of KLASSY) {
    const t = TEMY[k][0].id;
    const a = sgenerirovat({ klass: k, tema: t, skolko: 12, seed: 1 });
    const b = sgenerirovat({ klass: k, tema: t, skolko: 12, seed: 99 });
    const sa = a.items.map((x) => x.text).join('|');
    const sb = b.items.map((x) => x.text).join('|');
    assert.notEqual(sa, sb, `${k} класс: одинаковые листы для разных seed`);
  }
});

test('stolbik() совпадает с ответами движка на письменных темах', () => {
  const cases = [
    [2, 'stolbik-plus'],
    [2, 'stolbik-minus'],
    [3, 'stolbik-3plus'],
    [3, 'stolbik-3minus'],
    [3, 'stolbik-3umn'],
    [4, 'mnogo-plus'],
    [4, 'mnogo-minus'],
    [4, 'umn-1'],
    [4, 'umn-2'],
    [4, 'umn-3'],
    [4, 'del-1'],
    [4, 'del-2'],
    [4, 'del-3'],
    [4, 'del-ost-4'],
  ];
  for (const [k, tema] of cases) {
    const d = sgenerirovat({ klass: k, tema, skolko: 12, seed: 777 + k });
    for (const p of d.items) {
      const g = stolbik(String(p.a), p.znak, String(p.b), { rezhim: 'ostatok' });
      assert.equal(Number(g.otvet), p.answer, `${k}/${tema}: ${p.text}`);
      if (p.ostatok !== null) assert.equal(Number(g.ostatok), p.ostatok);
    }
  }
});

test('режим «Решать на экране» и проверка ответов', () => {
  for (const k of KLASSY) {
    const list = trenazher10(k, 42 + k);
    assert.equal(list.length, 10);
    for (const p of list) {
      assert.equal(proveritOtvet(p, '').pusto, true);
      const ansInput = p.ostatok !== null ? `${p.answer} ост ${p.ostatok}` : p.otvetStr;
      assert.equal(proveritOtvet(p, ansInput).verno, true, `не принял верный ответ: ${ansInput}`);
      if (p.vid !== 'imen') {
        assert.equal(proveritOtvet(p, String(p.answer + 1)).verno, false);
      }
    }
  }
});

test('листы PDF (структура для list-pdf.js): строка и столбик не пустые и без NaN', () => {
  for (const k of KLASSY) {
    const dStr = sgenerirovat({ klass: k, tema: TEMY[k][0].id, skolko: 20, seed: 55 });
    for (const otvety of [false, true]) {
      const pages = primklListyPdf(dStr, { imya: 'Коля', dataStr: '31.12.2026', stolbikov: 2, zapis: 'stroka', otvety });
      assert.ok(pages.length >= 1);
      for (const pg of pages) {
        assert.ok(pg.length > 10);
        const raw = JSON.stringify(pg);
        assert.ok(!/NaN|undefined|\[object/.test(raw));
      }
    }
    const stTema = k === 2 ? 'stolbik-plus' : k === 3 ? 'stolbik-3plus' : 'del-ost-4';
    const dSt = sgenerirovat({ klass: k, tema: stTema, skolko: 12, seed: 88 });
    for (const otvety of [false, true]) {
      const pages = primklListyPdf(dSt, { stolbikov: 2, zapis: 'stolbik', otvety });
      assert.ok(pages.length >= 1);
      for (const pg of pages) {
        assert.ok(pg.length > 10);
        assert.ok(!/NaN|undefined|\[object/.test(JSON.stringify(pg)));
      }
    }
  }
});

test('тексты уникальны между классами, по 8 вопросов и 5 приёмов, без длинного тире', () => {
  const allVoprosy = new Set();
  for (const k of KLASSY) {
    const t = TEKSTY[k];
    assert.equal(t.priemy.length, 5);
    assert.equal(t.voprosy.length, 8);
    assert.ok(t.oshibki.length >= 4);
    for (const [q] of t.voprosy) {
      assert.ok(!allVoprosy.has(q), `повтор вопроса между классами: ${q}`);
      allVoprosy.add(q);
    }
  }

  for (const rel of [
    '../site/js/engine/primkl.js',
    '../site/js/engine/primkl-temy.js',
    '../site/js/engine/primkl-teksty.js',
    '../site/js/primkl-stranica.js',
  ]) {
    const src = readFileSync(new URL(rel, import.meta.url), 'utf8');
    assert.ok(!src.includes('\u2014'), `найдено длинное тире в ${rel}`);
    assert.ok(!src.includes('\u041a\u0440\u0430\u0441\u043d\u043e\u0434\u0430\u0440'), `найден запрещённый город в ${rel}`);
  }
});

test('импорты primkl-stranica.js существуют в движке', async () => {
  const pageSrc = readFileSync(new URL('../site/js/primkl-stranica.js', import.meta.url), 'utf8');
  const m = pageSrc.match(/import\s*\{([^}]+)\}\s*from\s*'\.\/engine\/primkl\.js'/);
  assert.ok(m, 'нет импорта из ./engine/primkl.js');
  const names = m[1].split(',').map((s) => s.trim()).filter(Boolean);
  const mod = await import('../site/js/engine/primkl.js');
  for (const name of names) {
    assert.ok(name in mod, `в primkl.js отсутствует экспорт ${name}`);
  }
});
