// Файл Word с рамкой и штампом. Рамка — прямоугольник в верхнем колонтитуле, штамп — обычная таблица в нижнем:
// слова в нём меняют двойным щелчком, а номера листов Word ставит сам. Порядок элементов задан схемой, как в docx.js.
import { esc, NASTROYKI, run, stil, svyazi, T, tw, W, XML, zip } from './docx.js';
import { BOK, FORMY, LISTY, mesto, PT, ramka, tonkaya, VERH, VIDY, vmestit, vStroku } from './shtamp.js';
import { shirina } from './shirina-arial.js';

const V = `${W} xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"`;
const pt = (mm) => `${Math.round((mm / PT) * 100) / 100}pt`;
const kroshka = (vnutri = '') => `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr></w:pPr>${vnutri}</w:p>`;
const gde = (x, y, w, h, eshche = '') => `position:absolute;margin-left:${pt(x)};margin-top:${pt(y)};width:${pt(w)};height:${pt(h)};${eshche}z-index:-251658240;mso-position-horizontal-relative:page;mso-position-vertical-relative:page`;
const pryam = (id, x, y, w, h) => `<w:r><w:pict><v:rect id="${id}" style="${gde(x, y, w, h)}" filled="f" strokecolor="black" strokeweight="1.42pt"/></w:pict></w:r>`;

/** Обозначение вверх ногами — надпись WordArt: повернуть слова на 180° в таблице Word не умеет. */
const WORDART = '<v:shapetype id="_x0000_t136" coordsize="21600,21600" o:spt="136" adj="10800" path="m@7,l@8,m@5,21600l@6,21600e"><v:formulas><v:f eqn="sum #0 0 10800"/><v:f eqn="prod #0 2 1"/><v:f eqn="sum 21600 0 @1"/><v:f eqn="sum 0 0 @2"/><v:f eqn="sum 21600 0 @3"/><v:f eqn="if @0 @3 0"/><v:f eqn="if @0 21600 @1"/><v:f eqn="if @0 0 @2"/><v:f eqn="if @0 @4 21600"/><v:f eqn="mid @5 @6"/><v:f eqn="mid @8 @5"/><v:f eqn="mid @7 @8"/><v:f eqn="mid @6 @7"/><v:f eqn="sum @6 0 @5"/></v:formulas><v:path textpathok="t" o:connecttype="custom" o:connectlocs="@9,0;@10,10800;@11,21600;@12,10800" o:connectangles="270,180,90,0"/><v:textpath on="t" fitshape="t"/><v:handles><v:h position="#0,bottomRight" xrange="6629,14971"/></v:handles><o:lock v:ext="edit" text="t" shapetype="t"/></v:shapetype>';
function vverhNogami(t) {
  const { r, stroki: [s] } = vmestit(vStroku(t), VERH.w, VERH.h, 14);
  const [w, h] = [shirina(s, r * PT), r * PT * 0.72]; // trim: буквы занимают всю высоту фигуры, 0,72 — рост заглавных
  return `<w:r><w:pict>${WORDART}<v:shape id="grafa26" type="#_x0000_t136" style="${gde(20 + (VERH.w - w) / 2, 5 + (VERH.h - h) / 2, w, h, 'rotation:180;')}" fillcolor="black" stroked="f"><v:textpath style="font-family:&quot;Arial&quot;;font-size:${r}pt;font-style:italic" trim="t" string="${esc(s).replace(/"/g, '&quot;')}"/></v:shape></w:pict></w:r>`;
}

const kegl = (r) => `<w:rPr><w:sz w:val="${Math.round(r * 2)}"/><w:szCs w:val="${Math.round(r * 2)}"/></w:rPr>`;
const pole = (chto, vidno, r) => ['begin', 'separate', 'end'].map((x, i) => `${i === 1 ? `<w:r>${r}<w:instrText xml:space="preserve"> ${chto} </w:instrText></w:r>` : ''}${i === 2 ? `<w:r>${r}<w:t>${esc(vidno)}</w:t></w:r>` : ''}<w:r>${r}<w:fldChar w:fldCharType="${x}"/></w:r>`).join('');
const STORONY = ['top', 'left', 'bottom', 'right'];
const granicy = (t) => `<w:tcBorders>${STORONY.map((s, i) => `<w:${s} ${t[i] ? `w:val="single" w:sz="${t[i]}" w:space="0" w:color="000000"` : 'w:val="nil"'}/>`).join('')}</w:tcBorders>`;
const [TOLSTO, TONKO] = [12, 4]; // восьмые доли пункта: 0,5 и 0,2 мм
const tablica = (vid, kol, ryady, polya = 40) => `<w:tbl><w:tblPr>${vid}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="${polya}" w:type="dxa"/><w:right w:w="${polya}" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${kol.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${ryady}</w:tbl>`;
const stroka = (h, kletki) => `<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${h}" w:hRule="exact"/></w:trPr>${kletki}</w:tr>`;

/** Штамп таблицей: клетки разной высоты и ширины собираем объединением. avto — номера листов полями Word.
 * otstup меньше места штампа на 15 (полтолщины линии): Word ставит таблицу по наружному краю линии, рамку — по середине. */
function shtamp(sh, otstup, avto) {
  const osi = (a, b) => [...new Set(sh.kletki.flatMap((c) => [c[a], c[a] + c[b]]))].sort((p, q) => p - q);
  const [X, Y] = [osi('x', 'w'), osi('y', 'h')];
  const shir = (a, b) => tw(b) - tw(a);
  const ryady = Y.slice(1).map((y2, j) => {
    const y = Y[j];
    const kletki = sh.kletki.filter((c) => c.y < y2 && c.y + c.h > y).sort((a, b) => a.x - b.x).map((c) => {
      const [x2, niz] = [c.x + c.w, c.y + c.h];
      const [pervaya, poslednyaya] = [c.y === y, niz === y2];
      const kolonok = X.indexOf(x2) - X.indexOf(c.x);
      const liniya = (gde2) => (tonkaya(sh, gde2, x2) ? TONKO : TOLSTO);
      const { r } = vmestit(c.t, c.w, c.h, c.r);
      const chto = avto[c.id];
      const vnutri = !pervaya || (!c.t.trim() && !chto) ? '' : chto ? pole(chto, c.t || '1', kegl(r)) : `<w:r>${kegl(r)}<w:t xml:space="preserve">${esc(c.t.trim())}</w:t></w:r>`;
      return `<w:tc><w:tcPr><w:tcW w:w="${shir(c.x, x2)}" w:type="dxa"/>${kolonok > 1 ? `<w:gridSpan w:val="${kolonok}"/>` : ''}${pervaya && poslednyaya ? '' : `<w:vMerge${pervaya ? ' w:val="restart"' : ''}/>`}${granicy([pervaya && liniya(c.y), TOLSTO, poslednyaya && liniya(niz), TOLSTO])}<w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:pStyle w:val="Shtamp"/>${c.l ? '<w:jc w:val="left"/>' : ''}</w:pPr>${vnutri}</w:p></w:tc>`;
    });
    return stroka(shir(y, y2), kletki.join(''));
  });
  return tablica(`<w:tblW w:w="${tw(sh.w)}" w:type="dxa"/><w:tblInd w:w="${otstup}" w:type="dxa"/>`, X.slice(1).map((x, i) => shir(X[i], x)), ryady.join(''));
}
/** Графы слева от рамки: узкая таблица со словами снизу вверх. */
function boka(H) {
  const vsego = BOK.reduce((s, [, h]) => s + h, 0);
  const kletka = (w, t) => `<w:tc><w:tcPr><w:tcW w:w="${tw(w)}" w:type="dxa"/>${granicy([TOLSTO, TOLSTO, TOLSTO, TOLSTO])}<w:textDirection w:val="btLr"/><w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:pStyle w:val="Shtamp"/></w:pPr>${t ? `<w:r>${kegl(8)}<w:t>${t}</w:t></w:r>` : ''}</w:p></w:tc>`;
  return tablica(`<w:tblpPr w:leftFromText="0" w:rightFromText="0" w:vertAnchor="page" w:horzAnchor="page" w:tblpX="${tw(8)}" w:tblpY="${tw(H - 5 - vsego)}"/><w:tblW w:w="${tw(12)}" w:type="dxa"/>`, [tw(5), tw(7)], [...BOK].reverse().map(([t, h]) => stroka(tw(h), kletka(5, t) + kletka(7, ''))).join(''), 0);
}

const stili = (shir) => `${XML}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="28"/><w:szCs w:val="28"/><w:lang w:val="ru-RU" w:eastAsia="ru-RU" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault/></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${stil('Tekst', 'Текст работы', '', '<w:spacing w:line="360" w:lineRule="auto"/><w:ind w:firstLine="850"/><w:jc w:val="both"/>')}${stil('Heading1', 'heading 1', 'Tekst', '<w:keepNext/><w:pageBreakBefore/><w:spacing w:after="240" w:line="360" w:lineRule="auto"/><w:ind w:firstLine="850"/><w:outlineLvl w:val="0"/>', '<w:b/><w:bCs/>')}${stil('Heading2', 'heading 2', 'Tekst', '<w:keepNext/><w:spacing w:before="240" w:after="120" w:line="360" w:lineRule="auto"/><w:ind w:firstLine="850"/><w:outlineLvl w:val="1"/>', '<w:b/><w:bCs/>')}${stil('Soderzhanie', 'Слово «Содержание»', 'Tekst', '<w:spacing w:after="240" w:line="360" w:lineRule="auto"/><w:jc w:val="center"/>', '<w:b/><w:bCs/>')}${stil('TOC1', 'toc 1', '', `<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="${shir}"/></w:tabs><w:spacing w:line="360" w:lineRule="auto"/>`)}${stil('TOC2', 'toc 2', '', `<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="${shir}"/></w:tabs><w:spacing w:line="360" w:lineRule="auto"/><w:ind w:left="284"/>`)}${stil('Shtamp', 'Слова в штампе', '', '<w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/>', '<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/><w:i/><w:iCs/><w:sz w:val="16"/><w:szCs w:val="16"/>')}</w:styles>`;

/** Заготовка работы: [заголовок, уровень, текст]. */
const CHASTI = [
  ['Введение', 1, ['О чём эта работа и почему тема важна.', 'Цель: что нужно сделать или рассчитать. Задачи: 1) изучить литературу; 2) выполнить расчёт; 3) сделать выводы.']],
  ['1 Общая часть', 1, []],
  ['1.1 Постановка задачи', 2, ['Что дано и что требуется получить.']],
  ['1.2 Обзор литературы', 2, ['Что уже известно по теме. Откуда взяли, показывайте номером источника в квадратных скобках [1].']],
  ['2 Расчётная часть', 1, []],
  ['2.1 Исходные данные', 2, ['Числа, схемы и условия, с которых начинается расчёт.']],
  ['2.2 Расчёт', 2, ['Ход работы по шагам, таблицы и рисунки.']],
  ['Заключение', 1, ['Что получилось и к каким выводам вы пришли.']],
  ['Список использованных источников', 1, ['1 Фамилия И. О. Название книги. – Город : Издательство, год. – 200 с.', '2 Название статьи // Название сайта. – URL: адрес страницы (дата обращения: 01.01.2027).']],
];
function rabota(nachat) {
  let str = nachat;
  const abz = (st, t) => `<w:p><w:pPr><w:pStyle w:val="${st}"/></w:pPr>${t}</w:p>`;
  const znak = (x) => `<w:r><w:fldChar w:fldCharType="${x}"/></w:r>`;
  const soderzhanie = CHASTI.map(([z, u], i) => { if (u === 1) str++; return abz(`TOC${u}`, `${i ? '' : `${znak('begin')}<w:r><w:instrText xml:space="preserve"> TOC \\o "1-2" \\h \\z \\u </w:instrText></w:r>${znak('separate')}`}${run(z)}<w:r><w:tab/></w:r>${run(String(str))}${i === CHASTI.length - 1 ? znak('end') : ''}`); }).join('');
  return abz('Soderzhanie', run('Содержание')) + soderzhanie + CHASTI.map(([z, u, t]) => abz(`Heading${u}`, run(z)) + t.map((x) => abz('Tekst', run(x))).join('')).join('');
}
const TEKST = { zapiska: rabota, dalshe: () => `<w:p><w:pPr><w:pStyle w:val="Tekst"/></w:pPr>${run('Пишите здесь. Рамка со штампом сама появится на каждом новом листе.')}</w:p>`, pusto: () => `<w:p><w:pPr><w:jc w:val="center"/></w:pPr>${run('Напишите здесь свой текст')}</w:p>` };

/** d — поля формы (см. shtamp.js), bok — графы слева от рамки. */
export function docxShtamp(vid, format, d, { bok = false } = {}) {
  const [w, h] = LISTY[format];
  const { listy } = VIDY[vid];
  const r = ramka(format);
  const nachat = /^\d+$/.test(d.list ?? '') ? Number(d.list) : 0;
  const polya = { l: r.x + 5, p: 10, v: 15 }; // от рамки до текста по бокам не меньше 3 мм, сверху и снизу не меньше 10
  const chasti = {};
  const ssylki = [];
  listy.forEach((forma, i) => {
    const sh = FORMY[forma]({ ...d, list: nachat ? String(nachat + i) : d.list });
    const tip = listy.length > 1 && !i ? 'first' : 'default';
    const avto = nachat ? { list: 'PAGE', ...(nachat === 1 && !d.listov?.trim() ? { listov: 'NUMPAGES' } : {}) } : {};
    const verh = `${bok ? boka(h) : ''}${kroshka(`${pryam('ramka', r.x, r.y, r.w, r.h)}${forma === 'forma1' ? pryam('ramka26', r.x, r.y, VERH.w, VERH.h) + (d.shifr?.trim() ? vverhNogami(d.shifr) : '') : ''}`)}`;
    const niz = sh.kletki.length ? `<w:p><w:pPr><w:pStyle w:val="Shtamp"/><w:spacing w:before="0" w:after="0" w:line="${tw(10)}" w:lineRule="exact"/></w:pPr></w:p>${shtamp(sh, tw(mesto(format, sh).x) - tw(polya.l) - 15, avto)}${kroshka()}` : kroshka();
    for (const [chto, korob, telo] of [['header', 'hdr', verh], ['footer', 'ftr', niz]]) {
      chasti[`word/${chto}${i + 1}.xml`] = `${XML}<w:${korob} ${V}>${telo}</w:${korob}>`;
      ssylki.push([chto, tip, `${chto}${i + 1}.xml`]);
    }
  });
  const visota = FORMY[listy.at(-1)]({}).h; // нижнее поле — по последнему штампу: на первом листе Word сам поднимет текст над высоким
  const list = `<w:sectPr>${ssylki.map(([chto, tip], i) => `<w:${chto}Reference w:type="${tip}" r:id="rId${i + 3}"/>`).join('')}<w:pgSz w:w="${tw(w)}" w:h="${tw(h)}"${w > h ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="${tw(polya.v)}" w:right="${tw(polya.p)}" w:bottom="${tw(5 + visota + 10)}" w:left="${tw(polya.l)}" w:header="283" w:footer="${tw(5) - 20}" w:gutter="0"/>${nachat ? `<w:pgNumType w:start="${nachat}"/>` : ''}${listy.length > 1 ? '<w:titlePg/>' : ''}</w:sectPr>`;
  return zip({
    '[Content_Types].xml': `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${T}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${T}.styles+xml"/><Override PartName="/word/settings.xml" ContentType="${T}.settings+xml"/>${ssylki.map(([chto, , f]) => `<Override PartName="/word/${f}" ContentType="${T}.${chto}+xml"/>`).join('')}</Types>`,
    '_rels/.rels': svyazi([['officeDocument', 'word/document.xml']]),
    'word/document.xml': `${XML}<w:document ${W}><w:body>${(TEKST[vid] ?? (() => '<w:p/>'))(nachat || 1)}${list}</w:body></w:document>`,
    'word/_rels/document.xml.rels': svyazi([['styles', 'styles.xml'], ['settings', 'settings.xml'], ...ssylki.map(([chto, , f]) => [chto, f])]),
    'word/styles.xml': stili(tw(w - polya.l - polya.p)),
    'word/settings.xml': NASTROYKI,
    ...chasti,
  });
}
