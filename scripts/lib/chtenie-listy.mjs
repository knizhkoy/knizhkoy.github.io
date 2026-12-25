// Листы страниц «Техника чтения»: к каждому тексту лист ребёнку (крупный текст, картинка, вопросы) и лист взрослому (счёт слов, ответы, замеры); отдельно бланки.
import { shirina } from '../../site/js/engine/shirina.js';
import { TEKSTY } from '../../site/js/engine/chtenie-teksty.js';
import { ORIENTIRY, skorost, slova } from '../../site/js/engine/zamer.js';
import { L, P, rule, sheet, text } from './listy.mjs';
import { karandash, stol } from './stol.mjs';
import { VPRAVO, abzac, f1, kartinka, naStole, slov, tablica, vpisat, zagolovok, zagruzit } from './listy-teksta.mjs';

export const gotovit = () => zagruzit('tehnika-chteniya', TEKSTY.map((d) => d.r));

/* ---------- Текст с числом слов в конце строк ---------- */
const bezUdareniy = (s) => s.replace(/\u0301/g, '');
/** Строки делим один раз, крупным кеглем: на листе взрослого они те же самые. */
function stroki(t, w, size) {
  const out = [''];
  for (const s of t.replace(/(^| )([А-ЯЁа-яё]{1,2}) /g, '$1$2\u00a0').split(' ')) {
    const proba = `${out.at(-1)} ${s}`.trim();
    if (out.at(-1) && shirina(bezUdareniy(proba), size) > w) out.push(s); else out[out.length - 1] = proba;
  }
  return out;
}
function tekst(ryad, y, size, shag, serye) {
  let n = 0;
  return ryad.map((s, i) => { n += slova(s).length; return `${text(s, 12, f1(y + i * shag), size, 'l')}${text(n, 198, f1(y + i * shag), serye, 's', VPRAVO)}`; }).join('');
}
const KEGL = { 1: 10.4, 2: 8.4, 3: 7, 4: 6.6 };
const okno = (t, x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="13" rx="1.6" fill="#fff" stroke="#8a8a8a" stroke-width=".35"/>${text(t, x + 2.5, y + 4.6, 3.4, 's l')}`;

/** Лист ребёнку. Возвращает и строки: по ним печатается лист взрослого. */
function rebyonku(d, size = KEGL[d.k]) {
  const a = { 1: 66, 2: 66, 3: 54, 4: 44 }[d.k];
  const ryad = stroki(d.t, 172, size);
  const shag = f1(size * (d.k === 1 ? 1.75 : 1.6));
  const y0 = 18 + a + size;
  const niz = y0 + (ryad.length - 1) * shag;
  let y = Math.max(niz + 14, 190);
  const vopros = d.v.map(([v], i) => { const [r, n] = abzac(`${i + 1}. ${v}`, 12, y + 9, 186, 5.4, 7); y = n + 7.5; return `${r}${rule(18, 198, f1(y - 1.5))}`; }).join('');
  if (y > 268) { if (size < 5.4) throw new Error(`${d.id}: лист ребёнку не помещается, ${y}`); return rebyonku(d, f1(size - 0.2)); }
  const nachalo = Math.max(niz + 14, 190);
  return { ryad, size, svg: sheet(P, `${kartinka(d.r, 198 - a, 10, a)}${text('Прочитай вслух', 12, 20, 5.2, 's l')}${zagol(d.n, a)}${tekst(ryad, y0, size, shag, 4)}${text('Ответь на вопросы', 12, f1(nachalo), 6, 'b l')}${vopros}${okno('Дата', 12, 269, 32)}${okno('Слов в минуту', 48, 269, 40)}${okno('Ошибок', 92, 269, 30)}${okno('Верных ответов', 126, 269, 36)}`) };
}
/** Название в одну или две строки слева от картинки. */
function zagol(n, a) {
  const w = 180 - a;
  const s = 11;
  const r = [''];
  for (const q of n.split(' ')) { const proba = `${r.at(-1)} ${q}`.trim(); if (r.at(-1) && shirina(proba, s, true) > w) r.push(q); else r[r.length - 1] = proba; }
  return r.map((q, i) => vpisat(q, 12, 34 + i * 13, s, w, 'b l')).join('');
}

/** Лист взрослому: те же строки мельче, ответы, таблица замеров и как мерить. */
const KAK = ['Дайте лист, который ребёнок ещё не видел, и посадите рядом.', 'Включите секундомер на минуту. Не поправляйте: ставьте точку под словом с ошибкой.', 'Минута прошла: отметьте последнее слово и сосчитайте по числам справа.', 'Пусть дочитает до конца и ответит на три вопроса.'];
function vzroslomu(d) {
  const { ryad, size } = rebyonku(d);
  const m = f1(Math.min(size * 0.72, 6));
  const shag = f1(m * 1.55);
  const y0 = 43;
  let y = y0 + (ryad.length - 1) * shag + 13;
  const otvety = `${text('Ответы', 12, f1(y), 5.6, 'b l')}${d.v.map(([v, o], i) => { const [r, n] = abzac(`${i + 1}. ${v} ${o}`, 12, y + 7.5, 186, 4.8, 6.2); y = n - 6.2; return r; }).join('')}`;
  y += 13;
  const vremya = [30, 40, 50, 60, 75, 90, 120].filter((c) => { const q = skorost(d.slov, c); return q <= ORIENTIRY[d.k].programma * 2 && q >= 12; }).slice(0, 5);
  const [ranshe, y1] = abzac(`Сколько слов в\u00a0минуту, если весь текст прочитан ${vremya.map((c) => `за\u00a0${c}\u00a0с:\u00a0${skorost(d.slov, c)}`).join('; ')}.`, 12, y, 186, 4.8, 6.4);
  const kol = [['Замер', 20], ['Дата', 28], ['Слов в минуту', 34], ['Ошибок', 24], ['Верных ответов', 34], ['Как читал', 46]];
  const t0 = y1 + 3;
  let x = 12;
  const setka = `<rect x="12" y="${f1(t0)}" width="186" height="8" fill="#fff3c9"/><path d="M12 ${f1(t0)}h186v35h-186Z${[8, 17, 26].map((q) => `M12 ${f1(t0 + q)}h186`).join('')}${kol.slice(0, -1).map((q) => { x += q[1]; return `M${x} ${f1(t0)}v35`; }).join('')}" fill="none" stroke="#8a8a8a" stroke-width=".3"/>`;
  x = 12;
  const verh = kol.map((q) => { x += q[1]; return vpisat(q[0], f1(x - q[1] / 2), f1(t0 + 5.6), 4.2, q[1] - 3); }).join('');
  const nomera = [1, 2, 3].map((q) => text(q, 22, f1(t0 + 5.6 + q * 9), 4.8, '')).join('');
  const k0 = t0 + 46;
  const o = ORIENTIRY[d.k];
  const kak = `${text('Как измерить', 12, f1(k0), 5.6, 'b l')}${KAK.map((q, i) => vpisat(`${i + 1}. ${q}`, 12, f1(k0 + 7.5 + i * 6.6), 4.6, 186, 'l')).join('')}`;
  const norma = `Ориентир на конец ${d.k} класса: ${o.programma} слов в минуту по федеральной программе, без отметки. Во многих школах ждут ${o.shkola[1]}. Важнее, что ребёнок понял прочитанное.`;
  const [n1, konec] = abzac(norma, 12, k0 + 38, 186, 4.6, 6.2, 's l');
  if (konec > 290) throw new Error(`${d.id}: лист взрослому не помещается, ${konec}`);
  return sheet(P, `${vpisat(`Взрослому: «${d.n}»`, 12, 22, 9, 186, 'b l')}${text(`${d.k} класс, ${slov(d.slov)}. Числа справа: сколько слов прочитано к концу строки.`, 12, 31, 4.8, 's l')}${tekst(ryad, y0, m, shag, 4)}${otvety}${ranshe}${setka}${verh}${nomera}${kak}${n1}`);
}

/* ---------- Бланки ---------- */
/** Таблица класса на год, альбомный лист: четыре четверти, в каждой темп, способ, ошибки, понимание. */
function klass() {
  const [x0, y0, h] = [10, 34, 6.05];
  const [nom, imya, kol] = [8, 65, 12.75];
  const strok = 25;
  const w = nom + imya + 16 * kol;
  const niz = y0 + 13 + strok * h;
  const xs = [x0 + nom, x0 + nom + imya];
  const kv = Array.from({ length: 17 }, (_, i) => x0 + nom + imya + i * kol);
  return sheet(L, `${vpisat('Техника чтения, ____ класс', 12, 15, 8, 130, 'b l')}${text('Учебный год', 170, 15, 4.6, 'l')}${rule(199, 287, 15.6)}${vpisat('Способ: С по слогам, П слоги и целые слова, Ц целыми словами. Понял: верных ответов из трёх.', 12, 25, 4.4, 270, 's l')}
<rect x="${x0}" y="${y0}" width="${w}" height="13" fill="#fff3c9"/>
<path d="M${x0} ${y0}h${w}V${f1(niz)}h${-w}Z${xs.map((x) => `M${x} ${y0}V${f1(niz)}`).join('')}M${xs[1]} ${y0 + 6.4}H${x0 + w}${Array.from({ length: strok }, (_, i) => `M${x0} ${f1(y0 + 13 + i * h)}h${w}`).join('')}${kv.slice(1, -1).map((x, i) => `M${f1(x)} ${i % 4 === 3 ? y0 : y0 + 6.4}V${f1(niz)}`).join('')}" fill="none" stroke="#8a8a8a" stroke-width=".25"/>
<path d="${[4, 8, 12].map((i) => `M${f1(kv[i])} ${y0}V${f1(niz)}`).join('')}" fill="none" stroke="#333" stroke-width=".55"/>
${text('№', x0 + 4, y0 + 8, 4)}${text('Фамилия, имя', x0 + nom + imya / 2, y0 + 8, 4.4)}${[1, 2, 3, 4].map((c) => `${text(`${c} четверть`, f1(kv[(c - 1) * 4 + 2]), y0 + 4.8, 4.2)}${['Слов', 'Способ', 'Ошибок', 'Понял'].map((t, i) => vpisat(t, f1(kv[(c - 1) * 4 + i] + kol / 2), y0 + 11.2, 3.3, kol - 1.4)).join('')}`).join('')}
${Array.from({ length: strok }, (_, i) => text(i + 1, x0 + 4, f1(y0 + 13 + i * h + 4.3), 3.6, 's')).join('')}`);
}
/** График: столбик на каждый замер, пунктиром ориентиры классов. */
function grafik() {
  const [x0, x1, niz, verh] = [30, 198, 246, 44];
  const max = 140;
  const yv = (v) => f1(niz - ((niz - verh) * v) / max);
  const shag = (x1 - x0) / 12;
  const linii = Array.from({ length: max / 5 + 1 }, (_, i) => `M${x0} ${yv(i * 5)}H${x1}`);
  return sheet(P, `${zagolovok('Мой график чтения', 'После каждого замера закрась столбик до своего числа слов и подпиши дату')}
<path d="${linii.filter((_, i) => i % 2).join('')}" stroke="#e2e2e2" stroke-width=".25" fill="none"/><path d="${linii.filter((_, i) => i % 2 === 0).join('')}" stroke="#b5b5b5" stroke-width=".3" fill="none"/>
<path d="${Array.from({ length: 13 }, (_, i) => `M${f1(x0 + i * shag)} ${verh}V${niz + 26}`).join('')}" stroke="#b5b5b5" stroke-width=".3" fill="none"/><path d="M${x0} ${verh}V${niz}H${x1}" stroke="#333" stroke-width=".6" fill="none"/>
${Array.from({ length: max / 10 + 1 }, (_, i) => text(i * 10, x0 - 3, f1(yv(i * 10) + 1.6), 4.6, 'l', VPRAVO)).join('')}
${[1, 2, 3, 4].map((k) => { const v = ORIENTIRY[k].programma; const c = ['#c4183c', '#d97a00', '#2f7d4f', '#2a5db0'][k - 1]; return `<path d="M${x0} ${yv(v)}H${x1}" stroke="${c}" stroke-width=".8" stroke-dasharray="3 2" fill="none"/><rect x="${x1 - 31}" y="${f1(yv(v) - 6.4)}" width="30" height="5.6" fill="#fff"/>${text(`конец ${k} класса`, x1 - 2, f1(yv(v) - 2), 4.2, 'l', ` style="text-anchor:end;fill:${c}"`)}`; }).join('')}
${text('слов в минуту', 12, 38, 4.4, 's l')}${text('дата', x0 - 3, niz + 14, 4.4, 's', VPRAVO)}`);
}
/** Трекер на месяц: 31 книга на полке, прочитал 15 минут — раскрась. */
function treker() {
  const polki = [[1, 8], [9, 16], [17, 24], [25, 31]];
  const vysoty = [40, 34, 43, 37, 41, 33, 44, 38];
  const shiriny = [21, 24, 19, 23, 20, 25, 20, 22];
  return sheet(P, `${zagolovok('Читаю 15 минут каждый день', 'Почитал, раскрась книгу с сегодняшним числом')}${text('Месяц', 12, 38, 5, 'l')}${rule(28, 90, 38.6)}${text('Имя', 104, 38, 5, 'l')}${rule(115, 198, 38.6)}
${polki.map(([a, b], r) => { const niz = 92 + r * 53; let x = 14; return `${Array.from({ length: b - a + 1 }, (_, i) => { const [w, h] = [shiriny[(i + r * 3) % 8], vysoty[(i + r * 5) % 8]]; const s = `<rect x="${x}" y="${niz - h}" width="${w}" height="${h}" rx="1.4" fill="#fff" stroke="#333" stroke-width=".6"/><path d="M${x} ${niz - h + 5}h${w}M${x} ${niz - 5}h${w}" stroke="#333" stroke-width=".4" fill="none"/>${text(a + i, f1(x + w / 2), f1(niz - h / 2 + 3.4), 9.5)}`; x += w + 1; return s; }).join('')}<rect x="10" y="${niz}" width="190" height="3.6" rx="1" fill="#e8c48a" stroke="#333" stroke-width=".5"/>`; }).join('')}
${text('За месяц я прочитал книги:', 12, 269, 5.2, 'b l')}${rule(12, 172, 278)}`);
}
const SHAGI = [
  ['Посмотри на название и картинку', 'О чём будет рассказ? Угадай, потом проверь.'],
  ['Прочитай трудное слово по слогам', 'А потом ещё раз, уже целиком.'],
  ['Веди взгляд, а не палец', 'Мешает соседняя строка? Подложи под строку закладку.'],
  ['Дочитывай слово до конца', 'Не угадывай окончание: оно меняет смысл.'],
  ['На запятой чуть остановись, на точке отдохни', 'Вопрос читай как вопрос, восклицание веселее.'],
  ['Не понял, вернись', 'Умный читатель перечитывает, это не ошибка.'],
  ['Закрой текст и расскажи', 'Кто был? Что случилось? Чем закончилось?'],
];
const pamyatka = () => sheet(P, `${zagolovok('Как читать хорошо', 'Памятка читателю: повесь над столом')}${SHAGI.map((q, i) => { const y = 50 + i * 33; return `<circle cx="22" cy="${y - 1}" r="9" fill="#ffd200" stroke="#222" stroke-width=".6"/>${text(i + 1, 22, y + 2.6, 10)}${vpisat(q[0], 37, y - 1.5, 7.4, 160, 'b l')}${vpisat(q[1], 37, y + 8, 5.6, 160, 's l')}`; }).join('')}`);
const zamery = () => tablica('Дневник чтения: мои замеры', 'Замер раз в две-три недели, каждый раз новый текст', [['Дата', 24], ['Что читал', 58], ['Слов в минуту', 28], ['Ошибок', 20], ['Ответов', 20], ['Заметка', 36]], 22, 10.8);
/** Разминка: слова растут на каждой строке; похожие слова отличаются одной буквой. */
const PIRAMIDKI = [['лес', 'лесок', 'лесник', 'лесная ягода'], ['дом', 'домик', 'домашний', 'домашние дела'], ['снег', 'снежок', 'снеговик', 'снежная горка'], ['вода', 'водный', 'водяной', 'водяная мельница'], ['сад', 'садик', 'садовник', 'садовая дорожка'], ['зима', 'зимний', 'зимовать', 'зимний вечер']];
const POHOZHIE = [['кот', 'кит', 'рот'], ['мел', 'мёл', 'мех'], ['роза', 'коза', 'лоза'], ['лак', 'мак', 'рак'], ['сом', 'сон', 'сок'], ['жар', 'шар', 'пар'], ['дочка', 'точка', 'бочка'], ['галка', 'палка', 'балка'], ['кошка', 'мошка', 'мышка'], ['гора', 'кора', 'нора'], ['зубы', 'шубы', 'губы'], ['мишка', 'миска', 'маска']];
const piramidki = () => sheet(P, `${zagolovok('Разминка: слово растёт', 'Прочитай сверху вниз: сначала медленно, во второй раз быстрее')}${PIRAMIDKI.map((q, i) => { const [cx, y] = [i % 2 ? 154 : 56, 40 + Math.floor(i / 2) * 82]; return `<rect x="${cx - 44}" y="${y}" width="88" height="74" rx="3" fill="${['#fff6d6', '#e6f1fb', '#e9f6e6'][(i + Math.floor(i / 2)) % 3]}"/>${q.map((s, j) => vpisat(s, cx, y + 17 + j * 16, 11, 80, '')).join('')}`; }).join('')}`);
const pohozhie = () => sheet(P, `${zagolovok('Разминка: похожие слова', 'Читай строчками и смотри внимательно: слова отличаются одной буквой')}${POHOZHIE.map((q, i) => { const y = 36 + i * 20; return `<rect x="12" y="${y}" width="186" height="17" rx="2.4" fill="${['#fff6d6', '#e6f1fb', '#e9f6e6'][i % 3]}"/>${q.map((s, j) => text(s, 43 + j * 62, y + 12.2, 11.5, '')).join('')}`; }).join('')}`);

/* ---------- Что есть на страницах ---------- */
const poKlassu = (k) => TEKSTY.filter((d) => d.k === k).map((d) => ({ id: `chtenie-${d.id}`, r: 'teksty', n: `Текст «${d.n}», ${d.k} класс`, alt: `рассказ на ${slov(d.slov)} с картинкой, вопросами и числом слов в строках`, t: `«${d.n}», ${slov(d.slov)}`, listy: () => [rebyonku(d).svg, vzroslomu(d)] }));
const BLANKI = [
  { id: 'chtenie-tablica-klassa', r: 'blanki', n: 'Таблица техники чтения класса', alt: 'двадцать пять строк и четыре четверти: темп, способ, ошибки, понимание', t: 'Сводная таблица класса на год, 25 учеников', listy: () => [klass()] },
  { id: 'chtenie-grafik', r: 'blanki', n: 'График чтения', alt: 'сетка до 140 слов на двенадцать замеров, пунктиром отмечены ориентиры классов', t: 'График: двенадцать замеров, столбики закрашивает ребёнок', listy: () => [grafik()] },
  { id: 'chtenie-dnevnik', r: 'blanki', n: 'Дневник замеров чтения', alt: 'таблица на двадцать две записи: дата, текст, темп, ошибки, ответы', t: 'Дневник замеров на 22 записи', listy: () => [zamery()] },
  { id: 'chtenie-15-minut', r: 'blanki', n: 'Трекер «Читаю 15 минут каждый день»', alt: 'полки, на которых стоит тридцать одна книга с числами для раскрашивания', t: 'Трекер на месяц: 15 минут в день, раскрась книгу', listy: () => [treker()] },
  { id: 'chtenie-pamyatka', r: 'blanki', n: 'Памятка: как читать хорошо', alt: 'семь советов читателю крупными буквами', t: 'Памятка читателю, семь советов', listy: () => [pamyatka()] },
  { id: 'chtenie-razminka', r: 'blanki', n: 'Разминка перед чтением', alt: 'пирамидки, где слово растёт, и строчки похожих слов', t: 'Разминка: пирамидки и похожие слова, два листа', listy: () => [piramidki(), pohozhie()] },
];
const po = (id) => TEKSTY.find((q) => q.id === id);
const glavnaya = (a, b, c) => () => stol(`${naStole(438, 190, 188, 6, vzroslomu(po(b)))}${naStole(104, 192, 188, -6, c ? rebyonku(po(c)).svg : grafik())}${naStole(272, 186, 222, 1, rebyonku(po(a)).svg)}${karandash(18, 330, -14, '#2f7d4f')}`);
const karta = (r, podpis) => () => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="10" width="100" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${kartinka(r, 26, 12, 68)}${vpisat(podpis, 60, 100, 15, 90)}</svg>`;
/** Пять страниц: папка → листы и картинки. */
export const STRANICY = {
  'tehnika-chteniya': { LISTY: BLANKI, svgGlavnaya: glavnaya('2-5', '2-5'), svgKarty: karta('parta', 'Чтение') },
  'tehnika-chteniya-1-klass': { LISTY: poKlassu(1), svgGlavnaya: glavnaya('1-5', '1-5', '1-3'), svgKarty: karta('shapka', '1 класс') },
  'tehnika-chteniya-2-klass': { LISTY: poKlassu(2), svgGlavnaya: glavnaya('2-1', '2-1', '2-3'), svgKarty: karta('hudozhnik', '2 класс') },
  'tehnika-chteniya-3-klass': { LISTY: poKlassu(3), svgGlavnaya: glavnaya('3-6', '3-6', '3-3'), svgKarty: karta('osminog', '3 класс') },
  'tehnika-chteniya-4-klass': { LISTY: poKlassu(4), svgGlavnaya: glavnaya('4-1', '4-1', '4-5'), svgKarty: karta('soroka', '4 класс') },
};
export const LISTY = Object.values(STRANICY).flatMap((q) => q.LISTY);
