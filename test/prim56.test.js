import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { KLASSY, TEMY, temaNazv, temaPoId } from '../site/js/engine/prim56-temy.js';
import { TEKSTY } from '../site/js/engine/prim56-teksty.js';
import {
  prim56ListyPdf,
  proveritOtvet,
  sgenerirovat,
  trenazher10,
} from '../site/js/engine/prim56.js';
import { shirina } from '../site/js/engine/shirina.js';
import { NABORY } from '../scripts/lib/prim56-nabor.mjs';

/* ---------- Свой пересчёт: дроби на BigInt, не из движка ---------- */
const mod = (a) => (a < 0n ? -a : a);
const gcd = (a, b) => { a = mod(a); b = mod(b); while (b) [a, b] = [b, a % b]; return a; };
const q = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return [n / g, d / g]; };
const add = (a, b) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a, b) => add(a, [-b[0], b[1]]);
const mul = (a, b) => q(a[0] * b[0], a[1] * b[1]);
const div = (a, b) => { assert.notEqual(b[0], 0n, 'деление на ноль'); return q(a[0] * b[1], a[1] * b[0]); };
const eq = (a, b) => a[0] * b[1] === b[0] * a[1];
const chisla = (t) => String(t).replace(/\u00a0/g, '').replace(/−/g, '-');

/** Выражение с ²³, |…|, скобками, смешанными числами, дробями и x. */
function calc(raw, x) {
  let s = chisla(raw)
    .replace(/(\d+) (\d+)\/(\d+)/g, '($1+$2/$3)')
    .replace(/(\d+)\/(\d+)/g, '($1/$2)')
    .replace(/²/g, '^2').replace(/³/g, '^3')
    .replace(/·/g, '*').replace(/:/g, '/')
    .replace(/(\d)x/g, '$1*x').replace(/(\d)\(/g, '$1*(').replace(/-x/g, '-1*x')
    .replace(/\s+/g, '');
  let i = 0;
  const atom = () => {
    if (s[i] === '-') { i++; const v = atom(); return [-v[0], v[1]]; }
    let v;
    if (s[i] === '(' || s[i] === '|') {
      const close = s[i++] === '(' ? ')' : '|';
      v = sum();
      assert.equal(s[i++], close, `скобки: ${raw}`);
      if (close === '|') v = [mod(v[0]), v[1]];
    } else if (s[i] === 'x') {
      i++;
      assert.ok(x, `неожиданный x: ${raw}`);
      v = x;
    } else {
      const m = /^\d+(,\d+)?/.exec(s.slice(i));
      assert.ok(m, `нет числа: ${raw} (${i})`);
      i += m[0].length;
      const [c, d = ''] = m[0].split(',');
      v = q(BigInt(c + d), 10n ** BigInt(d.length));
    }
    if (s[i] === '^') { const n = Number(s[i + 1]); i += 2; let r = [1n, 1n]; for (let k = 0; k < n; k++) r = mul(r, v); v = r; }
    return v;
  };
  const prod = () => { let v = atom(); while (s[i] === '*' || s[i] === '/') { const o = s[i++]; v = o === '*' ? mul(v, atom()) : div(v, atom()); } return v; };
  const sum = () => { let v = prod(); while (s[i] === '+' || s[i] === '-') { const o = s[i++]; v = o === '+' ? add(v, prod()) : sub(v, prod()); } return v; };
  const res = sum();
  assert.equal(i, s.length, `лишние символы: ${raw}`);
  return res;
}

/** Ответ, посчитанный только по тексту задания. */
function poTekstu(p) {
  const t = chisla(p.text);
  let m;
  if ((m = /^(НОД|НОК)\((\d+), (\d+)\)$/.exec(t))) {
    const [a, b] = [BigInt(m[2]), BigInt(m[3])];
    return q(m[1] === 'НОД' ? gcd(a, b) : (a / gcd(a, b)) * b);
  }
  if ((m = /^Сократи дробь (\d+)\/(\d+)$/.exec(t))) {
    assert.ok(gcd(BigInt(m[1]), BigInt(m[2])) > 1n, `нечего сокращать: ${t}`);
    return q(BigInt(m[1]), BigInt(m[2]));
  }
  if ((m = /^Выдели целую часть: (\d+)\/(\d+)$/.exec(t))) return q(BigInt(m[1]), BigInt(m[2]));
  if ((m = /^Переведи в неправильную дробь: (.+)$/.exec(t))) return calc(m[1]);
  if ((m = /^Округли (\d+),(\d+) до (целых|десятых|сотых)$/.exec(t))) {
    const k = { целых: 0, десятых: 1, сотых: 2 }[m[3]];
    assert.ok(m[2].length > k, `округлять нечего: ${t}`);
    const scale = 10n ** BigInt(m[2].length);
    const v = BigInt(m[1] + m[2]);
    const shag = scale / 10n ** BigInt(k);
    return q((v + shag / 2n) / shag, 10n ** BigInt(k));
  }
  if ((m = /^Найди (\d+)% от (\d+)$/.exec(t))) return q(BigInt(m[1]) * BigInt(m[2]), 100n);
  if ((m = /^(\d+)% числа равны (\d+)\. Найди число$/.exec(t))) return q(BigInt(m[2]) * 100n, BigInt(m[1]));
  if ((m = /^Сколько процентов составляет (\d+) от (\d+)\?$/.exec(t))) return q(BigInt(m[1]) * 100n, BigInt(m[2]));
  if (t.includes('=')) {
    // Линейное уравнение или пропорция: проверяем подстановкой ответа; x в знаменателе тоже допустим.
    const [l, r] = t.split('=');
    const x = p.answer;
    const sloj = (side) => side.replace(/(\d+)\/x/g, '$1:x').replace(/x\/(\d+)/g, 'x:$1');
    assert.ok(eq(calc(sloj(l), x), calc(sloj(r), x)), `x=${p.otvetStr} не корень: ${t}`);
    assert.ok(!eq(calc(sloj(l), add(x, [1n, 1n])), calc(sloj(r), add(x, [1n, 1n]))), `корень не единственный: ${t}`);
    return x;
  }
  return calc(t);
}

/** Запись ответа → число; заодно проверяется форма: сокращённая дробь, запятая. */
function razborOtveta(s) {
  const t = chisla(s).replace(/%$/, '');
  let m;
  if ((m = /^(-?)(?:(\d+) )?(\d+)\/(\d+)$/.exec(t))) {
    const [c, z] = [BigInt(m[3]), BigInt(m[4])];
    assert.equal(gcd(c, z), 1n, `несокращённый ответ ${s}`);
    if (m[2]) assert.ok(c < z, `плохое смешанное число ${s}`);
    const v = q(BigInt(m[2] ?? 0) * z + c, z);
    return m[1] ? [-v[0], v[1]] : v;
  }
  assert.ok(/^-?\d+(,\d+)?$/.test(t), `непонятный ответ ${s}`);
  return calc(t);
}

test('темы: по 12 на класс, id и названия уникальны', () => {
  for (const k of KLASSY) {
    assert.equal(TEMY[k].length, 12);
    assert.equal(new Set(TEMY[k].map((t) => t.id)).size, 12);
    assert.equal(new Set(TEMY[k].map((t) => t.nazv)).size, 12);
    assert.equal(temaNazv(k, TEMY[k][0].id), TEMY[k][0].nazv);
    assert.equal(temaPoId(k, 'net-takoy').id, TEMY[k][0].id);
    assert.deepEqual(TEKSTY[k].priemy.map((x) => x.tema), TEMY[k].map((t) => t.id));
  }
});

test('каждый генератор тысячи раз: ответ пересчитан по тексту', () => {
  const trudy = ['proshche', 'klass', 'trudnee'];
  let shagov = 0;
  for (const k of KLASSY) {
    for (const t of TEMY[k]) {
      for (const tr of trudy) {
        let povtorov = 0;
        for (let i = 0; i < 80; i++) {
          const d = sgenerirovat({ klass: k, tema: t.id, trudnost: tr, skolko: 20, seed: 100 + i * 977 });
          assert.equal(d.items.length, 20, `${t.id}: неполный лист`);
          povtorov += 20 - new Set(d.items.map((x) => x.text)).size;
          for (const p of d.items) {
            const nado = poTekstu(p);
            assert.ok(eq(nado, p.answer), `${t.id} ${tr}: ${p.text} → ${p.otvetStr}`);
            assert.ok(eq(razborOtveta(p.otvetStr), nado), `${t.id}: запись ответа ${p.otvetStr} к ${p.text}`);
            assert.ok(proveritOtvet(p, p.otvetStr).verno, `свой ответ не принят: ${p.text} → ${p.otvetStr}`);
            assert.ok(p.hint.length > 10 && p.steps.length >= 1);
            assert.ok(!/NaN|undefined|null|\+ [−-]|− [−-]|(^|\D)0x|(^|[^\d,])1x/.test([p.text, ...p.steps].join(' | ')), `мусор: ${p.text} | ${p.steps.join(' | ')}`);
            if (k === 5) assert.ok(!/%|(^|\s)−\d/.test(p.text), `не для 5 класса: ${p.text}`);
            if (t.id === 'drobi-slozh') assert.match(p.text, /^\d+\/(\d+) [+−] \d+\/\1$/);
            if (k === 5 && !['drobi-sokr', 'perevod-5', 'drobi-slozh'].includes(t.id)) assert.ok(nado[0] > 0n, `${p.text}: не положительный ответ`);
            // Каждое равенство из одних чисел в ходе решения должно быть верным.
            for (const step of p.steps) {
              const bez = chisla(step).replace(/^\d\) /, '').replace(/[А-Яа-я][А-Яа-я ]*[^=;:]*?[а-я0-9]: (?=[\d(-])/g, ';');
              for (const chast of bez.split(/;|, /)) {
                const st = chast.trim().split(' = ');
                const chislovaya = (s) => /^[-\d\s,+·:/()|²³]+$/.test(s) && s.split('(').length === s.split(')').length;
                if (st.length < 2 || !st.every(chislovaya)) continue;
                shagov++;
                for (const s of st.slice(1)) assert.ok(eq(calc(st[0]), calc(s)), `неверный шаг: ${step} (${p.text})`);
              }
            }
          }
        }
        assert.ok(povtorov < 80, `${t.id} ${tr}: много повторов в листе (${povtorov})`);
      }
    }
  }
  assert.ok(shagov > 50000, `проверено мало шагов: ${shagov}`);
});

test('проверка ответов: запятая, точка, дроби, смешанное, минус, дефис, пробел в тысячах', () => {
  const it = (n, d, extra = {}) => ({ answer: q(n, d), otvetStr: '', ...extra });
  for (const s of ['3/4', '0,75', '0.75', 'x = 3/4', '6/8']) assert.ok(proveritOtvet(it(3n, 4n), s).verno, s);
  assert.ok(!proveritOtvet(it(3n, 4n), '2/3').verno);
  assert.ok(proveritOtvet(it(3n, 4n), '').pusto);
  assert.ok(proveritOtvet(it(3n, 4n), 'abc').pusto);
  for (const s of ['1 3/4', '7/4', '1,75']) assert.ok(proveritOtvet(it(7n, 4n), s).verno, s);
  for (const s of ['-7', '−7', 'x = -7', 'x=−7']) assert.ok(proveritOtvet(it(-7n, 1n), s).verno, s);
  assert.ok(proveritOtvet(it(-3n, 2n), '-1 1/2').verno);
  assert.ok(proveritOtvet(it(31200n, 1n), '31 200').verno);
  assert.ok(proveritOtvet(it(31200n, 1n), '31200').verno);
  assert.ok(!proveritOtvet(it(3n, 4n, { temaKind: 'sokr' }), '6/8').verno);
  assert.ok(!proveritOtvet(it(3n, 4n, { temaKind: 'sokr' }), '0,75').verno);
  assert.ok(proveritOtvet(it(3n, 4n, { temaKind: 'sokr' }), '3/4').verno);
  assert.ok(!proveritOtvet(it(17n, 5n, { temaKind: 'vydeli' }), '17/5').verno);
  assert.ok(proveritOtvet(it(17n, 5n, { temaKind: 'vydeli' }), '3 2/5').verno);
  assert.ok(!proveritOtvet(it(17n, 5n, { temaKind: 'nepr' }), '3 2/5').verno);
  assert.ok(proveritOtvet(it(17n, 5n, { temaKind: 'nepr' }), '17/5').verno);
});

test('тренажёр на 10 заданий и разные партии', () => {
  for (const k of KLASSY) {
    for (let s = 1; s < 300; s++) {
      const list = trenazher10(k, s);
      assert.equal(new Set(list.map((p) => p.tema)).size, 10);
    }
    const a = sgenerirovat({ klass: k, skolko: 12, seed: 10 });
    const b = sgenerirovat({ klass: k, skolko: 12, seed: 77 });
    assert.notEqual(a.items.map((x) => x.text).join(), b.items.map((x) => x.text).join());
  }
});

/** Текст и линии листа в пределах поля, кегль от 4,6, строки не наезжают. */
function proveritList(texts, imya, minNiz = 225) {
  let niz = 0;
  for (const t of texts) {
    assert.ok(t.size >= 4.6, `${imya}: мелко ${t.size} «${t.t}»`);
    assert.ok(t.y <= 282, `${imya}: ниже 282 – «${t.t}» ${t.y}`);
    const w = shirina(t.t, t.size, t.bold);
    const l = t.mid ? t.x - w / 2 : t.x;
    assert.ok(l >= 9 && l + w <= 201, `${imya}: за краем «${t.t}» ${l.toFixed(1)}–${(l + w).toFixed(1)}`);
    t.l = l;
    t.r = l + w;
    niz = Math.max(niz, t.y);
  }
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const [a, b] = [texts[i], texts[j]];
      const nalez = Math.min(a.r, b.r) - Math.max(a.l, b.l) > 0.6 && Math.abs(a.y - b.y) < 0.6 * Math.min(a.size, b.size);
      assert.ok(!nalez, `${imya}: наезд «${a.t}» и «${b.t}» на ${a.y}`);
    }
  }
  assert.ok(niz >= minNiz, `${imya}: полупустой лист, низ ${niz}`);
}

test('PDF генератора: все темы, 12–40 заданий, 2 и 3 столбика', () => {
  for (const k of KLASSY) {
    for (const t of TEMY[k]) {
      for (const skolko of [12, 20, 30, 40]) {
        const d = sgenerirovat({ klass: k, tema: t.id, skolko, seed: 55 + skolko, trudnost: 'trudnee' });
        for (const stolbikov of [2, 3]) {
          for (const otvety of [false, true]) {
            const pages = prim56ListyPdf(d, { imya: 'Оля', dataStr: '1 сентября', stolbikov, otvety });
            assert.ok(!/NaN|undefined|\[object/.test(JSON.stringify(pages)));
            pages.forEach((pg, i) => {
              for (const c of pg.filter((c) => c.d)) assert.ok(!/L[\d.]+ (28[3-9]|29\d)/.test(c.d), 'линия ниже 282');
              proveritList(pg.filter((c) => c.t).map((c) => ({ ...c, mid: !c.sleva, bold: !c.sleva || c.zhirno })), `${t.id} ${skolko}/${stolbikov}/${otvety} стр.${i + 1}`);
            });
          }
        }
      }
    }
  }
});

test('готовые листы: по 16 наборов, кегль, края, низ', () => {
  assert.deepEqual(Object.keys(NABORY), ['prim565', 'prim566']);
  for (const [key, nab] of Object.entries(NABORY)) {
    assert.equal(nab.id, key === 'prim565' ? 'primery-5-klass' : 'primery-6-klass');
    assert.equal(nab.LISTY.length, 16);
    for (const f of ['id', 'n', 't', 'alt']) assert.equal(new Set(nab.LISTY.map((x) => x[f])).size, 16, f);
    for (const l of nab.LISTY) {
      l.listy().forEach((svg, i) => {
        assert.ok(!/NaN|undefined|null|\[object/.test(svg));
        const texts = [...svg.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)].map((m) => {
          const a = Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map((x) => [x[1], x[2]]));
          return { t: m[2], x: Number(a.x), y: Number(a.y), size: Number(a['font-size']), mid: /middle/.test(m[1]), bold: /700/.test(m[1]) };
        }).filter((x) => x.t !== 'книжкой.рф');
        proveritList(texts, `${l.id} стр.${i + 1}`);
      });
    }
  }
});

test('тексты: по 12 правил и 8 вопросов без повторов, без длинного тире', () => {
  const vse = new Set();
  for (const k of KLASSY) {
    const t = TEKSTY[k];
    assert.equal(t.priemy.length, 12);
    assert.equal(t.voprosy.length, 8);
    for (const [v] of t.voprosy) { assert.ok(!vse.has(v)); vse.add(v); }
  }
  for (const rel of [
    '../site/js/engine/prim56.js',
    '../site/js/engine/prim56-temy.js',
    '../site/js/engine/prim56-teksty.js',
    '../site/js/prim56-stranica.js',
    '../scripts/lib/prim56-nabor.mjs',
  ]) {
    assert.ok(!readFileSync(new URL(rel, import.meta.url), 'utf8').includes('\u2014'), `длинное тире в ${rel}`);
  }
});

test('импорты prim56-stranica.js есть в движке', async () => {
  const src = readFileSync(new URL('../site/js/prim56-stranica.js', import.meta.url), 'utf8');
  const m = src.match(/import\s*\{([^}]+)\}\s*from\s*'\.\/engine\/prim56\.js'/);
  const eng = await import('../site/js/engine/prim56.js');
  for (const name of m[1].split(',').map((s) => s.trim()).filter(Boolean)) assert.ok(name in eng, name);
});
