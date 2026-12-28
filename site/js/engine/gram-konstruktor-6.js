// Конструкторы: Complex Object, to be going to, used to.
import { SUBJECTS, beForm, formyGlagola, predlozhenie, third } from './gram.js';
import { ryadyHtml } from './gram-konstruktor-5.js';

const big = (s) => s[0].toUpperCase() + s.slice(1); const IMENA = SUBJECTS.slice(7); const mal = (s) => (s === 'I' || IMENA.includes(s) ? s : s.toLowerCase());
const chist = (t, n = 60) => { const x = String(t ?? '').trim().replace(/\s+/g, ' ').replace(/[.?!]+$/, '').slice(0, n); if (/[а-яё]/i.test(x)) throw Error('Впишите слова по-английски.'); return x; };
const kor = (s) => s.replace(/\b(is|are|was|were|do|does|did|would) not\b/g, "$1n't").replace(/\bwill not\b/g, "won't");
const LICA = SUBJECTS.map((s) => [s, s]); const vpered = (a, v) => [a.find(([k]) => k === v), ...a.filter(([k]) => k !== v)]; const para = (...a) => `<div class="sostav-vybor gram-pair">${a.join('')}</div>`;
const VIDY = [['affirmative', 'Утверждение'], ['negative', 'Отрицание'], ['question', 'Вопрос']]; const kto = (s) => { if (!SUBJECTS.includes(s)) throw Error('Выберите, кто.'); return s; };
const s_ = (t) => (t ? ` ${t}` : '');
/** Предложение с готовым помощником: be, did, would. */
const sobrat = (subject, aux, skaz, type) => kor(type === 'question' ? `${big(aux)} ${mal(subject)} ${skaz}?` : `${big(mal(subject))} ${aux}${type === 'negative' ? ' not' : ''} ${skaz}.`);

// ---------- Complex Object
export const GLAGOLY = [['want', 'want – хотеть', 'to'], ['would like', 'would like – хотелось бы', 'to'], ['expect', 'expect – ожидать', 'to'], ['ask', 'ask – просить', 'to'], ['tell', 'tell – велеть', 'to'], ['teach', 'teach – учить', 'to'], ['allow', 'allow – разрешать', 'to'], ['help', 'help – помогать', 'oba'], ['make', 'make – заставлять', 'bez'], ['let', 'let – позволять', 'bez'], ['see', 'see – видеть', 'vid'], ['hear', 'hear – слышать', 'vid'], ['watch', 'watch – наблюдать', 'vid'], ['notice', 'notice – замечать', 'vid'], ['feel', 'feel – чувствовать', 'vid']];
export const KOGO = [['me', 'me – меня'], ['you', 'you – тебя, вас'], ['him', 'him – его'], ['her', 'her – её'], ['us', 'us – нас'], ['them', 'them – их'], ['Tom', 'Tom'], ['Kate', 'Kate'], ['my brother', 'my brother'], ['the children', 'the children']];
const SAM = { I: 'me', you: 'you', we: 'us' };
export function dopolnenie({ subject = 'Kate', glagol = 'want', kogo = 'him', verb = 'read', tail = 'a book', tense = 'present-simple', type = 'affirmative', kak = 'celikom' } = {}) {
  kto(subject); const g = GLAGOLY.find((q) => q[0] === glagol); if (!g) throw Error('Выберите первый глагол.'); if (SAM[subject] === kogo || subject === kogo) throw Error(`${big(mal(subject))} и ${kogo} – один и тот же человек, второе слово не нужно. Выберите, кого ещё это касается.`);
  const f = formyGlagola(verb); const e = chist(tail, 40); const vid = g[2]; if (vid === 'vid' && f.base === 'be') throw Error('После see, hear и feel нужен глагол действия.');
  const forma = vid === 'to' ? `to ${f.base}` : vid === 'vid' && kak === 'process' ? f.ing : f.base; const hvost = `${kogo} ${forma}${s_(e)}`;
  const itog = (type_, h) => (glagol === 'would like' ? sobrat(subject, 'would', `like ${h}`, type_) : kor(predlozhenie({ subject, verb: glagol, tense, type: type_, tail: h }).sentence)); const dop = [];
  const pravilo = vid === 'to' ? `После ${glagol} ставим, кого имеем в виду, потом to и глагол: ${kogo} ${forma}.` : vid === 'bez' ? `После ${glagol} частица to не нужна: ${kogo} ${forma}.` : vid === 'oba' ? `После help можно и без to, и с to: ${kogo} ${f.base} или ${kogo} to ${f.base}.` : kak === 'process' ? `Форма с -ing: застали действие в середине.` : 'Глагол без to: действие видели или слышали от начала до конца.';
  if (vid === 'vid') dop.push(kak === 'process' ? `Целиком: ${itog(type, `${kogo} ${f.base}${s_(e)}`)}` : `В процессе: ${itog(type, `${kogo} ${f.ing}${s_(e)}`)}`);
  if (['ask', 'tell'].includes(glagol) && type === 'affirmative') dop.push(`Просьба не делать: ${itog('affirmative', `${kogo} not to ${f.base}${s_(e)}`)}`);
  if (['want', 'would like'].includes(glagol)) dop.push(`По-русски «чтобы», а в английском that не ставим: ${glagol} ${kogo} to ${f.base}.`); if (glagol === 'would like' && tense !== 'present-simple') dop.push('У would like форма одна, время не меняем.');
  if (['him', 'her', 'me', 'us', 'them'].includes(kogo)) dop.push(`Нужна форма ${kogo}, а не ${{ him: 'he', her: 'she', me: 'I', us: 'we', them: 'they' }[kogo]}.`);
  return { itog: itog(type, hvost), pravilo, dop, warning: f.warning };
}

// ---------- to be going to
export const SITUACII = [['plan', 'заранее решили, есть план'], ['priznak', 'видим признаки: вот-вот будет'], ['seychas', 'решаем прямо сейчас'], ['dogovor', 'договорились о времени'], ['proshloe', 'собирались раньше']];
export function sobirayus({ subject = 'Kate', verb = 'play', tail = 'tennis', situaciya = 'plan', type = 'affirmative' } = {}) {
  kto(subject); const f = formyGlagola(verb); const e = chist(tail); const v = f.base + s_(e); const dop = []; if (!SITUACII.some((q) => q[0] === situaciya)) throw Error('Выберите ситуацию.');
  if (situaciya === 'dogovor' && f.base === 'be') throw Error('С глаголом be выберите план: is going to be.');
  const be = beForm(subject, situaciya === 'proshloe'); const going = (t) => sobrat(subject, be, `going to ${v}`, t); let itog; let pravilo; let kratko;
  if (situaciya === 'seychas') { itog = kor(predlozhenie({ subject, verb: f.base, tense: 'future-simple', type, tail: e }).sentence); kratko = predlozhenie({ subject, verb: f.base, tense: 'future-simple', type: 'short' }).sentence; pravilo = 'Решение появилось во время разговора, нужно will.'; dop.push(`Если решили заранее: ${going(type)}`); }
  else if (situaciya === 'dogovor') { itog = kor(predlozhenie({ subject, verb: f.base, tense: 'present-continuous', type, tail: e }).sentence); kratko = predlozhenie({ subject, verb: f.base, tense: 'present-continuous', type: 'short' }).sentence; pravilo = 'Есть договорённость, билеты или запись – говорят Present Continuous.'; dop.push(`Просто намерение: ${going(type)}`); }
  else { itog = going(type); kratko = predlozhenie({ subject, verb: 'be', tense: situaciya === 'proshloe' ? 'past-simple' : 'present-simple', type: 'short' }).sentence; pravilo = { plan: `План уже есть: ${be} going to и глагол без изменений.`, priznak: 'Признак виден сейчас, поэтому going to, а не will.', proshloe: `${big(be)} going to – собирались, но часто не вышло.` }[situaciya]; }
  if (['plan', 'priznak'].includes(situaciya) && type === 'affirmative' && SUBJECTS.indexOf(subject) < 7) dop.push(`Коротко: ${{ I: "I'm", you: "You're", he: "He's", she: "She's", it: "It's", we: "We're", they: "They're" }[subject]} going to ${v}.`);
  if (f.base === 'go' && e && ['plan', 'priznak', 'proshloe'].includes(situaciya)) dop.push(`Going to go часто сокращают: ${sobrat(subject, be, `going ${e}`, type)}`);
  return { itog, pravilo, kratko, vopros: type === 'question', dop, warning: f.warning };
}

// ---------- used to
export const SMYSL = [['ranshe', 'раньше делал, теперь нет'], ['privyk', 'уже привык'], ['privykayu', 'сейчас привыкаю']];
const SOST = 'be have live know like love hate want need believe own understand think belong prefer remember'.split(' ');
export function privychka({ subject = 'Kate', verb = 'play', tail = 'tennis', smysl = 'ranshe', type = 'affirmative' } = {}) {
  kto(subject); const f = formyGlagola(verb); const e = chist(tail); const dop = []; const be = beForm(subject); let itog; let pravilo; let kratko;
  if (smysl === 'ranshe') {
    const v = f.base + s_(e); itog = type === 'affirmative' ? `${big(mal(subject))} used to ${v}.` : sobrat(subject, 'did', `use to ${v}`, type); kratko = predlozhenie({ subject, verb: 'play', tense: 'past-simple', type: 'short' }).sentence;
    pravilo = type === 'affirmative' ? 'Used to и глагол без изменений: так было раньше, теперь иначе.' : 'После did буква d уходит: did … use to.';
    if (type === 'affirmative') dop.push(SOST.includes(f.base) ? `${big(f.base)} – состояние, поэтому would здесь не подходит, только used to.` : `О повторявшемся действии можно сказать и так: ${big(mal(subject))} would ${v}.`);
  } else if (smysl === 'privyk' || smysl === 'privykayu') {
    const g = smysl === 'privykayu' ? 'getting ' : ''; itog = sobrat(subject, be, `${g}used to ${f.ing}${s_(e)}`, type); kratko = predlozhenie({ subject, verb: 'be', type: 'short' }).sentence;
    pravilo = g ? `${big(be)} getting used to и форма с -ing: пока непривычно, но привыкаем.` : `${big(be)} used to и форма с -ing: это уже привычно.`; dop.push(`Вместо действия можно назвать предмет: ${sobrat(subject, be, `${g}used to the noise`, type)}`, `Прошлая привычка – другое: ${big(mal(subject))} used to ${f.base}${s_(e)}.`);
  } else throw Error('Выберите смысл.');
  return { itog, pravilo, kratko, vopros: type === 'question', dop, warning: f.warning };
}

const vyvod = (n) => ({ glavnoe: [n.itog], stroki: [n.pravilo], html: n.vopros ? ryadyHtml([['Краткий ответ', n.kratko]]) : '', posle: n.dop, warning: n.warning });
export const KONSTR = {
  'complex-object': {
    polya: (sel, inp) => para(sel('gram-sub', 'Кто?', vpered(LICA, 'Kate')), sel('gram-glagol', 'Первый глагол', GLAGOLY.map((q) => [q[0], q[1]])), sel('gram-kogo', 'Кого?', vpered(KOGO, 'him'))) + para(inp('gram-verb', 'Что делает?', 'read', 'go, sing, help'), inp('gram-tail', 'Конец фразы', 'a book', 'home, a song'), sel('gram-kak', 'После see, hear', [['celikom', 'действие целиком'], ['process', 'в процессе']])) + para(sel('gram-tense', 'Время', [['present-simple', 'Настоящее'], ['past-simple', 'Прошедшее'], ['future-simple', 'Будущее']]), sel('gram-type', 'Предложение', VIDY)),
    otvet: (v) => vyvod(dopolnenie({ subject: v('gram-sub'), glagol: v('gram-glagol'), kogo: v('gram-kogo'), verb: v('gram-verb'), tail: v('gram-tail'), tense: v('gram-tense'), type: v('gram-type'), kak: v('gram-kak') })),
  },
  'to-be-going-to': {
    polya: (sel, inp) => para(sel('gram-sub', 'Кто?', vpered(LICA, 'Kate')), sel('gram-situaciya', 'Ситуация', SITUACII)) + para(inp('gram-verb', 'Глагол', 'play', 'read, go, visit'), inp('gram-tail', 'Конец фразы', 'tennis', 'to the park'), sel('gram-type', 'Предложение', VIDY)),
    otvet: (v) => vyvod(sobirayus({ subject: v('gram-sub'), situaciya: v('gram-situaciya'), verb: v('gram-verb'), tail: v('gram-tail'), type: v('gram-type') })),
  },
  'used-to': {
    polya: (sel, inp) => para(sel('gram-sub', 'Кто?', vpered(LICA, 'Kate')), sel('gram-smysl', 'Смысл', SMYSL)) + para(inp('gram-verb', 'Глагол', 'play', 'live, get up, be'), inp('gram-tail', 'Конец фразы', 'tennis', 'in a village'), sel('gram-type', 'Предложение', VIDY)),
    otvet: (v) => vyvod(privychka({ subject: v('gram-sub'), smysl: v('gram-smysl'), verb: v('gram-verb'), tail: v('gram-tail'), type: v('gram-type') })),
  },
};
