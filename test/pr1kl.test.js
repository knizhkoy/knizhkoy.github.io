import test from 'node:test';
import assert from 'node:assert/strict';
import {
  chistoeImya,
  dneySlovom,
  listProekta,
  OFORMLENIYA,
  podborTem,
  otDevochki,
  PREDMETY,
  rasskazTemy,
  shagiVystupleniya,
  sobratProekt,
  TEMY,
  VIKTORINA,
} from '../site/js/engine/pr1kl.js';

const norm = (s) => String(s).toLowerCase().replace(/[^а-яёa-z0-9]+/g, ' ').trim();

test('в банке ровно 80 тем, по 16 на каждый предмет', () => {
  assert.equal(TEMY.length, 80);
  for (const p of PREDMETY) {
    const cnt = TEMY.filter((t) => t.predmet === p.id).length;
    assert.equal(cnt, 16, `в предмете ${p.id} должно быть 16 тем, а не ${cnt}`);
  }
});

test('все обязательные поля тем заполнены и согласованы', () => {
  const ids = new Set();
  for (const t of TEMY) {
    assert.ok(!ids.has(t.id), `повтор id: ${t.id}`);
    ids.add(t.id);
    for (const k of ['id', 'predmet', 'nazv', 'vopros', 'cel', 'chtoPokazat', 'vid', 'spros', 'nuzhno']) {
      assert.equal(typeof t[k], 'string', `${t.id}.${k}`);
      assert.ok(t[k].trim().length >= 3, `${t.id}.${k} пустое`);
    }
    assert.ok([1, 2, 3].includes(t.trudnost), `${t.id}.trudnost`);
    assert.ok(t.dney >= 1 && t.dney <= 7, `${t.id}.dney`);
    assert.ok(Array.isArray(t.lyubit) && t.lyubit.length >= 1, `${t.id}.lyubit`);
    assert.ok(t.zadachi.length >= 3 && t.zadachi.length <= 4, `${t.id}.zadachi: ${t.zadachi.length}`);
    assert.ok(t.shagi.length >= 4 && t.shagi.length <= 6, `${t.id}.shagi: ${t.shagi.length}`);
    for (const s of t.shagi) {
      assert.ok(s.length <= 110, `${t.id}: шаг длиннее 110 знаков (${s.length}): ${s}`);
    }
    assert.ok(t.rasskaz.length >= 5 && t.rasskaz.length <= 6, `${t.id}.rasskaz: ${t.rasskaz.length}`);
    for (const s of t.rasskaz) {
      const words = s.trim().split(/\s+/).length;
      assert.ok(words <= 10, `${t.id}: предложение длинное (${words}): ${s}`);
    }
  }
});

test('уникальность названий, вопросов, целей, задач, шагов и рассказов (не больше 2 повторов)', () => {
  const uniqueCheck = (label, arr) => {
    const counts = new Map();
    for (const item of arr) {
      const key = norm(item);
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    for (const [k, v] of counts.entries()) {
      assert.ok(v <= 2, `повтор в ${label} (${v} раза): «${k}»`);
    }
  };
  uniqueCheck('названия', TEMY.map((t) => t.nazv));
  uniqueCheck('вопросы', TEMY.map((t) => t.vopros));
  uniqueCheck('цели', TEMY.map((t) => t.cel));
  uniqueCheck('задачи', TEMY.flatMap((t) => t.zadachi));
  uniqueCheck('шаги', TEMY.flatMap((t) => t.shagi));
  uniqueCheck('рассказы', TEMY.map((t) => t.rasskaz.join(' ')));
});

test('без длинного тире, опасных опытов и допущения «мама и папа»', () => {
  const blob = JSON.stringify(TEMY);
  assert.ok(!blob.includes('\u2014'), 'найдено длинное тире \u2014');
  assert.ok(!/розетк|кислот|уксус|спичк|огон|костёр|свеч|кипяток|утюг/i.test(blob), 'найдено опасное слово в опыте');
  assert.ok(!/мама и папа|маму и папу|мамы и папы/i.test(blob), 'нельзя предполагать наличие мамы и папы');
});

test('пустое имя и очень длинное имя обрабатываются чисто', () => {
  assert.equal(chistoeImya(''), 'Коля');
  assert.equal(chistoeImya('   '), 'Коля');
  const longName = 'А'.repeat(120);
  const res = chistoeImya(longName);
  assert.ok(res.length <= 32 && res.length > 0);
});

test('подбор всегда возвращает 3 разные темы', () => {
  const r = podborTem({ predmet: 'mat', dney: 1, lyubit: 'schitat' });
  assert.equal(r.length, 3);
  assert.equal(new Set(r.map((t) => t.id)).size, 3);
  assert.ok(r.every((t) => t.predmet === 'mat'));
});

test('300 случайных сборок проекта без пустых мест и двойных точек', () => {
  let seed = 42;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  const imena = ['', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь', 'ОченьдлинноеимяДляПроверкиОбрезки'];
  const otv = ['', 'понаблюдал дома.', 'измерил линейкой..', 'узнал много нового!', '  взрослые  '];
  for (let i = 0; i < 300; i++) {
    const tema = TEMY[Math.floor(rnd() * TEMY.length)];
    const oform = OFORMLENIYA[Math.floor(rnd() * OFORMLENIYA.length)].id;
    const p = sobratProekt({
      imya: imena[Math.floor(rnd() * imena.length)],
      klass: i % 5 === 0 ? '' : '1 «Б»',
      temaId: tema.id,
      rod: i % 2 ? 'd' : 'm',
      tekst: i % 3 ? '' : `${otv[Math.floor(rnd() * otv.length)]}\n\nЯ узнал много нового!`,
      ktoPomog: otv[Math.floor(rnd() * otv.length)],
      chtoPokazhu: otv[Math.floor(rnd() * otv.length)],
      oformlenie: oform,
    });
    assert.ok(!/undefined|null|NaN|\.\.|\u2014/.test(p.rasskaz), `грязный рассказ: ${p.rasskaz}`);
    assert.ok(p.predlozheniya.length >= 3 && p.predlozheniya.length <= 9);
    assert.equal(shagiVystupleniya(p).length, p.predlozheniya.length);
  }
});

test('лист А4 для PDF без NaN и не выходит ниже рамки', () => {
  for (const oform of OFORMLENIYA) {
    const p = sobratProekt({ imya: 'Катя', temaId: 'mir-02', oformlenie: oform.id });
    const list = listProekta(p);
    assert.ok(list.length > 10);
    for (const q of list) {
      if (q.t) {
        assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y) && Number.isFinite(q.size));
        assert.ok(q.y <= 283, `текст ниже 283 мм: ${q.t} (${q.y})`);
        assert.ok(!/NaN|undefined|null|\u2014/.test(q.t), `ошибка текста: ${q.t}`);
      }
    }
  }
});

test('склонения дней и вопросы викторины', () => {
  assert.equal(dneySlovom(1), '1 день');
  assert.equal(dneySlovom(2), '2 дня');
  assert.equal(dneySlovom(5), '5 дней');
  assert.equal(dneySlovom(7), '7 дней');
  assert.ok(VIKTORINA.length >= 6);
  for (const q of VIKTORINA) {
    assert.ok(q.o.length >= 3);
    assert.ok(q.prav >= 0 && q.prav < q.o.length);
  }
});

test('рассказ от девочки: меняются слова рассказчика, чужие остаются', () => {
  assert.equal(otDevochki('Я сам придумал загадки.'), 'Я сама придумала загадки.');
  assert.equal(otDevochki('Я провёл опыт.'), 'Я провела опыт.');
  assert.equal(otDevochki('Я нашёл пять слов.'), 'Я нашла пять слов.');
  assert.equal(otDevochki('Я научился складывать.'), 'Я научилась складывать.');
  assert.equal(otDevochki('Рядом я записал, какие дела он совершил.'), 'Рядом я записала, какие дела он совершил.');
  assert.equal(otDevochki('Чаще всего он мурчал, когда его гладили.'), 'Чаще всего он мурчал, когда его гладили.');
  assert.ok(rasskazTemy('mir-01').every((s) => !s.startsWith('Мой проект')));
});

test('рассказ новой темы не тянет слова прежней', () => {
  const p = sobratProekt({ temaId: 'mat-01', rod: 'd', imya: 'Лена', ktoPomog: '' });
  assert.ok(!/кот/i.test(p.rasskaz.replace(/которы/g, '')));
  assert.ok(!/помогали/.test(p.rasskaz));
});
