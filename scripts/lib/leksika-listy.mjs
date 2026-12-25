// Листы страниц «Синонимы», «Антонимы», «Омонимы»: памятки, таблицы, карточки с картинками и задания с ответами.
import { vSvg } from '../../site/js/engine/list.js';
import { CHASTI, DVOYNYE, PARY, RYADY, SINONIMY, antonimy, chuzhie, odinakovo, raznye } from '../../site/js/engine/leksika.js';
import { frazy, lishnee, soedini, vidSlova, zamena, zapishi, znacheniya } from '../../site/js/engine/leksika-list.js';
import { POSLOVICY, POVTOR, KART_ANT, KART_OM } from './leksika-zadaniya.mjs';
import { P, rule, sheet, text } from './listy.mjs';
import { tekst } from './rebusy-listy.mjs';
import { karandash, stol } from './stol.mjs';
import { abzac as abz, f1, kartinka, naStole, vpisat, zagolovok, zagruzit } from './listy-teksta.mjs';

/** Тире не переносим в начало строки. */
const abzac = (t, ...o) => abz(t.replace(/ – /g, '\u00a0– '), ...o);
const risuj = (l) => tekst(vSvg(l));
export const list = (l) => sheet(P, risuj(l.filter((q) => q.t !== 'книжкой.рф')));
const [KR, SIN, ZEL] = ['#c2185b', '#1f5fae', '#1d7a37'];
const cvet = (c) => ` style="fill:${c}"`;
const ramka = (x, y, w, h, fon) => `<rect x="${x}" y="${f1(y)}" width="${w}" height="${f1(h)}" rx="3" fill="${fon}"/>`;
const krug = (t, x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#ffd200" stroke="#222" stroke-width=".6"/>${text(t, x, y + 2.4, 6.8)}`;
const bol = (t) => t[0].toUpperCase() + t.slice(1);
export const gotovit = async () => { await zagruzit('antonimy', KART_ANT.map((q) => q[0])); await zagruzit('omonimy', KART_OM.map((q) => q[0])); };

/** Равномерная выборка: каждый раз одна и та же. */
const poNaboru = (vse, n, ot = 0) => { const shag = Math.max(1, vse.length / n); return Array.from({ length: Math.min(n, vse.length) }, (_, i) => vse[Math.floor(ot + i * shag) % vse.length]); };
const klyuchi = (q) => (q.a ? [q.a, q.b] : [q.s]);
const naListy = (vse, listov, na) => Array.from({ length: listov }).reduce((r) => [...r, ...raznye(vse.filter((q) => !r.includes(q)), na, klyuchi)], []);

/* ---------- Памятки ---------- */
const punkty = (s, y0, x = 34, w = 158) => s.reduce(([t, y], [a, b], i) => { const [k, n] = abzac(b, x, y + 8.4, w, 6.2, 7.8); return [`${t}${krug(i + 1, 21, y - 0.6)}${vpisat(a, x, y, 7.2, w, 'b l')}${k}`, n + 7]; }, ['', y0]);
const pamyatka = (nazvanie, chto, opr, primery, shagi, vnimanie, kak = 'Как подобрать') => sheet(P, `${zagolovok(nazvanie, chto)}
${ramka(12, 32, 186, 38, '#fff6d6')}${abzac(opr, 18, 42, 174, 6, 7.6)[0]}${vpisat(primery, 18, 64, 7, 174, 'b l').replace('<text ', `<text style="fill:${KR}" `)}
${text(kak, 12, 83, 6.8, 'b l', cvet(SIN))}${punkty(shagi, 97)[0]}
${ramka(12, 212, 186, 70, '#fdecef')}${text('Осторожно', 18, 223, 6.8, 'b l', cvet(KR))}${vnimanie.reduce(([t, y], q) => { const [s, n] = abzac(q, 25, y, 166, 6, 7.6); return [`${t}<circle cx="20.5" cy="${f1(y - 2)}" r="1.1" fill="${KR}"/>${s}`, n + 2.6]; }, ['', 233])[0]}`);
const TRI = [
  ['Синонимы', 'звучат по-разному, а по смыслу близки', 'храбрый – смелый – отважный', 'Сделать речь точной и не повторяться', '#eaf2fb', SIN],
  ['Антонимы', 'противоположны по смыслу', 'день – ночь, высокий – низкий', 'Показать разницу, сравнить', '#fdecef', KR],
  ['Омонимы', 'звучат и пишутся одинаково, а значат совсем разное', 'коса девочки – острая коса', 'Смысл подскажет предложение', '#e9f6e6', ZEL],
];
const tri = () => sheet(P, `${zagolovok('Синонимы, антонимы, омонимы', 'Не перепутай: три вида слов на одном листе')}
${TRI.map(([n, o, p, z, fon, c], i) => { const y = 33 + i * 64; return `${ramka(12, y, 186, 59, fon)}${text(n, 20, y + 14, 10, 'b l', cvet(c))}${vpisat(o, 20, y + 25, 6.2, 170, 'l')}<rect x="20" y="${y + 30}" width="170" height="13" rx="2" fill="#fff" stroke="${c}" stroke-width=".5"/>${vpisat(p, 105, y + 38.8, 7, 162)}${vpisat(`Зачем: ${z[0].toLowerCase()}${z.slice(1)}`, 20, y + 52, 5.4, 170, 's l')}`; }).join('')}
${ramka(12, 226, 186, 56, '#fff6d6')}${text('Как запомнить', 20, 237, 6.4, 'b l')}${['Синонимы – «сидят рядом»: одно слово можно посадить на место другого.', 'Антонимы – «анти», то есть против: одно говорит «да», другое «нет».', 'Омонимы – «один звук»: слово одно и то же на слух, а предметы разные.'].map((t, i) => vpisat(t, 20, 249 + i * 11, 5.6, 170, 'l')).join('')}`);

/* ---------- Таблицы ---------- */
/** Столбики строк с заголовками частей речи. */
function stolbiki(nazvanie, chto, gruppy, { kol, shag, size, w }) {
  const vyshe = 33; const vListe = Math.floor((250 - 2) / shag); const stroki = gruppy.flatMap(([n, vse]) => [{ n }, ...vse.map((t) => ({ t }))]);
  const kolonki = []; let k = [];
  for (const q of stroki) { if (k.length === vListe || (q.n && k.length >= vListe - 1)) { kolonki.push(k); k = []; } k.push(q); }
  if (k.length) kolonki.push(k);
  const listy = []; for (let i = 0; i < kolonki.length; i += kol) listy.push(kolonki.slice(i, i + kol));
  return listy.map((l, i) => sheet(P, `${zagolovok(listy.length > 1 ? `${nazvanie}, лист ${i + 1}` : nazvanie, chto)}${l.map((c, j) => { const x = 12 + j * (186 / kol); return c.map((q, m) => { const y = f1(vyshe + (m + 0.72) * shag); return q.n ? `${ramka(x, y - shag * 0.72, w, shag * 0.94, '#fff3c9')}${text(q.n, x + 2.5, y, f1(size * 1.04), 'b l')}` : `${m % 2 ? '' : ramka(x, y - shag * 0.72, w, shag * 0.94, '#f7f5ee')}${vpisat(q.t, x + 2.5, y, size, w - 4, 'l')}`; }).join(''); }).join('')}`));
}
const poChastyam = (vse, kak, chasti = 'pgsn') => [...chasti].map((ch) => [CHASTI[ch][1], vse.filter((q) => q.ch === ch).map(kak)]);
const tablicaAnt = () => stolbiki('Антонимы: таблица', 'Слова с противоположным значением', poChastyam(poNaboru(PARY.filter((q) => q.k < 4 || PARY.length < 200), 222), (q) => `${q.a} – ${q.b}`), { kol: 3, shag: 6.7, size: 4.6, w: 60 });
/** Ряды для печати: «шалун – озорник, проказник» и «озорник – шалун, проказник» печатаем один раз. */
const RYADY_PECHAT = SINONIMY.reduce((r, q) => (r.some((e) => [q.s, ...q.r].every((w) => w === e.s || e.r.includes(w))) ? r : [...r, q]), []).sort((a, b) => a.s.localeCompare(b.s, 'ru'));
const tablicaSin = () => stolbiki('Синонимы: таблица', 'Слова по алфавиту и близкие к ним по смыслу', poChastyam(RYADY_PECHAT, (q) => `${q.s}: ${q.r.join(', ')}`), { kol: 2, shag: 6.5, size: 4.5, w: 91 });
const tablicaOm = () => { const vse = DVOYNYE.filter((q) => !q.mnogo); return [vse.slice(0, 20), vse.slice(20, 40)].map((c, i) => sheet(P, `${zagolovok(`Омонимы: таблица, лист ${i + 1}`, 'Одно слово на слух, два разных предмета')}${c.map((q, j) => { const y = 33 + j * 12.4; return `${ramka(12, y, 186, 11.6, j % 2 ? '#f7f5ee' : '#eaf2fb')}${vpisat(q.s, 16, f1(y + 7.6), 6, 32, 'b l')}${vpisat(`1) ${q.z[0]}`, 50, f1(y + 7.4), 4.4, 70, 'l')}${vpisat(`2) ${q.z[1]}`, 124, f1(y + 7.4), 4.4, 72, 'l')}`; }).join('')}`)); };
const narastanie = () => sheet(P, `${zagolovok('Синонимы по лесенке', 'Каждое следующее слово сильнее предыдущего')}${RYADY.slice(0, 18).map(([r], i) => { const y = 34 + i * 13.8; const n = r.length; return `${text(i + 1, 15, f1(y + 7.6), 3.8, 's')}${r.map((t, j) => { const w = 176 / n; const x = 20 + j * w; return `<rect x="${f1(x)}" y="${f1(y + (n - 1 - j) * 0.9)}" width="${f1(w - 2)}" height="${f1(10 + j * 0.9)}" rx="2" fill="${['#fff6d6', '#ffe9a6', '#ffd76a', '#ffc53d'][j + 4 - Math.max(n, 3) - (n < 3 ? 1 : 0)] ?? '#fff6d6'}"/>${vpisat(t, f1(x + w / 2 - 1), f1(y + 7.6), 5.6, w - 5)}`; }).join('')}`; }).join('')}`);

/* ---------- Карточки с картинками ---------- */
const setka = (kart, papka, kol, a) => { const [w, h] = [210 / kol, a + 22]; const n = Math.ceil(kart.length / kol); const y0 = (297 - n * h) / 2; return `${Array.from({ length: kol - 1 }, (_, i) => `<path class="cut" d="M${f1((i + 1) * w)} ${f1(y0)}V${f1(y0 + n * h)}"/>`).join('')}${Array.from({ length: n + 1 }, (_, i) => `<path class="cut" d="M8 ${f1(y0 + i * h)}H202"/>`).join('')}${kart.map((q, i) => { const x = (i % kol) * w; const y = y0 + Math.floor(i / kol) * h; return `${kartinka(q[0], f1(x + (w - a) / 2), f1(y + 4), a)}${q.slice(1).map((t, j) => vpisat(t, f1(x + w / 2), f1(y + a + 12 + j * 6.4), j ? 4.4 : 6.4, w - 8, j ? 's' : 'b')).join('')}`; }).join('')}`; };
const kartAnt = () => [0, 6, 12, 18].map((n) => sheet(P, setka(KART_ANT.slice(n, n + 6), 'antonimy', 2, 73)));
const kartOm = () => [sheet(P, setka(KART_OM.map(([r, s, t]) => [r, s, t]), 'omonimy', 2, 47))];

/* ---------- Пословицы и повторы ---------- */
const sImenem = (otv) => (otv ? '' : `${text('Имя', 15, 35, 4.6, 's l')}${rule(25, 108, 35.6)}${text('Дата', 118, 35, 4.6, 's l')}${rule(130, 195, 35.6)}`);
const poslovicy = () => [false, true].map((otv) => sheet(P, `${zagolovok(otv ? 'Антонимы в пословицах: ответы' : 'Антонимы в пословицах', otv ? 'Пропущенные слова' : 'Вставь пропущенное слово с противоположным значением')}${sImenem(otv)}${POSLOVICY.map(([a, slovo, b], i) => { const y = 54 + i * 23; return `${krug(i + 1, 19, y - 2)}${vpisat(`${a} ${otv ? slovo : '. '.repeat(11).trim()}${b}`, 30, y, 7, 166, 'l')}`; }).join('')}`));
const povtor = () => [false, true].map((otv) => sheet(P, `${zagolovok(otv ? 'Убери повтор: ответы' : 'Убери повтор', otv ? 'Второе слово заменили синонимом' : 'Замени повтор близким по смыслу словом и запиши второе предложение')}${sImenem(otv)}${POVTOR.map(([a, b, slova, o], i) => { const y = 50 + i * 23.4; return `${text(i + 1, 14, y, 4, 's')}${vpisat(`${a} ${b}`, 20, y, 5.8, 176, 'l')}${otv ? vpisat(o, 20, y + 8, 5.8, 176, 'l').replace('<text ', `<text style="fill:${KR}" `) : `${text(`Слова: ${slova}`, 20, y + 6.6, 4.4, 's l')}${rule(20, 196, f1(y + 15.4))}`}`; }).join('')}`));

/* ---------- Наборы ---------- */
const syn = (vse) => vse.map((q) => ({ a: q.s, b: q.r.join(', ') }));
const lish = (vse) => vse.map((q, i) => { const l = antonimy(q.s)[0]?.s ?? chuzhie(q.s, q.ch, 40)[0]; const slova = [q.s, ...q.r.slice(0, 2)]; slova.splice((i * 3 + 1) % 4, 0, l); return { slova, l }; });
const K2 = PARY.filter((q) => q.k === 2); const K3 = PARY.filter((q) => q.k === 3); const K4 = PARY.filter((q) => q.k === 4);
const SANT = SINONIMY.filter((q) => q.r.length > 1 && antonimy(q.s).length);
const OMONIMY = DVOYNYE.filter((q) => !q.mnogo);

const LISTY = {
  sinonimy: [
    { id: 'sinonimy-tri', r: 'pamyatki', n: 'Синонимы, антонимы, омонимы', alt: 'три вида слов с объяснением, примерами и подсказкой, как запомнить', t: 'Синонимы, антонимы, омонимы: чем отличаются', listy: () => [tri()] },
    { id: 'sinonimy-pamyatka', r: 'pamyatki', n: 'Памятка «Синонимы»', alt: 'как подобрать синоним: четыре шага и предупреждения', t: 'Памятка: как подобрать синоним', listy: () => [pamyatka('Синонимы', 'Памятка', 'Синонимы – слова одной части речи, которые звучат по-разному, а по значению одинаковы или близки.', 'друг – приятель, большой – огромный, идти – шагать', [['Прочитай всё предложение', 'Смысл слова виден только в нём: лёгкий рюкзак и лёгкая задача – не одно и то же.'], ['Замени слово другим', 'Весёлый – это какой? Радостный, жизнерадостный.'], ['Проверь часть речи и форму', 'Глагол меняем на глагол, существительное на существительное: бежал – мчался.'], ['Подставь в предложение', 'Смысл остался прежним и звучит хорошо? Значит, синоним найден.']], ['Синонимы редко совпадают полностью: огромный больше, чем большой.', 'Слово «некрасивый» – не синоним к «красивый», а антоним.', 'Разговорное слово не подойдёт для сочинения.'])] },
    { id: 'sinonimy-tablica', r: 'pamyatki', n: 'Таблица синонимов', alt: 'ряды близких слов по частям речи', t: `Таблица: ${RYADY_PECHAT.length} рядов по алфавиту`, listy: tablicaSin },
    ...(RYADY.length ? [{ id: 'sinonimy-lesenka', r: 'pamyatki', n: 'Синонимы по лесенке', alt: 'ряды слов, где каждое следующее сильнее предыдущего', t: 'Синонимы от слабого к сильному', listy: () => [narastanie()] }] : []),
    { id: 'sinonimy-soedini', r: 'zadaniya', n: 'Соедини синонимы', alt: 'два столбика слов, которые нужно соединить линиями', t: '2 класс: соедини слова, 28 пар, с ответами', listy: () => soedini(naListy(poNaboru(SINONIMY, 90, 0.5), 2, 14).map((q) => ({ a: q.s, b: q.r[0] })), 'Синонимы: соедини пары', 'Соедини слова, близкие по смыслу').map(list) },
    { id: 'sinonimy-lishnee', r: 'zadaniya', n: 'Найди лишнее слово среди синонимов', alt: 'в строке четыре слова, одно не подходит', t: '2–3 класс: найди лишнее слово, с ответами', listy: () => lishnee(lish(poNaboru(SANT, 28)), 'Синонимы: найди лишнее').map(list) },
    { id: 'sinonimy-podberi', r: 'zadaniya', n: 'Подбери синонимы к словам', alt: 'слова и строки, куда записать близкие по смыслу', t: '3 класс: подбери синонимы к 28 словам', listy: () => zapishi(syn(poNaboru(SINONIMY.filter((q) => q.r.length > 1), 28, 3)), 'Подбери синонимы', 'Запиши к каждому слову один или два синонима', 1).map(list) },
    { id: 'sinonimy-povtor', r: 'zadaniya', n: 'Убери повтор', alt: 'пары предложений с повторяющимся словом', t: '3–4 класс: убери повтор в предложениях', listy: povtor },
    { id: 'sinonimy-predlozheniya', r: 'zadaniya', n: 'Замени слово синонимом', alt: 'предложения с выделенным словом и строкой для ответа', t: '4 класс: замени слово в 22 предложениях', listy: () => zamena(poNaboru(SINONIMY, 22, 5).map((q) => ({ p: q.p, b: q.r.join(', ') })), 'Замени слово синонимом').map(list) },
  ],
  antonimy: [
    { id: 'antonimy-kartinki', r: 'pamyatki', n: 'Карточки «Противоположности»', alt: 'двадцать четыре пары: слон и мышка, день и ночь, полный и пустой стакан', t: 'Малышам: 24 карточки с картинками', listy: kartAnt },
    { id: 'antonimy-pamyatka', r: 'pamyatki', n: 'Памятка «Антонимы»', alt: 'как подобрать антоним: четыре шага и предупреждения', t: 'Памятка: как подобрать антоним', listy: () => [pamyatka('Антонимы', 'Памятка', 'Антонимы – слова одной части речи с противоположным значением.', 'день – ночь, высокий – низкий, говорить – молчать', [['Поставь слово в сочетание', 'Не просто «свежий», а «свежий хлеб» или «свежий журнал».'], ['Спроси: а какой наоборот?', 'Свежий хлеб – чёрствый хлеб. Свежий журнал – старый журнал.'], ['Проверь часть речи', 'Смелый (какой?) – трусливый. А «трус» уже существительное.'], ['Проверь общий признак', 'Горячий и холодный оба говорят о температуре. Горячий и сухой – о разном.']], ['Антоним есть не у каждого слова: к словам «стол» и «зелёный» его не подобрать.', 'Не- не всегда даёт антоним: небольшой – это ещё не маленький.', 'У многозначного слова антонимов несколько: старый – молодой, старый – новый.'])] },
    { id: 'antonimy-tablica', r: 'pamyatki', n: 'Таблица антонимов', alt: 'пары слов по частям речи', t: 'Таблица антонимов по частям речи', listy: tablicaAnt },
    { id: 'antonimy-soedini', r: 'zadaniya', n: 'Соедини антонимы', alt: 'два столбика слов с противоположным значением', t: '2 класс: соедини слова, 28 пар, с ответами', listy: () => soedini(naListy(poNaboru(K2, 80, 0.3), 2, 14), 'Антонимы: соедини пары', 'Соедини слова с противоположным значением').map(list) },
    { id: 'antonimy-zapishi', r: 'zadaniya', n: 'Подбери антонимы к словам', alt: 'двадцать восемь слов и строки для ответов', t: '2–3 класс: антонимы к 28 словам', listy: () => zapishi(poNaboru([...K2, ...K3], 28, 1), 'Подбери антонимы', 'Запиши к каждому слову антоним').map(list) },
    { id: 'antonimy-slovosochetaniya', r: 'zadaniya', n: 'Антонимы в словосочетаниях', alt: 'горячий чай, свежий хлеб и другие сочетания', t: '3–4 класс: замени слово антонимом', listy: () => frazy(poNaboru([...K3, ...K4].filter((q) => 'ps'.includes(q.ch) && odinakovo(q)), 28, 2), 'Антонимы в словосочетаниях').map(list) },
    { id: 'antonimy-poslovicy', r: 'zadaniya', n: 'Антонимы в пословицах', alt: 'десять пословиц с пропущенным словом', t: '3–4 класс: антонимы в пословицах', listy: poslovicy },
  ],
  omonimy: [
    { id: 'omonimy-kartinki', r: 'pamyatki', n: 'Карточки «Одно слово, два значения»', alt: 'ключ, коса, игла, кисть, лист, ручка, зебра и замок', t: 'Карточки: одно слово, два значения', listy: kartOm },
    { id: 'omonimy-pamyatka', r: 'pamyatki', n: 'Памятка «Омонимы»', alt: 'как отличить омонимы от многозначного слова', t: 'Памятка: омонимы и многозначные слова', listy: () => [pamyatka('Омонимы', 'Памятка', 'Омонимы – слова одной части речи, которые звучат и пишутся одинаково, а значат совсем разное.', 'ключ от двери – ключ в лесу, коса девочки – острая коса', [['Представь оба предмета', 'Ключ для замка и ключ-родник: два разных предмета.'], ['Поищи общее', 'Похожи формой, местом или делом? У родника и ключа от двери общего нет.'], ['Общего не видно – омонимы', 'Лук на грядке и лук для стрельбы, норка в земле и зверёк норка.'], ['Общее есть – многозначное слово', 'Игла швейная и игла ёлки: обе тонкие и острые. Слово одно, значений несколько.']], ['Замок с ключом и замок с башнями различаются ударением, это омографы.', 'Лук и луг, плод и плот звучат одинаково, но пишутся по-разному: омофоны.', 'Всегда проверяй по толковому словарю: у омонимов отдельные статьи.'], 'Как отличить от многозначного слова')] },
    { id: 'omonimy-tablica', r: 'pamyatki', n: 'Таблица омонимов', alt: 'сорок слов и по два значения у каждого', t: 'Таблица: 40 омонимов с объяснением', listy: tablicaOm },
    { id: 'omonimy-znacheniya', r: 'zadaniya', n: 'Объясни значение омонимов', alt: 'по два предложения на слово и строки для объяснения', t: '3–4 класс: объясни значение, 10 слов', listy: () => znacheniya(['лук', 'ключ', 'коса', 'лавка', 'кран', 'норка', 'гранат', 'ласка', 'среда', 'мир'].map((s) => OMONIMY.find((q) => q.s === s)), 'Омонимы: объясни значение').map(list) },
    { id: 'omonimy-mnogoznachnye', r: 'zadaniya', n: 'Два значения многозначного слова', alt: 'нос, хвост, игла, шишка и другие слова в предложениях', t: '2–3 класс: многозначные слова, 10 слов', listy: () => znacheniya(['нос', 'хвост', 'игла', 'шишка', 'крыло', 'ножка', 'дно', 'звезда', 'чашка', 'поле'].map((s) => DVOYNYE.find((q) => q.s === s)), 'Многозначные слова: объясни значение').map(list) },
    { id: 'omonimy-ili-mnogoznachnoe', r: 'zadaniya', n: 'Омонимы или многозначное слово', alt: 'шестнадцать слов, нужно отметить ответ галочкой', t: '4 класс: омонимы или многозначное слово', listy: () => vidSlova(['ключ', 'игла', 'коса', 'нос', 'кран', 'шишка', 'гриф', 'крыло', 'бор', 'гребень', 'линь', 'дно', 'такса', 'источник', 'крона', 'рукав'].map((s) => DVOYNYE.find((q) => q.s === s)), 'Омонимы или многозначное слово').map(list) },
  ],
};
for (const [papka, vse] of Object.entries(LISTY)) if (new Set(vse.map((q) => q.id)).size !== vse.length) throw new Error(`повтор в ${papka}`);

/* ---------- Главные картинки и карточки ---------- */
const naKarte = (r, podpis, nazvanie) => () => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="10" width="100" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${r ? kartinka(r, 29, 13, 62) : ''}${vpisat(podpis, 60, 83, 9, 92, '')}${vpisat(nazvanie, 60, 101, 13, 92)}</svg>`;
const VIT = {
  sinonimy: ['sinonimy-tri', 'sinonimy-soedini', 'sinonimy-pamyatka', () => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="10" width="100" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${['смелый', 'храбрый', 'отважный'].map((t, i) => `<rect x="24" y="${18 + i * 21}" width="72" height="17" rx="3" fill="${['#fff6d6', '#ffe9a6', '#ffd76a'][i]}"/>${vpisat(t, 60, 30.4 + i * 21, 12, 66)}`).join('')}${vpisat('Синонимы', 60, 101, 14, 92)}</svg>`],
  antonimy: ['antonimy-kartinki', 'antonimy-soedini', 'antonimy-pamyatka', naKarte('bolshoy-malenkiy', 'большой – маленький', 'Антонимы')],
  omonimy: ['omonimy-pamyatka', 'omonimy-znacheniya', 'omonimy-kartinki', naKarte('klyuch', 'ключ – ключ', 'Омонимы')],
};
export const NABORY_LISTOV = Object.fromEntries(Object.entries(LISTY).map(([papka, vse]) => {
  const [sleva, sprava, seredina, svgKarty] = VIT[papka]; const p1 = (id) => vse.find((q) => q.id === id).listy()[0];
  return [papka, { LISTY: vse, svgKarty, svgGlavnaya: () => stol(`${naStole(438, 190, 188, 6, p1(sprava))}${naStole(104, 192, 188, -6, p1(sleva))}${naStole(272, 186, 222, 1, p1(seredina))}${karandash(18, 330, -14, '#2f7d4f')}`) }];
}));
