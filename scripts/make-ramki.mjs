// Рамки А4: PDF, прозрачный PNG и картинка карточки на каждую — стоя и лёжа, цветная и чёрно-белая. Плюс список рамок для редактора
// и карточки на страницах. node scripts/make-ramki.mjs [имена через запятую | karty] — «karty»: только список и карточки.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { CSS } from './lib/listy.mjs';
import { run, writePdf, writeScene } from './lib/pechat.mjs';
import { png8, razobrat } from './lib/png8.mjs';
import { RAMKI, ramka } from './lib/ramki.mjs';

const S = 'site/shablony/';
const D = `${S}ramki-a4/`;
const DPI = 200;
mkdirSync(D, { recursive: true });

// Список для браузера: n — имя, r — раздел, p — свободное место [слева, справа, сверху, снизу], c — цвет заголовка
writeFileSync('site/js/engine/ramki-spisok.js', `// Рамки А4 для редактора. Собирает scripts/make-ramki.mjs, руками не править.\nexport const RAMKI = {\n${Object.entries(RAMKI).map(([id, q]) => `  '${id}': ${JSON.stringify({ n: q.name, r: q.razdel, p: q.polya, c: q.cvet })},`).join('\n')}\n};\n`);
const { fayl } = await import('../site/js/engine/ramki.js');

const tolko = process.argv[2];
const jobs = [];
if (tolko !== 'karty') {
  for (const id of Object.keys(RAMKI).filter((k) => !tolko || tolko.split(',').includes(k))) {
    for (const [lezha, chb] of [[false, false], [true, false], [false, true], [true, true]]) {
      const f = D + fayl(id, { lezha, chb });
      const m = chb ? 'chb' : 'cvet';
      const [W, H] = lezha ? [297, 210] : [210, 297];
      const naEkran = (w, h, belyy) => ramka(id, m, lezha, belyy).replace(/width="[\d.]+mm" height="[\d.]+mm"/, `width="${w}" height="${h}" style="display:block"`);
      jobs.push(async (page) => {
        await writePdf(page, `${f}.pdf`, `Рамка А4: ${RAMKI[id].name.toLowerCase()}`, [ramka(id, m, lezha)]);
        await writeScene(page, `${f}.webp`, naEkran(W * 2, H * 2, true), W * 2, H * 2);
        const [w, h] = [W, H].map((x) => Math.round((x * DPI) / 25.4));
        await page.setViewportSize({ width: w, height: h });
        await page.setContent(`<style>${CSS}body{background:none}</style>${naEkran(w, h, false)}`);
        await page.evaluate(() => document.fonts.ready);
        writeFileSync(`${f}.png`, png8(razobrat(await page.screenshot({ omitBackground: true })), { cvetov: chb ? 16 : 256, dpi: DPI }));
      });
    }
  }
  await run(jobs);
}

/** Карточки разделов: три рамки веером, в средней — слова. */
const KARTY = {
  'ramki-a4': ['#ffd200', ['sviter', 'cvety', 'more'], 'Ваш|текст'],
  'novogodnie-ramki': ['#8cc9ee', ['elka', 'ded-moroz', 'koza'], 'С Новым|годом!'],
  'detskie-ramki': ['#f7b5d0', ['raduga', 'zveryata', 'igrushki'], 'Наша|группа'],
  'ramki-dlya-proekta': ['#7ac29a', ['kosmos', 'shkola', 'krasnaya-kniga'], 'Мой|проект'],
};
const listik = (id, x, y, a, k, slova = '') => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k}) translate(-105 -148.5)"><rect x="3" y="4" width="210" height="297" fill="#121212" opacity=".25"/>${ramka(id, 'cvet', false, true).replace(/width="[\d.]+mm" height="[\d.]+mm"/, 'width="210" height="297"')}<rect width="210" height="297" fill="none" stroke="#121212" stroke-width="1.6"/>${slova.split('|').map((t, i) => `<text x="105" y="${118 + i * 34}" style="font:700 31px PT;fill:${RAMKI[id].cvet}">${t}</text>`).join('')}</g>`;
if (tolko === 'karty') {
  await run(Object.entries(KARTY).map(([papka, [fon, [levo, seredina, pravo], slova]]) => (page) => writeScene(page, `${S}${papka}/karta-${papka}.webp`, `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="448" viewBox="0 0 300 210"><rect width="300" height="210" fill="${fon}"/>${listik(levo, 66, 112, -9, 0.58)}${listik(pravo, 234, 112, 9, 0.58)}${listik(seredina, 150, 105, 0, 0.66, slova)}</svg>`, 640, 448)));
}

/** Страница → { метка карточек: [рамки] }. В «lezha» и «chb» стоят сразу горизонтальные и чёрно-белые. */
const r = (razdel) => Object.keys(RAMKI).filter((k) => RAMKI[k].razdel === razdel);
export const STRANICY = {
  'ramki-a4': { 'novyy-god': r('novyy-god'), shkola: r('shkola'), detskie: r('detskie'), priroda: r('priroda'), prazdniki: r('prazdniki'), strogie: r('strogie'), lezha: ['cvety', 'zveryata', 'shkola', 'ugolki', 'more', 'den-rozhdeniya', 'elka', 'kosmos'], chb: ['karandashi', 'les', 'cvety', 'vyshivka', 'elka', 'zveryata', 'ugolki', 'raduga', 'more', 'snezhinki'] },
  'novogodnie-ramki': { 'novyy-god': r('novyy-god'), lezha: ['ded-moroz', 'koza', 'elka', 'domiki', 'mandariny', 'sviter', 'snegovik', 'rozhdestvo'], chb: ['koza', 'ded-moroz', 'elka', 'snegovik', 'domiki', 'snezhinki', 'sviter', 'shary', 'mandariny', 'ledenec'] },
  'detskie-ramki': { detskie: r('detskie'), sad: ['les', 'more', 'ferma', 'polevye', 'listya', 'osen', 'karandashi', 'semya', 'den-rozhdeniya', 'goroh'], lezha: ['zveryata', 'raduga', 'igrushki', 'skazka', 'doroga', 'ferma', 'sladosti', 'sport'], chb: ['zveryata', 'igrushki', 'sladosti', 'raduga', 'skazka', 'les', 'doroga', 'ferma', 'more', 'den-rozhdeniya'] },
  'ramki-dlya-proekta': { shkola: r('shkola'), priroda: r('priroda'), strana: ['trikolor', 'vyshivka', 'gzhel', '9-maya', '23-fevralya', 'semya', 'maslenica', 'muzyka', 'sport', 'doroga'], strogie: ['dvoynaya', 'ugolki', 'zoloto', 'polosy', 'kletochka'], lezha: ['shkola', 'krasnaya-kniga', 'kosmos', 'matematika', 'les', 'dvoynaya', 'istoriya', 'puteshestvie'], chb: ['krasnaya-kniga', 'shkola', 'knigi', 'istoriya', 'kosmos', 'more', 'les', 'matematika', 'puteshestvie', 'vyshivka'] },
};
const karta = (papka, id, vid = {}) => {
  const f = `${papka === 'ramki-a4' ? '' : '../ramki-a4/'}${fayl(id, vid)}`;
  const [w, h] = vid.lezha ? [594, 420] : [420, 594];
  const kakaya = vid.lezha ? 'горизонтальная рамка А4' : vid.chb ? 'чёрно-белая рамка А4' : 'рамка А4';
  return `    <li data-ramka="${id}"${vid.lezha ? ' data-lezha' : ''}${vid.chb ? ' data-chb' : ''}><a href="${f}.pdf" download><img src="${f}.webp" width="${w}" height="${h}" alt="${RAMKI[id].name}: ${kakaya} для текста, ${RAMKI[id].alt}" loading="lazy"><span>${RAMKI[id].name}</span></a><p class="fayly"><a href="${f}.png" download>PNG</a><button type="button" data-word>Word</button><button type="button" data-vpisat>Вписать текст</button></p></li>`;
};
for (const [papka, gruppy] of Object.entries(STRANICY)) {
  const file = `${S}${papka}/index.html`;
  let html;
  try { html = readFileSync(file, 'utf8'); } catch { console.log('страницы ещё нет:', papka); continue; }
  html = html.replace(/<!-- kletki:([\w-]+) -->[\s\S]*?<!-- \/kletki:\1 -->/g, (m, k) => (gruppy[k] ? `<!-- kletki:${k} -->\n  <ul class="pics ramki${k === 'lezha' ? ' shire' : ''}">\n${gruppy[k].map((id) => karta(papka, id, { lezha: k === 'lezha', chb: k === 'chb' })).join('\n')}\n  </ul>\n  <!-- /kletki:${k} -->` : m));
  writeFileSync(`${file}.tmp`, html);
  renameSync(`${file}.tmp`, file);
  console.log('страница', papka, Object.values(gruppy).flat().length, 'карточек');
}
