// Конструкторы: пять видов вопросов из одной фразы и порядок слов по местам.
import { SUBJECTS, beForm, formyGlagola, predlozhenie, third } from './gram.js';

const big = (s) => s[0].toUpperCase() + s.slice(1); const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const mal = (s) => (['You', 'He', 'She', 'It', 'We', 'They'].includes(s) ? s.toLowerCase() : s);
const chist = (t, n = 60) => { const x = String(t ?? '').trim().replace(/\s+/g, ' ').replace(/[.?!]+$/, '').slice(0, n); if (/[а-яё]/i.test(x)) throw Error('Впишите слова по-английски.'); return x; };
const kor = (s) => s.replace(/\b(is|are|was|were|do|does|did|has|have|had|would|could|must|should) not\b/g, "$1n't").replace(/\bwill not\b/g, "won't").replace(/\bcannot\b/g, "can't");
const ZHEN = ['Kate', 'Lucy', 'Alice', 'Emma']; const mest = (s) => (['I', 'you', 'he', 'she', 'it', 'we', 'they'].includes(s) ? s : ZHEN.includes(s) ? 'she' : 'he');
const MODAL = ['can', 'must', 'should'];
export const VREMENA_V = [['present-simple', 'Present Simple'], ['past-simple', 'Past Simple'], ['future-simple', 'Future Simple'], ['present-continuous', 'Present Continuous'], ['present-perfect', 'Present Perfect'], ['can', 'can'], ['must', 'must'], ['should', 'should']];

/** Предложение любого вида: времена из gram.js и модальные глаголы. */
function fraza(subject, verb, tense, type, tail) {
  if (!MODAL.includes(tense)) return kor(predlozhenie({ subject, verb, tense, type, tail }).sentence);
  const f = formyGlagola(verb); const s = mal(subject); const e = tail ? ` ${tail}` : '';
  return kor(type === 'question' ? `${big(tense)} ${s} ${f.base}${e}?` : `${big(s)} ${tense}${type === 'negative' ? (tense === 'can' ? 'not' : ' not') : ''} ${f.base}${e}.`);
}
function pomoshchnik(subject, verb, tense) {
  if (MODAL.includes(tense)) return tense; return predlozhenie({ subject, verb, tense, type: 'question' }).aux;
}
/** Хвостик: aux и подлежащее → [отрицательный, положительный]. */
export function hvostik(aux, subject) { const m = mest(subject); const net = aux === 'am' ? "aren't" : aux === 'will' ? "won't" : aux === 'can' ? "can't" : `${aux}n't`; return [`${net} ${m}?`, `${aux} ${m}?`]; }

export const SLOVA_V = [['where', 'where – где, куда'], ['when', 'when – когда'], ['why', 'why – почему'], ['how', 'how – как'], ['how often', 'how often – как часто'], ['what', 'what – что']];
export function voprosy({ subject = 'Kate', verb = 'play', tense = 'present-simple', tail = 'tennis', ili = 'football', slovo = 'where' } = {}) {
  if (!SUBJECTS.includes(subject)) throw Error('Выберите подлежащее.'); if (!VREMENA_V.some((q) => q[0] === tense)) throw Error('Выберите время.');
  const f = formyGlagola(verb); const e = chist(tail); const eshche = chist(ili, 40); const be = f.base === 'be'; if (be && tense === 'present-continuous') throw Error('С глаголом be выберите Present Simple.'); const aux = pomoshchnik(subject, f.base, tense);
  const utv = fraza(subject, f.base, tense, 'affirmative', e); const obshchiy = fraza(subject, f.base, tense, 'question', e); const out = { utv, aux, warning: f.warning };
  const doer = ['do', 'does', 'did'].includes(aux);
  const kratko = MODAL.includes(tense) ? (() => { const m = { I: 'you', you: 'I' }[subject] ?? mest(subject); return tense === 'must' ? `Yes, ${m} must. / No, ${m} needn't.` : `Yes, ${m} ${tense}. / No, ${m} ${tense === 'can' ? "can't" : "shouldn't"}.`; })() : predlozhenie({ subject, verb: f.base, tense, type: 'short' }).sentence;
  const ryady = [{ vid: 'Общий', v: obshchiy, chto: `Ответ: да или нет. ${big(aux)} ставим перед подлежащим.`, eng: kratko }];
  // специальный: вопросительное слово и общий вопрос; what и be + where заменяют конец фразы
  const bezKonca = slovo === 'what' || (slovo === 'where' && be); const osn = fraza(subject, f.base, tense, 'question', bezKonca ? '' : e); const net = slovo === 'what' && be ? 'С be спросите where, why или when.' : slovo === 'when' && tense === 'present-perfect' ? 'С when нужен Past Simple, а не Present Perfect.' : ['how often'].includes(slovo) && tense === 'present-continuous' ? 'How often сочетается с Present Simple, а не с Continuous.' : '';
  ryady.push(net ? { vid: 'Специальный', net } : { vid: 'Специальный', v: `${big(slovo)} ${osn[0].toLowerCase()}${osn.slice(1)}`, chto: `Сначала ${slovo}, дальше порядок как в общем вопросе.${bezKonca && e ? ` Слова ${e} убираем: о них и спрашиваем.` : ''}` });
  const on = fraza('he', f.base, tense, 'affirmative', e).replace(/^He/, 'Who').replace(/\.$/, '?'); ryady.push({ vid: 'К подлежащему', v: on, chto: doer ? 'Who стоит на месте подлежащего, do, does и did не нужны.' : 'Who стоит на месте подлежащего, порядок слов прямой.' });
  ryady.push(e && eshche ? { vid: 'Альтернативный', v: `${obshchiy.slice(0, -1)} or ${eshche}?`, chto: 'Общий вопрос и выбор через or.' } : { vid: 'Альтернативный', net: 'Впишите конец фразы и второй вариант, например tennis и football.' });
  const [minus, plyus] = hvostik(aux, subject); const otr = fraza(subject, f.base, tense, 'negative', e);
  ryady.push({ vid: 'Разделительный', v: `${utv.slice(0, -1)}, ${minus}`, v2: `${otr.slice(0, -1)}, ${plyus}`, chto: aux === 'am' ? 'К I am хвостик особый: aren\'t I.' : 'После утверждения хвостик с not, после отрицания – без not.' });
  return { ...out, ryady };
}

// ---------- порядок слов
export const CHASTOTA = [['', 'не говорим'], ['always', 'always – всегда'], ['usually', 'usually – обычно'], ['often', 'often – часто'], ['sometimes', 'sometimes – иногда'], ['never', 'never – никогда']];
export const KOGDA_P = [['', 'не говорим'], ['after school', 'after school'], ['in the evening', 'in the evening'], ['on Sundays', 'on Sundays'], ['yesterday', 'yesterday'], ['last week', 'last week'], ['tomorrow', 'tomorrow'], ['next week', 'next week']];
/** Предложение по местам: [[слово, подпись, вид], …]. */
export function poryadok({ subject = 'Kate', chastota = 'often', verb = 'play', obj = 'tennis', mesto = 'in the park', kogda = 'on Sundays', tense = 'present-simple', type = 'affirmative' } = {}) {
  if (!SUBJECTS.includes(subject)) throw Error('Выберите, кто.'); if (!['present-simple', 'past-simple', 'future-simple'].includes(tense)) throw Error('Выберите время.');
  const f = formyGlagola(verb); const be = f.base === 'be'; const chto = chist(obj, 40); const gde = chist(mesto, 40); const past = ['yesterday', 'last week'].includes(kogda); const bud = ['tomorrow', 'next week'].includes(kogda);
  if (past && tense !== 'past-simple') throw Error(`Со словом ${kogda} нужен Past Simple.`); if (bud && tense !== 'future-simple') throw Error(`Со словом ${kogda} нужен Future Simple.`);
  if (chastota && (past || bud)) throw Error(`${big(chastota)} говорит о повторении, а ${kogda} – об одном случае. Выберите on Sundays или уберите слово частоты.`);
  if (type === 'negative' && chastota === 'never') throw Error('Never уже отрицает, второе not не нужно. Выберите утверждение: She never plays.');
  const s = mal(subject); const aux = be && tense !== 'future-simple' ? beForm(subject, tense === 'past-simple') : tense === 'future-simple' ? 'will' : tense === 'past-simple' ? 'did' : third(subject) ? 'does' : 'do'; const vspom = !be || tense === 'future-simple'; const netForma = aux === 'am' ? 'am not' : aux === 'will' ? "won't" : `${aux}n't`;
  const A = chastota ? [[chastota, 'как часто', 'kak']] : []; const konec = [...(chto ? [[chto, be ? 'какой, кто' : 'кого, что', 'chto']] : []), ...(gde ? [[gde, 'где', 'gde']] : []), ...(kogda ? [[kogda, 'когда', 'kogda']] : [])]; const K = (w) => [w, 'кто', 'kto']; const D = (w, p = 'действие') => [w, p, 'delo']; const V = (w) => [w, 'помощник', 'pom'];
  let ch; let pravilo;
  if (type === 'question') { ch = [vspom ? V(aux) : D(aux, 'be'), K(s), ...A, ...(vspom ? [D(f.base)] : []), ...konec]; pravilo = `В вопросе ${aux} выходит вперёд, остальные слова остаются на местах.`; }
  else if (type === 'negative') { const vnachale = chastota === 'sometimes'; ch = [...(vnachale ? A : []), K(s), vspom ? V(netForma) : D(netForma, 'be'), ...(vnachale ? [] : A), ...(vspom ? [D(f.base)] : []), ...konec]; pravilo = vnachale ? 'В отрицании sometimes ставим в начало: Sometimes she doesn\'t …' : `Отрицание ${netForma} стоит между подлежащим и глаголом.`; }
  else if (be && tense !== 'future-simple') { ch = [K(s), D(aux, 'be'), ...A, ...konec]; pravilo = chastota ? `С be слово частоты стоит после глагола: ${aux} ${chastota}.` : 'Кто – глагол be – остальное.'; }
  else if (tense === 'future-simple') { ch = [K(s), V('will'), ...A, D(f.base), ...konec]; pravilo = chastota ? `Слово частоты стоит между will и глаголом.` : 'Кто – will – действие – остальное.'; }
  else { ch = [K(s), ...A, D(tense === 'past-simple' ? f.past : third(subject) ? f.s : f.base), ...konec]; pravilo = chastota ? `Слово частоты стоит перед обычным глаголом: ${chastota} ${tense === 'past-simple' ? f.past : third(subject) ? f.s : f.base}.` : 'Сначала кто, потом действие, потом остальное.'; }
  if (be && tense === 'future-simple' && type !== 'affirmative') pravilo += '';
  const chasti = ch.map((q, i) => (i ? q : [big(q[0]), q[1], q[2]])); const itog = chasti.map((q) => q[0]).join(' ') + (type === 'question' ? '?' : '.'); const dop = [];
  if (gde && kogda) dop.push('Место обычно стоит перед временем: сначала где, потом когда.');
  if (kogda && type === 'affirmative') { const n = ch.slice(0, -1).map((q) => q[0]).join(' '); dop.push(`Время можно вынести в начало: ${big(kogda)}, ${n}.`); }
  if (chto && !be) dop.push(`Глагол и дополнение не разделяем: ${chasti.find((q) => q[2] === 'delo')[0].toLowerCase()} ${chto}.`);
  return { itog, chasti, pravilo, dop, warning: f.warning };
}

const LICA = SUBJECTS.map((s) => [s, s]); const vpered = (a, v) => [a.find(([k]) => k === v), ...a.filter(([k]) => k !== v)]; const para = (...a) => `<div class="sostav-vybor gram-pair">${a.join('')}</div>`;
export const chastiHtml = (a) => `<div class="gram-chasti">${a.map(([w, p, k]) => `<span class="gram-m-${k}"><b lang="en">${esc(w)}</b><small>${esc(p)}</small></span>`).join('')}</div>`;
export const KONSTR = {
  'voprosy-v-angliyskom': {
    polya: (sel, inp) => para(sel('gram-sub', 'Кто?', vpered(LICA, 'Kate')), inp('gram-verb', 'Глагол', 'play', 'read, go, be'), sel('gram-tense', 'Время', VREMENA_V)) + para(inp('gram-tail', 'Конец фразы', 'tennis', 'to school, a book'), inp('gram-ili', 'Второй вариант для or', 'football', 'to the park'), sel('gram-vopros', 'Вопросительное слово', SLOVA_V)),
    otvet: (v) => { const n = voprosy({ subject: v('gram-sub'), verb: v('gram-verb'), tense: v('gram-tense'), tail: v('gram-tail'), ili: v('gram-ili'), slovo: v('gram-vopros') }); return { glavnoe: [n.utv], stroki: ['Пять вопросов к этой фразе:'], html: `<ul class="gram-frazy">${n.ryady.map((q) => `<li>${q.vid}<br>${q.net ? esc(q.net) : `<b lang="en">${esc(q.v)}</b>${q.v2 ? `<br><b lang="en">${esc(q.v2)}</b>` : ''}${q.eng ? `<br><span lang="en">${esc(q.eng)}</span>` : ''}<br><small>${esc(q.chto)}</small>`}</li>`).join('')}</ul>`, warning: n.warning }; },
  },
  'poryadok-slov-v-angliyskom': {
    polya: (sel, inp) => para(sel('gram-sub', 'Кто?', vpered(LICA, 'Kate')), sel('gram-chastota', 'Как часто?', vpered(CHASTOTA, 'often')), inp('gram-verb', 'Действие', 'play', 'read, go, be')) + para(inp('gram-obj', 'Кого, что?', 'tennis', 'a book'), inp('gram-mesto', 'Где?', 'in the park', 'at home'), sel('gram-kogda', 'Когда?', vpered(KOGDA_P, 'on Sundays'))) + para(sel('gram-tense', 'Время', [['present-simple', 'Present Simple'], ['past-simple', 'Past Simple'], ['future-simple', 'Future Simple']]), sel('gram-type', 'Предложение', [['affirmative', 'Утверждение'], ['negative', 'Отрицание'], ['question', 'Вопрос']])),
    otvet: (v) => { const n = poryadok({ subject: v('gram-sub'), chastota: v('gram-chastota'), verb: v('gram-verb'), obj: v('gram-obj'), mesto: v('gram-mesto'), kogda: v('gram-kogda'), tense: v('gram-tense'), type: v('gram-type') }); return { glavnoe: [n.itog], stroki: [], html: chastiHtml(n.chasti) + [n.pravilo, ...n.dop].map((t) => `<p>${esc(t)}</p>`).join(''), warning: n.warning }; },
  },
};
