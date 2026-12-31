import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MIN_KLASS_PREDMETA,
  PREDMETY,
  TEMY,
  VIDY,
  VOPROSY_TEMA,
  VREMENA,
  druguyuTemu,
  formatDateRu,
  listPlanPdf,
  parseDateInput,
  planPoDnyam,
  podborTem,
  proveritOtvetTemy,
  sobratVvedenie,
  temaPoId,
  voprosyTemy,
} from '../site/js/engine/tem59.js';

function norm(s) {
  return String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

test('В банке ровно 400 тем: по 80 на каждый класс 5–9', () => {
  assert.equal(TEMY.length, 400);
  for (const k of [5, 6, 7, 8, 9]) {
    const cnt = TEMY.filter((t) => t.k === k).length;
    assert.equal(cnt, 80, `Ожидалось 80 тем для ${k} класса, получено ${cnt}`);
  }
});

test('Предметы не появляются раньше своего класса, поля заполнены', () => {
  const predSet = new Set(PREDMETY.map(([k]) => k));
  const vidSet = new Set(VIDY.map(([k]) => k));
  const vremSet = new Set(VREMENA.map(([k]) => k));

  for (const t of TEMY) {
    assert.ok(predSet.has(t.pr), `Неизвестный предмет у ${t.id}: ${t.pr}`);
    assert.ok(vidSet.has(t.vid), `Неизвестный вид у ${t.id}: ${t.vid}`);
    assert.ok(vremSet.has(t.vremya), `Неизвестный срок у ${t.id}: ${t.vremya}`);
    assert.ok(t.k >= (MIN_KLASS_PREDMETA[t.pr] ?? 5), `Предмет ${t.pr} раньше класса у ${t.id}`);
    assert.ok(t.n && t.n.length >= 6, `Пустое или короткое название у ${t.id}`);
    assert.ok(t.vopros && t.vopros.length >= 8, `Короткий вопрос у ${t.id}`);
    assert.ok(t.cel && t.cel.length >= 8, `Короткая цель у ${t.id}`);
    assert.ok(Array.isArray(t.zadachi) && t.zadachi.length >= 3 && t.zadachi.length <= 4, `Задач не 3–4 у ${t.id}`);
    assert.ok(Array.isArray(t.plan) && t.plan.length >= 4 && t.plan.length <= 6, `Шагов не 4–6 у ${t.id}`);
    assert.ok(t.pokazat && t.pokazat.length >= 5, `Нет «что показать» у ${t.id}`);
    assert.ok(t.trudnost && t.trudnost.length >= 5, `Нет трудности у ${t.id}`);
    for (const s of t.plan) {
      assert.ok(s.length <= 160, `Шаг длиннее 160 знаков у ${t.id}: (${s.length}) ${s}`);
    }
  }
});

test('Уникальность id, названий, вопросов, целей, задач и шагов (не больше 2 повторов)', () => {
  const checkMax = (label, arr, maxAllowed) => {
    const map = new Map();
    for (const raw of arr) {
      const key = norm(raw);
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    const bad = [...map.entries()].filter(([, c]) => c > maxAllowed);
    assert.equal(bad.length, 0, `${label}: найдены повторы: ${bad.slice(0, 5).map(([k, c]) => `"${k}" (${c})`).join(', ')}`);
  };

  checkMax('id', TEMY.map((t) => t.id), 1);
  checkMax('названия', TEMY.map((t) => t.n), 2);
  checkMax('вопросы', TEMY.map((t) => t.vopros), 2);
  checkMax('цели', TEMY.map((t) => t.cel), 2);
  checkMax('задачи', TEMY.flatMap((t) => t.zadachi), 2);
  checkMax('шаги', TEMY.flatMap((t) => t.plan), 2);
});

test('Нет длинного тире в банке тем и вопросах тренажёра', () => {
  for (const t of TEMY) {
    const blob = [t.n, t.vopros, t.cel, t.pokazat, t.trudnost, ...t.zadachi, ...t.plan].join(' ');
    assert.ok(!blob.includes('—'), `Найдено длинное тире в теме ${t.id}`);
  }
  for (const q of VOPROSY_TEMA) {
    const blob = [q.fraza, q.razbor, ...q.varianty].join(' ');
    assert.ok(!blob.includes('—'), `Найдено длинное тире в вопросе тренажёра: ${q.fraza}`);
  }
});

test('Подбор тем и переключение темы работают', () => {
  assert.equal(podborTem({}).length, 400);
  const k7 = podborTem({ klass: '7' });
  assert.equal(k7.length, 80);
  const bez = podborTem({ bezPokupok: true });
  assert.ok(bez.length > 0 && bez.every((t) => !t.kupit));
  const fiz = podborTem({ predmet: 'fiz' });
  assert.ok(fiz.length > 0 && fiz.every((t) => t.pr === 'fiz' && t.k >= 7));
  const him = podborTem({ predmet: 'him' });
  assert.ok(him.length > 0 && him.every((t) => t.pr === 'him' && t.k >= 8));
  const drugaya = druguyuTemu(k7, k7[0].id);
  assert.ok(drugaya && drugaya.id !== k7[0].id);
  assert.equal(temaPoId('t5-01').id, 't5-01');
});

test('500 случайных введений без пустых мест и двойных точек', () => {
  const rand = lcg(20261231);
  const dliny = ['korotko', 'obychno', 'podrobno'];
  const pochemuV = ['', 'мне интересна эта тема', 'хочу разобраться сам.'];
  const celiV = ['', 'проверить свою догадку на практике', 'сравнить два варианта.'];
  const zadV = ['', 'найти факты; провести опыт; записать вывод'];
  const gipV = ['', 'разница будет заметна сразу'];
  const kakV = ['', 'проведу измерение и запишу числа в таблицу'];

  for (let i = 0; i < 500; i++) {
    const t = TEMY[Math.floor(rand() * TEMY.length)];
    const txt = sobratVvedenie(t, {
      dlina: dliny[Math.floor(rand() * dliny.length)],
      pochemu: pochemuV[Math.floor(rand() * pochemuV.length)],
      cel: celiV[Math.floor(rand() * celiV.length)],
      zadachi: zadV[Math.floor(rand() * zadV.length)],
      gipoteza: gipV[Math.floor(rand() * gipV.length)],
      kakProveril: kakV[Math.floor(rand() * kakV.length)],
    });
    assert.ok(txt.length >= 40, `Слишком короткое введение для ${t.id}`);
    assert.ok(!txt.includes('undefined'), `undefined в введении ${t.id}`);
    assert.ok(!txt.includes('null'), `null в введении ${t.id}`);
    assert.ok(!txt.includes('..'), `Двойная точка в введении ${t.id}: ${txt}`);
    assert.ok(!txt.includes('—'), `Длинное тире в введении ${t.id}`);
  }
});

test('Даты, план по дням и структура листа PDF', () => {
  const d1 = parseDateInput('31.12.2026');
  const d2 = parseDateInput('10.01.2027');
  assert.ok(d1 && d2);
  assert.equal(formatDateRu(d1), '31.12.2026');
  assert.equal(formatDateRu(d2), '10.01.2027');
  assert.equal(parseDateInput('99.99.2026'), null);

  const t = temaPoId('t8-01');
  const pl = planPoDnyam(t, d1, d2);
  assert.equal(pl.vseDni, 11);
  assert.equal(pl.stroki.length, t.plan.length);

  const listy = listPlanPdf(t, d1, d2, 'Катя, 8 класс');
  assert.ok(Array.isArray(listy) && listy.length === 1);
  assert.equal(listy[0].vid, undefined);
  assert.ok(typeof listy[0].risovat === 'function' || Array.isArray(listy[0].bloki) || Object.keys(listy[0]).length > 0);
});

test('Тренажёр «Хорошая тема или плохая»: 30 вопросов с одним верным ответом', () => {
  const qs = voprosyTemy();
  assert.equal(qs.length, 30);
  for (const q of qs) {
    assert.ok(q.fraza && q.fraza.length >= 4);
    assert.ok(Array.isArray(q.varianty) && q.varianty.length >= 3);
    assert.ok(q.verno >= 0 && q.verno < q.varianty.length);
    assert.ok(q.razbor && q.razbor.length >= 10);
    assert.equal(proveritOtvetTemy(q, q.verno).verno, true);
    assert.equal(proveritOtvetTemy(q, (q.verno + 1) % q.varianty.length).verno, false);
  }
});
