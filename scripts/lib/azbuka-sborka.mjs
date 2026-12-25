// Сборка страницы с алфавитом: картинки для экрана, PDF, картинки листов и карточки между метками <!-- kletki:раздел -->.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { run, writePdf, writeScene } from './pechat.mjs';

const lezha = (svg) => /height="210mm"/.test(svg);
const vid = (svg) => { const [w, h] = lezha(svg) ? [679, 480] : [480, 679]; return [svg.replace(/width="[\d.]+mm" height="[\d.]+mm"/, `width="${w}" height="${h}"`), w, h]; };

/** papka — папка страницы, tolko — json | listy | vid | karty или ничего, imya — имя главной картинки. */
export async function sobrat(papka, imya, tolko, { KARTINKI, LISTY, svgGlavnaya, svgKarty }) {
  const nado = (chto) => !tolko || tolko === chto;
  const P = `site/shablony/${papka}/`;
  mkdirSync(P, { recursive: true });
  if (KARTINKI && nado('json')) writeFileSync(`${P}kartinki.json`, JSON.stringify(KARTINKI));
  const pdf = LISTY.flatMap((q) => [[q.id, q.n, q.listy], ...(q.raskraska ? [[`${q.id}-chb`, `${q.n}: ${q.slovo.toLowerCase()}`, q.raskraska]] : [])]);
  await run([
    ...(nado('listy') ? pdf.map(([id, n, f]) => (page) => writePdf(page, `${P}${id}.pdf`, n, f())) : []),
    ...(nado('vid') ? [
      ...LISTY.map((q) => (page) => writeScene(page, `${P}${q.id}.webp`, ...vid(q.listy()[0]))),
      (page) => writeScene(page, `${P}${imya}.webp`, svgGlavnaya(), 1200, 800),
      (page) => writeScene(page, `${P}karta-${papka}.webp`, svgKarty(), 480, 480),
    ] : []),
  ]);
  const str = `${P}index.html`;
  if (!existsSync(str)) return;
  const razdely = {};
  for (const q of LISTY) {
    const [, w, h] = vid(q.listy()[0]);
    (razdely[q.r] ??= []).push(`    <li id="${q.id}"><a href="${q.id}.pdf" download><img src="${q.id}.webp" width="${w}" height="${h}" alt="${q.n}: ${q.alt}" loading="lazy"><span>${q.t}</span></a>${q.raskraska ? `<a class="word" href="${q.id}-chb.pdf" download>${q.slovo}</a>` : ''}</li>`);
  }
  writeFileSync(`${str}.tmp`, readFileSync(str, 'utf8').replace(/<!-- kletki:([\w-]+) -->[\s\S]*?<!-- \/kletki:\1 -->/g, (m, k) => { if (!razdely[k]) throw new Error(`нет раздела ${k}`); return `<!-- kletki:${k} -->\n  <ul class="pics tituly">\n${razdely[k].join('\n')}\n  </ul>\n  <!-- /kletki:${k} -->`; }));
  renameSync(`${str}.tmp`, str);
  console.log('карточек', LISTY.length);
}
