// Рождественский вертеп из бумаги: фигурки с опорой, пещера из двух листов, пальчиковый театр, сценарий — site/shablony/vertep/.
// Запуск: node scripts/make-vertep.mjs [obzor <png>] (нужен Edge).
// Рисунки — Gemini 22.12.2026 по нашим описаниям: scripts/risunki/vertep/*.json (контур, линия выреза с опорой), *.jpg (цвет), listy.json (раскладка).
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { P, sheet, text } from './lib/listy.mjs';
import { writePdf, writeWebp, writeScene, run, card, fillPics } from './lib/pechat.mjs';

const DIR = 'site/shablony/vertep/';
const IN = 'scripts/risunki/vertep/';
const read = (n) => JSON.parse(readFileSync(`${IN}${n}.json`, 'utf8'));
const LISTY = read('listy');
const NAMES = { mariya: 'МАРИЯ', iosif: 'ИОСИФ', mladenec: 'МЛАДЕНЕЦ', angel: 'АНГЕЛ', volhv1: 'МЕЛЬХИОР', volhv2: 'ВАЛТАСАР', volhv3: 'КАСПАР', pastuh: 'ПАСТУХ', pastushok: 'ПАСТУШОК', vol: 'ВОЛ', oslik: 'ОСЛИК', ovechki: 'ОВЕЧКИ', verblyud: 'ВЕРБЛЮД', koster: 'КОСТЁР' };
const FIG = Object.fromEntries(Object.keys(NAMES).map((n) => [n, read(n)]));
const JPG = Object.fromEntries([...Object.keys(NAMES), 'peschera', 'angel-bolshoy'].map((n) => [n, `data:image/jpeg;base64,${readFileSync(`${IN}${n}.jpg`).toString('base64')}`]));
const PESCHERA = read('peschera');
const f = (v) => Number(v.toFixed(2));
const INK = '#2b2b2b';

let clips = 0;
/** Сама фигурка в точках картинки: цветная обрезана по линии выреза, чтобы белый фон не закрывал соседей. */
const risunok = (name, v, color) => {
  const { w, h, k, d } = FIG[name];
  const id = `c${++clips}`;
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
    ? `<rect x="${mid - half}" y="${feet}" width="${2 * half}" height="${bottom - feet}" fill="${color ? '#e9d3b4' : '#fff'}"/><rect x="${mid - front / 2}" y="${feet}" width="${front}" height="${bottom - feet}" fill="${color ? '#6b4226' : '#fff'}" ${color ? '' : line}/>` +
      `<path d="M${mid - front / 2} ${feet}V${bottom}M${mid + front / 2} ${feet}V${bottom}" ${fold}/>` +
      t(NAMES[name], mid, mitte + mm(1.75), Math.min(5, (front * s - 4) / (0.68 * NAMES[name].length)), color ? '#fff' : INK) +
      [-1, 1].map((k) => t('назад', mid + k * (front / 2 + mm(14)), mitte + mm(1.2), 3.6, '#6b5a45')).join('')
    : `<rect x="${mid - half}" y="${feet}" width="${2 * half}" height="${bottom - feet}" fill="${color ? '#e9d3b4' : '#fff'}"/><path d="M${mid - half} ${feet}H${mid + half}" ${line}/><path d="M${mid + half - mm(8)} ${feet}V${bottom}" ${fold}/>` +
      t(NAMES[name], mid, mitte + mm(1.2), 3.6, INK) + t('клей', mid + half - mm(4), mitte + mm(0.8), 2.4, '#8a7a66');
  const at = rot ? `translate(${f(x + gw - 1)} ${f(y + gh - 1)}) rotate(180)` : `translate(${f(x + 1)} ${f(y + 1)})`;
  return `<g transform="${at} scale(${s})">${risunok(name, v, color)}${base}<path transform="scale(${1 / fig.k})" d="${v.cut}" fill="none" stroke="#999" stroke-width="${f(mm(0.3) * fig.k)}" stroke-dasharray="${f(mm(2) * fig.k)} ${f(mm(1.5) * fig.k)}"/></g>`;
};
const listy = (kind, color, extra = []) => LISTY[kind].map((list, i) => sheet(P, list.map((it) => figura(it, kind, color)).join('') + (extra[i] ?? '')));

/* ---------- Пещера: 40 × 28,7 см на двух листах ---------- */
const CAVE = { w: 400, h: 287 };
/** Рисунок пещеры во всю ширину 400 мм; лишнее снизу и сверху срезано. */
const peschera = (color) => {
  const s = CAVE.w / PESCHERA.w;
  return `<g transform="translate(0 ${f((CAVE.h - PESCHERA.h * s) * 0.35)}) scale(${f(s * 1000) / 1000})">${color ? `<image href="${JPG.peschera}" width="${PESCHERA.w}" height="${PESCHERA.h}" preserveAspectRatio="none"/>` : ''}<path transform="scale(${1 / PESCHERA.k})" d="${PESCHERA.d}" fill="${color ? '#33241a' : '#111'}" fill-rule="evenodd"${color ? ' opacity=".8"' : ''}/></g>`;
};
const half = (side, color) => {
  // Слева: белое поле справа — под клей. Справа: рисунок начинается ровно с продолжения
  const x = 5;
  const id = `p${side}${color ? 'c' : 'l'}`;
  const fold = side ? x + 200 - 62 : x + 62;
  return sheet(P, `<clipPath id="${id}"><rect x="${x}" y="5" width="200" height="${CAVE.h}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${x - side * 200} 5)">${peschera(color)}</g></g>` +
    `<path d="M${fold} 1v4M${fold} 292v4" stroke="#555" stroke-width=".5"/>${text('сгиб', fold + 6, 3.9, 2.6, 's')}` +
    text(side ? 'отрежьте это поле' : 'сюда клей', 0, 0, 2.8, 's', ` transform="translate(${side ? 3.6 : 207.6} 148) rotate(-90)"`), false);
};
const cave = (color) => [half(0, color), half(1, color)];

/* ---------- Готовая сцена: картинка страницы ---------- */
/** Имя, середина фигуры и её ноги в миллиметрах пещеры. По порядку: дальние раньше. */
const SCENE = [['angel', 118, 116], ['vol', 114, 228], ['oslik', 283, 230], ['verblyud', 396, 250], ['iosif', 246, 256], ['mariya', 152, 256], ['pastuh', 42, 252], ['volhv1', 330, 268], ['mladenec', 201, 276], ['pastushok', 8, 270], ['volhv2', 376, 282], ['ovechki', 102, 292], ['volhv3', 424, 296], ['koster', -46, 290]];
const scena = (color) => {
  const back = color ? '<rect x="-75" y="-25" width="540" height="360" fill="#f4efe4"/><rect x="-75" y="222" width="540" height="113" fill="#dcbc93"/><rect x="-3" y="2" width="406" height="290" fill="#00000022"/>' : '<rect x="-75" y="-25" width="540" height="360" fill="#fff"/>';
  const id = `sc${color ? 1 : 0}`;
  return `${back}<clipPath id="${id}"><rect width="400" height="287"/></clipPath><rect width="400" height="287" fill="#fff" stroke="#999" stroke-width=".8"/><g clip-path="url(#${id})">${peschera(color)}</g>` + SCENE.map(([name, x, y]) => {
    const fig = FIG[name];
    const v = fig.stoit;
    const s = v.mm;
    const { x: mid, top, bottom, front } = v.base;
    const feet = fig.h - 26;
    const c = `s${++clips}`;
    const words = ['angel', 'verblyud'].includes(name) ? '' : `<rect x="${mid - front / 2}" y="${feet}" width="${front}" height="${bottom - feet}" fill="${color ? '#6b4226' : '#fff'}" stroke="${color ? '#4a2c17' : INK}" stroke-width="${0.5 / s}"/><text x="${mid}" y="${(feet + bottom) / 2 + 1.75 / s}" font-size="${f(Math.min(5, (front * s - 4) / (0.68 * NAMES[name].length)) / s)}" font-weight="700" style="fill:${color ? '#fff' : INK}">${NAMES[name]}</text>`;
    // Бумажная фигурка с белым ободком по линии выреза стоит на табличке; края полоски загнуты назад и не видны
    return `<g transform="translate(${x - mid * s} ${y - feet * s}) scale(${s})"><clipPath id="${c}"><rect x="-20" y="-20" width="${v.cw + 40}" height="${top + 20 - 1 / s}"/><rect x="${mid - front / 2}" y="${top - 2 / s}" width="${front}" height="${feet - top + 2 / s}"/></clipPath><g clip-path="url(#${c})"><path transform="scale(${1 / fig.k})" d="${v.cut}" fill="#fff" stroke="${color ? '#0004' : '#999'}" stroke-width="${f((0.6 / s) * fig.k)}"/>${risunok(name, v, color)}</g>${words}</g>`;
  }).join('');
};

/* ---------- Как собрать: на свободном месте последнего листа ---------- */
const kakSobrat = (color) => {
  const y = 187;
  const steps = [
    ...(color ? [] : ['Раскрасьте фигурки и пещеру.']),
    'Приклейте листы на картон или печатайте на плотной бумаге.',
    'Вырежьте фигурки по пунктиру вместе с полоской внизу.',
    'Края полоски согните назад: фигурка встанет.',
    'Два листа пещеры склейте посередине, края загните назад.',
    'Ясли ставьте в середину, рядом Марию и Иосифа.',
  ];
  return `<rect x="10" y="${y}" width="190" height="97" rx="5" fill="#fff" stroke="#999" stroke-width=".4"/>` + text('КАК СОБРАТЬ', 20, y + 13, 7, 'b l') +
    steps.map((t, i) => text(`${i + 1}. ${t}`, 20, y + 25 + i * 9.4, 5.5, 'l')).join('') +
    // Опора сверху: табличка и два края, согнутые назад
    `<g transform="translate(150 ${y + 76})" fill="none" stroke="#222" stroke-width=".7" stroke-linejoin="round"><path d="M0 12H36" stroke-width="1.6"/><path d="M0 12L-3 0M36 12L39 0"/></g>` + text('вид сверху', 168, y + 94, 3.4, 's') + text('полоска', 168, y + 84.5, 3.6, 's');
};

/* ---------- Сценарий ---------- */
export const SCENARIY = [
  ['Дорога в Вифлеем', [
    ['Рассказчик', 'Давным-давно шли в город Вифлеем Мария и Иосиф. Шли издалека и очень устали.'],
    ['Ослик', 'И-а! И-а! Копытца мои устали!'],
    ['Мария', 'Уже ночь, Иосиф. Где мы будем спать?'],
    ['Иосиф', 'Все дома в городе заняты. Но вот пещера, в ней тепло и есть сено.'],
    ['Вол', 'Му-у! Заходите, места хватит всем!'],
    ['Рассказчик', 'В эту ночь родился Младенец Иисус. Мария положила Его в ясли, на мягкое сено.'],
  ]],
  ['Пастухи', [
    ['Рассказчик', 'Недалеко в поле у костра пастухи стерегли овец.'],
    ['Овечки', 'Бе-е! Бе-е!'],
    ['Пастушок', 'Смотри, какой яркий свет! Мне страшно.'],
    ['Ангел', 'Не бойтесь! Я принёс вам радость. В Вифлееме родился Спаситель. Он лежит в яслях.'],
    ['Пастух', 'Пойдём скорее и поклонимся Ему!'],
    ['Пастушок', 'А я возьму с собой ягнёнка!'],
  ]],
  ['Волхвы', [
    ['Рассказчик', 'Далеко на востоке три мудреца увидели новую звезду и пошли за ней через пустыню.'],
    ['Мельхиор', 'Звезда остановилась. Мы пришли! Мой подарок — золото.'],
    ['Каспар', 'Я принёс ладан. Он чудесно пахнет.'],
    ['Валтасар', 'А я — смирну, дорогую душистую смолу.'],
    ['Мария', 'Спасибо вам, добрые люди!'],
    ['Рассказчик', 'С тех пор на Рождество все дарят друг другу подарки, мирятся и поют.'],
    ['Все вместе', 'Ангел с неба нам явился и сказал: «Христос родился!» Мы пришли Христа прославить, а вас с праздником поздравить!'],
  ]],
];
const scenariy = () => {
  const [size, step, width] = [5.2, 6.8, 58]; // width — сколько знаков влезает справа от имени
  let y = 38;
  let out = text('СЦЕНАРИЙ ДЛЯ ВЕРТЕПА', 105, 18, 9) + text('Кукольное представление на 5 минут. Можно играть вдвоём, а можно раздать роли всей группе.', 105, 25.5, 4, 's');
  for (const [head, lines] of SCENARIY) {
    out += text(head, 14, y, 6.8, 'b l', ' style="fill:#b30062"');
    y += 7.4;
    for (const [who, words] of lines) {
      out += text(`${who}:`, 14, y, size, 'b l');
      const rows = [''];
      for (const w of words.split(' ')) { if ((rows.at(-1) + w).length > width) rows.push(''); rows[rows.length - 1] += `${w} `; }
      rows.forEach((r, i) => { out += text(r.trim(), 50, y + i * step, size, 'l'); });
      y += rows.length * step + 1.1;
    }
    y += 4;
  }
  if (y > 291) throw new Error(`сценарий не помещается: ${y}`);
  return sheet(P, out);
};

/* ---------- Большой ангел ---------- */
const angel = (color) => {
  const { w, h, k, d } = FIG.angel;
  const s = 196 / (w - 30);
  return sheet(P, `<g transform="translate(${f(105 - (w * s) / 2)} 22) scale(${f(s * 1000) / 1000})">${color ? `<image href="${JPG['angel-bolshoy']}" width="${w}" height="${h}"/>` : `<path transform="scale(${1 / k})" d="${d}" fill="#111" fill-rule="evenodd"/>`}</g>`);
};

const KOLTSO = ['Вырежьте фигурку вместе с полоской.', 'Оберните полоску вокруг пальца, примерьте и склейте кольцом.'].map((t, i) => text(t, 105, 265 + i * 8, 5.6, '')).join('');
const nabor = (color) => [...cave(color), ...listy('stoit', color, [undefined, undefined, kakSobrat(color)]), scenariy()];
const SETS = {
  vertep: [
    ['vertep-cvetnoy', nabor(true), 'Цветной вертеп, 6 листов', 'Рождественский вертеп из бумаги: цветные фигурки и пещера', true],
    ['vertep-raskraska', nabor(false), 'Вертеп-раскраска, 6 листов', 'Рождественский вертеп из бумаги: раскраска, фигурки и пещера', false],
  ],
  teatr: [
    ['palchikovyy-teatr', listy('palec', true, [KOLTSO]), 'На пальцы: цветной', 'Пальчиковый театр «Рождество», шаблон'],
    ['palchikovyy-teatr-raskraska', listy('palec', false, [KOLTSO]), 'На пальцы: раскраска', 'Пальчиковый театр «Рождество», раскраска'],
    ['scenariy-vertepa', [scenariy()], 'Сценарий на 5 минут', 'Сценарий рождественского вертепа для детей'],
  ],
  angel: [
    ['angel-cvetnoy', [angel(true)], 'Ангел во весь лист', 'Рождественский ангел из бумаги, шаблон для вырезания'],
    ['angel-raskraska', [angel(false)], 'Ангел, раскраска', 'Рождественский ангел, раскраска для вырезания'],
  ],
};

if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1880, height: 800 } });
  const vse = Object.values(SETS).flat().flatMap(([, sheets]) => sheets);
  await p.setContent(`<style>${CSS}body{display:flex;flex-wrap:wrap;gap:6px;background:#888}</style><svg width="930" height="625" viewBox="-75 -25 540 360">${scena(true)}</svg><svg width="930" height="625" viewBox="-75 -25 540 360">${scena(false)}</svg>${vse.map((s) => s.replace(/width="210mm" height="297mm"/, 'width="460" height="650"')).join('')}`);
  await p.screenshot({ path: process.argv[3], fullPage: true });
  await b.close();
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const jobs = [];
const cards = {};
for (const [group, list] of Object.entries(SETS)) for (const [id, sheets, label, name, colorScene] of list) {
  jobs.push(async (p) => {
    await writePdf(p, `${DIR}${id}.pdf`, name, sheets);
    await writeWebp(p, `${DIR}${id}.webp`, colorScene === undefined ? `<svg width="100" height="100" viewBox="0 0 210 210">${sheets[0].replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>` : `<svg width="100" height="100" viewBox="46 -8 312 312">${scena(colorScene)}</svg>`);
  });
  (cards[group] ??= []).push(card(id, label, name));
}
jobs.push((p) => writeScene(p, `${DIR}vertep-iz-bumagi.webp`, `<svg width="1200" height="800" viewBox="-75 -25 540 360">${scena(true)}</svg>`, 1200, 800));
await run(jobs);
const page = `${DIR}index.html`;
if (existsSync(page)) {
  // Сценарий на странице — тот же, что на листе
  const words = SCENARIY.map(([head, lines]) => `  <h3>${head}</h3>\n  <p>${lines.map(([who, t]) => `<b>${who}:</b> ${t}`).join('<br>\n  ')}</p>`).join('\n');
  writeFileSync(page, readFileSync(page, 'utf8').replace(/<!-- scenariy -->[\s\S]*?<!-- \/scenariy -->/, () => `<!-- scenariy -->\n${words}\n  <!-- /scenariy -->`));
  fillPics(page, cards);
}
