// Школьный проект из готовых листов: node scripts/make-proekt.mjs <krasnaya | semya | professii | imena | tradicii> [что сделать]
// Что сделать: kart — картинки для сборщика, listy — листы по одному, celikom — проекты целиком, vid — картинки страницы, karty — только карточки; без слова — всё.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { CSS } from './lib/listy.mjs';
import { run, writePdf, writeScene } from './lib/pechat.mjs';
import { risovalka } from './lib/proekt.mjs';
import { listok, karandash, stol } from './lib/stol.mjs';
import { docxProekt } from '../site/js/engine/docx-proekt.js';
import { nadpisat, OKNO_DREVA, razlozhit, sobrat, vSvg } from '../site/js/engine/proekt.js';
import { poImeni } from '../site/js/engine/imena.js';
import { proektPdf } from '../site/js/engine/proekt-pdf.js';

const [, , imya, tolko] = process.argv;
const P = await import(`./lib/proekt-${imya}.mjs`);
const { risunok, kartinka, znachok } = risovalka(P);
const D = P.DANNYE;
const DIR = `site/shablony/${P.PAPKA}/`;
const nado = (chto) => !tolko || tolko === chto;
mkdirSync(`${DIR}kart`, { recursive: true });

/** Где картинок на выбор больше, чем листов, их список лежит в модуле. */
const KARTINKI = [...P.LISTY.filter((l) => l.karty && !l.znaki).map((l) => l.id), ...(Array.isArray(P.KARTINKI) ? P.KARTINKI : ['oblozhka', ...P.LISTY.flatMap((l) => l.kart ?? []), ...Object.keys(P.VIDY)])];
const fayl = (kart, cvetno) => `${DIR}kart/${kart}${cvetno ? '' : '-raskraska'}`;
const svgRisunka = (kart, cvetno, razmer, slova) => { const [w, h, r] = risunok(kart, cvetno); return `<svg class="sheet" ${razmer ?? `width="${w}mm" height="${h}mm"`} viewBox="0 0 ${w} ${h}">${r}${vSvg(nadpisat(slova, 0, 0, 1))}</svg>`; };

// ——— картинки для сборщика: вектор для PDF, webp для экрана и Word, маленькие для выбора
if (nado('kart')) {
  await run([
    ...KARTINKI.flatMap((k) => {
      const [w, h] = risunok(k, true);
      const px = w > 100 ? 4 : 10; // точек на миллиметр: столбик значков узкий
      return [true, false].map((c) => async (page) => {
        await writePdf(page, `${fayl(k, c)}.pdf`, D.vidy[k]?.zag ?? D.tema, [svgRisunka(k, c)]);
        await writeScene(page, `${fayl(k, c)}.webp`, svgRisunka(k, c, `width="${w * px}" height="${h * px}"`), w * px, h * px);
      });
    }),
    ...Object.entries(P.VIDY).map(([id, v]) => (page) => {
      const [w, h, r] = risunok(v.mini ?? v.kart ?? id, true);
      return writeScene(page, `${DIR}kart/mini-${id}.webp`, `<svg class="sheet" width="297" height="181" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${r}</svg>`, 297, 181);
    }),
  ]);
  writeFileSync(`${DIR}proekt.json`, `${JSON.stringify(D)}\n`);
  if (P.IMENA) writeFileSync(`${DIR}imena.json`, `${JSON.stringify(P.IMENA)}\n`);
}

// ——— листы
const shrifty = ['Regular', 'Bold'].map((n) => new Uint8Array(readFileSync(`site/fonts/PTSans-${n}.ttf`)));
const oform = (cvetno, gotovo) => ({ cvetno, gotovo, cveta: D.cveta, akcent: D.akcent });
const KTO = { imya: '', klass: '', shkola: '', uchitel: '', gorod: '', god: '', vidy: [], listy: [], svoi: [] };
const VSE_LISTY = P.LISTY.filter((l) => l.id !== 'vidy').map((l) => l.id);
const kartyListov = (listy) => [...new Set(listy.flatMap((l) => razlozhit(l, oform(true, true)).flatMap((q) => q.kart ?? [])))];
const pdf = async (file, listy, cvetno, gotovo, nazvanie) => {
  const fayly = Object.fromEntries(kartyListov(listy).map((k) => [k, { pdf: new Uint8Array(readFileSync(`${fayl(k, cvetno)}.pdf`)) }]));
  writeFileSync(`${DIR}${file}.pdf`, await proektPdf(listy, oform(cvetno, gotovo), fayly, shrifty, nazvanie));
};
const svgLista = (l, cvetno, gotovo, razmer) => `<svg xmlns="http://www.w3.org/2000/svg" ${razmer} viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>${vSvg(razlozhit(l, oform(cvetno, gotovo)), (q) => kartinka(q, cvetno))}</svg>`;
/** Лист сам по себе: без номера страницы. */
const odin = (id, pravka) => ({ ...sobrat(D, { ...KTO, listy: [id], vidy: D.vidy[id] ? [id] : P.NA_DREVE ?? [], pravki: { ...P.PRAVKI_LISTOV, ...(pravka && { [id]: pravka }) } }).find((l) => l.id === id), nomer: 0 });
const pustoj = (vid) => ({ ...sobrat(D, { ...KTO, svoi: [{ id: vid, chto: vid }], pravki: { [vid]: { zag: P.PUSTYE[vid] } } })[0], nomer: 0 });
/** «Лепим пельмени» → «лепим пельмени», но Новый год и Пасха остаются с большой буквы. */
const strochnoe = (t) => t.toLowerCase().replace(/новый год|масленицу|пасху|день (победы|семьи)/g, (m) => m[0].toUpperCase() + m.slice(1)).replace('День победы', 'День Победы');
/** Вторые ссылки под листом: [конец имени файла, подпись, лист, цветной ли и готов ли текст]. */
const ssylki = (list, id, slova) => [
  ...(P.LICHNYY && P.VIDY[id]?.ramka && P.VIDY[id].ramka !== D.vidy[id].kart ? [['-ramka', 'Рамка для фото', () => odin(id, { kart: P.VIDY[id].ramka }), true]] : []),
  ...(slova ? [['-raskraska', slova, list, false]] : []),
];
/** Готовые листы: [имя файла, подпись, описание картинки, лист, раздел, вторые ссылки]. */
const GOTOVYE = [
  ...Object.keys(P.VIDY).map((id) => [`${P.FAYL}-${P.FAYLY[id] ?? id}`, D.vidy[id].korotko ?? D.vidy[id].zag, `${P.SLOVA_LISTA}: ${strochnoe(D.vidy[id].zag)}`, () => odin(id), D.vidy[id].razdel, ssylki(() => odin(id), id, 'Раскраска')]),
  ...P.OBSHCHIE_LISTY.map(([id, f, podpis, slova = 'Раскраска']) => { const list = () => (P.PUSTYE[id] ? pustoj(id) : odin(id)); return [`${P.FAYL}-${f}`, podpis, `${P.SLOVA_LISTA}: ${podpis.toLowerCase()}`, list, 'obshchie', ssylki(list, id, slova)]; }),
];
if (nado('listy')) {
  for (const [f, podpis, , list, , drugie] of GOTOVYE) {
    await pdf(f, [list()], true, true, `${D.tema}: ${podpis}`);
    for (const [konec, slova, drugoy, cvetno] of drugie) await pdf(`${f}${konec}`, [drugoy()], cvetno, cvetno, `${D.tema}: ${podpis}, ${slova.toLowerCase()}`);
  }
  await run(GOTOVYE.map(([f, , , list]) => (page) => writeScene(page, `${DIR}${f}.webp`, svgLista(list(), true, true, 'width="480" height="679"'), 480, 679)));
}

// ——— проекты целиком: шаблон без номеров страниц, лишний лист просто не кладут
const celyy = (q) => { const vse = sobrat(q.moyo ? poImeni(D, q.moyo, P.IMENA).D : D, { ...KTO, listy: VSE_LISTY, ...q.kto, ...q }); if (q.shablon) for (const l of vse) l.nomer = 0; return vse; };
const veer = (listy, cvetno, gotovo, fon) => { // листы веером
  const w = 128; const h = (w * 297) / 210;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="448" viewBox="0 0 400 280"><rect width="400" height="280" fill="${fon}"/>${listy.map((l, i) => { const k = i - (listy.length - 1) / 2; return `<g transform="translate(${200 + k * 58} ${150 + k * k * 5}) rotate(${k * 6})"><rect x="${-w / 2 + 2}" y="${-h / 2 + 3}" width="${w}" height="${h}" opacity=".2"/><g transform="translate(${-w / 2} ${-h / 2})">${svgLista(l, cvetno, gotovo, `width="${w}" height="${h}"`)}</g><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="none" stroke="#121212" stroke-width="1.200"/></g>`; }).join('')}</svg>`;
};
const vybrat = (vse, ids) => ids.map((id) => vse.find((l) => l.id === id));
const [NA_KARTE, listyKarty, fonKarty] = P.KARTA;
if (nado('celikom')) {
  const raboty = [];
  const word = [];
  for (const q of P.CELIKOM) {
    const vse = celyy(q);
    await pdf(q.f, vse, !q.chb, !q.stroki, `Проект «${D.tema}», ${q.name}`);
    if (q.veer) raboty.push((page) => writeScene(page, `${DIR}${q.f}.webp`, veer(vybrat(vse, q.veer), !q.chb, !q.stroki, q.fon), 640, 448));
    if (q.name === NA_KARTE) raboty.push((page) => writeScene(page, `${DIR}karta-${P.PAPKA}.webp`, veer(vybrat(vse, listyKarty), true, true, fonKarty), 640, 448));
    if (!q.word) continue;
    // Word: картинки кладём обычными снимками
    const snimki = {};
    const snyat = (k, svg, w, h) => async (page) => { await page.setViewportSize({ width: w, height: h }); await page.setContent(`<style>${CSS}</style>${svg}`); await page.evaluate(() => document.fonts.ready); snimki[k] = new Uint8Array(await page.screenshot({ type: 'jpeg', quality: 88 })); };
    raboty.push(
      ...kartyListov(vse.filter((l) => (!l.karty || l.znaki) && l.tip !== 'drevo')).map((k) => { const [w, h] = risunok(k, true); return snyat(k, svgRisunka(k, true, `width="${w * 4}" height="${h * 4}"`, vse.find((l) => l.kart === k)?.nadpisi), w * 4, h * 4); }),
      ...vse.filter((l) => l.karty && !l.znaki).flatMap((l) => l.karty.map(([, , i]) => snyat(`${l.id}-${i}`, `<svg width="400" height="400" viewBox="-2 -2 104 104">${znachok(P.LISTY.find((p) => p.id === l.id).karty[i][2], true)}</svg>`, 400, 400))),
      ...vse.filter((l) => l.tip === 'drevo').map((l) => snyat('drevo', svgLista(l, true, true, `width="${OKNO_DREVA[2] * 8}" height="${OKNO_DREVA[3] * 8}"`).replace('viewBox="0 0 210 297"', `viewBox="${OKNO_DREVA.join(' ')}"`), OKNO_DREVA[2] * 8, OKNO_DREVA[3] * 8)),
    );
    word.push(() => writeFileSync(`${DIR}${q.word}.docx`, docxProekt(vse, oform(true, true), snimki)));
  }
  await run(raboty);
  word.forEach((w) => w());
}
if (nado('vid')) {
  const vse = celyy(P.LICHNYY ? P.CELIKOM.find((q) => q.name === NA_KARTE) : { vidy: Object.keys(P.VIDY) });
  const naStole = ([id, x, y, w, ug, cvetno = true, gotovo = true]) => listok(x, y, w, (w * 297) / 210, ug, `<g transform="translate(${-w / 2} ${(-w * 297) / 420})">${svgLista(vse.find((l) => l.id === id), cvetno, gotovo, `width="${w}" height="${(w * 297) / 210}"`)}</g><rect x="${-w / 2}" y="${(-w * 297) / 420}" width="${w}" height="${(w * 297) / 210}" fill="none" stroke="#8a7a5c" stroke-width=".5"/>`);
  await run([(page) => writeScene(page, `${DIR}${P.PAPKA}.webp`, stol(P.NA_STOLE.map(naStole).join('') + P.KARANDASHI.map((q) => karandash(...q)).join('')), 1200, 800)]);
}

// ——— карточки на странице
const karta = ([f, podpis, alt, , , drugie]) => `    <li><a href="${f}.pdf" download><img src="${f}.webp" width="480" height="679" alt="${alt}" loading="lazy"><span>${podpis}</span></a>${drugie.map(([konec, slova]) => `<a class="word" href="${f}${konec}.pdf" download>${slova}</a>`).join('')}</li>`;
const razdely = Object.groupBy(GOTOVYE, (g) => g[4]);
const str = `${DIR}index.html`;
writeFileSync(`${str}.tmp`, readFileSync(str, 'utf8').replace(/<!-- kletki:([\w-]+) -->[\s\S]*?<!-- \/kletki:\1 -->/g, (m, k) => (razdely[k] ? `<!-- kletki:${k} -->\n  <ul class="pics tituly">\n${razdely[k].map(karta).join('\n')}\n  </ul>\n  <!-- /kletki:${k} -->` : m)));
renameSync(`${str}.tmp`, str);
