// Школьные проекты: слова помещаются на листе, содержание не врёт, файл Word целый, данные страницы свежие.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { docxProekt } from '../site/js/engine/docx-proekt.js';
import { poImeni } from '../site/js/engine/imena.js';
import { proektPdf } from '../site/js/engine/proekt-pdf.js';
import { H, razlozhit, sobrat, vSvg } from '../site/js/engine/proekt.js';

const LIB = new URL('../scripts/lib/', import.meta.url);
const VSE = [];
for (const f of readdirSync(LIB).filter((f) => /^proekt-(?!znachki)[\w-]+\.mjs$/.test(f))) { // по очереди: один проект берёт рисунки у другого
  const P = await import(new URL(f, LIB));
  VSE.push({ ...P, DANNYE: JSON.parse(JSON.stringify(P.DANNYE)) }); // данные такие, какими их получит браузер
}
const KTO = { imya: 'Константинопольская Александра', klass: '2 «А»', shkola: 'Муниципальное бюджетное общеобразовательное учреждение «Средняя общеобразовательная школа № 5 с углублённым изучением отдельных предметов имени первых учителей»', uchitel: 'Рождественская Анастасия Константиновна', gorod: 'Самара', god: '2027' };
const DLINNO = 'Щедрое широкое предложение, которое ребёнок написал сам, чтобы рассказать обо всём сразу. '.repeat(3).slice(0, 255);
/** Своя страница: t — чем заполнены все её строки. */
const svoya = (D, t = '') => ({ svoi: [{ id: 'svoe-1', chto: Object.keys(D.svoiSlova)[0] }], pravki: { 'svoe-1': { zag: t && 'Белоголовый сип', lenta: t && Object.keys(D.cveta ?? {})[0], fakt: t.slice(0, 195), bloki: Object.values(D.svoiSlova)[0].map(() => t) } } });
/** Все готовые листы переписаны: t в каждом поле, сколько в него влезает. */
const perepisano = (D, t) => Object.fromEntries([...Object.entries(D.vidy), ...D.listy.filter((l) => l.bloki).map((l) => [l.id, l])].map(([id, v], i) => [id, { ...(i % 9 ? {} : { zag: t.slice(0, 60) }), fakt: v.fakt && t.slice(0, 200), bloki: v.bloki.map(([k, , n]) => (/зовут/i.test(k) ? `${KTO.imya} Константиновна` : t.slice(0, n === 1 ? 120 : 260))) }]));
const vsyo = (D, svoe = {}) => sobrat(D, { ...KTO, vidy: Object.keys(D.vidy), listy: D.listy.map((l) => l.id), ...svoe });
const VIDY = [[true, true], [true, false], [false, true], [false, false]].map(([cvetno, gotovo]) => ({ cvetno, gotovo }));

test('каждая страница проекта собрана из свежих данных, картинки на месте', () => {
  assert.ok(VSE.length);
  for (const P of VSE) {
    const dir = new URL(`../site/shablony/${P.PAPKA}/`, import.meta.url);
    assert.deepEqual(JSON.parse(readFileSync(new URL('proekt.json', dir), 'utf8')), P.DANNYE, `${P.PAPKA}: запустите scripts/make-proekt.mjs`);
    const html = readFileSync(new URL('index.html', dir), 'utf8');
    const D = P.DANNYE;
    for (const id of Object.keys(P.VIDY)) {
      assert.ok(html.includes(`name="vid" value="${id}"`), id);
      assert.ok(existsSync(new URL(`kart/mini-${id}.webp`, dir)), id);
    }
    // всё, что можно поставить на лист, лежит в папке
    const naVybor = [...Object.entries(D.vidy).map(([id, v]) => v.kart ?? id), ...D.listy.flatMap((l) => (l.znaki ? l.karty.map(([, , z]) => z) : l.karty ? l.id : l.kart ?? [])), ...[...Object.values(D.varianty ?? {}).flat(), ...(D.ramki ?? []), ...(D.svoiKartinki ?? [])].map(([k]) => k)];
    for (const k of new Set(naVybor)) for (const f of [`${k}.pdf`, `${k}.webp`, `${k}-raskraska.pdf`, `${k}-raskraska.webp`]) assert.ok(existsSync(new URL(`kart/${f}`, dir)), `${P.PAPKA}: ${f}`);
    for (const l of P.LISTY) if (l.id !== 'vidy') assert.ok(html.includes(`name="list" value="${l.id}"`), l.id);
  }
});

/** Лист l в виде o: всё в полях, ничего не налезло. Возвращает имена его картинок. */
function rovno(l, o, D, kto = '') {
  const chto = razlozhit(l, { ...o, cveta: D.cveta, akcent: D.akcent });
  const gde = `${kto} ${l.zag}, ${JSON.stringify(o)}`;
  const slova = chto.filter((q) => q.t);
  // ветки древа шире остальных листов, длинное имя в табличке мельче
  const [levo, pravo, melko] = l.tip === 'drevo' ? [13, 198.1, 2.6] : [21.9, 198.1, 3.4];
  for (const q of slova) {
    assert.ok(q.x >= levo && q.x + q.w <= pravo && q.y > 8 && q.y <= 290, `${gde}: «${q.t}» ${q.x} ${q.y}`);
    assert.ok(q.size > (q.t === 'книжкой.рф' ? Math.min(3, melko) : melko) - 0.01, `${gde}: «${q.t}» мелко, ${q.size}`);
  }
  for (const [i, a] of slova.entries()) for (const b of slova.slice(i + 1)) assert.ok(Math.abs(a.y - b.y) > Math.min(a.size, b.size) * 0.7 || a.x + a.w <= b.x + 0.5 || b.x + b.w <= a.x + 0.5, `${gde}: «${a.t}» и «${b.t}»`);
  const kartinki = chto.filter((q) => q.kart && !q.klip);
  for (const k of kartinki) {
    assert.ok(k.x >= 0 && k.x + k.w <= 210 && k.y + k.h <= H);
    for (const q of slova) if (!q.naKart) assert.ok(q.y < k.y || q.y - q.size * 0.75 > k.y + k.h || q.x + q.w < k.x || q.x > k.x + k.w, `${gde}: «${q.t}» на картинке`);
  }
  return kartinki.map((q) => q.kart);
}
test('слова не выходят за поля и не налезают друг на друга, мелко не бывает', () => {
  for (const { DANNYE: D } of VSE) for (const o of VIDY) for (const t of ['', 'Коротко.', DLINNO, `${DLINNO} всё`]) {
    const svoe = svoya(D, t);
    if (t.length > 255) Object.assign(svoe.pravki, perepisano(D, t));
    for (const l of vsyo(D, svoe)) rovno(l, o, D);
  }
});

test('«Тайна имени»: каждое имя помещается на листы, картинки для него есть, пустых мест у известных имён нет', () => {
  const P = VSE.find((q) => q.PAPKA === 'proekt-tayna-imeni');
  const dir = new URL(`../site/shablony/${P.PAPKA}/`, import.meta.url);
  const spisok = JSON.parse(readFileSync(new URL('imena.json', dir), 'utf8'));
  assert.deepEqual(spisok, JSON.parse(JSON.stringify(P.IMENA)), 'запустите scripts/make-proekt.mjs imena kart');
  const kart = new Set();
  const svoi = new Set(Object.values(P.VIDY).concat(P.LISTY).flatMap((v) => (v.bloki ?? []).filter(([, t]) => !t).map(([k]) => k)));
  for (const k of ['Полное имя', 'Откуда пришло', 'Что значит', 'История', 'Короткое имя', 'Ласковое имя', 'Именины', 'Отчества от этого имени', 'Фамилии от этого имени', 'Моё имя']) svoi.delete(k); // это знаем мы, остальное ответит ребёнок
  for (const name of [...spisok.map((z) => z.name), 'Гульнара', 'Варфоломей', 'Анна-Мария', 'Ян', 'Щукарь']) {
    const { D, zapis } = poImeni(P.DANNYE, name, spisok);
    for (const o of VIDY) for (const l of vsyo(D)) {
      for (const k of rovno(l, o, D, name)) kart.add(k);
      if (zapis && l.bloki) for (const [k, t] of l.bloki) assert.ok(t || svoi.has(k), `${name}: ${k}`);
    }
  }
  for (const k of kart) assert.ok(existsSync(new URL(`kart/${k}-raskraska.pdf`, dir)), k);
});

test('содержание: страницы идут подряд, номера совпадают; без обложки нумерация с первой', () => {
  for (const { DANNYE: D } of VSE) {
    const listy = vsyo(D);
    const s = listy.find((l) => l.tip === 'soderzhanie');
    if (s) for (const [t, n] of s.punkty) assert.equal(listy[n - 1].korotko, t);
    assert.equal(listy[0].nomer, 0);
    assert.deepEqual(sobrat(D, { ...KTO, vidy: Object.keys(D.vidy).slice(0, 2), listy: [] }).map((l) => l.nomer), [1, 2]);
    // порядок отметок не важен: листы стоят так, как на странице
    assert.deepEqual(sobrat(D, { ...KTO, vidy: Object.keys(D.vidy).reverse(), listy: [] }).map((l) => l.id), Object.keys(D.vidy));
  }
});

test('правки: меняется только то, что поправили; стёртая строка уходит с листа', () => {
  for (const { DANNYE: D } of VSE) {
    const [id, v] = Object.entries(D.vidy).at(-1);
    const list = (pravki) => sobrat(D, { ...KTO, vidy: [id], listy: [], pravki })[0];
    const [bylo, stalo] = [list({}), list({ [id]: { zag: 'Новый заголовок', kart: 'foto:1', bloki: [undefined, 'Новая вторая строка.'] } })];
    assert.deepEqual([stalo.zag, stalo.kart, stalo.bloki[1][1]], ['Новый заголовок', 'foto:1', 'Новая вторая строка.']);
    assert.deepEqual(stalo.bloki[0], bylo.bloki[0]);
    assert.equal(stalo.bloki.length, v.bloki.length);
    for (const l of D.listy.filter((x) => x.karty)) {
      const [k] = sobrat(D, { ...KTO, vidy: [], listy: [l.id], pravki: { [l.id]: { karty: l.karty.map(([a, b], i) => (i === 1 ? ['', ''] : [a, b])) } } });
      assert.deepEqual(k.karty.map(([a]) => a), l.karty.filter((_, i) => i !== 1).map(([a]) => a));
    }
  }
});

test('«Моя семья»: имя из формы встаёт на лист «Это я», имена родных попадают на древо', () => {
  const { DANNYE: D } = VSE.find((P) => P.PAPKA === 'proekt-moya-semya');
  const listy = sobrat(D, { ...KTO, vidy: ['ya', 'mama', 'bab-m', 'kot'], listy: ['drevo'], pravki: { mama: { bloki: ['Ольга Ивановна'] }, 'bab-m': { bloki: ['Нина Васильевна'] }, kot: { bloki: ['Барсик'] } } });
  const slova = (id) => razlozhit(listy.find((l) => l.id === id), { cvetno: true, gotovo: true, akcent: D.akcent }).filter((q) => q.t).map((q) => q.t).join(' ');
  assert.ok(slova('ya').includes(KTO.imya));
  for (const t of ['Александра', 'Ольга', 'Нина']) assert.ok(slova('drevo').includes(t), t);
  assert.ok(!slova('drevo').includes('Барсик'));
});

test('рассказы: после слова с двоеточием маленькая буква, в конце точка, чужой текст не ломает лист', () => {
  for (const { DANNYE: D } of VSE) {
    // где готового рассказа нет, стоит пример: он подсказывает, что написать
    const primery = Object.values(D.svoiSlova).flat().map((k) => [k].flat()).map(([k, , t]) => [k, t, 1]);
    for (const [id, v] of [...Object.entries(D.vidy), ['свои', { bloki: primery.filter(([, t]) => t), fakt: '' }]]) for (const [k, t, odna, primer] of [...v.bloki, ...(v.fakt ? [['Интересно', v.fakt]] : [])]) {
      const slova = t.replace('{imya}', '') || primer || '';
      if (odna !== 1) assert.match(slova, /[.!?»]$/, `${id}: ${k}`);
      assert.ok(slova.length > 2 && slova.length <= 150, `${id}: ${k}, ${slova.length} знаков`);
    }
    const [l] = sobrat(D, { ...KTO, vidy: [], listy: [], ...svoya(D, '<b>"&') });
    assert.ok(!vSvg(razlozhit(l, { cveta: D.cveta }), () => '').includes('<b>'));
  }
});

/** Части файла Word: наш zip без сжатия, поэтому текст лежит в нём как есть. */
const chasti = (b) => Object.fromEntries(Buffer.from(b).toString('latin1').split('PK\x03\x04').slice(1).map((s) => { const n = s.charCodeAt(22) + 256 * s.charCodeAt(23); return [s.slice(26, 26 + n), Buffer.from(s.slice(26 + n).split('PK\x01\x02')[0], 'latin1').toString('utf8')]; }));
test('Word: теги закрыты, картинки названы и лежат в файле, текст можно править', () => {
  for (const { DANNYE: D } of VSE) for (const o of VIDY) for (const t of ['', '<b>"& свой текст']) {
    const listy = vsyo(D, svoya(D, t));
    const imena = [...new Set(listy.flatMap((l) => (l.znaki ? l.karty.map(([, , z]) => z) : l.karty ? l.karty.map(([, , i]) => `${l.id}-${i}`) : l.tip === 'drevo' ? ['drevo'] : l.kart ?? [])))];
    const f = chasti(docxProekt(listy, { ...o, cveta: D.cveta, akcent: D.akcent }, Object.fromEntries(imena.map((i) => [i, new Uint8Array([1, 2, 3])]))));
    for (const [imya, x] of Object.entries(f)) if (/\.(xml|rels)$/.test(imya)) {
      const stek = [];
      for (const [, konec, tag, , sam] of x.matchAll(/<(\/?)([\w:]+)((?:[^>"]|"[^"]*")*?)(\/?)>/g)) if (konec) assert.equal(stek.pop(), tag, imya); else if (!sam) stek.push(tag);
      assert.equal(stek.length, 0, imya);
    }
    const doc = f['word/document.xml'];
    const svyazi = Object.fromEntries([...f['word/_rels/document.xml.rels'].matchAll(/Id="([^"]+)"[^>]*Target="([^"]+)"/g)].map((m) => [m[1], m[2]]));
    for (const [, id] of doc.matchAll(/r:(?:id|embed)="([^"]+)"/g)) assert.ok(f[`word/${svyazi[id]}`], id);
    assert.equal(Object.keys(f).filter((n) => n.includes('media/')).length, imena.length);
    assert.equal(doc.includes('undefined'), false);
    assert.equal(doc.includes('свой текст'), Boolean(t) && o.gotovo);
    assert.equal((doc.match(/w:val="Heading1"/g) ?? []).length, listy.length - listy.filter((l) => ['oblozhka', 'soderzhanie'].includes(l.tip)).length, 'каждый лист попадёт в содержание');
  }
});

test('PDF: листов столько же, картинка остаётся рисунком и не лежит дважды', async () => {
  const shrifty = ['Regular', 'Bold'].map((n) => new Uint8Array(readFileSync(new URL(`../site/fonts/PTSans-${n}.ttf`, import.meta.url))));
  for (const P of VSE) {
    const D = P.DANNYE;
    const [id, { kart: imya = id }] = Object.entries(D.vidy)[0];
    const kart = new Uint8Array(readFileSync(new URL(`../site/shablony/${P.PAPKA}/kart/${imya}.pdf`, import.meta.url)));
    const listy = sobrat(D, { ...KTO, vidy: [id], listy: ['soderzhanie', 'istochniki'] });
    const b = await proektPdf(listy, { cveta: D.cveta, akcent: D.akcent }, { [imya]: { pdf: kart } }, shrifty, 'Проба');
    assert.equal((await PDFDocument.load(b)).getPageCount(), listy.length);
    assert.ok(b.length < kart.length + 60000, `${P.PAPKA}: ${b.length}`);
  }
});
