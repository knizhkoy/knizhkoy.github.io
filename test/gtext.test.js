import test from 'node:test';
import assert from 'node:assert/strict';
import {
  IMENA,
  podschitat,
  razborPredlozheniya,
  ryba,
  sluchaynyeSlova,
  sostavitPredlozhenie,
  sozdatGen,
  vseZavyazki,
  zavyazka,
} from '../site/js/engine/gtext.js';
import { RAZBOR_SHABLONY, SHABLONY, SLOVA, TAB_GLAG, TAB_PRIL, TAB_SUSHCH } from '../site/js/engine/gtext-slova.js';

const VIDY_K = ['delovoy', 'priroda', 'gorod', 'kuhnya', 'lat'];

test('словари и шаблоны не меньше требуемых размеров', () => {
  const vseShabl = Object.values(SHABLONY).reduce((s, a) => s + a.length, 0);
  assert.ok(vseShabl >= 160, `шаблонов: ${vseShabl}`);
  const vseSlova = new Set([...SLOVA.sushch, ...SLOVA.pril, ...SLOVA.glag]);
  assert.ok(vseSlova.size >= 900, `уникальных слов: ${vseSlova.size}`);
  const zav = vseZavyazki();
  for (const k of ['geroy', 'mesto', 'predmet', 'pomeha']) {
    assert.equal(zav[k].length, 40, `завязка ${k}`);
    assert.equal(new Set(zav[k]).size, 40, `повторы в ${k}`);
  }
});

test('1000 текстов: точное число знаков, слов и предложений', () => {
  let provereno = 0;
  for (let i = 1; i <= 250; i += 1) {
    const vid = VIDY_K[i % VIDY_K.length];
    const targetZn = 25 + (i * 19) % 420;
    const r1 = ryba({ vid, rezhim: 'znaki', skolko: targetZn, nomer: i });
    assert.equal(r1.oshibka, '');
    assert.equal(r1.chistyyTekst.length, targetZn, `znaki mismatch i=${i} vid=${vid} want=${targetZn} got=${r1.chistyyTekst.length}`);

    const targetBez = 20 + (i * 17) % 350;
    const r2 = ryba({ vid, rezhim: 'znaki_bez', skolko: targetBez, nomer: i });
    assert.equal(r2.oshibka, '');
    assert.equal(r2.chistyyTekst.replace(/\s+/g, '').length, targetBez, `znaki_bez mismatch i=${i} vid=${vid}`);

    const targetSl = 1 + (i * 7) % 90;
    const r3 = ryba({ vid, rezhim: 'slova', skolko: targetSl, nomer: i });
    assert.equal(r3.oshibka, '');
    const slCount = r3.chistyyTekst.trim().split(/\s+/).filter(Boolean).length;
    assert.equal(slCount, targetSl, `slova mismatch i=${i} vid=${vid}`);

    const targetPr = 1 + (i * 5) % 24;
    const r4 = ryba({ vid, rezhim: 'predlozheniya', skolko: targetPr, nomer: i });
    assert.equal(r4.oshibka, '');
    assert.equal(podschitat(r4.chistyyTekst).predlozheniya, targetPr, `predlozheniya mismatch i=${i} vid=${vid}`);
    provereno += 4;
  }
  assert.equal(provereno, 1000);
});

test('согласование рода, числа и падежа совпадает с таблицей форм', () => {
  const rng = sozdatGen(42);
  for (const vid of ['delovoy', 'priroda', 'gorod', 'kuhnya']) {
    for (let i = 0; i < 60; i += 1) {
      const sh = '{Ai} {Ni} {Vp}. Без {Ar} {Nr}. Вижу {Av} {Nv}. Рядом с {At} {Nt}. Думаю о {Ap} {Np}.';
      const r = sostavitPredlozhenie(vid, sh, rng);
      assert.ok(TAB_SUSHCH[vid].includes(r.sushch));
      assert.ok(TAB_PRIL[vid].includes(r.pril));
      assert.ok(TAB_GLAG[vid].includes(r.glag));
      const p = r.pril[r.rod];
      const n = r.sushch;
      const g = r.glag[r.rod];
      const oz = `${p.i[0].toUpperCase()}${p.i.slice(1)} ${n.i} ${g}. Без ${p.r} ${n.r}. Вижу ${p.v} ${n.v}. Рядом с ${p.t} ${n.t}. Думаю о ${p.p} ${n.p}.`;
      assert.equal(r.tekst, oz);
    }
  }
});

test('в абзацах нет повторов предложений', () => {
  for (let i = 1; i <= 50; i += 1) {
    const vid = VIDY_K[i % VIDY_K.length];
    const r = ryba({ vid, rezhim: 'abzacy', skolko: 5, nomer: i });
    assert.equal(r.oshibka, '');
    const abzacy = r.chistyyTekst.split('\n\n');
    assert.equal(abzacy.length, 5);
    for (const ab of abzacy) {
      const preds = ab.split(/(?<=[.!?])\s+/).filter(Boolean);
      assert.equal(new Set(preds).size, preds.length, `повтор в абзаце: ${ab}`);
    }
  }
});

test('номер партии повторяет тот же результат', () => {
  const a = ryba({ vid: 'priroda', rezhim: 'abzacy', skolko: 3, nomer: 777 });
  const b = ryba({ vid: 'priroda', rezhim: 'abzacy', skolko: 3, nomer: 777 });
  const c = ryba({ vid: 'priroda', rezhim: 'abzacy', skolko: 3, nomer: 778 });
  assert.equal(a.tekst, b.tekst);
  assert.notEqual(a.tekst, c.tekst);
  assert.equal(zavyazka({ nomer: 123 }).tekst, zavyazka({ nomer: 123 }).tekst);
  assert.deepEqual(sluchaynyeSlova({ skolko: 10, nomer: 55 }).slova, sluchaynyeSlova({ skolko: 10, nomer: 55 }).slova);
});

test('случайные слова: количество, длина, первая буква и без дублей', () => {
  const r = sluchaynyeSlova({ chast: 'sushch', skolko: 15, minLen: 5, maxLen: 8, nomer: 9 });
  assert.equal(r.oshibka, '');
  assert.equal(r.slova.length, 15);
  assert.equal(new Set(r.slova).size, 15);
  for (const w of r.slova) {
    assert.ok(w.length >= 5 && w.length <= 8, w);
    assert.ok(SLOVA.sushch.includes(w), w);
  }
  const rb = sluchaynyeSlova({ chast: 'vse', skolko: 10, bukva: 'п', nomer: 3 });
  assert.equal(rb.oshibka, '');
  for (const w of rb.slova) assert.equal(w[0], 'п');
  assert.ok(sluchaynyeSlova({ skolko: 0 }).oshibka);
  assert.ok(sluchaynyeSlova({ skolko: 51 }).oshibka);
});

test('разбор предложения совпадает с его построением', () => {
  for (const tip of ['prostoe', 'odnorodnye', 'obrashchenie', 'slozhnoe']) {
    const r = razborPredlozheniya({ tip, nomer: 11 });
    assert.equal(r.tip, tip);
    const sobrano = r.chasti.map((c) => c.t + (c.punc || '')).join(' ');
    assert.equal(r.predlozhenie, sobrano);
    const podl = r.chasti.filter((c) => c.rol === 'podl');
    const skaz = r.chasti.filter((c) => c.rol === 'skaz');
    assert.ok(podl.length > 0 || skaz.length > 0);
    if (tip === 'obrashchenie') assert.ok(r.chasti.some((c) => c.rol === 'obr'));
    if (tip === 'slozhnoe') assert.ok(r.chasti.some((c) => c.rol === 'sojuz'));
  }
  assert.equal(RAZBOR_SHABLONY.length, 48);
});

test('имена только из разрешённого списка и нет длинного тире', () => {
  const razr = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];
  assert.deepEqual([...IMENA].sort(), [...razr].sort());
  const vse = JSON.stringify([SHABLONY, SLOVA, vseZavyazki(), RAZBOR_SHABLONY]);
  assert.ok(!vse.includes('\u2014'), 'найдено длинное тире');
});

test('неверный ввод в ryba даёт понятную подсказку', () => {
  assert.ok(ryba({ rezhim: 'abzacy', skolko: 0 }).oshibka);
  assert.ok(ryba({ rezhim: 'slova', skolko: -5 }).oshibka);
  assert.ok(ryba({ rezhim: 'znaki', skolko: 'абв' }).oshibka);
  assert.ok(ryba({ rezhim: 'abzacy', skolko: 999 }).oshibka);
});
