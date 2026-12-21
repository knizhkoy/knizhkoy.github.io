// Раскраски по номерам (участками) — site/shablony/raskraski-po-nomeram/. Запуск: node scripts/make-nomera.mjs (нужен Edge).
// Рисунки — scripts/risunki/nomera/*.json: контур, участки по цветам и места для номеров. Нарисованы Gemini 21.12.2026 по нашим описаниям;
// участки, цвета карандашей и номера расставила программа.
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { P, sheet, text } from './lib/listy.mjs';
import { writePdf, writeWebp, run, card, fillPics } from './lib/pechat.mjs';

const N = 'site/shablony/raskraski-po-nomeram/';
mkdirSync(N, { recursive: true });
/** [файл, название, раздел] */
export const NOMERA = [
  ['cvetok', 'Цветок', 'pervye'], ['grib', 'Гриб', 'pervye'], ['korablik', 'Кораблик', 'pervye'], ['gruzovik', 'Грузовичок', 'pervye'],
  ['shar', 'Воздушный шар', 'malysham'], ['utenok', 'Утёнок', 'malysham'], ['morozhenoe', 'Мороженое', 'malysham'],
  ['ded-moroz', 'Дед Мороз', 'prostye'], ['parusnik', 'Парусник', 'prostye'], ['raketa', 'Ракета', 'prostye'], ['edinorog', 'Единорог и радуга', 'prostye'], ['sova', 'Сова ночью', 'prostye'], ['tyulpany', 'Букет тюльпанов', 'prostye'], ['cherepaha', 'Черепаха на пляже', 'prostye'], ['snegovik', 'Снеговик и птицы', 'prostye'], ['korgi', 'Корги с мячом', 'prostye'], ['rybka', 'Рыбка', 'prostye'],
  ['kot', 'Кот в цветах', 'podrobnye'], ['domik', 'Домик с садом', 'podrobnye'], ['princessa', 'Принцесса у замка', 'podrobnye'], ['dinozavr', 'Динозавр', 'podrobnye'], ['babochka', 'Бабочка', 'podrobnye'], ['rybki', 'Рыбки и кораллы', 'podrobnye'], ['popugay', 'Попугай', 'podrobnye'], ['lisa', 'Лиса в осеннем лесу', 'podrobnye'], ['pozharnaya', 'Пожарная машина', 'podrobnye'], ['traktor', 'Трактор на ферме', 'podrobnye'], ['parovozik', 'Паровозик на мосту', 'podrobnye'],
];
const read = (n) => JSON.parse(readFileSync(new URL(`./risunki/nomera/nomera-${n}.json`, import.meta.url), 'utf8'));
const dark = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return r * 0.3 + g * 0.59 + b * 0.11 < 135; };

// Середина столбика цветов: до края листа больше сантиметра, иначе принтер срезает слова
const KEY = 190;

/** Рисунок слева во весь лист, справа столбик цветов. */
function list(j, name, sample) {
  const h = 272;
  const s = Math.min(h / j.h, 172 / j.w);
  const [x, y] = [6, 9];
  const art = (sample ? j.colors.map((c) => `<path d="${c.d}" fill="${c.hex}" fill-rule="evenodd"/>`).join('') : (j.fill ?? []).map(([n, d]) => `<path d="${d}" fill="${j.colors[n - 1].hex}" fill-rule="evenodd"/>`).join('')) + `<path d="${j.ink}" fill="${sample ? '#111' : '#666'}" fill-rule="evenodd"/>`;
  const nums = sample ? '' : j.nums.map(([a, b, size, n]) => text(n, a, b + size * 0.36, size, '')).join('');
  const step = Math.min(24, 252 / j.colors.length);
  const key = j.colors.map((c, i) => {
    const top = 14 + i * step;
    const words = c.name.split('-');
    return `<circle cx="${KEY}" cy="${top + 5}" r="6" fill="${c.hex}" stroke="#444" stroke-width=".3"/>${text(i + 1, KEY, top + 7.1, 6, 'b', ` style="fill:${dark(c.hex) ? '#fff' : '#222'}"`)}` + words.map((w, k) => text(w + (k < words.length - 1 ? '-' : ''), KEY, top + 14.6 + k * 3.3, 3.1, '')).join('');
  }).join('');
  return sheet(P, `<g transform="translate(${x} ${y}) scale(${s})"><g transform="scale(${1 / j.k})">${art}</g>${nums}</g>` + key + text('без номера —', KEY, 14 + j.colors.length * step + 4, 3, '') + text('белое', KEY, 14 + j.colors.length * step + 7.6, 3, '') + text(sample ? `${name}: образец` : name, x + (j.w * s) / 2, y + j.h * s + 7.5, 5.4) + text('книжкой.рф', KEY, 290, 2.8, 's'), false);
}
const jobs = [];
const cards = {};
const all = [];
for (const [id, name, group] of NOMERA) {
  if (!existsSync(new URL(`./risunki/nomera/nomera-${id}.json`, import.meta.url))) { console.log('нет рисунка', id); continue; }
  const j = read(id);
  const pair = [list(j, name, false), list(j, name, true)];
  all.push(pair);
  const file = `nomera-${id}`;
  jobs.push(async (p) => {
    await writePdf(p, `${N}${file}.pdf`, `Раскраска по номерам: ${name}`, pair);
    // На карточке — половина с номерами, половина в цвете
    const s = 100 / j.h;
    const x = 50 - (j.w * s) / 2;
    const half = (sample, a, b) => `<svg x="${x}" y="0" width="${j.w * s}" height="100" viewBox="0 0 ${j.w} ${j.h}"><clipPath id="c${a}"><path d="M${a} 0H${b}V${j.h}H${a}Z"/></clipPath><g clip-path="url(#c${a})"><g transform="scale(${1 / j.k})">${sample ? j.colors.map((c) => `<path d="${c.d}" fill="${c.hex}" fill-rule="evenodd"/>`).join('') : ''}<path d="${j.ink}" fill="#222" fill-rule="evenodd"/></g>${sample ? '' : j.nums.map(([q, w, size, n]) => text(n, q, w + size * 0.5, size * 1.5, '')).join('')}</g></svg>`;
    await writeWebp(p, `${N}${file}.webp`, half(false, 0, j.w / 2) + half(true, j.w / 2, j.w));
  });
  (cards[group] ??= []).push(card(file, name, `Раскраска по номерам: ${name.toLowerCase().replace('дед мороз', 'Дед Мороз')}`));
}
jobs.push((p) => writePdf(p, `${N}nomera-vse.pdf`, 'Раскраски по номерам', [...all.map((x) => x[0]), ...all.map((x) => x[1])]));
// Список NOMERA берёт и make-matraskraski.mjs: при импорте ничего не собираем
if (import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  await run(jobs);
  if (existsSync(`${N}index.html`)) fillPics(`${N}index.html`, cards);
}
