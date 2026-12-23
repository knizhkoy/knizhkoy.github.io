// Файл Word с рамкой: картинка во весь лист лежит за текстом, поля страницы — по свободному месту внутри рамки.
import { esc, NASTROYKI, svyazi, T, tw, W, XML, zip } from './docx.js';

const EMU = 36000; // в миллиметре
const PT = 72 / 25.4;
const polpunkta = (mm) => Math.round(mm * PT * 0.93 * 2); // Arial шире, чем PT Sans на экране: берём чуть мельче
const RISUNOK = 'http://schemas.openxmlformats.org/drawingml/2006';

/** Абзац с картинкой: рисунок приклеен к углу листа и не сдвигается, когда пишут текст. */
const kartinka = (w, h, svyaz, alt) => `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr></w:pPr><w:r><w:rPr><w:noProof/></w:rPr><w:drawing><wp:anchor xmlns:wp="${RISUNOK}/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="251658240" behindDoc="1" locked="1" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV><wp:extent cx="${w * EMU}" cy="${h * EMU}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="1" name="Рамка" descr="${esc(alt).replace(/"/g, '&quot;')}"/><wp:cNvGraphicFramePr/><a:graphic xmlns:a="${RISUNOK}/main"><a:graphicData uri="${RISUNOK}/picture"><pic:pic xmlns:pic="${RISUNOK}/picture"><pic:nvPicPr><pic:cNvPr id="1" name="ramka.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${svyaz}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${w * EMU}" cy="${h * EMU}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r></w:p>`;

export const STILI = `${XML}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/><w:color w:val="222222"/><w:sz w:val="28"/><w:szCs w:val="28"/><w:lang w:val="ru-RU" w:eastAsia="ru-RU" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault/></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>`;

/** png — байты прозрачной картинки; w, h — лист, мм; polya — [слева, справа, сверху, снизу], мм; abzacy — из ramki.js;
 *  cvet — цвет заголовка без «#»; vezde — рамка на каждой странице (тогда она лежит в колонтитуле). */
export function docxRamka({ png, w, h, polya, abzacy, cvet = '222222', alt = '', vezde = false }) {
  const p = ({ t, size, bold, role, jc, sverhu }) => {
    const n = polpunkta(size);
    const rPr = `<w:rPr>${bold ? '<w:b/><w:bCs/>' : ''}${role === 'zag' ? `<w:color w:val="${cvet}"/>` : ''}<w:sz w:val="${n}"/><w:szCs w:val="${n}"/></w:rPr>`;
    return `<w:p><w:pPr><w:spacing w:before="${tw(sverhu)}" w:after="0" w:line="276" w:lineRule="auto"/><w:jc w:val="${jc}"/>${rPr}</w:pPr><w:r>${rPr}<w:t xml:space="preserve">${esc(t)}</w:t></w:r></w:p>`;
  };
  const [l, pr, v, n] = polya.map(tw);
  const list = `<w:sectPr>${vezde ? '<w:headerReference w:type="default" r:id="rId3"/>' : ''}<w:pgSz w:w="${tw(w)}" w:h="${tw(h)}"${w > h ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="${v}" w:right="${pr}" w:bottom="${n}" w:left="${l}" w:header="283" w:footer="283" w:gutter="0"/></w:sectPr>`;
  const ris = kartinka(w, h, vezde ? 'rId1' : 'rId3', alt);
  const kartinkaSvyaz = ['image', 'media/ramka.png'];
  return zip({
    '[Content_Types].xml': `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="${T}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${T}.styles+xml"/><Override PartName="/word/settings.xml" ContentType="${T}.settings+xml"/>${vezde ? `<Override PartName="/word/header1.xml" ContentType="${T}.header+xml"/>` : ''}</Types>`,
    '_rels/.rels': svyazi([['officeDocument', 'word/document.xml']]),
    'word/document.xml': `${XML}<w:document ${W}><w:body>${vezde ? '' : ris}${abzacy.map(p).join('')}${list}</w:body></w:document>`,
    'word/_rels/document.xml.rels': svyazi([['styles', 'styles.xml'], ['settings', 'settings.xml'], vezde ? ['header', 'header1.xml'] : kartinkaSvyaz]),
    'word/styles.xml': STILI,
    'word/settings.xml': NASTROYKI,
    ...(vezde ? { 'word/header1.xml': `${XML}<w:hdr ${W}>${ris}</w:hdr>`, 'word/_rels/header1.xml.rels': svyazi([kartinkaSvyaz]) } : {}),
    'word/media/ramka.png': png,
  });
}
