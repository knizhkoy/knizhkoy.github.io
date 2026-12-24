// Картинки, карточки и игры по теме недели: node scripts/make-karty.mjs <professii|pticy|zabavy|sport> [что сделать] (нужен Edge)
// Что сделать: kartinki — крупные картинки по одной, nabory — карточки и игры, karty — только карточки на странице, имя файла набора — только он; без слова — всё.
import { mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import * as S from './lib/karty.mjs';
import { run, writePdf, writeScene } from './lib/pechat.mjs';

const [, , imya, tolko] = process.argv;
const K = await import(`./lib/karty-${imya}.mjs`);
const { FAYL, KARTY, TEMA } = K;
const DIR = `site/shablony/${K.PAPKA}/`;
const nado = (chto) => !tolko || tolko === chto;
mkdirSync(DIR, { recursive: true });
const ids = KARTY.map((q) => q.id);
const NABORY = S.nabory(K);

/** Листы стоя и лёжа в одном файле. */
async function pdf(page, file, title, gruppy) {
  if (gruppy.length === 1) return writePdf(page, file, title, gruppy[0]);
  const doc = await PDFDocument.create();
  doc.setTitle(title);
  for (const [i, listy] of gruppy.entries()) {
    const tmp = `${file}.${i}.tmp`;
    await writePdf(page, tmp, title, listy);
    const chast = await PDFDocument.load(readFileSync(tmp));
    for (const p of await doc.copyPages(chast, chast.getPageIndices())) doc.addPage(p);
    unlinkSync(tmp);
  }
  writeFileSync(file, await doc.save());
}
/** Три листа веером. */
function veer(listy, fon, pokazat = [1, 0, 2]) {
  const vid = listy.length < 3 ? listy : pokazat.map((i) => listy[i]);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="448" viewBox="0 0 400 280"><rect width="400" height="280" fill="${fon}"/>${vid.map((l, i) => {
    const [, a, b] = l.match(/width="([\d.]+)mm" height="([\d.]+)mm"/).map(Number); const lezha = a > b; const para = vid.length === 2 && lezha; const w = para ? 232 : vid.length === 1 && lezha ? 330 : vid.length < 3 ? 176 : lezha ? 214 : 158; const h = (w * b) / a; const k = i - (vid.length - 1) / 2;
    return `<g transform="translate(${200 + k * (para ? 116 : lezha ? 74 : 92)} ${140 + k * (para ? 84 : lezha ? 42 : 0) + k * k * 5}) rotate(${k * (lezha ? 4 : 6)})"><rect x="${-w / 2 + 2}" y="${-h / 2 + 3}" width="${w}" height="${h}" opacity=".2"/><g transform="translate(${-w / 2} ${-h / 2})">${l.replace(/class="sheet" width="[\d.]+mm" height="[\d.]+mm"/, `width="${w}" height="${h}"`)}</g><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="none" stroke="#777" stroke-width=".6"/></g>`;
  }).join('')}</svg>`;
}
const podpis = (id) => KARTY.find((q) => q.id === id).name;
const raboty = [];
if (nado('kartinki')) {
  for (const id of ids) {
    for (const m of [true, false]) raboty.push((page) => writePdf(page, `${DIR}kartinka-${id}${m ? '' : '-raskraska'}.pdf`, `${podpis(id)}${m ? '' : ', раскраска'}`, [S.krupno(K, id, m)]));
    raboty.push((page) => writeScene(page, `${DIR}kartinka-${id}.webp`, S.krupno(K, id, true).replace(/width="297mm" height="210mm"/, 'width="480" height="339"'), 480, 339));
  }
  for (const m of [true, false]) raboty.push((page) => writePdf(page, `${DIR}kartinki-${FAYL}${m ? '' : '-raskraska'}.pdf`, `Картинки «${TEMA}»${m ? '' : ', раскраска'}`, ids.map((id) => S.krupno(K, id, m))));
}
if (nado('nabory') || NABORY.some(([f]) => f === tolko)) {
  for (const [f, name, , sdelat, fon, drugie, pokazat] of NABORY) {
    if (tolko && tolko !== 'nabory' && tolko !== f) continue;
    raboty.push((page) => pdf(page, `${DIR}${f}.pdf`, `${TEMA}: ${name}`, sdelat(true)));
    raboty.push((page) => writeScene(page, `${DIR}${f}.webp`, veer(sdelat(true).flat(), fon, pokazat), 640, 448));
    for (const [konec, slova, listy] of drugie) raboty.push((page) => pdf(page, `${DIR}${f}${konec}.pdf`, `${TEMA}: ${name}, ${slova.toLowerCase()}`, listy()));
  }
  if (!tolko || tolko === 'nabory') for (const m of [true, false]) raboty.push(async (page) => {
    const kn = S.knizhka(K, m); const f = `${DIR}knizhka-malyshka-${FAYL}${m ? '' : '-raskraska'}`;
    await writePdf(page, `${f}.tmp`, TEMA, kn.sheets);
    writeFileSync(`${f}.pdf`, await kn.pdf(readFileSync(`${f}.tmp`)));
    unlinkSync(`${f}.tmp`);
    if (m) await writeScene(page, `${f}.webp`, `<div style="width:640px;height:448px;background:#8fd0c4;display:flex;align-items:center;justify-content:center">${kn.show(kn.sheets)}</div>`, 640, 448);
  });
}
if (raboty.length) await run(raboty);

// ——— карточки на странице
const li = (f, w, h, alt, name, drugie) => `    <li><a href="${f}.pdf" download><img src="${f}.webp" width="${w}" height="${h}" alt="${alt}" loading="lazy"><span>${name}</span></a>${drugie.map(([konec, slova]) => `<a class="word" href="${f}${konec}.pdf" download>${slova}</a>`).join('')}</li>`;
const cards = {
  kartinki: KARTY.map((q) => li(`kartinka-${q.id}`, 480, 339, K.altKartinki(q), q.name, [['-raskraska', 'Раскраска']])),
  igry: [...NABORY.map(([f, name, alt, , , drugie]) => li(f, 640, 448, alt, name, drugie)), li(`knizhka-malyshka-${FAYL}`, 640, 448, `Книжка-малышка «${TEMA}»: 8 страниц из одного листа`, 'Книжка-малышка из одного листа', [['-raskraska', 'Раскраска']])],
};
const str = `${DIR}index.html`;
writeFileSync(`${str}.tmp`, readFileSync(str, 'utf8').replace(/<!-- kletki:([\w-]+) -->[\s\S]*?<!-- \/kletki:\1 -->/g, (m, k) => (cards[k] ? `<!-- kletki:${k} -->\n  <ul class="pics tituly shire">\n${cards[k].join('\n')}\n  </ul>\n  <!-- /kletki:${k} -->` : m)));
renameSync(`${str}.tmp`, str);
