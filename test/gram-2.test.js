// Конструкторы английского: герундий, пассивный залог, притяжательный падеж, косвенная речь.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KOGDA, KONSTR, POSLE, ZALOG, chey, gerundiy, kosvennaya, passiv } from '../site/js/engine/gram-konstruktor-2.js';
import { SUBJECTS } from '../site/js/engine/gram.js';
import { KONSTR as K3, naytiFrazovyy, razobratVremya, slovom, vremya } from '../site/js/engine/gram-konstruktor-3.js';
import { SLOVAR } from '../site/js/engine/frazovye.js';

test('время на английском: past, to, цифровой способ и русский перевод', () => {
  const s = (h, m) => vremya(h, m); assert.deepEqual([[0, 0], [4, 10], [4, 15], [4, 30], [4, 45], [16, 50], [12, 40], [7, 7], [7, 59]].map(([h, m]) => s(h, m).starym), ["twelve o'clock", 'ten past four', 'a quarter past four', 'half past four', 'a quarter to five', 'ten to five', 'twenty to one', 'seven minutes past seven', 'one minute to eight']);
  assert.equal(s(6, 5).cifry, 'six oh five'); assert.equal(s(10, 48).cifry, 'ten forty-eight'); assert.equal(s(4, 20).ru, 'Двадцать минут пятого'); assert.equal(s(3, 50).ru, 'Без десяти четыре'); assert.equal(s(12, 45).ru, 'Без четверти час'); assert.equal(s(2, 0).ru, 'Два часа'); assert.equal(s(16, 45).zapis, '4:45 p.m.'); assert.equal(s(0, 5).zapis, '12:05 a.m.');
  for (let h = 0; h < 24; h++) for (let m = 0; m < 60; m++) { const v = s(h, m); assert.doesNotMatch(JSON.stringify(v), /undefined|NaN|null/); assert.deepEqual(razobratVremya(v.sutki), [h, m]); assert.deepEqual(razobratVremya(v.zapis), [h, m]); }
  assert.deepEqual(razobratVremya('1645'), [16, 45]); assert.deepEqual(razobratVremya('7'), [7, 0]); for (const t of ['', '25:00', '7:60', 'семь', '13 pm']) assert.throws(() => razobratVremya(t)); assert.equal(slovom(42), 'forty-two');
});
test('фразовые глаголы: словарик и поиск', () => {
  assert.equal(SLOVAR.length, 110); assert.equal(new Set(SLOVAR.map((q) => q.v + q.ru)).size, 110); for (const q of SLOVAR) { assert.match(q.v, /^[a-z]+( [a-z]+){1,2}$/); assert.match(q.en, /^[A-Z].*[.?!]$/); assert.match(q.per, /^[А-ЯЁ].*[.?!]$/); }
  assert.ok(naytiFrazovyy('look').every((q) => q.v.startsWith('look '))); assert.equal(naytiFrazovyy('to get up')[0].ru, 'вставать с кровати'); assert.ok(naytiFrazovyy('искать').some((q) => q.v === 'look for')); assert.ok(naytiFrazovyy('вернуть').some((q) => q.v === 'give back')); assert.equal(naytiFrazovyy('проснуться')[0].v, 'wake up'); assert.throws(() => naytiFrazovyy('qwerty')); assert.throws(() => naytiFrazovyy(''));
  assert.match(K3['frazovye-glagoly'].otvet(() => 'turn off').html, /turn it off/); assert.doesNotMatch(K3['frazovye-glagoly'].otvet(() => 'look after').html, /разделить/);
});

test('герундий: форма после каждого слова и смысл', () => {
  for (const q of POSLE) for (const s of SUBJECTS) { const n = gerundiy({ subject: s, posle: q.w }); assert.equal(n.frazy.length, ['oba', 'raznoe'].includes(q.f) ? 2 : 1); for (const f of n.frazy) { assert.match(f, /^[A-Z].*(swimming|to swim) in the lake\.$/); assert.doesNotMatch(f, /undefined|to swimming in(?! )/); } }
  const e = (o) => gerundiy(o).frazy; assert.deepEqual(e({ posle: 'want', verb: 'go', tail: '' }), ['Kate wants to go.']); assert.deepEqual(e({ subject: 'they', posle: 'good at', verb: 'make', tail: 'kites' }), ['They are good at making kites.']); assert.deepEqual(e({ subject: 'we', posle: 'look forward to', verb: 'see', tail: 'you' }), ['We look forward to seeing you.']);
  assert.deepEqual(e({ subject: 'he', posle: 'mind', verb: 'wait', tail: '' }), ["He doesn't mind waiting."]); assert.deepEqual(e({ subject: 'I', posle: 'stop', verb: 'lie', tail: '' }), ['I stopped lying.', 'I stopped to lie.']); assert.deepEqual(e({ posle: 'would like', verb: 'be', tail: 'first' }), ['Kate would like to be first.']);
  for (const o of [{ posle: 'нет' }, { verb: '' }, { subject: 'кто' }]) assert.throws(() => gerundiy(o));
});
test('пассивный залог: пять времён, виды предложений и активный двойник', () => {
  const s = (o) => passiv(o).sentence; assert.deepEqual(ZALOG.map(([t]) => s({ tense: t, noun: 'the room', verb: 'clean' })), ['The room is cleaned.', 'The room was cleaned.', 'The room will be cleaned.', 'The room has been cleaned.', 'The room is being cleaned.']);
  assert.equal(s({ noun: 'The letters', mnogo: 'many', type: 'question', kem: 'Alice' }), 'Were the letters written by Alice?'); assert.equal(s({ tense: 'future-simple', type: 'negative' }), "The letter won't be written."); assert.equal(s({ tense: 'present-perfect', type: 'short', mnogo: 'many' }), "Yes, they have. / No, they haven't."); assert.equal(s({ noun: 'Nick', verb: 'invite' }), 'Nick was invited.');
  assert.equal(passiv({ kem: 'Alice' }).aktiv, 'Alice wrote the letter.'); assert.equal(passiv({ kem: 'Tom', type: 'negative', tense: 'present-simple', verb: 'clean', noun: 'my room' }).aktiv, "Tom doesn't clean my room."); assert.equal(passiv({}).aktiv, '');
  for (const o of [{ verb: 'go' }, { verb: 'sleep' }, { noun: '' }, { noun: 'письмо' }, { noun: '<b>' }, { kem: 'никто' }]) assert.throws(() => passiv(o));
});
test('притяжательный падеж: апостроф', () => {
  for (const [o, e] of [[{}, "the boy's book"], [{ mnogo: 'many' }, "the boys' book"], [{ owner: 'child', mnogo: 'many' }, "the children's book"], [{ owner: 'Kate' }, "Kate's book"], [{ owner: 'my friend', mnogo: 'many' }, "my friends' book"], [{ owner: 'Kate', owner2: 'Ben', thing: 'room' }, "Kate and Ben's room"], [{ owner: 'Kate', owner2: 'Ben', thing: 'room', obshchaya: 'net' }, "Kate's and Ben's rooms"], [{ owner: 'today', thing: 'lesson' }, "today's lesson"], [{ owner: 'old man', mnogo: 'many' }, "the old men's book"], [{ owner: 'baby', mnogo: 'many', thing: 'toy' }, "the babies' toy"]]) assert.equal(chey(o).itog, e);
  assert.equal(chey({ owner: 'James' }).alt, "James' book"); assert.match(chey({ owner: 'table', thing: 'leg' }).dop.join(' '), /the leg of the table/);
  for (const owner of ['', 'boys', 'children', "boy's", 'he', 'мальчик', 'a b c d']) assert.throws(() => chey({ owner }), undefined, owner);
});
test('косвенная речь: время, местоимения, вопросы, просьбы', () => {
  const k = (o) => kosvennaya(o).itog; const P = { kogda: '' };
  assert.equal(k({}), 'Kate told Ben that she was reading a book then.'); assert.equal(kosvennaya({}).pryamaya, 'Kate said to Ben, "I am reading a book now."');
  for (const [t, e] of [['present-simple', 'read'], ['present-continuous', 'was reading'], ['present-perfect', 'had read'], ['past-simple', 'had read'], ['future-simple', 'would read'], ['can', 'could read']]) assert.equal(k({ ...P, tense: t }), `Kate told Ben that she ${e} a book.`);
  assert.equal(k({ tense: 'future-simple', verb: 'call', tail: 'you', kogda: 'tomorrow' }), 'Kate told Ben that she would call him the next day.'); assert.equal(k({ tense: 'past-simple', subject: 'we', verb: 'see', tail: 'our dog', kogda: 'yesterday' }), 'Kate told Ben that they had seen their dog the day before.'); assert.equal(k({ ...P, tense: 'can', type: 'negative' }), "Kate told Ben that she couldn't read a book.");
  assert.equal(k({ ...P, tense: 'present-simple', type: 'question', subject: 'you', verb: 'be', tail: 'ready' }), 'Kate asked Ben if he was ready.'); assert.equal(k({ ...P, tense: 'present-simple', type: 'question', subject: 'Nick', vopros: 'why', verb: 'like', tail: 'this film' }), 'Kate asked Ben why Nick liked that film.'); assert.equal(kosvennaya({ ...P, tense: 'can', type: 'question', verb: 'go', tail: 'home', vopros: 'when' }).pryamaya, 'Kate asked Ben, "When can I go home?"');
  assert.equal(k({ ...P, type: 'command', verb: 'open', tail: 'the door' }), 'Kate told Ben to open the door.'); assert.equal(k({ ...P, type: 'notcommand', verb: 'touch', tail: 'my bag' }), 'Kate told Ben not to touch her bag.');
  // любое сочетание полей даёт фразу или понятную подсказку
  for (const tense of ['present-simple', 'present-continuous', 'present-perfect', 'past-simple', 'future-simple', 'can']) for (const type of ['affirmative', 'negative', 'question', 'command', 'notcommand']) for (const [kogda] of KOGDA) for (const subject of SUBJECTS) { try { const n = kosvennaya({ tense, type, kogda, subject }); assert.match(n.itog, /^Kate (told|asked) Ben .+\.$/); assert.doesNotMatch(`${n.itog} ${n.pryamaya} ${n.dop}`, /undefined|NaN| {2}/); } catch (e) { assert.match(e.message, /[а-я]/); } }
  assert.throws(() => kosvennaya({ kto: 'Ben', komu: 'Ben' })); assert.equal(Object.keys(KONSTR).length, 4);
});
