// Тесты для страниц «Изложения, 7 и 8 класс: подробные и сжатые».
import assert from 'node:assert/strict';
import test from 'node:test';
import { NABORY } from '../scripts/lib/izl78-nabor.mjs';
import { shirina } from '../site/js/engine/shirina.js';
import {
  estOpornoe, FAQ_7, FAQ_8, KLASSY, naytiTekst, normSlovo, obrazcy, OGE9_RAZD, opisanieTeksta, pohozheNaOpechatku, proveritIzlozhenie,
  razbitPredlozheniya, schitatSlova, stranicyIzlozheniya, tekstyKlassa, tipografika, vybratTeksty,
} from '../site/js/engine/izl78.js';

const VSE = KLASSY.flatMap((k) => tekstyKlassa(k));
const IMENA = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];
const ves = (x) => x.abzacy.join(' ');
// Подсчёт слов другим способом, чем в движке.
const slova = (t) => String(t).match(/[А-Яа-яЁёA-Za-z0-9]+(?:-[А-Яа-яЁёA-Za-z0-9]+)*/g) || [];
const norm = (t) => slova(t).map(normSlovo);

test('в каждом классе 20 текстов: 8 подробных, 8 сжатых, 2 выборочных, 2 с сочинением, две контрольные', () => {
  for (const k of KLASSY) {
    const cnt = {};
    for (const x of tekstyKlassa(k)) cnt[x.vid] = (cnt[x.vid] ?? 0) + 1;
    assert.deepEqual(cnt, { podrobnoe: 8, szhatoe: 8, vyborochnoe: 2, sochinenie: 2 });
    assert.deepEqual(vybratTeksty(k, { tolkoKontrol: true }).map((x) => x.kontrolnyy), ['polugodie', 'god']);
  }
});

test('объём: 7 класс 220–280 слов, 8 класс 250–330; сжатый образец 65–100 слов и не больше 40 % текста', () => {
  for (const x of VSE) {
    const n = slova(ves(x)).length;
    const [a, b] = x.klass === 7 ? [220, 280] : [250, 330];
    assert.ok(n >= a && n <= b, `${x.id}: ${n} слов`);
    assert.equal(schitatSlova(ves(x)), n, x.id);
    const s = slova(x.obrazecSzhat).length;
    assert.ok(s >= 65 && s <= 100 && s / n <= 0.4, `${x.id}: сжатый образец ${s} из ${n}`);
  }
});

test('план: пункт на каждый абзац, опорные слова стоят в своём абзаце и покрывают образцы', () => {
  for (const x of VSE) {
    assert.equal(x.abzacy.length, 5, x.id);
    assert.equal(x.plan.length, 5, x.id);
    x.plan.forEach((q, i) => {
      for (const o of q.opornye) assert.ok(estOpornoe(o.osnova, norm(x.abzacy[i])), `${x.id}: «${o.slovo}» не в абзаце ${i + 1}`);
      assert.ok(q.opornye.some((o) => estOpornoe(o.osnova, norm(x.obrazecSzhat))), `${x.id}: в сжатом образце нет микротемы ${i + 1}`);
      if (x.obrazec && x.vid !== 'vyborochnoe') assert.ok(q.opornye.some((o) => estOpornoe(o.osnova, norm(x.obrazec.join(' ')))), `${x.id}: в образце нет микротемы ${i + 1}`);
    });
  }
});

test('образцы: у подробных, выборочных и с сочинением есть свой образец, у сжатых только сжатый', () => {
  for (const x of VSE) {
    assert.equal(obrazcy(x).length, x.vid === 'szhatoe' ? 1 : 2, x.id);
    if (!x.obrazec) continue;
    const dolya = slova(x.obrazec.join(' ')).length / slova(ves(x)).length;
    if (x.vid === 'podrobnoe') assert.ok(dolya > 0.6 && dolya < 1, `${x.id}: ${dolya}`);
    if (x.vid === 'vyborochnoe') assert.ok(dolya > 0.3 && dolya < 0.6, `${x.id}: ${dolya}`);
    if (x.vid === 'sochinenie') assert.equal(x.obrazec.length, 6, x.id);
  }
});

test('в образцах нет чисел, которых нет в тексте', () => {
  const chisla = (t) => String(t).match(/\d+/g) || [];
  for (const x of VSE) for (const [, a] of obrazcy(x)) for (const n of chisla(a.join(' '))) assert.ok(chisla(ves(x)).includes(n), `${x.id}: ${n}`);
});

test('трудные слова есть в тексте, ответ на вопрос опирается на указанный абзац', () => {
  for (const x of VSE) {
    assert.equal(x.trudnye.length, 6, x.id);
    for (const [w, o] of x.trudnye) {
      assert.ok(ves(x).replace(/\u00a0/g, ' ').toLowerCase().includes(w.toLowerCase()), `${x.id}: «${w}»`);
      assert.ok(o.length > 5 && !o.includes('?'), `${x.id}: пояснение к «${w}»`);
    }
    assert.equal(x.voprosy.length, 3, x.id);
    for (const v of x.voprosy) {
      const osn = norm(x.abzacy[v.abzac - 1]).filter((w) => w.length > 3).map((w) => w.slice(0, 4));
      assert.ok(norm(v.otvet).some((w) => w.length > 3 && osn.includes(w.slice(0, 4))), `${x.id}: ответ «${v.otvet}» не из абзаца ${v.abzac}`);
    }
  }
});

test('тексты не повторяются, имена детей из списка, тире короткое', () => {
  for (const f of [(x) => x.id, (x) => x.nazv, (x) => x.abzacy[0].slice(0, 30), (x) => x.abzacy.at(-1).slice(-30)]) assert.equal(new Set(VSE.map(f)).size, 40);
  for (const x of VSE) {
    assert.ok(!/[\u2014\u0301]/.test(JSON.stringify(x)), x.id);
    for (const i of x.imena) {
      assert.ok(IMENA.includes(i), `${x.id}: ${i}`);
      assert.ok(norm(ves(x)).some((w) => w.startsWith(normSlovo(i).slice(0, -1))), `${x.id}: нет имени ${i}`);
    }
    for (const i of IMENA) if (!x.imena.includes(i)) assert.ok(!slova(ves(x)).includes(i), `${x.id}: лишнее имя ${i}`);
    assert.ok(opisanieTeksta(x).includes(x.stil));
  }
  assert.equal(VSE.filter((x) => x.vymyslennyy).length, 4);
});

test('каждый образец проходит собственную проверку без ложных замечаний', () => {
  for (const x of VSE) {
    for (const [i, [nazv, a]] of obrazcy(x).entries()) {
      const r = proveritIzlozhenie(x, a.join('\n'));
      assert.deepEqual([r.imena, r.trudnye, r.chisla], [[], [], []], `${x.id}, ${nazv}: ${JSON.stringify([r.imena, r.trudnye, r.chisla])}`);
      if (i === 0) assert.ok(!/маловато|многовато|[Кк]оротко|почти весь/.test(r.sovet), `${x.id}: ${r.sovet}`);
    }
    const sam = proveritIzlozhenie(x, ves(x));
    assert.deepEqual([sam.imena, sam.trudnye, sam.chisla], [[], [], []], x.id);
    assert.ok(sam.punkty.every((q) => !q.net.length), x.id);
  }
});

test('проверка не врёт: предлоги, падежи имён и другие формы слов – не находка и не ошибка', () => {
  const x = naytiTekst(7, 'k7-01-stolyar');
  assert.equal(proveritIzlozhenie(x, '  \n').pusto, true);
  assert.ok(proveritIzlozhenie(x, 'на в по с и к у но то').punkty.every((q) => !q.est.length));
  assert.ok(!estOpornoe('наковальн', ['на']));
  assert.ok(!estOpornoe('пил', ['пилигримы']));
  const chisto = proveritIzlozhenie(x, 'В мастерской Коли пахло стружкой. Дядя помог Коле, и Колина полка вышла ровной. На верстак положили доску.');
  assert.deepEqual([chisto.imena, chisto.trudnye], [[], []]);
  const s = proveritIzlozhenie(x, 'В субботу Кола и Петя пришли, а потом коля взял вирстак.');
  assert.deepEqual(s.imena, [{ vvod: 'Кола', verno: 'Коля' }, { vvod: 'Петя', verno: null }, { vvod: 'коля', verno: 'Коля' }]);
  assert.deepEqual(s.trudnye, [{ vvod: 'вирстак', verno: 'верстаке' }]);
  assert.ok(pohozheNaOpechatku('атшлифовали', 'отшлифовали'));
  assert.ok(!pohozheNaOpechatku('отшлифовал', 'отшлифовали'));
  assert.ok(!pohozheNaOpechatku('верхний', 'верстаке'));
  const kizhi = naytiTekst(8, 'k8-01-kizhi');
  assert.deepEqual(proveritIzlozhenie(kizhi, 'Церковь построили в 1741 году.').chisla, [{ vvod: '1741', verno: ['1714'] }]);
  assert.match(proveritIzlozhenie(naytiTekst(7, 'k7-09-topol'), ves(naytiTekst(7, 'k7-09-topol'))).sovet, /почти весь текст/);
});

test('для любого вида есть тексты, частые вопросы и раздел ОГЭ на месте', () => {
  for (const k of KLASSY) for (const vid of ['podrobnoe', 'szhatoe', 'vyborochnoe', 'sochinenie']) assert.ok(vybratTeksty(k, { vid }).length);
  assert.equal(naytiTekst(7, 'net-takogo'), null);
  assert.equal(FAQ_7.length, 6);
  assert.equal(FAQ_8.length, 6);
  assert.ok(slova(OGE9_RAZD.obrazec).length >= 70);
  const ishod = OGE9_RAZD.ishodnyy.join(' ');
  for (const [, t] of OGE9_RAZD.primery.slice(0, 2)) assert.ok(ishod.includes(t.match(/«([^»]+)»/)[1]), t);
});

test('чтение вслух: предложения не теряют ни слова и не начинаются со строчной буквы', () => {
  for (const x of VSE) {
    const p = razbitPredlozheniya(ves(x));
    assert.deepEqual(p.flatMap(slova), slova(ves(x)), x.id);
    for (const q of p) assert.ok(!/^[а-яё,–]/.test(q), `${x.id}: ${q}`);
  }
  assert.equal(tipografika('в 1714 году – церковь'), 'в 1714\u00a0году\u00a0– церковь');
});

test('PDF: длинный текст ученика переходит на следующие страницы целиком и не выходит за поля', () => {
  for (const x of VSE) {
    const dlinnyy = Array.from({ length: 5 }, () => x.abzacy.join('\n')).join('\n');
    const pages = stranicyIzlozheniya(x.klass, x, dlinnyy);
    assert.ok(pages.length > 3, x.id);
    const vsego = pages.flat().filter((q) => q.t).map((q) => q.t).join(' ');
    assert.ok(slova(vsego).length > slova(dlinnyy).length, x.id);
    for (const q of pages.flat()) {
      if (!q.t || q.t === 'книжкой.рф') continue;
      const w = shirina(q.t, q.size, q.zhirno);
      const [l, r] = q.sleva ? [q.x, q.x + w] : [q.x - w / 2, q.x + w / 2];
      assert.ok(l >= 8 && r <= 202 && q.y <= 282 && q.size >= 4, `${x.id}: ${q.t}`);
    }
    assert.equal(stranicyIzlozheniya(x.klass, x, '')[0].filter((q) => q.d).length > 8, true, x.id);
  }
  assert.ok(stranicyIzlozheniya(7, VSE[0], 'а'.repeat(900)).flat().every((q) => !q.t || shirina(q.t, q.size) < 190));
});

test('листы А4: по 7 позиций из двух листов, без NaN', () => {
  for (const k of KLASSY) {
    const { LISTY } = NABORY[`izl78${k}`];
    assert.equal(LISTY.length, 7);
    for (const l of LISTY) {
      const s = l.listy();
      assert.equal(s.length, 2, l.id);
      assert.ok(!/NaN|undefined|null/.test(s.join('')), l.id);
    }
  }
});
