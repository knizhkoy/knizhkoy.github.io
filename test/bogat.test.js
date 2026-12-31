// Тесты движка и наборов листов страницы «Богатства, отданные людям».
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filtrLyudey,
  LYUDI,
  sobratListyProekta,
  sobratRasskaz,
  sobratZnakomyy,
  VIKTORINA,
  VOPROSY_KLASS,
  vozrast,
  ZN_OBRAZCY,
  ZN_ROLI,
} from '../site/js/engine/bogat.js';
import { NABORY } from '../scripts/lib/bogat-nabor.mjs';

const schetPredlozheniy = (arr) => arr.length;

test('ровно 36 людей прошлого с верными датами и 7–9 предложениями в рассказе', () => {
  assert.equal(LYUDI.length, 36);
  const ids = new Set();
  for (const p of LYUDI) {
    assert.ok(!ids.has(p.id), `повтор id: ${p.id}`);
    ids.add(p.id);
    assert.ok(p.rozhdenie < p.smert, `${p.imya}: рождение >= смерти`);
    const v = vozrast(p);
    assert.ok(v > 15 && v <= 105, `${p.imya}: странный возраст ${v}`);
    assert.ok(p.kem.length > 3 && p.dlyaLyudey.length > 10 && p.sluchay.length > 10 && p.urok.length > 10);
    const n = schetPredlozheniy(p.rasskaz);
    assert.ok(n >= 7 && n <= 9, `${p.imya}: предложений ${n}`);
    assert.ok(!JSON.stringify(p).includes('\u2014'), `${p.imya}: длинное тире`);
  }
});

test('500 случайных рассказов о знакомом без пустых мест и с верным родом', () => {
  const imenaM = ['Игорь Сергеевич', 'Миша', 'Петя', 'дядя Коля'];
  const imenaF = ['Светлана Петровна', 'Ольга Николаевна', 'бабушка Катя', 'Лена'];
  for (let i = 0; i < 500; i++) {
    const rol = ZN_ROLI[i % ZN_ROLI.length][0];
    const rod = i % 2 === 0 ? 'f' : 'm';
    const avtorRod = i % 3 === 0 ? 'f' : 'm';
    const imya = rod === 'f' ? imenaF[i % imenaF.length] : imenaM[i % imenaM.length];
    const r = sobratZnakomyy({ rol, rod, avtorRod, imya }, i);
    assert.ok(r.tekst.length > 80);
    assert.ok(!r.tekst.includes('\u2014'), 'найдено длинное тире');
    assert.ok(!/undefined|null|NaN|\[/.test(r.tekst), `плохой кусок: ${r.tekst}`);
    if (rod === 'f') assert.ok(r.tekst.includes(' Она '), `ожидался женский род: ${r.tekst}`);
    else assert.ok(r.tekst.includes(' Он '), `ожидался мужской род: ${r.tekst}`);
    if (r.tekst.includes('спросил')) {
      assert.equal(r.tekst.includes('спросила'), avtorRod === 'f');
    }
  }
});

test('рассказ для класса: 5, 8 и 12 предложений, разные ответы дают разный текст', () => {
  for (const n of [5, 8, 12]) {
    const r = sobratRasskaz({ chelovekId: 'pirogov', uchenik: 'Коля', klass: '3 «А»' }, n);
    assert.equal(r.length, n);
    for (const s of r) {
      assert.ok(s.tekst.length > 10);
      assert.ok(s.varianty.length >= 2);
      assert.ok(!s.tekst.includes('\u2014'));
    }
  }
  const a = sobratRasskaz({ chelovekId: 'pirogov', uchenik: 'Коля' }, 8).map((x) => x.tekst).join(' ');
  const b = sobratRasskaz({ chelovekId: 'lomonosov', uchenik: 'Лена', uchenikRod: 'f' }, 8).map((x) => x.tekst).join(' ');
  assert.notEqual(a, b);
});

test('40 вопросов викторины: уникальные, верный ответ на разных местах, есть пояснения', () => {
  assert.equal(VIKTORINA.length, 40);
  const voprosy = new Set();
  const pozicii = [0, 0, 0, 0];
  for (const q of VIKTORINA) {
    assert.ok(!voprosy.has(q.vopros), `повтор вопроса: ${q.vopros}`);
    voprosy.add(q.vopros);
    assert.equal(q.varianty.length, 4);
    assert.ok(q.verno >= 0 && q.verno < 4);
    pozicii[q.verno]++;
    assert.ok(q.poyasnenie.length > 10);
    assert.ok(!JSON.stringify(q).includes('\u2014'));
  }
  for (const c of pozicii) assert.ok(c >= 5, `плохое распределение ответов: ${pozicii}`);
});

test('12 вопросов класса и 5 образцов о знакомом', () => {
  assert.equal(VOPROSY_KLASS.length, 12);
  assert.equal(ZN_OBRAZCY.length, 5);
  for (const [q, a] of VOPROSY_KLASS) {
    assert.ok(q.length > 5 && a.length > 10);
    assert.ok(!q.includes('\u2014') && !a.includes('\u2014'));
  }
  for (const o of ZN_OBRAZCY) {
    assert.ok(o.tekst.length > 100 && !o.tekst.includes('\u2014'));
  }
});

test('листы проекта для PDF: 2 листа, без NaN/undefined и без URL сайта', () => {
  const listy = sobratListyProekta({ chelovekId: 'tretyakov', uchenik: 'Лена', klass: '3 «Б»', gorod: 'Пермь' });
  assert.equal(listy.length, 2);
  const raw = JSON.stringify(listy);
  assert.ok(!/NaN|undefined|null|книжкой\.рф|http/.test(raw));
  assert.ok(!raw.includes('\u2014'));
});

test('фильтр 36 людей работает по направлению и поиску', () => {
  assert.equal(filtrLyudey('vse', '').length, 36);
  const vrachi = filtrLyudey('vrach', '');
  assert.equal(vrachi.length, 6);
  assert.ok(filtrLyudey('vse', 'пенициллин').some((x) => x.id === 'ermoleva'));
});

test('набор листов богат: папка bogatstva-otdannye-lyudyam и 6 уникальных наборов', () => {
  const q = NABORY.bogat;
  assert.ok(q);
  assert.equal(q.id, 'bogatstva-otdannye-lyudyam');
  assert.equal(q.LISTY.length, 6);
  const ids = new Set(q.LISTY.map((x) => x.id));
  assert.equal(ids.size, 6);
});
