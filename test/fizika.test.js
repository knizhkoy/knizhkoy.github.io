import test from 'node:test';
import assert from 'node:assert/strict';
import { DOP, FORMULY, chislom, html, mozhno, obrazec, prochitat, prosto, reshit, strokoy, verno, vid, zadacha } from '../site/js/engine/fizika.js';

const F = (id) => FORMULY.find((q) => q.id === id);
test('каждая формула решается в обе стороны', () => {
  assert(FORMULY.length >= 55); assert.equal(new Set(FORMULY.map((q) => q.id)).size, FORMULY.length);
  for (const q of FORMULY) {
    const d = obrazec(q);
    for (const b of mozhno(q)) {
      const zh = prochitat(d[b]).x; const { y, shagi, otvet } = reshit(q, b, d); assert(Math.abs(y - zh) <= 0.006 * Math.abs(zh) + 1e-300, `${q.id} ${b}: ${y} и ${zh}`);
      const t = [strokoy(q, b), html(q, b), otvet, ...shagi].join(' '); assert(!/undefined|NaN|\[object/.test(t), t); assert(!strokoy(q, b).split(/[ ()√²]/).includes(prosto(b)), `${q.id}: ${b} осталась справа`);
    }
    for (const [b, o] of Object.entries(q.bukvy)) assert(o.im, `${q.id} ${b}`);
  }
  for (const d of DOP) assert(F(d.posle), d.n);
});
test('запись формул', () => {
  assert.equal(strokoy(F('plotnost')), 'm / V'); assert.equal(strokoy(F('plotnost'), 'V'), 'm / ρ'); assert.equal(strokoy(F('kineticheskaya'), 'v'), '√(2 · Eк / m)'); assert.equal(strokoy(F('zhidkost'), 'h'), 'p / (ρ · g)');
  assert.equal(strokoy(F('uskorenie')), '(v − v₀) / t'); assert.equal(strokoy(F('linza'), 'F'), '1 / D'); assert.equal(strokoy(F('kpd')), 'Aп / Aз · 100%'); assert.equal(strokoy(F('put-uskorenie'), 'a'), '2 · (S − v₀ · t) / t²');
  assert.match(html(F('tyazhest'), 'm'), /F<sub>т<\/sub>/); assert.throws(() => vid(F('om'), 'x')); assert.throws(() => vid(F('put-uskorenie'), 't'));
});
test('числа и единицы', () => {
  for (const [t, ed, x] of [['36 км/ч', 'м/с', 10], ['200 г', 'кг', 0.2], ['7,8 г/см3', 'кг/м³', 7800], ['5 кПа', 'Па', 5000], ['2 л', 'м³', 0.002], ['50 см^2', 'м²', 0.005], ['3·10^8', 'м/с', 3e8], ['1,5·10⁵', 'Па', 1.5e5], ['6,63·10⁻³⁴', 'Дж·с', 6.63e-34], ['2e3', 'Н', 2000], ['1 200', 'Дж', 1200], ['−5', 'м/с²', -5], ['10 м/с²', 'Н/кг', 10], ['20 мА', 'А', 0.02], ['4', '', 4]]) assert(Math.abs(prochitat(t, ed).x - x) < 1e-9 * Math.abs(x), t);
  for (const [t, ed] of [['', 'м'], ['abc', 'м'], ['5 кг', 'м'], ['5 %', 'м'], ['1e99', 'м']]) assert.throws(() => prochitat(t, ed), undefined, t);
  assert.deepEqual([12500, 0.025, 0, -5, 6.67e-11, 3e8, 1200, 2.0070899, 0.001].map(chislom), ['12 500', '0,025', '0', '−5', '6,67·10⁻¹¹', '3·10⁸', '1200', '2,007', '0,001']);
});
test('решение: перевод, вывод, подстановка, ошибки', () => {
  const r = reshit(F('skorost'), 't', { v: '36 км/ч', S: '2 км' }); assert.equal(r.otvet, 't = 200 с'); assert.match(r.shagi.join(' '), /v = 36 км\/ч = 10 м\/с.*выражаем t = S \/ v.*t = 2000 \/ 10 = 200 с/);
  assert.match(reshit(F('uskorenie'), 'a', { v: '0', v_0: '20', t: '4' }).otvet, /−5/); assert.throws(() => reshit(F('skorost'), 'v', { S: '5', t: '0' }), /ноль/); assert.throws(() => reshit(F('skorost'), 'v', { S: '', t: '1' }), /S \(путь\)/); assert.throws(() => reshit(F('kineticheskaya'), 'v', { E_к: '-5', m: '1' }), /корнем/);
});
test('задачи: числа удобные, свой ответ принимается', () => {
  let n = 7; const rnd = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  for (const k of [7, 8, 9]) for (let i = 0; i < 200; i++) { const q = zadacha(rnd, k); assert.equal(q.F.klass, k); assert(verno(q.otvet.replace(/^.*= /, ''), q.y, q.ed), q.otvet); assert(!verno(String(q.y * 1.5), q.y, q.ed)); assert(q.tekst.length < 90 && !/undefined|–$/.test(q.tekst), q.tekst); }
});
