import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { chislo, chislom, ravno, spisokChisel } from '../site/js/engine/schet.js';
import { TREUGOLNIK as T, TRAPECIYA as P, DRUGIE as F, OBRATNO as O } from '../site/js/engine/ploshchad.js';
import { resheniem, reshitKv } from '../site/js/engine/diskriminant.js';
import { razobratRyad } from '../site/js/engine/srednee.js';
import { perevesti, vid } from '../site/js/engine/sistemy.js';
import { vidTreugolnika } from '../site/js/engine/pifagor.js';
import { krug } from '../site/js/engine/okruzhnost.js';
import { resheto, vPromezhutke } from '../site/js/engine/prostye.js';
import { tablica, sravnitVyrazheniya } from '../site/js/engine/istinnost.js';

const d = (...a) => a.map(chislo);
const schet = (s, ...a) => s.schet(...d(...a));
const blizko = (x, y) => assert.ok(Math.abs(x - y) <= 1e-12 * Math.abs(y), `${x} ≠ ${y}`);
const tekst = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('2. Площадь по углу – синус округляется только для пояснения', () => {
  for (const [s, k] of [[T.abu, 0.5], [P.dd, 0.5], [F.paru, 1]]) {
    for (const [a, u] of [[100, 20], [1000, 0.001], [7, 179.9]]) {
      const r = schet(s, a, a, u);
      blizko(r.chislo, k * a * a * Math.sin(u * Math.PI / 180));
      assert.ok(r.okrugleno);
    }
  }
  assert.equal(schet(T.abu, 1000, 1000, '0,001').slovom, '8,73');
});

test('3–5. Существование треугольника и ромба', () => {
  assert.match(schet(T.pr, 6, 1).oshibka, /равностороннего/);
  assert.ok(schet(T.pr, '10,3923', 1).oshibka);
  assert.ok(schet(T.pr, '10,39231', 1).chislo > 5);
  assert.equal(schet(T.R, 6, 8, 10, 5).chislo, 24);
  for (const R of ['5,1', '4,999999999999']) assert.match(schet(T.R, 6, 8, 10, R).oshibka, /Герона S = 24/);
  assert.ok(schet(F.rombh, 3, 5).oshibka);
  assert.deepEqual(schet(F.rombh, 3, 3).risunok[0], [[0, 0], [3, 0], [3, 3], [0, 3]]);
});

test('6–7, 9–10. Основания, подписи диагоналей и деление на дробь', () => {
  for (const [s, ...a] of [[P.abh, 4, 4, 3], [P.rb, 4, 4, 3], [P.abcd, 4, 4, 3, 3],
    [O.trapeciya.h, 12, 4, 4], [O.trapeciya.a, 12, 3, 4]]) assert.match(schet(s, ...a).oshibka, /параллелограмм/);
  assert.match(schet(P.rb, 6, 16, 13).shagi[0], /\(16 − 6\) : 2 = 5/);
  const [v, p] = schet(F.romb, 10, 6).risunok;
  assert.equal(v[p.vershiny.indexOf('d₁ = 10')][1], 3);
  assert.equal(v[p.vershiny.indexOf('d₂ = 6')][0], 5);
  for (const s of [...Object.values(O.treugolnik), O.trapeciya.m]) assert.match(schet(s, 1, '1/3').shagi[1], /: \(1\/3\)/);
  assert.match(schet(O.trapeciya.a, 1, '1/3', 1).shagi[1], /: \(1\/3\) − 1 = 5/);
});

test('8. Чертёж по диагоналям – длины, угол, параллельные основания', () => {
  for (const [a,b,u] of [[10,8,90], [7,13,30], [5,4,120]]) {
    const [A,B,C,D] = schet(P.dd, a,b,u).risunok[0];
    const [x,y] = [C[0]-A[0], C[1]-A[1]];
    const [p,q] = [D[0]-B[0], D[1]-B[1]];
    blizko(Math.hypot(x,y), a);
    blizko(Math.hypot(p,q), b);
    assert.ok(Math.abs((x*p+y*q)/(a*b)-Math.cos(u*Math.PI/180)) < 1e-12);
    assert.equal(A[1], B[1]); assert.equal(C[1], D[1]);
    assert.notEqual(B[0]-A[0], C[0]-D[0]);
  }
});

test('17–19. Нумерация при a < 0, устойчивость малого корня, скобки', () => {
  const { st } = resheniem(...d(-1,3,10));
  assert.equal(st.at(-1)[1], 'x₁ = 5; x₂ = −2');
  assert.match(st.at(-3)[1], /^x₁ = .* = 5$/);
  const irr = resheniem(...d(-1,0,2)).st;
  assert.equal(irr.at(-1)[1], 'x₁ = √2; x₂ = −√2');
  for (const b of [1e8,-1e8]) {
    const r = reshitKv(...d('0,000000000001',b,1e8));
    assert.equal(r.priblizhenno[b > 0 ? 1 : 0], b > 0 ? '−1' : '1');
  }
  assert.match(resheniem(...d(1,'0,0000003',0)).st[2][1], /\(3\/10\s000\s000\)²/);
});

test('28–30, 32. Весь ряд, отдельный минус и длинные дроби', () => {
  const ryad = (s) => razobratRyad(spisokChisel(s).chisla);
  assert.equal(chislom(ryad('0 '.repeat(200)+'201').srednee), 1);
  assert.equal(chislom(ryad('1;− 2').srednee), -0.5);
  assert.equal(chislom(ryad('1 / 3').srednee), 1/3);
  const p = resheto(10733).filter((n) => n >= 10007);
  assert.equal(p.length, 80);
  const r = ryad(p.map((n) => '1/'+n).join(' '));
  const m = p.reduce((s,n) => s+1/n, 0)/p.length;
  const v = p.reduce((s,n) => s+(1/n-m)**2, 0)/p.length;
  blizko(chislom(r.srednee), m); blizko(chislom(r.dispersiya), v); blizko(r.otklonenie, Math.sqrt(v));
  assert.doesNotMatch(ravno(r.dispersiya, 3), /NaN|Infinity|≈ 0$/);
});

test('37. Длинные конечные дроби и ограниченный вывод', () => {
  assert.equal(vid(perevesti('0,0001220703125',10,2).itog), '0,0000000000001');
  const t = '0,'+'1'.repeat(46);
  assert.equal(vid(perevesti(t,10,10).itog), t);
  assert.match(vid(perevesti('0,0001',10,2).itog), /…$/);
});

test('42. В квадрат возводится вся дробь', () => {
  assert.equal(vidTreugolnika(d('2/3','2/3','2/3')).zapis, '(2/3)² + (2/3)² = 8/9, а (2/3)² = 4/9');
});

test('47–48. Длина и площадь без подстановки округлённого радиуса', () => {
  const c = krug('C', chislo(10));
  assert.equal(c.S.t, '7,96');
  assert.match(c.shagi.at(-1), /C² : \(4π\).*10² : \(4 · 3,14\)/);
  for (const x of ['0,000001','0,000000000001']) {
    const r = krug('S', chislo(x));
    assert.ok(r.shagi[1].includes('√('+x+' : 3,14) ≈ '+r.r.t));
    assert.match(r.shagi.at(-1), /2√\(πS\)/);
    assert.notEqual(r.r.t,'0');
    blizko(chislom(r.tochnye.C),2*Math.sqrt(3.14*chislom(chislo(x))));
  }
});

test('58. Простые на стыке блоков и у верхней границы', () => {
  assert.deepEqual(vPromezhutke(1,70000,10000), resheto(70000));
  const p = vPromezhutke(999999980000,1e12,501);
  assert.equal(p.length,501);
  assert.equal(p[0],999999980011); assert.equal(p[500],999999994171);
});

test('75, 77, 82. Операции, пары скобок, пределы таблицы', () => {
  assert.match(tablica('AилиB').oshibka, /пробел/);
  assert.equal(tablica('А или B').edinic, 3);
  assert.equal(tablica('[A ∧ (B)]').edinic, 1);
  for (const s of ['(A]', '[A)', '1'+' '.repeat(3999)+'∧0', 'A'.repeat(201), '¬'.repeat(33)+'A', 'A'.repeat(34)]) assert.ok(tablica(s).oshibka, s);
  const mnogo = [...'ABCDEF'].map((x) => '¬'.repeat(11)+x).join('∨');
  assert.match(tablica(mnogo).oshibka, /64/);
  assert.equal(tablica(' '.repeat(199)+'1').edinic, 1);
  assert.ok(sravnitVyrazheniya('1','1'+' '.repeat(3999)+'∧0').oshibka);
});

// Для SVG не нужны ни запуск браузера, ни запись PDF.
test('17, 23, 59–60. Формулы и ключи в сгенерированных листах', async () => {
  const hook = registerHooks({resolve(s, ctx, next) {
    if (s === '@playwright/test') return {shortCircuit:true, url:'data:text/javascript,export const chromium=null'};
    if (s === 'pdf-lib') return {shortCircuit:true, url:new URL('../site/vendor/pdf-lib.esm.min.js',import.meta.url).href};
    return next(s,ctx);
  }});
  try {
    const { NABORY } = await import('../scripts/lib/shkola-listy.mjs');
    const { NABORY2 } = await import('../scripts/lib/shkola2-listy.mjs');
    const listy = Object.values({...NABORY, ...NABORY2}).flatMap((q) => q.LISTY);
    for (const pack of listy) for (const page of pack.listy()) {
      for (const [,size,str] of page.matchAll(/<text [^>]*font-size="([\d.]+)"[^>]*>(.*?)<\/text>/g))
        assert.ok(+size >= (str === 'книжкой.рф' ? 3.4 : 4.4), pack.id+' – '+str);
    }
    const list = (id, i = 0) => listy.find((q) => q.id === id).listy()[i].replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
    const korni = list('diskriminant-srednie',1);
    assert.match(korni,/x₁ = 5; x₂ = −2/); assert.match(korni,/x₁ = 3; x₂ = 0,5/);
    assert.match(list('diskriminant-pamyatka'),/a ≠ 0.*D ≥ 0.*√D\) : \(2a\)/);
    assert.equal(list('prostye-chisla-vzaimno-prostye',1).match(/общий делитель только 1/g).length,7);
    assert.match(list('prostye-chisla-resheto'),/составные кратные 11 до 100/);
  } finally { hook.deregister(); }
});
