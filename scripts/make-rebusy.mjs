// Страницы «Ребусы» и «Генератор ребусов»: node scripts/make-rebusy.mjs [json | listy | vid | karty]; без слова — всё.
// json — картинки и готовые ребусы для браузера, listy — PDF, vid — картинки карточек, karty — только карточки на странице.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { run } from './lib/pechat.mjs';

const [, , tolko] = process.argv;
const nado = (chto) => !tolko || tolko === chto;
const [REBUSY, GENERATOR] = ['site/shablony/rebusy/', 'site/shablony/generator-rebusov/'];
for (const d of [REBUSY, GENERATOR]) mkdirSync(d, { recursive: true });
const kb = (t) => `${Math.round(t.length / 1024)} КБ`;

if (nado('json')) {
  const { RISUNKI } = await import('./lib/rebus-kartinki.mjs');
  let kraya;
  await run([async (page) => {
    kraya = await page.evaluate((vse) => {
      const svg = document.body.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'svg'));
      return Object.fromEntries(Object.entries(vse).map(([slovo, chasti]) => {
        const x = chasti.flatMap((q) => { const p = svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path')); p.setAttribute('d', q.d); const b = p.getBBox(); return [b.x, b.x + b.width]; });
        return [slovo, [Math.floor(Math.min(...x) - 1), Math.ceil(Math.max(...x) + 1)]];
      }));
    }, RISUNKI);
  }]);
  const t = JSON.stringify(Object.fromEntries(Object.entries(RISUNKI).map(([slovo, ch]) => [slovo, { x: kraya[slovo], ch }])));
  writeFileSync(`${GENERATOR}kartinki.json`, t);
  console.log('kartinki.json', Object.keys(RISUNKI).length, 'картинок', kb(t));
}

const { readFileSync, renameSync } = await import('node:fs');
const { LISTY, zagolovok } = await import('./lib/rebusy.mjs');
const { listy, otvety } = await import('../site/js/engine/rebus-list.js');
const { R, pamyatka, PRAVILA, svgGeneratora, svgKarty, svgLista, svgNoty, svgPravila } = await import('./lib/rebusy-listy.mjs');
const { writeScene } = await import('./lib/pechat.mjs');

/** Раздел игры: листы одной темы вместе. */
export const gruppa = (id) => (id.startsWith('hitrye') ? 'hitrye' : id.replace(/-\d+$/, ''));
if (nado('json')) {
  const vse = {};
  for (const l of LISTY) (vse[gruppa(l.id)] ??= []).push(...l.rebusy.map(({ slovo, z }) => [slovo, z]));
  const t = JSON.stringify(vse);
  writeFileSync(`${REBUSY}rebusy.json`, t);
  console.log('rebusy.json', kb(t));
}

const zadanie = (l, cvetno) => listy(l.rebusy, R, { nazvanie: zagolovok(l), cvetno })[0];
if (nado('listy')) {
  const { rebusPdf } = await import('../site/js/engine/rebus-pdf.js');
  const shrifty = ['Regular', 'Bold'].map((n) => new Uint8Array(readFileSync(`site/fonts/PTSans-${n}.ttf`)));
  let ves = 0;
  const pishi = async (f, vse, nazvanie) => { const b = await rebusPdf(vse, shrifty, nazvanie); writeFileSync(`${REBUSY}${f}.pdf`, b); ves += b.length; };
  for (const l of LISTY) for (const cvetno of [true, false]) await pishi(`rebusy-${l.id}${cvetno ? '' : '-chb'}`, [zadanie(l, cvetno), otvety(l.rebusy, R, { nazvanie: zagolovok(l), cvetno })[0]], `${zagolovok(l)}${cvetno ? '' : ', чёрно-белые'}`);
  for (const cvetno of [true, false]) await pishi(`kak-razgadyvat-rebusy${cvetno ? '' : '-chb'}`, [pamyatka(cvetno)], 'Как разгадывать ребусы: памятка');
  console.log('PDF', LISTY.length * 2 + 2, 'штук', Math.round(ves / 1024), 'КБ');
}
if (nado('vid')) {
  const { karandash, listok, stol } = await import('./lib/stol.mjs');
  const naStole = (id, x, y, w, ug, cvetno = true) => { const h = (w * 297) / 210; const l = LISTY.find((q) => q.id === id); return listok(x, y, w, h, ug, `<g transform="translate(${-w / 2} ${-h / 2})">${svgLista(zadanie(l, cvetno), w, h)}</g><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="none" stroke="#8a7a5c" stroke-width=".5"/>`); };
  const KARANDASHI = [[16, 338, -6, '#e0354a'], [200, 344, 3, '#4a86c8'], [402, 340, -5, '#6bb36b']];
  await run([
    ...LISTY.map((l) => (page) => writeScene(page, `${REBUSY}rebusy-${l.id}.webp`, svgLista(zadanie(l, true)), 480, 679)),
    (page) => writeScene(page, `${REBUSY}kak-razgadyvat-rebusy.webp`, svgLista(pamyatka()), 480, 679),
    ...PRAVILA.map((p) => (page) => writeScene(page, `${REBUSY}pravilo-${p.id}.webp`, svgPravila(p), 640, 360)),
    (page) => writeScene(page, `${REBUSY}rebusy.webp`, stol(naStole('5-6-let-1', 98, 172, 190, -5) + naStole('hitrye-perevyortyshi', 442, 174, 190, 5) + naStole('novyy-god-1', 270, 168, 204, 0) + KARANDASHI.map((q) => karandash(...q)).join('')), 1200, 800),
    (page) => writeScene(page, `${REBUSY}karta-rebusy.webp`, svgKarty(["рак 'сушка", 'дом +ик'], '#ffd34d'), 480, 480),
    (page) => writeScene(page, `${GENERATOR}generator-rebusov.webp`, svgGeneratora('снегурочка', "+сне 'огурец'' 'бочка"), 1200, 800),
    (page) => writeScene(page, `${REBUSY}noty.webp`, svgNoty(), 1200, 300),
    (page) => writeScene(page, `${GENERATOR}karta-generator-rebusov.webp`, svgGeneratora('горка', "гора' +ка", [480, 480]), 480, 480),
  ]);
}

/* ---------- Карточки ---------- */
/** Под каким заголовком на странице лежит лист. */
const zagolovkom = ({ id, razdel }) => (razdel === 'klassy' ? gruppa(id) : /^(matematika|cifry)/.test(id) ? 'matematika' : /^(russkiy|informatika|novyy-god)/.test(id) ? gruppa(id) : razdel);
const str = `${REBUSY}index.html`;
if (existsSync(str)) {
  const karta = (f, podpis, alt) => `    <li><a href="${f}.pdf" download><img src="${f}.webp" width="480" height="679" alt="${alt}" loading="lazy"><span>${podpis}</span></a><a class="word" href="${f}-chb.pdf" download>Чёрно-белый</a></li>`;
  const razdely = { pamyatka: [karta('kak-razgadyvat-rebusy', 'Памятка: правила и ноты', 'Памятка «Как разгадывать ребусы»: девять правил с примерами и ноты')] };
  for (const l of LISTY) (razdely[zagolovkom(l)] ??= []).push(karta(`rebusy-${l.id}`, l.n, `${zagolovok(l)}${{ 1: ', первый лист', 2: ', второй лист', 3: ', третий лист', 4: ', четвёртый лист' }[l.n.match(/, лист (\d+)$/)?.[1]] ?? ''}: ${l.rebusy.length === 4 ? 'четыре ребуса' : 'шесть ребусов'} в картинках`));
  writeFileSync(`${str}.tmp`, readFileSync(str, 'utf8').replace(/<!-- kletki:([\w-]+) -->[\s\S]*?<!-- \/kletki:\1 -->/g, (m, k) => (razdely[k] ? `<!-- kletki:${k} -->\n  <ul class="pics tituly">\n${razdely[k].join('\n')}\n  </ul>\n  <!-- /kletki:${k} -->` : m)));
  renameSync(`${str}.tmp`, str);
  console.log('карточек', Object.values(razdely).flat().length);
}
