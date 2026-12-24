// Страницы «Герб семьи» и «Герб класса»: node scripts/make-gerb.mjs [json | listy | vid | karty]; без слова — всё.
// json — части для сборщика, listy — PDF, vid — картинки, karty — только карточки на страницах.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { D, gotovyy, IMENA_PUSTYH, KARANDASHI, listyZnakov, pustoy, seredina, STRANICY, svgLista } from './lib/gerb-listy.mjs';
import { run, writeScene } from './lib/pechat.mjs';
import { karandash, stol } from './lib/stol.mjs';
import { faylGerba, H, W } from '../site/js/engine/gerb.js';
import { gerbPdf } from '../site/js/engine/gerb-pdf.js';

const [, , tolko] = process.argv;
const nado = (chto) => !tolko || tolko === chto;
const DIR = (tema) => `site/shablony/${STRANICY[tema].papka}/`;
const TEMY = Object.keys(STRANICY);
for (const t of TEMY) mkdirSync(DIR(t), { recursive: true });

if (nado('json')) {
  const t = JSON.stringify(D);
  writeFileSync(`${DIR('semya')}gerb.json`, t);
  console.log('gerb.json', Math.round(t.length / 1024), 'КБ');
}

const strochnaya = (s) => s[0].toLowerCase() + s.slice(1);
/** Все листы: папка, имя файла, заголовок PDF, что на картинке, листы цветные и контурные. */
const RABOTY = [
  ...TEMY.flatMap((tema) => Object.entries(D.gotovye[tema]).map(([id, [n]]) => ({ dir: DIR(tema), f: faylGerba(tema, id), podpis: n, alt: `${STRANICY[tema].slovo}, готовый: ${strochnaya(n)}`, listy: (c) => gotovyy(tema, id, c), dve: true, tema, id }))),
  ...TEMY.flatMap((tema) => Object.entries(IMENA_PUSTYH).map(([id, n]) => ({ dir: DIR(tema), f: `shablon-gerba-${id}`, podpis: n, alt: `Шаблон герба ${tema === 'klass' ? 'класса' : 'семьи'}, пустой щит: ${strochnaya(n)}`, listy: () => pustoy(tema, id), chb: true, tema }))),
  ...Object.entries(D.gruppy).map(([id, g]) => ({ dir: DIR('semya'), f: `znaki-dlya-gerba-${id}`, podpis: g.n, alt: `Символы для герба и их значение: ${g.n.toLowerCase()}`, listy: (c) => listyZnakov(id, c), dve: true })),
];
if (nado('listy')) {
  const shrifty = ['Regular', 'Bold'].map((n) => new Uint8Array(readFileSync(`site/fonts/PTSans-${n}.ttf`)));
  let ves = 0;
  for (const { dir, f, alt, listy, dve, chb } of RABOTY) for (const c of dve ? [true, false] : [!chb]) {
    const b = await gerbPdf(listy(c), c, shrifty, c || chb ? alt : `${alt}, раскраска`);
    writeFileSync(`${dir}${f}${dve && !c ? '-raskraska' : ''}.pdf`, b);
    ves += b.length;
  }
  console.log('PDF', Math.round(ves / 1024), 'КБ');
}
if (nado('vid')) {
  await run([
    ...RABOTY.map(({ dir, f, listy, chb }) => (page) => writeScene(page, `${dir}${f}.webp`, svgLista(listy(!chb)[0], !chb, 'width="480" height="679"'), 480, 679)),
    ...TEMY.map((tema) => (page) => writeScene(page, `${DIR(tema)}${STRANICY[tema].papka}.webp`, stol(seredina(tema) + KARANDASHI.map((q) => karandash(...q)).join('')), 1200, 800)),
    ...TEMY.map((tema) => (page) => writeScene(page, `${DIR(tema)}karta-${STRANICY[tema].papka}.webp`, `<svg width="640" height="448" viewBox="0 0 400 280"><rect width="400" height="280" fill="${tema === 'klass' ? '#cfe6f7' : '#ffe9a8'}"/><g transform="translate(-70 -40)">${seredina(tema)}</g></svg>`, 640, 448)),
  ]);
}

/* ---------- Карточки ---------- */
const karta = ({ f, podpis, alt, dve, tema, id }, papka = '') => `    <li><a href="${papka}${f}.pdf" download><img src="${papka}${f}.webp" width="${W * 2.2857142857142856}" height="679" alt="${alt}" loading="lazy"><span>${podpis}</span></a>${dve ? `<a class="word" href="${papka}${f}-raskraska.pdf" download>Раскраска</a>` : ''}${id ? `<a class="word" href="#sobrat" data-gotovyy="${id}">Поправить</a>` : ''}</li>`.replace(/width="[\d.]+"/, 'width="480"');
for (const tema of TEMY) {
  const svoi = RABOTY.filter((r) => r.tema === tema);
  const razdely = {
    gotovye: svoi.filter((r) => r.id && !r.id.startsWith('klass-')).map((r) => karta(r)),
    klassy: svoi.filter((r) => r.id?.startsWith('klass-')).map((r) => karta(r)),
    pustye: svoi.filter((r) => !r.id).map((r) => karta(r)),
    znaki: RABOTY.filter((r) => !r.tema).map((r) => karta(r, tema === 'semya' ? '' : `../${STRANICY.semya.papka}/`)),
  };
  const str = `${DIR(tema)}index.html`;
  writeFileSync(`${str}.tmp`, readFileSync(str, 'utf8').replace(/<!-- kletki:([\w-]+) -->[\s\S]*?<!-- \/kletki:\1 -->/g, (m, k) => (razdely[k] ? `<!-- kletki:${k} -->\n  <ul class="pics tituly">\n${razdely[k].join('\n')}\n  </ul>\n  <!-- /kletki:${k} -->` : m)));
  renameSync(`${str}.tmp`, str);
}
console.log('гербов', RABOTY.filter((r) => r.id).length, 'пустых', RABOTY.filter((r) => r.chb).length, 'высота листа', H);
