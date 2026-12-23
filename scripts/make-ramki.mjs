// Рамки А4: PDF, прозрачный PNG и картинка карточки на каждую — стоя и лёжа, цветная и чёрно-белая. Плюс список рамок для редактора
// и карточки на страницах. node scripts/make-ramki.mjs [имена через запятую | pdf | karty | foto] — «karty»: только список и карточки,
// «pdf»: только PDF всех рамок, «foto»: ещё и карточки страницы «Фото в рамку» со снимками из scripts/risunki/foto (их нарисовала нейросеть).
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { CSS } from './lib/listy.mjs';
import { run, writePdf, writeScene } from './lib/pechat.mjs';
import { png8, razobrat } from './lib/png8.mjs';
import { FOTO, RAMKI, ramka } from './lib/ramki.mjs';

const S = 'site/shablony/';
const D = `${S}ramki-a4/`;
const DPI = 200;
mkdirSync(D, { recursive: true });

// Список для браузера: n — имя, r — раздел, p — свободное место [слева, справа, сверху, снизу], c — цвет заголовка, f — окно для фото стоя и лёжа
writeFileSync('site/js/engine/ramki-spisok.js', `// Рамки А4 для редактора. Собирает scripts/make-ramki.mjs, руками не править.\nexport const RAMKI = {\n${Object.entries(RAMKI).map(([id, q]) => `  '${id}': ${JSON.stringify({ n: q.name, r: q.razdel, p: q.polya, c: q.cvet, f: FOTO[id] })},`).join('\n')}\n};\n`);
const { fayl } = await import('../site/js/engine/ramki.js');

const tolko = process.argv[2];
const jobs = [];
if (tolko !== 'karty' && tolko !== 'foto') {
  for (const id of Object.keys(RAMKI).filter((k) => !tolko || tolko === 'pdf' || tolko.split(',').includes(k))) {
    for (const [lezha, chb] of [[false, false], [true, false], [false, true], [true, true]]) {
      const f = D + fayl(id, { lezha, chb });
      const m = chb ? 'chb' : 'cvet';
      const [W, H] = lezha ? [297, 210] : [210, 297];
      const naEkran = (w, h, belyy) => ramka(id, m, lezha, belyy).replace(/width="[\d.]+mm" height="[\d.]+mm"/, `width="${w}" height="${h}" style="display:block"`);
      jobs.push(async (page) => {
        await writePdf(page, `${f}.pdf`, `Рамка А4: ${RAMKI[id].name.toLowerCase()}`, [`<style>body{background:none}</style>${ramka(id, m, lezha)}`]); // без белой подложки: под рамку кладут снимок
        if (tolko === 'pdf') return;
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

/** Какой снимок в какой рамке на странице «Фото в рамку»; лёжа — свои. */
const SNIMKI = {
  s: {
    elka: 'shchenok', girlyanda: 'zhenshchina', snezhinki: 'kot-zimoy', 'ded-moroz': 'kot-zimoy', koza: 'shchenok', snegovik: 'derevnya', ledenec: 'shchenok', shary: 'zhenshchina', zima: 'kot-zimoy', mandariny: 'shchenok', sviter: 'para', domiki: 'derevnya', 'zolotye-snezhinki': 'zhenshchina', rozhdestvo: 'derevnya',
    'den-rozhdeniya': 'sobaka-tort', '23-fevralya': 'dedushka', '8-marta': 'zhenshchina', maslenica: 'para', '9-maya': 'dedushka', serdechki: 'zhenshchina', semya: 'para',
    zveryata: 'korgi', raduga: 'kot', igrushki: 'sobaka-tort', skazka: 'kot', sladosti: 'sobaka-tort', muzyka: 'korgi', sport: 'korgi', doroga: 'kot',
    les: 'ozero', more: 'ozero', ferma: 'korgi', cvety: 'zhenshchina', polevye: 'korgi', listya: 'ozero', osen: 'para',
    shkola: 'kot', karandashi: 'korgi', knigi: 'kot', matematika: 'dedushka', istoriya: 'dedushka', kosmos: 'korgi', puteshestvie: 'ozero', 'krasnaya-kniga': 'ozero',
    dvoynaya: 'zhenshchina', ugolki: 'dedushka', zoloto: 'para', trikolor: 'ozero', vyshivka: 'zhenshchina', gzhel: 'kot', goroh: 'sobaka-tort', kletochka: 'korgi', polosy: 'kot',
  },
  l: { 'ded-moroz': 'derevnya', elka: 'derevnya', 'den-rozhdeniya': 'para', semya: 'para', cvety: 'para', more: 'ozero', les: 'ozero', dvoynaya: 'ozero' },
};
const jpg = {};
const snimok = (imya) => (jpg[imya] ??= `data:image/jpeg;base64,${readFileSync(`scripts/risunki/foto/${imya}.jpg`).toString('base64')}`);
/** Рамка на белом листе со снимком под ней. */
const sFoto = (id, lezha = false) => {
  const [W, H] = lezha ? [297, 210] : [210, 297];
  const [l, p, v, n] = FOTO[id][lezha ? 1 : 0];
  return ramka(id, 'cvet', lezha, true).replace(/<rect [^>]*fill="#fff"\/>/, (belo) => `${belo}<image href="${snimok(SNIMKI[lezha ? 'l' : 's'][id])}" x="${l}" y="${v}" width="${W - l - p}" height="${H - v - n}" preserveAspectRatio="xMidYMid slice"/>`);
};
if (tolko === 'foto') {
  await run(['s', 'l'].flatMap((vid) => Object.keys(SNIMKI[vid]).map((id) => (page) => {
    const [w, h] = vid === 'l' ? [594, 420] : [420, 594];
    return writeScene(page, `${S}foto-v-ramku/foto-${id}${vid === 'l' ? '-gorizontalnoe' : ''}.webp`, sFoto(id, vid === 'l').replace(/width="[\d.]+mm" height="[\d.]+mm"/, `width="${w}" height="${h}" style="display:block"`), w, h);
  })));
}

/** Карточки разделов: три рамки веером, в средней — слова. */
const KARTY = {
  'ramki-a4': ['#ffd200', ['sviter', 'cvety', 'more'], 'Ваш|текст'],
  'novogodnie-ramki': ['#8cc9ee', ['elka', 'ded-moroz', 'koza'], 'С Новым|годом!'],
  'detskie-ramki': ['#f7b5d0', ['raduga', 'zveryata', 'igrushki'], 'Наша|группа'],
  'ramki-dlya-proekta': ['#7ac29a', ['kosmos', 'shkola', 'krasnaya-kniga'], 'Мой|проект'],
  'foto-v-ramku': ['#ffb35c', ['den-rozhdeniya', 'ded-moroz', 'cvety'], ''],
};
const listik = (id, x, y, a, k, slova = '', risuy = (q) => ramka(q, 'cvet', false, true)) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k}) translate(-105 -148.5)"><rect x="3" y="4" width="210" height="297" fill="#121212" opacity=".25"/>${risuy(id).replace(/width="[\d.]+mm" height="[\d.]+mm"/, 'width="210" height="297"')}<rect width="210" height="297" fill="none" stroke="#121212" stroke-width="1.6"/>${slova.split('|').map((t, i) => `<text x="105" y="${118 + i * 34}" style="font:700 31px PT;fill:${RAMKI[id].cvet}">${t}</text>`).join('')}</g>`;
if (tolko === 'karty' || tolko === 'foto') {
  await run(Object.entries(KARTY).filter(([papka]) => tolko === 'karty' || papka === 'foto-v-ramku').map(([papka, [fon, [levo, seredina, pravo], slova]]) => (page) => writeScene(page, `${S}${papka}/karta-${papka}.webp`, `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="448" viewBox="0 0 300 210"><rect width="300" height="210" fill="${fon}"/>${[[levo, 66, 112, -9, 0.58], [pravo, 234, 112, 9, 0.58], [seredina, 150, 105, 0, 0.66, slova]].map(([id, x, y, a, k, t]) => listik(id, x, y, a, k, t, papka === 'foto-v-ramku' ? sFoto : undefined)).join('')}</svg>`, 640, 448)));
}

/** Страница → { метка карточек: [рамки] }. В «lezha» и «chb» стоят сразу горизонтальные и чёрно-белые. */
const r = (razdel) => Object.keys(RAMKI).filter((k) => RAMKI[k].razdel === razdel);
export const STRANICY = {
  'ramki-a4': { 'novyy-god': r('novyy-god'), shkola: r('shkola'), detskie: r('detskie'), priroda: r('priroda'), prazdniki: r('prazdniki'), strogie: r('strogie'), lezha: ['cvety', 'zveryata', 'shkola', 'ugolki', 'more', 'den-rozhdeniya', 'elka', 'kosmos'], chb: ['karandashi', 'les', 'cvety', 'vyshivka', 'elka', 'zveryata', 'ugolki', 'raduga', 'more', 'snezhinki'] },
  'novogodnie-ramki': { 'novyy-god': r('novyy-god'), lezha: ['ded-moroz', 'koza', 'elka', 'domiki', 'mandariny', 'sviter', 'snegovik', 'rozhdestvo'], chb: ['koza', 'ded-moroz', 'elka', 'snegovik', 'domiki', 'snezhinki', 'sviter', 'shary', 'mandariny', 'ledenec'] },
  'detskie-ramki': { detskie: r('detskie'), sad: ['les', 'more', 'ferma', 'polevye', 'listya', 'osen', 'karandashi', 'semya', 'den-rozhdeniya', 'goroh'], lezha: ['zveryata', 'raduga', 'igrushki', 'skazka', 'doroga', 'ferma', 'sladosti', 'sport'], chb: ['zveryata', 'igrushki', 'sladosti', 'raduga', 'skazka', 'les', 'doroga', 'ferma', 'more', 'den-rozhdeniya'] },
  'ramki-dlya-proekta': { shkola: r('shkola'), priroda: r('priroda'), strana: ['trikolor', 'vyshivka', 'gzhel', '9-maya', '23-fevralya', 'semya', 'maslenica', 'muzyka', 'sport', 'doroga'], strogie: ['dvoynaya', 'ugolki', 'zoloto', 'polosy', 'kletochka'], lezha: ['shkola', 'krasnaya-kniga', 'kosmos', 'matematika', 'les', 'dvoynaya', 'istoriya', 'puteshestvie'], chb: ['krasnaya-kniga', 'shkola', 'knigi', 'istoriya', 'kosmos', 'more', 'les', 'matematika', 'puteshestvie', 'vyshivka'] },
  'foto-v-ramku': { 'novyy-god': r('novyy-god'), prazdniki: ['den-rozhdeniya', 'serdechki', '8-marta', '23-fevralya', 'semya', 'maslenica', '9-maya'], detskie: r('detskie'), priroda: r('priroda'), shkola: r('shkola'), strogie: r('strogie'), lezha: Object.keys(SNIMKI.l) },
};
const kartaFoto = (id, lezha) => {
  const [w, h] = lezha ? [594, 420] : [420, 594];
  return `    <li data-ramka="${id}"${lezha ? ' data-lezha' : ''}><a href="#sdelat" data-vstavit><img src="foto-${id}${lezha ? '-gorizontalnoe' : ''}.webp" width="${w}" height="${h}" alt="Фото в ${lezha ? 'горизонтальной ' : ''}рамке «${RAMKI[id].name}»: ${RAMKI[id].alt}" loading="lazy"><span>${RAMKI[id].name}</span></a><p class="fayly"><a href="../ramki-a4/${fayl(id, { lezha })}.png" download>Пустая рамка, PNG</a></p></li>`;
};
const karta = (papka, id, vid = {}) => {
  if (papka === 'foto-v-ramku') return kartaFoto(id, vid.lezha);
  const f = `${papka === 'ramki-a4' ? '' : '../ramki-a4/'}${fayl(id, vid)}`;
  const [w, h] = vid.lezha ? [594, 420] : [420, 594];
  const kakaya = vid.lezha ? 'горизонтальная рамка А4' : vid.chb ? 'чёрно-белая рамка А4' : 'рамка А4';
  return `    <li data-ramka="${id}"${vid.lezha ? ' data-lezha' : ''}${vid.chb ? ' data-chb' : ''}><a href="${f}.pdf" download><img src="${f}.webp" width="${w}" height="${h}" alt="${RAMKI[id].name}: ${kakaya} для текста, ${RAMKI[id].alt}" loading="lazy"><span>${RAMKI[id].name}</span></a><p class="fayly"><a href="${f}.png" download>PNG</a><button type="button" data-word>Word</button><button type="button" data-vpisat>Вписать текст</button></p></li>`;
};
for (const [papka, gruppy] of Object.entries(STRANICY)) {
  const file = `${S}${papka}/index.html`;
  let html;
  try { html = readFileSync(file, 'utf8'); } catch { console.log('страницы ещё нет:', papka); continue; }
  html = html.replace(/<!-- kletki:([\w-]+) -->[\s\S]*?<!-- \/kletki:\1 -->/g, (m, k) => (gruppy[k] ? `<!-- kletki:${k} -->\n  <ul class="pics ramki${papka === 'foto-v-ramku' ? ' foto' : ''}${k === 'lezha' ? ' shire' : ''}">\n${gruppy[k].map((id) => karta(papka, id, { lezha: k === 'lezha', chb: k === 'chb' })).join('\n')}\n  </ul>\n  <!-- /kletki:${k} -->` : m));
  writeFileSync(`${file}.tmp`, html);
  renameSync(`${file}.tmp`, file);
  console.log('страница', papka, Object.values(gruppy).flat().length, 'карточек');
}
