// Листы страниц «Диктанты»: к каждому тексту лист взрослому (текст, трудные слова, ответы) и лист ученику (линейки и задания); отдельно бланки.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { shirina } from '../../site/js/engine/shirina.js';
import { DIKTANTY } from '../../site/js/engine/diktanty-teksty.js';
import { P, rule, sheet, text } from './listy.mjs';
import { karandash, listok, stol } from './stol.mjs';

const f1 = (v) => Number(v.toFixed(2));
const slov = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'слово' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'слова' : 'слов'}`;
const vpisat = (t, x, y, size, w, cls = 'b') => text(t, x, y, f1(Math.min(size, (size * w) / shirina(t, size, /b/.test(cls)))), cls);
const razbit = (t, w, size) => { const out = ['']; for (const s of t.split(' ')) { const proba = `${out.at(-1)} ${s}`.trim(); if (out.at(-1) && shirina(proba, size) > w) out.push(s); else out[out.length - 1] = proba; } return out; };
/** Абзац: рисунок и нижняя граница. */
const abzac = (t, x, y, w, size, shag, cls = 'l') => { const r = razbit(t.replace(/(^| )([А-ЯЁа-яё]{1,2}) /g, '$1$2\u00a0'), w, size); return [r.map((s, i) => text(s, x, f1(y + i * shag), size, cls)).join(''), y + r.length * shag]; };
const VPRAVO = ' style="text-anchor:end"';

/* ---------- Картинки: webp со страницы в PDF превращаются в JPEG ---------- */
const jpeg = new Map();
export async function gotovit() {
  const { chromium } = createRequire(import.meta.url)('@playwright/test');
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage();
  for (const r of new Set(DIKTANTY.map((d) => d.r))) jpeg.set(r, await p.evaluate(async (src) => { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 400; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 400, 400); g.drawImage(im, 0, 0, 400, 400); return c.toDataURL('image/jpeg', 0.8); }, `data:image/webp;base64,${readFileSync(`site/shablony/diktanty/kartinki/${r}.webp`).toString('base64')}`));
  await b.close();
}
const kartinka = (r, x, y, a) => `<image href="${jpeg.get(r)}" x="${x}" y="${y}" width="${a}" height="${a}"/>`;

/* ---------- Лист взрослому ---------- */
const KAK = ['Прочитайте весь текст: ребёнок слушает и не пишет.', 'Диктуйте по предложению, длинное делите на части.', 'Записал предложение, прочитайте его ещё раз.', 'В конце прочитайте всё с паузами и дайте время проверить.'];
const OTMETKI = [['нет', '5'], ['1–2', '4'], ['3–5', '3'], ['больше пяти', '2']];
const BEZ_OTMETKI = ['В первом классе', 'отметок не ставят:', 'похвалите и разберите', 'ошибки вместе.'];
/** size — кегль текста: короткий текст печатается крупнее, длинный мельче, пока всё не поместится. */
function vzroslomu(d, size = 10) {
  const a = size > 8 ? 62 : 52; // сторона картинки
  const [a1, y1] = abzac(`Проверяем: ${d.pravilo[0].toLowerCase()}${d.pravilo.slice(1)}.`, 12, 46, 182 - a, 4.8, 6.4, 's l');
  const [a2, y2] = abzac(d.t, 12, Math.max(y1 + 8, a + 25), 186, size, size * 1.62);
  const [a3, y3] = abzac(`Трудные слова: ${d.trudnye.join(', ')}.`, 12, y2 + 4, 186, 5, 7, 's l');
  let otvety = text('Задания и ответы', 12, f1(y3 + 6), 6, 'b l');
  let y = y3 + 14;
  d.z.forEach((z, i) => {
    const [vopros, n1] = abzac(`${i + 1}. ${z}`, 12, y, 186, 5, 6.6);
    const [otvet, n2] = abzac(`Ответ: ${d.o[i]}`, 18, n1, 180, 5, 6.6, 's l');
    otvety += vopros + otvet;
    y = n2 + 1.6;
  });
  const y0 = 247;
  if (y > y0 - 6) { if (size < 5.6) throw new Error(`${d.id}: лист взрослому не помещается, ${y}`); return vzroslomu(d, f1(size - 0.4)); }
  const kak = `${text('Как диктовать', 12, y0, 5.4, 'b l')}${KAK.map((t, i) => vpisat(`${i + 1}. ${t}`, 12, y0 + 8 + i * 7, 4.5, 118, 'l')).join('')}`;
  const otmetki = d.k === 1
    ? `${text('Отметка', 140, y0, 5.4, 'b l')}${BEZ_OTMETKI.map((t, i) => text(t, 140, y0 + 8 + i * 7, 4.5, 'l')).join('')}`
    : `${text('Ошибок', 140, y0, 5.4, 'b l')}${text('Отметка', 198, y0, 5.4, 'b', VPRAVO)}${OTMETKI.map((q, i) => `${text(q[0], 140, y0 + 8 + i * 7, 4.8, 'l')}${text(q[1], 198, y0 + 8 + i * 7, 5.2, 'b', VPRAVO)}`).join('')}`;
  return sheet(P, `${kartinka(d.r, 198 - a, 12, a)}${vpisat(d.n, 12, 24, 10.5, 180 - a, 'b l')}${text(`${d.k} класс, ${d.c} четверть, ${slov(d.slov)}`, 12, 34, 5.6, 'l')}${a1}${a2}${a3}${otvety}<path d="M12 ${y0 - 9}H198M133 ${y0 - 5}V${y0 + 32}" stroke="#b5b5b5" stroke-width=".3" fill="none"/>${kak}${otmetki}`);
}

/* ---------- Лист ученику ---------- */
/** Линейка как в тетради: узкая (строка 4 мм, промежуток 8 мм, косые) или широкая через 9 мм. Рисунок и нижняя граница. */
function lineika(y, n, uzkaya) {
  const shag = uzkaya ? 12 : 9;
  const niz = y + n * shag;
  const linii = Array.from({ length: n }, (_, i) => { const b = f1(y + (i + 1) * shag); return `${uzkaya ? `M12 ${f1(b - 4)}H198` : ''}M12 ${b}H198`; }).join('');
  // Косые под 65 градусов через 25 мм, обрезаны по краям строк
  const tan = Math.tan((25 * Math.PI) / 180);
  const verh = y + shag - 4;
  const kosye = Array.from({ length: 24 }, (_, i) => {
    const x = 12 + (i - 8) * 25; // внизу листа
    const na = (yy) => x + (niz - yy) * tan;
    const ya = (xx) => niz - (xx - x) / tan;
    const [a, b] = [x < 12 ? ya(12) : niz, na(verh) > 198 ? ya(198) : verh];
    return a > verh + 1 && b < niz - 1 && a > b ? `M${f1(na(a))} ${f1(a)}L${f1(na(b))} ${f1(b)}` : '';
  }).join('');
  return [`${uzkaya ? `<path d="${kosye}" fill="none" stroke="#c9d8ea" stroke-width=".25"/>` : ''}<path d="${linii}" fill="none" stroke="#8fa9c9" stroke-width=".3"/>`, niz];
}
const SHAPKA = `${text('Имя', 12, 18, 5, 'l')}${rule(22, 128, 18.6)}${text('Дата', 136, 18, 5, 'l')}${rule(148, 198, 18.6)}`;
const podval = (otmetka = true) => `${text('Ошибок', 12, 284, 5, 'l')}${rule(30, 60, 284.6)}${otmetka ? `${text('Отметка', 68, 284, 5, 'l')}${rule(88, 118, 284.6)}` : ''}`;
function ucheniku(d) {
  const uzkaya = d.k < 3;
  const [stroki, niz] = lineika(34, Math.ceil(d.t.length / (uzkaya ? 34 : 44)) + 2, uzkaya);
  let zadaniya = text('Задания', 12, f1(niz + 12), 6, 'b l');
  let y = niz + 20;
  d.z.forEach((z, i) => {
    const [vopros, n] = abzac(`${i + 1}. ${z}`, 12, y, 186, 5, 6.6);
    const mesto = d.o[i].length > 46 ? 2 : 1;
    zadaniya += vopros + Array.from({ length: mesto }, (_, j) => rule(18, 198, f1(n + 4 + j * 9.5))).join('');
    y = n + 5 + mesto * 9.5;
  });
  if (y - 9.5 > 276) throw new Error(`${d.id}: лист ученику не помещается, ${y}`);
  const eshche = Math.floor((276 - y - 6) / (uzkaya ? 12 : 9));
  const oshibki = eshche > 1 ? `${text('Работа над ошибками', 12, f1(y + 5), 6, 'b l')}${lineika(y + 6, eshche, uzkaya)[0]}` : '';
  return sheet(P, `${SHAPKA}${vpisat(`Диктант «${d.n}»`, 105, 30, 7, 180)}${stroki}${zadaniya}${oshibki}${podval(d.k > 1)}`);
}

/* ---------- Бланки ---------- */
const zagolovok = (t, chto) => `${vpisat(t, 105, 18, 8.6, 184)}${chto ? vpisat(chto, 105, 25.6, 4.6, 184, 's') : ''}`;
const blank = (uzkaya) => sheet(P, `${SHAPKA}${text('Диктант', 105, 30, 7)}${lineika(34, uzkaya ? 19 : 26, uzkaya)[0]}${podval()}`);
function tablica(t, chto, kol, strok, h) {
  const [x0, y0, w] = [12, 34, kol.reduce((s, q) => s + q[1], 0)];
  let x = x0;
  const verh = kol.map((q) => { x += q[1]; return vpisat(q[0], f1(x - q[1] / 2), y0 + 6.6, 4.4, q[1] - 3); }).join('');
  x = x0;
  const vert = kol.slice(0, -1).map((q) => { x += q[1]; return `M${x} ${y0}v${f1(10 + h * strok)}`; }).join('');
  return sheet(P, `${zagolovok(t, chto)}<rect x="${x0}" y="${y0}" width="${w}" height="10" fill="#fff3c9"/><path d="M${x0} ${y0}h${w}v${f1(10 + h * strok)}h${-w}Z${Array.from({ length: strok }, (_, i) => `M${x0} ${f1(y0 + 10 + i * h)}h${w}`).join('')}${vert}" fill="none" stroke="#8a8a8a" stroke-width=".3"/>${verh}`);
}
const oshibki = () => tablica('Работа над ошибками', 'Напиши слово верно, вспомни правило и придумай ещё два слова на это же правило', [['Слово без ошибки', 46], ['Какое правило', 52], ['Проверочное слово', 40], ['Мои примеры', 48]], 12, 19.6);
const dnevnik = () => tablica('Дневник диктантов', 'Записывай каждый диктант: сразу видно, что ошибок становится меньше', [['Дата', 24], ['Диктант', 58], ['Слов', 16], ['Ошибок', 18], ['Отметка', 20], ['Что повторить', 50]], 22, 10.8);
const SHAGI = [
  ['Прочитай весь текст', 'Всё ли понятно, нет ли пропущенных слов?'],
  ['Проверь начало и конец каждого предложения', 'Большая буква в начале, точка, вопрос или восклицание в конце.'],
  ['Найди имена, клички, города и реки', 'Они пишутся с большой буквы.'],
  ['Прочитай по слогам с карандашом', 'Нет ли пропущенных или лишних букв?'],
  ['Проверь жи-ши, ча-ща, чу-щу, чк и чн', 'Мягкий знак в чк и чн не пишется.'],
  ['Проверь безударные гласные в корне', 'Измени слово, чтобы гласная стала ударной: лесной, лес.'],
  ['Проверь парные согласные на конце и в середине', 'Подбери слово, где после согласной гласная: гриб, грибы.'],
  ['Посмотри на маленькие слова', 'Предлоги пишутся отдельно, приставки слитно.'],
  ['Прочитай слова с последнего к первому', 'Так глаз не бежит вперёд и видит каждую букву.'],
];
const pamyatka = () => sheet(P, `${zagolovok('Как проверить свой диктант', 'Сделал шаг, поставь галочку')}${SHAGI.map((q, i) => { const y = 46 + i * 27; return `<rect x="13" y="${y - 9}" width="13" height="13" rx="1.6" fill="#fff" stroke="#222" stroke-width=".7"/>${vpisat(`${i + 1}. ${q[0]}`, 33, y - 1.5, 6.8, 164, 'b l')}${vpisat(q[1], 33, y + 7, 5.2, 164, 's l')}`; }).join('')}`);

/* ---------- Что есть на страницах ---------- */
const poKlassu = (k) => DIKTANTY.filter((d) => d.k === k).map((d) => ({ id: `diktant-${d.id}`, r: k === 1 ? 'k1' : `c${d.c}`, n: `Диктант «${d.n}», ${d.k} класс`, alt: 'текст с картинкой, трудные слова, задания и ответы', t: `«${d.n}», ${slov(d.slov)}`, listy: () => [vzroslomu(d), ucheniku(d)] }));
const BLANKI = [
  { id: 'diktant-blank-uzkaya', r: 'blanki', n: 'Бланк для диктанта в узкую линейку', alt: 'строки с косыми линиями, как в тетради первого и второго класса', t: 'Пустой бланк в узкую линейку, 1–2 класс', listy: () => [blank(true)] },
  { id: 'diktant-blank-shirokaya', r: 'blanki', n: 'Бланк для диктанта в широкую линейку', alt: 'двадцать шесть строк, места для имени, даты и отметки', t: 'Пустой бланк в широкую линейку, 3–4 класс', listy: () => [blank(false)] },
  { id: 'diktant-oshibki', r: 'blanki', n: 'Работа над ошибками', alt: 'таблица: слово, правило, проверочное слово и свои примеры', t: 'Работа над ошибками: слово, правило, примеры', listy: () => [oshibki()] },
  { id: 'diktant-pamyatka', r: 'blanki', n: 'Памятка: как проверить свой диктант', alt: 'девять шагов с клетками для галочек', t: 'Памятка: девять шагов проверки', listy: () => [pamyatka()] },
  { id: 'diktant-dnevnik', r: 'blanki', n: 'Дневник диктантов', alt: 'таблица на двадцать два диктанта: дата, ошибки, отметка, что повторить', t: 'Дневник диктантов на 22 записи', listy: () => [dnevnik()] },
];
const po = (id) => DIKTANTY.find((q) => q.id === id);
const naStole = (x, y, w, ug, svg) => listok(x, y, w, (w * 297) / 210, ug, `<g transform="translate(${-w / 2} ${(-w * 297) / 420}) scale(${w / 210})">${svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`);
const glavnaya = (a, b, c) => () => stol(`${naStole(436, 190, 188, 6, ucheniku(po(b)))}${naStole(106, 192, 186, -6, vzroslomu(po(c)))}${naStole(272, 186, 220, 1, vzroslomu(po(a)))}${karandash(18, 330, -14, '#2f7d4f')}`);
const karta = (r, podpis) => () => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="10" width="100" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${kartinka(r, 29, 13, 62)}<path d="M18 84H102M18 101H102" stroke="#8fa9c9" stroke-width=".8"/>${text(podpis, 60, 98, 16)}</svg>`;
/** Четыре страницы: папка → листы и картинки. */
export const STRANICY = {
  diktanty: { LISTY: [...poKlassu(1), ...BLANKI], svgGlavnaya: glavnaya('1-4-1', '3-4-1', '2-1-2'), svgKarty: karta('gorka', 'Диктант') },
  'diktanty-2-klass': { LISTY: poKlassu(2), svgGlavnaya: glavnaya('2-4-3', '2-1-1', '2-2-2'), svgKarty: karta('shchenok', '2 класс') },
  'diktanty-3-klass': { LISTY: poKlassu(3), svgGlavnaya: glavnaya('3-4-1', '3-2-2', '3-1-1'), svgKarty: karta('kormushka', '3 класс') },
  'diktanty-4-klass': { LISTY: poKlassu(4), svgGlavnaya: glavnaya('4-1-3', '4-3-3', '4-4-2'), svgKarty: karta('teatr', '4 класс') },
};
export const LISTY = Object.values(STRANICY).flatMap((q) => q.LISTY);
