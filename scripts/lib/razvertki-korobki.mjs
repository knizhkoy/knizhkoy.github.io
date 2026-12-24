// Страница «Развёртка коробки»: что на ней лежит. Чертежи считает site/js/engine/korobki.js, тот же, что в конструкторе.
import { C, telo } from './razvertki-listy.mjs';
import { listikom } from './kontury.mjs';
import { P, sheet, text } from './listy.mjs';
import { cm, svgLista } from '../../site/js/engine/razvertki.js';
import { KOROBKI, listyKorobki, sobratKorobku } from '../../site/js/engine/korobki.js';
import { nozhnicy } from './ukrasheniya.mjs';

export const DIR = 'site/shablony/razvertka-korobki/';
const f = (v) => Number(v.toFixed(2));
let nomer = 2000;
const YAW = -32;

/* ---------- Готовые листы ---------- */
const listyK = (k, o) => listyKorobki(k, o).map((l) => sheet({ w: l.W, h: l.H }, svgLista(l, nomer++), false));
/** Карточка: листок с развёрткой и готовая коробка перед ним. */
const kart = (k, cvet) => {
  const o = { cvet: k.okras[0] || cvet, risunki: k.risunki, nadpisi: k.nadpisi };
  return `<rect width="100" height="100" fill="#eef4f8"/><g transform="rotate(-4 32 32)"><rect x="6.600" y="6.600" width="54" height="54" rx="1" fill="#00000018"/><rect x="5" y="5" width="54" height="54" rx="1" fill="#fff" stroke="#222" stroke-width=".5"/>${telo(k, 7, 7, 50, 50, { t: 0, yaw: 0, pitch: 0, ...o })}</g><ellipse cx="67" cy="90" rx="29" ry="5.500" fill="#0000001c"/>${telo(k, 33, 32, 66, 64, { yaw: YAW, vniz: true, ...o })}`;
};
const TSV = { kryshka: '#ffd95a', otkid: '#a9dca1', pachka: '#ffb877', korobok: '#93d3f2', lotok: '#ffa3b4', samosbor: '#e3c79a' };
const ROD = { kryshka: 'коробки с крышкой', otkid: 'коробки с откидной крышкой', pachka: 'коробки-пачки', korobok: 'спичечного коробка', lotok: 'коробки без крышки', samosbor: 'самосборной коробки' };
const IMYA = { kryshka: 'korobka-s-kryshkoy', otkid: 'korobka-s-otkidnoy-kryshkoy', pachka: 'korobka-pachka', korobok: 'spichechnyy-korobok', lotok: 'korobka-bez-kryshki', samosbor: 'samosbornaya-korobka' };
/** Размеры в сантиметрах: длина, ширина, высота и ещё свои у вида. */
const belaya = (id, [a, b, h], ekstra = {}, slovo = '') => {
  const k = sobratKorobku(id, { a: a * 10, b: b * 10, h: h * 10, ...ekstra });
  const razm = [a, b, h].map((v) => String(v).replace('.', ',')).join(' × ');
  const l = listyKorobki(k).length;
  return [id, `${IMYA[id]}-${[a, b, h].join('-').replaceAll('.', ',').replaceAll(',', '_')}`, () => listyK(k), () => kart(k, TSV[id]), `${razm} см${slovo ? `, ${slovo}` : ''}${l > 1 ? `, ${l} ${l < 5 ? 'листа' : 'листов'}` : ''}`, `Шаблон ${ROD[id]} ${razm} см`];
};

/* ---------- Коробки с узором и надписью: цветные и раскраски ---------- */
const NADPISI = [
  ['s-dnyom-rozhdeniya', 'kryshka', [80, 60, 40], 'serdechki', 'r', 'С днём рождения!'],
  ['s-novym-godom', 'kryshka', [60, 60, 50], 'yolochki', 'z', 'С Новым годом!'],
  ['lyubimoy-mame', 'kryshka', [80, 60, 40], 'goroshek', 'k', 'Любимой маме'],
  ['spasibo', 'kryshka', [70, 70, 30], 'poloski', 'zh', 'Спасибо!'],
  ['s-23-fevralya', 'otkid', [100, 70, 30], 'zvyozdochki', 'g', 'С 23 Февраля!'],
  ['s-8-marta', 'otkid', [80, 60, 40], 'serdechki', 'zh', 'С 8 Марта!'],
  ['sladosti', 'otkid', [60, 60, 60], 'kletka', 'k', 'Сладости'],
  ['chay', 'pachka', [60, 30, 90], 'poloski', 'z', 'Чай'],
  ['pechenye', 'pachka', [60, 30, 90], 'goroshek', 'b', 'Печенье'],
  ['malenkiy-podarok', 'korobok', [70, 50, 20], 'kletka', 'g', 'Маленький подарок'],
  ['lyublyu-tebya', 'korobok', [70, 50, 20], 'serdechki', 'k', 'Люблю тебя'],
  ['moi-sokrovishcha', 'korobok', [90, 60, 25], 'zvyozdochki', 'zh', 'Мои сокровища'],
];
const sNadpisyu = ([slug, id, [a, b, h], uzor, cvet, nadpis], chb) => {
  const k = sobratKorobku(id, { a, b, h }, { uzor, cvet: chb ? '' : cvet, nadpis });
  return [chb ? 'raskraski' : 'cvetnye', `korobka-${slug}${chb ? '-raskraska' : ''}`, () => listyK(k), () => kart(k, '#ffffff'), `«${nadpis}»${chb ? ', раскраска' : ''}`, `Коробка «${nadpis}», ${[a, b, h].map((v) => cm(v)).join(' × ')} см: шаблон${chb ? ', раскраска' : ''}`];
};

/* ---------- Развёртка в поле рисунка: контур и сгибы ---------- */
const put = (l) => l.map((s) => s.map(([c, p]) => (c === 'Z' ? 'Z' : `${c}${f(p[0])} ${f(p[1])}`)).join('')).join('');
const plosko = (k, x, y, m, { cvet = '#fff', lw = 0.8, dash = [2.2, 1.6], n = 0 } = {}) => {
  const { chert: c } = k.kuski.length === 1 ? k.kuski[0] : k.kuski[n];
  return `<g transform="translate(${x} ${y}) scale(${m})" stroke-linejoin="round" stroke-linecap="round"><path d="${put(c.zalivka)}" fill="${cvet}"/><path d="${put(c.sgib)}" fill="none" stroke="#555" stroke-width="${f((lw * 0.62) / m)}" stroke-dasharray="${dash.map((v) => f(v / m)).join(' ')}"/><path d="${put(c.rez)}" fill="none" stroke="#222" stroke-width="${f(lw / m)}"/></g>`;
};
const DVE_TOCHKI = [6, 1.6, 0.2, 1.6, 0.2, 1.6];
/** Размерная линия со стрелками и числом; vyn — выносные линии к точкам детали. */
const razmer = (x1, y1, x2, y2, t, { vyn = [], size = 5 } = {}) => {
  const vert = Math.abs(x1 - x2) < 0.01;
  const str = (x, y, s) => (vert ? `M${x - 0.9} ${y + s * 3}L${x} ${y}L${x + 0.9} ${y + s * 3}Z` : `M${x + s * 3} ${y - 0.9}L${x} ${y}L${x + s * 3} ${y + 0.9}Z`);
  const [cx, cy] = [(x1 + x2) / 2, (y1 + y2) / 2];
  return `<path d="M${x1} ${y1}L${x2} ${y2}${vyn.map((q) => `M${q[0]} ${q[1]}L${q[2]} ${q[3]}`).join('')}" stroke="#222" stroke-width=".25" fill="none"/><path d="${str(x1, y1, 1)}${str(x2, y2, -1)}" fill="#222"/>${text(t, vert ? cx - 1.6 : cx, vert ? cy : cy - 1.6, size, '', vert ? ` transform="rotate(-90 ${cx - 1.6} ${cy})"` : '')}`;
};
const levo = (t, x, y, size = 4.8, st = '') => `<text x="${x}" y="${y}" style="font-size:${size}px;text-anchor:start${st}">${t}</text>`;

/* ---------- Урок технологии: прочитать чертёж, начертить самому, какие бывают линии ---------- */
const VOPROSY = [
  ['Какой линией показан контур, по которому режут?', 'Сплошной толстой'],
  ['Какой линией показаны сгибы?', 'Штрихпунктирной с двумя точками'],
  ['Какой длины и ширины дно коробки?', '5 см и 4 см'],
  ['Какой высоты будет коробка?', '3 см'],
  ['Сколько сгибов нужно продавить по линейке?', '8: четыре у дна и четыре у клапанов'],
  ['Сколько клапанов мажут клеем?', '4'],
  ['Какого размера весь крест из дна и стенок?', '5 + 3 + 3 = 11 см и 4 + 3 + 3 = 10 см'],
  ['Какими сделать длину и ширину крышки, чтобы она наделась?', 'Чуть больше дна: 5,2 см и 4,2 см'],
];
const chtenie = (otvet) => {
  const k = sobratKorobku('lotok', { a: 50, b: 40, h: 30 });
  const [x, y] = [80, 62];
  return sheet(P, `${text(otvet ? 'Прочитай чертёж коробки: ответы' : 'Прочитай чертёж коробки', 105, 17, 7.4)}
${plosko(k, x, y, 1, { lw: 0.9, dash: DVE_TOCHKI })}${['дно'].map((t) => text(t, x + 25, y + 22, 4.6, '')).join('')}${[[x - 6, y - 15], [x + 56, y - 15], [x - 6, y + 55], [x + 56, y + 55]].map(([u, v]) => `<text x="${u}" y="${v}" transform="rotate(-90 ${u} ${v})" style="font-size:4px" dy="1.400">клей</text>`).join('')}
${razmer(x, y - 37, x + 50, y - 37, '5', { vyn: [[x, y - 39, x, y - 31], [x + 50, y - 39, x + 50, y - 31]] })}${razmer(x - 39, y, x - 39, y + 40, '4', { vyn: [[x - 41, y, x - 31, y], [x - 41, y + 40, x - 31, y + 40]] })}${razmer(x + 50, y + 77, x + 80, y + 77, '3', { vyn: [[x + 50, y + 71, x + 50, y + 79], [x + 80, y + 41, x + 80, y + 79]] })}
${text('Все размеры в сантиметрах. Чертёж в натуральную величину', 105, 148, 4.2, '')}
${VOPROSY.map(([v, o], i) => `${levo(`${i + 1}. ${v}`, 14, 160 + i * 14.6, 4.8)}${otvet ? levo(o, 20, 166.4 + i * 14.6, 4.8, ';font-weight:700;fill:#b30062') : `<path d="M20 ${168 + i * 14.6}H196" stroke="#a9a9a9" stroke-width=".35"/>`}`).join('')}`);
};
const setka = (x, y, n, m) => `<path d="${Array.from({ length: n * 2 + 1 }, (_, i) => `M${x + i * 5} ${y}v${m * 10}`).join('')}${Array.from({ length: m * 2 + 1 }, (_, i) => `M${x} ${y + i * 5}h${n * 10}`).join('')}" stroke="#b9d3e6" stroke-width=".25"/><path d="${Array.from({ length: n + 1 }, (_, i) => `M${x + i * 10} ${y}v${m * 10}`).join('')}${Array.from({ length: m + 1 }, (_, i) => `M${x} ${y + i * 10}h${n * 10}`).join('')}" stroke="#8fb6d3" stroke-width=".3"/>`;
const nachertite = (otvet) => {
  const [X, Y] = [15, 47];
  const dno = `<path d="M${X + 60} ${Y + 40}h60v40h-60Z" fill="${otvet ? 'none' : '#fff3b0'}" stroke="#222" stroke-width=".8"/>`;
  const kor = sobratKorobku('lotok', { a: 60, b: 40, h: 30 });
  const kr = sobratKorobku('lotok', { a: 62, b: 42, h: 15 });
  return sheet(P, `${text(otvet ? 'Начертите коробку: ответ' : 'Начертите коробку с крышкой', 105, 17, 7.4)}${text(otvet ? 'Сверху коробка, снизу крышка. Крышка шире на 2 мм с каждой стороны листа.'.replace('шире на 2 мм с каждой стороны листа', 'длиннее и шире коробки на 2 мм') : 'Дно готово: 6 × 4 см. Дочертите стенки высотой 3 см и четыре клапана шириной 1 см.', 105, 27, 4.8, '')}${text(otvet ? 'Сгибы показаны штрихами с двумя точками, контур сплошной линией.' : 'Ниже начертите крышку: 6,2 × 4,2 см, высота 1,5 см. Вырежьте и склейте.', 105, 34.5, 4.8, '')}${setka(X, Y, 18, 23)}
${otvet ? `${plosko(kor, X + 60, Y + 40, 1, { cvet: 'none', lw: 0.9, dash: DVE_TOCHKI })}${plosko(kr, X + 60, Y + 150, 1, { cvet: 'none', lw: 0.9, dash: DVE_TOCHKI })}${text('дно', X + 90, Y + 62, 5, '')}${text('крышка', X + 91, Y + 173, 5, '')}` : `${dno}${text('дно', X + 90, Y + 62, 5, '')}`}`);
};
const LINII = [
  ['Сплошная толстая', 'видимый контур. По этой линии вырезают', (x, y) => `<path d="M${x} ${y}h60" stroke-width="1"/>`],
  ['Сплошная тонкая', 'размерные и выносные линии, на них пишут размеры', (x, y) => `<path d="M${x} ${y}h60" stroke-width=".35"/><path d="M${x + 3.4} ${y - 1}L${x} ${y}L${x + 3.4} ${y + 1}ZM${x + 56.6} ${y - 1}L${x + 60} ${y}L${x + 56.6} ${y + 1}Z" fill="#222" stroke="none"/>`],
  ['Штрихпунктирная с двумя точками', 'линия сгиба на развёртке. По ней сгибают', (x, y) => `<path d="M${x} ${y}h60" stroke-width=".45" stroke-dasharray="9 1.800 .3 1.800 .3 1.800"/>`],
  ['Штриховая', 'невидимый контур: край, который закрыт другой деталью', (x, y) => `<path d="M${x} ${y}h60" stroke-width=".5" stroke-dasharray="4 1.600"/>`],
  ['Штрихпунктирная', 'осевая и центровая линии: середина детали и центр круга', (x, y) => `<path d="M${x} ${y}h60" stroke-width=".45" stroke-dasharray="9 1.800 .3 1.800"/>`],
];
const linii = () => {
  const [k, gotovaya] = ['lotok', 'kryshka'].map((id) => sobratKorobku(id, { a: 50, b: 40, h: 30, k: 12 }));
  return sheet(P, `${text('Линии чертежа', 105, 19, 8.4)}${text('Подсказка для уроков технологии', 105, 27.5, 4.8, '')}${LINII.map(([imya, zachem, ris], i) => {
    const y = 40 + i * 28;
    return `<rect x="12" y="${y}" width="186" height="24" rx="2.500" fill="${i % 2 ? '#fff' : '#f3f7fb'}" stroke="#222" stroke-width=".35"/><g fill="none" stroke="#222" stroke-linecap="butt">${ris(20, y + 12)}</g>${levo(imya, 88, y + 10, 5.6, ';font-weight:700')}${levo(zachem, 88, y + 18, zachem.length > 48 ? 3.9 : 4.4)}`;
  }).join('')}${plosko(k, 43, 214, 0.72, { lw: 0.9, dash: DVE_TOCHKI })}${telo(gotovaya, 118, 188, 70, 80, { cvet: '#ffffff', yaw: YAW })}`);
};

/* ---------- Как сделать: картинки шагов ---------- */
const fon = (inner) => `<rect width="100" height="100" fill="#fff"/>${inner}`;
const klej = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-5" y="-20" width="10" height="22" rx="1.600" fill="#e5484d" stroke="#222" stroke-width=".7"/><rect x="-5" y="-14" width="10" height="9" fill="#fff" stroke="#222" stroke-width=".6"/><rect x="-3.600" y="2" width="7.200" height="4.400" fill="#fdf6d8" stroke="#222" stroke-width=".7"/></g>`;
const linejka = (x, y, a, dl) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect width="${dl}" height="11" fill="#ffffffcc" stroke="#222" stroke-width=".7"/>${Array.from({ length: Math.floor(dl / 4) }, (_, i) => `<path d="M${2 + i * 4} 0v${i % 5 ? 2.6 : 4.6}" stroke="#222" stroke-width=".5"/>`).join('')}</g>`;
const ruchka = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0L-2 -7V-34Q0 -37 2 -34V-7Z" fill="#4a86c8" stroke="#222" stroke-width=".7" stroke-linejoin="round"/><path d="M0 0L-2 -7H2Z" fill="#eee" stroke="#222" stroke-width=".6"/></g>`;
const chisl = (t, x, y, size = 7, ug = 0) => `<text x="${x}" y="${y}" font-size="${size}" fill="#b30062" text-anchor="middle" font-family="PT Sans, Arial" font-weight="700"${ug ? ` transform="rotate(${ug} ${x} ${y})"` : ''}>${t}</text>`;
const [ZH, GOL] = ['#ffd95a', '#bfe3f5'];
const shagKryshka = () => {
  const oba = sobratKorobku('kryshka', {});
  const kor = sobratKorobku('lotok', { a: 80, b: 60, h: 40 });
  const kr = sobratKorobku('lotok', { a: 82, b: 62, h: 20 });
  return [
    fon(`${plosko(oba, 35, 17, 0.375, { cvet: ZH })}${nozhnicy(86, 74, 200, 0.55)}`),
    fon(`${plosko(kor, 27, 29, 0.55, { cvet: ZH })}${linejka(9, 63, 0, 86)}${ruchka(56, 62, 30)}`),
    fon(telo(kor, 6, 12, 88, 76, { t: 0.42, yaw: YAW * 0.6, pitch: 14, cvet: ZH })),
    fon(`${telo(kor, 4, 20, 78, 68, { t: 0.6, yaw: YAW * 0.8, pitch: 20, cvet: ZH })}${klej(86, 32, 24)}`),
    fon(`${telo(kor, 2, 2, 62, 50, { yaw: YAW, cvet: ZH })}${telo(kr, 34, 48, 64, 48, { t: 0.62, yaw: YAW * 0.8, pitch: 20, cvet: GOL })}`),
    fon(telo(oba, 10, 6, 80, 88, { yaw: YAW, cvet: ZH, cveta: Object.fromEntries(oba.detali[1].nomera.map((i) => [i, GOL])) })),
  ];
};
const shagChertezh = () => {
  const kor = sobratKorobku('lotok', { a: 80, b: 60, h: 40 });
  const kr = sobratKorobku('lotok', { a: 82, b: 62, h: 20 });
  const m = 0.52;
  const [x, y] = [50 - 40 * m, 50 - 30 * m];
  const [w, h] = [80 * m, 60 * m];
  const pr = (u, v, a, b, fill = ZH) => `<rect x="${f(u)}" y="${f(v)}" width="${f(a)}" height="${f(b)}" fill="${fill}" stroke="#222" stroke-width=".8"/>`;
  const st = 40 * m;
  const dno = `${pr(x, y, w, h)}${chisl('8', 50, y + 8)}${chisl('6', x + 5.4, 52.4)}`;
  const steny = `${pr(x, y - st, w, st, GOL)}${pr(x, y + h, w, st, GOL)}${pr(x - st, y, st, h, GOL)}${pr(x + w, y, st, h, GOL)}`;
  return [
    fon(dno),
    fon(`${steny}${dno}${chisl('4', 50, y - st / 2 + 2.6)}${chisl('4', 50, y + h + st / 2 + 2.6)}${chisl('4', x - st / 2, 52.4)}${chisl('4', x + w + st / 2, 52.4)}`),
    fon(`${plosko(kor, x, y, m, { cvet: ZH })}${[[x - 3, y - st / 2], [x + w + 3, y - st / 2], [x - 3, y + h + st / 2], [x + w + 3, y + h + st / 2]].map(([u, v]) => chisl('1', u, v + 2.2, 6)).join('')}`),
    fon(`${plosko(kr, 50 - 41 * 0.66, 50 - 31 * 0.66, 0.66, { cvet: GOL })}${chisl('8,2', 50, 39)}${chisl('6,2', 29.5, 52.4, 7, -90)}${chisl('2', 50, 25.4)}${chisl('2', 84, 52.4)}`),
  ];
};
const shagSamosbor = () => {
  const k = sobratKorobku('samosbor', { a: 100, b: 80, h: 40, s: 2 });
  const s = (t, o = {}) => fon(telo(k, 5, 8, 90, 84, { t, yaw: YAW * Math.max(t, 0.25), pitch: 24 * t, cvet: TSV.samosbor, ...o }));
  return [s(0), s(0.5, { yaw: -24, pitch: 20 }), s(0.74, { yaw: -28, pitch: 24 }), s(1)];
};

/* ---------- Что на странице ---------- */
export const SPISOK = [
  ...[[5, 5, 5], [6, 6, 4], [8, 6, 4], [9, 5, 4], [10, 7, 3], [12, 8, 3], [10, 10, 4], [14, 9, 4]].map((r) => belaya('kryshka', r)),
  ...[[6, 6, 6], [8, 6, 4], [10, 7, 3], [12, 8, 3]].map((r) => belaya('otkid', r)),
  belaya('pachka', [6, 3, 9]), belaya('pachka', [5, 3, 12]), belaya('pachka', [4, 4, 12]), belaya('pachka', [7, 2, 10]),
  belaya('korobok', [5, 3.8, 1.5], {}, 'как настоящий'), belaya('korobok', [7, 5, 2]), belaya('korobok', [9, 6, 2.5]), belaya('korobok', [12, 7, 3]),
  ...[[6, 6, 3], [9, 6, 3], [12, 8, 4], [15, 10, 4]].map((r) => belaya('lotok', r)),
  belaya('samosbor', [7, 5, 2.5]), belaya('samosbor', [12, 8, 4]), belaya('samosbor', [20, 15, 5]),
  ...NADPISI.map((n) => sNadpisyu(n, false)),
  ...NADPISI.map((n) => sNadpisyu(n, true)),
  ['zadaniya', 'chertezh-korobki-3-klass', () => [chtenie(false), chtenie(true)], () => listikom(chtenie(false)), 'Прочитай чертёж, с ответами', 'Чертёж коробки: восемь вопросов для 3 класса, на втором листе ответы'],
  ['zadaniya', 'nachertite-korobku', () => [nachertite(false), nachertite(true)], () => listikom(nachertite(false)), 'Начертите сами, по клеткам', 'Развёртка коробки по клеткам: дочертить стенки и крышку, на втором листе ответ'],
  ['zadaniya', 'linii-chertezha', () => [linii()], () => listikom(linii()), 'Линии чертежа, памятка', 'Линии чертежа: памятка с названиями и назначением'],
];
export const SHAGI = [['s-kryshkoy', shagKryshka], ['nachertit', shagChertezh], ['samosbor', shagSamosbor]];

/** Большая картинка: разные коробки на столе и лист с чертежом. */
const stol = () => {
  const N = Object.fromEntries(NADPISI.map((n) => [n[0], n]));
  const kor = (slug, x, y, w, h) => {
    const [, id, [a, b, vys], uzor, cvet, nadpis] = N[slug];
    const k = sobratKorobku(id, { a, b, h: vys }, { uzor, cvet, nadpis });
    return `<ellipse cx="${x + w / 2 + 6}" cy="${y + h - 16}" rx="${w * 0.48}" ry="${h * 0.1}" fill="#00000022"/>${telo(k, x, y, w, h, { yaw: YAW, vniz: true, cvet: k.okras[0], risunki: k.risunki, nadpisi: k.nadpisi })}`;
  };
  const belyy = sobratKorobku('kryshka', {});
  const l = listyKorobki(belyy)[0];
  return `<rect width="540" height="360" fill="#ecd9b8"/><path d="M0 74H540M0 150H540M0 226H540M0 302H540" stroke="#dcc498" stroke-width="1.500"/>
<g transform="translate(22 20) rotate(-6)"><rect x="4" y="5" width="126" height="178" fill="#0000001f"/><rect width="126" height="178" fill="#fff" stroke="#222"/><svg width="126" height="178" viewBox="0 0 ${l.W} ${l.H}">${svgLista(l, nomer++)}</svg></g>
${kor('s-dnyom-rozhdeniya', 176, 6, 178, 168)}${kor('chay', 366, 4, 150, 178)}
${kor('sladosti', 10, 186, 170, 172)}${kor('malenkiy-podarok', 186, 218, 178, 128)}${kor('s-23-fevralya', 366, 178, 168, 172)}${nozhnicy(330, 212, 24, 1.5)}`;
};
export const SCENA = ['razvertka-korobki', stol];
export { C, KOROBKI, NADPISI };
