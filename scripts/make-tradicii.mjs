// «Банка традиций» и списки к странице «Семейные традиции»: node scripts/make-tradicii.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { run, writeScene } from './lib/pechat.mjs';
import { GRUPPY, IDEI, V_BANKU } from './lib/tradicii-idei.mjs';
import { NA_LISTE, razlozhit, vSvg } from '../site/js/engine/proekt.js';
import { proektPdf } from '../site/js/engine/proekt-pdf.js';
import { kartochkami } from '../site/js/engine/tradicii.js';

const DIR = 'site/shablony/semeynye-tradicii/';
const shrifty = ['Regular', 'Bold'].map((n) => new Uint8Array(readFileSync(`site/fonts/PTSans-${n}.ttf`)));
const karty = V_BANKU.flatMap((g) => IDEI[g].map((t) => [...GRUPPY[g], t]));
const spiski = Object.entries(IDEI).map(([g, punkty]) => ({ tip: 'spisok', zag: `Традиции: ${GRUPPY[g][0].toLowerCase()}`, punkty, eshche: 'А ещё мы придумали:' }));
/** [файл, название, листы, цветной ли]. Первый лист станет картинкой на странице. */
const FAYLY = [
  ['banka-tradiciy', 'Банка традиций: 48 карточек', kartochkami(karty), true],
  ['banka-tradiciy-raskraska', 'Банка традиций: 48 карточек, чёрно-белые', kartochkami(karty), false],
  ['banka-tradiciy-pustye', 'Банка традиций: пустые карточки', kartochkami(Array(NA_LISTE).fill(['Наша традиция', '#ffe27a', ''])), true],
  ['sto-semeynyh-tradiciy', '100 семейных традиций', spiski, true],
];
const o = (cvetno) => ({ cvetno, gotovo: true, akcent: '#b8451f' });
for (const [f, name, listy, cvetno] of FAYLY) writeFileSync(`${DIR}${f}.pdf`, await proektPdf(listy, o(cvetno), {}, shrifty, name));
await run(FAYLY.filter(([, , , c]) => c).map(([f, , [list]]) => (page) => writeScene(page, `${DIR}${f}.webp`, `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="679" viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>${vSvg(razlozhit(list, o(true)))}</svg>`, 480, 679)));
