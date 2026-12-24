import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { kartinka, kray, liniiSgiba, model, naList, ploshchad, pryam } from '../scripts/lib/skladki.mjs';
import * as konverty from '../scripts/lib/konverty.mjs';
import { MODELI, NABOR, listRaskraski, mod, shablon } from '../scripts/lib/samoletiki-listy.mjs';
import * as KOR from '../scripts/lib/korabliki-listy.mjs';
import { RASKRASKI } from '../scripts/lib/korabliki-raskraski.mjs';
import * as ORI from '../scripts/lib/origami-listy.mjs';
import * as LYA from '../scripts/lib/lyagushka-listy.mjs';
import { LYAGUSHKI, mod as lyagushka, vid as vidLyagushki } from '../scripts/lib/lyagushka-okraski.mjs';
import { FIGURKI, mod as figura, vid } from '../scripts/lib/origami-okraski.mjs';

const vsya = (st) => st.reduce((s, q) => s + ploshchad(q.p), 0);

test('сгиб не теряет бумагу и переворачивает сторону', () => {
  const m = model(pryam(210, 297));
  m.tiho({ l: [[0, 200], [210, 200]], t: [100, 290] }, { l: [[0, 60], [60, 0]], t: [1, 1] }, { l: [[105, 0], [105, 297]], t: [200, 100], kak: 'ot' });
  assert.ok(Math.abs(vsya(m.st) - 210 * 297) < 0.01, String(vsya(m.st)));
  assert.ok(m.st.some((q) => q.lic) && m.st.some((q) => !q.lic));
});
test('сгиб мимо бумаги — ошибка, а не пустой шаг', () => assert.throws(() => model(pryam(100, 100)).tiho({ l: [[0, 200], [9, 200]], t: [5, 300] })));

// Размер в подписи «Готово: 21 на 13 сантиметров» должен совпасть с тем, что вышло из сгибов
for (const [name, mod] of Object.entries(konverty).filter(([, q]) => typeof q === 'function' && q.length === 0)) test(`${name}: размер готового такой, как написано, каждая картинка рисуется`, () => {
  const { shagi } = mod(); const [, a, b] = shagi.at(-1).tekst.match(/(\d+) на (\d+) сантиметров/);
  const [x1, y1, x2, y2] = kray(shagi.at(-1).st);
  assert.ok(Math.abs((x2 - x1) / 10 - a) < 0.6 && Math.abs((y2 - y1) / 10 - b) < 0.6, `${name}: ${x2 - x1} × ${y2 - y1}`);
  for (const s of shagi) for (const m of ['cvet', 'chb']) { const svg = kartinka(s, { m }); assert.ok(svg.length > 100 && !/NaN|undefined|Infinity/.test(svg), `${name}: ${s.tekst}`); }
});

for (const [id, { bok }] of Object.entries(MODELI)) test(`самолётик ${id}: лист цел, сгибы одинаковы слева и справа, рисунок без дыр`, () => {
  const m = mod(id); const w = bok ? 297 : 210;
  for (const s of m.shagi) for (const r of ['cvet', 'chb']) assert.ok(!/NaN|undefined|Infinity/.test(kartinka(s, { m: r })), s.tekst);
  // каждой линии сгиба слева отвечает такая же справа: иначе самолётик полетит вбок
  const linii = liniiSgiba(m).map(({ a, b }) => [a, b].map((q) => q.map((v) => Math.round(v * 10) / 10)).sort((p, q) => p[0] - q[0] || p[1] - q[1])); const pohozhi = (p, q) => p.every((v, i) => Math.hypot(v[0] - q[i][0], v[1] - q[i][1]) < 0.6);
  for (const l of linii) { const z = l.map(([x, y]) => [w - x, y]).sort((p, q) => p[0] - q[0] || p[1] - q[1]); assert.ok(linii.some((q) => pohozhi(q, z) || pohozhi([q[1], q[0]], z)), `${id}: нет пары для ${JSON.stringify(l)}`); }
  assert.ok(!/NaN|undefined|Infinity/.test(shablon(id)));
  if (!m.samolyot) return;
  const kuski = m.samolyot.st.map((q) => q.p.map(naList(q).v)); assert.ok(Math.abs(kuski.reduce((s, p) => s + ploshchad(p), 0) - 210 * 297) < 0.1); assert.ok(kuski.flat().every(([x, y]) => x > -0.01 && x < 210.01 && y > -0.01 && y < 297.01));
  for (const [r] of NABOR[id]) for (const c of ['cvet', 'chb']) assert.ok(!/NaN|undefined|Infinity/.test(listRaskraski(id, r, c).join('')), r);
});

for (const id of Object.keys(KOR.MODELI)) test(`кораблики, ${id}: лист цел на каждом шаге, картинки рисуются`, () => {
  for (const s of KOR.mod(id).shagi) { if (id !== 'parusnik') assert.ok(Math.abs(vsya(s.st) - 210 * 297) < 0.1, `${s.tekst}: ${vsya(s.st)}`); for (const r of ['cvet', 'chb']) assert.ok(!/NaN|undefined|Infinity/.test(kartinka(s, { m: r })), s.tekst); }
  assert.ok(!/NaN|undefined|Infinity/.test(KOR.shablon(id)));
});
test('кораблик: борт печатается там, где он окажется снаружи', () => {
  const { st } = KOR.mod('klassika').shagi.at(-2); const [x1, y1, x2, y2] = kray(st); const c = (x1 + x2) / 2;
  // верхний слой слева и справа: лицо листа, полоса между 43,5 и 96 мм от короткого края
  for (const verh of [st.findLast((q) => q.p.every(([x]) => x < c + 0.1)), st.findLast((q) => q.p.every(([x]) => x > c - 0.1)), st.find((q) => q.p.every(([x]) => x < c + 0.1)), st.find((q) => q.p.every(([x]) => x > c - 0.1))]) {
    assert.ok(Math.abs(ploshchad(verh.p) - ((x2 - x1) * (y2 - y1)) / 4) < 0.1); for (const [, y] of verh.p.map(naList(verh).v)) { const ot = Math.min(y, 297 - y); assert.ok(ot > 43.4 && ot < 96.1, String(ot)); }
  }
  for (const id of Object.keys(RASKRASKI)) for (const m of ['cvet', 'chb']) assert.ok(!/NaN|undefined|Infinity/.test(KOR.listKorablika(id, m).join('') + KOR.kartKorablika(id, m)), id);
});

for (const id of Object.keys(ORI.SHEMY)) test(`оригами, ${id}: квадрат цел на каждом шаге, картинки рисуются`, () => {
  const sh = ORI.shagi(id); const celyy = vsya(sh[0].st);
  assert.ok(Math.abs(Math.sqrt(celyy) - Math.round(Math.sqrt(celyy))) < 1e-6, String(celyy));
  for (const s of sh) { if (id !== 'tyulpan') assert.ok(Math.abs(vsya(s.st) - celyy) < 0.1, `${s.tekst}: ${vsya(s.st)}`); for (const r of ['cvet', 'chb']) assert.ok(!/NaN|undefined|Infinity/.test(kartinka(s, { m: r })), s.tekst); }
  assert.ok(!/NaN|undefined|Infinity/.test(ORI.shablon(id)));
});
test('оригами: у каждой фигурки рисуется и лист, и готовый вид', () => {
  for (const id of Object.keys(FIGURKI)) for (const m of ['cvet', 'chb']) assert.ok(!/NaN|undefined|Infinity/.test([].concat(ORI.listFigurki(id, m)).join('') + vid(id, m)), id);
  // готовая фигурка симметрична и лежит вокруг оси: у мордочек левый край так же далеко, как правый
  for (const id of ['sobaka', 'kotik', 'lisa', 'zayac', 'mishka', 'pingvin']) { const [x1, , x2] = kray(figura(id).st); assert.ok(Math.abs(x1 + x2) < 0.1, `${id}: ${x1} ${x2}`); }
});

test('лягушка: лист цел на каждом шаге, картинки и листы рисуются', () => {
  const sh = LYA.shagi(); const celyy = vsya(sh[0].st); assert.ok(Math.abs(celyy - 198 * 297) < 0.1, String(celyy));
  for (const s of [...sh, ...LYA.shagiLyagushonka()]) for (const r of ['cvet', 'chb']) assert.ok(!/NaN|undefined|Infinity/.test(kartinka(s, { m: r })), s.tekst);
  for (const s of sh) assert.ok(Math.abs(vsya(s.st) - celyy) < 0.1, `${s.tekst}: ${vsya(s.st)}`);
  const [x1, , x2] = kray(lyagushka().st); assert.ok(Math.abs(x1 + x2 - 198) < 0.1, `${x1} ${x2}`);
  for (const id of Object.keys(LYAGUSHKI)) for (const m of ['cvet', 'chb']) assert.ok(!/NaN|undefined|Infinity/.test(LYA.listLyagushki(id, m) + vidLyagushki(id, m)), id);
});

test('у каждого шага на странице есть своя картинка', () => {
  assert.equal(readdirSync('site/shablony/lyagushka-iz-bumagi').filter((f) => /-shag-\d+\.webp$/.test(f)).length, LYA.shagi().length + LYA.shagiLyagushonka().length);
  assert.equal(readdirSync('site/shablony/origami-iz-bumagi').filter((f) => /-shag-\d+\.webp$/.test(f)).length, Object.keys(ORI.SHEMY).reduce((s, id) => s + ORI.shagi(id).length, ORI.KVADRAT.shagi.length));
  assert.equal(readdirSync('site/shablony/korablik-iz-bumagi').filter((f) => /-shag-\d+\.webp$/.test(f)).length, Object.keys(KOR.MODELI).reduce((s, id) => s + KOR.mod(id).shagi.length, 0));
  assert.equal(readdirSync('site/shablony/samoletik-iz-bumagi').filter((f) => /-shag-\d+\.webp$/.test(f)).length, Object.keys(MODELI).reduce((s, id) => s + mod(id).shagi.length, 0));
  const est = readdirSync('site/shablony/konvert-iz-bumagi').filter((f) => /-shag-\d+\.webp$/.test(f)).length;
  const nado = Object.values(konverty).filter((q) => typeof q === 'function' && q.length === 0).reduce((s, q) => s + q().shagi.length, 0);
  assert.equal(est, nado);
});
