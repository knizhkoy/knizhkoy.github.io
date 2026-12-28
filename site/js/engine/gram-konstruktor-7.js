// Конструкторы: have got, инфинитив, наречия, повелительное наклонение, причастие.
import { SUBJECTS, formyGlagola, predlozhenie, third } from './gram.js';
import { ryadyHtml } from './gram-konstruktor-5.js';
import { CHASTOTA, poryadok } from './gram-konstruktor-4.js';

const big = (s) => s[0].toUpperCase() + s.slice(1); const IMENA = SUBJECTS.slice(7); const mal = (s) => (s === 'I' || IMENA.includes(s) ? s : s.toLowerCase());
const chist = (t, n = 60) => { const x = String(t ?? '').trim().replace(/\s+/g, ' ').replace(/[.?!]+$/, '').slice(0, n); if (/[а-яё]/i.test(x)) throw Error('Впишите слова по-английски.'); return x; };
const kor = (s) => s.replace(/\b(is|are|was|were|do|does|did|would|have|has|had|could|must|should) not\b/gi, "$1n't").replace(/\bcan not\b/g, "can't").replace(/\bwill not\b/g, "won't");
const LICA = SUBJECTS.map((s) => [s, s]); const vpered = (a, v) => [a.find(([k]) => k === v), ...a.filter(([k]) => k !== v)]; const para = (...a) => `<div class="sostav-vybor gram-pair">${a.join('')}</div>`;
const VIDY = [['affirmative', 'Утверждение'], ['negative', 'Отрицание'], ['question', 'Вопрос']]; const kto_ = (s) => { if (!SUBJECTS.includes(s)) throw Error('Выберите, кто.'); return s; }; const s_ = (t) => (t ? ` ${t}` : '');
const sobrat = (subject, aux, skaz, type) => kor(type === 'question' ? `${big(aux)} ${mal(subject)} ${skaz}?` : `${big(mal(subject))} ${aux}${type === 'negative' ? ' not' : ''} ${skaz}.`);
const VREM = [['present-simple', 'Настоящее'], ['past-simple', 'Прошедшее'], ['future-simple', 'Будущее']];

// ---------- have got
const DEYSTVIE = /^(?:(?:a|an|some|any|no|the|my|your|his|her|our|their)\s+)?(?:\w+\s+)?(breakfast|lunch|dinner|supper|shower|bath|rest|swim|nap|picnic|fun|time|look|chat|walk)$/i;
export function imet({ subject = 'Kate', predmet = 'a cat', tense = 'present-simple', type = 'affirmative' } = {}) {
  kto_(subject); const e = chist(predmet, 50); if (!e) throw Error('Впишите, что есть: a cat, two brothers, blue eyes.'); if (/^(have|has|had|got)\b/i.test(e)) throw Error('Впишите только предмет, без have и got.');
  const h = third(subject) ? 'has' : 'have'; const net = e.replace(/^some /i, 'any '); const tail = type === 'affirmative' ? e : net; const S = big(mal(subject)); const dop = []; const ryady = [];
  const have = (t = type, vr = tense) => kor(predlozhenie({ subject, verb: 'have', tense: vr, type: t, tail: t === 'affirmative' ? e : net }).sentence); const kr = (vr) => predlozhenie({ subject, verb: vr === 'got' ? 'go' : 'have', tense: vr === 'got' ? 'present-perfect' : vr, type: 'short' }).sentence;
  if (type !== 'affirmative' && net !== e) dop.push('Some в отрицании и вопросе меняем на any.');
  if (DEYSTVIE.test(e)) { if (type === 'question') ryady.push(['Краткий ответ', kr(tense)]); return { itog: have(), pravilo: `Have ${e} – это действие, а не предмет. Have got здесь не говорят, нужен обычный have${tense === 'present-simple' ? ' с do и does в вопросе и отрицании' : ''}.`, ryady, dop }; }
  if (tense !== 'present-simple') { if (type === 'question') ryady.push(['Краткий ответ', kr(tense)]); ryady.push(['Сейчас', sobrat(subject, h, `got ${tail}`, type)]); return { itog: have(), pravilo: tense === 'past-simple' ? 'В прошедшем времени got убираем: had, в вопросе и отрицании did и have.' : 'В будущем времени got убираем: will have.', ryady, dop }; }
  const itog = sobrat(subject, h, `got ${tail}`, type); if (type === 'question') ryady.push(['Краткий ответ', kr('got')]);
  if (type === 'affirmative') ryady.push(['Коротко', `${S}'${h === 'has' ? 's' : 've'} got ${e}.`]); ryady.push(['То же с have', have()]);
  const pravilo = type === 'affirmative' ? `С ${mal(subject)} нужно ${h} got.` : type === 'negative' ? `${big(h)} и not сливаются: ${h}n't got. Do и does не нужны.` : `${big(h)} выходит вперёд, got остаётся после слова ${mal(subject)}.`; if (type === 'question') dop.push('В кратком ответе got не повторяем.'); return { itog, pravilo, ryady, dop };
}

// ---------- инфинитив
export const PERVYE = [['want', 'want – хотеть', 'to'], ['decide', 'decide – решить', 'to'], ['hope', 'hope – надеяться', 'to'], ['plan', 'plan – планировать', 'to'], ['learn', 'learn – учиться', 'to'], ['promise', 'promise – обещать', 'to'], ['need', 'need – нуждаться', 'to'], ['like', 'like – любить', 'oba'], ['start', 'start – начинать', 'oba'], ['stop', 'stop – останавливаться', 'stop'], ['come', 'come – прийти, чтобы', 'cel'], ['be happy', 'be happy – быть радым', 'pril'], ['be ready', 'be ready – быть готовым', 'pril'], ['can', 'can – мочь', 'modal'], ['must', 'must – быть должным', 'modal'], ['should', 'should – следует', 'modal'], ['enjoy', 'enjoy – получать удовольствие', 'ing'], ['finish', 'finish – закончить', 'ing']];
export function infinitiv({ subject = 'Kate', glagol = 'want', verb = 'read', tail = 'a book', tense = 'present-simple', type = 'affirmative', ne = 'da' } = {}) {
  kto_(subject); const g = PERVYE.find((q) => q[0] === glagol); if (!g) throw Error('Выберите первый глагол.'); const f = formyGlagola(verb); const e = chist(tail, 40); const vid = g[2]; const v = f.base + s_(e); const ing = f.ing + s_(e); const dop = []; const ryady = []; const nt = ne === 'net' ? 'not ' : '';
  const P = (vb, t, vr = tense) => kor(predlozhenie({ subject, verb: vb, tense: vr, type, tail: t }).sentence); let itog; let pravilo;
  if (vid === 'modal') {
    itog = sobrat(subject, glagol, v, type); pravilo = `После ${glagol} частица to не нужна: ${glagol} ${f.base}.`;
    if (tense !== 'present-simple') { const b = tense === 'future-simple'; if (glagol === 'should') dop.push('У should одна форма для любого времени.'); else { itog = glagol === 'can' ? (b ? sobrat(subject, 'will', `be able to ${v}`, type) : sobrat(subject, 'could', v, type)) : P('have', `to ${v}`); pravilo = glagol === 'can' ? (b ? 'У can нет будущего времени, вместо него will be able to. Здесь to уже нужно.' : 'Прошедшее время от can – could, to по-прежнему не нужно.') : `У must нет ${b ? 'будущего' : 'прошедшего'} времени, вместо него ${b ? 'will have to' : 'had to'}. Здесь to уже нужно.`; } }
    if (nt) dop.push(`Чтобы сказать «не», ставьте not после ${glagol}: выберите «Отрицание».`);
  } else if (vid === 'ing') { itog = P(glagol, (nt ? 'not ' : '') + ing); pravilo = `После ${glagol} инфинитив не ставят, нужна форма с -ing: ${f.ing}.`; ryady.push(['А с инфинитивом', P('want', `${nt}to ${v}`)]); } else {
    const t = `${nt}to ${v}`; itog = vid === 'pril' ? P('be', `${glagol.slice(3)} ${t}`) : P(glagol, t);
    pravilo = { to: `После ${glagol} ставим to и глагол без окончаний: to ${f.base}.`, oba: `После ${glagol} подойдёт и to ${f.base}, и ${f.ing}.`, stop: `Stop to ${f.base} – остановиться, чтобы сделать это.`, cel: `To ${f.base} отвечает на вопрос «зачем?». For перед to не нужно.`, pril: `После прилагательного ${glagol.slice(3)} ставим to и глагол.` }[vid];
    if (vid === 'oba' && !nt) ryady.push(['Можно и так', P(glagol, ing)]); if (vid === 'stop') ryady.push(['Перестать', P('stop', ing)]); if (vid === 'cel' && !nt) ryady.push(['Подробнее', P('come', `in order to ${v}`)]); if (nt) dop.push(`Not ставим перед to: not to ${f.base}.`); if (vid === 'cel' && nt) dop.push('О цели «чтобы не» обычно говорят in order not to или so as not to.');
  }
  if (third(subject) && tense === 'present-simple' && ['to', 'oba', 'cel', 'stop'].includes(vid) && type === 'affirmative') dop.push(`Окончание -s получает только первый глагол: ${formyGlagola(glagol).s} to ${f.base}.`); return { itog, pravilo, ryady, dop, warning: f.warning };
}

// ---------- наречия
const OSOB = { good: ['well', 'better', 'the best', 'Good меняется целиком, форму well надо запомнить.'], bad: ['badly', 'worse', 'the worst', 'Добавили -ly.'], fast: ['fast'], hard: ['hard', '', '', '', 'hardly – едва, почти не'], late: ['late', 'later', 'the latest', '', 'lately – в последнее время'], early: ['early', 'earlier', 'the earliest'], high: ['high', '', '', '', 'highly – очень, весьма'], low: ['low'], near: ['near', '', '', '', 'nearly – почти'], long: ['long'], deep: ['deep', '', '', '', 'deeply – глубоко, о чувствах'], straight: ['straight'], far: ['far', 'farther или further', 'the farthest или the furthest'], daily: ['daily', '-'], weekly: ['weekly', '-'], monthly: ['monthly', '-'], yearly: ['yearly', '-'], true: ['truly', '', '', 'Буква e выпадает.'], whole: ['wholly', '-', '', 'Буква e выпадает, l удваивается.'], shy: ['shyly', '', '', 'Shy – исключение, y остаётся.'], public: ['publicly', '', '', 'Public – исключение среди слов на -ic.'], dry: ['drily', '', '', 'Можно писать и dryly.'] };
const NALY = 'friendly unfriendly lovely lonely lively ugly silly elderly likely cowardly deadly motherly brotherly orderly jolly chilly curly'.split(' '); const BEZ = 'big small old young little tall fat red blue green white black yellow brown grey pink english russian wooden ill many much'.split(' '); const SVYAZKI = 'be look feel smell taste sound seem become'.split(' ');
export function narechie(slovo) {
  const a = chist(slovo, 24).toLowerCase(); if (!a) throw Error('Впишите прилагательное: quick, happy, good.'); if (!/^[a-z]+(-[a-z]+)?$/.test(a)) throw Error('Нужно одно английское прилагательное, например quick.'); if (BEZ.includes(a)) throw Error(`От слова ${a} наречие на -ly не образуют. Попробуйте quick, happy, careful.`);
  if (NALY.includes(a)) return { a, n: `in a ${a} way`, sr: `in a more ${a} way`, prev: '', pravilo: `${big(a)} уже кончается на -ly, но это прилагательное. Говорят in a ${a} way.`, dop: [] };
  const o = OSOB[a]; if (o) { const tak = o[0] === a; return { a, n: o[0], sr: o[1] === '-' ? '' : o[1] || (tak ? `${a}er` : `more ${o[0]}`), prev: o[1] === '-' ? '' : o[2] || (tak ? `the ${a}est` : `the most ${o[0]}`), pravilo: o[3] || `У ${a} прилагательное и наречие совпадают, -ly не добавляем.`, dop: o[4] ? [`Не путайте: ${o[4]}.`] : [] }; }
  if (/ly$/.test(a)) throw Error(`${big(a)} – уже наречие. Впишите прилагательное.`); const [n, pravilo] = /[^aeiou]y$/.test(a) ? [`${a.slice(0, -1)}ily`, 'Y меняется на i, потом -ly.'] : /[^aeiou]le$/.test(a) ? [`${a.slice(0, -1)}y`, 'Конечная e меняется на y.'] : /ic$/.test(a) ? [`${a}ally`, 'После -ic добавляем -ally.'] : /ll$/.test(a) ? [`${a}y`, 'После -ll достаточно y.'] : [`${a}ly`, 'Добавляем -ly.']; return { a, n, sr: `more ${n}`, prev: `the most ${n}`, pravilo, dop: [] };
}
export const KAKOE = [['kak', 'как? из прилагательного'], ['chasto', 'как часто?']];
export function soNarechiem({ vid = 'kak', slovo = 'quick', chastota = 'often', subject = 'Kate', verb = 'run', tail = '', type = 'affirmative' } = {}) {
  kto_(subject); const f = formyGlagola(verb); const e = chist(tail, 40); const P = (t) => kor(predlozhenie({ subject, verb: f.base, type, tail: t }).sentence);
  if (vid === 'chasto') { const n = poryadok({ subject, verb: f.base, obj: e, mesto: '', kogda: '', chastota, tense: 'present-simple', type }); return { itog: n.itog, pravilo: f.base === 'be' ? `После am, is, are: наречие частоты стоит за глаголом be.` : 'Наречие частоты стоит перед основным глаголом.', ryady: [], dop: [f.base === 'be' ? `С другими глаголами – наоборот: ${poryadok({ subject, verb: 'go', obj: 'there', mesto: '', kogda: '', chastota, tense: 'present-simple', type }).itog}` : 'С глаголом be наречие идёт после него: I am often late.'], warning: f.warning }; }
  const n = narechie(slovo); if (SVYAZKI.includes(f.base)) return { itog: P(e ? `${e} ${n.a}` : n.a), pravilo: `После ${f.base} нужно прилагательное: оно говорит, какой предмет, а не как идёт действие.`, ryady: [['Наречие', n.n]], dop: [`С глаголом действия: ${kor(predlozhenie({ subject, verb: 'work', type, tail: n.n }).sentence)}`], warning: f.warning };
  return { itog: `${n.a} → ${n.n}`, fraza: P(`${e ? `${e} ` : ''}${n.n}`), pravilo: n.pravilo, ryady: [...(n.sr ? [['Сравнительная', n.sr]] : []), ...(n.prev ? [['Превосходная', n.prev]] : [])], dop: [...n.dop, ...(e ? [`Наречие ставим после слов «${e}», а не между глаголом и ними.`] : [])], warning: f.warning };
}

// ---------- повелительное наклонение
export const KOMU = [['you', 'ты, вы'], ['us', 'мы вместе: давай'], ['him', 'пусть он'], ['her', 'пусть она'], ['them', 'пусть они'], ['me', 'дай мне']]; export const TON = [['prosto', 'просто'], ['please', 'вежливо: please'], ['could', 'очень вежливо'], ['do', 'настойчиво']];
export function povelenie({ komu = 'you', verb = 'open', tail = 'the window', type = 'affirmative', ton = 'prosto' } = {}) {
  if (!KOMU.some(([k]) => k === komu)) throw Error('Выберите, к кому обращаемся.'); const f = formyGlagola(verb); const v = f.base + s_(chist(tail, 50)); const net = type === 'negative'; const dop = []; const ryady = []; let itog; let pravilo;
  if (komu === 'you') {
    const b = (n) => (n ? `Don't ${v}` : big(v)); itog = ton === 'please' ? `${b(net)}, please.` : ton === 'could' ? (net ? `Please don't ${v}.` : `Could you ${v}, please?`) : ton === 'do' ? (net ? `Don't ${v}!` : `Do ${v}!`) : `${b(net)}.`;
    pravilo = net ? "Don't и глагол без to. Так говорят и с be: Don't be late." : ton === 'could' ? 'Просьба вопросом звучит мягче приказа.' : ton === 'do' ? 'Do перед глаголом усиливает просьбу: ну пожалуйста, обязательно.' : 'Берём глагол без to и без окончаний. Слово you не нужно.';
    ryady.push([net ? 'Сделай' : 'Не делай', `${b(!net)}.`], ['С обращением', `Kate, ${net ? "don't " : ''}${v}.`], ['Передать другому', `Ask Kate ${net ? 'not ' : ''}to ${v}.`]); if (ton === 'please') dop.push(`Please можно поставить и вперёд, тогда без запятой: Please ${net ? "don't " : ''}${v}.`);
  } else if (komu === 'us') {
    const b = (n) => `Let's ${n ? 'not ' : ''}${v}`; itog = ton === 'please' ? `${b(net)}, shall we?` : ton === 'could' && !net ? `Shall we ${v}?` : ton === 'do' ? `${b(net)}!` : `${b(net)}.`; pravilo = net ? "Let's not и глагол: давай не будем." : ton === 'could' ? 'Shall we – предложение сделать вместе, вопросом.' : "Let's – это let us, то есть «давай» или «давайте».";
    ryady.push([net ? 'Давай' : 'Давай не будем', `${b(!net)}.`]); if (ton === 'please') dop.push("Хвостик к let's всегда один: shall we?");
  } else {
    const b = (n) => `${n ? "Don't let" : 'Let'} ${komu} ${v}`; itog = ton === 'please' ? `${b(net)}, please.` : ton === 'could' && !net ? `Could you let ${komu} ${v}, please?` : ton === 'do' ? `${net ? b(true) : `Do let ${komu} ${v}`}!` : `${b(net)}.`; pravilo = `Let, потом ${komu} и глагол без to.`; dop.push(`Нужна форма ${komu}, а не ${{ him: 'he', her: 'she', them: 'they', me: 'I' }[komu]}.`); ryady.push([net ? 'Разрешить' : 'Запретить', `${b(!net)}.`]);
  }
  return { itog, pravilo, ryady, dop, warning: f.warning };
}

// ---------- причастие
const CHUVSTVA = { bore: ['скучный', 'скучающий'], excite: ['увлекательный', 'взволнованный'], interest: ['интересный', 'заинтересованный'], surprise: ['удивительный', 'удивлённый'], tire: ['утомительный', 'уставший'], frighten: ['пугающий', 'испуганный'], amaze: ['поразительный', 'поражённый'], confuse: ['запутанный', 'сбитый с толку'], disappoint: ['разочаровывающий', 'разочарованный'], shock: ['потрясающий', 'потрясённый'], relax: ['расслабляющий', 'расслабленный'], annoy: ['раздражающий', 'раздражённый'], worry: ['тревожный', 'обеспокоенный'], amuse: ['забавный', 'развеселившийся'], embarrass: ['неловкий', 'смущённый'], fascinate: ['захватывающий', 'очарованный'], exhaust: ['изнурительный', 'измотанный'], inspire: ['вдохновляющий', 'вдохновлённый'] };
const NEPER = new Set('sleep run go come arrive fall sit stand lie laugh smile cry swim walk jump live stay happen die shine bark listen look wait dance travel arrive sneeze'.split(' ')); const PREDLOG = /^(in|at|on|to|with|without|under|near|by|for|from|about|into|over|along|across|behind|through|around|next|between|after|before|home|here|there|fast|slowly|quietly|loudly|well|every|together|alone|outside|inside|up|down|away)\b/i;
const kakIng = (b, i) => (i === `${b}ing` ? 'добавили -ing' : /ie$/.test(b) && /ying$/.test(i) ? 'ie меняется на y, потом -ing' : i === `${b.slice(0, -1)}ing` ? 'конечная e выпала, добавили -ing' : i === `${b}${b.at(-1)}ing` ? `буква ${b.at(-1)} удвоилась, добавили -ing` : 'форма с -ing');
const kakEd = (f) => { const b = f.base; const p = f.part; return f.irregular || b === 'be' ? 'неправильный глагол, форму запоминают' : p === `${b}ed` ? 'добавили -ed' : p === `${b}d` ? 'после e добавили -d' : /ied$/.test(p) ? 'y меняется на i, потом -ed' : p === `${b}${b.at(-1)}ed` ? `буква ${b.at(-1)} удвоилась, добавили -ed` : 'форма с -ed'; };
export function prichastie({ verb = 'read', kto = 'the girl', chto = 'a book' } = {}) {
  const f = String(verb).trim().toLowerCase() === 'bore' ? { base: 'bore', ing: 'boring', part: 'bored', warning: '' } : formyGlagola(verb); if (f.base === 'be') throw Error('У be причастия being и been. Впишите глагол действия: read, write, sleep.'); const k = chist(kto, 30); const c = chist(chto, 40); const b = f.base; const net = NEPER.has(b); const pr = PREDLOG.test(c); if (!k) throw Error('Впишите, кто или что: the girl, a dog.'); if (net && c && !pr) throw Error(`После ${b} предмет обычно идёт с предлогом или наречием: in the park, on the sofa.`);
  const forms = [['Participle I', f.ing, kakIng(b, f.ing)], ['Participle II', f.part, kakEd(f)]]; const E = CHUVSTVA[b]; if (E) return { glavnoe: [`The film is ${f.ing}.`, `We are ${f.part}.`], pravilo: `${big(f.ing)} – ${E[0]}, вызывает чувство. ${big(f.part)} – ${E[1]}, испытывает чувство.`, forms, dop: [], warning: f.warning };
  const art = k.match(/^(a|an|the|my|your|his|her|our|their)\s+(.+)$/i); const pered = (w) => (art ? `${/^an?$/i.test(art[1]) ? (/^[aeiou]/.test(w) ? 'an' : 'a') : art[1]} ${w} ${art[2]}` : `${w} ${k}`); const dop = []; let glavnoe; let pravilo;
  if (!c) { glavnoe = [net ? pered(f.ing) : `${k} ${f.ing}`]; pravilo = net ? 'Одиночное причастие стоит перед существительным.' : `Допишите, что именно: с ${b} обычно называют предмет.`; } else if (pr) { glavnoe = [`${k} ${f.ing} ${c}`]; pravilo = 'Причастие со своими словами стоит после существительного.'; if (net) dop.push(`Одиночное причастие – перед словом: ${pered(f.ing)}.`); } else { glavnoe = [`${k} ${f.ing} ${c}`, `${c} ${f.part} by ${k}`]; pravilo = `С -ing – тот, кто делает. С третьей формой – то, с чем это сделали, исполнителя добавляем через by.`; }
  if (b === 'fall') dop.push('Fallen leaves – опавшие листья, falling leaves – падающие.'); return { glavnoe, pravilo, forms, dop: [...dop, `Где ещё нужны формы: be ${f.ing} – Continuous, have ${f.part} – Perfect${net ? '' : `, be ${f.part} – пассив`}.`], warning: f.warning };
}

const vyvod = (n) => ({ glavnoe: [n.itog, ...(n.fraza ? [n.fraza] : [])], stroki: [n.pravilo], html: n.ryady.length ? ryadyHtml(n.ryady) : '', posle: n.dop, warning: n.warning });
export const KONSTR = {
  'have-got': {
    polya: (sel, inp) => para(sel('gram-sub', 'Кто?', vpered(LICA, 'Kate')), inp('gram-predmet', 'Что есть?', 'a cat', 'two brothers, blue eyes')) + para(sel('gram-tense', 'Время', VREM), sel('gram-type', 'Предложение', VIDY)),
    otvet: (v) => vyvod(imet({ subject: v('gram-sub'), predmet: v('gram-predmet'), tense: v('gram-tense'), type: v('gram-type') })),
  },
  'infinitiv-v-angliyskom': {
    polya: (sel, inp) => para(sel('gram-sub', 'Кто?', vpered(LICA, 'Kate')), sel('gram-glagol', 'Первый глагол', PERVYE.map((q) => [q[0], q[1]]))) + para(inp('gram-verb', 'Что делать?', 'read', 'go, help, be'), inp('gram-tail', 'Конец фразы', 'a book', 'home, my friend'), sel('gram-ne', 'Второй глагол', [['da', 'делать'], ['net', 'не делать: not to']])) + para(sel('gram-tense', 'Время', VREM), sel('gram-type', 'Предложение', VIDY)),
    otvet: (v) => vyvod(infinitiv({ subject: v('gram-sub'), glagol: v('gram-glagol'), verb: v('gram-verb'), tail: v('gram-tail'), ne: v('gram-ne'), tense: v('gram-tense'), type: v('gram-type') })),
  },
  'narechiya-v-angliyskom': {
    polya: (sel, inp) => para(sel('gram-vid', 'Наречие', KAKOE), inp('gram-slovo', 'Прилагательное', 'quick', 'happy, good, hard'), sel('gram-chastota', 'Если как часто', vpered(CHASTOTA.filter(([q]) => q).map((q) => [q[0], q[1]]), 'often'))) + para(sel('gram-sub', 'Кто?', vpered(LICA, 'Kate')), inp('gram-verb', 'Глагол', 'run', 'sing, be, look'), inp('gram-tail', 'Конец фразы', '', 'the song')) + sel('gram-type', 'Предложение', VIDY),
    otvet: (v) => vyvod(soNarechiem({ vid: v('gram-vid'), slovo: v('gram-slovo'), chastota: v('gram-chastota'), subject: v('gram-sub'), verb: v('gram-verb'), tail: v('gram-tail'), type: v('gram-type') })),
  },
  'povelitelnoe-naklonenie-v-angliyskom': {
    polya: (sel, inp) => para(sel('gram-komu', 'Кто делает?', KOMU), sel('gram-type', 'Что просим?', [['affirmative', 'Сделать'], ['negative', 'Не делать']]), sel('gram-ton', 'Тон', TON)) + para(inp('gram-verb', 'Глагол', 'open', 'be, go, play'), inp('gram-tail', 'Конец фразы', 'the window', 'quiet, home')),
    otvet: (v) => vyvod(povelenie({ komu: v('gram-komu'), type: v('gram-type'), ton: v('gram-ton'), verb: v('gram-verb'), tail: v('gram-tail') })),
  },
  'prichastie-v-angliyskom': {
    polya: (sel, inp) => para(inp('gram-verb', 'Глагол', 'read', 'write, sleep, bore'), inp('gram-kto', 'Кто делает?', 'the girl', 'a dog, my friend'), inp('gram-chto', 'Что или где?', 'a book', 'in the garden')),
    otvet: (v) => { const n = prichastie({ verb: v('gram-verb'), kto: v('gram-kto'), chto: v('gram-chto') }); return { glavnoe: n.glavnoe, stroki: [n.pravilo], html: ryadyHtml(n.forms), posle: n.dop, warning: n.warning }; },
  },
};
