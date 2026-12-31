import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  TEMY,
  PREDMETY,
  VIDY,
  VOPROSY_CZ,
  podborTem,
  druguyuTemu,
  sobratVvedenie,
  planPoDnyam,
  listPlanPdf,
  sklon,
  formatDateRu,
  parseDateInput,
  voprosyCeli,
  proveritOtvetyCeli,
} from '../site/js/engine/temypr.js';

test('ровно 320 тем: по 80 на каждый класс, названия, вопросы и цели не повторяются', () => {
  assert.equal(TEMY.length, 320);
  for (const k of [1, 2, 3, 4]) {
    assert.equal(TEMY.filter((t) => t.k === k).length, 80, `класс ${k}`);
  }
  const nazv = TEMY.map((t) => t.n.trim().toLowerCase());
  assert.equal(new Set(nazv).size, 320, 'повторяются названия тем');
  const voprosy = TEMY.map((t) => t.vopros.trim().toLowerCase());
  assert.equal(new Set(voprosy).size, 320, 'повторяются вопросы тем');
  const celi = TEMY.map((t) => t.cel.trim().toLowerCase());
  assert.equal(new Set(celi).size, 320, 'повторяются цели тем');
  const ids = TEMY.map((t) => t.id);
  assert.equal(new Set(ids).size, 320, 'повторяются id тем');
});

test('задачи и шаги плана уникальны (не чаще 2 раз во всём банке), каждый шаг до 110 знаков', () => {
  const zadCount = new Map();
  const planCount = new Map();
  for (const t of TEMY) {
    assert.ok(Array.isArray(t.zadachi) && t.zadachi.length >= 3 && t.zadachi.length <= 4, `число задач ${t.id}`);
    assert.ok(Array.isArray(t.plan) && t.plan.length >= 4 && t.plan.length <= 6, `число шагов ${t.id}`);
    for (const z of t.zadachi) {
      const key = z.trim().toLowerCase();
      zadCount.set(key, (zadCount.get(key) ?? 0) + 1);
    }
    for (const p of t.plan) {
      assert.ok(p.length <= 110, `шаг длиннее 110 знаков (${p.length}) в ${t.id}: ${p}`);
      const key = p.trim().toLowerCase();
      planCount.set(key, (planCount.get(key) ?? 0) + 1);
    }
  }
  for (const [k, v] of zadCount.entries()) {
    assert.ok(v <= 2, `задача повторяется ${v} раз(а): ${k}`);
  }
  for (const [k, v] of planCount.entries()) {
    assert.ok(v <= 2, `шаг плана повторяется ${v} раз(а): ${k}`);
  }
});

test('четыре файла банка существуют, старые убраны, размер каждого до 300 КБ', () => {
  const dir = new URL('../site/js/engine/', import.meta.url);
  for (const k of [1, 2, 3, 4]) {
    const fileUrl = new URL(`temypr-slova-${k}.js`, dir);
    assert.ok(fs.existsSync(fileUrl), `нет файла temypr-slova-${k}.js`);
    const size = fs.statSync(fileUrl).size;
    assert.ok(size <= 300 * 1024, `файл temypr-slova-${k}.js больше 300 КБ: ${size}`);
  }
  assert.equal(fs.existsSync(new URL('temypr-slova-12.js', dir)), false, 'остался старый файл temypr-slova-12.js');
  assert.equal(fs.existsSync(new URL('temypr-slova-34.js', dir)), false, 'остался старый файл temypr-slova-34.js');
});

test('у каждой темы заполнены все поля и нет опасных опытов', () => {
  const prSet = new Set(PREDMETY.map(([k]) => k));
  const vidSet = new Set(VIDY.map(([k]) => k));
  const zapret = /(спичк|зажигалк|костёр|костер|кислот|щёлоч|щелоч|хлор|бензин|взрыв|розетк|220\s*в|кипяток|утюг)/i;
  for (const t of TEMY) {
    assert.ok(t.n.length >= 6, `короткое название ${t.id}`);
    assert.ok(prSet.has(t.pr), `предмет ${t.id}`);
    assert.ok(vidSet.has(t.vid), `вид ${t.id}`);
    assert.ok(['vecher', 'vyh', 'dve'].includes(t.vremya), `время ${t.id}`);
    assert.equal(typeof t.kupit, 'boolean', `kupit ${t.id}`);
    assert.ok(t.vopros.endsWith('?'), `вопрос ${t.id}`);
    assert.ok(t.cel.length >= 10, `цель ${t.id}`);
    assert.ok(Array.isArray(t.zadachi) && t.zadachi.length >= 3 && t.zadachi.length <= 4, `задачи ${t.id}`);
    assert.ok(Array.isArray(t.plan) && t.plan.length >= 4 && t.plan.length <= 6, `план ${t.id}`);
    assert.ok(t.pokazat.length >= 8, `показать ${t.id}`);
    assert.ok(t.trudnost.length >= 10, `трудность ${t.id}`);
    if (t.vid === 'opyt') {
      const tekst = `${t.n} ${t.vopros} ${t.cel} ${t.zadachi.join(' ')} ${t.plan.join(' ')} ${t.trudnost}`;
      assert.equal(zapret.test(tekst), false, `опасный опыт ${t.id}: ${tekst}`);
    }
  }
});

test('нет длинного тире и лишних имён в банке тем и вопросах', () => {
  const vse = JSON.stringify({ TEMY, VOPROSY_CZ });
  assert.equal(vse.includes('\u2014'), false, 'найдено длинное тире');
  const chuzhie = /(Ваня|Саша|Маша|Даша|Таня|Серёжа|Сережа|Дима|Аня|Настя|Юля|Паша|Витя|Вера|Гриша)(?![а-яё])/g;
  assert.equal(chuzhie.test(vse), false, 'найдено имя вне разрешённого списка');
});

test('подбор тем фильтрует по классу, предмету, виду, времени и без покупок', () => {
  const f1 = podborTem({ klass: 4, predmet: 'okruzh', bezPokupok: true });
  assert.ok(f1.length > 0);
  assert.ok(f1.every((t) => t.k === 4 && t.pr === 'okruzh' && !t.kupit));
  const f2 = podborTem({ vremya: 'vecher' });
  assert.ok(f2.length >= 40);
  const f3 = podborTem({ klass: 1, vid: 'opyt' });
  assert.ok(f3.length >= 3);
  const d = druguyuTemu(f3, f3[0].id, 0.35);
  assert.ok(d && d.id !== f3[0].id);
});

test('500 случайных введений без пустых мест и двойных точек', () => {
  const dliny = ['korotko', 'obychno', 'podrobno'];
  const poch = ['', 'люблю природу', 'хочу узнать больше.', 'мы с родными заметили это во дворе'];
  const gip = ['', 'опыт получится с первого раза', 'синицы выберут семечки.'];
  const kak = ['', 'проверил это дома с линейкой', 'сделал таблицу и рисунок.'];
  let s = 12345;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

  for (let i = 0; i < 500; i++) {
    const t = TEMY[Math.floor(rnd() * TEMY.length)];
    const dlina = dliny[Math.floor(rnd() * dliny.length)];
    const txt = sobratVvedenie(t, {
      dlina,
      pochemu: poch[Math.floor(rnd() * poch.length)],
      gipoteza: gip[Math.floor(rnd() * gip.length)],
      kakProveril: kak[Math.floor(rnd() * kak.length)],
    });
    assert.ok(txt.length > 80, `короткое введение ${i}`);
    assert.equal(txt.includes('..'), false, `двойная точка: ${txt}`);
    assert.equal(/undefined|null|NaN|\[|\]|\u2014/.test(txt), false, `пустое место: ${txt}`);
    assert.ok(txt.includes('цель') || txt.includes('Цель'), 'нет слова цель');
    if (dlina !== 'korotko') {
      assert.ok(/задача|задачи/.test(txt), 'нет согласованного слова задачи');
    }
  }
});

test('склонение, даты и план по дням', () => {
  assert.equal(sklon(1, ['день', 'дня', 'дней']), 'день');
  assert.equal(sklon(2, ['день', 'дня', 'дней']), 'дня');
  assert.equal(sklon(5, ['день', 'дня', 'дней']), 'дней');
  assert.equal(sklon(11, ['день', 'дня', 'дней']), 'дней');
  assert.equal(sklon(21, ['день', 'дня', 'дней']), 'день');

  const d = parseDateInput('31.12.2026');
  assert.equal(formatDateRu(d), '31.12.2026');
  const pl = planPoDnyam(TEMY[0], '01.12.2026', '10.12.2026');
  assert.equal(pl.vseDni, 10);
  assert.equal(pl.dniSlovo, 'дней');
  assert.equal(pl.stroki[0].data, '01.12.2026');
  assert.equal(pl.stroki[pl.stroki.length - 1].data, '10.12.2026');

  const [list] = listPlanPdf(TEMY[0], '01.12.2026', '10.12.2026', 'Коля');
  const teksty = list.filter((e) => e.t);
  assert.ok(teksty.length >= 10);
  for (const el of teksty) {
    assert.equal(el.t.includes('\u2014'), false, 'длинное тире в PDF');
    assert.ok(el.y <= 284, `выход вниз в PDF: ${el.y} ${el.t}`);
  }
});

test('тренажёр «Цель или задача»: 30 вопросов, 4 уникальных варианта, без мусорных приписок', () => {
  const qs = voprosyCeli();
  assert.equal(qs.length, 30);
  const frazy = qs.map((q) => q.fraza.toLowerCase());
  assert.equal(new Set(frazy).size, 30, 'повторы вопросов');

  for (const q of qs) {
    assert.equal(q.varianty.length, 4, `число вариантов ${q.id}`);
    const norm = q.varianty.map((v) => v.trim().toLowerCase());
    assert.equal(new Set(norm).size, 4, `неуникальные варианты ${q.id}`);
    assert.ok(q.verno >= 0 && q.verno < 4, `верный индекс ${q.id}`);
    for (const v of q.varianty) {
      assert.equal(/\([^)]*\)/.test(v), false, `приписка в скобках в варианте ${q.id}: ${v}`);
      assert.equal(/неверно|ошибка|не подходит|лишний|правильный/i.test(v), false, `мусорная приписка ${q.id}: ${v}`);
    }
    assert.ok(q.razbor.length >= 25, `короткий разбор ${q.id}`);
    const res = proveritOtvetyCeli(q, q.verno);
    assert.equal(res.verno, true);
    const wrong = proveritOtvetyCeli(q, (q.verno + 1) % 4);
    assert.equal(wrong.verno, false);
  }
});
