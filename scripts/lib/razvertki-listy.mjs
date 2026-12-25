// Листы и картинки для страниц о развёртках. Чертежи считает тот же движок, что и конструктор на сайте.
import { L, P, sheet, text } from './listy.mjs';
import { FIGURY, listy, podpis, rakurs, sobrat, svgLista, vid } from '../../site/js/engine/razvertki.js';
import { nozhnicy } from './ukrasheniya.mjs';

export const [C, B] = ['cvet', 'chb'];
const f = (v) => Number(v.toFixed(2));
export const TSVET = { kub: '#ffd95a', paral: '#ffb877', prizma: '#93d3f2', piramida: '#ffe07a', uspiramida: '#f2c48d', cilindr: '#a9dca1', konus: '#ffa3b4', uskonus: '#f3b3e0', tetraedr: '#ffb7a3', oktaedr: '#9adbd0', dodekaedr: '#c9b8f4', ikosaedr: '#a8caf8' };
let nomer = 0;
/** Рисунок фигуры или её раскладки в прямоугольнике x, y, w, h. */
export const telo = (net, x, y, w, h, o = {}) => `<g transform="translate(${f(x)} ${f(y)})">${vid(net, { w, h, pole: 1.5, yaw: rakurs(net), ...o })}</g>`;
/** Готовый лист: размеры в миллиметрах, m — цветной или контурный. */
export const listFigury = (id, r, m, o = {}) => {
  const net = sobrat(id, r, o);
  return listy(net.chert, { cvet: m === C ? TSVET[id] : '', sNomerami: o.nomera, podpis: podpis(net) }).map((l) => sheet({ w: l.W, h: l.H }, svgLista(l, nomer++), false));
};
/** Картинка карточки: листок с раскладкой и готовая фигура перед ним. */
export const kartFigury = (id, r, m, o = {}) => {
  const net = sobrat(id, r, o);
  const c = m === C ? (o.cvet ?? TSVET[id]) : '#ffffff';
  return `<rect width="100" height="100" fill="${m === C ? '#eef4f8' : '#f6f5f1'}"/><g transform="rotate(-4 32 32)"><rect x="6.6" y="6.600" width="52" height="52" rx="1" fill="#00000018"/><rect x="5" y="5" width="52" height="52" rx="1" fill="#fff" stroke="#222" stroke-width=".5"/>${telo(net, 8, 8, 46, 46, { t: 0, yaw: 0, pitch: 0, cvet: c })}</g><ellipse cx="65" cy="93" rx="27" ry="4" fill="#0000001c"/>${telo(net, 33, 32, 64, 63, { cvet: c, ...o.vid })}`;
};

/** Плакат: тела и их развёртки на одном листе. */
const FORMULY = {
  kub: ['Куб', 'S = 6a²', 'V = a³'], paral: ['Параллелепипед', 'S = 2(ab + bh + ah)', 'V = abh'], prizma: ['Призма', 'S = Pосн · h + 2Sосн', 'V = Sосн · h'],
  piramida: ['Пирамида', 'S = Sбок + Sосн', 'V = Sосн · h : 3'], cilindr: ['Цилиндр', 'S = 2πrh + 2πr²', 'V = πr²h'], konus: ['Конус', 'S = πrl + πr²', 'V = πr²h : 3'],
  tetraedr: ['Тетраэдр', '4 треугольника', ''], oktaedr: ['Октаэдр', '8 треугольников', ''], ikosaedr: ['Икосаэдр', '20 треугольников', ''],
  dodekaedr: ['Додекаэдр', '12 пятиугольников', ''], uspiramida: ['Усечённая пирамида', 'основания подобны', ''], uskonus: ['Усечённый конус', 'S = πl(r₁ + r₂) + S₁ + S₂', ''],
};
const RAZMER = { prizma: { n: 6, a: 30, h: 60 }, konus: { d: 60, h: 70 } };
export const plakat = (m) => sheet(P, text('Фигуры и их развёртки', 105, 15.5, 8.4) + ['kub', 'paral', 'prizma', 'piramida', 'uspiramida', 'cilindr', 'konus', 'uskonus', 'tetraedr', 'oktaedr', 'dodekaedr', 'ikosaedr'].map((id, i) => {
  const [x, y] = [8 + (i % 3) * 65.5, 22 + Math.floor(i / 3) * 65.5];
  const net = sobrat(id, RAZMER[id] ?? {});
  const c = m === C ? TSVET[id] : '#ffffff';
  const [imya, s, v] = FORMULY[id];
  return `<rect x="${x}" y="${y}" width="63" height="63" rx="2" fill="#fff" stroke="#222" stroke-width=".5"/>${telo(net, x + 1.5, y + 9.5, 29, 36, { cvet: c })}${telo(net, x + 31.5, y + 9.5, 30, 36, { t: 0, yaw: 0, pitch: 0, cvet: c })}${text(imya, x + 31.5, y + 7.2, 4.6)}${text(s, x + 31.5, y + 52.5, 3.9, '')}${v ? text(v, x + 31.5, y + 58.6, 3.9, '') : ''}`;
}).join(''));

/** Задание: соединить фигуру с её развёрткой. otvet — с линиями. */
export const soedini = (nabor, zag, poryadok, m, otvet) => {
  const shag = 240 / nabor.length;
  const c = (id) => (m === C ? TSVET[id] : '#ffffff');
  const ry = (i) => 34 + i * shag;
  return sheet(P, text(zag, 105, 17, 7.4) + text(otvet ? 'Ответы' : 'Проведите линию от фигуры к её развёртке', 105, 26, 4.6, '') + nabor.map(([id, r], i) => {
    const h = shag - 6;
    const kuda = poryadok.indexOf(i);
    const net = sobrat(id, r);
    return `${telo(net, 18, ry(i), 46, h, { cvet: c(id) })}<circle cx="74" cy="${f(ry(i) + h / 2)}" r="1.6" fill="#222"/>${telo(net, 142, ry(kuda), 56, h, { t: 0, yaw: 0, pitch: 0, cvet: c(id) })}<circle cx="132" cy="${f(ry(kuda) + h / 2)}" r="1.6" fill="#222"/>${otvet ? `<path d="M74 ${f(ry(i) + h / 2)}L132 ${f(ry(kuda) + h / 2)}" stroke="#e5007d" stroke-width="1.1"/>` : ''}`;
  }).join(''));
};
export const SOEDINI = [
  [[['kub', {}], ['cilindr', {}], ['piramida', {}], ['konus', {}], ['prizma', {}]], 'Найди развёртку', [2, 4, 0, 1, 3]],
  [[['paral', {}], ['piramida', { n: 6, a: 30, h: 60 }], ['prizma', { n: 6, a: 30, h: 60 }], ['uskonus', {}], ['oktaedr', {}], ['uspiramida', {}]], 'Найди развёртку, посложнее', [3, 5, 1, 4, 0, 2]],
];

/* ---------- Как склеить: четыре картинки ---------- */
export const klej = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-5" y="-20" width="10" height="22" rx="1.6" fill="#e5484d" stroke="#222" stroke-width=".7"/><rect x="-5" y="-14" width="10" height="9" fill="#fff" stroke="#222" stroke-width=".6"/><rect x="-3.6" y="2" width="7.2" height="4.4" fill="#fdf6d8" stroke="#222" stroke-width=".7"/></g>`;
export const linejka = (x, y, a, dl) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect width="${dl}" height="11" fill="#ffd95a" stroke="#222" stroke-width=".7"/>${Array.from({ length: Math.floor(dl / 4) }, (_, i) => `<path d="M${2 + i * 4} 0v${i % 5 ? 2.6 : 4.6}" stroke="#222" stroke-width=".5"/>`).join('')}</g>`;
export const ruchka = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0L-2 -7V-34Q0 -37 2 -34V-7Z" fill="#4a86c8" stroke="#222" stroke-width=".7" stroke-linejoin="round"/><path d="M0 0L-2 -7H2Z" fill="#eee" stroke="#222" stroke-width=".6"/></g>`;
/** Чертёж куска A4 в поле 100 × 100; o.k — масштаб. */
export const cherch = (net, cvet, k, x, y, bezRazm) => { const l = listy(net.chert, { cvet, sRazmerami: !bezRazm })[0]; return `<g transform="translate(${x} ${y}) scale(${k})">${svgLista({ chto: l.chto.slice(0, -1).map((q) => ({ ...q, lw: q.lw && q.lw * 2, dash: q.dash?.map((v) => v * 2) })), slova: [] }, nomer++)}</g>`; };
export function shagi() {
  const net = sobrat('kub', { a: 50 });
  const fon = (inner) => `<rect width="100" height="100" fill="#fff"/>${inner}`;
  return [
    fon(`<rect x="5.500" y="17.500" width="90" height="64" rx="1" fill="#0000001a"/><rect x="4" y="16" width="90" height="64" rx="1" fill="#fff" stroke="#222" stroke-width=".7"/>${cherch(net, TSVET.kub, 0.303, 4, 16)}<path d="M8 74.500h15.200M8 73v3M23.200 73v3" stroke="#e5007d" stroke-width="1" fill="none"/>${linejka(5, 77, 0, 40)}`),
    fon(`${cherch(net, TSVET.kub, 0.34, -1, 12)}${nozhnicy(66, 27, 152, 0.62)}`),
    fon(`${cherch(net, TSVET.kub, 0.34, -1, 12)}${linejka(33.500, 90, -90, 78)}${ruchka(34.500, 50, 24)}`),
    fon(`${telo(net, 6, 14, 66, 70, { t: 0.62, yaw: -26, pitch: 20, cvet: TSVET.kub })}${klej(84, 34, 24)}`),
  ];
}
export { FIGURY, L, P };
