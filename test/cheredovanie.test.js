import test from 'node:test';
import assert from 'node:assert/strict';
import { GRUPPY, ISKL, nabor, nayti, NE_CHER, PREDLOZHENIYA, RYADY, slovo, spisok, zadanie, ZADANIYA } from '../site/js/engine/cheredovanie.js';
import { korenHtml, slovoHtml } from '../site/js/cheredovanie-stranica.js';

const chistoe = (w) => w.split(' ').find((q) => /[А-ЯЁ]/.test(q)).replace(/^жук-/, '').replace(/[.,]/g, '');
const verno = (w, id) => { const s = slovo(chistoe(w)); for (const z of [s.slovo, `${s.slovo.slice(0, s.i)}_${s.slovo.slice(s.i + 1)}`]) { const o = nayti(z); assert.equal(o.g?.id, id, w); assert.equal(o.bukva, s.bukva, w); assert.equal(o.i, s.i, w); } };

test('словарь: корень и буква определяются по правилу', () => {
  for (const g of GRUPPY) { for (const w of spisok(g)) verno(w, g.id); for (const w of (g.udar ?? '').split(' ').filter(Boolean)) verno(w, g.id); }
  assert.ok(GRUPPY.flatMap(spisok).length >= 240);
});
test('исключения', () => { for (const [, b, w, id] of ISKL) { const o = nayti(slovo(w).slovo); assert.equal(o.vid, 'iskl', w); assert.equal(o.bukva, b, w); assert.equal(o.g.id, id, w); } });
test('предложения, ряды и проверяемые гласные', () => {
  for (const [f] of PREDLOZHENIYA) for (const w of f.replace('.', '').split(' ').filter((q) => /.[А-ЯЁ]/.test(q))) assert.equal(nayti(slovo(w).slovo).bukva, slovo(w).bukva, w);
  for (const [A, k] of RYADY) { const B = A.map((w) => slovo(w).bukva); assert.equal(B.filter((x) => x === B[k]).length, 1, A.join()); assert.equal(new Set(B).size, 2, A.join()); }
  for (const [f] of NE_CHER) assert.ok(nayti(f).ne, f);
});
test('ошибки во вводе и похожие слова', () => {
  for (const [a, b] of [['прилогать', 'прилагать'], ['собирём', 'соберём'], ['ростение', 'растение'], ['сочитание', 'сочетание'], ['загарать', 'загорать'], ['выравнять', 'выровнять'], ['вскачить', 'вскочить'], ['зоревать', 'заревать'], ['протёр', 'протёр'], ['зажёг', 'зажёг'], ['запер', 'запер']]) assert.equal(nayti(a).slovo, b);
  for (const w of ['коса', 'замок', 'влага', 'творог', 'берег', 'дерево', 'растаял', 'опера', 'горе', 'прилегать', 'намекать', 'запрос', 'учитель', 'ветер', 'клоун']) assert.ok(nayti(w).net, w);
  for (const w of ['', 'abc', 'а'.repeat(80)]) assert.ok(nayti(w).oshibka, w);
});
test('задания: один верный ответ и пояснение', () => {
  for (const [u] of ZADANIYA) for (let k = 0; k < 200; k++) { const q = zadanie(u); assert.ok(q.n >= 0 && q.n < q.v.length && q.pochemu && q.fraza.includes('_'), JSON.stringify(q)); }
  assert.equal(new Set(nabor('0', 10).map((q) => q.fraza)).size, 10);
});
test('ответ страницы', () => {
  assert.match(slovoHtml('прилогать'), /Здесь нужна буква А/); assert.match(slovoHtml('к..саться'), /суффикс -а-/); assert.match(slovoHtml('примерять'), /не чередование/);
  for (const g of GRUPPY) assert.ok(korenHtml(g.id).length > 80);
});
