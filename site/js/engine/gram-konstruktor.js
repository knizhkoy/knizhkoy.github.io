// Конструкторы тем, где дело не во времени: модальные глаголы, условные предложения, степени сравнения, there is, предлоги.
import { SUBJECTS, formyGlagola, beForm, third, mnozhestvennoe, artikl } from './gram.js';
import { NOUN_FORMS } from './gram-nouns-formy.js';

const big = (s) => s[0].toUpperCase() + s.slice(1);
const mal = (s) => (['You', 'He', 'She', 'It', 'We', 'They'].includes(s) ? s.toLowerCase() : s);
const mest = (s) => (['I', 'you', 'he', 'she', 'it', 'we', 'they'].includes(s) ? s : ['Kate', 'Lucy', 'Alice', 'Emma'].includes(s) ? 'she' : 'he');
const hvost = (t) => { const x = String(t ?? '').trim().replace(/[.?!]+$/, '').slice(0, 80); return x ? ` ${x}` : ''; };
const kto = (s) => { if (!SUBJECTS.includes(s)) throw Error('Выберите подлежащее.'); return mal(s); };

// ---------- модальные глаголы
export const MODALNYE = {
  can: ["can't", 'умение, возможность или разрешение', 'не умеет, не может или нельзя'],
  could: ["couldn't", 'умел раньше; также вежливая просьба или предположение', 'не мог или не умел раньше'],
  must: ["mustn't", 'необходимо, так считает сам говорящий', 'запрет: делать нельзя'],
  'have to': ['', 'нужно из-за правил или обстоятельств', 'не обязательно, но можно'],
  should: ["shouldn't", 'совет', 'совет так не делать'],
  may: ['may not', 'разрешение или «возможно»', 'не разрешено или «возможно, не…»'],
  might: ['might not', '«может быть», уверенности немного', '«может быть, не…»'],
};
export function modalnoe({ subject = 'I', modal = 'can', verb = 'swim', type = 'affirmative', tail = '' } = {}) {
  const m = MODALNYE[modal]; if (!m) throw Error('Выберите модальный глагол.');
  const s = kto(subject); const v = formyGlagola(verb); const e = hvost(tail); const ht = modal === 'have to'; const d = third(subject) ? 'does' : 'do'; const h = third(subject) ? 'has to' : 'have to';
  const dop = [];
  if (type === 'affirmative') return { sentence: `${big(s)} ${ht ? h : modal} ${v.base}${e}.`, znach: m[1], dop, warning: v.warning };
  if (type === 'negative') return { sentence: `${big(s)} ${ht ? `${d}n't have to` : m[0]} ${v.base}${e}.`, znach: m[2], dop, warning: v.warning };
  if (type === 'question') {
    if (modal === 'may' && !['I', 'we'].includes(subject)) dop.push('В вопросе may обычно просит разрешения: May I…? May we…?');
    if (modal === 'might') dop.push('Вопрос с might звучит очень официально. Чаще говорят: Do you think he might…?');
    return { sentence: `${ht ? `${big(d)} ${s} have to` : `${big(modal)} ${s}`} ${v.base}${e}?`, znach: 'вопрос', dop, warning: v.warning };
  }
  if (type !== 'short') throw Error('Выберите вид предложения.');
  const o = { I: 'you', you: 'I' }[mest(subject)] ?? mest(subject); const od = third(o) && o !== 'I' ? 'does' : 'do';
  if (modal === 'must') dop.push("Ответ «нет, не нужно» – don't have to или needn't. Mustn't означал бы запрет.");
  return { sentence: ht ? `Yes, ${o} ${od}. / No, ${o} ${od}n't.` : `Yes, ${o} ${modal}. / No, ${o} ${modal === 'must' ? `${od}n't have to` : m[0]}.`, znach: 'краткий ответ', dop, warning: v.warning };
}

// ---------- условные предложения
export const USLOVIYA = {
  0: ['If + Present Simple, Present Simple', 'Так бывает всегда: закон природы, правило, привычка.'],
  1: ['If + Present Simple, will + V', 'Условие в будущем вполне возможно.'],
  2: ['If + Past Simple, would + V', 'Воображаем настоящее или будущее: на деле это не так или вряд ли случится.'],
  3: ['If + had + V3, would have + V3', 'Говорим о прошлом, которое уже не изменить.'],
};
function chast(tip, glav, s, verb, tail, net) {
  const f = formyGlagola(verb); const b = f.base === 'be'; const p = kto(s); const e = hvost(tail); let x;
  if (glav && tip !== 0) x = tip === 1 ? `${net ? "won't" : 'will'} ${f.base}` : `${net ? "wouldn't" : 'would'} ${tip === 2 ? f.base : `have ${f.part}`}`;
  else if (tip === 3) x = `${net ? "hadn't" : 'had'} ${f.part}`;
  else if (tip === 2) x = b ? (net ? "weren't" : 'were') : net ? `didn't ${f.base}` : f.past;
  else if (b) { const q = beForm(s); x = net ? (q === 'am' ? 'am not' : `${q}n't`) : q; } else x = net ? `${third(s) ? "doesn't" : "don't"} ${f.base}` : third(s) ? f.s : f.base;
  return { t: `${p} ${x}${e}`, w: f.warning };
}
export function uslovie({ tip = 1, s1 = 'it', v1 = 'rain', t1 = '', s2 = 'we', v2 = 'stay', t2 = 'at home', net = '', poryadok = 'if' } = {}) {
  const n = Number(tip); if (!USLOVIYA[n]) throw Error('Выберите тип условия.');
  const a = chast(n, false, s1, v1, t1, net === 'if'); const b = chast(n, true, s2, v2, t2, net === 'glav');
  const dop = [poryadok === 'if' ? 'Часть с if стоит первой, поэтому после неё запятая.' : 'Часть с if стоит второй, запятая не нужна.'];
  if (n === 1) dop.push('После if ставим Present Simple, а не will.'); if (n === 2 && [v1].some((v) => String(v).trim().toLowerCase() === 'be')) dop.push('Во втором типе после if говорят were для всех лиц; was встречается в разговорной речи.');
  return { sentence: poryadok === 'if' ? `If ${a.t}, ${b.t}.` : `${big(b.t)} if ${a.t}.`, shema: USLOVIYA[n][0], znach: USLOVIYA[n][1], dop, warning: [...new Set([a.w, b.w].filter(Boolean))].join(' ') };
}

// ---------- степени сравнения
const ISKL = { good: ['better', 'best'], well: ['better', 'best'], bad: ['worse', 'worst'], badly: ['worse', 'worst'], ill: ['worse', 'worst'], far: ['farther / further', 'farthest / furthest'], little: ['less', 'least'], much: ['more', 'most'], many: ['more', 'most'] };
const DVA_ER = ['quiet', 'narrow', 'clever', 'simple', 'gentle', 'shallow', 'humble', 'noble', 'feeble']; // два слога, но обычно -er
const OBA = ['polite', 'common', 'stupid', 'pleasant', 'handsome', 'cruel', 'friendly', 'lovely', 'lonely', 'lively', 'likely']; // говорят и так и так
const TOLKO_MORE = ['fun', 'real', 'right', 'wrong', 'just'];
const LY = ['early', 'ugly', 'silly', 'holy', 'oily', 'hilly', 'jolly', 'curly', 'chilly', 'unhappy', 'untidy', 'unlucky', 'unhealthy', ...OBA.filter((x) => x.endsWith('ly'))];
const NET_SRAV = ['unique', 'perfect', 'dead', 'married', 'wooden', 'main', 'daily'];
export const SLOVA = ('big small tall short long high low old young new hot cold warm cool dry wet fat thin slim fit fast slow strong weak clean dark light loud soft hard kind nice large wide brave safe late strange close rich poor cheap deep sweet sour fresh great smart sad glad red green blue white black pink brown grey sharp thick rude wise true free shy sly full near straight tight bright quick calm fair proud ' +
  'happy easy busy heavy dirty noisy funny pretty lucky hungry thirsty angry sunny rainy cloudy windy foggy lazy tasty healthy friendly early ugly silly crazy scary tiny spicy salty ' +
  'interesting beautiful difficult expensive important dangerous popular comfortable delicious careful useful famous boring exciting intelligent modern patient serious honest colourful wonderful tired bored pleased worried afraid careless helpful nervous generous talented ' +
  `${DVA_ER.join(' ')} ${OBA.join(' ')} ${Object.keys(ISKL).join(' ')}`).split(' ');
const slogov = (w) => (w.replace(/([^aeiouyl])e$/, '$1').match(/[aeiouy]+/g) || ['']).length;
const plus = (w) => { if (/e$/.test(w)) return w; if (/^(shy|sly|wry)$/.test(w)) return `${w}e`; if (/[^aeiou]y$/.test(w)) return `${w.slice(0, -1)}ie`; return `${w}${slogov(w) === 1 && /[^aeiou][aeiou][^aeiouwxy]$/.test(w) ? w.slice(-1) : ''}e`; };
function formy(w) {
  if (ISKL[w]) return { sr: ISKL[w][0], pr: ISKL[w][1], pravilo: 'Это исключение, формы нужно запомнить.' };
  const er = `${plus(w)}r`; const est = `${plus(w)}st`;
  if (OBA.includes(w)) return { sr: `${er} / more ${w}`, pr: `${est} / most ${w}`, pravilo: 'Правильны обе формы.' };
  if (DVA_ER.includes(w)) return { sr: er, pr: est, pravilo: 'В слове два слога, но обычно говорят с -er и -est.' };
  const korotkoe = !TOLKO_MORE.includes(w) && !/[^aeiou]ed$|[aeiou]{2}[^aeiou]+ed$|ied$/.test(w.length > 4 ? w : '') && (LY.includes(w) || (slogov(w) === 1) || (slogov(w) === 2 && /[^aeiou]y$/.test(w) && !/ly$/.test(w)));
  if (!korotkoe) return { sr: `more ${w}`, pr: `most ${w}`, pravilo: 'Слово длинное (или наречие на -ly), поэтому берём more и the most.' };
  const p = /e$/.test(w) ? 'Слово кончается на e, прибавляем только -r и -st.' : /[^aeiou]y$/.test(w) && er.endsWith('ier') ? 'После согласной y меняется на i: -ier, -iest.' : er.length === w.length + 3 ? 'Краткий гласный и одна согласная в конце: согласная удваивается.' : 'Слово короткое, прибавляем -er и -est.';
  return { sr: er, pr: est, pravilo: p };
}
const OBRATNO = new Map( // better – сначала good, потом well
  SLOVA.flatMap((w) => { const f = formy(w); return [f.sr, f.pr].flatMap((x) => x.split(' / ')).filter((x) => !x.includes(' ') && !SLOVA.includes(x) && !['more', 'most'].includes(x)).map((x) => [x, w]); }).reverse());
export function stepeni(value) {
  const w = String(value ?? '').trim().toLowerCase();
  if (!/^[a-z]{2,20}(-[a-z]+)?$/.test(w)) throw Error('Введите одно английское прилагательное, например big.');
  if (OBRATNO.has(w)) throw Error(`Это уже степень сравнения. Введите начальную форму: ${OBRATNO.get(w)}.`);
  const f = formy(w); const kol = ['much', 'many', 'little'].includes(w); const nar = ['well', 'badly'].includes(w); const [sr] = f.sr.split(' / '); const [pr] = f.pr.split(' / ');
  const veshch = w === 'many' ? 'books' : 'water'; const g = w === 'many' ? 'are' : 'is';
  const sentence = kol ? `There ${g} ${sr} ${veshch} here than there.` : nar ? `Ben sings ${sr} than Tom.` : `This one is ${sr} than that one.`;
  const sentence2 = kol ? `Kate has the ${pr} ${veshch}.` : nar ? `Alice sings the ${pr} of all.` : `This one is the ${pr} of all.`;
  const ravno = kol ? `There ${g} as ${w} ${veshch} here as there.` : nar ? `Ben sings as ${w} as Tom.` : `This one is as ${w} as that one.`;
  return { w, ...f, sentence, sentence2, ravno, warning: NET_SRAV.includes(w) ? 'Такое качество обычно не сравнивают: оно либо есть, либо нет.' : SLOVA.includes(w) ? '' : 'Слова нет в проверенном списке, формы построены по правилу. Уточните их в словаре.' };
}

// ---------- there is, there are
const NEISCH = 'milk water juice bread butter cheese rice sugar salt flour tea coffee soup jam honey snow sand money furniture information homework luggage music traffic news advice meat ice rain oil glue food fruit grass air gold wood equipment knowledge weather'.split(' ');
const TOLKO_MN = ['scissors', 'trousers', 'jeans', 'shorts', 'glasses', 'tights'];
const BYT = { now: ['is', 'are'], past: ['was', 'were'], future: ['will be', 'will be'] };
export function estli({ noun = 'book', skolko = 'a', kogda = 'now', type = 'affirmative', tail = 'on the table' } = {}) {
  const f = String(noun ?? '').trim().toLowerCase().replace(/^(a|an|the|some|any)\s+/, ''); if (!/^[a-z]+(-[a-z]+)?( [a-z]+(-[a-z]+)?){0,2}$/.test(f) || f.length > 40) throw Error('Введите английское слово, например book.');
  const pered = f.split(' '); const w = pered.pop(); const nei = NEISCH.includes(w); const tolko = TOLKO_MN.includes(w); if (!BYT[kogda]) throw Error('Выберите время.');
  const mn = Object.entries(NOUN_FORMS).find(([k, v]) => v.plural === w && k !== w); if (mn) throw Error(`Введите слово в единственном числе: ${mn[0]}.`);
  const m = nei ? { known: true } : mnozhestvennoe(w); if (!m.known && /[^sui]s$/.test(w)) throw Error('Введите слово в единственном числе, без -s на конце.');
  const odin = !nei && !tolko && skolko === 'a'; const mnogo = !odin && !nei; const dop = []; let k = skolko; if (k === 'a' && !odin) k = 'some';
  if (nei && ['two', 'five'].includes(k)) { dop.push(`${big(w)} по штукам не считают, поэтому some. Посчитать можно порции или упаковки.`); k = 'some'; }
  const otr = type === 'negative' || type === 'question'; if (otr && k === 'no') dop.push('No и not вместе не ставят, поэтому any.'); if (otr && ['some', 'no'].includes(k)) k = 'any'; else if (type === 'affirmative' && k === 'no') dop.push('No уже отрицает, второе not не нужно.');
  const pred = odin ? artikl(f).sentence : `${k} ${[...pered, nei ? w : m.plural].join(' ')}`; const b = BYT[kogda][mnogo ? 1 : 0]; const e = `${hvost(tail)}${{ now: '', past: ' yesterday', future: ' tomorrow' }[kogda]}`; const bud = kogda === 'future';
  const sentence = type === 'affirmative' ? `There ${b} ${pred}${e}.` : type === 'negative' ? `There ${bud ? "won't be" : `${b}n't`} ${pred}${e}.` : type === 'question' ? `${bud ? 'Will there be' : `${big(b)} there`} ${pred}${e}?` : type === 'short' ? (bud ? "Yes, there will. / No, there won't." : `Yes, there ${b}. / No, there ${b}n't.`) : ''; if (!sentence) throw Error('Выберите вид предложения.');
  const pravilo = bud ? 'В будущем для любого числа – will be.' : `${odin ? 'Предмет один' : nei ? `${big(w)} не считают по штукам, форма как у одного предмета` : tolko ? `${big(w)} – слово только множественного числа` : 'Предметов несколько'}, поэтому ${b}.`;
  if (k === 'any') dop.push('В отрицании и обычном вопросе вместо some ставят any.');
  return { sentence, pravilo, dop, warning: m.known ? '' : 'Слова нет в проверенном списке, множественное число построено по правилу.' };
}

// ---------- предлоги
const DNI = '(?:mon|tues|wednes|thurs|fri|satur|sun)day'; const MES = '(?:january|february|march|april|may|june|july|august|september|october|november|december)'; const CHISLO = '(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|0?\\d|1\\d|2[0-4])';
const VREMYA = [
  [/^(last|next|this|every)\b|^(yesterday|today|tomorrow|tonight)\b/i, '', 'Перед last, next, this, every, yesterday, today и tomorrow предлог не ставят.'],
  [new RegExp(`^${DNI}s? (morning|afternoon|evening|night)$`, 'i'), 'on', 'Назван день недели, поэтому on, хотя без дня было бы in the morning.'],
  [new RegExp(`^${DNI}s?$`, 'i'), 'on', 'С днями недели – on.'],
  [new RegExp(`^(the )?(\\d{1,2}(st|nd|rd|th)?|[a-z-]+(th|st|nd|rd))( of)? ${MES}|^${MES} (the )?\\d{1,2}(st|nd|rd|th)?(,? \\d{4})?$`, 'i'), 'on', 'Названо число, поэтому on. Месяц без числа – in.'],
  [/^(my |his |her |our )?(birthday|first day.*|last day.*)$|\bday$/i, 'on', 'Один определённый день – on.'],
  [new RegExp(`^${MES}( \\d{4})?$`, 'i'), 'in', 'С месяцами – in. Если есть число, нужен on.'],
  [/^(the )?(spring|summer|autumn|fall|winter)( \d{4})?$/i, 'in', 'С временами года – in.'],
  [/^[12]\d{3}$/, 'in', 'С годами – in.'], [/^(the )?.*(century|\d0s)$/i, 'in', 'С веками и десятилетиями – in и артикль the.', 'the '],
  [/^(the )?(morning|afternoon|evening)$/i, 'in', 'In the morning, in the afternoon, in the evening – с артиклем the.', 'the '],
  [/^(night|noon|midday|midnight|sunrise|sunset|lunchtime|christmas|easter)$/i, 'at', 'Запомните: at night, at noon, at midnight, at Christmas.'],
  [/^(the )?weekend$/i, 'at', 'At the weekend. В американском английском говорят on the weekend.', 'the '], [/^weekends$/i, 'at', 'At weekends – по выходным.'],
  [new RegExp(`^(half past|(a )?quarter (past|to)|${CHISLO} (minutes )?(past|to)) ${CHISLO}$|^${CHISLO}([:.]\\d\\d)?( ?(am|pm|a\\.m\\.|p\\.m\\.|o'clock))?$`, 'i'), 'at', 'Точное время на часах – at.'],
];
export function predlogVremeni(value) {
  const t = String(value ?? '').trim().replace(/[’`]/g, "'").replace(/\s+/g, ' ').replace(/^(at|on|in) /i, ''); if (!t || t.length > 40) throw Error('Впишите время по-английски: Monday, June, 7 o\'clock.');
  const n = VREMYA.find(([r]) => r.test(t)); if (!n) throw Error('Такого времени нет в списке. Попробуйте день недели, месяц, дату, год или часы: Monday, June, 5 May, 2026, 7 o\'clock.');
  const s = t.toLowerCase().replace(new RegExp(`\\b(${DNI}|${MES}|christmas|easter)`, 'gi'), (x) => big(x)); const the = n[3] && !/^the /.test(s) ? n[3] : '';
  return { itog: n[1] ? `${n[1]} ${the}${s}` : `${s} – без предлога`, predlog: n[1], pravilo: n[2] };
}
export const PREDLOGI = [
  ['Место: внутри', 'in', 'The keys are in the box.', 'Ключи в коробке.', 'С городами и странами тоже in: in Rome.'], ['Место: на поверхности', 'on', 'The picture is on the wall.', 'Картина на стене.', 'Предмет касается стола, стены или пола.'],
  ['Место: у какой-то точки', 'at', 'Tom is at the bus stop.', 'Том на остановке.', 'Запомните: at home, at school, at the door.'], ['Место: под', 'under', 'The cat is under the chair.', 'Кошка под стулом.', ''],
  ['Место: над', 'above', 'The lamp is above the table.', 'Лампа над столом.', 'Above – выше, без касания. Мост через реку – over the river.'], ['Место: рядом', 'next to', 'The park is next to the school.', 'Парк рядом со школой.', 'Near – недалеко, а next to – совсем рядом.'],
  ['Место: между', 'between', 'The ball is between two boxes.', 'Мяч между двумя коробками.', 'Среди многих – among: among the trees.'], ['Место: перед', 'in front of', 'The bike is in front of the house.', 'Велосипед перед домом.', 'Before обычно говорят о времени: before lunch.'],
  ['Место: за, позади', 'behind', 'The garden is behind the house.', 'Сад за домом.', ''], ['Место: напротив', 'opposite', 'The library is opposite the park.', 'Библиотека напротив парка.', ''],
  ['Движение: куда, к', 'to', 'We walk to school.', 'Мы ходим в школу пешком.', 'Домой – без предлога: go home.'], ['Движение: внутрь', 'into', 'The frog jumped into the pond.', 'Лягушка прыгнула в пруд.', ''], ['Движение: изнутри', 'out of', 'She took a book out of the bag.', 'Она достала книгу из сумки.', ''],
  ['Движение: откуда, от', 'from', 'We walked from the station.', 'Мы шли от станции.', 'От и до – from … to …'], ['Движение: на другую сторону', 'across', 'They walked across the road.', 'Они перешли дорогу.', 'Across – по поверхности, через туннель – through.'],
  ['Движение: сквозь', 'through', 'The train goes through a tunnel.', 'Поезд идёт через туннель.', ''], ['Движение: вдоль', 'along', 'We walked along the river.', 'Мы шли вдоль реки.', ''], ['Движение: вверх', 'up', 'He ran up the hill.', 'Он взбежал на холм.', ''], ['Движение: вниз', 'down', 'The ball rolled down the stairs.', 'Мяч скатился по лестнице.', ''], ['Движение: мимо', 'past', 'We drove past the museum.', 'Мы проехали мимо музея.', ''],
  ['На чём едем', 'by', 'I go to school by bus.', 'Я езжу в школу на автобусе.', 'Пешком – on foot.'], ['Сколько времени длится', 'for', 'We walked for two hours.', 'Мы гуляли два часа.', ''], ['С какого момента', 'since', 'Nick has lived here since 2020.', 'Ник живёт здесь с 2020 года.', 'Since часто стоит с Present Perfect.'],
  ['Через какое время', 'in', 'The bus leaves in ten minutes.', 'Автобус уходит через десять минут.', ''], ['К сроку, не позже', 'by', 'Finish the poster by Friday.', 'Закончи плакат к пятнице.', 'Until – всё время до срока: wait until Friday.'], ['О чём', 'about', 'This book is about whales.', 'Эта книга о китах.', ''], ['Для кого', 'for', 'This gift is for Kate.', 'Этот подарок для Кейт.', ''], ['Вместе с кем', 'with', 'I play chess with Ben.', 'Я играю в шахматы с Беном.', 'Чем пользуемся – тоже with: draw with a pencil.'],
];

// ---------- поля и ответ для страницы
const LICA = SUBJECTS.map((s) => [s, s]); const VID = [['affirmative', 'Утверждение'], ['negative', 'Отрицание'], ['question', 'Вопрос'], ['short', 'Краткий ответ']];
const para = (...a) => `<div class="sostav-vybor gram-pair">${a.join('')}</div>`;
export const KONSTR = {
  'modalnye-glagoly-v-angliyskom': {
    polya: (sel, inp) => para(sel('gram-sub', 'Кто?', LICA), sel('gram-modal', 'Модальный глагол', Object.keys(MODALNYE).map((m) => [m, m])), inp('gram-verb', 'Что делать', 'swim', 'read, go, help'), sel('gram-type', 'Предложение', VID)) + inp('gram-tail', 'Конец фразы', 'here', 'at school'),
    otvet: (v) => { const n = modalnoe({ subject: v('gram-sub'), modal: v('gram-modal'), verb: v('gram-verb'), type: v('gram-type'), tail: v('gram-tail') }); return { glavnoe: [n.sentence], stroki: [`Смысл: ${n.znach}.`, v('gram-modal') === 'have to' ? 'Have to меняется по лицам, вопрос и отрицание строят с do или does.' : 'После модального глагола – начальная форма без to, окончания -s нет.', ...n.dop], warning: n.warning }; },
  },
  'uslovnye-predlozheniya-v-angliyskom': {
    polya: (sel, inp) => para(sel('gram-tip', 'Тип', [['1', 'Первый: возможно'], ['0', 'Нулевой: всегда'], ['2', 'Второй: воображаем'], ['3', 'Третий: в прошлом']]), sel('gram-poryadok', 'Где стоит if', [['if', 'В начале'], ['glav', 'В конце']]), sel('gram-sub', 'Если… кто?', [['it', 'it'], ...LICA.filter(([s]) => s !== 'it')]), inp('gram-verb', 'Глагол после if', 'rain', 'come, have, be')) + inp('gram-tail', 'Конец части с if', '', 'home early')
      + para(sel('gram-sub2', 'То кто?', [['we', 'we'], ...LICA.filter(([s]) => s !== 'we')]), inp('gram-verb2', 'Второй глагол', 'stay', 'go, play, call')) + inp('gram-tail2', 'Конец второй части', 'at home', 'to the park') + sel('gram-net', 'Отрицание', [['', 'Нет'], ['if', 'После if'], ['glav', 'Во второй части']]),
    otvet: (v) => { const n = uslovie({ tip: v('gram-tip'), poryadok: v('gram-poryadok'), s1: v('gram-sub'), v1: v('gram-verb'), t1: v('gram-tail'), s2: v('gram-sub2'), v2: v('gram-verb2'), t2: v('gram-tail2'), net: v('gram-net') }); return { glavnoe: [n.sentence], stroki: [n.shema, n.znach, ...n.dop], warning: n.warning }; },
  },
  'stepeni-sravneniya-v-angliyskom': {
    polya: (sel, inp) => inp('gram-word', 'Прилагательное', 'big', 'happy, good, interesting'),
    otvet: (v) => { const n = stepeni(v('gram-word')); return { glavnoe: [`${n.w} – ${n.sr} – the ${n.pr}`], stroki: [n.pravilo], eng: [n.sentence, n.sentence2, n.ravno], warning: n.warning }; },
  },
  'there-is-there-are': {
    polya: (sel, inp) => para(sel('gram-skolko', 'Сколько?', [['a', 'один'], ['some', 'несколько'], ['two', 'два'], ['five', 'пять'], ['a lot of', 'много'], ['no', 'ни одного']]), inp('gram-noun', 'Что?', 'book', 'apple, child, milk'), sel('gram-kogda', 'Когда?', [['now', 'Сейчас'], ['past', 'Вчера'], ['future', 'Завтра']]), sel('gram-type', 'Предложение', VID)) + inp('gram-tail', 'Где?', 'on the table', 'in the box'),
    otvet: (v) => { const n = estli({ noun: v('gram-noun'), skolko: v('gram-skolko'), kogda: v('gram-kogda'), type: v('gram-type'), tail: v('gram-tail') }); return { glavnoe: [n.sentence], stroki: [n.pravilo, ...n.dop], warning: n.warning }; },
  },
  'predlogi-v-angliyskom': {
    polya: (sel, inp) => inp('gram-word', 'Время по-английски', 'Monday', "June, 5 May, 7 o'clock, night") + sel('gram-sluchay', 'Место, движение и другое', PREDLOGI.map((q, i) => [String(i), q[0]])),
    otvet: (v) => { const t = predlogVremeni(v('gram-word')); const p = PREDLOGI[Number(v('gram-sluchay'))] ?? PREDLOGI[0]; return { glavnoe: [t.itog], stroki: [t.pravilo, `${p[0]} – ${p[1]}.`], eng: [p[2]], posle: [p[3], p[4]].filter(Boolean), warning: '' }; },
  },
};
