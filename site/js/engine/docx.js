// Файл Word своими руками: docx — обычный zip с несколькими xml. Без сжатия, поэтому библиотека не нужна.
// Порядок элементов внутри w:pPr, w:rPr, w:tblPr и w:sectPr задан схемой: переставить — и Word назовёт файл повреждённым.
import { abzacy, CVETA, mesta, OFORMLENIE } from './titul.js';

const TABL = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
const crc32 = (b) => { let c = -1; for (const x of b) c = TABL[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };

/** zip без сжатия: { имя: строка | Uint8Array } → Uint8Array. */
export function zip(files) {
  const enc = new TextEncoder();
  const chasti = []; const oglavlenie = [];
  let gde = 0;
  const zapis = (vid, polya) => { // поля: [сколько байт, число]
    const v = new DataView(new ArrayBuffer(4 + polya.reduce((s, [n]) => s + n, 0)));
    v.setUint32(0, vid, true);
    let i = 4;
    for (const [n, x] of polya) { if (n === 2) v.setUint16(i, x, true); else v.setUint32(i, x, true); i += n; }
    return new Uint8Array(v.buffer);
  };
  for (const [imya, chto] of Object.entries(files)) {
    const n = enc.encode(imya);
    const b = typeof chto === 'string' ? enc.encode(chto) : chto;
    const obshchee = [[2, 20], [2, 0x800], [2, 0], [2, 0], [2, 0x5c21], [4, crc32(b)], [4, b.length], [4, b.length], [2, n.length], [2, 0]]; // дата одна на всех: 01.01.2026
    const golova = zapis(0x04034b50, obshchee);
    oglavlenie.push(zapis(0x02014b50, [[2, 20], ...obshchee, [2, 0], [2, 0], [2, 0], [4, 0], [4, gde]]), n);
    chasti.push(golova, n, b);
    gde += golova.length + n.length + b.length;
  }
  const dlina = oglavlenie.reduce((s, x) => s + x.length, 0);
  const k = Object.keys(files).length;
  const vse = [...chasti, ...oglavlenie, zapis(0x06054b50, [[2, 0], [2, 0], [2, k], [2, k], [4, dlina], [4, gde], [2, 0]])];
  const out = new Uint8Array(vse.reduce((s, x) => s + x.length, 0));
  let i = 0;
  for (const x of vse) { out.set(x, i); i += x.length; }
  return out;
}

export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '');
export const tw = (mm) => Math.round((mm * 1440) / 25.4); // миллиметры → двадцатые доли пункта
export const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
export const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
export const run = (t, { b, r } = {}) => `<w:r>${b || r ? `<w:rPr>${b ? '<w:b/><w:bCs/>' : ''}${r ? `<w:sz w:val="${r * 2}"/><w:szCs w:val="${r * 2}"/>` : ''}</w:rPr>` : ''}<w:t xml:space="preserve">${esc(t)}</w:t></w:r>`;
const abzac = (p, jc, left = 0) => `<w:p><w:pPr><w:spacing w:before="${Math.round(p.do * 20)}" w:after="0" w:line="240" w:lineRule="auto"/>${left ? `<w:ind w:left="${left}"/>` : ''}<w:jc w:val="${jc}"/></w:pPr>${run(p.t, p)}</w:p>`;

const list = (oform, cvet, konec = '') => {
  const [l, p, v, n] = OFORMLENIE[oform].polya.map(tw);
  const [vid, tolshchina] = OFORMLENIE[oform].word ?? [];
  const otstup = 28; // Word принимает отступ рамки от края листа не больше 31 пункта
  const linii = vid ? `<w:pgBorders w:offsetFrom="page">${['top', 'left', 'bottom', 'right'].map((k) => `<w:${k} w:val="${vid}" w:sz="${tolshchina}" w:space="${otstup}" w:color="${CVETA[cvet] ?? CVETA.chyornyy}"/>`).join('')}</w:pgBorders>` : '';
  return `<w:sectPr>${konec}<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="${v}" w:right="${p}" w:bottom="${n}" w:left="${l}" w:header="567" w:footer="567" w:gutter="0"/>${linii}</w:sectPr>`;
};

/** Титульный лист таблицей без линий: высота строк задана, поэтому город и год не съедут, если дописать строчку. */
function titul(d, oform) {
  const a = abzacy(d);
  const m = mesta(oform);
  const w = tw(m.w);
  const PUSTO = '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:p>'; // в ячейке нужен хотя бы один абзац
  const ryady = [['verh', 'top', 'center'], ['centr', 'center', 'center'], ['sprava', 'center', 'left'], ['niz', 'bottom', 'center']].map(([k, gde, jc], i) => `<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${tw(m.vysoty[i])}" w:hRule="atLeast"/></w:trPr><w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/><w:vAlign w:val="${gde}"/></w:tcPr>${a[k].map((p) => abzac(p, jc, k === 'sprava' ? tw(m.sprava) : 0)).join('') || PUSTO}</w:tc></w:tr>`).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="${w}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="${w}"/></w:tblGrid>${ryady}</w:tbl>`;
}

const GLAVY = {
  proekt: [
    ['ВВЕДЕНИЕ', ['Почему вы выбрали эту тему и чем она важна.', 'Цель проекта: что вы хотите узнать или сделать.', 'Задачи: 1) найти и прочитать материал по теме; 2) провести опыт, опрос или наблюдение; 3) сделать выводы и подготовить выступление.', 'Гипотеза: что, по-вашему, должно получиться.']],
    ['1 Теоретическая часть', ['Что уже известно по теме: главное из книг, учебника и статей, своими словами. Откуда взяли, показывайте номером источника в квадратных скобках [1].']],
    ['2 Практическая часть', ['Что вы сделали сами: опыт, опрос, наблюдение, модель. Опишите по шагам, добавьте фото, таблицу или рисунок.']],
    ['ЗАКЛЮЧЕНИЕ', ['Что получилось, подтвердилась ли гипотеза, чему вы научились и где это пригодится.']],
  ],
  referat: [
    ['ВВЕДЕНИЕ', ['О чём эта работа и почему тема важна.', 'Цель: что нужно выяснить. Задачи: 1) изучить литературу; 2) рассказать о главном; 3) сделать выводы.']],
    ['1 Название первой главы', ['Текст первой главы. Пишите своими словами, а откуда взяли сведения, показывайте номером источника в квадратных скобках [1].']],
    ['2 Название второй главы', ['Текст второй главы.']],
    ['ЗАКЛЮЧЕНИЕ', ['Коротко повторите главное и напишите, к каким выводам пришли.']],
  ],
};
/** Вторая часть файла: содержание, введение, главы, заключение и источники. Каждая часть с новой страницы, номера внизу по центру. */
function rabota(vid) {
  const chasti = [...(GLAVY[/proekt|issledovanie/.test(vid) ? 'proekt' : 'referat']), ['СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ', ['1 Фамилия И. О. Название книги. – Город : Издательство, год. – 200 с.', '2 Название статьи // Название сайта. – URL: адрес страницы (дата обращения: 01.01.2027).']]];
  const pole = (vid2) => `<w:r><w:fldChar w:fldCharType="${vid2}"/></w:r>`;
  const soderzhanie = chasti.map(([z], i) => `<w:p><w:pPr><w:pStyle w:val="TOC1"/></w:pPr>${i ? '' : `${pole('begin')}<w:r><w:instrText xml:space="preserve"> TOC \\o "1-2" \\h \\z \\u </w:instrText></w:r>${pole('separate')}`}${run(z)}<w:r><w:tab/></w:r>${run(String(i + 3))}${i === chasti.length - 1 ? pole('end') : ''}</w:p>`).join('');
  return `<w:p><w:pPr><w:pStyle w:val="Soderzhanie"/></w:pPr>${run('СОДЕРЖАНИЕ')}</w:p>${soderzhanie}${chasti.map(([z, t]) => `<w:p><w:pPr><w:pStyle w:val="Heading1"/>${/^\d/.test(z) ? '<w:ind w:firstLine="709"/><w:jc w:val="left"/>' : ''}</w:pPr>${run(z)}</w:p>${t.map((x) => `<w:p><w:pPr><w:pStyle w:val="Tekst"/></w:pPr>${run(x)}</w:p>`).join('')}`).join('')}`;
}

/** Стиль абзаца: имя внутри файла, имя в Word, какой стиль идёт следом, свойства абзаца и букв. */
export const stil = (id, imya, posle, pPr, rPr = '', eshche = '') => `<w:style w:type="paragraph"${/^(Soderzhanie|Tekst|Shtamp)$/.test(id) ? ' w:customStyle="1"' : ''} w:styleId="${id}"><w:name w:val="${imya}"/><w:basedOn w:val="Normal"/>${posle ? `<w:next w:val="${posle}"/>` : ''}${eshche}<w:qFormat/><w:pPr>${pPr}</w:pPr>${rPr ? `<w:rPr>${rPr}</w:rPr>` : ''}</w:style>`;
const STILI = `${XML}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="28"/><w:szCs w:val="28"/><w:lang w:val="ru-RU" w:eastAsia="ru-RU" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault/></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${stil('Tekst', 'Текст работы', '', '<w:spacing w:line="360" w:lineRule="auto"/><w:ind w:firstLine="709"/><w:jc w:val="both"/>')}${stil('Heading1', 'heading 1', 'Tekst', '<w:keepNext/><w:pageBreakBefore/><w:spacing w:after="280" w:line="360" w:lineRule="auto"/><w:jc w:val="center"/><w:outlineLvl w:val="0"/>', '<w:b/><w:bCs/>')}${stil('Heading2', 'heading 2', 'Tekst', '<w:keepNext/><w:spacing w:before="280" w:after="140" w:line="360" w:lineRule="auto"/><w:ind w:firstLine="709"/><w:outlineLvl w:val="1"/>', '<w:b/><w:bCs/>')}${stil('Soderzhanie', 'Слово «Содержание»', 'Tekst', '<w:spacing w:after="280" w:line="360" w:lineRule="auto"/><w:jc w:val="center"/>', '<w:b/><w:bCs/>')}${stil('TOC1', 'toc 1', '', '<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9354"/></w:tabs><w:spacing w:line="360" w:lineRule="auto"/>')}</w:styles>`;
const NOMER = `${XML}<w:ftr ${W}><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>2</w:t></w:r><w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>`;
export const NASTROYKI = `${XML}<w:settings ${W}><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`;

export const T = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
/** Связи: [вид, файл][] → rId1, rId2… */
export const svyazi = (ryad) => `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${ryad.map(([vid, kuda], i) => `<Relationship Id="rId${i + 1}" Type="${R}/${vid}" Target="${kuda}"/>`).join('')}</Relationships>`;

/** d — поля формы (см. titul.js), o: { oform, cvet, rabota — добавить страницы для самой работы }. */
export function docx(d, { oform = 'strogiy', cvet = 'chyornyy', rabota: vsya = false } = {}) {
  // После таблицы Word требует абзац: крошечный, чтобы не вытолкнул лишнюю страницу
  const hvost = (sect = '') => `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr>${sect}</w:pPr></w:p>`;
  const telo = vsya
    ? `${titul(d, oform)}${hvost(list(oform, cvet))}${rabota(d.vid)}${list('strogiy', cvet, '<w:footerReference w:type="default" r:id="rId3"/>')}`
    : `${titul(d, oform)}${hvost()}${list(oform, cvet)}`;
  return zip({
    '[Content_Types].xml': `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${T}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${T}.styles+xml"/><Override PartName="/word/settings.xml" ContentType="${T}.settings+xml"/>${vsya ? `<Override PartName="/word/footer1.xml" ContentType="${T}.footer+xml"/>` : ''}</Types>`,
    '_rels/.rels': svyazi([['officeDocument', 'word/document.xml']]),
    'word/document.xml': `${XML}<w:document ${W}><w:body>${telo}</w:body></w:document>`,
    'word/_rels/document.xml.rels': svyazi([['styles', 'styles.xml'], ['settings', 'settings.xml'], ...(vsya ? [['footer', 'footer1.xml']] : [])]),
    'word/styles.xml': STILI,
    'word/settings.xml': NASTROYKI,
    ...(vsya ? { 'word/footer1.xml': NOMER } : {}),
  });
}
