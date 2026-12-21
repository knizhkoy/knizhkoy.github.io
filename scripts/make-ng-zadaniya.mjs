// Новогодние задания, игры и предсказания — site/shablony/novogodnie-zadaniya/ и /novogodnie-predskazaniya/.
// Запуск: node scripts/make-ng-zadaniya.mjs [obzor <png>] (нужен Edge). Тексты и ответы — здесь же, рисунки — из общей библиотеки.
import { mkdirSync, existsSync } from 'node:fs';
import { P, sheet, text, pic, fit } from './lib/listy.mjs';
import { writePdf, writeWebp, topOf, run, card, fillPics } from './lib/pechat.mjs';
import { seeded, goodMaze, rectMask, wallsPath, pathPoints, geometry } from '../site/js/labirint.js';

const Z = 'site/shablony/novogodnie-zadaniya/';
const G = 'site/shablony/novogodnie-predskazaniya/';
for (const d of [Z, G]) mkdirSync(d, { recursive: true });
const jobs = [];
const cards = { [Z]: {}, [G]: {} };
const vse = [];
const add = (dir, group, id, label, name, sheets, vKomplekt = true) => {
  jobs.push(async (p) => {
    await writePdf(p, `${dir}zadanie-${id}.pdf`, name, sheets);
    await writeWebp(p, `${dir}zadanie-${id}.webp`, topOf(sheets[0]));
  });
  (cards[dir][group] ??= []).push(card(`zadanie-${id}`, label, name));
  if (vKomplekt) vse.push(sheets);
};
const title = (t, sub) => text(t, 105, 18, 9) + text(sub, 105, 26, fit(sub, 5, 184), '');
const HINT = 'Ответы для взрослого';
const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="none" stroke="#999" stroke-width=".4"/>`;
const mix = (list, rnd) => list.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const wrap = (t, max) => t.split(' ').reduce((a, w) => (a.length && `${a.at(-1)} ${w}`.length <= max ? [...a.slice(0, -1), `${a.at(-1)} ${w}`] : [...a, w]), []);

/* ---------- лабиринты ---------- */
for (const [id, label, w, h, seed, who, what, sub] of [
  ['ng-labirint-1', 'Лабиринт: к ёлке', 7, 9, 31, 'dedmoroz', 'elka', 'Помоги Деду Морозу найти дорогу к ёлке.'],
  ['ng-labirint-2', 'Лабиринт: за подарком', 14, 18, 57, 'snegovik', 'podarok', 'Помоги снеговику найти подарок. Осторожно, много тупиков!'],
]) {
  const m = goodMaze(rectMask(w, h), { rnd: seeded(seed) });
  const g = geometry({ w, h });
  const s = Math.min(g.s, 186 / w, 196 / h);
  const q = { s, x: (210 - w * s) / 2, y: 58 };
  const make = (ans) => sheet(P, title('НАЙДИ ДОРОГУ', ans ? HINT : sub) + pic(who, q.x, 31, 26) + pic(what, q.x + w * s - 26, q.y + h * s + 1, 26) +
    (ans ? `<path d="M${pathPoints(m.doors, m.path, q).map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#e5007d" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>` : '') +
    `<path d="${wallsPath(m.maze, m.doors, q)}" fill="none" stroke="#222" stroke-width="1.1" stroke-linecap="round"/>`);
  add(Z, id.endsWith('1') ? 'malysham' : 'shkola', id, label, `Новогодний ${label[0].toLowerCase()}${label.slice(1)}`, [make(false), make(true)]);
}

/* ---------- найди лишнее ---------- */
{
  const ROWS = [['elka podarok shar', 'morkov', 'Морковь: её едят, а остальное к празднику.'], ['shapka varezhka kurtka', 'limon', 'Лимон: остальное надевают зимой.'], ['snegovik elka dedmoroz', 'babochka', 'Бабочка: она насекомое, а остальное — зима и Новый год.'], ['yabloko grusha limon', 'shar', 'Ёлочный шар: его не едят.'], ['koshka sobaka krolik', 'podarok', 'Подарок: остальные — животные.']];
  const rnd = seeded(77);
  let last = -1;
  const laid = ROWS.map(([same, odd, why]) => { let at = Math.floor(rnd() * 4); if (at === last) at = (at + 1) % 4; last = at; const items = same.split(' '); items.splice(at, 0, odd); return { items, at, why }; });
  const make = (ans) => sheet(P, title('ЧТО ЛИШНЕЕ?', ans ? 'Ответы. Объяснил по-своему и логично — тоже верно.' : 'В каждом ряду зачеркни то, что не подходит. Почему?') + laid.map(({ items, at, why }, j) => {
    const y = 32 + j * 49;
    return box(12, y, 186, 45) + items.map((n, i) => pic(n, 19 + i * 46, y + (ans ? 2 : 5), ans ? 32 : 35) + (ans && i === at ? `<path d="M${20 + i * 46} ${y + 3}l30 30m0 -30l-30 30" stroke="#e5007d" stroke-width="1.6" stroke-linecap="round"/>` : '')).join('') + (ans ? text(why, 105, y + 41.5, 4.8, '') : '');
  }).join(''));
  add(Z, 'malysham', 'ng-lishnee', 'Что лишнее?', 'Новогоднее задание: что лишнее', [make(false), make(true)]);
}

/* ---------- продолжи ряд ---------- */
{
  const ROWS = [['AB', 'elka podarok'], ['AB', 'shar varezhka'], ['AAB', 'snegovik elka'], ['ABC', 'shar podarok elka'], ['ABB', 'shapka snegovik']];
  const make = (ans) => sheet(P, title('ЧТО ДАЛЬШЕ?', ans ? HINT : 'Продолжи гирлянду: дорисуй в пустых клетках.') + ROWS.map(([pat, names], j) => {
    const y = 38 + j * 49;
    const n = names.split(' ');
    return `<path d="M10 ${y - 3}Q105 ${y + 9} 200 ${y - 3}" fill="none" stroke="#999" stroke-width=".6"/>` + Array.from({ length: 8 }, (_, i) => {
      const x = 12 + i * 23.4;
      const empty = i > 5;
      return `<rect x="${x}" y="${y + 4}" width="22" height="26" rx="2" fill="${empty && ans ? '#fde4ef' : '#fff'}" stroke="${empty ? '#222' : '#bbb'}" stroke-width="${empty ? 0.7 : 0.3}"/>` + (empty && !ans ? '' : pic(n[pat.charCodeAt(i % pat.length) - 65], x + 1, y + 7, 20));
    }).join('');
  }).join(''));
  add(Z, 'malysham', 'ng-ryad', 'Что дальше? Продолжи гирлянду', 'Новогоднее задание: продолжи ряд', [make(false), make(true)]);
}

/* ---------- сосчитай ---------- */
{
  const N = { elka: 4, podarok: 5, shar: 6, snegovik: 3, varezhka: 6 };
  const items = mix(Object.entries(N).flatMap(([k, n]) => Array(n).fill(k)), seeded(5));
  const make = (ans) => sheet(P, title('СОСЧИТАЙ', ans ? HINT : 'Сосчитай ёлки, подарки, шары, снеговиков и варежки. Назови числа, а умеешь — впиши.') + box(12, 32, 186, 190) + items.map((n, i) => pic(n, 16 + (i % 6) * 30.4 + (Math.floor(i / 6) % 2 ? 3 : -1), 37 + Math.floor(i / 6) * 45.5 + (i % 2) * 5, 27)).join('') +
    Object.entries(N).map(([k, n], i) => { const x = 13 + i * 37.6; return pic(k, x, 230, 20) + `<rect x="${x + 20}" y="${233}" width="14" height="16" rx="2" fill="#fff" stroke="#222" stroke-width=".7"/>` + (ans ? text(n, x + 27, 245, 11) : ''); }).join(''));
  add(Z, 'malysham', 'ng-schet', 'Сосчитай', 'Новогоднее задание: сосчитай', [make(false), make(true)]);
}

/* ---------- пары варежек ---------- */
{
  const UZOR = ['<path d="M30 60h60M30 78h60" stroke-width="7"/>', '<g fill="#222" stroke="none"><circle cx="45" cy="60" r="7"/><circle cx="75" cy="60" r="7"/><circle cx="60" cy="82" r="7"/></g>', '<path d="M30 84l10 -14l10 14l10 -14l10 14l10 -14l10 14" fill="none"/><path d="M30 62l10 -14l10 14l10 -14l10 14l10 -14l10 14" fill="none"/>', '<path d="M60 88C28 66 40 44 60 58C80 44 92 66 60 88Z" fill="none"/>', '<path d="M60 44V92M39 56L81 80M81 56L39 80" fill="none"/>'];
  const var1 = (u, x, y, flip) => `<svg x="${x}" y="${y}" width="42" height="42" viewBox="0 0 130 130"><g fill="#fff" stroke="#222" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" ${flip ? 'transform="translate(130 0) scale(-1 1)"' : ''}><path d="M28 100V52C28 14 92 14 92 52V58C98 50 114 50 116 62C118 74 104 84 92 88V100Z"/><path d="M24 100H96V120H24Z"/>${UZOR[u]}</g></svg>`;
  const order = [2, 4, 0, 3, 1];
  const make = (ans) => sheet(P, title('НАЙДИ ПАРУ', ans ? HINT : 'Варежки перепутались! Соедини линией одинаковые.') + (ans ? order.map((o, i) => `<path d="M70 ${53 + o * 49}L142 ${53 + i * 49}" stroke="#f48fb1" stroke-width="2.4" stroke-linecap="round"/>`).join('') : '') + UZOR.map((_, i) => var1(i, 22, 32 + i * 49, false) + var1(order[i], 146, 32 + i * 49, true) + `<circle cx="70" cy="${53 + i * 49}" r="1.6" fill="#222"/><circle cx="142" cy="${53 + i * 49}" r="1.6" fill="#222"/>`).join(''));
  add(Z, 'malysham', 'ng-varezhki', 'Найди пару: варежки', 'Новогоднее задание: найди пару варежек', [make(false), make(true)]);
}

/* ---------- реши и раскрась шары ---------- */
{
  const CVET = { 6: ['красный', '#f28b82'], 8: ['жёлтый', '#ffe08a'], 10: ['синий', '#8ab4f8'], 12: ['зелёный', '#a8d98a'] };
  const PR = ['4 + 2', '12 − 4', '7 + 3', '9 + 3', '10 − 4', '5 + 3', '14 − 4', '6 + 6', '9 − 3', '11 − 3', '6 + 4', '15 − 3'];
  const val = (s) => { const [a, z, b] = s.split(' '); return z === '+' ? +a + +b : +a - +b; };
  const make = (ans) => sheet(P, title('РЕШИ И РАСКРАСЬ', ans ? HINT : 'Реши примеры. Ответ подскажет, каким цветом раскрасить шар.') + Object.entries(CVET).map(([n, [c, f]], i) => `<circle cx="${32 + i * 46}" cy="39" r="6.5" fill="${f}" stroke="#222" stroke-width=".5"/>` + text(n, 32 + i * 46, 41.4, 6) + text(c, 41 + i * 46, 41, 4.8, 'l')).join('') + PR.map((p, i) => {
    const [x, y] = [40 + (i % 3) * 65, 82 + Math.floor(i / 3) * 57];
    const v = val(p);
    if (!CVET[v]) throw new Error(`шар ${p}: нет цвета для ${v}`);
    return `<path d="M${x - 5} ${y - 24}v-5h10v5M${x} ${y - 29}c-5 -7 5 -7 0 0" fill="#fff" stroke="#222" stroke-width=".9"/><circle cx="${x}" cy="${y}" r="24" fill="${ans ? CVET[v][1] : '#fff'}" stroke="#222" stroke-width=".9"/>` + text(ans ? `${p} = ${v}` : p, x, y + 3, ans ? 8 : 10);
  }).join(''));
  add(Z, 'shkola', 'ng-primery', 'Реши и раскрась шары', 'Новогодние примеры: реши и раскрась шары', [make(false), make(true)]);
}

/* ---------- шифр ---------- */
{
  const PH = ['С НОВЫМ ГОДОМ', 'ДЕД МОРОЗ', 'ЗИМА'];
  const letters = mix([...new Set(PH.join('').replace(/ /g, ''))], seeded(12));
  const ICON = ['elka', 'snegovik', 'podarok', 'shar', 'varezhka', 'shapka', 'zvezda', 'luna', 'koshka', 'sobaka', 'yabloko', 'morkov', 'grusha', 'limon'];
  if (letters.length > ICON.length) throw new Error('шифр: мало рисунков');
  const make = (ans) => sheet(P, title('ТАЙНОЕ ПИСЬМО', ans ? HINT : 'Дед Мороз зашифровал слова. У каждой картинки своя буква.') + letters.map((l, i) => { const [x, y] = [15 + (i % 7) * 26, 33 + Math.floor(i / 7) * 34]; return box(x, y, 24, 31) + pic(ICON[i], x + 3, y + 1.5, 18) + text(l, x + 12, y + 28.5, 8.5); }).join('') + PH.map((ph, k) => {
    const y = 116 + k * 54;
    const s = Math.min(15.5, 184 / ph.length);
    const x0 = (210 - s * ph.length) / 2;
    return [...ph].map((c, i) => (c === ' ' ? '' : pic(ICON[letters.indexOf(c)], x0 + i * s + 0.6, y, s - 1.2) + `<rect x="${x0 + i * s + 0.8}" y="${y + s + 2}" width="${s - 1.6}" height="${s + 1}" rx="1" fill="#fff" stroke="#222" stroke-width=".6"/>` + (ans ? text(c, x0 + i * s + s / 2, y + s * 2 - 1, s * 0.72) : ''))).join('');
  }).join(''));
  add(Z, 'shkola', 'ng-shifr', 'Тайное письмо: шифр', 'Новогодний шифр: тайное письмо Деда Мороза', [make(false), make(true)]);
}

/* ---------- найди слова ---------- */
{
  const W = ['СНЕГОВИК', 'ПОДАРОК', 'ЁЛКА', 'САНИ', 'ШАР', 'ЗИМА', 'КОЗА', 'ЛЁД'];
  const N = 10;
  const rnd = seeded(404);
  const grid = Array.from({ length: N }, () => Array(N).fill(''));
  const where = [];
  for (const w of W) {
    for (let t = 0; ; t++) {
      if (t > 900) throw new Error(`не помещается ${w}`);
      const down = W.indexOf(w) % 2 === 1; // поровну вниз и вбок
      const [r, c] = [Math.floor(rnd() * (down ? N - w.length + 1 : N)), Math.floor(rnd() * (down ? N : N - w.length + 1))];
      const cells = [...w].map((ch, i) => [r + (down ? i : 0), c + (down ? 0 : i), ch]);
      if (cells.some(([a, b]) => grid[a][b])) continue;
      for (const [a, b, ch] of cells) grid[a][b] = ch;
      where.push([r, c, down, w.length]);
      break;
    }
  }
  const FILL = 'БВГЖПТУФХЦЧЩЫЭЮЯ'; // этих букв в словах мало: лишнее слово случайно не сложится
  for (const row of grid) row.forEach((v, i) => { if (!v) row[i] = FILL[Math.floor(rnd() * FILL.length)]; });
  const S = 18;
  const make = (ans) => sheet(P, title('НАЙДИ СЛОВА', ans ? HINT : 'Восемь слов спрятались слева направо и сверху вниз. Обведи их.') + (ans ? where.map(([r, c, down, n]) => `<rect x="${15 + c * S + 1.5}" y="${32 + r * S + 1.5}" width="${(down ? 1 : n) * S - 3}" height="${(down ? n : 1) * S - 3}" rx="7" fill="#fbc4dd"/>`).join('') : '') + grid.flatMap((row, r) => row.map((ch, c) => text(ch, 15 + c * S + S / 2, 32 + r * S + 12.8, 10.5))).join('') + `<rect x="15" y="32" width="${N * S}" height="${N * S}" rx="3" fill="none" stroke="#222" stroke-width=".7"/>` + W.map((w, i) => text(w.toLowerCase(), 38 + (i % 4) * 45, 228 + Math.floor(i / 4) * 14, 7, '')).join(''));
  add(Z, 'shkola', 'ng-slova', 'Найди слова', 'Новогоднее задание: найди слова', [make(false), make(true)]);
}

/* ---------- чьи следы ---------- */
{
  const d = (s) => `<g fill="#222">${s}</g>`;
  const SLED = {
    krolik: d('<ellipse cx="34" cy="30" rx="9" ry="19"/><ellipse cx="66" cy="30" rx="9" ry="19"/><ellipse cx="50" cy="66" rx="7" ry="8"/><ellipse cx="50" cy="88" rx="7" ry="8"/>'),
    kurica: `<path d="M50 88V34M50 58L26 26M50 58L74 26" fill="none" stroke="#222" stroke-width="6" stroke-linecap="round"/>`,
    sobaka: d('<path d="M50 52C70 52 80 84 62 86C54 82 46 82 38 86C20 84 30 52 50 52Z"/><ellipse cx="22" cy="48" rx="8" ry="11"/><ellipse cx="39" cy="31" rx="8" ry="12"/><ellipse cx="61" cy="31" rx="8" ry="12"/><ellipse cx="78" cy="48" rx="8" ry="11"/><path d="M20 34l2 -9l3 9zM37 16l2 -9l3 9zM59 16l2 -9l3 9zM75 34l3 -9l2 9z"/>'),
    korova: d('<path d="M46 16C22 26 18 66 30 84C38 88 46 84 47 76Z"/><path d="M54 16C78 26 82 66 70 84C62 88 54 84 53 76Z"/>'),
    medved: d('<path d="M50 44C74 44 78 60 70 74C66 92 34 92 30 74C22 60 26 44 50 44Z"/><circle cx="20" cy="38" r="7"/><circle cx="33" cy="28" r="7.5"/><circle cx="50" cy="24" r="8"/><circle cx="67" cy="28" r="7.5"/><circle cx="80" cy="38" r="7"/><path d="M17 27l2 -11l4 11zM31 16l2 -11l4 11zM48 12l2 -11l4 11zM65 16l2 -11l4 11zM77 27l4 -11l2 11z"/>'),
    botinki: d('<path d="M50 8C70 8 72 34 66 52H34C28 34 30 8 50 8Z"/><path d="M36 62H64C66 82 62 94 50 94C38 94 34 82 36 62Z"/>') + '<path d="M36 20H64M34 30H66M34 40H66M39 74H61M40 84H60" stroke="#fff" stroke-width="3"/>',
  };
  const names = { krolik: 'заяц', kurica: 'курица', sobaka: 'собака', korova: 'корова', medved: 'медведь', botinki: 'человек в ботинках' };
  const left = Object.keys(SLED);
  const right = ['sobaka', 'botinki', 'krolik', 'medved', 'kurica', 'korova'];
  const Y = (i) => 32 + i * 41;
  const make = (ans) => sheet(P, title('ЧЬИ СЛЕДЫ НА СНЕГУ?', ans ? HINT : 'Кто тут проходил? Соедини след и того, кто его оставил.') + (ans ? left.map((n, i) => `<path d="M70 ${Y(i) + 19}L142 ${Y(right.indexOf(n)) + 19}" stroke="#f48fb1" stroke-width="2.2" stroke-linecap="round"/>`).join('') : '') + left.map((n, i) => box(18, Y(i), 46, 38) + `<svg x="24" y="${Y(i) + 2}" width="34" height="34" viewBox="0 0 100 100">${SLED[n]}</svg>` + pic(right[i], 150, Y(i) + (ans ? -1 : 1), ans ? 33 : 37) + (ans ? text(names[right[i]], 166, Y(i) + 37, 4.4, '') : '') + `<circle cx="70" cy="${Y(i) + 19}" r="1.6" fill="#222"/><circle cx="142" cy="${Y(i) + 19}" r="1.6" fill="#222"/>`).join(''));
  add(Z, 'malysham', 'ng-sledy', 'Чьи следы на снегу?', 'Чьи следы на снегу: соедини след и зверя', [make(false), make(true)]);
}

/* ---------- каникулы ---------- */
add(Z, 'igry', 'ng-kanikuly', 'Что запомнилось на каникулах', 'После праздников: что запомнилось на каникулах', [sheet(P, title('ЧТО ЗАПОМНИЛОСЬ НА КАНИКУЛАХ', 'Нарисуй в каждом окошке одно и расскажи. Необязательно про подарки.') + [['Я увидел(а)', 'снежинку на рукаве, салют, кота в сугробе…'], ['Я сделал(а)', 'салат, снеговика, открытку бабушке…'], ['Мне было', 'весело, страшно, скучно, тепло…']].map(([a, b], i) => { const y = 32 + i * 82; return box(12, y, 186, 78) + text(a, 18, y + 10, 7, 'b l') + text(b, 192, y + 9.5, 4.2, 's', ' style="text-anchor:end"'); }).join(''))], false);

/* ---------- игры ---------- */
{
  const IGRY = [
    ['Заморожу!', 'dedmoroz', 'Ведущий ходит по кругу и говорит: «Заморожу… нос!» Все быстро прячут нос. Потом уши, коленки, пятки.'],
    ['Ёлочки бывают', 'elka', '«Высокие» — руки вверх. «Низкие» — присели. «Широкие» — круг больше. «Тонкие» — круг теснее. Потом путаем слова и движения.'],
    ['Снежинки и сугробы', 'snegovik', 'Музыка играет — снежинки кружатся. Стихла — все присели, получился сугроб.'],
    ['Замри!', 'shapka', '«Раз, два, три, замри снеговиком!» Потом зайкой, ёлкой, подарком. Ведущий угадывает, кто где.'],
    ['Мешок подарков', 'podarok', 'По кругу: «В мешке лежит мяч». Следующий: «Мяч и кукла». Каждый повторяет всё и добавляет своё.'],
    ['Да или нет', 'shar', 'Дед Мороз старик весёлый? Да! Любит шутки и приколы? Да! Он приходит летом в шортах? Нет! Прячет в бороде игрушки? Нет! Носит валенки и шубу? Да!'],
    ['Снежный ком', 'varezhka', 'Один хлопает простой ритм, сосед повторяет и добавляет один хлопок. Сколько кругов прокатится ком?'],
    ['Хвост метели', 'zvezda', 'Все встают паровозиком за ведущим. Он петляет, приседает, идёт на носочках, остальные повторяют.'],
  ];
  const one = ([t, p, d], i) => { const [x, y] = [10 + (i % 2) * 95, 10 + Math.floor(i / 2) * 68.5]; return `<rect class="cut" x="${x}" y="${y}" width="95" height="68.5"/>` + pic(p, x + 6, y + 5, 20) + text(t, x + 30, y + 17.5, fit(t, 7, 58), 'b l') + wrap(d, 41).map((v, k) => text(v, x + 7, y + 33 + k * 6.2, 4.3, 'l')).join(''); };
  for (const [, , d] of IGRY) if (wrap(d, 41).length > 6) throw new Error(`игра не помещается: ${d}`);
  add(Z, 'igry', 'ng-igry', 'Игры без реквизита: 8 карточек', 'Новогодние игры без реквизита: карточки для утренника', [sheet(P, IGRY.map(one).join(''), false)], false);
}

/* ---------- предсказания ---------- */
const DETI = ['Тебя ждёт смешной сюрприз', 'У тебя появится новый друг', 'Ты научишься чему-то трудному', 'Скоро будет вкусный день', 'Найдётся то, что потерялось', 'Будет повод собой гордиться', 'Ты придумаешь лучшую игру', 'Скоро поедешь в интересное место', 'Твой рисунок повесят на стену', 'Тебе приснится весёлый сон', 'Ты слепишь самого высокого снеговика', 'Кто-то испечёт твой любимый пирог', 'Ты прочитаешь удивительную книгу', 'Тебя крепко обнимут сегодня', 'Получится то, что раньше не выходило', 'Весь год будешь смеяться до слёз', 'Ты увидишь радугу', 'Ты кому-то очень поможешь', 'Твоё желание уже в пути', 'Тебе встретится добрый пёс', 'Ты станешь ловким, как козочка', 'Скоро будет день без спешки', 'Ты поймаешь снежинку на язык', 'Летом будет много мороженого'];
const VZR = ['Найдутся все крышки от контейнеров', 'Отпуск совпадёт с хорошей погодой', 'Выспишься. Возможно, дважды', 'Кто-то другой помоет посуду', 'Носки снова станут парными', 'Год будет щедрым на хорошие новости', 'Тебе скажут: «Отлично получилось!»', 'Очередь впереди внезапно разойдётся', 'Старая мечта напомнит о себе', 'Утро станет добрым само по себе', 'Найдёшь деньги в зимней куртке', 'Начальник скажет «спасибо»', 'Будет повод достать красивую посуду', 'Телефон зарядится до ста процентов', 'Кот признает тебя главным. На день', 'Впереди встреча, которой ждёшь', 'Хорошее дело вернётся вдвойне', 'Любимая песня заиграет вовремя', 'Суп удастся с первого раза', 'Дела решатся быстрее, чем боишься', 'Кто-то испечёт для тебя пирог', 'Попадёшь на все зелёные светофоры', 'Смеха будет больше, чем забот', 'Год Козы принесёт упрямую удачу'];
const strips = (list, icon) => sheet(P, list.map((t, i) => {
  const [x, y] = [9 + (i % 3) * 64, 10 + Math.floor(i / 3) * 34];
  const ln = wrap(t, 17);
  if (ln.length > 3) throw new Error(`предсказание длинное: ${t}`);
  return `<rect class="cut" x="${x}" y="${y}" width="64" height="34"/>` + pic(icon[i % icon.length], x + 3, y + 9, 15) + ln.map((v, k) => text(v, x + 41, y + 18.6 + (k - (ln.length - 1) / 2) * 6.4, 5, '')).join('');
}).join(''), false);
const PIC1 = ['elka', 'podarok', 'shar', 'snegovik', 'zvezda', 'varezhka', 'shapka'];
add(G, 'pred', 'predskazaniya-detyam', 'Предсказания для детей: 24 штуки', 'Новогодние предсказания для детей', [strips(DETI, PIC1)], false);
add(G, 'pred', 'predskazaniya-shutochnye', 'Шуточные для взрослых: 24 штуки', 'Новогодние предсказания шуточные для взрослых', [strips(VZR, PIC1)], false);
add(G, 'pred', 'predskazaniya-pustye', 'Пустые: впишите свои', 'Новогодние предсказания: пустые бланки', [strips(Array(24).fill(''), PIC1)], false);

if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1770, height: 800 } });
  const all = [...vse.flat(), strips(DETI, PIC1), strips(VZR, PIC1)];
  await p.setContent(`<style>${CSS}body{display:flex;flex-wrap:wrap;gap:6px;background:#888}</style>${all.map((s) => s.replace(/width="210mm" height="297mm"/, 'width="288" height="407"')).join('')}`);
  await p.screenshot({ path: process.argv[3], fullPage: true });
  await b.close();
  process.exit(0);
}
jobs.push((p) => writePdf(p, `${Z}zadaniya-ng-vse.pdf`, 'Новогодние задания для детей', [...vse.map((s) => s[0]), ...vse.map((s) => s[1])]));
await run(jobs);
for (const d of [Z, G]) if (existsSync(`${d}index.html`)) fillPics(`${d}index.html`, cards[d]);
