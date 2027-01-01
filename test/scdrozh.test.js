import assert from 'node:assert/strict';
import test from 'node:test';
import { FANTY, formatGostey, formatMinut, gotovyyPlan, GRUPPY_IGR, htmlIgry, htmlOtveta, IGRY, KARTY_POISKA, listyScenariya, podborIgr, PREDSKAZANIYA, SCENARII, SLOVA_POKAZAT, sobratScenariy, STIHI, summaMinut, VOPROSY_OB_IMENINNIKE, VOZRASTY, ZAGADKI, zagadkiPo } from '../site/js/engine/scdrozh.js';
import { shirina } from '../site/js/engine/shirina.js';
import { NABORY } from '../scripts/lib/scdrozh-nabor.mjs';

const VSE = { SCENARII, IGRY, ZAGADKI, FANTY, VOPROSY_OB_IMENINNIKE, KARTY_POISKA, PREDSKAZANIYA, STIHI, SLOVA_POKAZAT };
const prosto = (s) => s.toLowerCase().replace(/ё/g, 'е');

test('сценарии: восемь возрастов, сумма минут, начало, стол и прощание', () => {
  assert.deepEqual(SCENARII.map((s) => s.vozrastKey), VOZRASTY.map(([k]) => k));
  for (const s of SCENARII) {
    assert.equal(summaMinut(s.etapy), s.minut, s.id);
    assert.deepEqual([s.etapy[0].tip, s.etapy.at(-2).tip, s.etapy.at(-1).tip], ['start', 'stol', 'final'], s.id);
    assert.ok(s.etapy.filter((e) => e.tip === 'delo').length >= 3, s.id);
    assert.ok(gotovyyPlan(s).podgotovka.length >= 3, s.id);
    for (const k of ['dvoe', 'desyat', 'zapasnaya', 'uspokoit']) assert.ok(s[k].length > 50, `${s.id} ${k}`);
    for (const e of s.etapy) {
      assert.ok(e.ot <= e.min && e.min <= e.do && e.slova.length > 120 && e.chto.length > 20, `${s.id}: ${e.nazv}`);
      if (e.igra) assert.ok(IGRY.some((g) => g.id === e.igra), e.igra);
      if (e.posle) assert.ok(s.etapy.some((q) => q.nazv === e.posle));
      if (e.slovo) { assert.equal(zagadkiPo(e.zagadki).map((q) => q.otvet[0]).join(''), e.slovo); assert.ok(e.chto.includes(e.slovo)); }
    }
    assert.ok(IGRY.some((g) => g.id === s.zapasIgra), s.zapasIgra);
  }
});

test('конструктор: все сочетания дают точное время и только подходящие задания', () => {
  for (const [vozrast] of VOZRASTY) for (const gostey of [2, 3, 4, 7, 8, 11, 15]) for (const minut of [30, 45, 60, 75, 90, 105, 120, 150, 180]) for (const mesto of ['kvartira', 'dvor']) for (const shum of ['tiho', 'umerenno', 'mozhno']) {
    const kto = `${vozrast} ${gostey} ${minut} ${mesto} ${shum}`; const p = sobratScenariy({ vozrast, gostey: String(gostey), minut: String(minut), mesto, shum });
    assert.equal(summaMinut(p.etapy), minut, kto);
    assert.equal(new Set(p.etapy.map((e) => e.nazv)).size, p.etapy.length, kto);
    assert.deepEqual([p.etapy[0].tip, p.etapy.at(-1).tip, p.etapy.filter((e) => e.tip === 'stol').length], ['start', 'final', 1], kto);
    assert.ok(p.etapy.some((e) => ['delo', 'igra'].includes(e.tip)), `${kto}: нет ни одного дела`);
    for (const e of p.etapy.filter((x) => x.tip !== 'otdyh')) {
      const q = e.tip === 'igra' ? IGRY.find((g) => g.id === e.id) : SCENARII.find((s) => s.vozrastKey === vozrast).etapy.find((x) => x.nazv === e.nazv);
      assert.ok(q.shum <= { tiho: 0, umerenno: 1, mozhno: 2 }[shum] && !(mesto === 'dvor' && q.dom), `${kto}: ${e.nazv}`);
      assert.ok(e.min >= (e.ot ?? 5), `${kto}: ${e.nazv} ${e.min}`);
      if (e.tip !== 'stol') assert.ok(e.min <= e.do, `${kto}: ${e.nazv} ${e.min} из ${e.do}`);
      if (e.tip === 'igra') assert.ok(q.vozrast.includes(vozrast) && gostey + 1 >= q.minLyudey && gostey + 1 <= q.maxLyudey, `${kto}: ${e.nazv}`);
      if (e.posle) assert.ok(p.etapy.some((x) => x.nazv === e.posle), kto);
      for (const n of e.nado) assert.ok(p.podgotovka.includes(n), `${kto}: ${n}`);
    }
    const stol = p.etapy.find((e) => e.tip === 'stol'); assert.ok(stol.min <= stol.do + 10, `${kto}: стол ${stol.min}`);
    const pauza = p.etapy.find((e) => e.tip === 'otdyh')?.min ?? 0; assert.ok(pauza <= ({ '3-4': 90, '5-6': 70 }[vozrast] ?? 35), `${kto}: пауза ${pauza}`);
    assert.ok(!/undefined|NaN/.test(htmlOtveta(p)), kto);
    const l = listyScenariya(p).flat();
    assert.ok(l.filter((q) => q.t).every((q) => q.size >= 4.2 || q.x === 105), kto);
    assert.ok(l.every((q) => !q.t || (q.y <= 281 && (q.x === 105 ? shirina(q.t, q.size, true) <= 182 : q.x + shirina(q.t, q.size, Boolean(q.zhirno)) * 1.05 <= 197))), kto);
    const t = l.filter((q) => q.t && q.y !== 15).map((q) => q.t).join(' ');
    for (const e of p.etapy) assert.ok(t.replace(/\s+/g, ' ').includes((e.slova ?? e.pravila.join(' ')).replace(/\s+/g, ' ')), `${kto}: в файле нет «${e.nazv}»`);
  }
});

test('конструктор: обычные условия дают готовый сценарий, странный ввод не ломает', () => {
  for (const s of SCENARII) {
    const p = sobratScenariy({ vozrast: s.vozrastKey, gostey: 5, minut: s.minut, mesto: 'kvartira', shum: 'mozhno' });
    assert.deepEqual(p.etapy.map((e) => [e.nazv, e.min]), s.etapy.map((e) => [e.nazv, e.min]), s.id);
  }
  for (const [vvod, gostey] of [['', 6], ['абв', 6], ['0', 2], ['99', 15], ['-4', 2], ['4.6', 5]]) assert.equal(sobratScenariy({ gostey: vvod }).gostey, gostey, vvod);
  assert.equal(sobratScenariy({ minut: '5' }).minut, 30); assert.equal(sobratScenariy({ minut: '999' }).minut, 180); assert.equal(sobratScenariy({ vozrast: 'x' }).vozrast, '7-8');
});

test('60 игр: поля, группы, выбор для каждого возраста', () => {
  assert.equal(IGRY.length, 60);
  for (const k of ['id', 'nazv', 'neObidet', 'vzroslomu']) assert.equal(new Set(IGRY.map((g) => g[k])).size, 60, k);
  for (const [k] of GRUPPY_IGR) assert.equal(IGRY.filter((g) => g.gruppa === k).length, 10, k);
  const klyuchi = VOZRASTY.map(([k]) => k);
  for (const g of IGRY) {
    assert.ok(g.pravila.length >= 3 && g.pravila.length <= 6 && g.minut >= 5 && g.minut <= 15 && g.minLyudey >= 2 && g.minLyudey < g.maxLyudey, g.id);
    assert.ok(g.vozrast.every((v) => klyuchi.includes(v)), g.id);
    assert.equal(g.rekvizit, g.nuzhno !== 'ничего', g.id);
    assert.ok(!/undefined/.test(htmlIgry(g)));
    if (g.vozrast.some((v) => ['semya', 'yubiley'].includes(v))) assert.ok(g.dvizhenie === 'sidya' || g.id === 'pokazhi', g.id);
  }
  assert.ok(IGRY.filter((g) => g.gruppa === 'bez').every((g) => !g.rekvizit) && IGRY.filter((g) => g.gruppa === 'dvizhenie').every((g) => g.dvizhenie === 'dvizhenie'));
  for (const k of klyuchi) assert.ok(podborIgr({ vozrast: k }).length >= 12, k);
});

test('безопасность: без шаров, огня, завязанных глаз и еды на скорость', () => {
  const t = prosto(JSON.stringify([SCENARII, IGRY, FANTY]));
  assert.ok(!/завяза[^"]{0,12}глаз|спичк|зажиг|зажж|бенгаль|хлопушк|петард|на скорость|кто быстрее съе|пистолет|ружь/.test(t));
  assert.ok(!/шарик|воздушн/.test(t));
  for (const g of IGRY.filter((q) => q.vozrast.includes('3-4'))) assert.ok(!/монет|пуговк|бусин(?!\b)|горошин|скрепк/.test(prosto([g.nuzhno, ...g.pravila].join(' '))), g.id);
});

test('фильтр игр', () => {
  assert.equal(podborIgr({}).length, 60);
  assert.ok(podborIgr({ rekvizit: 'bez' }).every((g) => !g.rekvizit) && podborIgr({ rekvizit: 's' }).every((g) => g.rekvizit));
  assert.equal(podborIgr({ rekvizit: 'bez' }).length + podborIgr({ rekvizit: 's' }).length, 60);
  assert.ok(podborIgr({ dvizhenie: 'tiho' }).every((g) => g.shum === 0) && podborIgr({ dvizhenie: 'sidya' }).every((g) => g.dvizhenie === 'sidya'));
  assert.ok(podborIgr({ minut: '7' }).every((g) => g.minut <= 7) && podborIgr({ minut: '7' }).length >= 5);
  assert.ok(podborIgr({ gostey: '2' }).every((g) => g.minLyudey <= 3)); assert.ok(podborIgr({ gostey: '15' }).every((g) => g.maxLyudey >= 16));
  assert.deepEqual(podborIgr({ poisk: 'мост' }).map((g) => g.id), ['mashinka', 'most']);
  assert.ok(podborIgr({ poisk: 'бумага' }).length >= 5); assert.deepEqual(podborIgr({ poisk: 'самолётик' }), podborIgr({ poisk: 'самолетик' }));
  assert.deepEqual(podborIgr({ poisk: 'такогонет' }), []);
});

test('40 загадок: ответы разные и не названы в загадке', () => {
  assert.equal(ZAGADKI.length, 40);
  for (const k of ['id', 'otvet', 'vopros']) assert.equal(new Set(ZAGADKI.map((q) => prosto(q[k]))).size, 40, k);
  for (const q of ZAGADKI) {
    assert.equal(q.stroki.length, 4, q.id);
    for (const slovo of prosto(q.otvet).split(' ')) assert.ok(!prosto(q.vopros).split(/[^а-я]+/).some((s) => s.startsWith(slovo.slice(0, Math.max(3, slovo.length - 2)))), `${q.id}: ответ виден`);
    const glasnyh = q.stroki.map((s) => s.match(/[аеёиоуыэюя]/gi).length);
    assert.ok(glasnyh.every((n) => n === 7 || n === 8), `${q.id}: слогов ${glasnyh}`);
  }
});

test('стихи: 12 штук, строчки ровные', () => {
  assert.equal(STIHI.length, 12);
  for (const s of STIHI) {
    const n = s.tekst.split('\n').map((x) => x.match(/[аеёиоуыэюя]/gi).length);
    assert.equal(n.length, 4, s.id); assert.ok(Math.max(...n) - Math.min(...n) <= 1, `${s.id}: слогов ${n}`);
  }
});

test('поиск сюрприза: пять записок, шифры расшифровываются', () => {
  assert.equal(KARTY_POISKA.length, 3);
  const CHISLA = { 1: 'А', 2: 'К', 3: 'М', 4: 'О', 5: 'С', 6: 'У' };
  const RAZGADKA = {
    naoborot: (s) => [...s].reverse().join(''), pervye: (s) => s.split(', ').map((x) => x[0]).join(''), glasnye: (s) => s,
    chisla: (s) => s.split(' ').map((x) => CHISLA[x]).join(''), cherez: (s) => [...s].filter((_, i) => i % 2).join(''),
  };
  for (const k of KARTY_POISKA) {
    assert.equal(k.zapiski.length, 5); assert.equal(new Set(k.zapiski.map((q) => q.mesto)).size, 5);
    for (const q of k.zapiski) if (q.shifr) { const [vid, shifr, otvet] = q.shifr; assert.ok(q.zagadka.includes(shifr)); assert.equal(RAZGADKA[vid](shifr), vid === 'glasnye' ? otvet.replace(/[АЕЁИОУЫЭЮЯ]/g, '') : otvet); }
  }
  assert.equal(KARTY_POISKA[2].zapiski.filter((q) => q.shifr).length, 5);
});

test('путаницы из букв собираются в слова', () => {
  const g = IGRY.find((q) => q.id === 'vinegret'); const bukvy = (s) => [...s.toUpperCase()].sort().join('');
  const a = g.pravila[0].match(/[А-Я]{4,}/g); const b = g.pravila[2].replace(/^.*?: |\.$/g, '').split(', ');
  assert.equal(a.length, 5); assert.deepEqual(a.map(bukvy), b.map(bukvy));
});

test('фанты, вопросы, предсказания, слова для показа', () => {
  for (const [a, n] of [[FANTY.map((q) => q.tekst), 30], [VOPROSY_OB_IMENINNIKE, 30], [PREDSKAZANIYA, 20], [SLOVA_POKAZAT, 30]]) { assert.equal(a.length, n); assert.equal(new Set(a.map(prosto)).size, n); }
  assert.equal(FANTY.filter((q) => q.vozrast === '5+').length, 15);
});

test('тексты: тире, имена, двойные пробелы, склонения', () => {
  const t = JSON.stringify(VSE);
  assert.ok(!t.includes('\u2014') && !/ {2}|https?:|undefined/.test(t));
  for (const imya of ['Маша', 'Саша', 'Аня', 'Ваня', 'Даша', 'Дима']) assert.ok(!t.includes(imya), imya);
  assert.deepEqual([formatMinut(21), formatMinut(12), formatGostey(2), formatGostey(5)], ['21\u00a0минута', '12\u00a0минут', '2\u00a0гостя', '5\u00a0гостей']);
});

test('листы: по 16 наборов, кегль, поля, ничего не пропало', () => {
  for (const [klyuch, papka] of [['scdrozh', 'scenariy-dnya-rozhdeniya'], ['scdrozhIgry', 'igry-na-den-rozhdeniya']]) {
    const L = NABORY[klyuch].LISTY; assert.equal(NABORY[klyuch].id, papka); assert.equal(L.length, 16);
    for (const k of ['id', 'n', 't', 'alt']) assert.equal(new Set(L.map((q) => q[k])).size, 16, k);
    assert.ok(NABORY[klyuch].svgGlavnaya().includes('<svg') && NABORY[klyuch].svgKarty().includes('<svg'));
    let vse = '';
    for (const q of L) for (const svg of q.listy()) {
      assert.ok(!/NaN|undefined|\[object|\u2014/.test(svg), q.id); let niz = 0;
      for (const [, a, s] of svg.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)) { if (s === 'книжкой.рф' || /, лист 2$/.test(s) && a.includes('y="15"')) continue; const y = Number(a.match(/(?:^| )y="([\d.]+)"/)[1]); assert.ok(Number(a.match(/font-size="([\d.]+)"/)[1]) >= 4.39 && y <= 282, `${q.id}: ${s} ${y}`); niz = Math.max(niz, y); vse += `${s} `; }
      assert.ok(niz >= 150, `${q.id}: ${niz}`);
    }
    const chist = (s) => s.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' '); vse = chist(vse);
    const nado = klyuch === 'scdrozh' ? [...SCENARII.flatMap((s) => s.etapy.map((e) => e.slova)), ...PREDSKAZANIYA, ...STIHI.flatMap((s) => s.tekst.split('\n'))] : [...IGRY.flatMap((g) => [g.pravila.join(' '), g.neObidet, g.vzroslomu]), ...FANTY.map((q) => q.tekst), ...ZAGADKI.flatMap((q) => [q.vopros, q.otvet]), ...VOPROSY_OB_IMENINNIKE, ...SLOVA_POKAZAT];
    for (const s of nado) assert.ok(vse.includes(chist(s)), `${papka}: пропало «${s.slice(0, 60)}»`);
  }
});
