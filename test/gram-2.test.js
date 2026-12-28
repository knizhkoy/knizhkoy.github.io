// Конструкторы английского: герундий, пассивный залог, притяжательный падеж, косвенная речь.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KOGDA, KONSTR, POSLE, ZALOG, chey, gerundiy, kosvennaya, passiv } from '../site/js/engine/gram-konstruktor-2.js';
import { SUBJECTS } from '../site/js/engine/gram.js';
import { KONSTR as K3, naytiFrazovyy, razobratVremya, slovom, vremya } from '../site/js/engine/gram-konstruktor-3.js';
import { SLOVAR } from '../site/js/engine/frazovye.js';
import { CHASTOTA, KOGDA_P, KONSTR as K4, SLOVA_V, VREMENA_V, hvostik, poryadok, voprosy } from '../site/js/engine/gram-konstruktor-4.js';
import { KONSTR as K5, chislitelnoe, poryadkovoe, skolko, someAny, sushch } from '../site/js/engine/gram-konstruktor-5.js';
import { GLAGOLY, KONSTR as K6, SITUACII, SMYSL, dopolnenie, privychka, sobirayus } from '../site/js/engine/gram-konstruktor-6.js';

test('some, any и no; much и many', () => {
  assert.equal(someAny({ slovo: 'child', type: 'negative' }).no, 'There are no children.'); assert.equal(someAny({ slovo: 'orange juice' }).itog, 'There is some orange juice.'); assert.match(someAny({ gruppa: 'body', type: 'request' }).pravilo, /остаётся somebody:/); assert.equal(someAny({ gruppa: 'where', type: 'negative' }).no, 'They went nowhere.');
  for (const [v, f, n] of [['apples', 'apples', false], ['bus', 'buses', false], ['people', 'people', false], ['scissors', 'scissors', false], ['news', 'news', true], ['time', 'time', true], ['a glass', 'glasses', false]]) assert.deepEqual([sushch(v).form, sushch(v).nesch], [f, n], v); for (const v of ['', 'яблоко', '12']) assert.throws(() => sushch(v)); assert.throws(() => sushch('information', 'da'));
  const r = skolko({ slovo: 'milk', subject: 'they' }).ryady.map((q) => q[1]); assert.deepEqual(r, ['How much milk do they have?', 'They have a lot of milk.', "They don't have much milk.", 'They have too much milk.', 'They have a little milk.', 'They have little milk.']);
});
test('порядковые числительные', () => {
  for (const [n, k, p] of [[1, '1st', 'first'], [2, '2nd', 'second'], [3, '3rd', 'third'], [5, '5th', 'fifth'], [8, '8th', 'eighth'], [9, '9th', 'ninth'], [11, '11th', 'eleventh'], [12, '12th', 'twelfth'], [20, '20th', 'twentieth'], [21, '21st', 'twenty-first'], [40, '40th', 'fortieth'], [100, '100th', 'one hundredth'], [112, '112th', 'one hundred and twelfth'], [1812, '1812th', 'one thousand eight hundred and twelfth']]) { const r = chislitelnoe({ chislo: String(n) }); assert.deepEqual([r.kr, r.p], [k, p]); assert.equal(poryadkovoe(n), p); }
  assert.match(JSON.stringify(chislitelnoe({ chislo: '30', mesyac: 'February' }).ryady), /Такого числа/); for (const v of ['0', '', 'пять', '12345']) assert.throws(() => chislitelnoe({ chislo: v }));
});
test('complex object, going to, used to: всё, что можно выбрать', () => {
  assert.equal(dopolnenie({ glagol: 'make', tense: 'past-simple' }).itog, 'Kate made him read a book.'); assert.equal(dopolnenie({ subject: 'you', glagol: 'would like', kogo: 'me', type: 'question', verb: 'go', tail: '' }).itog, 'Would you like me to go?'); assert.match(dopolnenie({ glagol: 'tell', tense: 'past-simple' }).dop[0], /Kate told him not to read a book\./); assert.throws(() => dopolnenie({ subject: 'I', kogo: 'me' }));
  assert.equal(sobirayus({ subject: 'I', type: 'negative' }).itog, 'I am not going to play tennis.'); assert.equal(sobirayus({ subject: 'they', situaciya: 'proshloe', type: 'question' }).itog, 'Were they going to play tennis?'); assert.equal(sobirayus({ situaciya: 'dogovor' }).itog, 'Kate is playing tennis.');
  assert.equal(privychka({ type: 'negative' }).itog, "Kate didn't use to play tennis."); assert.equal(privychka({ smysl: 'privykayu', verb: 'be', tail: 'alone', subject: 'we' }).itog, 'We are getting used to being alone.'); assert.match(privychka({ verb: 'live' }).dop[0], /would здесь не подходит/);
  for (const subject of SUBJECTS) for (const verb of ['go', 'be', 'swim']) for (const type of ['affirmative', 'negative', 'question']) { for (const [s] of SITUACII) if (s !== 'dogovor' || verb !== 'be') assert.doesNotMatch(sobirayus({ subject, verb, type, situaciya: s }).itog, /undefined|\/| {2}/); for (const [g] of GLAGOLY) if (verb !== 'be') assert.doesNotMatch(dopolnenie({ subject, verb, type, glagol: g, kogo: 'my brother' }).itog, /undefined|\/| {2}/); for (const [s] of SMYSL) assert.doesNotMatch(privychka({ subject, verb, type, smysl: s }).itog, /undefined|\/| {2}/); }
  assert.deepEqual([...Object.keys(K5), ...Object.keys(K6)].sort(), ['complex-object', 'much-many', 'poryadkovye-chislitelnye-v-angliyskom', 'some-any', 'to-be-going-to', 'used-to']);
});
test('пять видов вопросов из одной фразы', () => {
  const v = (o) => voprosy(o).ryady.map((q) => q.net ? '' : q.v);
  assert.deepEqual(v({}), ['Does Kate play tennis?', 'Where does Kate play tennis?', 'Who plays tennis?', 'Does Kate play tennis or football?', "Kate plays tennis, doesn't she?"]); assert.equal(voprosy({}).ryady[4].v2, "Kate doesn't play tennis, does she?");
  assert.deepEqual(v({ subject: 'you', verb: 'go', tense: 'past-simple', tail: 'to school', ili: 'to the park', slovo: 'when' }), ['Did you go to school?', 'When did you go to school?', 'Who went to school?', 'Did you go to school or to the park?', "You went to school, didn't you?"]);
  assert.deepEqual(v({ subject: 'they', verb: 'read', tense: 'present-continuous', tail: 'a book', ili: 'a comic', slovo: 'what' }), ['Are they reading a book?', 'What are they reading?', 'Who is reading a book?', 'Are they reading a book or a comic?', "They are reading a book, aren't they?"]);
  assert.deepEqual(v({ subject: 'Ben', verb: 'swim', tense: 'can', tail: 'fast', ili: 'slowly', slovo: 'why' }), ['Can Ben swim fast?', 'Why can Ben swim fast?', 'Who can swim fast?', 'Can Ben swim fast or slowly?', "Ben can swim fast, can't he?"]);
  assert.deepEqual(hvostik('am', 'I'), ["aren't I?", 'am I?']); assert.equal(voprosy({ subject: 'I', verb: 'be', tail: 'late' }).ryady[4].v, "I am late, aren't I?"); assert.match(voprosy({ tense: 'present-perfect', slovo: 'when' }).ryady[1].net, /Past Simple/);
  for (const subject of SUBJECTS) for (const [tense] of VREMENA_V) for (const [slovo] of SLOVA_V) for (const verb of ['go', 'play', 'have']) { const n = voprosy({ subject, tense, slovo, verb }); assert.doesNotMatch(JSON.stringify(n), /undefined|null| {2}|willn't|amn't|cann't/); assert.equal(n.ryady.length, 5); }
  assert.throws(() => voprosy({ verb: 'be', tense: 'present-continuous' })); assert.match(K4['voprosy-v-angliyskom'].otvet((k) => ({ 'gram-sub': 'Kate', 'gram-verb': 'read', 'gram-tense': 'past-simple', 'gram-tail': 'a <b>', 'gram-ili': 'c', 'gram-vopros': 'why' })[k]).html, /Why did Kate read a &lt;b&gt;/);
});
test('порядок слов: места, частота, вопрос и отрицание', () => {
  const s = (o) => poryadok(o).itog; assert.equal(s({}), 'Kate often plays tennis in the park on Sundays.'); assert.equal(s({ type: 'question' }), 'Does Kate often play tennis in the park on Sundays?'); assert.equal(s({ type: 'negative' }), "Kate doesn't often play tennis in the park on Sundays.");
  assert.equal(s({ subject: 'I', verb: 'be', obj: 'late', mesto: '', kogda: '', chastota: 'never' }), 'I am never late.'); assert.equal(s({ verb: 'go', obj: '', mesto: 'to the cinema', tense: 'future-simple', kogda: 'tomorrow', chastota: '', type: 'negative' }), "Kate won't go to the cinema tomorrow."); assert.equal(s({ type: 'negative', chastota: 'sometimes', subject: 'they', kogda: '', mesto: '' }), "Sometimes they don't play tennis.");
  for (const o of [{ kogda: 'yesterday' }, { kogda: 'tomorrow', chastota: '' }, { kogda: 'yesterday', tense: 'past-simple' }, { chastota: 'never', type: 'negative' }, { obj: 'теннис' }]) assert.throws(() => poryadok(o));
  for (const subject of SUBJECTS) for (const [chastota] of CHASTOTA) for (const [kogda] of KOGDA_P) for (const tense of ['present-simple', 'past-simple', 'future-simple']) for (const type of ['affirmative', 'negative', 'question']) for (const verb of ['be', 'go']) { let n; try { n = poryadok({ subject, chastota, kogda, tense, type, verb, obj: '' }); } catch (e) { assert.match(e.message, /Past Simple|Future Simple|повторении|Never/); continue; } assert.doesNotMatch(n.itog, /undefined| {2}|amn't/); assert.equal(n.itog[0], n.itog[0].toUpperCase()); }
});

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
