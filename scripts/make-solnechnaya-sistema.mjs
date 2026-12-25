// Страница «Солнечная система»: node scripts/make-solnechnaya-sistema.mjs [listy | vid | karty]; без слова — всё.
// listy — PDF, vid — картинки, karty — только карточки на странице.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { LISTY, SHAGI, svgGlavnaya, svgKarty } from './lib/nebo-listy.mjs';
import { run, writePdf, writeScene } from './lib/pechat.mjs';

const [, , tolko] = process.argv;
const nado = (chto) => !tolko || tolko === chto;
const PAPKA = 'site/shablony/solnechnaya-sistema/';
mkdirSync(PAPKA, { recursive: true });
const raskraskaId = (q) => q.id.replace('planeta-', 'raskraska-');
const imyaRaskraski = (q) => q.n.replace(', карточка', ', раскраска');
const lezha = (svg) => /height="210mm"/.test(svg);
const vid = (svg) => { const [w, h] = lezha(svg) ? [679, 480] : [480, 679]; return [svg.replace(/width="[\d.]+mm" height="[\d.]+mm"/, `width="${w}" height="${h}"`), w, h]; };

const vse = LISTY.flatMap((q) => [[q.id, q.n, q.listy], ...(q.raskraska ? [[raskraskaId(q), imyaRaskraski(q), q.raskraska]] : [])]);
await run([
  ...(nado('listy') ? vse.map(([id, n, f]) => (page) => writePdf(page, `${PAPKA}${id}.pdf`, n, f())) : []),
  ...(nado('vid') ? [
    ...vse.map(([id, , f]) => (page) => writeScene(page, `${PAPKA}${id}.webp`, ...vid(f()[0]))),
    ...Object.entries(SHAGI).flatMap(([k, a]) => a.map(([, , f], i) => (page) => writeScene(page, `${PAPKA}${k}-${i + 1}.webp`, f(), 640, 480))),
    (page) => writeScene(page, `${PAPKA}solnechnaya-sistema.webp`, svgGlavnaya(), 1200, 800),
    (page) => writeScene(page, `${PAPKA}karta-solnechnaya-sistema.webp`, svgKarty(), 480, 480),
  ] : []),
]);

/* ---------- Карточки ---------- */
const str = `${PAPKA}index.html`;
if (existsSync(str)) {
  const razdely = {};
  for (const q of LISTY) {
    const [, w, h] = vid(q.listy()[0]);
    (razdely[q.r] ??= []).push(`    <li id="${q.id}"><a href="${q.id}.pdf" download><img src="${q.id}.webp" width="${w}" height="${h}" alt="${q.n}: ${q.alt}" loading="lazy"><span>${q.t}</span></a>${q.raskraska ? `<a class="word" href="${raskraskaId(q)}.pdf" download>Раскраска</a>` : ''}</li>`);
  }
  writeFileSync(`${str}.tmp`, readFileSync(str, 'utf8').replace(/<!-- kletki:([\w-]+) -->[\s\S]*?<!-- \/kletki:\1 -->/g, (m, k) => { if (!razdely[k]) throw new Error(`нет раздела ${k}`); return `<!-- kletki:${k} -->\n  <ul class="pics tituly${k === 'plakat' ? ' shire' : ''}">\n${razdely[k].join('\n')}\n  </ul>\n  <!-- /kletki:${k} -->`; }));
  renameSync(`${str}.tmp`, str);
  console.log('карточек', LISTY.length);
}
