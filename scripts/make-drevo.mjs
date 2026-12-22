// Семейное древо: пустые листы, раскраски, схемы, английские, поделка и образец. Рамки и ветки считает site/js/engine/drevo.js — тот же, что на странице.
// node scripts/make-drevo.mjs [часть имени | scena | obzor <png> <имена через запятую | =часть | scena>]
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { P, sheet, text } from './lib/listy.mjs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { drevo, eshche, KTO, NAZVANIE, sostav, vSvg } from '../site/js/engine/drevo.js';

const DIR = 'site/shablony/semeynoe-drevo/';
const portret = (id) => `data:image/jpeg;base64,${readFileSync(`scripts/risunki/semya/${id}.jpg`).toString('base64')}`;

/* Выдуманная семья для образца */
const ROMASHKINY = {
  ya: { imya: 'Ваня' }, sestra: { imya: 'Аня' },
  papa: { imya: 'Сергей Петрович', gody: '1991' }, mama: { imya: 'Ольга Ивановна (Белова)', gody: '1993' },
  'ded-p': { imya: 'Пётр Алексеевич', gody: '1962' }, 'bab-p': { imya: 'Нина Васильевна (Соколова)', gody: '1964' },
  'ded-m': { imya: 'Иван Николаевич', gody: '1960' }, 'bab-m': { imya: 'Галина Сергеевна (Орлова)', gody: '1963' },
};
/** Люди на листе с подписями: bolshe — с прадедушками, dop — кого добавить. */
const lyudi = (bolshe, dop = [], yazyk = 'ru', dannye = {}) => [...sostav(bolshe), ...dop.map((kto) => eshche(kto, kto))].map((q) => ({ ...q, podpis: KTO[yazyk][q.kto], ...dannye[q.id] }));
const list = (o, foto) => sheet(P, vSvg(drevo(o).chto, foto));
const DETI = ['brat', 'sestra'];

/** Кружки с подписями, чтобы вырезать и приклеить на дерево. */
const kruzhki = (cveta) => {
  const kto = ['Я', 'Папа', 'Мама', 'Дедушка', 'Бабушка', 'Дедушка', 'Бабушка', 'Брат', 'Сестра', '', '', ''];
  return sheet(P, kto.map((t, i) => {
    const [x, y] = [41 + (i % 3) * 64, 32 + Math.floor(i / 3) * 65];
    const c = cveta ? (i ? '#7c502b' : '#e8484f') : '#222';
    return `<path d="M${x - 24} ${y + 16}q0 -3 3 -3H${x - 13}A19 19 0 1 1 ${x + 13} ${y + 13}H${x + 21}q3 0 3 3v13q0 3 -3 3H${x - 21}q-3 0 -3 -3Z" fill="#fff" stroke="${c}" stroke-width="1"/><circle cx="${x}" cy="${y}" r="16.5" fill="none" stroke="${c}" stroke-width=".4" stroke-dasharray="1.6 1.4"/>${t ? text(t, x, y + 21.5, 4, 's') : ''}<path d="M${x - 19} ${y + 28}H${x + 19}" stroke="#999" stroke-width=".35"/>`;
  }).join('') + text('Вырежьте кружки, приклейте фото или нарисуйте портреты и разместите на дереве.', 105, 281, 4.4, 's'));
};

/* [раздел, файл, листы, подпись, описание] */
const SPISOK = [
  ['pustye', '7', () => [list({ lyudi: lyudi(false) })], '7 человек', 'Семейное древо на 7 человек: я, родители, бабушки и дедушки'],
  ['pustye', '7-brat-sestra', () => [list({ lyudi: lyudi(false, DETI) })], '7 человек, брат и сестра', 'Семейное древо с местом для брата и сестры'],
  ['pustye', '15', () => [list({ lyudi: lyudi(true) })], '15 человек, с прадедушками', 'Семейное древо на 15 человек: с прабабушками и прадедушками'],
  ['pustye', '15-brat-sestra', () => [list({ lyudi: lyudi(true, DETI) })], '15 человек, брат и сестра', 'Семейное древо на 15 человек с братом и сестрой'],
  ['pustye', '7-osen', () => [list({ lyudi: lyudi(false), stil: 'osen' })], 'Осеннее, 7 человек', 'Семейное древо «Осень» на 7 человек'],
  ['pustye', '7-vesna', () => [list({ lyudi: lyudi(false, DETI), stil: 'vesna' })], 'Весеннее, брат и сестра', 'Семейное древо «Весна» с братом и сестрой'],
  ['pustye', '7-imena', () => [list({ lyudi: lyudi(false), foto: false })], 'Только имена, 7 человек', 'Семейное древо без фото, только имена: 7 человек'],
  ['pustye', '15-imena', () => [list({ lyudi: lyudi(true), foto: false })], 'Только имена, 15 человек', 'Семейное древо без фото, только имена: 15 человек'],
  ['raskraska', '7-raskraska', () => [list({ lyudi: lyudi(false), stil: 'raskraska' })], '7 человек', 'Семейное древо чёрно-белое, раскраска: 7 человек'],
  ['raskraska', '7-brat-sestra-raskraska', () => [list({ lyudi: lyudi(false, DETI), stil: 'raskraska' })], '7 человек, брат и сестра', 'Семейное древо чёрно-белое, раскраска: с братом и сестрой'],
  ['raskraska', '15-raskraska', () => [list({ lyudi: lyudi(true), stil: 'raskraska' })], '15 человек', 'Семейное древо чёрно-белое, раскраска: 15 человек'],
  ['raskraska', '7-imena-raskraska', () => [list({ lyudi: lyudi(false), stil: 'raskraska', foto: false })], 'Только имена', 'Семейное древо чёрно-белое, раскраска: только имена'],
  ['shema', '7-shema', () => [list({ lyudi: lyudi(false), stil: 'shema' })], '7 человек, с фото', 'Схема семейного древа без рисунка: 7 человек'],
  ['shema', '15-shema', () => [list({ lyudi: lyudi(true), stil: 'shema' })], '15 человек, с фото', 'Схема семейного древа без рисунка: 15 человек'],
  ['shema', '7-shema-imena', () => [list({ lyudi: lyudi(false), stil: 'shema', foto: false })], '7 человек, имена', 'Схема родословной, только имена: 7 человек'],
  ['shema', '15-shema-imena', () => [list({ lyudi: lyudi(true), stil: 'shema', foto: false })], '15 человек, имена', 'Схема родословной, только имена: 15 человек'],
  ['angl', '7-angl', () => [list({ lyudi: lyudi(false, [], 'en'), nazvanie: NAZVANIE.en })], '7 человек', 'Семейное древо на английском: Family Tree, 7 человек'],
  ['angl', '7-brat-sestra-angl', () => [list({ lyudi: lyudi(false, DETI, 'en'), nazvanie: NAZVANIE.en })], 'Brother and sister', 'Семейное древо на английском: с братом и сестрой'],
  ['angl', '7-angl-raskraska', () => [list({ lyudi: lyudi(false, DETI, 'en'), nazvanie: NAZVANIE.en, stil: 'raskraska' })], 'Раскраска', 'Семейное древо на английском: раскраска'],
  ['angl', '15-angl', () => [list({ lyudi: lyudi(true, [], 'en'), nazvanie: NAZVANIE.en })], '15 человек', 'Семейное древо на английском: 15 человек'],
  ['podelka', 'podelka', () => [list({ lyudi: lyudi(false), ramok: false }), kruzhki(true)], 'Цветная, 2 листа', 'Поделка «Семейное древо»: дерево и кружки для фото'],
  ['podelka', 'podelka-raskraska', () => [list({ lyudi: lyudi(false), ramok: false, stil: 'raskraska' }), kruzhki(false)], 'Раскраска, 2 листа', 'Поделка «Семейное древо», раскраска: дерево и кружки для фото'],
].map(([razdel, id, listy, label, alt]) => ({ razdel, id: `semeynoe-drevo-${id}`, listy, label, alt }));
const OBRAZEC = () => list({ lyudi: lyudi(false, ['sestra'], 'ru', ROMASHKINY), nazvanie: 'Семья Ромашкиных' }, portret);

const vRamku = (s, x, y, w, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="${-w / 2 + 2}" y="${(-w * 1.414) / 2 + 3}" width="${w}" height="${w * 1.414}" fill="#7a5330" opacity=".28"/>${s.replace(/<svg class="sheet"[^>]*>/, `<svg x="${-w / 2}" y="${(-w * 1.414) / 2}" width="${w}" height="${w * 1.414}" viewBox="0 0 210 297">`)}</g>`;
const karandash = (x, y, a, c, L = 120) => `<g transform="translate(${x} ${y}) rotate(${a})" stroke="#4a3524" stroke-width="1.1" stroke-linejoin="round"><path d="M0 -5H${L}V5H0Z" fill="${c}"/><path d="M0 -1.700H${L}M0 1.700H${L}" stroke-width=".6" opacity=".5"/><path d="M${L} -5L${L + 15} 0L${L} 5Z" fill="#f3d3a4"/><path d="M${L + 10} -1.700L${L + 15} 0L${L + 10} 1.700Z" fill="${c}"/><path d="M0 -5H-8Q-11 0 -8 5H0Z" fill="#ff9dbb"/></g>`;
const SCENA = () => `<rect width="540" height="360" fill="#e7c496"/>${Array.from({ length: 7 }, (_, i) => `<path d="M0 ${i * 56 + 20}H540" stroke="#d3aa77" stroke-width="1.600"/>`).join('')}${vRamku(list({ lyudi: lyudi(false, ['sestra']) }), 142, 182, 222, -4)}${vRamku(OBRAZEC(), 392, 178, 232, 3)}${karandash(236, 344, -14, '#4a9fdf', 74)}${karandash(18, 338, 8, '#ee5a52', 84)}`;

if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const pg = await b.newPage({ viewport: { width: 1900, height: 700 } });
  const out = (process.argv[4] ?? '').split(',').flatMap((k) => (k === 'scena' ? [`<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`] : (k === 'obrazec' ? [{ listy: () => [OBRAZEC()] }] : SPISOK.filter((x) => (k.startsWith('=') ? x.razdel === k.slice(1) : x.id === `semeynoe-drevo-${k}`))).flatMap((x) => x.listy().map((s) => s.replace(/width="210mm" height="297mm"/, 'width="460" height="651"')))));
  await pg.setContent(`<style>${CSS}body{display:flex;flex-wrap:wrap;gap:6px;background:#888}</style>${out.join('')}`);
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: process.argv[3], fullPage: true });
  await b.close();
  process.exit(0);
}

mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const jobs = [];
const cards = {};
/** Картинка карточки: весь лист (или два) на светлом поле. */
const mini = (listy) => { const dva = listy.length > 1; return `<rect width="100" height="100" fill="#eef3f7"/>${listy.slice(0, 2).map((s, i) => vRamku(s, dva ? 27 + i * 46 : 50, 50, dva ? 43 : 66, 0)).join('')}`; };
for (const { razdel, id, listy, label, alt } of SPISOK) {
  (cards[razdel] ??= []).push(card(id, label, alt));
  if (only && !id.includes(only)) continue;
  jobs.push(async (pg) => { const s = listy(); await writePdf(pg, `${DIR}${id}.pdf`, alt, s); await writeWebp(pg, `${DIR}${id}.webp`, mini(s)); });
}
if (!only || only === 'obrazec') jobs.push(async (pg) => { await writePdf(pg, `${DIR}obrazec-semeynogo-dreva.pdf`, 'Образец семейного древа: выдуманная семья', [OBRAZEC()]); });
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}semeynoe-drevo.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length])));
