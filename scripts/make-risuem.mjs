// Страницы «Рисунок по шагам»: node scripts/make-risuem.mjs <23> [имя рисунка | scena | json]
// Рисунки описаны в scripts/lib/risuem-<страница>.mjs. Для каждого: лист А4 с шагами, лист «обведи и раскрась», картинка со всеми шагами.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { dlyaEkrana, gotovo, kadr, kadrov, kontur, listSceny, listShagov, listyObvesti, scena, vseShagi } from './lib/poetapno.mjs';

const [, , stranica, only] = process.argv;
const { DOP = {}, GOSTI = {}, LISTY, PAPKA, RISUNKI, SCENY, SEREDINA, STOL } = await import(`./lib/risuem-${stranica}.mjs`);
const VSE = { ...GOSTI, ...RISUNKI }; // «гости» — рисунки с других страниц: нужны только большим рисункам
const DIR = `site/shablony/${PAPKA}/`;
const s1 = (s) => s[0].toLowerCase() + s.slice(1);

/** Карточка листа с шагами: два первых шага, предпоследний и готовый рисунок. */
const chetyre = (ris) => [0, 1, kadrov(ris) - 2, kadrov(ris) - 1].map((k, i) => `<svg x="${(i % 2) * 50 + 2}" y="${i > 1 ? 52 : 2}" width="46" height="46" viewBox="0 0 100 100">${kadr(ris, k)}</svg>`).join('') + '<path d="M50 3V97M3 50H97" stroke="#d5dae0" stroke-width=".7"/>';
const vKvadrat = (sc, cvetnoj) => `<svg x="2" y="16" width="96" height="67.9" viewBox="0 0 297 210">${scena(sc, VSE, cvetnoj, 1.7)}<path d="M.8.8H296.200V209.200H.8Z" fill="none" stroke="#222" stroke-width="1.6"/></svg>`;

/** Стол с рисунками: большой лист в середине, маленькие вокруг, карандаши. */
function stol() {
  const listok = ([k, x, y, w, ug]) => { const sc = SCENY[k]; const h = sc ? (w * 210) / 297 : w; const vnutri = sc ? `<svg x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" viewBox="0 0 297 210">${scena(sc, VSE, true)}</svg>` : `<svg x="${-w * 0.45}" y="${-w * 0.45}" width="${w * 0.9}" height="${w * 0.9}" viewBox="0 0 100 100">${gotovo(RISUNKI[k])}</svg>`; return `<g transform="translate(${x} ${y}) rotate(${ug})"><rect x="${-w / 2 + 2}" y="${-h / 2 + 3}" width="${w}" height="${h}" fill="#5b4a33" opacity=".22"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#fff"/>${vnutri}</g>`; };
  const karandash = (x, y, ug, c, dl = 92) => `<g transform="translate(${x} ${y}) rotate(${ug})"><rect x="2" y="2.500" width="${dl}" height="9" fill="#5b4a33" opacity=".2"/><path d="M0 0H${dl}V9H0Z" fill="${c}"/><path d="M0 3H${dl}V6H0Z" fill="#fff" opacity=".28"/><path d="M${dl} 0L${dl + 14} 4.500L${dl} 9Z" fill="#f3d3a4"/><path d="M${dl + 9.500} 3L${dl + 14} 4.500L${dl + 9.500} 6Z" fill="${c}"/><path d="M-7 0H0V9H-7Z" fill="#e9b7bf"/></g>`;
  return `<svg width="1200" height="800" viewBox="0 0 540 360"><rect width="540" height="360" fill="#ecd9b8"/><path d="M0 74H540M0 150H540M0 226H540M0 302H540" stroke="#dfc79d" stroke-width="1.500"/>${SEREDINA ? SEREDINA() : STOL.map(listok).join('')}${[[196, 330, -7, '#e0354a'], [322, 322, 5, '#4a86c8'], [322, 20, 7, '#6bb36b', 66]].map((q) => karandash(...q)).join('')}</svg>`;
}

const cards = {}; const jobs = [];
const nado = (id) => !only || only === id;
const list = (razdel, f, slova, alt, listy, kart, id) => {
  (cards[razdel] ??= []).push(card(f, slova, alt));
  if (nado(id)) jobs.push(async (pg) => { await writePdf(pg, `${DIR}${f}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${f}.webp`, kart()); });
};
mkdirSync(DIR, { recursive: true });
for (const [id, ris] of Object.entries(RISUNKI)) {
  if (!LISTY) list(id, `kak-narisovat-${id}`, 'Шаги и место для рисунка', `${ris.kak.replace(/: \d.*$/, ' легко')} поэтапно`, () => [listShagov(ris)], () => chetyre(ris), id);
  if (!LISTY) list(id, `obvedi-${id}`, 'Обведи и раскрась, 2 листа', `${ris.name}: обвести по пунктиру и раскрасить`, () => listyObvesti(ris), () => kontur(ris), id);
  if (!nado(id)) continue;
  jobs.push((pg) => { const { w, h, svg } = vseShagi(ris, LISTY ? 320 : 400); return writeScene(pg, `${DIR}kak-narisovat-${id}-poetapno.webp`, svg, w, h); });
  jobs.push((pg) => writeWebp(pg, `${DIR}risunok-${id}.webp`, gotovo(ris)));
}
for (const [id, sc] of Object.entries(SCENY)) {
  list(id, `risunok-${id}`, 'Цветной, А4', `${sc.alt}, цветной`, () => [listSceny(sc, VSE, true)], () => vKvadrat(sc, true), id);
  list(id, `risunok-${id}-raskraska`, 'Контур, раскрасить', `${sc.alt}, раскраска`, () => [listSceny(sc, VSE, false)], () => vKvadrat(sc, false), id);
  if (nado(id)) jobs.push((pg) => writeScene(pg, `${DIR}risunok-${id}-bolshoj.webp`, `<svg width="1188" height="840" viewBox="0 0 297 210">${scena(sc, VSE, true)}</svg>`, 1188, 840));
}
for (const [id, q] of Object.entries(DOP)) {
  list(id, `risunok-${id}`, q.slova, q.alt, q.listy, q.kart, id);
  if (nado(id)) jobs.push((pg) => { const { w, h, svg } = q.kartinka(); return writeScene(pg, `${DIR}risunok-${id}-bolshoj.webp`, svg, w, h); });
}
for (const [id, q] of Object.entries(LISTY ?? {})) list(q.razdel, `${PAPKA}-${id}`, q.slova, q.alt, q.listy, q.kart, id); // маленькие рисунки печатаются по девять на листе
if (nado('scena')) jobs.push((pg) => writeScene(pg, `${DIR}${PAPKA}.webp`, stol(), 1200, 800));
if (nado('json') || only in RISUNKI) writeFileSync(`${DIR}risunki.json`, JSON.stringify(Object.fromEntries(Object.entries(RISUNKI).map(([id, r]) => [id, dlyaEkrana(r)]))));
if (jobs.length) await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('рисунков', Object.keys(RISUNKI).length, 'карточек', Object.values(cards).flat().length, Object.values(RISUNKI).map((r) => s1(r.name)).join(', '));
