// Бумажные фигурки с опорой и на палец: общее для вертепа и защитников.
// Данные в scripts/risunki/<папка>/: <имя>.json (контур, линия выреза с опорой, клетки), <имя>.jpg (цвет), listy.json (раскладка по листам).
import { readFileSync } from 'node:fs';
import { P, sheet } from './listy.mjs';

const f = (v) => Number(v.toFixed(2));
const INK = '#2b2b2b';
let clips = 0;

/** names — { имя файла: подпись на табличке }; plate — цвет таблички, strip — краёв полоски. */
export const figurki = (dir, names, { plate = '#6b4226', strip = '#e9d3b4', gray = '#6b5a45' } = {}) => {
  const IN = `scripts/risunki/${dir}/`;
  const read = (n) => JSON.parse(readFileSync(`${IN}${n}.json`, 'utf8'));
  const jpg = (n) => `data:image/jpeg;base64,${readFileSync(`${IN}${n}.jpg`).toString('base64')}`;
  const LISTY = read('listy');
  const FIG = Object.fromEntries(Object.keys(names).map((n) => [n, read(n)]));
  const JPG = Object.fromEntries(Object.keys(names).map((n) => [n, jpg(n)]));

  /** Сама фигурка в точках картинки: цветная обрезана по линии выреза, чтобы белый фон не закрывал соседей. */
  const risunok = (name, v, color) => {
    const { w, h, k, d } = FIG[name];
    const id = `f${++clips}`;
    return color
      ? `<clipPath id="${id}"><path transform="translate(${-v.left} 0) scale(${1 / k})" d="${v.cut}"/></clipPath><g transform="translate(${v.left} 0)"><image href="${JPG[name]}" width="${w}" height="${h}" clip-path="url(#${id})"/></g>`
      : `<path transform="translate(${v.left} 0) scale(${1 / k})" d="${d}" fill="#111" fill-rule="evenodd"/>`;
  };
  /** Фигурка на листе: x, y — угол её клеток в раскладке, мм. */
  const figura = ([name, x, y, rot], kind, color) => {
    const fig = FIG[name];
    const v = fig[kind];
    const s = v.mm;
    const [gw, gh] = [v.grid[0].length, v.grid.length];
    const feet = fig.h - 26; // ноги стоят на верхнем крае таблички
    const { x: mid, bottom, half, front } = v.base;
    const mm = (n) => n / s;
    const line = `stroke="${INK}" stroke-width="${mm(0.35)}"`;
    const fold = `stroke="#777" stroke-width="${mm(0.3)}" stroke-dasharray="${mm(1.6)} ${mm(1.2)}"`;
    const t = (words, tx, ty, size, fill, extra = '') => `<text x="${f(tx)}" y="${f(ty)}" font-size="${f(mm(size))}" font-weight="700" style="fill:${fill}"${extra}>${words}</text>`;
    const mitte = (feet + bottom) / 2;
    const base = kind === 'stoit'
      ? `<rect x="${mid - half}" y="${feet}" width="${2 * half}" height="${bottom - feet}" fill="${color ? strip : '#fff'}"/><rect x="${mid - front / 2}" y="${feet}" width="${front}" height="${bottom - feet}" fill="${color ? plate : '#fff'}" ${color ? '' : line}/>` +
        `<path d="M${mid - front / 2} ${feet}V${bottom}M${mid + front / 2} ${feet}V${bottom}" ${fold}/>` +
        t(names[name], mid, mitte + mm(1.75), Math.min(5, (front * s - 4) / (0.68 * names[name].length)), color ? '#fff' : INK) +
        [-1, 1].map((k) => t('назад', mid + k * (front / 2 + mm(14)), mitte + mm(1.2), 3.6, gray)).join('')
      : `<rect x="${mid - half}" y="${feet}" width="${2 * half}" height="${bottom - feet}" fill="${color ? strip : '#fff'}"/><path d="M${mid - half} ${feet}H${mid + half}" ${line}/><path d="M${mid + half - mm(8)} ${feet}V${bottom}" ${fold}/>` +
        t(names[name], mid, mitte + mm(1.2), 3.6, INK) + t('клей', mid + half - mm(4), mitte + mm(0.8), 2.4, '#8a7a66');
    const at = rot ? `translate(${f(x + gw - 1)} ${f(y + gh - 1)}) rotate(180)` : `translate(${f(x + 1)} ${f(y + 1)})`;
    return `<g transform="${at} scale(${s})">${risunok(name, v, color)}${base}<path transform="scale(${1 / fig.k})" d="${v.cut}" fill="none" stroke="#999" stroke-width="${f(mm(0.3) * fig.k)}" stroke-dasharray="${f(mm(2) * fig.k)} ${f(mm(1.5) * fig.k)}"/></g>`;
  };
  const listy = (kind, color, extra = []) => LISTY[kind].map((list, i) => sheet(P, list.map((it) => figura(it, kind, color)).join('') + (extra[i] ?? '')));
  /** Готовая фигурка на сцене: середина в x, ноги на y; тонкий белый ободок, края полоски загнуты назад. label — табличка с именем, kray — цвет линии вокруг ободка. */
  const naStsene = (name, x, y, color, label = true, big = 1, kray = color ? '#0004' : '#999') => {
    const fig = FIG[name];
    const v = fig.stoit;
    const s = v.mm * big;
    const { x: mid, top, bottom, front } = v.base;
    const feet = fig.h - 26;
    const c = `f${++clips}`;
    const words = label ? `<rect x="${mid - front / 2}" y="${feet}" width="${front}" height="${bottom - feet}" fill="${color ? plate : '#fff'}" stroke="${color ? '#0006' : INK}" stroke-width="${0.5 / s}"/><text x="${mid}" y="${(feet + bottom) / 2 + 1.75 / v.mm}" font-size="${f(Math.min(5, (front * v.mm - 4) / (0.68 * names[name].length)) / v.mm)}" font-weight="700" style="fill:${color ? '#fff' : INK}">${names[name]}</text>` : '';
    return `<g transform="translate(${x - mid * s} ${y - feet * s}) scale(${s})"><clipPath id="${c}"><rect x="-20" y="-20" width="${v.cw + 40}" height="${top + 20 - 1 / s}"/><rect x="${mid - front / 2}" y="${top - 2 / s}" width="${front}" height="${feet - top + 2 / s}"/></clipPath><g clip-path="url(#${c})"><path transform="scale(${1 / fig.k})" d="${v.cut}" fill="#fff" stroke="${kray}" stroke-width="${f((0.6 / s) * fig.k)}"/>${risunok(name, v, color)}</g>${words}</g>`;
  };
  return { FIG, JPG, LISTY, read, jpg, risunok, figura, listy, naStsene };
};
