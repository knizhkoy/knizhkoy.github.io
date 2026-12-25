// Страница «Русский алфавит»: node scripts/make-alfavit.mjs [json | listy | vid | karty]; без слова — всё.
// json — картинки для экрана, listy — PDF, vid — картинки страницы, karty — только карточки на странице.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { KARTINKI, LISTY, svgGlavnaya, svgKarty } from './lib/alfavit-listy.mjs';
import { run, writePdf, writeScene } from './lib/pechat.mjs';

const [, , tolko] = process.argv;
const nado = (chto) => !tolko || tolko === chto;
const PAPKA = 'site/shablony/alfavit/';
mkdirSync(PAPKA, { recursive: true });
const vtoroy = (q) => [`${q.id}-chb`, `${q.n}: ${q.slovo.toLowerCase()}`, q.raskraska];
const lezha = (svg) => /height="210mm"/.test(svg);
const vid = (svg) => { const [w, h] = lezha(svg) ? [679, 480] : [480, 679]; return [svg.replace(/width="[\d.]+mm" height="[\d.]+mm"/, `width="${w}" height="${h}"`), w, h]; };

if (nado('json')) writeFileSync(`${PAPKA}kartinki.json`, JSON.stringify(KARTINKI));
const pdf = LISTY.flatMap((q) => [[q.id, q.n, q.listy], ...(q.raskraska ? [vtoroy(q)] : [])]);
await run([
  ...(nado('listy') ? pdf.map(([id, n, f]) => (page) => writePdf(page, `${PAPKA}${id}.pdf`, n, f())) : []),
  ...(nado('vid') ? [
    ...LISTY.map((q) => (page) => writeScene(page, `${PAPKA}${q.id}.webp`, ...vid(q.listy()[0]))),
    (page) => writeScene(page, `${PAPKA}alfavit.webp`, svgGlavnaya(), 1200, 800),
    (page) => writeScene(page, `${PAPKA}karta-alfavit.webp`, svgKarty(), 480, 480),
  ] : []),
]);

/* ---------- Карточки ---------- */
const str = `${PAPKA}index.html`;
if (existsSync(str)) {
  const razdely = {};
  for (const q of LISTY) {
    const [, w, h] = vid(q.listy()[0]);
    (razdely[q.r] ??= []).push(`    <li id="${q.id}"><a href="${q.id}.pdf" download><img src="${q.id}.webp" width="${w}" height="${h}" alt="${q.n}: ${q.alt}" loading="lazy"><span>${q.t}</span></a>${q.raskraska ? `<a class="word" href="${q.id}-chb.pdf" download>${q.slovo}</a>` : ''}</li>`);
  }
  writeFileSync(`${str}.tmp`, readFileSync(str, 'utf8').replace(/<!-- kletki:([\w-]+) -->[\s\S]*?<!-- \/kletki:\1 -->/g, (m, k) => { if (!razdely[k]) throw new Error(`нет раздела ${k}`); return `<!-- kletki:${k} -->\n  <ul class="pics tituly">\n${razdely[k].join('\n')}\n  </ul>\n  <!-- /kletki:${k} -->`; }));
  renameSync(`${str}.tmp`, str);
  console.log('карточек', LISTY.length);
}
