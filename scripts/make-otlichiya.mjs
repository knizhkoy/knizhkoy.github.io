// Страница «Найди отличия»: node scripts/make-otlichiya.mjs [json | listy | vid | karty] [имя пары]; без слов — всё.
// json — места отличий для игры, listy — PDF, vid — картинки карточек и мелкие, karty — только карточки на странице.
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { est, list, otlichiy, otvet, PAPKA, PARY, SVOI, svgGlavnaya, svgKarty, svoyo, webp } from './lib/otlichiya-listy.mjs';
import { run, writePdf, writeScene } from './lib/pechat.mjs';

const [, , tolko, odna] = process.argv;
const nado = (chto) => !tolko || tolko === chto;
const pary = PARY.filter((q) => est(q) && (!odna || q.id === odna));

if (nado('json')) writeFileSync(`${PAPKA}otlichiya.json`, JSON.stringify(Object.fromEntries(PARY.filter(est).map((q) => [q.id, { n: q.n, r: q.r, o: q.otl.map((o) => [o.t, o.m, ...(o.eshche ?? [])]) }]))));

/** WebP в JPEG нужной ширины: браузер кладёт JPEG в PDF как есть, а WebP распаковывает в тяжёлые точки. */
const sdelat = async (vse) => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage();
  const gotovo = {};
  for (const [id, w] of vse) gotovo[`${id}/${w}`] = await p.evaluate(async ([s, shir]) => { const i = new Image(); i.src = s; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: shir, height: (shir * 3) / 4 }); c.getContext('2d').drawImage(i, 0, 0, shir, (shir * 3) / 4); return c.toDataURL('image/jpeg', shir > 900 ? 0.8 : 0.72); }, [webp(id), w]);
  await b.close();
  return (id, w) => gotovo[`${id}/${w}`] ?? (() => { throw new Error(`нет ${id} ${w}`); })();
};
if (nado('listy')) {
  const kart = await sdelat(pary.flatMap((q) => [[q.id, 1152], [`${q.id}-2`, 1152], [`${q.id}-2`, 800]]));
  await run([
    ...pary.map((q) => (page) => writePdf(page, `${PAPKA}otlichiya-${q.id}.pdf`, `Найди ${otlichiy(q.otl.length)}: ${q.n.toLowerCase()}`, [list(q, kart), otvet(q, kart)])),
    ...(odna ? [] : SVOI.filter(est).map((q) => (page) => writePdf(page, `${PAPKA}pridumay-${q.id}.pdf`, `Придумай отличия сам: ${q.n.toLowerCase()}`, [svoyo(q.id, kart)]))),
  ]);
}
const list480 = (svg) => svg.replace(/width="[\d.]+mm" height="[\d.]+mm"/, 'width="480" height="679"');
if (nado('vid')) await run([
  ...pary.map((q) => (page) => writeScene(page, `${PAPKA}otlichiya-${q.id}.webp`, list480(list(q, webp)), 480, 679)),
  ...pary.map((q) => (page) => writeScene(page, `${PAPKA}mini-${q.id}.webp`, `<svg width="200" height="150" viewBox="0 0 200 150"><image href="${webp(q.id)}" width="200" height="150"/></svg>`, 200, 150)),
  ...(odna ? [] : [
    ...SVOI.filter(est).map((q) => (page) => writeScene(page, `${PAPKA}pridumay-${q.id}.webp`, list480(svoyo(q.id, webp)), 480, 679)),
    (page) => writeScene(page, `${PAPKA}naydi-otlichiya.webp`, svgGlavnaya(), 1200, 800),
    (page) => writeScene(page, `${PAPKA}karta-naydi-otlichiya.webp`, svgKarty(), 480, 480),
  ]),
]);

/* ---------- Карточки ---------- */
const str = `${PAPKA}index.html`;
if (existsSync(str)) {
  const razdely = {};
  const karta = (f, alt, t) => `    <li id="${f}"><a href="${f}.pdf" download><img src="${f}.webp" width="480" height="679" alt="${alt}" loading="lazy"><span>${t}</span></a>`;
  for (const q of PARY.filter(est)) (razdely[q.r] ??= []).push(`${karta(`otlichiya-${q.id}`, `Найди отличия: ${q.n.toLowerCase()}, две картинки одна под другой`, `${q.n}, ${otlichiy(q.otl.length)}`)}<button class="word" type="button" data-igrat="${q.id}">Играть на экране</button></li>`);
  for (const q of SVOI.filter(est)) (razdely.svoi ??= []).push(`${karta(`pridumay-${q.id}`, `Придумай отличия сам: ${q.n.toLowerCase()}, две одинаковые картинки`, `Придумай сам: ${q.n.toLowerCase()}`)}</li>`);
  writeFileSync(`${str}.tmp`, readFileSync(str, 'utf8').replace(/<!-- kletki:([\w-]+) -->[\s\S]*?<!-- \/kletki:\1 -->/g, (m, k) => { if (!razdely[k]) throw new Error(`нет раздела ${k}`); return `<!-- kletki:${k} -->\n  <ul class="pics tituly">\n${razdely[k].join('\n')}\n  </ul>\n  <!-- /kletki:${k} -->`; }));
  renameSync(`${str}.tmp`, str);
  console.log('пар', PARY.filter(est).length, 'из', PARY.length);
}
