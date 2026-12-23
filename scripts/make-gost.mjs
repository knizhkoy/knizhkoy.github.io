// Готовые рамки по ГОСТу (Word, PDF и картинка на каждую), рисунки «размеры», картинки страницы «Рамка в Word».
// node scripts/make-gost.mjs [только] — «только»: часть имени файла. Карточки на странице обновляются всегда.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { GOTOVYE, NOMERA } from './lib/gost.mjs';
import { run, writeScene } from './lib/pechat.mjs';
import { docxShtamp } from '../site/js/engine/docx-shtamp.js';
import { FORMY, list, LISTY, mesto, VERH, VIDY } from '../site/js/engine/shtamp.js';
import { shirina as arial } from '../site/js/engine/shirina-arial.js';
import { shtampPdf } from '../site/js/engine/shtamp-pdf.js';

const S = 'site/shablony/ramka-po-gostu/';
const V = 'site/shablony/ramka-v-word/';
const OBRAZEC = { shifr: 'КП.09.02.07.21.15 ПЗ', nazvanie: 'Название вашей работы', razrab: 'Иванов И. И.', prov: 'Петрова А. С.', org: 'Колледж, группа', lit: 'У', list: '2', listov: '25', massa: '1,2', masshtab: '1:1', material: 'Материал', data: '15.01.27', nomer: '3' };

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const buk = (x, y, size, t, stil = '', eshche = '') => `<text x="${x}" y="${y}" font-size="${size}" style="font-family:Arial,sans-serif;${stil}"${eshche}>${esc(t)}</text>`;
const naBumage = ({ linii, stroki }, k = 1) => linii.map((q) => `<path d="M${q.x1} ${q.y1}L${q.x2} ${q.y2}" stroke="#121212" stroke-width="${q.t * k}" stroke-linecap="square"/>`).join('') + stroki.map((q) => buk(q.x, q.y, q.size, q.t, 'font-style:italic;text-anchor:start', ` textLength="${q.w}"${q.ug ? ` transform="rotate(${q.ug} ${q.x} ${q.y})"` : ''}`)).join('');
/** Картинка на карточке: лист маленький, поэтому линии толще, а штамп жёлтый. */
const naKartochku = (vid, format, bok) => {
  const l = list(vid, 0, format, {}, { bok, mera: arial });
  const sh = FORMY[VIDY[vid].listy[0]]({});
  const m = mesto(format, sh);
  const cvetno = [[m.x, m.y, sh.w, sh.h], ...(vid === 'chertezh' ? [[20, 5, VERH.w, VERH.h]] : []), ...(bok ? [[8, l.H - 150, 12, 145]] : [])];
  return `${LIST_FON}${cvetno.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffe680"/>`).join('')}${naBumage(l, LISTY[format][0] / 105)}`;
};
const risunok = (w, h, [vw, vh], inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${vw} ${vh}">${inner}</svg>`;

// ——— размеры: линия со стрелками и число, как на чертежах
const ROZ = '#b30062';
const strelka = (x, y, ug) => `<path d="M0 0L2.6 -.8V.800Z" fill="${ROZ}" transform="translate(${x} ${y}) rotate(${ug})"/>`;
function razmer(x1, y1, x2, y2, t = String(Math.round(Math.hypot(x2 - x1, y2 - y1))), size = 4.6) {
  const stoit = x1 === x2;
  const dl = stoit ? y2 - y1 : x2 - x1;
  const tesno = dl < 8; // стрелки не помещаются: ставим их снаружи
  const [a, b] = stoit ? [90, 270] : [0, 180];
  const tx = (x1 + x2) / 2;
  const ty = (y1 + y2) / 2;
  const v = tesno ? 4 : 0;
  return `<path d="M${stoit ? x1 : x1 - v} ${stoit ? y1 - v : y1}L${stoit ? x2 : x2 + v} ${stoit ? y2 + v : y2}" stroke="${ROZ}" stroke-width=".35"/>${strelka(x1, y1, tesno ? b : a)}${strelka(x2, y2, tesno ? a : b)}${stoit ? buk(tx + 1.6, ty + size * 0.36, size, t, `fill:${ROZ};font-weight:700;text-anchor:start`) : buk(tx, ty - 1.3, size, t, `fill:${ROZ};font-weight:700;text-anchor:middle`)}`;
}
const vynos = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${ROZ}" stroke-width=".2"/>`;
/** Штамп от своего угла (0, 0) с размерами: ryady — границы по ширине, снизу; stolby — по высоте, справа. */
function sRazmerami(forma, ryady, stolby) {
  const slova = { ...OBRAZEC, ...(forma === 'forma1' || forma === 'shkola' ? { nazvanie: 'Название детали', shifr: 'КП.15.02.08.21.07', list: '1', listov: '1' } : {}), ...(forma === 'shkola' ? { org: 'Школа, класс', razrab: 'Иванов И.', prov: 'Петрова А.' } : {}) };
  const sh = FORMY[forma](slova);
  const m = mesto('a4', sh);
  const vse = list({ forma1: 'chertezh', forma2: 'zapiska', forma2a: 'dalshe', shkola: 'shkola' }[forma], 0, 'a4', slova, { mera: arial });
  const svoi = { linii: vse.linii.filter((q) => Math.min(q.x1, q.x2) >= m.x - 0.01 && Math.min(q.y1, q.y2) >= m.y - 0.01), stroki: vse.stroki.filter((q) => q.x >= m.x && q.y >= m.y) };
  const niz = ryady.map((ryad, i) => { const y = sh.h + 9 + i * 9; return ryad.slice(1).map((x, j) => razmer(ryad[j], y, x, y)).join('') + ryad.map((x) => vynos(x, sh.h, x, y + 1.5)).join(''); }).join('');
  const pravo = stolby.map((st, i) => { const x = sh.w + 7 + i * 13; return st.slice(1).map((y, j) => razmer(x, st[j], x, y)).join('') + st.map((y) => vynos(sh.w, y, x + 1.5, y)).join(''); }).join('');
  return `<g transform="translate(${-m.x} ${-m.y})">${naBumage(svoi)}</g>${niz}${pravo}`;
}
const LIST_FON = '<rect width="100%" height="100%" fill="#fff"/>';
const forma1 = () => risunok(1200, 520, [225, 97.5], `${LIST_FON}<g transform="translate(6 8)">${sRazmerami('forma1', [[0, 7, 17, 40, 55, 65, 135, 185], [135, 150, 167, 185], [0, 185]], [[0, 15, 20, 35, 40, 55], [0, 55]])}</g>`);
const forma2 = () => risunok(1200, 690, [225, 129.4], `${LIST_FON}${buk(6, 9, 6, 'Первый лист: форма 2', 'font-weight:700;text-anchor:start')}<g transform="translate(6 13)">${sRazmerami('forma2', [[0, 7, 17, 40, 55, 65, 135, 150, 165, 185], [0, 185]], [[0, 15, 20, 25, 40], [0, 40]])}</g>${buk(6, 86, 6, 'Все следующие листы: форма 2а', 'font-weight:700;text-anchor:start')}<g transform="translate(6 90)">${sRazmerami('forma2a', [[0, 7, 17, 40, 55, 65, 175, 185], [0, 185]], [[0, 5, 15], [0, 15]])}</g>`);
const shkolnyy = () => risunok(1200, 390, [184, 59.8], `${LIST_FON}<g transform="translate(6 7)">${sRazmerami('shkola', [[0, 25, 55, 70, 105, 125, 145], [0, 145]], [[0, 7, 14, 22], [0, 22]])}</g>`);

// ——— лист А4: поля рамки и где писать текст
const listSRamkoy = () => {
  const [pervyy, vtoroy] = [0, 1].map((i) => naBumage(list('zapiska', i, 'a4', OBRAZEC, { mera: arial })));
  const pole = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffd9ec"/>`;
  const p = (t, x, y, ug, size = 6.4) => buk(x, y, size, t, `font-weight:700;fill:${ROZ};text-anchor:middle`, ug ? ` transform="rotate(${ug} ${x} ${y})"` : '');
  const tekst = Array.from({ length: 23 }, (_, i) => `<path d="M${i % 6 ? 25 : 37} ${19 + i * 9.400}H${i % 6 === 5 ? 130 : 200}" stroke="#d6d2c6" stroke-width="2.6"/>`).join('');
  const vynoska = (x, y, y2, zag, chto) => `<path d="M${x} ${y}L226 ${y2}" stroke="#009fe3" stroke-width=".9" fill="none"/><circle cx="${x}" cy="${y}" r="1.500" fill="#009fe3"/>${buk(229, y2 + 0.4, 7, zag, 'font-weight:700;text-anchor:start')}${chto.map((t, i) => buk(229, y2 + 8 + i * 7.200, 6, t, 'fill:#444;text-anchor:start')).join('')}`;
  return risunok(1200, 1040, [358, 310.3], `<rect width="358" height="310.300" fill="#f5f3ec"/><g transform="translate(6 6.500)"><rect width="210" height="297" fill="#fff" stroke="#121212" stroke-width=".9"/>${pole(0, 0, 20, 297)}${pole(205, 0, 5, 297)}${pole(20, 0, 185, 5)}${pole(20, 292, 185, 5)}${tekst}${pervyy}${p('20 мм', 12.500, 140, -90)}
${vynoska(12, 40, 24, 'Слева 20 мм', ['поле для переплёта'])}
${vynoska(207.500, 75, 74, 'С остальных сторон 5 мм', ['сверху, справа и снизу'])}
${vynoska(200, 122, 124, 'Текст внутри рамки', ['по бокам отступ от 3 мм,', 'сверху и снизу от 10 мм'])}
${vynoska(198, 257, 170, 'Штамп первого листа', ['185 × 40 мм, вплотную', 'к рамке, внизу справа'])}
${buk(229, 205, 7, 'На следующих листах', 'font-weight:700;text-anchor:start')}${buk(229, 213, 6, 'узкий штамп 185 × 15 мм', 'fill:#444;text-anchor:start')}<g transform="translate(229 219) scale(.262)"><rect width="210" height="297" fill="#fff" stroke="#121212" stroke-width="2.500"/>${vtoroy}</g></g>`);
};

// ——— карточки разделов и четыре картинки «какие бывают рамки»
const karta = () => {
  const { linii, stroki } = list('zapiska', 0, 'a4', { ...OBRAZEC, nazvanie: 'Курсовая работа', org: 'гр. ИС-21' }, { mera: arial });
  return risunok(640, 448, [160, 112], `<rect width="160" height="112" fill="#009fe3"/><g transform="translate(80 46) rotate(-4) scale(1.02) translate(-137 -254)"><rect width="210" height="297" fill="#fff" stroke="#121212" stroke-width=".8"/>${naBumage({ linii, stroki })}</g>`);
};
const abzac = (x, y, w, strok, shag = 9) => Array.from({ length: strok }, (_, i) => `<path d="M${x + (i ? 0 : 9)} ${y + i * shag}H${x + (i === strok - 1 ? w * 0.6 : w)}" stroke="#cfcabb" stroke-width="3"/>`).join('');
const SIN = 'stroke="#1f3fa8" fill="none"';
const dvoynaya = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${SIN} stroke-width="2.2"/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" ${SIN} stroke-width=".9"/>`;
const listok = (inner) => `<rect x=".5" y=".5" width="169" height="199" fill="#fff" stroke="#121212"/>${inner}`;
const VIDY_RAMOK = {
  'ramka-vokrug-lista': listok(dvoynaya(9, 9, 152, 182) + abzac(26, 34, 118, 6) + abzac(26, 96, 118, 9)),
  'ramka-vokrug-teksta': listok(abzac(22, 26, 126, 4) + dvoynaya(16, 66, 138, 58) + abzac(28, 82, 114, 4) + abzac(22, 142, 126, 5)),
  'ramka-vokrug-kartinki': listok(`${abzac(22, 26, 126, 4)}${dvoynaya(38, 66, 94, 72)}<g transform="translate(42 70)"><rect width="86" height="64" fill="#cfeefb"/><circle cx="66" cy="16" r="8" fill="#ffd200"/><path d="M0 64L26 26L46 50L60 34L86 64Z" fill="#7ac29a"/></g>${abzac(22, 156, 126, 4)}`),
  'ramka-tablicy': listok(`${abzac(22, 26, 126, 4)}<rect x="22" y="66" width="126" height="64" ${SIN} stroke-width="2.4"/><path d="M22 82H148M22 98H148M22 114H148M64 66V130M106 66V130" ${SIN} stroke-width="1.200"/>${abzac(22, 148, 126, 5)}`),
};
const kartaWord = () => risunok(640, 448, [320, 224], `<rect width="320" height="224" fill="#ffd200"/><g transform="translate(70 24) rotate(-7)">${VIDY_RAMOK['ramka-vokrug-teksta']}</g><g transform="translate(136 14) rotate(5)">${VIDY_RAMOK['ramka-vokrug-lista']}</g>`);

const tolko = process.argv[2];
const nado = (f) => !tolko || f.includes(tolko);
const shrifty = ['Regular', 'Bold'].map((n) => new Uint8Array(readFileSync(`site/fonts/PTSans-${n}.ttf`)));
const jobs = [];
const [webp, shir] = [(f, svg, w, h) => { if (nado(f)) jobs.push((page) => writeScene(page, f, svg(), w, h)); }, (format) => (LISTY[format][0] > LISTY[format][1] ? [Math.round((632 * LISTY[format][0]) / LISTY[format][1]), 632] : [632, 894])];
for (const p of [S, V]) mkdirSync(p, { recursive: true });
for (const [f, vid, format, podpis, , bok] of Object.values(GOTOVYE).flat().filter(([x]) => nado(x))) {
  writeFileSync(`${S}${f}.docx`, docxShtamp(vid, format, NOMERA[vid] ?? {}, { bok }));
  writeFileSync(`${S}${f}.pdf`, await shtampPdf(vid, format, {}, { bok }, shrifty, `Рамка по ГОСТу. ${podpis}`));
  const [w, h] = shir(format);
  webp(`${S}${f}.webp`, () => risunok(w, h, LISTY[format], naKartochku(vid, format, bok)), w, h);
}
webp(`${S}razmery-ramki-po-gostu-a4.webp`, listSRamkoy, 1200, 1040);
webp(`${S}razmery-shtampa-forma-1.webp`, forma1, 1200, 520);
webp(`${S}razmery-shtampa-forma-2-i-2a.webp`, forma2, 1200, 690);
webp(`${S}razmery-shkolnogo-shtampa.webp`, shkolnyy, 1200, 390);
webp(`${S}karta-ramka-po-gostu.webp`, karta, 640, 448);
webp(`${V}karta-ramka-v-word.webp`, kartaWord, 640, 448);
for (const [f, inner] of Object.entries(VIDY_RAMOK)) webp(`${V}${f}.webp`, () => risunok(510, 600, [170, 200], inner), 510, 600);
await run(jobs);

const kletka = ([f, , format, podpis, alt]) => `    <li><a href="${f}.pdf" download><img src="${f}.webp" width="${shir(format)[0]}" height="${shir(format)[1]}" alt="Рамка по ГОСТу: ${alt}" loading="lazy"><span>${podpis}</span></a><a class="word" href="${f}.docx" download>Скачать Word</a></li>`;
const file = `${S}index.html`;
let html = readFileSync(file, 'utf8');
for (const [k, ryad] of Object.entries(GOTOVYE)) html = html.replace(new RegExp(`<!-- kletki:${k} -->[\\s\\S]*?<!-- /kletki:${k} -->`), () => `<!-- kletki:${k} -->\n  <ul class="pics tituly${k === 'lezha' ? ' shire' : ''}">\n${ryad.map(kletka).join('\n')}\n  </ul>\n  <!-- /kletki:${k} -->`);
writeFileSync(`${file}.tmp`, html);
renameSync(`${file}.tmp`, file);
console.log('готовых рамок', Object.values(GOTOVYE).flat().length);
