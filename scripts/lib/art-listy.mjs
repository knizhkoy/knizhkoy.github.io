// Листы страниц «Артикуляционная гимнастика» и «Викторины»: комплексы, картотека, плакаты, вопросы с ответами.
import { KOMPLEKSY, TEMY as TA, VOZRAST as VA, VSE as ART } from '../../site/js/engine/artikulyaciya.js';
import { TEMY as TV, VSE as VIK } from '../../site/js/engine/viktoriny.js';
import { P, sheet, text } from './listy.mjs';
import { karandash, stol } from './stol.mjs';
import { abzac, f1, kartinka, naStole, razbit, vpisat, zagolovok, zagruzit } from './listy-teksta.mjs';
import { ramka, setka, testLista } from './zony-listy.mjs';

const FONY = ['#eaf2fb', '#e9f6e6', '#fff6d6', '#fdecef', '#ebe6f5', '#fdeccf'];
const [A, V] = ['artikulyacionnaya-gimnastika', 'viktoriny'];
const porcii = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, (i + 1) * n));
const LICO = [['zubki', 'Улыбка: покажи зубки'], ['trubochka', 'Трубочка'], ['lopatka-l', 'Лопатка: язык широкий'], ['igolochka', 'Иголочка: язык узкий'], ['chasiki', 'Часики: влево и вправо'], ['k-nosu', 'Язык тянется вверх'], ['k-podborodku', 'Язык тянется вниз'], ['chashechka', 'Чашечка'], ['oblizhi', 'Вкусное варенье']];
const PREDMETY = [['zabor', 'Заборчик'], ['slonyonok', 'Трубочка, или хоботок'], ['lopata', 'Лопатка'], ['igolka', 'Иголочка'], ['chasy', 'Часики'], ['kacheli', 'Качели'], ['chashka', 'Чашечка'], ['kist', 'Маляр'], ['loshadka', 'Лошадка']];
/** Картинка к каждой теме викторины, по порядку тем. */
export const EMBLEMY = ['lisa', 'snegir', 'romashka', 'rybka', 'raketa', 'matryoshka', 'globus', 'kniga-skazok', 'pero', 'tetrad', 'schyoty', 'serdce', 'vrach', 'osen', 'yolka'];

export async function gotovit(papka) {
  if (!papka || papka === A) await zagruzit(A, [...new Set([...ART.flatMap((q) => [q.r, q.m]).filter(Boolean), ...LICO.map((q) => q[0])])]);
  if (!papka || papka === V) await zagruzit(V, ['sova', ...EMBLEMY]);
}
/* ---------- Артикуляционная гимнастика ---------- */
const mal = (t) => t[0].toLowerCase() + t.slice(1);
/** Текст в несколько строк: кегль уменьшаем, пока не влезет в n строк. */
const vStroki = (t, x, y, w, size, n, cls = 'l') => { let m = size; while (razbit(t, w, m).length > n) m -= 0.1; return abzac(t, x, y, w, f1(m), f1(m * 1.22), cls); };
const kompleks = (k) => () => [sheet(P, `${zagolovok(k.id === 'malysham' ? 'Артикуляционная гимнастика: первое знакомство' : `Артикуляционная гимнастика ${mal(k.n)}`, `${k.min} минуты перед зеркалом, как игра. ${k.d === 'по заданию логопеда' ? 'Упражнения назначает логопед' : 'Больно или трудно – остановитесь'}`)}${(() => {
  const h = Math.min(62, 250 / k.z.length); const a = Math.min(h - 8, k.z.length > 5 ? 29 : 40); const x = f1(22 + 2 * a); const w = f1(194 - x); const strok = Math.floor((h - 20.5) / 5.98);
  return k.z.map((i, n) => { const q = ART[i]; const y = 31 + n * h; const [svg, ny] = vStroki(q.kak, x, y + 14, w, 4.9, strok); const sboku = q.m ? 0 : (a + 3) / 2; return `${ramka(12, y, 186, h - 2.5, FONY[n % FONY.length])}${[q.r, q.m].map((r, j) => (r ? `<rect x="${f1(16 + sboku + j * (a + 3))}" y="${f1(y + 2.7)}" width="${f1(a)}" height="${f1(a)}" rx="2.5" fill="#fff"/>${kartinka(r, f1(17 + sboku + j * (a + 3)), f1(y + 3.7), f1(a - 2))}` : '')).join('')}${vpisat(q.n, x, f1(y + 7.8), 7, w, 'b l')}${svg}${vpisat(`${q.s[0].toUpperCase()}${q.s.slice(1)}`, x, f1(ny + 0.8), 4.3, w, 's l')}`; }).join('');
})()}`)];
const plakat = (vse, nazv, chto) => () => [sheet(P, `${zagolovok(nazv, chto)}${vse.map(([r, t], i) => { const [x, y] = [12 + (i % 3) * 62.6, 32 + Math.floor(i / 3) * 84]; return `${ramka(x, y, 60.6, 81, FONY[i % FONY.length])}<rect x="${f1(x + 4)}" y="${f1(y + 4)}" width="52.600" height="52.600" rx="2.5" fill="#fff"/>${kartinka(r, f1(x + 5), f1(y + 5), 50.6)}${razbit(t, 55, 5.4).map((s, j, b) => text(s, f1(x + 30.3), f1(y + (b.length > 1 ? 66 : 69) + j * 6.6), 5.4)).join('')}`; }).join('')}`)];
/** Карточка: картинки, что делать и стишок. Шесть на листе. */
const kartoteka = () => porcii([...ART].sort((a, b) => a.t - b.t || a.k - b.k), 6).map((c) => sheet(P, setka(c.length, 2, [96, 93], 9, (i, x, y) => {
  const q = c[i]; const dve = q.m ? [q.r, q.m] : [q.r]; const [svg, ny] = vStroki(q.kak, x + 5, f1(y + 56.5), 86, 4.5, 4);
  return `${vpisat(q.n, x + 5, f1(y + 8), 6, 58, 'b l')}${text(VA[q.k - 1], f1(x + 91), f1(y + 8), 3.8, 's').replace('<text ', '<text style="text-anchor:end" ')}${dve.map((r, j) => kartinka(r, f1(x + 48 - dve.length * 20 + j * 40), f1(y + 11.5), 39)).join('')}${svg}${q.st.map((s, j) => vpisat(s, x + 5, f1(Math.max(ny + 1.5, y + 78) + j * 5.4), 4.6, 86, 's l')).join('')}`;
})));
const kartochki = () => porcii(ART, 9).map((c) => sheet(P, setka(c.length, 3, [64, 91], 12, (i, x, y) => `${kartinka(c[i].r, f1(x + 4), f1(y + 6), 56)}${vpisat(c[i].n, f1(x + 32), f1(y + 77), 7, 58)}`)));

/* ---------- Викторины ---------- */
const [VOPR, OTV] = ['Отметь один верный ответ', 'с пояснением'];
/** Пятнадцать вопросов: два листа детям и два ведущему. */
const viktorina = (vse, nazv, r) => () => { const niz = (y) => { const a = Math.min(62, 280 - y); return a > 28 ? kartinka(r, f1(105 - a / 2), f1(280 - a), f1(a)) : ''; }; const [a, b] = [testLista(vse.slice(0, 8), nazv, VOPR, 0, niz), testLista(vse.slice(8), nazv, VOPR, 8, niz)]; return [a[0], b[0], a[1], b[1]]; };
const podgotovit = (vse) => vse.map((q) => ({ v: q.v, da: q.da, net: q.net, p: q.f }));
const poTeme = (i) => podgotovit(VIK.filter((q) => q.t === i).sort((a, b) => a.k - b.k));
/** По возрасту: из каждой темы по одному вопросу. */
const poVozrastu = (k) => podgotovit(TV.map((_, t) => { const c = VIK.filter((q) => q.t === t && q.k === k); return c[(t * 2 + k) % c.length]; }));
const bukvy = () => [sheet(P, setka(6, 2, [96, 93], 9, (i, x, y) => `<rect x="${x + 6}" y="${f1(y + 6)}" width="84" height="81" rx="5" fill="${['#2f7d4f', '#1f5fae', '#c2185b'][i % 3]}"/><text x="${x + 48}" y="${f1(y + 68)}" font-size="70" class="b" style="fill:#fff">${'АБВ'[i % 3]}</text>`))];

const LISTY = {
  [A]: [
    { id: `${A}-predmety`, r: 'plakaty', n: 'Плакат «Весёлый язычок»', alt: 'заборчик, хоботок, лопатка, иголочка, часики, качели, чашечка, кисть, лошадка', t: 'Плакат: девять главных упражнений', listy: plakat(PREDMETY, 'Весёлый язычок', 'Назови картинку и сделай упражнение') },
    { id: `${A}-lico`, r: 'plakaty', n: 'Плакат «Повторяй за мной»', alt: 'мальчик показывает, где должен быть язычок', t: 'Плакат: как это выглядит', listy: plakat(LICO, 'Повторяй за мной', 'Смотри в зеркало и делай так же') },
    ...KOMPLEKSY.map((k) => ({ id: `${A}-${k.id}`, r: 'listy', n: k.id === 'malysham' ? 'Комплекс для первого знакомства' : `Комплекс ${mal(k.n)}`, alt: `комплекс: ${k.z.map((i) => ART[i].n.toLowerCase()).join(', ')}`, t: `${k.n}: ${k.z.length} ${k.z.length < 5 ? 'упражнения' : 'упражнений'}`, listy: kompleks(k) })),
    { id: `${A}-kartoteka`, r: 'listy', n: 'Картотека: все 36 упражнений', alt: 'карточки с картинками, описанием и стишком, шесть на листе', t: 'Картотека: 36 карточек', listy: kartoteka },
    { id: `${A}-kartinki`, r: 'listy', n: 'Карточки с картинками', alt: 'картинка и название упражнения, девять на листе', t: 'Карточки: картинка и название', listy: kartochki },
  ],
  [V]: [
    ...[1, 2, 3].map((k) => ({ id: `viktorina-${['5-7', '7-9', '9-11'][k - 1]}-let`, r: 'vozrast', n: `Викторина для детей ${['5–7', '7–9', '9–11'][k - 1]} лет`, alt: '15 вопросов обо всём на свете и ответы для ведущего', t: `${['5–7', '7–9', '9–11'][k - 1]} лет: 15 вопросов обо всём`, listy: viktorina(poVozrastu(k), `Викторина для детей ${['5–7', '7–9', '9–11'][k - 1]} лет`, 'sova') })),
    { id: 'viktorina-bukvy', r: 'vozrast', n: 'Карточки А, Б, В для ответов', alt: 'дети поднимают карточку с буквой верного ответа', t: 'Карточки А, Б, В, чтобы отвечать всем сразу', listy: bukvy },
    ...TV.map(([id, n, pro], i) => { const nazv = id === 'novyy-god' ? 'Новогодняя викторина' : `Викторина ${pro}`; const c = VIK.filter((q) => q.t === i); return { id: `viktorina-${id}`, r: 'listy', n: nazv, alt: `15 вопросов: ${mal(c[0].v)}`, t: `${n}: 15 вопросов с ответами`, listy: viktorina(poTeme(i), nazv, EMBLEMY[i]) }; }),
  ],
};
void TA; void OTV;
for (const [papka, vse] of Object.entries(LISTY)) if (new Set(vse.map((q) => q.id)).size !== vse.length) throw new Error(`повтор в ${papka}`);
const naKarte = (r, nazvanie) => () => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="10" width="100" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${kartinka(r, 27, 13, 66)}${nazvanie.map((t, i) => vpisat(t, 60, 92 + i * 12 - (nazvanie.length - 1) * 2, 12, 92)).join('')}</svg>`;
const VIT = {
  [A]: [`${A}-lico`, `${A}-5-7-let`, `${A}-predmety`, naKarte('lopatka-l', ['Артикуляционная', 'гимнастика'])],
  [V]: ['viktorina-kosmos', 'viktorina-novyy-god', 'viktorina-7-9-let', naKarte('sova', ['Викторины'])],
};
export const NABORY_LISTOV = Object.fromEntries(Object.entries(LISTY).map(([papka, vse]) => {
  const [sleva, sprava, seredina, svgKarty] = VIT[papka]; const p1 = (id) => vse.find((q) => q.id === id).listy()[0];
  return [papka, { LISTY: vse, svgKarty, svgGlavnaya: () => stol(`${naStole(438, 190, 188, 6, p1(sprava))}${naStole(104, 192, 188, -6, p1(sleva))}${naStole(272, 186, 222, 1, p1(seredina))}${karandash(18, 330, -14, '#2f7d4f')}`) }];
}));
