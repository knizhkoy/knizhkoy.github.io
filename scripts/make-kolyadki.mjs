// Колядки (к Рождеству) и щедровки с посевалками (к Старому Новому году): карточки, крупные листы, звезда, кулёк для зерна.
// site/shablony/kolyadki/ и /posevalki/. Запуск: node scripts/make-kolyadki.mjs [obzor <png>] (нужен Edge).
// Тексты народные, взяты короткие распространённые варианты.
import { mkdirSync, existsSync, readFileSync } from 'node:fs';
import { P, sheet, text, pic } from './lib/listy.mjs';
import { writePdf, writeWebp, topOf, run, card, fillPics } from './lib/pechat.mjs';

const K = 'site/shablony/kolyadki/';
const S = 'site/shablony/posevalki/';
const jobs = [];
const cards = { [K]: {}, [S]: {} };
const vse = [];
const add = (dir, group, id, label, name, sheets, view) => {
  jobs.push(async (p) => {
    await writePdf(p, `${dir}${id}.pdf`, name, sheets);
    await writeWebp(p, `${dir}${id}.webp`, view ? topOf(sheets[0]).replace('viewBox="0 0 210 210"', `viewBox="${view}"`) : topOf(sheets[0]));
  });
  (cards[dir][group] ??= []).push(card(id, label, name));
  vse.push(...sheets);
};
const f = (v) => Number(v.toFixed(2));
const draw = (name, x, y, w, h) => readFileSync(`scripts/risunki/raskraski/${name}.svg`, 'utf8').replace(/<svg[^>]*viewBox="([^"]+)"[^>]*>/, (_, v) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${v}">`);

/* ---------- Тексты: значок, строки через «/»; «|» — перенос только на карточке, где узко ---------- */
const KOLOS = `<path d="M100 196V50" fill="none"/>${[0, 1, 2, 3, 4].map((i) => [-1, 1].map((d) => `<ellipse cx="${100 + d * 20}" cy="${152 - i * 23}" rx="9" ry="17" transform="rotate(${d * 35} ${100 + d * 20} ${152 - i * 23})" fill="#f2c14e"/>`).join('')).join('')}<ellipse cx="100" cy="30" rx="9" ry="18" fill="#f2c14e"/>`;
const KOLOKOL = '<path d="M100 28C62 28 60 88 44 138H156C140 88 138 28 100 28Z" fill="#ffd95a"/><path d="M34 140H166" fill="none"/><circle cx="100" cy="158" r="13" fill="#e53950"/><circle cx="100" cy="19" r="9" fill="none"/>';
const PETUH = '<path d="M58 130C40 100 30 80 22 60C52 62 62 84 74 96C96 100 104 84 108 62C112 40 140 36 150 56C150 100 140 150 96 156C76 156 64 146 58 130Z" fill="#f4a259"/><path d="M116 48C112 34 120 26 126 34C128 22 140 22 140 34C148 28 154 38 148 50" fill="#e53950"/><path d="M151 62L174 68L151 76Z" fill="#ffd95a"/><circle class="k" cx="134" cy="60" r="4"/><path d="M88 156V184M108 154V184M78 186H96M100 186H118" fill="none"/>';
const KOL = [
  [KOLOKOL, 'Коляда, коляда,/Отворяй ворота,/Доставай сундучки,/Подавай пятачки!/Хоть рубль,/Хоть пятак —/Не уйдём из дома так!'],
  ['korova', 'Пришла коляда/Накануне Рождества./Дайте коровку,/Масляну головку!/А дай Бог тому,/Кто в этом дому!'],
  ['elka', 'Коляда, коляда!/А бывает коляда/Накануне Рождества./Коляда пришла,/Рождество принесла!'],
  ['varezhka', 'Тяпу-ляпу,/Скорей дайте коляду!/Ножки зябнут,/Я домой побегу./Кто даст — тот князь,/Кто не даст —/Того в грязь!'],
  [PETUH, 'Коляда, коляда,/Ты подай пирога,/Или хлеба ломтину,/Или денег полтину,/Или курочку с хохолком,/Петушка с гребешком!'],
  ['zvezda', 'Ангел с неба нам явился/И сказал: «Христос родился!»/Мы пришли Христа прославить,/А вас с праздником|поздравить!'],
  [KOLOS, 'Маленький хлопчик/Сел на снопчик,/В дудочку играет,/Коляду потешает!'],
  ['bliny', 'Коляда, коляда,/Подавай пирога,/Блин да лепёшку/В заднее окошко!'],
];
const SPASIBO = [
  [KOLOS, 'У доброго мужика/Родись рожь хороша:/Колоском густа,/Соломкой пуста!'],
];
const SHCHED = [
  ['bliny', 'Щедрик-ведрик,/Дайте вареник,/Грудочку кашки,/Кольцо колбаски./Этого мало —/Дайте сала!/Выносите скорей,/Не морозьте детей!'],
  ['samovar', 'Щедровочка щедровала,/К окошку припадала:/— Что ты, тётка, наварила?/Что ты, тётка, напекла?/Неси нам скорей до окна!/Не щипай, не ломай,/А по целому давай!'],
  ['elka', 'Авсень, авсень,/Завтра новый день!/Не стой у ворот,/Завтра Новый год!'],
  ['zvezda', 'Щедрый вечер,/Добрый вечер,/Добрым людям/На здоровье!'],
];
const POS = [
  [KOLOS, 'Сею, вею, посеваю,/С Новым годом поздравляю!/Счастья, радости желаю!'],
  [KOLOKOL, 'Сеем, веем, посеваем,/С Новым годом поздравляем!/Открывайте сундучок,/Доставайте пятачок!'],
  ['bliny', 'Уродись, пшеничка,/Горох, чечевичка!/На поле — копнами,/На столе — пирогами!/С Новым годом,/С новым счастьем!'],
  ['svinya', 'Сколько осиночек,/Столько вам свиночек./Сколько ёлок,/Столько и коровок./Сколько свечек,/Столько и овечек!'],
  ['korova', 'Сеем, сеем, посеваем,/С Новым годом поздравляем!/На печи — ребят,/На полу — телят,/Под лавкой — ягнят!'],
  [KOLOS, 'Ходит Илья на Василья,/Носит пугу житяную./Сюда махнёт,/И туда махнёт —/Жито растёт!'],
  ['samovar', 'На счастье, на здоровье,/На новое лето!/Роди, Боже,/Жито, пшеницу/И всякую пашницу!'],
  ['shapka', 'Новый год пришёл,/Старый угнал,/Себя показал./Ходи, народ,/Солнышко встречать,/Мороз прогонять!'],
];

/* ---------- Карточки под ножницы ---------- */
const WIDE = 0.52; // средняя ширина буквы в долях высоты шрифта
const kartochka = ([icon, words], x, y, w, h, kind, max, pin) => {
  const list = words.split(/[/|]/);
  const size = Math.min(max, (h - 16) / (list.length * 1.3), (w - 14) / (WIDE * Math.max(...list.map((t) => t.length))));
  const step = size * 1.3;
  const top = y + (h - 5) / 2 - ((list.length - 1) * step) / 2 + size * 0.35;
  const end = (i) => x + 8 + WIDE * size * list[i].length;
  // Значок — в тот правый угол, где строки короче
  const rows = (from, to) => list.map((_, i) => i).filter((i) => top + i * step > from && top + i * step - size < to);
  const free = (from, to) => x + w - 6 - Math.max(x, ...rows(from, to).map(end));
  const [up, down] = [free(y + 4, y + 4 + pin), free(y + h - 6 - pin, y + h - 6)];
  const iy = down >= up ? y + h - 6 - pin : y + 4;
  const room = Math.min(pin, Math.max(up, down) - 2);
  if (room < 11) throw new Error(`значку тесно: ${list[0]}`);
  return `<rect class="cut" x="${x}" y="${y}" width="${w}" height="${h}"/>${pic(icon, f(x + w - 5 - room), f(iy + (down >= up ? pin - room : 0)), f(room))}${list.map((t, i) => text(t, x + 8, f(top + i * step), f(size), 'b l')).join('')}${text(kind, x + 8, y + h - 4.5, 3, 's l')}`;
};
const vosem = (list, kind) => sheet(P, list.map((c, i) => kartochka(c, 10 + (i % 2) * 95, 10 + Math.floor(i / 2) * 68.5, 95, 68.5, kind, 6.4, 20)).join(''), false);
const chetyre = (list, kind) => sheet(P, list.map((c, i) => kartochka(c, 10, 10 + i * 69, 190, 69, kind, 9.5, 42)).join(''), false);

/* ---------- Крупно: рисунок и слова ---------- */
const stroki = (words) => words.replace('|', ' ').split('/');
const krupno = ([art, words]) => {
  const list = stroki(words);
  const size = Math.min(12, 180 / (WIDE * 1.02 * Math.max(...list.map((t) => t.length))));
  const step = size * 1.32;
  const top = 284 - (list.length - 1) * step;
  return sheet(P, draw(art, 12, 10, 186, top - size - 16) + list.map((t, i) => text(t, 105, f(top + i * step), f(size))).join(''));
};

/* ---------- Всё на одном листе ---------- */
const naListe = (title, parts) => {
  let [x, y] = [16, 40];
  let out = text(title, 105, 24, 12);
  for (const [head, list] of parts) {
    const h = (c) => stroki(c[1]).length * 5.7 + 6.5;
    if (y + 12 + h(list[0]) > 280) [x, y] = [110, 40];
    out += text(head, x, y, 6, 'b l', ' style="fill:#b30062"');
    y += 9;
    for (const c of list) {
      if (y + h(c) > 288) [x, y] = [110, 40];
      out += stroki(c[1]).map((t, i) => text(t, x, f(y + i * 5.7), 4.6, 'l')).join('');
      y += h(c);
    }
    y += 3;
  }
  if (x === 110 && y > 292) throw new Error(`не помещается: ${title}`);
  return sheet(P, out);
};

/* ---------- Звезда колядовщика: восемь лучей и ленты ---------- */
const zvezda = (color) => {
  const [cx, cy, R, r] = [105, 106, 94, 42];
  const at = (rad, k) => `${f(cx + rad * Math.sin((k * Math.PI) / 8))} ${f(cy - rad * Math.cos((k * Math.PI) / 8))}`;
  const c = (v) => (color ? v : '#fff');
  const line = 'stroke="#222" stroke-width=".6" stroke-linejoin="round"';
  const rays = Array.from({ length: 8 }, (_, i) => {
    const k = i * 2;
    const [px, py] = at(62, k).split(' ');
    return `<path d="M${cx} ${cy}L${at(r, k - 1)}L${at(R, k)}Z" fill="${c('#ffe08a')}" ${line}/><path d="M${cx} ${cy}L${at(R, k)}L${at(r, k + 1)}Z" fill="${c('#ffc93c')}" ${line}/><circle cx="${px}" cy="${py}" r="6" fill="${c(i % 2 ? '#4ea35c' : '#e53950')}" ${line}/>`;
  }).join('');
  const small = Array.from({ length: 16 }, (_, k) => at(k % 2 ? 9 : 24, k).replace(' ', ',')).join(' ');
  const ribbons = Array.from({ length: 10 }, (_, i) => `<rect x="${20 + i * 17}" y="208" width="17" height="58" fill="${c(['#e53950', '#ffd95a', '#4ea35c', '#8fd0f5', '#f48fb1'][i % 5])}" ${line}/>`).join('');
  return sheet(P, `${rays}<circle cx="${cx}" cy="${cy}" r="31" fill="${c('#e53950')}" ${line}/><polygon points="${small}" fill="#fff" ${line}/>${ribbons}${['Вырежьте звезду, приклейте на картон, сзади прикрепите палочку скотчем.', 'Полоски внизу — ленты: разрежьте и приклейте к нижним лучам.'].map((t, i) => text(t, 14, 276 + i * 5.6, 4.4, 's l')).join('')}`);
};

/* ---------- Кулёк для зерна и конфет: четверть круга ---------- */
const kulyok = (color) => {
  const [ox, oy, R] = [28, 18, 170];
  const c = (v) => (color ? v : '#fff');
  const line = 'stroke="#222" stroke-width=".6" stroke-linejoin="round"';
  const arc = (rad) => `M${ox + rad} ${oy}A${rad} ${rad} 0 0 1 ${ox} ${oy + rad}`;
  const on = (rad, deg) => [ox + rad * Math.cos((deg * Math.PI) / 180), oy + rad * Math.sin((deg * Math.PI) / 180)];
  const put = (icon, rad, deg, size) => { const [x, y] = on(rad, deg); return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(deg - 90)})">${pic(icon, -size / 2, -size / 2, size, color ? 'color' : 'line')}</g>`; };
  const steps = (n) => Array.from({ length: n }, (_, i) => ((i + 0.5) * 90) / n);
  return sheet(P, `<path d="M${ox} ${oy}H${ox + R}A${R} ${R} 0 0 1 ${ox} ${oy + R}Z" fill="${c('#fff3d1')}" ${line}/><path d="M${ox} ${oy + 8}L${ox - 13} ${oy + 18}V${oy + R - 14}L${ox} ${oy + R - 4}Z" fill="#fff" ${line}/>${text('клей', ox - 6.5, oy + 90, 4, 's', ` transform="rotate(-90 ${ox - 6.5} ${oy + 90})"`)}
<path d="${arc(158)}" fill="none" stroke="${color ? '#e53950' : '#222'}" stroke-width="${color ? 2.6 : 0.6}"/><path d="${arc(112)}" fill="none" stroke="${color ? '#e53950' : '#222'}" stroke-width="${color ? 2.6 : 0.6}"/>
${steps(6).map((d, i) => put(i % 2 ? 'zvezda' : KOLOS, 135, d, i % 2 ? 24 : 34)).join('')}${steps(4).map((d) => put('zvezda', 92, d, 18)).join('')}${steps(3).map((d) => put(KOLOS, 62, d, 24)).join('')}
<rect x="28" y="206" width="154" height="36" rx="6" fill="${c('#ffd95a')}" ${line}/>${text('С НОВЫМ ГОДОМ,', 105, 221, 11)}${text('С НОВЫМ СЧАСТЬЕМ!', 105, 235, 11)}
${['Вырежьте четверть круга вместе с полоской «клей», сверните кульком и склейте.', 'Насыпьте зерно, рис или конфеты. Табличку приклейте сверху на кулёк.', 'Удобнее из плотной бумаги.'].map((t, i) => text(t, 14, 262 + i * 6, 4.6, 's l')).join('')}`);
};

add(K, 'kart', 'kolyadki-kartochki', '8 карточек с колядками', 'Колядки для детей: 8 карточек', [vosem(KOL, 'колядка')]);
add(K, 'kart', 'kolyadki-krupno', 'Крупно, с раскраской: 4 листа', 'Колядки для детей крупно, с раскраской', [
  ['rozh-kolyadki', KOL[7][1]],
  ['rozh-angel', KOL[5][1]],
  ['rozh-dikanka', KOL[2][1]],
  ['rozh-pryaniki', SPASIBO[0][1]],
].map(krupno));
add(K, 'kart', 'kolyadki-na-liste', 'Все на одном листе', 'Колядки для детей: все на одном листе', [naListe('КОЛЯДКИ', [['Подойти к дому и спеть', KOL], ['Угостили — поблагодарить', SPASIBO]])]);
add(K, 'zvezda', 'zvezda-kolyadovshchika', 'Звезда для колядок', 'Рождественская звезда для колядок, шаблон', [zvezda(true)], '7 8 196 196');
add(K, 'zvezda', 'zvezda-raskraska', 'Звезда, раскраска', 'Рождественская звезда для колядок, раскраска', [zvezda(false)], '7 8 196 196');

add(S, 'kart', 'posevalki-kartochki', 'Посевалки: 8 карточек', 'Посевалки для детей: 8 карточек', [vosem(POS, 'посевалка, 14 января')]);
add(S, 'kart', 'shchedrovki-kartochki', 'Щедровки: 4 большие карточки', 'Щедровки для детей: 4 карточки', [chetyre(SHCHED, 'щедровка, 13 января')]);
add(S, 'kart', 'posevalki-na-liste', 'Все на одном листе', 'Щедровки и посевалки: все на одном листе', [naListe('СТАРЫЙ НОВЫЙ ГОД', [['Щедровки: 13 января, вечером', SHCHED], ['Посевалки: 14 января, утром', POS]])]);
add(S, 'kulyok', 'kulyok-dlya-zerna', 'Кулёк для зерна', 'Кулёк для зерна и конфет на посевание, шаблон', [kulyok(true)], '10 7 194 194');
add(S, 'kulyok', 'kulyok-raskraska', 'Кулёк, раскраска', 'Кулёк для зерна и конфет, раскраска', [kulyok(false)], '10 7 194 194');

if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1980, height: 800 } });
  await p.setContent(`<style>${CSS}body{display:flex;flex-wrap:wrap;gap:6px;background:#888}</style>${vse.map((s) => s.replace(/width="210mm" height="297mm"/, 'width="388" height="549"')).join('')}`);
  await p.screenshot({ path: process.argv[3], fullPage: true });
  await b.close();
  process.exit(0);
}
for (const d of [K, S]) mkdirSync(d, { recursive: true });
await run(jobs);
for (const d of [K, S]) if (existsSync(`${d}index.html`)) fillPics(`${d}index.html`, cards[d]);
