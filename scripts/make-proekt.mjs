// Школьный проект из готовых листов: node scripts/make-proekt.mjs <krasnaya> [что сделать]
// Что сделать: kart — картинки для сборщика, listy — листы по одному, celikom — проекты целиком, vid — картинки страницы, karty — только карточки; без слова — всё.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { run, writePdf, writeScene } from './lib/pechat.mjs';
import { risovalka } from './lib/proekt.mjs';
import { listok, karandash, stol } from './lib/stol.mjs';
import { docxProekt } from '../site/js/engine/docx-proekt.js';
import { razlozhit, sobrat, vSvg } from '../site/js/engine/proekt.js';
import { proektPdf } from '../site/js/engine/proekt-pdf.js';

const [, , imya, tolko] = process.argv;
const P = await import(`./lib/proekt-${imya}.mjs`);
const { risunok, kartinka, znachok } = risovalka(P);
const D = P.DANNYE;
const DIR = `site/shablony/${P.PAPKA}/`;
const nado = (chto) => !tolko || tolko === chto;
mkdirSync(`${DIR}kart`, { recursive: true });

const KARTINKI = ['oblozhka', ...P.LISTY.flatMap((l) => (l.karty ? [l.id] : l.kart ? [l.kart] : [])), ...Object.keys(P.VIDY)];
const fayl = (kart, cvetno) => `${DIR}kart/${kart}${cvetno ? '' : '-raskraska'}`;
const svgRisunka = (kart, cvetno, razmer) => { const [w, h, r] = risunok(kart, cvetno); return `<svg class="sheet" ${razmer ?? `width="${w}mm" height="${h}mm"`} viewBox="0 0 ${w} ${h}">${r}</svg>`; };

// ——— картинки для сборщика: вектор для PDF, webp для экрана и Word, маленькие для выбора
if (nado('kart')) {
  await run(KARTINKI.flatMap((k) => {
    const [w, h] = risunok(k, true);
    const px = w > 100 ? 4 : 10; // точек на миллиметр: столбик значков узкий
    return [true, false].map((c) => async (page) => {
      await writePdf(page, `${fayl(k, c)}.pdf`, D.vidy[k]?.zag ?? D.tema, [svgRisunka(k, c)]);
      await writeScene(page, `${fayl(k, c)}.webp`, svgRisunka(k, c, `width="${w * px}" height="${h * px}"`), w * px, h * px);
      if (c && D.vidy[k]) await writeScene(page, `${DIR}kart/mini-${k}.webp`, svgRisunka(k, c, `width="${w}" height="${h}"`), w, h);
    });
  }));
  writeFileSync(`${DIR}proekt.json`, `${JSON.stringify(D)}\n`);
}

// ——— листы
const shrifty = ['Regular', 'Bold'].map((n) => new Uint8Array(readFileSync(`site/fonts/PTSans-${n}.ttf`)));
const oform = (cvetno, gotovo) => ({ cvetno, gotovo, cveta: D.cveta, akcent: D.akcent });
const KTO = { imya: '', klass: '', shkola: '', uchitel: '', gorod: '', god: '' };
const VSE_LISTY = P.LISTY.filter((l) => l.id !== 'vidy').map((l) => l.id);
const kartyListov = (listy) => [...new Set(listy.flatMap((l) => razlozhit(l, oform(true, true)).flatMap((q) => q.kart ?? [])))];
const pdf = async (file, listy, cvetno, gotovo, nazvanie) => {
  const fayly = Object.fromEntries(kartyListov(listy).map((k) => [k, { pdf: new Uint8Array(readFileSync(`${fayl(k, cvetno)}.pdf`)) }]));
  writeFileSync(`${DIR}${file}.pdf`, await proektPdf(listy, oform(cvetno, gotovo), fayly, shrifty, nazvanie));
};
const svgLista = (l, cvetno, gotovo, razmer) => `<svg xmlns="http://www.w3.org/2000/svg" ${razmer} viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>${vSvg(razlozhit(l, oform(cvetno, gotovo)), (q) => kartinka(q, cvetno))}</svg>`;
/** Лист сам по себе: без номера страницы. */
const odin = (id) => { const l = sobrat(D, { ...KTO, listy: D.vidy[id] ? [] : [id], vidy: D.vidy[id] ? [id] : [], svoi: [] })[0]; return { ...l, nomer: 0 }; };
const pustoj = (vid) => ({ ...sobrat(D, { ...KTO, listy: [], vidy: [], svoi: [{ zag: P.PUSTYE[vid], bloki: D.svoiSlova[vid].map((k) => [k, '']) }] })[0], nomer: 0 });
/** Готовые листы: [имя файла, подпись, описание картинки, лист, раздел, вторая ссылка]. */
const GOTOVYE = [
  ...Object.keys(P.VIDY).map((id) => [`${P.FAYL}-${P.FAYLY[id] ?? id}`, D.vidy[id].korotko ?? D.vidy[id].zag, `${P.SLOVA_LISTA}: ${D.vidy[id].zag.toLowerCase()}`, () => odin(id), D.vidy[id].razdel, 'Раскраска']),
  ...P.OBSHCHIE_LISTY.map(([id, f, podpis, vtoraya = 'Раскраска']) => [`${P.FAYL}-${f}`, podpis, `${P.SLOVA_LISTA}: ${podpis.toLowerCase()}`, () => (P.PUSTYE[id] ? pustoj(id) : odin(id)), 'obshchie', vtoraya]),
];
if (nado('listy')) {
  for (const [f, podpis, , list, , vtoraya] of GOTOVYE) {
    await pdf(f, [list()], true, true, `${D.tema}: ${podpis}`);
    if (vtoraya) await pdf(`${f}-raskraska`, [list()], false, false, `${D.tema}: ${podpis}, раскраска`);
  }
  await run(GOTOVYE.map(([f, , , list]) => (page) => writeScene(page, `${DIR}${f}.webp`, svgLista(list(), true, true, 'width="480" height="679"'), 480, 679)));
}

// ——— проекты целиком
const celyy = (vidy, listy = VSE_LISTY) => sobrat(D, { ...KTO, vidy, listy, svoi: [] });
const veer = (listy, cvetno, gotovo, fon) => { // пять листов веером
  const w = 128; const h = (w * 297) / 210;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="448" viewBox="0 0 400 280"><rect width="400" height="280" fill="${fon}"/>${listy.map((l, i) => { const k = i - (listy.length - 1) / 2; return `<g transform="translate(${200 + k * 58} ${150 + k * k * 5}) rotate(${k * 6})"><rect x="${-w / 2 + 2}" y="${-h / 2 + 3}" width="${w}" height="${h}" opacity=".2"/><g transform="translate(${-w / 2} ${-h / 2})">${svgLista(l, cvetno, gotovo, `width="${w}" height="${h}"`)}</g><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="none" stroke="#121212" stroke-width="1.200"/></g>`; }).join('')}</svg>`;
};
const vybrat = (vse, ids) => ids.map((id) => vse.find((l) => l.id === id));
if (nado('celikom')) {
  const vse = celyy(P.V_GOTOVOM);
  await pdf(`${P.PAPKA}-gotovyy`, vse, true, true, `Проект «${D.tema}», готовый`);
  await pdf(`${P.PAPKA}-raskraska`, vse, false, false, `Проект «${D.tema}», раскраска`);
  const VSE = celyy(Object.keys(P.VIDY), []);
  await pdf(`${P.FAYL}-vse-listy`, VSE, true, true, `${D.tema}: все листы`);
  await pdf(`${P.FAYL}-vse-listy-raskraska`, VSE, false, false, `${D.tema}: все листы, раскраска`);
  // Word: картинки кладём обычными снимками
  const snimki = {};
  const snyat = (k, svg, w, h) => async (page) => { await page.setViewportSize({ width: w, height: h }); await page.setContent(`<style>body{margin:0;background:#fff}</style>${svg}`); snimki[k] = new Uint8Array(await page.screenshot({ type: 'jpeg', quality: 88 })); };
  const est = kartyListov(vse).filter((k) => !P.LISTY.some((l) => l.id === k && l.karty));
  await run([
    ...est.map((k) => { const [w, h] = risunok(k, true); return snyat(k, svgRisunka(k, true, `width="${w * 4}" height="${h * 4}"`), w * 4, h * 4); }),
    ...P.LISTY.flatMap((l) => (l.karty ?? []).map(([, , z], i) => snyat(`${l.id}-${i}`, `<svg width="400" height="400" viewBox="-2 -2 104 104">${znachok(z, true)}</svg>`, 400, 400))),
    (page) => writeScene(page, `${DIR}${P.PAPKA}-gotovyy.webp`, veer(vybrat(vse, P.VEER), true, true, '#ffd200'), 640, 448),
    (page) => writeScene(page, `${DIR}${P.PAPKA}-raskraska.webp`, veer(vybrat(vse, P.VEER), false, false, '#bfe3f7'), 640, 448),
    (page) => writeScene(page, `${DIR}${P.FAYL}-vse-listy.webp`, veer(vybrat(VSE, P.VEER_VSE), true, true, '#b8e0b0'), 640, 448),
    (page) => writeScene(page, `${DIR}karta-${P.PAPKA}.webp`, veer(vybrat(vse, P.VEER.slice(1, 4)), true, true, P.FON_KARTY), 640, 448),
  ]);
  writeFileSync(`${DIR}${P.PAPKA}.docx`, docxProekt(vse, oform(true, true), snimki));
}
if (nado('vid')) {
  const vse = celyy(Object.keys(P.VIDY));
  const naStole = ([id, x, y, w, ug, cvetno = true, gotovo = true]) => listok(x, y, w, (w * 297) / 210, ug, `<g transform="translate(${-w / 2} ${(-w * 297) / 420})">${svgLista(vse.find((l) => l.id === id), cvetno, gotovo, `width="${w}" height="${(w * 297) / 210}"`)}</g><rect x="${-w / 2}" y="${(-w * 297) / 420}" width="${w}" height="${(w * 297) / 210}" fill="none" stroke="#8a7a5c" stroke-width=".5"/>`);
  await run([(page) => writeScene(page, `${DIR}${P.PAPKA}.webp`, stol(P.NA_STOLE.map(naStole).join('') + P.KARANDASHI.map((q) => karandash(...q)).join('')), 1200, 800)]);
}

// ——— карточки на странице
const karta = ([f, podpis, alt, , , vtoraya]) => `    <li><a href="${f}.pdf" download><img src="${f}.webp" width="480" height="679" alt="${alt}" loading="lazy"><span>${podpis}</span></a>${vtoraya ? `<a class="word" href="${f}-raskraska.pdf" download>${vtoraya}</a>` : ''}</li>`;
const razdely = Object.groupBy(GOTOVYE, (g) => g[4]);
const str = `${DIR}index.html`;
writeFileSync(`${str}.tmp`, readFileSync(str, 'utf8').replace(/<!-- kletki:([\w-]+) -->[\s\S]*?<!-- \/kletki:\1 -->/g, (m, k) => (razdely[k] ? `<!-- kletki:${k} -->\n  <ul class="pics tituly">\n${razdely[k].map(karta).join('\n')}\n  </ul>\n  <!-- /kletki:${k} -->` : m)));
renameSync(`${str}.tmp`, str);
