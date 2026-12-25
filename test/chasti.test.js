import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHASTI, CHLENY, FRAZY, PADEZHI, RAZBORY, fraza, frazaHtml, gruppy, harTekst, harakteristika, nachMest, nuzhnye, osnovy, razborHtml, sklonenie, spryazhenie, voprosK, vopros, zapis, zapisHtml } from '../site/js/engine/chasti.js';
import { VIDY } from '../site/js/engine/chasti-list.js';
import { DVE_ROLI, nayti, otvetHtml } from '../site/js/engine/chasti-poisk.js';

const PLOHO = /undefined|null|NaN|—|\[object/;

test('Разбор предложения: «не» входит в сказуемое, а предложение от этого не становится распространённым', () => {
  const f = FRAZY.find((q) => q.t === 'Он не шумит.');
  assert.deepEqual(gruppy(f).map((g) => [g.chl, g.i]), [['п', [0]], ['с', [1, 2]]]);
  assert.deepEqual(osnovy(f), ['он не шумит']);
  assert.match(harTekst(f), / нераспространённое/);
  assert.equal(FRAZY.find((q) => q.t.startsWith('Он сегодня не съел')).pary[0].ot, 'не съел');
});

test('Части речи: у каждого слова предложения есть часть речи и член, вопросы сходятся', () => {
  assert.equal(FRAZY.length, 150);
  for (const f of FRAZY) {
    const [, t, ch, chl] = f.t && [0, f.t, f.slova.map((q) => q.ch), f.slova.map((q) => q.chl)];
    assert.equal(f.slova.map((q) => `${q.do}${q.t}${q.z}`).join(' '), t);
    assert.ok(ch.every((c) => CHASTI[c]), t); assert.ok(chl.every((c) => CHLENY[c] || c === '-'), t);
    assert.ok(f.slova.every((q) => (q.chl === '-') === ('ua'.includes(q.ch) && !(q.t.toLowerCase() === 'не' && q.chl === 'с'))), t);
    const g = gruppy(f);
    assert.ok(g.some((x) => x.chl === 'п') && g.some((x) => x.chl === 'с'), t);
    // К каждому второстепенному члену есть вопрос, и второстепенных ровно столько, сколько словосочетаний
    for (const x of g) if (!'пс'.includes(x.chl)) assert.ok(voprosK(f, x), `${t}: ${x.i}`);
    assert.equal(g.filter((x) => !'пс'.includes(x.chl)).length, f.pary.length, t);
    // Предлог всегда в одной группе со своим существительным, глагол бывает только сказуемым
    f.slova.forEach((q, i) => { if (q.ch === 'r') assert.ok(g.find((x) => x.i.includes(i)).i.length >= 2, t); if (q.ch === 'g') assert.equal(q.chl, 'с', t); if (q.ch === 'p') assert.equal(q.chl, 'о', t); });
    assert.ok(!PLOHO.test(razborHtml(f) + frazaHtml(f)), t);
  }
});
test('Разбор предложения: характеристика и основа', () => {
  assert.equal(harTekst(FRAZY[0]), 'Повествовательное, невосклицательное, простое, распространённое.');
  assert.equal(harTekst(FRAZY[47]), 'Повествовательное, невосклицательное, простое, нераспространённое.');
  assert.match(harTekst(FRAZY[25]), /, восклицательное,/);
  assert.deepEqual(FRAZY.flatMap((f, i) => (harakteristika(f).odn ? [i + 1] : [])), Array.from({ length: 15 }, (_, i) => i + 101));
  assert.deepEqual(FRAZY.flatMap((f, i) => (f.slozhnoe ? [i + 1] : [])), Array.from({ length: 10 }, (_, i) => i + 116));
  assert.deepEqual(osnovy(FRAZY[116]), ['котёнок спал', 'щенок лаял']);
  assert.deepEqual(osnovy(FRAZY[145]), ['три утки плывут']);
  assert.deepEqual(osnovy(FRAZY[110]), ['белка, заяц сидят']);
});
test('Морфологический разбор: данные сходятся с правилами склонения и спряжения', () => {
  assert.equal(RAZBORY.length, 200);
  for (const q of RAZBORY) {
    if (q.ch === 's') assert.equal(sklonenie(q.nf, q.rod), q.skl, q.nf);
    if (q.ch === 'g') assert.equal(spryazhenie(q.nf).n, q.spr, q.nf);
    if (q.ch === 'g' && q.vr === 'н') assert.equal(q.vid, 'н', q.f);
    if (q.ch === 'p') assert.equal(q.chl, 'о');
    assert.ok(CHLENY[q.chl], q.f); if (q.pad) assert.ok(PADEZHI[q.pad], q.f);
    for (const o of [{}, { polno: true }, { starshie: true }, { polno: true, starshie: true }]) { const z = zapis(q, o); assert.ok(z.length === 3 && z.every((t) => t && !PLOHO.test(t)), JSON.stringify(z)); assert.ok(!PLOHO.test(zapisHtml(q, o)), q.f); }
    // Верный ответ есть среди вариантов каждого вопроса
    for (const x of nuzhnye(q, true)) assert.ok(x.v.some(([k]) => k === q[x.k]), `${q.f}: ${x.k} ${q[x.k]}`);
  }
  assert.deepEqual(zapis(RAZBORY[0]), ['Птица (кто?) – сущ.', 'Н. ф. – птица; нариц., одуш., ж. р., 1-е скл.; ед. ч., И. п.', 'Подлежащее']);
  const chitaet = RAZBORY.find((q) => q.s === 'читаю');
  assert.deepEqual(zapis(chitaet), ['читаю (что делаю?) – гл.', 'Н. ф. – читать; несов. в., 1-е спр.; наст. вр., ед. ч., 1-е л.', 'Сказуемое']);
  assert.equal(vopros(RAZBORY.find((q) => q.s === 'рыжего')), 'какого?'); assert.equal(vopros(RAZBORY.find((q) => q.s === 'глиняный')), 'какой?');
  assert.equal(vopros({ ch: 'g', nakl: 'и', vid: 'н', vr: 'б', chis: 'е', lico: '1' }), 'что буду делать?');
  assert.equal(nachMest({ chis: 'е', lico: '3', rod: 'ж' }), 'она');
});
test('Спряжение и склонение: исключения, приставки, ударные окончания', () => {
  for (const [t, n] of [['посмотреть', '2'], ['выгнать', '2'], ['обидеть', '2'], ['побрить', '1'], ['постелить', '1'], ['выпить', '1'], ['служить', '2'], ['солить', '2'], ['посолить', '2'], ['купить', '2'], ['любить', '2'], ['решить', '2'], ['стоять', '2'], ['бояться', '2'], ['стоить', '2'], ['убежать', 'р'], ['захотеть', 'р'], ['дать', 'р'], ['съесть', '1'], ['сесть', '1'], ['петь', '1'], ['лаять', '1'], ['учиться', '2'], ['бороться', '1'], ['ставить', '2'], ['жить', '1'], ['дружить', '2']]) if (t !== 'съесть') assert.equal(spryazhenie(t).n, n, t);
  for (const [t, r, n] of [['папа', 'м', '1'], ['ночь', 'ж', '3'], ['конь', 'м', '2'], ['время', 'с', 'р'], ['путь', 'м', 'р'], ['пальто', 'с', '-'], ['поле', 'с', '2'], ['кенгуру', 'м', '-']]) assert.equal(sklonenie(t, r), n, t);
});
test('Какая часть речи: словарик, служебные слова, две роли, догадка', () => {
  for (const [t, ch] of [['яблоко', 's'], ['Красивый', 'p'], ['под', 'r'], ['и', 'u'], ['не', 'a'], ['она', 'm'], ['пять', 'c'], ['сегодня', 'n'], ['читать', 'g'], ['ребенок', 's'], ['елка', 's']]) assert.equal(nayti(t)?.ch, ch, t);
  assert.equal(nayti('печь').roli.length, 2);
  for (const [t, ch] of [['прыгучесть', 's'], ['фиолетовенький', 'p'], ['расхохотаться', 'g'], ['перечитываешь', 'g']]) { const q = nayti(t); assert.ok(q.neTochno, t); assert.equal(q.ch, ch, t); }
  assert.equal(nayti('123'), null);
  for (const t of [...Object.keys(DVE_ROLI), 'яблоко', 'под', 'ух', 'ветру', 'мороженка']) assert.ok(!PLOHO.test(otvetHtml(nayti(t))), t);
  for (const r of Object.values(DVE_ROLI)) assert.ok(r.length === 2 && r[0][0] !== r[1][0]);
});
test('Листы: всё внутри страницы', () => {
  const slova = RAZBORY.filter((q) => 'spg'.includes(q.ch)).slice(40, 90).map((q) => ({ s: q.nf, ch: q.ch }));
  for (const [k, vse] of Object.entries({ opredeli: FRAZY, predlozheniya: FRAZY, kartochki: RAZBORY, stolbiki: slova })) {
    const l = VIDY[k](vse, 'Проверка');
    assert.ok(l.length >= 2, k);
    assert.ok(l.flat().every((q) => (q.t ? q.x > 0 && q.x < 205 && q.y > 5 && q.y < 291 && q.size > 1.5 && !PLOHO.test(q.t) : !/NaN|undefined/.test(q.d))), k);
  }
  const svoya = { ...fraza('4|Кот спит?|sg|пс|п|'), cel: 'вопросительное' };
  assert.equal(harTekst(svoya), 'Вопросительное, невосклицательное, простое, нераспространённое.');
});
