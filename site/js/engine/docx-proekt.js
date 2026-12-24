// Школьный проект в Word: те же листы, что в PDF, но текст можно править. Номера страниц и содержание ставит сам Word.
import { esc, NASTROYKI, run, stil, svyazi, T, tw, W, XML, zip } from './docx.js';
import { KART, OKNO_DREVA, poBukve } from './proekt.js';

const EMU = 36000; // в миллиметре
const RISUNOK = 'http://schemas.openxmlformats.org/drawingml/2006';
const POLYA = { l: 25, p: 15, v: 17, n: 17 };
const SH = 210 - POLYA.l - POLYA.p; // ширина текста, мм
const SERYJ = '5B5B5B';

const p = (stilId, vnutri, pPr = '') => `<w:p><w:pPr>${stilId ? `<w:pStyle w:val="${stilId}"/>` : ''}${pPr}</w:pPr>${vnutri}</w:p>`;
const bukvy = (t, { b, c, r } = {}) => `<w:r><w:rPr>${b ? '<w:b/><w:bCs/>' : ''}${c ? `<w:color w:val="${c}"/>` : ''}${r ? `<w:sz w:val="${r * 2}"/><w:szCs w:val="${r * 2}"/>` : ''}</w:rPr><w:t xml:space="preserve">${esc(t)}</w:t></w:r>`;
const centr = (t, vid, verh = 0, niz = 0) => p('', bukvy(t, vid), `<w:spacing w:before="${tw(verh)}" w:after="${tw(niz)}"/><w:jc w:val="center"/>`);
/** Строчки, чтобы писать от руки: пустые абзацы с линией снизу. */
const linejki = (n) => p('', '', '<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="0" w:color="9A9A9A"/><w:between w:val="single" w:sz="4" w:space="0" w:color="9A9A9A"/></w:pBdr><w:spacing w:before="0" w:after="0" w:line="520" w:lineRule="exact"/>').repeat(n);
const tablica = (stolby, ryady) => `<w:tbl><w:tblPr><w:tblW w:w="${tw(stolby.reduce((a, b) => a + b))}" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${stolby.map((w) => `<w:gridCol w:w="${tw(w)}"/>`).join('')}</w:tblGrid>${ryady.map((yach) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${yach.map(([vnutri, tcPr = ''], i) => `<w:tc><w:tcPr><w:tcW w:w="${tw(stolby[i])}" w:type="dxa"/>${tcPr}<w:vAlign w:val="center"/></w:tcPr>${vnutri}</w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>`;

/** Пустая рамка: сюда нарисуют или наклеят снимок. */
const mestoDlyaFoto = (vys) => p('', bukvy('Место для рисунка или фото', { c: '9A9A9A' }), `<w:pBdr>${['top', 'left', 'bottom', 'right'].map((s) => `<w:${s} w:val="single" w:sz="8" w:space="4" w:color="222222"/>`).join('')}</w:pBdr><w:spacing w:before="0" w:after="140" w:line="${tw(vys - 4)}" w:lineRule="exact"/><w:jc w:val="center"/>`);

const granicy = (cvet, ...storony) => `<w:tcBorders>${storony.map((s) => `<w:${s} w:val="single" w:sz="6" w:space="0" w:color="${cvet}"/>`).join('')}</w:tcBorders>`;
const zalit = (cvet) => `<w:shd w:val="clear" w:color="auto" w:fill="${cvet}"/>`;
const VSE = ['top', 'left', 'bottom', 'right'];

/** listy — из sobrat(); o: { cvetno, gotovo, cveta, akcent }; kartinki — { имя: байты jpg }, у столбика значков имена «pochemu-0», «pochemu-1»…, у отдельного значка — его имя, древо целиком — «drevo». */
export function docxProekt(listy, { cvetno = true, gotovo = true, cveta, akcent = '#c8102e' }, kartinki) {
  const c = cvetno ? akcent.slice(1).toUpperCase() : '222222';
  const media = []; // [имя файла, байты]: одна картинка — один файл
  let nomer = 0;
  const kartinka = (imya, w, h, alt) => {
    let i = media.findIndex(([n]) => n === imya);
    if (i < 0) i = media.push([imya, kartinki[imya]]) - 1;
    const [x, y] = [w, h].map((n) => Math.round(n * EMU));
    nomer += 1;
    const slova = esc(alt).replace(/"/g, '&quot;');
    return `<w:r><w:rPr><w:noProof/></w:rPr><w:drawing><wp:inline xmlns:wp="${RISUNOK}/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${x}" cy="${y}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${nomer}" name="Картинка ${nomer}" descr="${slova}"/><wp:cNvGraphicFramePr/><a:graphic xmlns:a="${RISUNOK}/main"><a:graphicData uri="${RISUNOK}/picture"><pic:pic xmlns:pic="${RISUNOK}/picture"><pic:nvPicPr><pic:cNvPr id="${nomer}" name="risunok${i + 1}.jpeg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId${i + 4}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${x}" cy="${y}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  };
  const zag = (t) => p('Heading1', run(t));
  const slovo = (k, t, podStrochkami) => p('Tekst', `${bukvy(`${k}: `, { b: true, c })}${bukvy(t)}`, podStrochkami ? '<w:spacing w:before="180"/>' : '');
  const pisat = (k, strok) => { const n = strok ?? 2; return p('Tekst', `${bukvy(`${k}: `, { b: true, c })}<w:r><w:rPr><w:color w:val="9A9A9A"/></w:rPr><w:tab/></w:r>`, `${n > 1 ? '<w:keepNext/>' : ''}<w:tabs><w:tab w:val="right" w:leader="underscore" w:pos="${tw(SH)}"/></w:tabs><w:spacing w:before="150" w:after="0"/>`) + linejki(n - 1); };
  const LISTY = {
    oblozhka: (l) => [
      l.shkola ? centr(l.shkola, { r: 14 }) : p('', ''),
      l.nad ? centr(l.nad, { r: 20 }, 18) : '',
      centr(l.tema, { b: true, c, r: Math.min(54, Math.round(700 / l.tema.length)) }, 4),
      l.krupno ? centr(l.podzag || '______________', { b: true, r: Math.min(32, Math.round(560 / (l.podzag.length || 14))) }, 2, 6) : l.podzag ? centr(l.podzag, { r: 21 }, 1, 8) : '',
      l.kart ? p('', kartinka(l.kart, 160, 113.1, `Обложка проекта «${l.tema}»`), '<w:jc w:val="center"/>') : mestoDlyaFoto(108),
      ...[['Автор', l.imya], ['Класс', l.klass], ['Учитель', l.uchitel]].map(([k, v], i) => p('', `${bukvy(`${k}: `, { b: true, r: 16 })}${bukvy(v || '__________________', { r: 16 })}`, `<w:spacing w:before="${tw(i ? 2 : 10)}" w:after="0"/><w:ind w:left="${tw(70)}"/>`)),
      centr([l.gorod, l.god].filter(Boolean).join(', '), { r: 15 }, 14),
    ].join(''),
    soderzhanie: (l) => {
      const pole = (vid) => `<w:r><w:fldChar w:fldCharType="${vid}"/></w:r>`;
      return p('Soderzhanie', run(l.zag)) + l.punkty.map(([t, n], i) => p('TOC1', `${i ? '' : `${pole('begin')}<w:r><w:instrText xml:space="preserve"> TOC \\o "1-1" \\h \\z \\u </w:instrText></w:r>${pole('separate')}`}${run(t)}<w:r><w:tab/></w:r>${run(String(n))}${i === l.punkty.length - 1 ? pole('end') : ''}`)).join('');
    },
    rasskaz: (l) => {
      const [zalivka, nazvanie, korotko] = cveta?.[l.lenta] ?? [];
      const est = l.bloki.map(([k, t, n], i) => (gotovo && t ? slovo(k, t, i && !l.bloki[i - 1][1]) : pisat(k, n))).join('');
      return zag(l.zag)
        + (nazvanie ? p('', `${zalivka ? bukvy(`${nazvanie}: ${korotko}`, { c: SERYJ, r: 13 }) : ''}`, '<w:spacing w:before="0" w:after="130"/>') : '')
        + (l.kart ? p('', kartinka(l.kart, SH, (SH * l.vys) / KART[0], l.zag), '<w:spacing w:before="0" w:after="140"/>') : l.ramka ? mestoDlyaFoto(99.3) : '')
        + est
        + (l.fakt && gotovo ? p('', `${bukvy('Интересно: ', { b: true, c })}${bukvy(l.fakt)}`, `<w:pBdr>${['top', 'left', 'bottom', 'right'].map((s) => `<w:${s} w:val="single" w:sz="8" w:space="6" w:color="222222"/>`).join('')}</w:pBdr>${cvetno ? '<w:shd w:val="clear" w:color="auto" w:fill="FFF3C4"/>' : ''}<w:spacing w:before="200" w:after="0" w:line="288" w:lineRule="auto"/><w:ind w:left="${tw(3)}" w:right="${tw(3)}"/>`) : !gotovo && (l.fakt || l.svoy) ? pisat('Интересно') : '');
    },
    drevo: (l) => zag(l.zag) + p('', kartinka('drevo', 165, (165 * OKNO_DREVA[3]) / OKNO_DREVA[2], l.zag), '<w:jc w:val="center"/>'),
    karty: (l) => zag(l.zag) + tablica([40, SH - 40], l.karty.map(([k, t, i]) => [[p('', kartinka(l.znaki ? i : `${l.id}-${i}`, 32, 32, k), '<w:spacing w:before="40" w:after="40"/>')], [p('', bukvy(k, { b: true, c, r: 17 }), '<w:spacing w:before="0" w:after="60"/>') + (gotovo && t ? p('', bukvy(t)) : linejki(2))]])) + (l.eshche && l.karty.length < 5 ? p('Tekst', bukvy(l.eshche, { b: true, c }), '<w:keepNext/><w:spacing w:before="160" w:after="0"/>') + linejki(2) : p('', '')),
    padezhi: (l) => zag(l.zag)
      + tablica([42.5, 42.5, 42.5, 42.5], [l.chisla.map(([k, t]) => [(gotovo && t ? centr(t, { b: true, c, r: 26 }) : centr('____', { r: 20 })) + centr(k, { r: 13 }, 0, 1), `${granicy('222222', ...VSE)}${cvetno ? zalit('FFF3C4') : ''}`])])
      + p('', '')
      + tablica([50, SH - 50], l.ryady.map(([k, v, forma, slova]) => { const niz = granicy('9A9A9A', 'top', 'bottom'); return [[p('', bukvy(k, { b: true })) + p('', bukvy(v, { c: SERYJ, r: 13 })), niz], [gotovo && forma ? p('', bukvy(forma, { b: true, c, r: 19 }), '<w:spacing w:before="60" w:after="0"/>') + p('', bukvy(slova), '<w:spacing w:before="0" w:after="60"/>') : linejki(2), niz]]; }))
      + p('', '') + (gotovo && l.razbor ? slovo('Разбор', l.razbor) : pisat('Разбор', 3)),
    bukvy: (l) => { const h = Math.min(26, Math.floor(200 / l.bukvy.length)); return zag(l.zag) + tablica([26, 6, SH - 32], l.bukvy.map(([b, t], i) => [
      [centr(b || ' ', { b: true, c: '222222', r: Math.round(h * 1.7) }), `${granicy('222222', ...VSE)}${cvetno ? zalit(['FFD84D', 'FF9DB2', '8FD0F0', 'A8D98A', 'FFB067', 'C9AEE8'][i % 6]) : ''}`],
      [p('', '')],
      [gotovo && t ? p('', poBukve(t, b).map(([s, zhirno]) => bukvy(s, zhirno ? { b: true, c, r: 22 } : { r: 22 })).join('')) : linejki(1)],
    ])) + (l.eshche && l.bukvy.length < 7 ? p('Tekst', bukvy(l.eshche, { b: true, c }), '<w:keepNext/><w:spacing w:before="160" w:after="0"/>') + linejki(2) : p('', '')); },
    cveta: (l) => zag(l.zag) + tablica([16, 6, SH - 22], l.cveta.flatMap(({ cvet, name, chto, kto }, i) => [...(i ? [[[p('', '')], [p('', '')], [p('', '')]]] : []), [
      [p('', ''), `<w:tcBorders>${['top', 'left', 'bottom', 'right'].map((s) => `<w:${s} w:val="single" w:sz="8" w:space="0" w:color="222222"/>`).join('')}</w:tcBorders>${cvetno ? `<w:shd w:val="clear" w:color="auto" w:fill="${cvet.slice(1).toUpperCase()}"/>` : ''}`],
      [p('', '')],
      [p('', bukvy(name, { b: true, r: 17 }), '<w:spacing w:before="0" w:after="40"/>') + (gotovo ? p('', bukvy(chto)) + (kto.length ? p('', `${bukvy('В этом проекте: ', { b: true, c: SERYJ, r: 12 })}${bukvy(`${kto.join(', ')}.`, { r: 12 })}`) : '') : linejki(2))],
    ]])) + p('', ''),
    spisok: (l) => zag(l.zag) + l.punkty.map((t, i) => p('Tekst', run(`${i + 1}. ${t}`), `<w:ind w:left="${tw(8)}" w:hanging="${tw(8)}"/>`)).join('') + (l.eshche ? p('Tekst', bukvy(l.eshche, { b: true, c }), '<w:keepNext/><w:spacing w:before="240" w:after="0"/>') + linejki(5) : ''),
  };
  const telo = listy.map((l) => LISTY[l.tip](l)).join('');
  const sObl = listy[0]?.tip === 'oblozhka';
  const [vverhu, vnizu, sleva, sprava] = [POLYA.v, POLYA.n, POLYA.l, POLYA.p].map(tw);
  const list = `<w:sectPr><w:footerReference w:type="default" r:id="rId3"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="${vverhu}" w:right="${sprava}" w:bottom="${vnizu}" w:left="${sleva}" w:header="567" w:footer="454" w:gutter="0"/>${sObl ? '<w:titlePg/>' : ''}</w:sectPr>`;
  const mel = '<w:rPr><w:color w:val="5B5B5B"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr>';
  const niz = `${XML}<w:ftr ${W}><w:p><w:pPr><w:jc w:val="center"/></w:pPr>${['begin', '', 'separate', 't', 'end'].map((v) => `<w:r>${mel}${v === '' ? '<w:instrText xml:space="preserve"> PAGE </w:instrText>' : v === 't' ? '<w:t>2</w:t>' : `<w:fldChar w:fldCharType="${v}"/>`}</w:r>`).join('')}</w:p></w:ftr>`;
  const stili = `${XML}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/><w:color w:val="222222"/><w:sz w:val="30"/><w:szCs w:val="30"/><w:lang w:val="ru-RU" w:eastAsia="ru-RU" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault/></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${stil('Tekst', 'Текст листа', '', '<w:spacing w:before="0" w:after="140" w:line="283" w:lineRule="auto"/>')}${stil('Heading1', 'heading 1', 'Tekst', '<w:keepNext/><w:pageBreakBefore/><w:spacing w:before="0" w:after="160"/><w:outlineLvl w:val="0"/>', `<w:b/><w:bCs/><w:color w:val="${c}"/><w:sz w:val="56"/><w:szCs w:val="56"/>`)}${stil('Soderzhanie', 'Слово «Содержание»', 'Tekst', '<w:pageBreakBefore/><w:spacing w:before="0" w:after="320"/>', `<w:b/><w:bCs/><w:color w:val="${c}"/><w:sz w:val="56"/><w:szCs w:val="56"/>`)}${stil('TOC1', 'toc 1', '', `<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="${tw(SH)}"/></w:tabs><w:spacing w:before="0" w:after="${listy.length > 24 ? 40 : 120}"/>`)}</w:styles>`;
  return zip({
    '[Content_Types].xml': `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="${T}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${T}.styles+xml"/><Override PartName="/word/settings.xml" ContentType="${T}.settings+xml"/><Override PartName="/word/footer1.xml" ContentType="${T}.footer+xml"/></Types>`,
    '_rels/.rels': svyazi([['officeDocument', 'word/document.xml']]),
    'word/document.xml': `${XML}<w:document ${W}><w:body>${telo}${list}</w:body></w:document>`,
    'word/_rels/document.xml.rels': svyazi([['styles', 'styles.xml'], ['settings', 'settings.xml'], ['footer', 'footer1.xml'], ...media.map((_, i) => ['image', `media/risunok${i + 1}.jpeg`])]),
    'word/styles.xml': stili,
    'word/settings.xml': NASTROYKI,
    'word/footer1.xml': niz,
    ...Object.fromEntries(media.map(([, b], i) => [`word/media/risunok${i + 1}.jpeg`, b])),
  });
}
