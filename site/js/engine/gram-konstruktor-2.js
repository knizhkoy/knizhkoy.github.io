// Конструкторы: герундий или инфинитив, пассивный залог, притяжательный падеж, косвенная речь.
import { SUBJECTS, formyGlagola, beForm, third, mnozhestvennoe, predlozhenie } from './gram.js';
import { NOUN_FORMS } from './gram-nouns-formy.js';

const big = (s) => s[0].toUpperCase() + s.slice(1);
const mal = (s) => (['You', 'He', 'She', 'It', 'We', 'They'].includes(s) ? s.toLowerCase() : s);
const ZHEN = ['Kate', 'Lucy', 'Alice', 'Emma']; const IMENA = SUBJECTS.slice(7);
const hvost = (t) => { const x = String(t ?? '').trim().replace(/[.?!]+$/, '').slice(0, 80); return x ? ` ${x}` : ''; };
const kto = (s) => { if (!SUBJECTS.includes(s)) throw Error('Выберите подлежащее.'); return mal(s); };
const kor = (s) => s.replace(/\b(am) not\b/g, '$1 not').replace(/\b(is|are|was|were|do|does|did|has|have|had|would|could) not\b/g, "$1n't").replace(/\bwill not\b/g, "won't").replace(/\bcannot\b/g, "can't");

// ---------- герундий или инфинитив
/** слово | что после него | перевод | когда: now, past, be, would, neg | смысл с -ing | смысл с to */
export const POSLE = `enjoy|ing|получать удовольствие|now
finish|ing|закончить|past
avoid|ing|избегать|now
keep|ing|продолжать|now
suggest|ing|предложить|past
mind|ing|возражать|neg
good at|pred|хорошо уметь|be
interested in|pred|интересоваться|be
afraid of|pred|бояться|be
look forward to|pred|ждать с нетерпением|now
want|to|хотеть|now
decide|to|решить|past
hope|to|надеяться|now
plan|to|планировать|now
learn|to|учиться|now
promise|to|обещать|past
would like|to|хотел бы|would
like|oba|нравиться|now
love|oba|любить|now
start|oba|начать|past
begin|oba|начать|past
stop|raznoe|остановиться, перестать|past|перестать это делать|остановиться, чтобы это сделать
remember|raznoe|помнить|now|помнить, что уже делал это|не забывать это сделать
forget|raznoe|забыть|past|никогда не забыть, как это было|забыть это сделать
try|raznoe|попробовать, попытаться|past|попробовать такой способ|попытаться, приложить усилия`.split('\n').map((q) => { const [w, f, r, k, a, b] = q.split('|'); return { w, f, r, k, a, b }; });
export function gerundiy({ subject = 'Kate', posle = 'enjoy', verb = 'swim', tail = 'in the lake' } = {}) {
  const q = POSLE.find((x) => x.w === posle); if (!q) throw Error('Выберите первый глагол.'); const p = kto(subject); const f = formyGlagola(verb); const e = hvost(tail);
  const [w, ...ost] = q.w.split(' '); const o = ost.length ? ` ${ost.join(' ')}` : ''; let n;
  if (q.k === 'be') n = `${p} ${beForm(subject)} ${q.w}`; else if (q.k === 'would') n = `${p} would like`; else { const g = formyGlagola(w); n = q.k === 'past' ? `${p} ${g.past}` : q.k === 'neg' ? `${p} ${third(subject) ? "doesn't" : "don't"} ${g.base}` : `${p} ${third(subject) ? g.s : g.base}`; n += o; }
  const ing = `${big(n)} ${f.ing}${e}.`; const to = `${big(n)} to ${f.base}${e}.`; const pravilo = `${f.base} – ${f.ing}`;
  if (q.f === 'ing') return { frazy: [ing], pravilo: `После ${q.w} (${q.r}) – форма с -ing.`, dop: [`Форма: ${pravilo}.`], warning: f.warning };
  if (q.f === 'pred') return { frazy: [ing], pravilo: `${big(q.w)} (${q.r}) кончается предлогом, а после предлога – форма с -ing.`, dop: [...(q.w.endsWith(' to') ? ['Здесь to – предлог, а не частица перед глаголом.'] : []), `Форма: ${pravilo}.`], warning: f.warning };
  if (q.f === 'to') return { frazy: [to], pravilo: `После ${q.w} (${q.r}) – to и начальная форма.`, dop: q.w === 'would like' ? ['Просто like допускает обе формы, а would like – только to.'] : [], warning: f.warning };
  if (q.f === 'oba') return { frazy: [ing, to], pravilo: `После ${q.w} (${q.r}) возможны обе формы, смысл почти одинаковый.`, dop: [`Форма: ${pravilo}.`], warning: f.warning };
  const pervaya = q.w === 'forget' ? `${big(p)} will never forget ${f.ing}${e}.` : ing;
  return { frazy: [pervaya, to], pravilo: `После ${q.w} выбор формы меняет смысл.`, dop: [`${f.ing} – ${q.a}.`, `to ${f.base} – ${q.b}.`], warning: f.warning };
}

// ---------- пассивный залог
export const ZALOG = [['present-simple', 'Present Simple', ['is', 'are'], ''], ['past-simple', 'Past Simple', ['was', 'were'], ''], ['future-simple', 'Future Simple', ['will', 'will'], 'be '], ['present-perfect', 'Present Perfect', ['has', 'have'], 'been '], ['present-continuous', 'Present Continuous', ['is', 'are'], 'being ']];
const BEZ_DOP = 'go come arrive sleep die happen be live sit stand fall rain snow seem stay smile cry laugh appear disappear exist belong become wait look listen'.split(' ');
export function passiv({ noun = 'the letter', mnogo = 'one', verb = 'write', tense = 'past-simple', type = 'affirmative', kem = '', tail = '' } = {}) {
  const z = ZALOG.find((q) => q[0] === tense); if (!z) throw Error('Выберите время.');
  const n = String(noun ?? '').trim().replace(/\s+/g, ' ').replace(/[.?!]+$/, ''); if (!/^[a-z][a-z' -]{0,40}$/i.test(n)) throw Error('Впишите предмет по-английски, например the letter.'); if (kem && !IMENA.includes(kem)) throw Error('Выберите, кто это сделал.');
  const f = formyGlagola(verb); if (BEZ_DOP.includes(f.base)) throw Error(`После ${f.base} нет прямого дополнения, поэтому пассива с ним не бывает. Попробуйте write, build, clean.`);
  const b = z[2][mnogo === 'many' ? 1 : 0]; const kak = `${z[3]}${f.part}`; const e = `${kem ? ` by ${kem}` : ''}${hvost(tail)}`; const l = /^(The|A|An|My|His|Her|Our|Their|Your|This|That|These|Those|Some|All) /.test(n) ? n[0].toLowerCase() + n.slice(1) : n;
  const net = b === 'will' ? "won't" : `${b}n't`; const mest = mnogo === 'many' ? 'they' : 'it';
  const sentence = { affirmative: `${big(l)} ${b} ${kak}${e}.`, negative: `${big(l)} ${net} ${kak}${e}.`, question: `${big(b)} ${l} ${kak}${e}?`, short: `Yes, ${mest} ${b}. / No, ${mest} ${net}.` }[type]; if (!sentence) throw Error('Выберите вид предложения.');
  const aktiv = kem && type !== 'short' ? kor(predlozhenie({ subject: kem, verb: f.base, tense, type, tail: `${l}${hvost(tail)}` }).sentence) : '';
  const dop = [`Третья форма: ${f.base} – ${f.past} – ${f.part}.`]; if (z[3] === 'been ') dop.push('Been показывает Perfect: действие уже выполнено.'); if (z[3] === 'being ') dop.push('Being показывает процесс: действие идёт сейчас.');
  dop.push(kem ? 'Кто сделал – после by. Чем сделал – после with: with a pencil.' : 'Кто сделал, не сказано: это неважно или неизвестно.');
  return { sentence, shema: `${z[1]} Passive: ${b === 'will' ? 'will be' : `${z[2][0]} / ${z[2][1]}${z[3] ? ` + ${z[3].trim()}` : ''}`} + третья форма`, aktiv, dop, warning: f.warning };
}

// ---------- притяжательный падеж
const VESHCHI = 'table house door window box car book room chair tree wall street river garden bottle cup page lid roof hill mountain city town village film story lesson road bridge shop bag bed kitchen floor'.split(' ');
const VREMYA_SL = ['today', 'yesterday', 'tomorrow', 'tonight'];
const mnozh = (w) => { const m = mnozhestvennoe(w); return { t: m.known || !/[a-z]\s/.test(m.plural) ? m.plural : `${w}s`, known: m.known }; };
function vladelec(value, mnogo) {
  const t = String(value ?? '').trim().replace(/\s+/g, ' '); if (!t) throw Error('Впишите, чей предмет: boy, Kate, my friend.'); if (/['’`]/.test(t)) throw Error('Впишите слово без апострофа: boy, а не boy\'s.'); if (!/^[a-z]+( [a-z]+){0,2}$/i.test(t) || t.length > 40) throw Error('Впишите английское слово, например boy.');
  const m = t.match(/^((?:the|a|an|my|your|his|her|our|their) )?(?:([a-z]+) )?([a-z]+)$/i); if (!m) throw Error('Впишите одно слово, например boy, или my friend.'); const w = m[3];
  if (/^(I|he|she|it|we|you|they|me|him|us|them)$/i.test(w)) throw Error('С местоимениями апостроф не нужен: my, your, his, her, its, our, their.');
  if (/^[A-Z]/.test(w) && !m[1]) { if (mnogo) throw Error('С именем выберите одного владельца.'); const s = /s$/.test(w); return { t: `${t}'s`, w: t, imya: true, pravilo: s ? `Имя кончается на s, поэтому можно и ${t}'s, и ${t}'.` : `К имени прибавляем 's: ${t}'s.`, known: true }; }
  const n = w.toLowerCase(); const pered = `${(m[1] ?? (VREMYA_SL.includes(n) ? '' : 'the ')).toLowerCase()}${m[2] ? `${m[2].toLowerCase()} ` : ''}`;
  const mn = Object.entries(NOUN_FORMS).find(([k, v]) => v.plural === n && k !== n); if (mn) throw Error(`${big(n)} – это уже несколько. Впишите ${mn[0]} и выберите «несколько».`);
  if (!mnogo) return { t: `${pered}${n}'s`, w: `${pered}${n}`, n, pravilo: VREMYA_SL.includes(n) ? `Со словами времени тоже 's, артикль не нужен.` : "Владелец один: прибавляем 's.", known: Boolean(NOUN_FORMS[n]) || VREMYA_SL.includes(n) };
  const p = mnozh(n); const s = /s$/.test(p.t); return { t: `${pered}${p.t}${s ? "'" : "'s"}`, w: `${pered}${p.t}`, n, pravilo: s ? `Владельцев несколько, слово ${p.t} кончается на s: ставим только апостроф.` : `Множественное число ${p.t} не кончается на s: прибавляем 's.`, known: p.known };
}
export function chey({ owner = 'boy', mnogo = 'one', thing = 'book', owner2 = '', obshchaya = 'da' } = {}) {
  const v = String(thing ?? '').trim().toLowerCase().replace(/^(the|a|an) /, ''); if (!/^[a-z]+( [a-z]+)?$/.test(v) || v.length > 30) throw Error('Впишите предмет по-английски, например book.');
  const a = vladelec(owner, mnogo === 'many'); let itog = `${a.t} ${v}`; let pravilo = a.pravilo; const dop = []; let known = a.known;
  if (String(owner2 ?? '').trim()) {
    const b = vladelec(owner2, false); known &&= b.known;
    if (obshchaya === 'da') { itog = `${a.w} and ${b.t} ${v}`; pravilo = "Вещь общая: 's только у последнего имени."; } else { const sl = v.split(' '); const est = NOUN_FORMS[sl.at(-1)]; if (est) sl[sl.length - 1] = est.plural; itog = `${a.t} and ${b.t} ${sl.join(' ')}`; pravilo = "У каждого своя вещь: 's у обоих имён."; }
  }
  const alt = !owner2 && a.imya && /s$/.test(a.w) ? `${a.w}' ${v}` : ''; const cherezOf = !owner2 && VESHCHI.includes(a.n) ? `the ${v} of ${a.w}` : '';
  if (cherezOf) dop.push(`С предметами чаще говорят с of: ${cherezOf}.`); if (!owner2 && !cherezOf) dop.push(`По-русски наоборот: сначала вещь, потом владелец. По-английски владелец первый.`);
  return { itog, alt, pravilo, dop, warning: known ? '' : 'Слова нет в проверенном списке. Проверьте написание и множественное число.' };
}

// ---------- косвенная речь
const SDVIG = { 'present-simple': ['past-simple', 'Present Simple → Past Simple'], 'present-continuous': ['past-continuous', 'Present Continuous → Past Continuous'], 'present-perfect': ['past-perfect', 'Present Perfect → Past Perfect'], 'past-simple': ['past-perfect', 'Past Simple → Past Perfect'], 'future-simple': ['would', 'will → would'], can: ['could', 'can → could'] };
export const KOGDA = [['', '–'], ['now', 'then'], ['today', 'that day'], ['tonight', 'that night'], ['yesterday', 'the day before'], ['tomorrow', 'the next day'], ['last week', 'the week before'], ['next week', 'the following week'], ['two days ago', 'two days before'], ['here', 'there']];
const modal = (s, m, f, type, e) => { const p = kto(s); return type === 'question' ? `${big(m)} ${p} ${f.base}${e}?` : `${big(p)} ${m}${type === 'negative' ? (m === 'can' ? 'not' : ' not') : ''} ${f.base}${e}.`; };
const malaya = (t) => t.replace(/^(You|He|She|It|We|They)\b/, (x) => x.toLowerCase()).replace(/[.]$/, '');
export function kosvennaya({ kto: r = 'Kate', komu = 'Ben', subject = 'I', verb = 'read', tense = 'present-continuous', type = 'affirmative', vopros = '', tail = 'a book', kogda = 'now' } = {}) {
  if (!IMENA.includes(r) || !IMENA.includes(komu)) throw Error('Выберите, кто и кому говорит.'); if (r === komu) throw Error('Выберите двух разных людей.');
  const f = formyGlagola(verb); const k = KOGDA.find((q) => q[0] === kogda) ?? KOGDA[0]; const e = hvost(tail); const kk = k[0] ? ` ${k[0]}` : ''; const kn = k[0] ? ` ${k[1]}` : '';
  const ona = ZHEN.includes(r); const on = ZHEN.includes(komu); const govorit = ona ? 'she' : 'he'; const slushaet = on ? 'she' : 'he'; const dop = [];
  // местоимения внутри фразы меняются вместе с говорящим
  const zam = { my: ona ? 'her' : 'his', me: ona ? 'her' : 'him', our: 'their', us: 'them', your: on ? 'her' : 'his', you: on ? 'her' : 'him', this: 'that', these: 'those' }; const e2 = e.replace(/\b(my|me|our|us|your|you|this|these)\b/gi, (x) => zam[x.toLowerCase()]);
  if (type === 'command' || type === 'notcommand') {
    const net = type === 'notcommand'; const pryamaya = `${r} said to ${komu}, "${net ? `Don't ${f.base}` : big(f.base)}${e}${kk}."`;
    return { pryamaya, itog: `${r} told ${komu} ${net ? 'not ' : ''}to ${f.base}${e2}${kn}.`, pravilo: `Просьбу или приказ передают через ${net ? 'not to' : 'to'} и глагол. Время не меняем.`, dop: ['Told – велел, asked – попросил: оба слова подходят.', ...(k[0] ? [`${k[0]} → ${k[1]}.`] : [])], warning: f.warning };
  }
  const z = SDVIG[tense]; if (!z) throw Error('Выберите время.'); if (!['affirmative', 'negative', 'question'].includes(type)) throw Error('Выберите вид предложения.');
  if (tense === 'past-simple' && kogda === 'now') throw Error('Past Simple и now вместе не ставят. Выберите yesterday или last week.'); if (tense === 'past-simple' && ['tomorrow', 'next week'].includes(kogda)) throw Error('Past Simple говорит о прошлом. Выберите yesterday или last week.');
  if (['yesterday', 'last week', 'two days ago'].includes(kogda) && tense !== 'past-simple') throw Error(`Со словом ${kogda} в прямой речи нужно Past Simple.`);
  const s2 = { I: govorit, we: 'they', you: slushaet }[subject] ?? subject; const d = tense === 'can' ? modal(subject, 'can', f, type, `${e}${kk}`) : predlozhenie({ subject, verb: f.base, tense, type, tail: `${e}${kk}`.trim() }).sentence;
  const v2 = type === 'negative' ? 'negative' : 'affirmative'; const posle = ['would', 'could'].includes(z[0]) ? modal(s2, z[0], f, v2, `${e2}${kn}`) : predlozhenie({ subject: s2, verb: f.base, tense: z[0], type: v2, tail: `${e2}${kn}`.trim() }).sentence;
  const slovo = type === 'question' && ['where', 'when', 'why', 'how'].includes(vopros) ? vopros : ''; const vpr = slovo ? `${big(slovo)} ${d[0].toLowerCase()}${d.slice(1)}` : d; // I после вспомогательного глагола остаётся заглавной
  const pryamaya = type === 'question' ? `${r} asked ${komu}, "${kor(vpr)}"` : `${r} said to ${komu}, "${kor(d)}"`;
  const itog = type === 'question' ? `${r} asked ${komu} ${slovo || 'if'} ${kor(malaya(posle))}.` : `${r} told ${komu} that ${kor(malaya(posle))}.`;
  if (type === 'question') dop.push(slovo ? 'После вопросительного слова порядок прямой: сначала подлежащее, потом глагол.' : 'Вопрос без вопросительного слова вводят через if или whether, порядок слов прямой.');
  if (s2 !== subject) dop.push(`${subject} → ${s2}.`); if (k[0]) dop.push(`${k[0]} → ${k[1]}.`); if (tense === 'past-simple') dop.push('В разговоре Past Simple часто оставляют без изменений.');
  return { pryamaya, itog, pravilo: `Время сдвигается в прошлое: ${z[1]}.`, dop, warning: f.warning };
}

// ---------- поля и ответ для страницы
const LICA = SUBJECTS.map((s) => [s, s]); const LYUDI = IMENA.map((s) => [s, s]); const VID = [['affirmative', 'Утверждение'], ['negative', 'Отрицание'], ['question', 'Вопрос'], ['short', 'Краткий ответ']];
const vpered = (a, v) => [a.find(([k]) => k === v), ...a.filter(([k]) => k !== v)]; const para = (...a) => `<div class="sostav-vybor gram-pair">${a.join('')}</div>`;
export const KONSTR = {
  gerundiy: {
    polya: (sel, inp) => para(sel('gram-sub', 'Кто?', vpered(LICA, 'Kate')), sel('gram-posle', 'Первый глагол', POSLE.map((q) => [q.w, `${q.w} – ${q.r}`])), inp('gram-verb', 'Второй глагол', 'swim', 'read, make, draw')) + inp('gram-tail', 'Конец фразы', 'in the lake', 'after school'),
    otvet: (v) => { const n = gerundiy({ subject: v('gram-sub'), posle: v('gram-posle'), verb: v('gram-verb'), tail: v('gram-tail') }); return { glavnoe: n.frazy, stroki: [n.pravilo, ...n.dop], warning: n.warning }; },
  },
  'passivnyy-zalog-v-angliyskom': {
    polya: (sel, inp) => para(inp('gram-noun', 'Что? (с артиклем)', 'the letter', 'the house, the windows'), sel('gram-skolko', 'Сколько?', [['one', 'один предмет'], ['many', 'несколько']]), inp('gram-verb', 'Глагол', 'write', 'build, clean, make')) + para(sel('gram-tense', 'Время', vpered(ZALOG.map((q) => [q[0], q[1]]), 'past-simple')), sel('gram-type', 'Предложение', VID), sel('gram-kem', 'Кто сделал?', [['', 'не говорим'], ...vpered(LYUDI, 'Alice')])),
    otvet: (v) => { const n = passiv({ noun: v('gram-noun'), mnogo: v('gram-skolko'), verb: v('gram-verb'), tense: v('gram-tense'), type: v('gram-type'), kem: v('gram-kem') }); return { glavnoe: [n.sentence], stroki: [n.shema, ...n.dop], eng: n.aktiv ? [n.aktiv] : [], posle: n.aktiv ? ['Это же предложение в активном залоге.'] : [], warning: n.warning }; },
  },
  'prityazhatelnyy-padezh-v-angliyskom': {
    polya: (sel, inp) => para(inp('gram-word', 'Чей?', 'boy', 'Kate, child, my friend'), sel('gram-skolko', 'Сколько владельцев?', [['one', 'один'], ['many', 'несколько таких']]), inp('gram-noun', 'Что?', 'book', 'room, bike, dog')) + para(inp('gram-word2', 'Второй владелец', '', 'Ben'), sel('gram-obshchaya', 'Вещь', [['da', 'одна на двоих'], ['net', 'у каждого своя']])),
    otvet: (v) => { const n = chey({ owner: v('gram-word'), mnogo: v('gram-skolko'), thing: v('gram-noun'), owner2: v('gram-word2'), obshchaya: v('gram-obshchaya') }); return { glavnoe: [n.itog, ...(n.alt ? [n.alt] : [])], stroki: [n.pravilo, ...n.dop], warning: n.warning }; },
  },
  'kosvennaya-rech-v-angliyskom': {
    polya: (sel, inp) => para(sel('gram-kto', 'Кто говорит?', vpered(LYUDI, 'Kate')), sel('gram-komu', 'Кому?', vpered(LYUDI, 'Ben')), sel('gram-type', 'Что говорит', [['affirmative', 'Утверждение'], ['negative', 'Отрицание'], ['question', 'Вопрос'], ['command', 'Просьба'], ['notcommand', 'Просьба не делать']])) + para(sel('gram-tense', 'Время в прямой речи', vpered([['present-simple', 'Present Simple'], ['present-continuous', 'Present Continuous'], ['present-perfect', 'Present Perfect'], ['past-simple', 'Past Simple'], ['future-simple', 'Future Simple'], ['can', 'can']], 'present-continuous')), sel('gram-sub', 'О ком?', LICA), inp('gram-verb', 'Глагол', 'read', 'play, go, help'))
      + para(inp('gram-tail', 'Конец фразы', 'a book', 'my homework'), sel('gram-kogda', 'Когда или где', vpered(KOGDA.map(([a, b]) => [a, a ? `${a} → ${b}` : 'не говорим']), 'now')), sel('gram-vopros', 'Слово для вопроса', [['', 'без слова'], ['where', 'where'], ['when', 'when'], ['why', 'why'], ['how', 'how']])),
    otvet: (v) => { const n = kosvennaya({ kto: v('gram-kto'), komu: v('gram-komu'), subject: v('gram-sub'), verb: v('gram-verb'), tense: v('gram-tense'), type: v('gram-type'), vopros: v('gram-vopros'), tail: v('gram-tail'), kogda: v('gram-kogda') }); return { glavnoe: [n.itog], stroki: [n.pravilo, ...n.dop], eng: [n.pryamaya], posle: ['Так это звучало в прямой речи.'], warning: n.warning }; },
  },
};
