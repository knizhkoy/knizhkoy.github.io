// Маски зверей — site/shablony/maski/. Запуск: node scripts/make-maski.mjs [имя маски] (нужен Edge).
// Рисунки: scripts/risunki/maski/*.svg (Grok и Dot, 20.12.2026). Половинки листа (210 × 148,5 мм) складывает по две на А4 js/maski.js.
// Крепление на выбор (владелец и Марина, 20.12): ушки под резинку, кружки на щеках или ободок.
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { L, P, text, sheet, publish } from './lib/listy.mjs';

const OUT = 'site/shablony/maski/';
const MM = 72 / 25.4;
// [файл, название, высота ушка и кружка — доля высоты рисунка]
export const GROUPS = {
  les: ['Лесные звери', [['lisa', 'Лиса', 0.55], ['zayac', 'Заяц', 0.66], ['medved', 'Медведь', 0.52], ['volk', 'Волк', 0.52], ['ezhik', 'Ёжик', 0.5], ['belka', 'Белка', 0.6], ['myshka', 'Мышка', 0.62], ['lyagushka', 'Лягушка', 0.55], ['sova', 'Сова', 0.5], ['olen', 'Олень', 0.62], ['enot', 'Енот', 0.55]]],
  dom: ['Домашние звери и птицы', [['kot', 'Кот', 0.46], ['sobaka', 'Собака', 0.5], ['porosenok', 'Поросёнок', 0.55], ['korova', 'Корова', 0.55], ['koza', 'Коза', 0.58], ['ovechka', 'Овечка', 0.55], ['loshadka', 'Лошадка', 0.5, 1.2], ['petuh', 'Петух', 0.6], ['cyplenok', 'Цыплёнок', 0.55]]],
  mir: ['Звери дальних стран', [['lev', 'Лев', 0.5], ['tigr', 'Тигр', 0.52], ['slon', 'Слон', 0.5], ['obezyanka', 'Обезьянка', 0.5], ['zebra', 'Зебра', 0.55], ['zhiraf', 'Жираф', 0.58], ['panda', 'Панда', 0.55], ['pingvin', 'Пингвин', 0.5]]],
  skazka: ['Для сказки и праздника', [['kolobok', 'Колобок', 0.5], ['pchelka', 'Пчёлка', 0.58]]],
};
const svg = (n) => `scripts/risunki/maski/${n}.svg`;
const left = ' style="text-anchor:start"';

/** Внешний контур рисунка и его край на уровне y (в единицах рисунка): самый дальний и без торчащей шерсти. */
function outline(d) {
  let best = { size: -1 };
  for (const part of d.split(/(?=M)/)) {
    const nums = (part.match(/-?\d+(\.\d+)?/g) || []).map(Number);
    const xs = nums.filter((_, i) => i % 2 === 0);
    const size = Math.max(...xs) - Math.min(...xs);
    if (size > best.size) best = { size, part };
  }
  const pts = [];
  let cur = [0, 0];
  for (const [, c, args] of best.part.matchAll(/([MLC])([^MLCZ]*)/g)) {
    const n = args.trim().split(/[ ,]+/).map(Number);
    if (c === 'C') {
      for (let q = 0; q < n.length; q += 6) {
        const p = [cur, [n[q], n[q + 1]], [n[q + 2], n[q + 3]], [n[q + 4], n[q + 5]]];
        for (let s = 1; s <= 12; s++) {
          const u = s / 12;
          const w = [(1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u * u * (1 - u), u ** 3];
          pts.push([0, 1].map((a) => p.reduce((sum, v, m) => sum + v[a] * w[m], 0)));
        }
        cur = p[3];
      }
    } else {
      for (let q = 0; q < n.length; q += 2) {
        const to = [n[q], n[q + 1]];
        for (let s = 1; s <= 12; s++) pts.push([0, 1].map((a) => cur[a] + ((to[a] - cur[a]) * s) / 12));
        cur = to;
      }
    }
  }
  const near = (y, band) => pts.filter((p) => Math.abs(p[1] - y) < band).map((p) => p[0]);
  return {
    d: best.part,
    far: (y, band) => { const xs = near(y, band); return [Math.min(...xs), Math.max(...xs)]; },
    close: (y, band, mid) => { const xs = near(y, band); return [Math.max(...xs.filter((v) => v < mid)), Math.min(...xs.filter((v) => v > mid))]; },
  };
}
/** Маска в рамке w × h мм с центром cx и верхом top. ears — ушки по бокам, holes — кружки на щеках. */
function draw([name, , level, wide = 1], { cx, top, w, h, ears = false, holes = false }) {
  // wide — растянуть вширь: у лошадки глаза слишком близко, ребёнок бы не смотрел в прорези
  const src = readFileSync(svg(name), 'utf8');
  const [vw, vh] = src.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map((v, n) => v * (n ? 1 : wide));
  const d = src.match(/ d="([^"]+)"/)[1].replace(/(-?[\d.]+) (-?[\d.]+)/g, (a, p, q) => (wide === 1 ? a : `${Math.round(p * wide)} ${q}`));
  const s = Math.min(w / vw, h / vh);
  const [x, y] = [cx - (vw * s) / 2, top + (h - vh * s) / 2];
  const head = outline(d);
  const at = vh * level;
  const cy = y + at * s;
  const [fl, fr] = head.far(at, 5 / s).map((v) => x + v * s);
  const [cl, cr] = head.close(at, 6 / s, vw / 2).map((v) => x + v * s);
  const ear = (edge, side) => {
    const out = edge + side * 17;
    const inn = edge - side * 14;
    return `<path d="M${inn} ${cy - 9} H${out - side * 7} Q${out} ${cy - 9} ${out} ${cy} Q${out} ${cy + 9} ${out - side * 7} ${cy + 9} H${inn} Z" fill="#fff" stroke="#111" stroke-width="1"/><circle cx="${out - side * 7}" cy="${cy}" r="2.2" fill="#fff" stroke="#111" stroke-width=".6"/>`;
  };
  const hole = (px) => `<circle cx="${px}" cy="${cy}" r="2" fill="#fff" stroke="#777" stroke-width=".5" stroke-dasharray="1 .8"/>`;
  return (ears ? ear(fl, -1) + ear(fr, 1) : '') + `<g transform="translate(${x} ${y}) scale(${s})"><path d="${head.d}" fill="#fff"/><path d="${d}" fill="#111" fill-rule="evenodd"/></g>` + (holes ? hole(cl + 6) + hole(cr - 6) : '');
}
const how = (ears) => `Плотная бумага 120–160 г/м² или картон. ${ears ? 'Вырезать вместе с ушками, прорезать глаза.' : 'Прорезать глаза, проколоть кружки или взять ободок.'}`;
/** Подпись в две-три строки на сером крае. */
const join3 = (x, y, size) => ['клей', 'или', 'степлер'].map((w, n) => text(w, x, y + (n - 1) * size * 1.25 + size * 0.35, size, 's')).join('');
const site = (y) => text('книжкой.рф', 196, y, 3, 's', ' style="text-anchor:end"');
/** Половина листа: маска шириной до 160 мм (владелец: «можно чуть-чуть больше», было 150) и подпись. */
const half = (m, ears) => sheet({ w: 210, h: 148.5 }, draw(m, { cx: 105, top: 7, w: 160, h: 128, ears, holes: !ears }) + text(`${m[1]}. ${how(ears)}`, 14, 143, 3.5, 's', left) + site(143), false);
/** Одна маска на весь лист. */
const large = (m, ears) => sheet(P, draw(m, { cx: 105, top: 10, w: ears ? 164 : 194, h: 262, ears, holes: !ears }) + text(`${m[1]}. ${how(ears)}`, 14, 288, 3.5, 's', left) + site(288), false);
/** Большая маска, а на свободном месте — ободок из трёх полосок и ушки, которые можно приклеить. */
function kit(m) {
  const [top, H] = [196, 22];
  const strips = [0, 1, 2].map((r) => {
    const y = top + r * H;
    return `<rect x="8" y="${y}" width="194" height="${H}" fill="#fff" stroke="#222" stroke-width=".6"/>` + (r < 2 ? `<rect x="187" y="${y}" width="15" height="${H}" fill="#ececec" stroke="#222" stroke-width=".4"/>` + join3(194.5, y + H / 2, 3.6) : '') +
      (r === 1 ? `<rect x="68" y="${y + 4}" width="66" height="14" rx="2" fill="none" stroke="#999" stroke-width=".4"/>` + text('сюда прикрепить маску', 101, y + 12.6, 4.4, 's') : text(`ободок, полоска ${r + 1}`, 101, y + 12.6, 4.4, 's'));
  }).join('');
  const y = top + 3 * H + 4;
  const tabs = [8, 52].map((x) => `<path d="M${x} ${y} H${x + 33} Q${x + 40} ${y} ${x + 40} ${y + 9} Q${x + 40} ${y + 18} ${x + 33} ${y + 18} H${x} Z" fill="#fff" stroke="#222" stroke-width=".7"/><path d="M${x} ${y} h15 v18 h-15 Z" fill="#ececec" stroke="#222" stroke-width=".4"/>` + join3(x + 7.5, y + 9, 3.4) + `<circle cx="${x + 32}" cy="${y + 9}" r="2.2" fill="#fff" stroke="#111" stroke-width=".6"/>`).join('');
  const tips = ['На ободке: скрепить полоски по размеру головы,', 'маску прикрепить нижним краем, надо лбом.', 'На резинке: прикрепить ушки сзади по бокам маски.', 'Бумага плотная, 120–160 г/м², или картон.', 'Степлер — для взрослых: концы скоб наружу, сверху скотч.'];
  return sheet(P, draw(m, { cx: 105, top: 6, w: 192, h: 185 }) + strips + tabs + tips.map((l, n) => text(l, 98, y + 4 + n * 4.9, 3.8, 'r', left)).join('') + site(y + 18.7).replace('x="196"', 'x="202"'), false);
}
// Ободок: две полоски склеиваются в одну, 54 см; складываются вдоль, чтобы не мялись
const band = sheet(L, text('Ободок для маски', 148.5, 15, 8) + [0, 1, 2, 3].map((r) => {
  const y = 20 + r * 41;
  const no = `${Math.floor(r / 2) + 1}-й ободок, полоска ${(r % 2) + 1}`;
  return `<rect x="8" y="${y}" width="281" height="38" fill="#fff" stroke="#222" stroke-width=".6"/><path class="cut" d="M8 ${y + 19} H289" style="stroke:#555;stroke-width:.4"/>` +
    (r % 2 ? text(no, 148.5, y + 11.5, 4.4, 's') : `<rect x="267" y="${y}" width="22" height="38" fill="#ececec" stroke="#222" stroke-width=".4"/>` + join3(278, y + 10, 4) + `<rect x="118" y="${y + 2.5}" width="61" height="14" rx="2" fill="none" stroke="#888" stroke-width=".4"/>` + text('сюда прикрепить маску', 148.5, y + 11, 4.4, 's') + text(no, 48, y + 11.5, 4.4, 's'));
}).join('') + ['1. Вырезать полоски, согнуть вдоль по пунктиру: так ободок крепче. Полоску 2 прикрепить к серому краю полоски 1.', '2. Примерить на голову и закрепить концы. 3. Маску прикрепить нижним краем: она встанет надо лбом, лицо открыто.', 'Степлером скрепляет взрослый: концы скоб наружу, от головы, и сверху заклеить скотчем.'].map((l, n) => text(l, 10, 189 + n * 5.6, 4, 'r', left)).join(''));

const only = process.argv[2];
const all = Object.values(GROUPS).flatMap(([, l]) => l);
const ready = all.filter(([n]) => existsSync(svg(n)) || console.log('  нет рисунка', n));
mkdirSync(`${OUT}polovinki/`, { recursive: true });
const list = ready.filter(([n]) => !only || n === only);
await publish(`${OUT}polovinki/`, Object.fromEntries(list.flatMap((m) => [[m[0], [half(m, false)]], [`${m[0]}-ushki`, [half(m, true)]]])));
// Большие: bolshie/<имя>.pdf, <имя>-ushki.pdf и с набором — maska-<имя>.pdf, он же открывается по картинке
mkdirSync(`${OUT}bolshie/`, { recursive: true });
await publish(`${OUT}bolshie/`, Object.fromEntries(list.flatMap((m) => [[m[0], [large(m, false)]], [`${m[0]}-ushki`, [large(m, true)]]])));
await publish(OUT, Object.fromEntries(list.map((m) => [`maska-${m[0]}`, [kit(m)]])));
for (const [n] of list) for (const e of ['', '-ushki']) for (const d of ['polovinki', 'bolshie']) rmSync(`${OUT}${d}/${n}${e}.webp`, { force: true }); // картинки нужны только карточкам
if (!only || only === 'obodok') await publish(OUT, { 'obodok-dlya-maski': [band] });

/** Половинки по две на лист А4. */
async function join(names) {
  const doc = await PDFDocument.create();
  doc.setTitle('Маски зверей');
  let page;
  for (const [i, n] of names.entries()) {
    if (i % 2 === 0) page = doc.addPage([210 * MM, 297 * MM]);
    const [h] = await doc.embedPdf(readFileSync(`${OUT}polovinki/${n}.pdf`));
    page.drawPage(h, { x: 0, y: (i % 2 ? 0 : 148.5) * MM });
  }
  return doc.save();
}
const whole = await PDFDocument.create();
whole.setTitle('Маски зверей, большие, с ободком');
for (const [n] of ready) whole.addPage((await whole.copyPages(await PDFDocument.load(readFileSync(`${OUT}maska-${n}.pdf`)), [0]))[0]);
writeFileSync(`${OUT}maski-bolshie.pdf`, await whole.save());
writeFileSync(`${OUT}maski-zverey.pdf`, await join(ready.map(([n]) => n)));
writeFileSync(`${OUT}maski-zverey-s-ushkami.pdf`, await join(ready.map(([n]) => `${n}-ushki`)));
// Картинки для страницы: сам рисунок, 320 × 224
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 320, height: 224 } });
for (const [n] of list) {
  await page.setContent(`<style>body{margin:0;background:#fff;display:grid;place-items:center;height:224px}</style>${readFileSync(svg(n), 'utf8').replace(/<svg /, '<svg width="300" height="208" ')}`);
  const data = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
    c.getContext('2d').drawImage(img, 0, 0);
    return c.toDataURL('image/webp', 0.75).split(',')[1];
  }, (await page.screenshot()).toString('base64'));
  writeFileSync(`${OUT}maska-${n}.webp`, Buffer.from(data, 'base64'));
}
await browser.close();

// Карточки между метками <!-- maski:группа -->
const file = `${OUT}index.html`;
if (existsSync(file)) {
  const html = readFileSync(file, 'utf8').replace(/<!-- maski:(\w+) -->[\s\S]*?<!-- \/maski:\1 -->/g, (_, key) => {
    const items = GROUPS[key][1].filter(([n]) => existsSync(svg(n))).map(([n, t]) => `    <li><a href="maska-${n}.pdf" download><img src="maska-${n}.webp" width="320" height="224" alt="Маска ${t}" loading="lazy"><span>${t}</span></a><label><input type="checkbox" value="${n}"> выбрать</label></li>`).join('\n');
    return `<!-- maski:${key} -->\n  <ul class="pics">\n${items}\n  </ul>\n  <!-- /maski:${key} -->`;
  });
  writeFileSync(file, html);
  console.log('  страница масок:', ready.length, 'зверей');
}
