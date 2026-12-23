// Лист Word с простой рамкой: это обычные «Границы страниц», их потом можно поменять или убрать в самом Word.
import { NASTROYKI, run, svyazi, T, tw, W, XML, zip } from './docx.js';
import { STILI } from './docx-ramka.js';

/** Линия: название; вид в Word (у пары второй — для низа и правой стороны); толщина в восьмых долях пункта; полосы для экрана — [отступ, толщина] в пунктах; штрихи. */
export const LINII = {
  tonkaya: { n: 'Тонкая', v: ['single'], sz: 4, polosy: [[0, 0.5]] },
  srednyaya: { n: 'Средняя', v: ['single'], sz: 12, polosy: [[0, 1.5]] },
  tolstaya: { n: 'Толстая', v: ['single'], sz: 36, polosy: [[0, 4.5]] },
  dvoynaya: { n: 'Двойная', v: ['double'], sz: 12, polosy: [[0, 1.5], [3, 1.5]] },
  troynaya: { n: 'Тройная', v: ['triple'], sz: 6, polosy: [[0, 0.75], [1.5, 0.75], [3, 0.75]] },
  para: { n: 'Тонкая и толстая', v: ['thinThickSmallGap', 'thickThinSmallGap'], sz: 24, polosy: [[0, 0.75], [1.5, 3]] },
  punktir: { n: 'Пунктир', v: ['dashed'], sz: 12, polosy: [[0, 1.5]], shtrih: [6, 4] },
  tochki: { n: 'Точки', v: ['dotted'], sz: 24, polosy: [[0, 3]], shtrih: [3, 3] },
};
export const CVETA = { chyornyy: ['Чёрный', '121212'], siniy: ['Синий', '1F3FA8'], zelyonyy: ['Зелёный', '17713F'], bordovyy: ['Бордовый', '8A1538'], krasnyy: ['Красный', 'D0112B'], zolotoy: ['Золотой', 'B8860B'], seryy: ['Серый', '7F7F7F'] };
/** От края листа до линии, пункты: больше 31 Word не разрешает. */
export const OTSTUPY = { 14: '5 мм', 23: '8 мм', 28: '1 см' };
export const STRANICY = { allPages: 'На каждой странице', firstPage: 'Только на первой', notFirstPage: 'На всех, кроме первой' };

export function docxGranicy({ liniya, cvet, otstup, stranicy, lezha }) {
  const { v, sz } = LINII[liniya];
  const [w, h] = lezha ? [297, 210] : [210, 297];
  const storona = (imya, i) => `<w:${imya} w:val="${v[i] ?? v[0]}" w:sz="${sz}" w:space="${otstup}" w:color="${CVETA[cvet][1]}"/>`;
  return zip({
    '[Content_Types].xml': `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${T}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${T}.styles+xml"/><Override PartName="/word/settings.xml" ContentType="${T}.settings+xml"/></Types>`,
    '_rels/.rels': svyazi([['officeDocument', 'word/document.xml']]),
    'word/document.xml': `${XML}<w:document ${W}><w:body><w:p>${run('Напишите здесь свой текст')}</w:p><w:sectPr><w:pgSz w:w="${tw(w)}" w:h="${tw(h)}"${lezha ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="${tw(20)}" w:right="${tw(20)}" w:bottom="${tw(20)}" w:left="${tw(25)}" w:header="708" w:footer="708" w:gutter="0"/><w:pgBorders w:display="${stranicy}" w:offsetFrom="page">${storona('top', 0)}${storona('left', 0)}${storona('bottom', 1)}${storona('right', 1)}</w:pgBorders></w:sectPr></w:body></w:document>`,
    'word/_rels/document.xml.rels': svyazi([['styles', 'styles.xml'], ['settings', 'settings.xml']]),
    'word/styles.xml': STILI,
    'word/settings.xml': NASTROYKI,
  });
}
