import assert from 'node:assert/strict';
import test from 'node:test';
import { DOMA, formatKonkursov, formatLyudey, formatMinut, gotovyyPlan, GRUPPY, htmlKonkursa, htmlOtveta, htmlPlana, ISTORIYA, komandy, KONKURSY, listyScenariya, KUPONY, PODPISI, STIHI, VIKTORINA, ZAGADKI, MINUTY, podborKonkursov, roliPlana, SCENARII, sobratScenariy, stihiPo, summaMinut, voprosyPo, VOZRASTY, zagadkiPo } from '../site/js/engine/scmart.js';
import { shirina } from '../site/js/engine/shirina.js';
import { FRAZY, NABORY } from '../scripts/lib/scmart-nabor.mjs';

const VSE = { SCENARII, KONKURSY, ISTORIYA, KUPONY, PODPISI, STIHI, VIKTORINA, ZAGADKI };
const prosto = (s) => s.toLowerCase().replace(/ё/g, 'е');
const slogov = (s) => (s.match(/[аеёиоуыэюя]/gi) ?? []).length;
const GOSTI = ['est', 'net'];

test('сценарии: семь штук, сумма минут, роли в тексте, материалы на месте', () => {
  assert.equal(SCENARII.length, 7);
  assert.deepEqual(SCENARII.map((s) => s.vozrastKey).filter(Boolean), VOZRASTY.map(([k]) => k));
  for (const s of SCENARII) {
    assert.equal(summaMinut(s.etapy), s.min, s.id);
    assert.deepEqual([s.etapy[0].tip, s.etapy.at(-1).tip], ['start', 'final'], s.id);
    assert.ok(s.etapy.filter((e) => e.tip === 'delo').length >= 2, s.id);
    assert.deepEqual(roliPlana(s, s.etapy).map((q) => q[0]), s.roli.map((q) => q[0]), `${s.id}: роли`);
    for (const k of ['neprishel', 'zapasnaya', 'zakonchit', 'perestanovka']) assert.ok(s[k].length > 50, `${s.id} ${k}`);
    for (const e of s.etapy) {
      assert.ok(e.ot <= e.min && e.min <= e.do && e.slova.length > 90 && e.chto.length > 20, `${s.id}: ${e.nazv}`);
      if (e.zagadki) assert.ok(zagadkiPo(e.zagadki).every(Boolean), e.nazv);
      if (e.voprosy) assert.ok(voprosyPo(e.voprosy).every(Boolean), e.nazv);
      if (e.stihi) assert.ok(stihiPo(e.stihi).every(Boolean), e.nazv);
      if (e.posle) assert.ok(s.etapy.some((q) => q.nazv === e.posle));
      if (e.slovo) assert.equal(e.spisok[1].map((q) => q.match(/\((.)/)[1].toUpperCase()).join(''), e.slovo);
      if (e.shifr) assert.equal([...e.shifr[0]].filter((b) => b !== ' ').filter((_, i) => i % 2).join(''), e.shifr[1].replace(/ /g, ''));
      if (e.slovaBezGlasnyh) for (const q of e.slovaBezGlasnyh) assert.ok(e.slova.includes(q.toUpperCase().replace(/[АЕЁИОУЫЭЮЯ]/g, '')), q);
    }
  }
  for (const k of ['neprishel', 'zapasnaya', 'zakonchit', 'perestanovka', 'tema']) assert.equal(new Set(SCENARII.map((s) => s[k])).size, 7, k);
});

test('конструктор: все сочетания дают точное время и только подходящие задания', () => {
  for (const [vozrast] of VOZRASTY) for (const detey of [2, 5, 8, 12, 20, 35]) for (const minut of MINUTY) for (const mesto of ['klass', 'zal']) for (const shum of ['tiho', 'umerenno', 'mozhno']) for (const gosti of GOSTI) {
    const kto = `${vozrast} ${detey} ${minut} ${mesto} ${shum} ${gosti}`; const p = sobratScenariy({ vozrast, detey: String(detey), minut: String(minut), mesto, shum, gosti });
    assert.equal(summaMinut(p.etapy), minut, kto);
    assert.equal(new Set(p.etapy.map((e) => e.nazv)).size, p.etapy.length, kto);
    assert.deepEqual([p.etapy[0].tip, p.etapy.at(-1).tip], ['start', 'final'], kto);
    assert.ok(p.etapy.some((e) => e.tip === 'delo'), `${kto}: нет ни одного дела`);
    assert.ok(p.roli.length >= 1, kto);
    for (const e of p.etapy.filter((x) => x.tip !== 'pereryv')) {
      const q = e.tip === 'igra' ? KONKURSY.find((g) => g.id === e.id) : SCENARII.find((s) => s.vozrastKey === vozrast).etapy.find((x) => x.nazv === e.nazv);
      assert.ok(q.shum <= { tiho: 0, umerenno: 1, mozhno: 2 }[shum] && (mesto === 'zal' || !q.zal), `${kto}: ${e.nazv}`);
      if (gosti !== 'est' && vozrast !== DOMA) assert.ok(!q.gosti && !q.vmeste, `${kto}: ${e.nazv}`);
      assert.ok(e.min >= (e.ot ?? 3), `${kto}: ${e.nazv} ${e.min}`);
      assert.ok(e.min <= e.do + (e.tip === 'final' ? 5 : 0), `${kto}: ${e.nazv} ${e.min} из ${e.do}`);
      if (e.tip === 'igra') assert.ok(q.vozrast.includes(vozrast) && detey >= q.ot && detey <= q.do, `${kto}: ${e.nazv}`);
      if (e.posle) assert.ok(p.etapy.some((x) => x.nazv === e.posle), kto);
      for (const n of e.nado) assert.ok(p.podgotovka.includes(n), `${kto}: ${n}`);
    }
    assert.ok(!/undefined|NaN|null/.test(htmlOtveta(p)), kto);
    const l = listyScenariya(p).flat();
    assert.ok(l.filter((q) => q.t).every((q) => q.size >= 4.39 || q.x === 105), kto);
    assert.ok(l.every((q) => !q.t || (q.y <= 281 && (q.x === 105 ? shirina(q.t, q.size, true) <= 182 : q.x + shirina(q.t, q.size, Boolean(q.zhirno)) * 1.05 <= 197))), kto);
    const t = l.filter((q) => q.t && q.y !== 15).map((q) => q.t).join(' ').replace(/\s+/g, ' ');
    for (const e of p.etapy) assert.ok(t.includes((e.slova ?? e.pravila.join(' ')).replace(/\s+/g, ' ').replace(/[.»]+$/, '')), `${kto}: в файле нет «${e.nazv}»`);
  }
});

test('конструктор: свои условия возвращают готовый сценарий, странный ввод не ломает', () => {
  for (const s of SCENARII.filter((q) => q.vozrastKey)) {
    const p = sobratScenariy({ vozrast: s.vozrastKey, detey: 12, minut: s.min, mesto: 'zal', shum: 'mozhno', gosti: 'est' });
    assert.deepEqual(p.etapy.map((e) => [e.nazv, e.min]), s.etapy.map((e) => [e.nazv, e.min]), s.id);
  }
  for (const [vvod, detey] of [['', 20], ['абв', 20], ['0', 2], ['99', 35], ['-4', 2], ['4.6', 5]]) assert.equal(sobratScenariy({ detey: vvod }).detey, detey, vvod);
  assert.equal(sobratScenariy({ minut: '5' }).minut, 10); assert.equal(sobratScenariy({ minut: '999' }).minut, 60); assert.equal(sobratScenariy({ vozrast: 'x' }).vozrast, 'kl12'); assert.equal(sobratScenariy({ vozrast: '' }).vozrast, 'kl12');
  for (let n = 8; n <= 35; n++) { const a = komandy(n); assert.equal(a.reduce((x, y) => x + y), n); assert.ok(Math.max(...a) - Math.min(...a) <= 1 && a.every((x) => x >= 4 && x <= 6), String(n)); }
});

test('40 конкурсов: поля, группы, выбор для каждого возраста', () => {
  assert.equal(KONKURSY.length, 40);
  for (const k of ['id', 'nazv', 'itog', 'vzroslomu']) assert.equal(new Set(KONKURSY.map((g) => g[k])).size, 40, k);
  for (const [k] of GRUPPY) assert.equal(KONKURSY.filter((g) => g.gruppa === k).length, 10, k);
  const klyuchi = VOZRASTY.map(([k]) => k);
  for (const g of KONKURSY) {
    assert.ok(g.pravila.length >= 3 && g.pravila.length <= 6 && g.min >= 3 && g.min <= 12 && g.ot >= 2 && g.ot < g.do, g.id);
    assert.ok(g.vozrast.every((v) => klyuchi.includes(v)) && ['sidya', 'dvizh'].includes(g.format) && [0, 1, 2].includes(g.shum), g.id);
    assert.ok(!/undefined/.test(htmlKonkursa(g)) && !(g.zal && g.format === 'sidya'), g.id);
  }
  for (const k of klyuchi) assert.ok(podborKonkursov({ vozrast: k }).length >= 7, `${k} ${podborKonkursov({ vozrast: k }).length}`);
});

test('фильтр конкурсов', () => {
  assert.equal(podborKonkursov({}).length, 40);
  const bez = podborKonkursov({ rekvizit: 'bez' }); const s = podborKonkursov({ rekvizit: 's' });
  assert.ok(bez.length + s.length === 40 && bez.every((g) => g.nuzhno === 'ничего') && s.every((g) => g.rekvizit));
  assert.ok(podborKonkursov({ format: 'tiho' }).every((g) => g.shum === 0) && podborKonkursov({ format: 'sidya' }).every((g) => g.format === 'sidya') && podborKonkursov({ format: 'dvizh' }).every((g) => g.format === 'dvizh'));
  assert.ok(podborKonkursov({ minut: '5' }).every((g) => g.min <= 5) && podborKonkursov({ minut: '4' }).length >= 2);
  assert.ok(podborKonkursov({ detey: '2' }).every((g) => g.ot <= 2) && podborKonkursov({ detey: '35' }).every((g) => g.do >= 35));
  assert.ok(podborKonkursov({ poisk: 'бумага' }).length >= 1 && podborKonkursov({ poisk: 'такогонет' }).length === 0);
  assert.deepEqual(podborKonkursov({ poisk: 'карандаш' }).map((g) => g.id), ['karandash', 'korablik', 'cep', 'ladoshka', 'orkestr', 'progulka']);
  const vm = podborKonkursov({ vmeste: 'da' }); assert.ok(vm.length >= 10 && vm.every((g) => g.vmeste) && vm.length + podborKonkursov({ vmeste: 'net' }).length === 40);
});

test('20 загадок: ответы разные и не названы в загадке, строки ровные', () => {
  assert.equal(ZAGADKI.length, 20);
  for (const k of ['id', 'otvet', 'vopros']) assert.equal(new Set(ZAGADKI.map((q) => prosto(q[k]))).size, 20, k);
  for (const q of ZAGADKI) {
    assert.equal(q.stroki.length, 4, q.id);
    for (const slovo of prosto(q.otvet).split(/[ -]/).filter((x) => x.length > 2)) assert.ok(!prosto(q.vopros).split(/[^а-я]+/).some((x) => x.startsWith(slovo.slice(0, Math.max(3, slovo.length - 2)))), `${q.id}: ответ виден`);
    const n = q.stroki.map(slogov); assert.ok(n.every((x) => x === 7 || x === 8), `${q.id}: слогов ${n}`);
  }
});

test('стихи: строчки ровные, рифма не на пустом месте', () => {
  assert.equal(STIHI.length, 24); assert.equal(new Set(STIHI.map((q) => q.id)).size, STIHI.length);
  for (const komu of new Set(STIHI.map((q) => q.komu))) assert.equal(STIHI.filter((q) => q.komu === komu).length, 4, komu);
  for (const s of STIHI) {
    const n = s.tekst.split('\n').map(slogov); assert.equal(n.length, 4, s.id);
    assert.ok(Math.max(...n) - Math.min(...n) <= 1 && (n[0] === n[2] || n[0] === n[3]), `${s.id}: слогов ${n}`);
  }
});

test('викторина и подписи', () => {
  assert.equal(VIKTORINA.length, 20); assert.equal(new Set(VIKTORINA.map((q) => q.vopros)).size, 20);
  for (const q of VIKTORINA) assert.ok(q.vopros.endsWith('?') && q.otvet && q.istochnik.length > 5 && !/[.]$/.test(q.otvet), q.id);
  assert.equal(PODPISI.length, 12); assert.equal(new Set(PODPISI).size, 12); assert.equal(ISTORIYA.length, 4);
});

test('спрятанные цветы, цепочка слов и купоны', () => {
  const g = (id) => KONKURSY.find((q) => q.id === id).pravila.join(' '); const bukvy = (s) => prosto(s).replace(/[^а-я]/g, '');
  for (const [f, o] of FRAZY) { assert.ok(bukvy(f).includes(o), f); assert.ok(!prosto(f).split(/[^а-я]+/).includes(o), f); }
  for (const m of g('cvetok').matchAll(/«([^»]+)». \(([а-я]+)\)/g)) assert.ok(bukvy(m[1]).includes(m[2]), m[2]);
  const c = ['март', 'трава', 'апрель', 'лужа', 'аист']; for (let i = 1; i < c.length; i++) assert.equal(c[i - 1].replace(/ь$/, '').at(-1), c[i][0]);
  assert.ok([...g('telegramma').match(/«(Вчера[^»]+)»/)[1].split(' ')].map((x) => x[0]).join('') === 'ВЕСНА');
  assert.equal(KUPONY.length, 12); assert.equal(new Set(KUPONY.map((q) => q[0])).size, 12); assert.ok(!/убер|убор|помою|посуд|приготов|полы/.test(prosto(JSON.stringify(KUPONY))));
});

test('тексты: тире, имена, запретные темы', () => {
  const t = JSON.stringify(VSE); const n = prosto(t);
  assert.ok(!t.includes('\u2014') && !/ {2}|https?:|undefined/.test(t));
  assert.ok(!/завязыва[а-я]* глаз|спичк|зажигалк|петард|на скорость|пистолет|автомат|ружь|танк|граната|войн|оруж|алкогол|пиво|шампанск|слабый пол|настоящий мужчина|георгиевск|герб|за пять минут|за минуту/.test(n), n.match(/.{20}(спичк|на скорость|войн|герб|танк|пиво|за минуту|за пять минут).{10}/)?.[0]);
  for (const imya of ['Маша', 'Саша', 'Аня', 'Ваня', 'Даша', 'Дима', 'Серёжа']) assert.ok(!t.includes(imya), imya);
  assert.deepEqual([formatMinut(21), formatMinut(12), formatLyudey(2), formatKonkursov(40), formatKonkursov(1)], ['21\u00a0минута', '12\u00a0минут', '2\u00a0участника', '40\u00a0игр', '1\u00a0игра']);
  for (const s of SCENARII) assert.ok(!/undefined/.test(htmlPlana(gotovyyPlan(s))));
});

test('листы: по 14 наборов, кегль, ничего не пропало', () => {
  const chistyy = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&#160;|\u00a0/g, ' ').replace(/\s+/g, ' ');
  let konkursy = '';
  for (const q of Object.values(NABORY)) {
    assert.equal(q.LISTY.length, 14);
    for (const l of q.LISTY) {
      const s = l.listy(); assert.ok(s.length >= 1 && s.length <= 4, `${l.id}: ${s.length}`);
      for (const x of s) for (const m of x.matchAll(/<text[^>]*font-size="([\d.]+)"[^>]*>([^<]*)/g)) if (!/книжкой/i.test(m[2])) assert.ok(Number(m[1]) >= 4.39, `${l.id}: кегль ${m[1]} «${m[2]}»`);
      if (l.id.includes('konkursy-')) konkursy += ` ${s.map(chistyy).join(' ')}`;
    }
  }
  const bezPr = (s) => s.replace(/&quot;/g, '"').replace(/\s/g, '');
  for (const g of KONKURSY) for (const s of [...g.pravila, g.itog, g.vzroslomu]) assert.ok(bezPr(konkursy).includes(bezPr(s)), `${g.id}: ${s}`);
});
