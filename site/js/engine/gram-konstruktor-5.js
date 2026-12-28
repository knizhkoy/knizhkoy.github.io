// Конструкторы: some и any, much и many, порядковые числительные.
import { SUBJECTS, artikl, mnozhestvennoe, predlozhenie, third } from './gram.js';
import { NOUN_FORMS } from './gram-nouns-formy.js';

const big = (s) => s[0].toUpperCase() + s.slice(1); const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const LICA = SUBJECTS.map((s) => [s, s]); const vpered = (a, v) => [a.find(([k]) => k === v), ...a.filter(([k]) => k !== v)]; const para = (...a) => `<div class="sostav-vybor gram-pair">${a.join('')}</div>`;
const kor = (s) => s.replace(/\b(is|are|do|does|did) not\b/g, "$1n't");
export const ryadyHtml = (a) => `<ul class="gram-frazy">${a.map(([p, t, chto]) => `<li>${esc(p)}<br><b lang="en">${esc(t)}</b>${chto ? `<br><small>${esc(chto)}</small>` : ''}</li>`).join('')}</ul>`;

/** Слова, которые обычно не считают. */
export const NESCH = 'milk water juice lemonade tea coffee bread butter cheese rice pasta sugar salt pepper flour soup meat chicken fish honey jam oil snow rain ice sand air wind money time homework housework information news advice furniture luggage music work help chocolate fruit paper traffic weather knowledge equipment fun space hair wood gold plastic health love luck progress food'.split(' ');
const OBA = { coffee: 'two coffees – две чашки кофе', tea: 'two teas – две чашки чая', chocolate: 'two chocolates – две конфеты', chicken: 'two chickens – две курицы', paper: 'two papers – две газеты', hair: 'two hairs – два волоска', time: 'two times – два раза', fruit: 'fruits – разные виды фруктов', work: 'works – произведения', ice: 'two ices – два мороженых' };
const MNOZH = new Map(Object.entries(NOUN_FORMS).filter(([v, n]) => n.plural !== v).map(([v, n]) => [n.plural, v]));
const PARY = ['scissors', 'trousers', 'jeans', 'shorts', 'glasses', 'tights', 'clothes'];

/** Существительное: можно ли считать и форма, которая нужна после some, any, many, much. */
export function sushch(value, vid = 'auto') {
  const v = String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/^(a|an|the|some|any|many|much) /, '');
  if (/[а-яё]/.test(v)) throw Error('Впишите слово по-английски.'); if (!/^[a-z][a-z' -]{0,38}$/.test(v)) throw Error('Впишите английское слово, например apple или milk.');
  const chasti = v.split(' '); const s = chasti.pop(); const pre = chasti.length ? `${chasti.join(' ')} ` : '';
  const uzhe = !NESCH.includes(s) && (PARY.includes(s) || MNOZH.has(s) || (/[^sui]s$/.test(s) && !['lens', 'gas', 'canvas', 'atlas'].includes(s) && !NOUN_FORMS[s]));
  if (vid === 'net' || (vid === 'auto' && NESCH.includes(s))) { if (uzhe) throw Error(`${big(s)} – множественное число, такое слово считают.`); return { nesch: true, form: pre + s, odin: pre + s, oba: vid === 'auto' ? OBA[s] ?? '' : '' }; }
  if (uzhe) { const odin = PARY.includes(s) ? '' : MNOZH.get(s) ?? ''; return { nesch: false, form: pre + s, odin: odin ? pre + odin : '', oba: '' }; }
  const n = mnozhestvennoe(s); if (/^Нет/.test(n.plural)) throw Error(`Слово ${s} не считают. Выберите «нельзя посчитать».`);
  return { nesch: false, form: pre + n.plural, odin: pre + s, oba: '', warning: n.known ? '' : `Слова ${s} нет в проверенном списке, множественное число построено по общему правилу.` };
}

// ---------- some, any, no
export const GRUPPY = [['slovo', 'предмет или вещество'], ['body', 'кто-то: somebody'], ['thing', 'что-то: something'], ['where', 'где-то: somewhere']];
const GOTOVYE = {
  body: { affirmative: 'There is somebody at the door.', negative: "There isn't anybody at the door.", no: 'There is nobody at the door.', question: 'Is there anybody at the door?', request: 'Can somebody help me?', kakoe: 'кто именно', chto: 'Somebody и someone значат одно и то же – кто-то.' },
  thing: { affirmative: 'There is something in the bag.', negative: "There isn't anything in the bag.", no: 'There is nothing in the bag.', question: 'Is there anything in the bag?', request: 'Would you like something to drink?', kakoe: 'что именно', chto: 'Прилагательное ставим после: something new, anything interesting.' },
  where: { affirmative: 'They went somewhere.', negative: "They didn't go anywhere.", no: 'They went nowhere.', question: 'Did they go anywhere?', request: 'Can we go somewhere warm?', kakoe: 'где именно', chto: 'Перед somewhere и anywhere не нужны to и at.' },
};
const PRAVILA = { affirmative: 'В утверждении нужно some: сколько именно, не говорим.', negative: 'После not нужно any. Второй способ – no без not.', question: 'В обычном вопросе нужно any: мы не знаем, есть ли это.', request: 'Просим или угощаем – остаётся some: ждём ответа «да».' };
export function someAny({ slovo = 'apple', vid = 'auto', type = 'affirmative', gruppa = 'slovo' } = {}) {
  if (!PRAVILA[type]) throw Error('Выберите предложение.'); const g = GOTOVYE[gruppa];
  if (g) return { itog: g[type], no: type === 'negative' ? g.no : '', pravilo: PRAVILA[type].replace('сколько именно', g.kakoe).replace('это.', gruppa === 'where' ? 'это.' : 'кто-то или что-то.').replace(/\b(some|any|no)\b(?! not)/g, (x) => x + gruppa), dop: [g.chto], warning: '' };
  const n = sushch(slovo, vid); const be = n.nesch ? 'is' : 'are'; const dop = [];
  const itog = { affirmative: `There ${be} some ${n.form}.`, negative: `There ${be}n't any ${n.form}.`, question: `${big(be)} there any ${n.form}?`, request: `Would you like some ${n.form}?` }[type];
  if (type === 'question') dop.push(`Ответ: Yes, there ${be}. / No, there ${be}n't.`); if (type === 'request') dop.push(`Просьба: Can I have some ${n.form}?`);
  dop.push(n.nesch ? `${big(n.form)} не считаем, поэтому is и форма без -s.` : n.odin ? `Предметов несколько, поэтому are и ${n.form}. Один предмет: ${artikl(n.odin).sentence}, без some.` : `${big(n.form)} – множественное число, поэтому are.`);
  if (type === 'affirmative' && n.odin && !n.nesch) dop.push(`Any в утверждении значит «любой»: You can take any ${n.odin}.`); if (n.oba) dop.push(`Иногда слово считают: ${n.oba}.`);
  return { itog, no: type === 'negative' ? `There ${be} no ${n.form}.` : '', pravilo: PRAVILA[type], dop, warning: n.warning ?? '' };
}

// ---------- much, many, few, little
export function skolko({ slovo = 'apple', vid = 'auto', subject = 'Kate' } = {}) {
  if (!SUBJECTS.includes(subject)) throw Error('Выберите, у кого.'); const n = sushch(slovo, vid); const m = n.nesch ? 'much' : 'many'; const f = n.nesch ? 'little' : 'few'; const x = n.form;
  const P = (type, tail) => kor(predlozhenie({ subject, verb: 'have', type, tail }).sentence); const q = P('question', ''); const s3 = third(subject);
  return { glavnoe: `${m} ${x}`, pochemu: n.nesch ? `${big(x)} не считаем по одному, поэтому much, little и a little.` : `${big(x)} можно посчитать, поэтому many, few и a few.`,
    ryady: [['Сколько?', `How ${m} ${x} ${q[0].toLowerCase()}${q.slice(1)}`, `How ${m} стоит в начале, дальше ${s3 ? 'does' : 'do'}.`], ['Много', P('affirmative', `a lot of ${x}`), `В утверждении чаще говорят a lot of: оно подходит ко всем словам.`], ['Немного, не так много', P('negative', `${m} ${x}`), `В отрицаниях и вопросах нужно ${m}.`], ['Слишком много', P('affirmative', `too ${m} ${x}`), `Too ${m} – больше, чем нужно.`], [n.nesch ? 'Немного, но хватает' : 'Несколько, хватает', P('affirmative', `a ${f} ${x}`), `A ${f} – немного, но есть.`], ['Мало, не хватает', P('affirmative', `${f} ${x}`), `Без a смысл другой: почти нет.`]],
    dop: n.oba ? [`Иногда слово считают: ${n.oba}.`] : [], warning: n.warning ?? '' };
}

// ---------- порядковые числительные
const DO20 = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '); const DES = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export function slovami(n) {
  if (n < 20) return DO20[n]; if (n < 100) return DES[Math.floor(n / 10)] + (n % 10 ? `-${DO20[n % 10]}` : '');
  if (n < 1000) return `${DO20[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${slovami(n % 100)}` : ''}`;
  const o = n % 1000; return `${slovami(Math.floor(n / 1000))} thousand${o ? `${o < 100 ? ' and' : ''} ${slovami(o)}` : ''}`;
}
const OSOB = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
const POCHEMU = { first: 'One, two и three меняются целиком: first, second, third.', second: 'One, two и three меняются целиком: first, second, third.', third: 'One, two и three меняются целиком: first, second, third.', fifth: 'Five: ve меняется на f – fifth.', eighth: 'Eight: прибавляем только h – eighth.', ninth: 'Nine: буква e выпадает – ninth.', twelfth: 'Twelve: ve меняется на f – twelfth.' };
export const suffiks = (n) => (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
export function poryadkovoe(n) { const k = slovami(n); const i = Math.max(k.lastIndexOf(' '), k.lastIndexOf('-')) + 1; const p = k.slice(i); return k.slice(0, i) + (OSOB[p] ?? (p.endsWith('y') ? `${p.slice(0, -1)}ieth` : `${p}th`)); }
export const MESYACY = [['January', 'января', 31], ['February', 'февраля', 29], ['March', 'марта', 31], ['April', 'апреля', 30], ['May', 'мая', 31], ['June', 'июня', 30], ['July', 'июля', 31], ['August', 'августа', 31], ['September', 'сентября', 30], ['October', 'октября', 31], ['November', 'ноября', 30], ['December', 'декабря', 31]];
export function chislitelnoe({ chislo = '21', mesyac = 'May' } = {}) {
  const m = String(chislo ?? '').trim().toLowerCase().match(/^(\d{1,4})(?:st|nd|rd|th|-?(?:й|ый|ой|ий|я|е))?$/); const n = m ? +m[1] : 0; if (!n) throw Error('Впишите число от 1 до 9999.');
  const k = slovami(n); const p = poryadkovoe(n); const kr = `${n}${suffiks(n)}`; const kon = p.slice(Math.max(p.lastIndexOf(' '), p.lastIndexOf('-')) + 1); const sost = /[ -]/.test(k);
  const pravila = [`${big(k)} → ${p}.${sost ? ' Меняем только последнее слово.' : ''}`, POCHEMU[kon] ?? (kon.endsWith('ieth') ? 'На конце y: меняем на ie и прибавляем th.' : 'Прибавляем th.')];
  if (n % 100 > 10 && n % 100 < 14) pravila.push('11, 12 и 13 всегда пишут с th, хотя на конце 1, 2 и 3.');
  const ryady = [['День', `the ${p} day`, `${n}-й день, перед порядковым числом нужно the`]]; if (n <= 21) ryady.push(['Век', `the ${p} century`, `${n}-й век`]);
  const M = MESYACY.find((q) => q[0] === mesyac); if (M && n <= M[2]) ryady.unshift(['Дата вслух', `the ${p} of ${M[0]}`, `${n} ${M[1]}; с предлогом: on the ${p} of ${M[0]}`], ['Дата на письме', `${n} ${M[0]}`, `Можно и ${kr} ${M[0]}, читают одинаково.`]); else if (M && n <= 31) ryady.push(['Дата', `${M[0]} has ${M[2]} days.`, 'Такого числа в этом месяце нет.']);
  return { kr, p, k, pravila, ryady };
}

const VID = [['auto', 'определить самим'], ['da', 'можно посчитать'], ['net', 'нельзя посчитать']];
export const KONSTR = {
  'some-any': {
    polya: (sel, inp) => para(sel('gram-gruppa', 'О чём говорим?', GRUPPY), inp('gram-word', 'Слово', 'apple', 'milk, book, juice')) + para(sel('gram-type', 'Предложение', [['affirmative', 'Утверждение'], ['negative', 'Отрицание'], ['question', 'Вопрос'], ['request', 'Просьба, угощение']]), sel('gram-vid', 'Можно ли посчитать?', VID)),
    otvet: (v) => { const n = someAny({ slovo: v('gram-word'), vid: v('gram-vid'), type: v('gram-type'), gruppa: v('gram-gruppa') }); return { glavnoe: [n.itog, ...(n.no ? [n.no] : [])], stroki: [n.pravilo, ...n.dop], warning: n.warning }; },
  },
  'much-many': {
    polya: (sel, inp) => para(inp('gram-word', 'Слово', 'apple', 'milk, book, time'), sel('gram-sub', 'У кого?', vpered(LICA, 'Kate')), sel('gram-vid', 'Можно ли посчитать?', VID)),
    otvet: (v) => { const n = skolko({ slovo: v('gram-word'), vid: v('gram-vid'), subject: v('gram-sub') }); return { glavnoe: [n.glavnoe], stroki: [n.pochemu, ...n.dop], html: ryadyHtml(n.ryady), warning: n.warning }; },
  },
  'poryadkovye-chislitelnye-v-angliyskom': {
    polya: (sel, inp) => para(inp('gram-chislo', 'Число', '21', '1, 12, 30, 105'), sel('gram-mesyac', 'Месяц для даты', vpered(MESYACY.map((q) => [q[0], `${q[0]} – ${q[1]}`]), 'May'))),
    otvet: (v) => { const n = chislitelnoe({ chislo: v('gram-chislo'), mesyac: v('gram-mesyac') }); return { glavnoe: [`${n.kr} – ${n.p}`], stroki: n.pravila, html: ryadyHtml(n.ryady) }; },
  },
};
