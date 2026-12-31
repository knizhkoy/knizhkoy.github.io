// Ответы самостоятельных работ 7–8 классов: независимый решатель считает ответ только по тексту условия
// и проверяет числовые равенства в разборе.
import test from 'node:test';
import assert from 'node:assert/strict';
import { poluchitTemy, sobratRabotu, proveritZadanie } from '../site/js/engine/smk78.js';

const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
const norm = (s) => String(s).replace(/(\d)\u00a0(?=\d{3})/g, '$1').replace(/\u00a0/g, ' ').replace(/−/g, '-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => `^(${[...m].map((c) => SUP[c]).join('')})`);
/** Значение арифметического выражения; переменные из env. */
const KESH = new Map();
function ev(e, env = {}) {
  const klyuch = e + '|' + Object.keys(env).join();
  if (!KESH.has(klyuch)) KESH.set(klyuch, sobr(e, Object.keys(env)));
  return KESH.get(klyuch)(Math.sqrt, ...Object.values(env));
}
function sobr(e, keys) {
  let s = norm(e).replace(/°/g, '').replace(/·/g, '*').replace(/:/g, '/').replace(/√\(/g, 'R(').replace(/√(\d+)/g, 'R($1)').replace(/(\d),(\d)/g, '$1.$2');
  s = s.replace(/(\d|\))\s*(?=[a-z(R])/g, '$1*').replace(/([xyab])\s*(?=[xyab(])/g, '$1*').replace(/\^/g, '**');
  s = s.replace(/-\s*(\d+)\*\*/g, '-1*$1**');
  return Function('R', ...keys, `return (${s});`);
}
const ints = (q) => (norm(q).replace(/\^\(-?\d+\)/g, '').match(/-?\d+/g) || []).map(Number);
const after = (q, re) => { const m = re.exec(norm(q)); assert.ok(m, `не разобрано: ${re} в «${q}»`); return m.slice(1); };
const linSolve = (eqn) => { const [l, r] = norm(eqn).split('='); const f = (x) => ev(l, { x }) - ev(r, { x }); const a = f(1) - f(0); assert.ok(Math.abs(a) > 1e-9, 'нет единственного корня'); return -f(0) / a; };
const quadRoots = (eqn) => { const [l, r] = norm(eqn).split('='); const f = (x) => ev(l, { x }) - ev(r, { x }); const c = f(0); const a = (f(1) + f(-1)) / 2 - c; const b = (f(1) - f(-1)) / 2; const D = b * b - 4 * a * c; assert.ok(D >= 0); return { a, b, c, D, x: [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)] }; };
const root1 = (eqn) => { const [l, r] = norm(eqn).split('='); for (let x = -100; x <= 100; x += 1) { if (Math.abs(ev(l, { x }) - ev(r, { x })) < 1e-9) return x; } throw new Error(`нет целого корня ${eqn}`); };
const eqIn = (q) => after(q, /(?:уравнение|уравнения) (.+?)(?:\.(?: |$)| равен)/)[0];
const tri = (a, b, c) => assert.ok(a + b > c && a + c > b && b + c > a, `не треугольник ${a} ${b} ${c}`);

const S7 = {
  vyrazheniya: [
    (q) => ev(after(q, /выражения (.+)\.$/)[0]),
    (q) => { const [e, x] = after(q, /выражения (.+) при x = (-?\d+)/); return ev(e, { x: +x }); },
    (q) => ev(after(q, /выражения (.+)\.$/)[0]),
    (q) => { const [n, p, k, r] = after(q, /купила (\d+) тетрад\S+ по (\d+) руб\. и (\d+) ручки по (\d+)/).map(Number); return n * p + k * r; },
  ],
  'lin-uravneniya': [0, 1, 2, 3].map(() => (q) => linSolve(eqIn(q))),
  'zadachi-uravnenie': [
    (q) => { const [s, d] = ints(q); assert.equal((s - d) % 2, 0); return (s - d) / 2; },
    (q) => { const [k, s] = ints(q); return s / (k + 1); },
    (q) => { const [P, b, k] = ints(q); const x = (P - b) / (k + 2); tri(x, x + b, k * x); return x; },
    (q) => { const [d, t, v] = ints(q); assert.notEqual(d / t - v, v); assert.ok(d / t - v >= 3 && d / t - v <= 7); return d / t - v; },
  ],
  stepen: [0, 1, 2, 3].map(() => (q) => ev(after(q, /(?:степени|выражения|Вычислите:) (.+)\.$/)[0])),
  odnochleny: [
    (q) => { const [a, b] = after(q, /одночленов (\d+)x(?:\^\(\d\))? и (\d+)x/); return a * b; },
    (q) => { const [a, b] = after(q, /a(\^\(\d\))?b(\^\(\d\))?\.$/); return [a, b].reduce((s, t) => s + (t ? +t.match(/\d/)[0] : 1), 0); },
    (q) => { const [k, p] = after(q, /одночлена \((\d+)x(?:\^\(\d\))?\)\^\((\d)\)/); return k ** p; },
    (q) => { const [k, x, y] = after(q, /одночлена (\d+)x\^\(2\)y при x = (\d+), y = (\d+)/).map(Number); return k * x * x * y; },
  ],
  mnogochleny: [
    (q) => { const [e, x] = after(q, /выражении (.+) и найдите его значение при x = (\d+)/); return ev(e, { x: +x }); },
    (q) => { const [e, x] = after(q, /выражение (.+) и вычислите его значение при x = (\d+)/); return ev(e, { x: +x }); },
    (q) => { const [e, x] = after(q, /скобки (.+) и найдите значение при x = (\d+)/); return ev(e, { x: +x }); },
    (q) => ev(after(q, /многочлена (.+)\.$/)[0], { x: 0 }),
  ],
  vynesenie: [
    (q) => ev(after(q, /вычислите: (.+)\.$/)[0]),
    (q) => Math.max(...quadRoots(eqIn(q)).x),
    (q) => { const [e, x, y] = after(q, /выражения (.+) при x = (\d+), y = (\d+)/); return ev(e, { x: +x, y: +y }); },
    (q) => ev(after(q, /вычислите: (.+)\.$/)[0]),
  ],
  fsu: [
    (q) => ev(after(q, /суммы: (.+)\.$/)[0]),
    (q) => ev(after(q, /разности: (.+)\.$/)[0]),
    (q) => ev(after(q, /квадратов: (.+)\.$/)[0]),
    (q) => { const [e, x] = after(q, /выражения (.+) при x = (\d+)/); return ev(e, { x: +x }); },
  ],
  razlozhenie: [
    (q) => Math.max(...quadRoots(eqIn(q)).x),
    (q) => { const r = quadRoots(eqIn(q)); assert.equal(r.D, 0); return r.x[0]; },
    (q) => { const [e, x] = after(q, /выражения (.+) при x = (\d+)/); return ev(e, { x: +x }); },
    (q) => { const [e, x] = after(q, /выражения (.+) при x = (\d+)/); return ev(e, { x: +x }); },
  ],
  'lin-funkciya': [
    (q) => { const [e, x] = after(q, /функции y = (.+) найдите значение y при x = (-?\d+)/); return ev(e, { x: +x }); },
    (q) => { const [e, y] = after(q, /функция y = (.+) принимает значение (-?\d+)/); return linSolve(`${e} = ${y}`); },
    (q) => ev(after(q, /функции y = (.+) с осью/)[0], { x: 0 }),
    (q) => { const [k, x, y] = after(q, /y = (\d+)x \+ b проходит через точку \((-?\d+); (-?\d+)\)/).map(Number); return y - k * x; },
  ],
  sistemy: [0, 1, 2, 3].map((n) => (q) => {
    const [e1, e2] = n === 0 || n === 1 || n === 2 ? after(q, /уравнений: (.+?) и (.+?)\. Ответ/) : after(q, /системы: (.+?) и (.+?)\.$/);
    for (let x = -50; x <= 30; x += 1) for (let y = -10; y <= 40; y += 1) {
      if ([e1, e2].every((e) => { const [l, r] = e.split('='); return ev(l, { x, y }) === ev(r, { x, y }); })) return n === 3 ? x + y : [x, y];
    }
    throw new Error(`нет решения ${q}`);
  }),
  'smezhnye-ugly': [
    (q) => 180 - ints(q)[0],
    (q) => ints(q)[0],
    (q) => ints(q)[0] / 2,
    (q) => (180 - ints(q)[0]) / 2,
  ],
  'ravenstvo-treug': [
    (q) => { const [a, b, c] = ints(q); tri(a, b, c); return a + b + c; },
    (q) => { const [a, e] = ints(q); assert.ok(a + e < 180); return e; },
    (q) => { const [a, b, P] = ints(q); tri(a, b, P - a - b); return P - a - b; },
    (q) => { const [ab, cd, ac] = ints(q); tri(ab / 2, cd / 2, ac); return ab / 2 + cd / 2 + ac; },
  ],
  ravnobedrennyy: [
    (q) => { const [b, o] = ints(q); tri(b, b, o); return 2 * b + o; },
    (q) => 180 - 2 * ints(q)[0],
    (q) => (180 - ints(q)[0]) / 2,
    (q) => { const [P, o] = ints(q); const b = (P - o) / 2; tri(b, b, o); return b; },
  ],
  parallelnye: [
    (q) => ints(q)[0],
    (q) => ints(q)[0],
    (q) => 180 - ints(q)[0],
    (q) => { const [a, b] = ints(q); return 180 - a - b; },
  ],
  'summa-uglov': [
    (q) => { const [a, b] = ints(q); assert.ok(a + b < 180); return 180 - a - b; },
    (q) => { const [a, b] = ints(q); assert.ok(a + b < 180); return a + b; },
    (q) => { const [a, b] = ints(q); assert.ok(a + b < 180); return 180 - a - b; },
    (q) => 90 - ints(q)[0],
  ],
  'pryamoug-treug': [
    (q) => 90 - ints(q)[0],
    (q) => { const [ang, k] = ints(q); assert.equal(ang, 30); return 2 * k; },
    (q) => { const [c, ang] = ints(q); assert.equal(ang, 30); return c / 2; },
    (q) => ints(q)[0] / 2,
  ],
};
const gip = (a, b) => Math.sqrt(a * a + b * b);
const S8 = {
  'sokr-drobey': [
    (q) => { const [a, b] = after(q, /дробь (\d+)\/(\d+)/).map(Number); return a / b; },
    (q) => { const [a, b] = after(q, /дробь \((\d+)x\)\/\((\d+)x\)/).map(Number); return a / b; },
    (q) => { const [n, d, x] = after(q, /дробь \((.+?)\)\/\((.+?)\) и найдите её значение при x = (\d+)/); assert.notEqual(ev(d, { x: +x }), 0, 'деление на нуль'); return ev(n, { x: +x }) / ev(d, { x: +x }); },
    (q) => { const [n, d] = after(q, /дробь \((.+?)\)\/\((.+?)\) при/); const v = (x) => ev(n, { x }) / ev(d, { x }); assert.equal(v(11), v(17)); return v(11); },
  ],
  'slozh-drobey': [
    (q) => ev(after(q, /сумму: (.+?)\. Ответ/)[0]),
    (q) => ev(after(q, /разность: (.+)\.$/)[0]),
    (q) => { const [e, x] = after(q, /выражение (.+) и вычислите при x = (\d+)/); return ev(e, { x: +x }); },
    (q) => { const [e, x] = after(q, /выражения (.+) при x = (\d+)/); return ev(e, { x: +x }); },
  ],
  'umn-drobey': [
    (q) => { const [a, b, c, d] = after(q, /(\d+)\/(\d+) · (\d+)\/(\d+)/).map(Number); return (a / b) * (c / d); },
    (q) => { const [a, b, c, d] = after(q, /(\d+)\/(\d+) : (\d+)\/(\d+)/).map(Number); return a / b / (c / d); },
    (q) => { const [k, a, b, m, x] = after(q, /(\d+)x\/(\d+) · (\d+)\/(\d+) и найдите его значение при x = (\d+)/).map(Number); return ((k * x) / a) * (b / m); },
    (q) => { const [e, x] = after(q, /выражения (.+) при x = (\d+)/); return ev(e, { x: +x }); },
  ],
  koren: [
    (q) => ev(after(q, /корня (.+)\.$/)[0]),
    (q) => ev(after(q, /Вычислите (.+)\.$/)[0]),
    (q) => Math.max(...quadRoots(eqIn(q)).x),
    (q) => ev(after(q, /выражения (.+)\.$/)[0]),
  ],
  'svoystva-korney': [0, 1, 2, 3].map((n) => (q) => ev(after(q, [/произведения: (.+)\.$/, /выражения (.+)\.$/, /выражения (.+)\.$/, /Вычислите (.+)\.$/][n])[0])),
  'kv-uravneniya': [
    (q) => Math.max(...quadRoots(eqIn(q)).x),
    (q) => quadRoots(eqIn(q)).D,
    (q) => { const r = quadRoots(eqIn(q)); assert.ok(r.D > 0, 'один корень'); return Math.max(...r.x); },
    (q) => { const r = quadRoots(eqIn(q)); assert.ok(r.D > 0, 'один корень'); return r.x[0] + r.x[1]; },
  ],
  vieta: [
    (q) => { const r = quadRoots(eqIn(q)); assert.ok(r.D > 0); return r.x[0] + r.x[1]; },
    (q) => { const r = quadRoots(eqIn(q)); assert.ok(r.D > 0); return r.x[0] * r.x[1]; },
    (q) => { const [e, k] = after(q, /уравнения (.+?) равен (\d+)/); const r = quadRoots(e); assert.ok(r.x.includes(+k)); return r.x[0] + r.x[1] - k; },
    (q) => { const r = quadRoots(eqIn(q)); return r.x[0] + r.x[1] + r.x[0] * r.x[1]; },
  ],
  'drob-uravneniya': [0, 1, 2, 3].map(() => (q) => root1(after(q, /уравнение (.+)\.$/)[0])),
  neravenstva: [
    (q) => ints(q)[0] + 1,
    (q) => { const [a, r] = after(q, /неравенства (\d+)x ≤ (\d+)/).map(Number); return Math.floor(r / a); },
    (q) => { const [a, b] = ints(q); return b - a - 1; },
    (q) => { const [l, r] = after(q, /неравенства (.+) > (-?\d+)/); for (let x = -100; x < 100; x += 1) if (ev(l, { x }) > +r) return x; return NaN; },
  ],
  'stepen-cel': [0, 1, 2, 3].map(() => (q) => ev(after(q, /(?:выражения|Вычислите:) (.+?)\.(?: Ответ|$)/)[0])),
  parallelogramm: [
    (q) => { const [a, b] = ints(q); return 2 * (a + b); },
    (q) => 180 - ints(q)[0],
    (q) => 4 * ints(q)[0],
    (q) => ints(q)[0] / 2,
  ],
  trapeciya: [
    (q) => { const [a, b] = ints(q); return (a + b) / 2; },
    (q) => 180 - ints(q)[0],
    (q) => { const [a, b, c] = ints(q); assert.ok(2 * c > Math.abs(b - a)); return a + b + 2 * c; },
    (q) => { const [a, b, h] = ints(q); return ((a + b) / 2) * h; },
  ],
  ploshchadi: [
    (q) => { const [a, h] = ints(q); return a * h; },
    (q) => { const [a, h] = ints(q); return (a * h) / 2; },
    (q) => { const [a, h] = ints(q); return (a * h) / 2; },
    (q) => 4 * Math.sqrt(ints(q.replace('см²', ''))[0]),
  ],
  pifagor: [
    (q) => { const [a, b] = ints(q); return gip(a, b); },
    (q) => { const [c, a] = ints(q); return Math.sqrt(c * c - a * a); },
    (q) => { const [a, b] = ints(q); return gip(a, b); },
    (q) => { const [c, a] = ints(q); return c + a + Math.sqrt(c * c - a * a); },
  ],
  podobie: [
    (q) => { const [k, a] = ints(q); return k * a; },
    (q) => { const [p, k] = ints(q); return p * k; },
    (q) => { const [k, s] = ints(q.replace('см²', '')); return s * k * k; },
    (q) => { const [one, k, s] = ints(q.replace('см²', '')); assert.equal(one, 1); return s / k / k; },
  ],
  'srednyaya-liniya': [
    (q) => ints(q)[0] / 2,
    (q) => ints(q)[0] * 2,
    (q) => { const [a, b] = ints(q); return (a + b) / 2; },
    (q) => ints(q)[0] / 2,
  ],
  'sin-cos-tg': [
    (q) => { const [a, c] = ints(q); assert.ok(Number.isInteger(Math.sqrt(c * c - a * a))); return a / c; },
    (q) => { const [a, c] = ints(q); assert.ok(Number.isInteger(Math.sqrt(c * c - a * a))); return a / c; },
    (q) => { const [a, b] = ints(q); return a / b; },
    (q) => { const [c, one, two] = ints(q); return (c * one) / two; },
  ],
  'vpisannye-ugly': [
    (q) => ints(q)[0] / 2,
    (q) => ints(q)[0] * 2,
    (q) => ints(q)[0] / 2,
    (q) => 90 - ints(q)[0],
  ],
};

/** Числовые равенства внутри разбора должны быть верными. */
let ravenstv = 0;
function proveritRazbor(z, gde) {
  const s = norm(z.razbor).replace(/(x = -?\d+|на \d+):/g, '$1 ;').replace(/, /g, ' ; ');
  for (const m of s.matchAll(/(?<![A-Za-zа-яё₁₂_^)])((?:[\d√(\-][\d\s√()+\-*·:/^,.°]*)(?:=\s*[\d√(\-±][\d\s√()+\-·:/^,°]*)+)/g)) {
    const whole = m[1];
    const before = s.slice(0, m.index);
    const tail = s.slice(m.index + whole.length);
    const parts = whole.split('=').map((t) => t.trim().replace(/[.,]+$/, ''));
    const vals = parts.map((t) => { if (/±/.test(t) || !/\d/.test(t)) return null; try { return ev(t); } catch { return null; } });
    for (let i = 1; i < parts.length; i += 1) {
      if (vals[i] === null || vals[i - 1] === null) continue;
      if (i === 1 && /[A-Za-z²)₁₂]\s*[·+\-]?\s*$/.test(before)) continue;
      if (i === parts.length - 1 && /^[a-z(]/i.test(tail)) continue;
      ravenstv += 1;
      assert.ok(Math.abs(vals[i] - vals[i - 1]) < 1e-9, `${gde}: в разборе ${parts[i - 1]} ≠ ${parts[i]} («${z.razbor}»)`);
    }
  }
}

test('ответы совпадают с пересчётом по условию, равенства в разборах верны', () => {
  for (const [klass, S] of [[7, S7], [8, S8]]) {
    for (const t of poluchitTemy(klass)) {
      for (let p = 1; p <= 60; p += 1) {
        const rab = sobratRabotu({ klass, temaId: t.id, variantov: 4, partiya: p });
        for (let i = 0; i < 4; i += 1) assert.equal(new Set(rab.varianty.map((x) => x.zadaniya[i].vopros)).size, 4, `${klass} ${t.id} #${i + 1}: повтор в вариантах`);
        for (const v of rab.varianty) v.zadaniya.forEach((z, i) => {
          const gde = `${klass} ${t.id} #${i + 1}`;
          const exp = S[t.id][i](z.vopros);
          if (typeof exp === 'string') assert.equal(z.otvet, exp, gde);
          else if (Array.isArray(exp)) { assert.deepEqual(z.v, exp, gde); assert.equal(norm(z.otvet), exp.join('; '), gde); } else {
            assert.ok(Math.abs(z.v[0] / z.v[1] - exp) < 1e-9, `${gde}: ответ ${z.otvet}, по условию ${exp}: «${z.vopros}»`);
            const o = norm(z.otvet).replace(/^(-)?(\d+) (\d+)\/(\d+)$/, '$1($2+$3/$4)');
            assert.ok(Math.abs(ev(o) - exp) < 1e-9, `${gde}: текст ответа ${z.otvet}`);
          }
          assert.ok(proveritZadanie(z, z.otvet), gde);
          proveritRazbor(z, gde);
        });
      }
    }
  }
});
