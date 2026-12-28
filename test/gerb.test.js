// Герб: щит делится на любые поля, знаки не вылезают, девиз влезает на ленту, рассказ помещается на лист, файлы на месте.
import { adres, est } from '../scripts/lib/pdf-otdelno.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { dannye, PUSTYE } from '../scripts/lib/gerb.mjs';
import { faylGerba, H, listZnacheniy, opisanie, razmery, SKOLKO, sluchaynyy, sobrat, uchastki, vnutri, vSvg, W } from '../site/js/engine/gerb.js';
import { gerbPdf } from '../site/js/engine/gerb-pdf.js';
import { shirina } from '../site/js/engine/shirina.js';

const SITE = new URL('../site/shablony/', import.meta.url);
const D = JSON.parse(readFileSync(new URL('gerb-semi/gerb.json', SITE), 'utf8'));
const TEMY = { semya: 'gerb-semi', klass: 'gerb-klassa' };
/** Случайные числа одни и те же при каждом запуске. */
const kubik = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const DLINNYY = 'Ни дня без нового дела, ни часа без друзей рядом'; // 48 знаков — больше поле не пускает

test('части герба на странице свежие', () => assert.deepEqual(D, JSON.parse(JSON.stringify(dannye())), 'запустите node scripts/make-gerb.mjs json'));

test('любой щит с любым делением: знаки внутри своих полей и не мелкие', () => {
  const po = Object.entries(D.figury).filter(([z]) => z !== 'bukva').sort(([, a], [, b]) => a.ramka[2] / a.ramka[3] - b.ramka[2] / b.ramka[3]);
  const znaki = [po[0], po[po.length >> 1], po.at(-1)].map(([z]) => z); // самый высокий, обычный и самый широкий
  const melkie = [];
  // полный перебор идёт полминуты: число знаков и кайму чередуем так, что каждое деление встречается со всеми
  for (const [i1, shchit] of Object.keys(D.shchity).entries()) for (const [i2, delenie] of Object.keys(D.deleniya).entries()) for (const [i3, z] of znaki.entries()) {
    const [n, kayma] = [SKOLKO[(i1 + i2 + i3) % 3], (i1 + i3) % 2 ? '#e0354a' : ''];
    const opis = `${shchit}, ${delenie}${kayma && ', кайма'}, ${n} × ${z}`;
    const polya = D.deleniya[delenie].polya.map(() => ({ c: '#ffffff', z, n }));
    const u = uchastki(D, { shchit, delenie, kayma, polya });
    const { K } = razmery(D, { shchit, delenie });
    u.polya.forEach(({ kuski, mesta, znak }, i) => {
      const { tolko } = D.deleniya[delenie].polya[i];
      assert.equal(mesta.length, tolko ? (tolko.includes(n) ? n : tolko[0] ?? 0) : n, opis);
      for (const [x, y, k] of mesta) {
        const [a, b, w, h] = znak.ramka;
        const [cx, cy] = [x + (a + w / 2) * k, y + (b + h / 2) * k];
        for (let g = 0; g < 16; g++) { // овал знака целиком в поле
          const [px, py] = [cx + (Math.cos((g * Math.PI) / 8) * w * k) / 2, cy + (Math.sin((g * Math.PI) / 8) * h * k) / 2];
          assert.ok(kuski.some((t) => vnutri(t, px, py)), `${opis}, поле ${i + 1}: знак вылез`);
        }
        if (Math.max(w, h) * k * K < 7) melkie.push(`${opis}, поле ${i + 1}: ${(Math.max(w, h) * k * K).toFixed(1)} мм`);
      }
    });
  }
  assert.deepEqual(melkie, []);
});

test('готовые гербы и пустые щиты: всё, на что они ссылаются, есть', () => {
  const vse = [...Object.entries(D.gotovye).flatMap(([tema, q]) => Object.entries(q).map(([id, [n, o]]) => [`${tema} ${id}`, n, o, tema])), ...Object.entries(PUSTYE).map(([id, [n, o]]) => [`пустой ${id}`, n, o])];
  for (const [opis, n, o, tema] of vse) {
    assert.ok(n && D.shchity[o.shchit] && D.deleniya[o.delenie], opis);
    assert.ok(!o.nad || D.nad[o.nad], `${opis}: над щитом ${o.nad}`);
    assert.ok(!o.vokrug || D.vokrug[o.vokrug], `${opis}: вокруг ${o.vokrug}`);
    if (!tema) continue;
    assert.equal(o.polya.length, D.deleniya[o.delenie].polya.length, opis);
    o.polya.forEach((q, i) => assert.ok(D.cveta[q.c] && (D.figury[q.z] || D.deleniya[o.delenie].polya[i].tolko?.length === 0), `${opis}: ${q.c} ${q.z}`)); // на узкий уголок знак не ставят
    assert.ok(D.lenty.includes(o.lenta) && o.deviz, opis);
    for (const [a, b] of SOSEDI[o.delenie]) assert.notEqual(o.polya[a].c, o.polya[b].c, `${opis}: поля ${a + 1} и ${b + 1} одного цвета`);
  }
  for (const [tema, papka] of Object.entries(TEMY)) for (const id of Object.keys(D.gotovye[tema])) for (const k of ['.pdf', '-raskraska.pdf', '.webp']) assert.ok(est(new URL(adres(`${papka}/${faylGerba(tema, id)}${k}`), SITE)), `${papka}: ${id}${k}`);
});

test('знаки по группам: каждый со смыслом, каждый в одной группе', () => {
  const idy = Object.values(D.gruppy).flatMap((g) => g.idy);
  assert.equal(new Set(idy).size, idy.length);
  assert.deepEqual([...idy].sort(), Object.keys(D.figury).sort());
  for (const z of idy) for (const s of ['n', 's', 't']) if (z !== 'bukva') assert.ok(D.figury[z][s], `${z}: ${s}`);
});

/** Какие поля граничат: заглядываем по обе стороны каждой линии щита. */
const SOSEDI = Object.fromEntries(Object.keys(D.deleniya).map((delenie) => {
  const { polya, linii } = uchastki(D, { shchit: 'isp', delenie, polya: [] });
  const pole = (x, y) => polya.findIndex((q) => q.kuski.some((t) => vnutri(t, x, y)));
  const pary = linii.flatMap((d) => {
    const p = [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    return p.slice(1).flatMap(([x2, y2], i) => [0.12, 0.5, 0.88].map((t) => {
      const [x1, y1] = p[i];
      const L = Math.hypot(x2 - x1, y2 - y1) || 1;
      const [x, y, dx, dy] = [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, (1.2 * (y2 - y1)) / L, (1.2 * (x2 - x1)) / L];
      return [pole(x - dx, y + dy), pole(x + dx, y - dy)];
    }));
  });
  if (polya.length === 5) pary.push(...[0, 1, 2, 3].map((i) => [i, 4])); // щиток в центре лежит на всех четырёх
  return [delenie, pary.filter(([a, b]) => a !== b && a >= 0 && b >= 0)];
}));

test('сто случайных гербов: соседние поля разного цвета, всё на листе, рассказ полный', () => {
  assert.deepEqual(Object.keys(SOSEDI).filter((d) => !SOSEDI[d].length), ['celyy']);
  for (const tema of Object.keys(TEMY)) for (let s = 1; s <= 100; s++) {
    const o = { nazvanie: 'Герб нашей семьи', bukva: 'Щ', ...sluchaynyy(D, tema, kubik(s * 7919)), tema };
    const opis = `${tema} ${s}: ${o.shchit}, ${o.delenie}, ${o.nad}, ${o.vokrug}`;
    const svg = vSvg(sobrat(D, o));
    assert.ok(!/NaN|undefined|Infinity/.test(svg), opis);
    const { ot, doo } = razmery(D, o);
    assert.ok(ot >= 34 && doo <= H - 12, `${opis}: от ${ot} до ${doo}`); // выше — название
    for (const [a, b] of SOSEDI[o.delenie]) assert.notEqual(o.polya[a].c, o.polya[b].c, `${opis}: поля ${a + 1} и ${b + 1}`);
    const slova = opisanie(D, o);
    assert.ok(slova.length >= 3 && slova.every(({ t }) => /^[«А-ЯЁ].*[.!?]$/.test(t)), `${opis}: ${slova.map((q) => q.t).join(' ')}`);
  }
});

test('девиз любой длины на ленте, рассказ любой длины на листе', () => {
  const o = { nazvanie: 'Герб нашей семьи', bukva: 'Щ', ...D.gotovye.semya.bolshaya[1], tema: 'semya' };
  for (const deviz of [...D.devizy.semya, ...D.devizy.klass, DLINNYY]) {
    const bukvy = sobrat(D, { ...o, deviz }).filter((q) => q.ug !== undefined);
    assert.equal(bukvy.map((q) => q.t).join(''), deviz.replaceAll(' ', ''));
    assert.ok(bukvy.every((q) => q.x > 32 && q.x < W - 32), deviz);
    if (deviz !== DLINNYY) assert.ok(bukvy[0].size >= 5, `${deviz}: ${bukvy[0].size.toFixed(1)} мм`);
  }
  const auto = opisanie(D, o).map((q) => q.t);
  for (const teksty of [undefined, auto.slice(0, 2), [...auto, ...Array.from({ length: 12 }, (_, i) => `Строка ${i + 1}: в нашей семье любят лето, пироги, долгие прогулки и старые фотографии бабушки.`)]]) {
    const list = listZnacheniy(D, o, teksty);
    assert.ok(!/NaN|undefined/.test(vSvg(list)));
    for (const q of list.filter((p) => p.sleva)) assert.ok(q.size >= 2.8 && q.y < H - 10 && q.x + shirina(q.t, q.size) < W - 12, `${q.t}: ${q.size} мм, y ${q.y}`);
  }
  // Поправленная строка сохраняет свой образец, даже если выше что-то вычеркнули
  const lev = { ...o, ...D.gotovye.semya.smelaya[1] };
  const stroka = opisanie(D, lev).findIndex((q) => q.z === 'lev');
  const [s1, s2] = [opisanie(D, lev).map((q) => q.t), ['Лев — это наш папа.']].map((t) => listZnacheniy(D, lev, t).filter((q) => q.d).length);
  assert.ok(stroka > 0 && s2 > 5 && s2 < s1);
});

test('фамилия с любыми знаками не ломает рисунок и файл', async () => {
  const o = { ...D.gotovye.klass['klass-5'][1], tema: 'klass', nazvanie: 'Герб <b>5 & "Б"</b> ❤', deviz: '<i>Ура</i> 🎉', bukva: '<5>' };
  assert.ok(!/<b>|<i>|<5>/.test(vSvg(sobrat(D, o))));
  const shrifty = ['Regular', 'Bold'].map((n) => readFileSync(new URL(`../site/fonts/PTSans-${n}.ttf`, import.meta.url)));
  for (const cvetno of [true, false]) {
    const doc = await PDFDocument.load(await gerbPdf([sobrat(D, { ...o, cvetno }), listZnacheniy(D, { ...o, cvetno })], cvetno, shrifty, 'Герб'));
    assert.equal(doc.getPageCount(), 2);
    assert.deepEqual(Object.values(doc.getPage(0).getSize()).map(Math.round), [595, 842]);
  }
});

test('на страницах есть всё, что ждёт сборщик', () => {
  for (const [tema, papka] of Object.entries(TEMY)) {
    const html = readFileSync(new URL(`${papka}/index.html`, SITE), 'utf8');
    for (const id of ['', '-view', '-note', '-panel', '-gotovye', '-shchity', '-deleniya', '-nad', '-vokrug', '-kayma', '-lenta']) assert.ok(html.includes(`id="gerb${id}"`), `${papka}: gerb${id}`);
    for (const name of ['nazvanie', 'deviz', 'cvet', 'vtoroy', 'rasskaz']) assert.ok(html.includes(`name="${name}"`), `${papka}: ${name}`);
    for (const slovo of ['data-pridumat', 'data-zanovo', 'data-deviz=""', 'data-png>', 'data-png="gerb"', `data-tema="${tema}"`]) assert.ok(html.includes(slovo), `${papka}: ${slovo}`);
    for (const [, id] of html.matchAll(/data-gotovyy="([^"]+)"/g)) assert.ok(D.gotovye[tema][id], `${papka}: ${id}`);
    for (const [, d] of html.matchAll(/data-deviz="([^"]+)"/g)) assert.ok(D.devizy[tema].includes(d), `${papka}: ${d}`);
  }
});
