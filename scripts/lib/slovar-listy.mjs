// Листы страницы «Словарные слова»: по каждому классу список, план по неделям, пропуски, карточки, картинки, диктанты; отдельно общие бланки.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { vSvg } from '../../site/js/engine/list.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { slovV } from '../../site/js/engine/zamer.js';
import { SLOVA, VYRAZHENIYA, klass, poNedelyam } from '../../site/js/engine/slovar.js';
import { diktant, kartochki, propuski, shirinaSlova, slovo, spisok } from '../../site/js/engine/slovar-list.js';
import { DIKTANTY } from './slovar-diktanty.mjs';
import { P, rule, sheet, text } from './listy.mjs';
import { tekst } from './rebusy-listy.mjs';
import { karandash, listok, stol } from './stol.mjs';

const f1 = (v) => Number(v.toFixed(2));
const risunok = (list) => tekst(vSvg(list));
const list = (chasti) => sheet(P, risunok(chasti), false);
const vpisat = (t, x, y, size, w, cls = 'b') => text(t, x, y, f1(Math.min(size, (size * w) / shirina(t, size, !/l|s/.test(cls)))), cls);
const zagolovok = (t, chto) => `${vpisat(t, 105, 18, 8.6, 184)}${chto ? vpisat(chto, 105, 25.6, 4.6, 184, 's') : ''}`;

/* ---------- Картинки: webp со страницы в PDF превращаются в JPEG, иначе файл раздувается ---------- */
const KART = 'site/shablony/slovarnye-slova/kartinki/';
const jpeg = new Map();
/** Готовит картинки один раз: зовётся перед сборкой. */
export async function gotovit() {
  const { chromium } = createRequire(import.meta.url)('@playwright/test');
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage();
  for (const q of SLOVA) if (q.r) jpeg.set(q.r, await p.evaluate(async (src) => { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 380; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 380, 380); g.drawImage(im, 0, 0, 380, 380); return c.toDataURL('image/jpeg', 0.82); }, `data:image/webp;base64,${readFileSync(`${KART}${q.r}.webp`).toString('base64')}`));
  await b.close();
}
const kartinka = (q, x, y, a) => `<image href="${jpeg.get(q.r)}" x="${f1(x)}" y="${f1(y)}" width="${a}" height="${a}"/>`;
const sKartinkoy = (k) => klass(k).filter((q) => q.r);
const porcii = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, (i + 1) * n));

/** Карточки с картинками 3 × 4: под картинкой слово или пустая строка. */
function sKartinkami(k, podpisat) {
  const [w, h, x0, y0] = [62, 67, 12, 13];
  return porcii(sKartinkoy(k), 12).map((ch) => {
    const kletki = ch.map((q, i) => {
      const [x, y] = [x0 + (i % 3) * w, (podpisat ? 30 : y0) + Math.floor(i / 3) * (podpisat ? 63 : h)];
      const a = podpisat ? 44 : 46;
      const size = f1(Math.min(8.4, (8.4 * (w - 8)) / shirinaSlova(q, 8.4)));
      return `${kartinka(q, x + (w - a) / 2, y + 2.5, a)}${podpisat ? rule(x + 6, x + w - 6, y + 57) : risunok(slovo(q, x + (w - shirinaSlova(q, size)) / 2, y + 59, size))}`;
    }).join('');
    const ryadov = Math.ceil(ch.length / 3);
    const setka = podpisat ? '' : `<path d="${Array.from({ length: 4 }, (_, i) => `M${x0 + i * w} ${y0}v${h * ryadov}`).join('')}${Array.from({ length: ryadov + 1 }, (_, i) => `M${x0} ${y0 + i * h}h${w * 3}`).join('')}" fill="none" stroke="#b5b5b5" stroke-width=".25"/>`;
    return sheet(P, `${podpisat ? zagolovok(`Подпиши картинки: слова ${k} класса`, 'Напиши слово и подчеркни букву, которую надо запомнить') : ''}${setka}${kletki}`);
  });
}
/** План: неделя, слова, отметка. */
function nedeli(k, vNedelyu) {
  const chasti = poNedelyam(klass(k), vNedelyu);
  const h = Math.min(20, 232 / chasti.length);
  const y0 = 38;
  const [a, b] = [12, 172];
  const setka = `<path d="M${a} ${y0 - 7}h186v${f1(7 + h * chasti.length)}h-186ZM${a + 18} ${y0 - 7}v${f1(7 + h * chasti.length)}M${b} ${y0 - 7}v${f1(7 + h * chasti.length)}${chasti.map((_, i) => `M${a} ${f1(y0 + i * h)}h186`).join('')}" fill="none" stroke="#8a8a8a" stroke-width=".3"/>`;
  const stroki = chasti.map((ch, i) => {
    const y = y0 + i * h;
    const ryady = h >= 14 ? porcii(ch, Math.ceil(ch.length / 2)) : [ch];
    return `${text(i + 1, a + 9, f1(y + h / 2 + 2), 6)}${ryady.map((r, j) => {
      const size = Math.min(6, h / (ryady.length + 1), 148 / (r.reduce((s, q) => s + shirinaSlova(q, 1), 0) + (r.length - 1) * 0.9));
      let x = a + 21;
      return risunok(r.flatMap((q) => { const out = slovo(q, x, y + (h / (ryady.length + 1)) * (j + 1) + 1.8, f1(size)); x += shirinaSlova(q, size) + size * 0.9; return out; }));
    }).join('')}`;
  }).join('');
  return sheet(P, `${zagolovok(`Словарные слова ${k} класса по неделям`, 'В понедельник прочитать и списать, потом каждый день по памяти, в пятницу диктант')}${text('Неделя', a + 9, y0 - 2.2, 4)}${text('Слова', a + 88, y0 - 2.2, 4)}${text('Диктант', b + 13, y0 - 2.2, 4)}${setka}${stroki}`);
}
/** Тексты диктантов со словарными словами. */
const razbit = (t, w, size) => { const out = ['']; for (const s of t.split(' ')) { const proba = `${out.at(-1)} ${s}`.trim(); if (out.at(-1) && shirina(proba, size) > w) out.push(s); else out[out.length - 1] = proba; } return out; };
function teksty(k, m = 1) {
  let y = 40;
  const [size, shag] = [5.4 * m, 7.6 * m];
  const bloki = DIKTANTY.filter((d) => d.k === k).map((d) => {
    const [stroki, slova] = [razbit(d.t, 180, size), razbit(`Словарные слова: ${d.slova.join(', ')}.`, 180, 4.4)];
    const out = `${text(d.n, 15, y, 6.4, 'b l')}${text(`${slovV(d.t.split(/\s+/).length)}`, 195, y, 4.4, 's', ' style="text-anchor:end"')}${stroki.map((s, i) => text(s, 15, f1(y + 9 + i * shag), f1(size), 'l')).join('')}${slova.map((s, i) => text(s, 15, f1(y + 9 + stroki.length * shag + 1 + i * 6), 4.4, 's l')).join('')}`;
    y += 9 + stroki.length * shag + slova.length * 6 + 13 * m;
    return out;
  }).join('');
  if (y > 292) { if (m < 0.8) throw new Error(`диктанты ${k} класса не помещаются: ${y}`); return teksty(k, m - 0.04); }
  return sheet(P, `${zagolovok(`Диктанты со словарными словами, ${k} класс`, 'Прочитайте весь текст, потом диктуйте по предложению и в конце прочитайте ещё раз')}${bloki}`);
}

/* ---------- Общие бланки ---------- */
function trudnye() {
  const [x, y, h, kol] = [12, 40, 11.6, [10, 62, 30, 28, 28, 28]];
  const w = kol.reduce((a, b) => a + b);
  let cx = x;
  const verh = ['№', 'Слово и трудная буква', 'Ошибся', 'Через 1 день', 'Через неделю', 'Через месяц'].map((t, i) => { const c = cx + kol[i] / 2; cx += kol[i]; return vpisat(t, f1(c), y + 7.4, 4.2, kol[i] - 3); }).join('');
  let k = x;
  const vert = kol.slice(0, -1).map((q) => { k += q; return `M${k} ${y}v${h * 21}`; }).join('');
  return sheet(P, `${zagolovok('Мои трудные слова', 'Запиши слово, в котором ошибся. Написал без ошибки, поставь галочку в нужной клетке')}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff3c9"/><path d="M${x} ${y}h${w}v${f1(h * 21)}h${-w}Z${Array.from({ length: 20 }, (_, i) => `M${x} ${f1(y + (i + 1) * h)}h${w}`).join('')}${vert}" fill="none" stroke="#8a8a8a" stroke-width=".3"/>${verh}${Array.from({ length: 20 }, (_, i) => text(i + 1, x + 5, f1(y + (i + 1) * h + 7.4), 4, 's')).join('')}`);
}
function kopilka() {
  const zv = (cx, cy, r) => `M${Array.from({ length: 10 }, (_, i) => { const a = (Math.PI * i) / 5 - Math.PI / 2; const q = i % 2 ? r * 0.45 : r; return `${f1(cx + q * Math.cos(a))} ${f1(cy + q * Math.sin(a))}`; }).join('L')}Z`;
  const zvezdy = Array.from({ length: 100 }, (_, i) => { const [cx, cy] = [21 + (i % 10) * 18.7, 48 + Math.floor(i / 10) * 21.5]; return `<path d="${zv(cx, cy, 8.6)}" fill="#fff" stroke="#8a8a8a" stroke-width=".4"/>${text(i + 1, f1(cx), f1(cy + 1.6), 4.4, 's')}`; }).join('');
  return sheet(P, `${zagolovok('Копилка: 100 словарных слов', 'Написал слово по памяти без ошибки, раскрась звезду')}${zvezdy}${text('Имя', 15, 275, 5, 'b l')}${rule(28, 110, 275.6)}${text('Начало', 118, 275, 5, 'b l')}${rule(138, 195, 275.6)}`);
}
function pustyeKartochki() {
  const [w, h] = [93, 44];
  return sheet(P, `<path d="${Array.from({ length: 3 }, (_, i) => `M${12 + i * w} 14v${h * 6}`).join('')}${Array.from({ length: 7 }, (_, i) => `M12 ${14 + i * h}h${w * 2}`).join('')}" fill="none" stroke="#b5b5b5" stroke-width=".25"/>${Array.from({ length: 12 }, (_, i) => { const [x, y] = [12 + (i % 2) * w, 14 + Math.floor(i / 2) * h]; return `<rect x="${x + 5}" y="${y + 6}" width="32" height="32" rx="2" fill="none" stroke="#b5b5b5" stroke-width=".4" stroke-dasharray="1.6 1.4"/>${rule(x + 42, x + w - 6, y + 20)}${rule(x + 42, x + w - 6, y + 33)}${text('слово', x + 42, y + 24.4, 3.2, 's l')}${text('как запомнить', x + 42, y + 37.4, 3.2, 's l')}`; }).join('')}`);
}
const vyrazheniya = () => sheet(P, `${zagolovok('Праздники и названия: где большая буква', 'Слова из словаря 3 класса')}${VYRAZHENIYA.map((q, i) => `${text(q.s, 15, 46 + i * 31, 9, 'b l')}${text(q.f, 15, 54 + i * 31, 5, 's l')}${rule(15, 195, 66 + i * 31)}`).join('')}`);

/* ---------- Что есть на странице ---------- */
const SKOLKO = { 1: 30, 2: 66, 3: 69, 4: 90 };
const V_NEDELYU = { 1: 5, 2: 6, 3: 6, 4: 6 };
const listov = (n) => `${n} ${n % 10 === 1 && n !== 11 ? 'лист' : n % 10 > 1 && n % 10 < 5 && (n < 10 || n > 20) ? 'листа' : 'листов'}`;
const poKlassu = (k) => {
  const [slova, imya] = [klass(k), `Словарные слова ${k} класса`];
  const nedel = Math.ceil(SKOLKO[k] / V_NEDELYU[k]);
  const kart = sKartinkoy(k).length;
  return [
    { id: `slovar-${k}`, r: `k${k}`, n: `${imya}: список`, alt: 'слова по алфавиту с ударениями, трудные буквы выделены цветом', t: `Список: ${SKOLKO[k]} слов на одном листе`, listy: () => spisok(slova, imya).map(list) },
    { id: `slovar-${k}-nedeli`, r: `k${k}`, n: `${imya} по неделям`, alt: 'таблица: номер недели, слова и клетка для отметки', t: `По неделям: ${nedel} недель, по ${k === 1 ? 'пять' : k === 3 ? 'пять-шесть' : 'шесть'} слов`, listy: () => [nedeli(k, V_NEDELYU[k])] },
    { id: `slovar-${k}-propuski`, r: `k${k}`, n: `${imya} с пропущенными буквами`, alt: 'слова с пропусками и строки, чтобы написать слово целиком', t: (n) => `Вставь буквы: ${SKOLKO[k]} слов, ${listov(n)} с ответами`, listy: () => propuski(slova, imya).map(list) },
    { id: `slovar-${k}-kartinki`, r: `k${k}`, n: `${imya} в картинках`, alt: 'цветные картинки, под каждой слово с выделенной буквой', t: (n) => `Карточки с картинками: ${slovV(kart)}, ${listov(n)}`, listy: () => sKartinkami(k) },
    { id: `slovar-${k}-podpishi`, r: `k${k}`, n: `Подпиши картинки, ${k} класс`, alt: 'те же картинки, под каждой пустая строка', t: (n) => `Подпиши картинки: ${listov(n)}`, listy: () => sKartinkami(k, true) },
    { id: `slovar-${k}-kartochki`, r: `k${k}`, n: `${imya}: карточки`, alt: 'двадцать четыре карточки с крупными словами', t: (n) => `Двусторонние карточки: слово и пропуск, ${listov(n)}`, listy: () => kartochki(slova).map(list) },
    { id: `slovar-${k}-diktant`, r: `k${k}`, n: `Словарный диктант, ${k} класс`, alt: 'пронумерованные строки, место для отметки и работы над ошибками', t: (n) => `Словарный диктант: бланки и слова с предложениями, ${listov(n)}`, listy: () => diktant(slova, imya).map(list) },
    { id: `slovar-${k}-teksty`, r: `k${k}`, n: `Диктанты со словарными словами, ${k} класс`, alt: 'три коротких текста, под каждым список слов', t: 'Три текста для диктанта', listy: () => [teksty(k)] },
  ].map((q) => (typeof q.t === 'function' ? { ...q, get t() { return opisaniya.get(q.id) ?? opisaniya.set(q.id, q.t(q.listy().length)).get(q.id); } } : q));
};
const opisaniya = new Map();
export const LISTY = [
  ...[1, 2, 3, 4].flatMap(poKlassu),
  { id: 'slovar-prazdniki', r: 'k3', n: 'Праздники и названия с большой буквы', alt: 'День знаний, Новый год, Красная площадь и другие, под каждым строка', t: 'Праздники и названия: где большая буква', listy: () => [vyrazheniya()] },
  { id: 'slovar-trudnye', r: 'blanki', n: 'Мои трудные слова', alt: 'таблица: слово, ошибка, повторение через день, неделю и месяц', t: 'Мои трудные слова: таблица для повторения', listy: () => [trudnye()] },
  { id: 'slovar-kopilka', r: 'blanki', n: 'Копилка словарных слов', alt: 'сто звёзд с номерами, которые надо раскрасить', t: 'Копилка: 100 звёзд за 100 слов', listy: () => [kopilka()] },
  { id: 'slovar-pustye', r: 'blanki', n: 'Пустые карточки для словарных слов', alt: 'двенадцать карточек с местом для рисунка и слова', t: 'Пустые карточки: рисунок, слово и подсказка', listy: () => [pustyeKartochki()] },
];

/* ---------- Большие картинки ---------- */
const naStole = (x, y, w, ug, svg) => listok(x, y, w, (w * 297) / 210, ug, `<g transform="translate(${-w / 2} ${(-w * 297) / 420}) scale(${w / 210})">${svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`);
export const svgGlavnaya = () => stol(`${naStole(438, 190, 186, 6, list(propuski(klass(2), 'Словарные слова 2 класса')[0]))}${naStole(104, 192, 182, -6, list(spisok(klass(1), 'Словарные слова 1 класса')[0]))}${naStole(272, 188, 216, 1, sKartinkami(1)[0])}${karandash(20, 326, -14, '#c2185b')}`);
export const svgKarty = () => {
  const q = SLOVA.find((s) => s.s === 'корова');
  const w = shirinaSlova(q, 20, true);
  return `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="10" width="100" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${kartinka(q, 28, 14, 64)}${risunok(slovo(q, 60 - w / 2, 100, 20, 'propuski'))}</svg>`;
};
