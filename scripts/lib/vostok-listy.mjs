// Листы страницы «Восточный календарь»: таблица по годам, раскраска, круг, даты начала года, карточки, задания.
import { ANIMALS, formatDate, sameAnimalYears, yearInfo } from '../../site/js/engine/vostochnyy.js';
import { KART, polnoe } from '../../site/js/engine/vostochnyy-igra.js';
import { P, rule, sheet, text } from './listy.mjs';
import { f1, kartinka, naStole, vpisat, zagolovok, zagruzit } from './listy-teksta.mjs';
import { karandash, stol } from './stol.mjs';
import { imya } from './zony-listy.mjs';

const KONTUR = 'scripts/risunki/vostok-kontur';
await zagruzit('vostochnyy-kalendar', KART);
await zagruzit(KONTUR, KART.map((k) => `k-${k}`));
const KR = '#c2185b';
const cv = (c) => ` style="fill:${c}"`;
const kart = (i, x, y, a, chb) => kartinka(`${chb ? 'k-' : ''}${KART[i]}`, f1(x), f1(y), a);
const ramka = (x, y, w, h, fon = '#fff', cls = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="3" ${cls ? `class="${cls}"` : `fill="${fon}" stroke="#222" stroke-width=".45"`}/>`;
const podpis = (i) => ANIMALS[i].label.replace(' (Заяц, Кот)', ' (Кот)');

/** Двенадцать животных с годами: две колонки по шесть. */
function poGodam(chb) {
  return sheet(P, `${zagolovok('Восточный календарь по годам', 'Год начинается не 1 января, а между 21 января и 20 февраля')}${ANIMALS.map((_, i) => {
    const [x, y] = [10 + Math.floor(i / 6) * 96, 32 + (i % 6) * 41.6]; const g = sameAnimalYears(1936 + i, 1936, 2043);
    return `${ramka(x, y, 94, 39.6)}${!chb && i === 7 ? `<rect x="${f1(x)}" y="${f1(y)}" width="94" height="39.6" rx="3" fill="none" stroke="${KR}" stroke-width="1.2"/>` : ''}${kart(i, x + 1.5, y + 1.8, 36, chb)}${vpisat(podpis(i), x + 66, y + 8.6, 6, 52).replace('>', chb ? '>' : `${cv(KR)}>`)}${g.map((n, j) => text(n, f1(x + 47 + (j % 3) * 18.6), f1(y + 17.4 + Math.floor(j / 3) * 9), 5.8, n === 2027 ? 'b' : '', n === 2027 && !chb ? cv(KR) : '')).join('')}`;
  }).join('')}`);
}
/** Круг по часовой стрелке, Крыса вверху. */
function krug() {
  const [cx, cy, r] = [105, 156, 76]; let s = zagolovok('Круг из двенадцати животных', 'Начни с Крысы и иди по часовой стрелке. После Свиньи круг начинается снова');
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e7c200" stroke-width="2.2"/>`;
  ANIMALS.forEach((z, i) => {
    const a = (i * Math.PI) / 6 - Math.PI / 2; const [x, y] = [cx + r * Math.cos(a), cy + r * Math.sin(a) * 1.17];
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="18.4" fill="#fff"/>${kart(i, x - 11.4, y - 14.4, 22.8)}<circle cx="${f1(x)}" cy="${f1(y)}" r="18.4" fill="none" stroke="${i === 7 ? KR : '#222'}" stroke-width="${i === 7 ? 1.4 : 0.5}"/>${vpisat(`${i + 1}. ${z.name}`, f1(x), f1(y + 13.6), 4.6, 26)}`;
  });
  return sheet(P, `${s.replace(/<circle cx="105" cy="156" r="76"[^>]*>/, `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${f1(r * 1.17)}" fill="none" stroke="#e7c200" stroke-width="2.2"/>`)}${text('12 лет', cx, 148, 13)}${text('один круг', cx, 158, 7, '')}${text('2027 – год Козы', cx, 172, 7, 'b', cv(KR))}`);
}
/** Даты начала года: 1950–2050, по 34 года на лист. */
function daty() {
  const vse = Array.from({ length: 101 }, (_, i) => yearInfo(1950 + i)); const out = [];
  for (let k = 0; k < 3; k++) {
    const r = vse.slice(k * 34, k * 34 + 34); const h = 14.2;
    out.push(sheet(P, `${zagolovok(`Начало года по восточному календарю: ${r[0].year}–${r.at(-1).year}`, 'До этой даты идёт год предыдущего животного')}${r.map((q, i) => {
      const [x, y] = [10 + Math.floor(i / 17) * 96.5, 32 + (i % 17) * h]; const f = q.year === 2027 ? '#ffe88a' : i % 2 ? '#fff' : '#fffaf0';
      return `<rect x="${x}" y="${f1(y)}" width="93.5" height="${h}" fill="${f}" stroke="#b9b4a5" stroke-width=".3"/>${text(q.year, x + 3, f1(y + 9.4), 6.4, 'b l')}${text(formatDate(q.start, false, false), x + 22, f1(y + 9.2), 5.2, 'l')}${text(q.animal.name, x + 53, f1(y + 6.6), 5.2, 'b l')}${text(`${polnoe(q.year).kto.split(' ').slice(0, 2).join(' ').toLowerCase()}`, x + 53, f1(y + 11.8), 3.5, 's l')}`;
    }).join('')}`));
  }
  return out;
}
/** Карточки: шесть на листе, резать по пунктиру. */
const kartochki = () => [0, 6].map((n) => sheet(P, `${text('Разрежьте по пунктиру и разложите животных по порядку', 105, 11, 4.6, 's')}<path class="cut" d="M105 16V286M10 106H200M10 196H200M10 16H200V286H10Z"/>${Array.from({ length: 6 }, (_, j) => { const [i, x, y] = [n + j, 10 + (j % 2) * 95, 16 + Math.floor(j / 2) * 90]; return `${kart(i, x + 16, y + 6, 63)}${text(ANIMALS[i].name, x + 47.5, y + 81, 9.4)}`; }).join('')}`));
/** Задания: пропуски в ряду и чей год. */
const RYADY = [[0, 2], [4, 1], [8, 3], [10, 2], [2, 1]];
const GODA = [[2028, 'после Козы идёт…'], [2026, 'перед Козой был…'], [2015, '12 лет назад'], [2020, 'на семь лет раньше'], [2030, 'на три года позже'], [2024, 'на три года раньше']];
const propuski = (otv) => sheet(P, `${zagolovok('Кого не хватает?', otv ? 'Ответы' : 'Напиши имя животного, которое пропустили')}${imya(otv)}${RYADY.map(([a, m], k) => `${Array.from({ length: 4 }, (_, i) => {
  const n = (a + i) % 12; const [x, y] = [12 + i * 47, 42 + k * 48.4]; const net = i === m;
  return `${ramka(x, y, 45, 45.4, net ? '#fffdf3' : '#fff')}${net && !otv ? `${text('?', x + 22.5, y + 27, 20, 'b', cv(KR))}${rule(x + 4, x + 41, f1(y + 41))}` : `${kart(n, x + 5, y + 1.4, 34.6)}${text(ANIMALS[n].name, x + 22.5, f1(y + 41.6), 5.2, net ? 'b' : '', net ? cv(KR) : '')}`}`;
}).join('')}`).join('')}`);
const cheyGod = (otv) => sheet(P, `${zagolovok('Чей это год?', otv ? 'Ответы' : '2027 год – год Козы. Отсчитай по кругу и допиши')}${imya(otv)}${ANIMALS.map((z, i) => { const [x, y] = [12 + (i % 6) * 31.2, 40 + Math.floor(i / 6) * 38]; return `${kart(i, x + 1.6, y, 27)}${text(`${i + 1}. ${z.name}`, f1(x + 15), y + 32, 4.4, i === 7 ? 'b' : '')}`; }).join('')}${GODA.map(([g, t], k) => { const y = 132 + k * 24.6; return `${text(`${g} год –`, 14, y, 8, 'b l')}${text(t, 14, y + 7.4, 4.4, 's l')}${otv ? text(`год ${yearInfo(g).animal.genitive}`, 66, y, 8, 'b l', cv(KR)) : rule(64, 196, y + 1)}`; }).join('')}`);
/** Кто в семье в какой год родился: заполнить самим. */
function semya() {
  const [y0, h, n] = [34, 24.6, 9]; const K = [['Кто', 12, 62], ['Дата рождения', 74, 50], ['Чей год', 124, 74]];
  return sheet(P, `${zagolovok('В какой год мы родились', 'Родились в январе или феврале – проверьте дату начала года')}<rect x="12" y="${y0}" width="186" height="11" fill="#fff3c9"/>${K.map(([t, x, w]) => text(t, x + w / 2, y0 + 7.8, 5.4)).join('')}<path d="M12 ${y0}H198V${f1(y0 + 11 + h * n)}H12Z${Array.from({ length: n }, (_, i) => `M12 ${f1(y0 + 11 + h * i)}H198`).join('')}M74 ${y0}V${f1(y0 + 11 + h * n)}M124 ${y0}V${f1(y0 + 11 + h * n)}" fill="none" stroke="#777" stroke-width=".35"/>${text('Крыса, Бык, Тигр, Кролик, Дракон, Змея, Лошадь, Коза, Обезьяна, Петух, Собака, Свинья', 105, 276, 4.3, 's')}`);
}

const I = 'vostochnyy-kalendar';
export const LISTY = [
  { id: `${I}-po-godam`, r: 'raspechatat', n: 'Восточный календарь по годам', alt: 'двенадцать животных и годы с 1936 по 2043, цветной лист А4', t: 'Таблица по годам, цветная', listy: () => [poGodam()] },
  { id: `${I}-raskraska`, r: 'raspechatat', n: 'Восточный календарь: раскраска', alt: 'двенадцать животных с годами, чёрно-белый лист А4', t: 'Чёрно-белая, можно раскрасить', listy: () => [poGodam(true)] },
  { id: `${I}-daty`, r: 'raspechatat', n: 'Начало года по восточному календарю', alt: 'даты с 1950 по 2050 год, три листа', t: 'Даты начала года, 1950–2050', listy: daty },
  { id: `${I}-krug`, r: 'raspechatat', n: 'Круг животных восточного календаря', alt: 'двенадцать животных по порядку', t: 'Круг из 12 животных', listy: () => [krug()] },
  { id: `${I}-kartochki`, r: 'raspechatat', n: 'Карточки животных восточного календаря', alt: 'двенадцать карточек, два листа', t: 'Карточки, 2 листа', listy: kartochki },
  { id: `${I}-zadaniya`, r: 'raspechatat', n: 'Восточный календарь: задания для детей', alt: 'кого не хватает и чей год, два листа с ответами', t: 'Задания с ответами, 4 листа', listy: () => [propuski(), cheyGod(), propuski(true), cheyGod(true)] },
  { id: `${I}-semya`, r: 'raspechatat', n: 'В какой год мы родились', alt: 'таблица для всей семьи, заполнить от руки', t: 'Таблица для семьи', listy: () => [semya()] },
];
export const svgGlavnaya = () => stol(`${naStole(446, 196, 188, 6, krug())}${naStole(100, 196, 188, -6, poGodam(true))}${naStole(272, 188, 226, 1, poGodam())}${karandash(18, 336, -14, '#c2185b')}`);
/** Карточка каталога: коза и «2027». */
export const svgKarty = () => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${kart(7, 27, 11, 66)}${vpisat('2027 – год Козы', 60, 90, 11, 94)}${text('восточный календарь', 60, 101, 7, 's')}</svg>`;
for (const k of ['id', 'n', 't']) if (new Set(LISTY.map((x) => x[k])).size !== LISTY.length) throw new Error(`повтор листа: ${k}`);
