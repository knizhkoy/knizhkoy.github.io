// Страницы «Кроссворды» и «Составить кроссворд»: node scripts/make-krossvordy.mjs [json | listy | vid | karty]; без слова — всё.
// json — слова и вопросы для браузера, listy — PDF, vid — картинки, karty — только карточки на странице.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { listyPdf } from '../site/js/engine/list-pdf.js';
import { otvety } from '../site/js/engine/krossvord-list.js';
import { nazvanie, SHAGI, svgGlavnaya, svgKarty, svgKlyucha, svgShaga, svgSostavitelya, VSE, zadanie } from './lib/krossvordy-listy.mjs';
import { run, writeScene } from './lib/pechat.mjs';
import { svgLista } from './lib/rebusy-listy.mjs';

const [, , tolko] = process.argv;
const nado = (chto) => !tolko || tolko === chto;
const [KROSS, SVOY] = ['site/shablony/krossvordy/', 'site/shablony/sostavit-krossvord/'];
for (const d of [KROSS, SVOY]) mkdirSync(d, { recursive: true });

if (nado('json')) {
  const t = JSON.stringify(Object.fromEntries(VSE.map((q) => [q.id, { t: q.tema, ...(q.kartinki ? { r: 1 } : {}), s: q.slova.map(([slovo, vopros]) => (vopros ? [slovo, vopros] : [slovo])) }])));
  writeFileSync(`${KROSS}krossvordy.json`, t);
  console.log('krossvordy.json', Math.round(t.length / 1024), 'тыс. знаков');
}
if (nado('listy')) {
  const shrifty = ['Regular', 'Bold'].map((n) => new Uint8Array(readFileSync(`site/fonts/PTSans-${n}.ttf`)));
  let ves = 0;
  for (const t of VSE) { const b = await listyPdf([zadanie(t), otvety(t.k, { nazvanie: nazvanie(t) })], shrifty, `${nazvanie(t)} с ответами`); writeFileSync(`${KROSS}krossvord-${t.id}.pdf`, b); ves += b.length; }
  console.log('PDF', VSE.length, 'штук', Math.round(ves / 1024), 'КБ');
}
if (nado('vid')) await run([
  ...VSE.map((t) => (page) => writeScene(page, `${KROSS}krossvord-${t.id}.webp`, svgLista(zadanie(t)), 480, 679)),
  ...SHAGI.map((q) => (page) => writeScene(page, `${SVOY}shag-${q.id}.webp`, svgShaga(q), 640, 480)),
  (page) => writeScene(page, `${KROSS}krossvordy.webp`, svgGlavnaya(), 1200, 800),
  (page) => writeScene(page, `${KROSS}karta-krossvordy.webp`, svgKarty('#ffd34d', true), 480, 480),
  (page) => writeScene(page, `${SVOY}sostavit-krossvord.webp`, svgSostavitelya(), 1200, 800),
  (page) => writeScene(page, `${SVOY}karta-sostavit-krossvord.webp`, svgKarty('#a9d5f2', false), 480, 480),
  (page) => writeScene(page, `${SVOY}klyuchevoe-slovo.webp`, svgKlyucha(), 1200, 700),
]);

/* ---------- Карточки ---------- */
const str = `${KROSS}index.html`;
if (existsSync(str)) {
  const razdely = {};
  for (const t of VSE) (razdely[t.razdel] ??= []).push(`    <li id="krossvord-${t.id}"><a href="krossvord-${t.id}.pdf" download><img src="krossvord-${t.id}.webp" width="480" height="679" alt="${nazvanie(t)}, ${t.komu}: ${t.kartinki ? 'вместо вопросов картинки' : `${t.slova.length} слов с вопросами`}" loading="lazy"><span>${t.tema}, ${t.komu}</span></a><a class="word" href="#onlayn" data-igra="${t.id}">На экране</a></li>`);
  writeFileSync(`${str}.tmp`, readFileSync(str, 'utf8').replace(/<!-- kletki:([\w-]+) -->[\s\S]*?<!-- \/kletki:\1 -->/g, (m, k) => { if (!razdely[k]) throw new Error(`нет раздела ${k}`); return `<!-- kletki:${k} -->\n  <ul class="pics tituly">\n${razdely[k].join('\n')}\n  </ul>\n  <!-- /kletki:${k} -->`; }));
  renameSync(`${str}.tmp`, str);
  console.log('карточек', VSE.length);
}
