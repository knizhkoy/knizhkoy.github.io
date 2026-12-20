// Рисунки для графических диктантов и «рисунков по клеточкам». Всё нарисовано вручную для «Книжкой».

/* ---------- графический диктант ---------- */
// Простые: силуэт из клеток, ходы только вправо, влево, вверх и вниз. [имя, название, силуэт, что дорисовать, о чём спросить]
export const SILHOUETTES = [
  ['klyuch', 'Ключ', `
.####...........
######..........
################
################
######....##.##.
.####.....##..#.`, 'круглую дырочку слева', 'Что открывают ключом?'],
  ['gribok', 'Грибок', `
....#####....
..#########..
.###########.
#############
#############
#############
....#####....
....#####....
....#####....
....#####....
...#######...`, 'пятнышки на шляпке и травку', 'Какие грибы ты знаешь?'],
  ['mashinka', 'Машинка', `
....######.....
...########....
...########....
##############.
###############
###############
###############
..###.....###..`, 'окна, дверцу и колёса', 'Куда она едет?'],
  ['parohod', 'Пароход', `
....##...##....
....##...##....
....##...##....
...#########...
...#########...
###############
.#############.
..###########..
...#########...`, 'иллюминаторы, дым и волны', 'Кто управляет пароходом?'],
  ['elochka', 'Ёлочка', `
......#......
.....###.....
....#####....
.....###.....
....#####....
...#######...
....#####....
...#######...
..#########..
...#######...
..#########..
.###########.
#############
.....###.....
.....###.....`, 'звезду, шары и гирлянду', 'Почему ёлка зимой зелёная?'],
  ['utochka', 'Уточка', `
...###........
..#####.......
..#####.......
#######.......
..#####.......
...###........
...####.....##
..############
..############
..############
...##########.
....########..`, 'глаз, крыло и волны', 'Как говорит уточка?'],
  ['sobachka', 'Собачка', `
..........#....
#.........###..
#.........#####
#.........#####
#############..
#############..
.############..
.############..
.##.......##...
.##.......##...
.###......###..`, 'глаз, нос, ухо и ошейник', 'Как зовут эту собачку?'],
  ['kotik', 'Котик', `
.#...#......
.##.##......
.#####......
.#####......
.#####......
..####....##
..#######..#
..########.#
..##########
..#########.
..##...##...
..##...##...
..###..###..`, 'глаза, нос, усы и полоски', 'Что любят кошки?'],
  ['robot', 'Робот', `
...#.....#...
...#######...
...#######...
...#######...
.....###.....
.###########.
.###########.
.#.#######.#.
.#.#######.#.
...#######...
...##...##...
...##...##...
..###...###..`, 'глаза, рот, кнопки и лампочки', 'Что умеет твой робот?'],
  ['zamok', 'Замок', `
#.#.#...#.#.#
#####...#####
#####...#####
.###.....###.
.###.#.#.###.
.###########.
.###########.
.####...####.
.####...####.
.####...####.`, 'окошки, ворота и флаги', 'Кто живёт в замке?'],
  ['verblyud', 'Верблюд', `
...........###
...#...#...####
..###.###..##..
.############..
.############..
###########....
#.#########....
#.##.....##....
..##.....##....
..##.....##....
..###....###...`, 'глаз, улыбку и травинку', 'Где живут верблюды?'],
  ['zhiraf', 'Жираф', `
......#..
......###
......####
......####
......##..
......##..
......##..
......##..
......##..
#.######..
########..
.#######..
.#######..
.##...##..
.##...##..
.##...##..
.###..###.`, 'глаз, рожки и пятна', 'Зачем жирафу длинная шея?'],
];
// Посложнее: вершины контура, есть ходы наискосок. [имя, название, вершины, детали для ответа, что дорисовать, о чём спросить]
export const POLYGONS = [
  ['raketa', 'Ракета', [[5, 0], [7, 2], [7, 10], [9, 12], [9, 15], [7, 13], [3, 13], [1, 15], [1, 12], [3, 10], [3, 2]], [['o', 5, 5, 1.2]], 'окно, огонь и звёзды', 'На какую планету она летит?'],
  ['domik', 'Домик', [[6, 0], [8, 2], [8, 0], [10, 0], [10, 4], [12, 6], [11, 6], [11, 14], [1, 14], [1, 6], [0, 6]], [['l', 3, 8, 6, 8, 6, 11, 3, 11, 3, 8], ['l', 8, 14, 8, 9, 10, 9, 10, 14]], 'окно, дверь и дым', 'Кто живёт в домике?'],
  ['serdechko', 'Сердечко', [[3, 0], [4, 0], [6, 2], [8, 0], [9, 0], [12, 3], [12, 5], [6, 11], [0, 5], [0, 3]], [], 'узор внутри', 'Кому ты подаришь сердечко?'],
  ['rybka', 'Рыбка', [[4, 1], [9, 1], [12, 4], [15, 1], [15, 9], [12, 6], [9, 9], [4, 9], [0, 5]], [['o', 3, 4, 0.35], ['l', 6, 1, 7, 3, 7, 7, 6, 9]], 'глаз, плавники и чешую', 'Где плавает рыбка?'],
  ['lisichka', 'Лисичка', [[0, 0], [3, 3], [7, 3], [10, 0], [10, 6], [5, 11], [0, 6]], [['o', 3, 6, 0.4], ['o', 7, 6, 0.4], ['o', 5, 10, 0.5]], 'глаза, нос и щёчки', 'В каких сказках есть лиса?'],
  ['korablik', 'Кораблик', [[6, 0], [15, 9], [7, 9], [7, 11], [14, 11], [11, 14], [3, 14], [0, 11], [6, 11], [6, 9], [1, 9], [6, 4]], [], 'полоски на парусе, флаг и волны', 'Что нужно паруснику, чтобы плыть?'],
  ['zontik', 'Зонтик', [[6, 0], [7, 0], [7, 1], [13, 7], [7, 7], [7, 13], [6, 14], [4, 14], [3, 13], [3, 12], [4, 12], [4, 13], [6, 13], [6, 7], [0, 7], [6, 1]], [], 'полоски и капли дождя', 'Когда нужен зонтик?'],
  ['samolet', 'Самолёт', [[0, 0], [2, 0], [5, 3], [8, 3], [5, 0], [7, 0], [10, 3], [13, 3], [15, 5], [14, 6], [10, 6], [7, 9], [5, 9], [8, 6], [3, 6], [0, 3]], [['o', 12, 4.4, 0.4], ['o', 10, 4.4, 0.4], ['o', 8, 4.4, 0.4], ['o', 6, 4.4, 0.4]], 'окошки и облака', 'Кто управляет самолётом?'],
  ['zaychik', 'Зайчик', [[2, 0], [3, 0], [3, 3], [4, 3], [4, 0], [5, 0], [5, 4], [6, 5], [6, 7], [5, 8], [9, 8], [12, 11], [12, 12], [13, 12], [14, 13], [14, 14], [13, 15], [3, 15], [3, 14], [5, 12], [3, 10], [3, 8], [2, 8], [1, 7], [1, 5], [2, 4]], [['o', 3, 5.5, 0.35]], 'глаз, нос, усы и морковку', 'Почему заяц зимой белый?'],
  ['lebed', 'Лебедь', [[2, 0], [4, 0], [5, 1], [5, 4], [4, 5], [4, 7], [8, 7], [12, 3], [13, 3], [13, 9], [10, 12], [4, 12], [1, 9], [1, 6], [3, 4], [3, 3], [0, 3], [1, 2], [1, 1]], [['o', 2.6, 1.4, 0.3], ['l', 5, 9, 9, 9, 11, 7]], 'глаз, крыло, клюв и волны', 'В какой сказке утёнок стал лебедем?'],
  ['dinozavrik', 'Динозаврик', [[0, 6], [3, 9], [5, 7], [9, 7], [11, 5], [11, 2], [12, 1], [15, 1], [16, 2], [16, 3], [15, 4], [13, 4], [13, 8], [11, 10], [11, 14], [9, 14], [9, 11], [6, 11], [6, 14], [4, 14], [4, 11], [3, 11], [0, 8]], [['o', 14, 2.2, 0.35]], 'глаз, пятна и пальму', 'Какие динозавры тебе нравятся?'],
  ['babochka', 'Бабочка', [[1, 0], [3, 0], [6, 3], [7, 2], [8, 3], [11, 0], [13, 0], [14, 1], [14, 4], [12, 6], [13, 7], [13, 10], [12, 11], [10, 11], [8, 9], [7, 10], [6, 9], [4, 11], [2, 11], [1, 10], [1, 7], [2, 6], [0, 4], [0, 1]], [['l', 7, 2, 7, 10], ['o', 3, 3, 1], ['o', 11, 3, 1]], 'усики и узор на крыльях', 'Кем бабочка была раньше?'],
];

export const rows = (s) => {
  const r = s.trim().split(/\r?\n/);
  const w = Math.max(...r.map((x) => x.length));
  return r.map((x) => x.padEnd(w, '.'));
};
/** Контур силуэта по часовой стрелке: список вершин. Дырки и касание углами недопустимы: линия должна быть одна. */
export function outline(s) {
  const r = rows(s);
  const on = (x, y) => r[y]?.[x] === '#';
  const next = new Map();
  const edge = (x1, y1, x2, y2) => {
    const k = `${x1},${y1}`;
    if (next.has(k)) throw new Error(`клетки касаются углом в ${k}`);
    next.set(k, [x2, y2]);
  };
  r.forEach((line, y) => [...line].forEach((c, x) => {
    if (c !== '#') return;
    if (!on(x, y - 1)) edge(x, y, x + 1, y);
    if (!on(x + 1, y)) edge(x + 1, y, x + 1, y + 1);
    if (!on(x, y + 1)) edge(x + 1, y + 1, x, y + 1);
    if (!on(x - 1, y)) edge(x, y + 1, x, y);
  }));
  const start = next.keys().next().value;
  const pts = [];
  let k = start;
  do {
    pts.push(k.split(',').map(Number));
    k = next.get(k).join(',');
  } while (k !== start);
  if (pts.length !== next.size) throw new Error('внутри силуэта дырка или он из двух кусков');
  return pts.filter((p, i) => {
    const a = pts.at(i - 1);
    const b = pts[(i + 1) % pts.length];
    return (b[0] - a[0]) * (p[1] - a[1]) !== (p[0] - a[0]) * (b[1] - a[1]);
  });
}
/** Ходы по вершинам: [клеток, dx, dy]. Бывают только прямые и точно наискосок. */
export function moves(pts) {
  return pts.map(([x, y], i) => {
    const [x2, y2] = pts[(i + 1) % pts.length];
    const [dx, dy] = [x2 - x, y2 - y];
    if ((dx && dy && Math.abs(dx) !== Math.abs(dy)) || (!dx && !dy)) throw new Error(`не по клеткам: ${x},${y} → ${x2},${y2}`);
    return [Math.max(Math.abs(dx), Math.abs(dy)), Math.sign(dx), Math.sign(dy)];
  });
}
export const DIKTANTY = {
  prostye: SILHOUETTES.map(([id, title, s, draw, ask]) => ({ id, title, draw, ask, pts: outline(s), extra: [] })),
  naiskosok: POLYGONS.map(([id, title, pts, extra, draw, ask]) => ({ id, title, draw, ask, pts, extra })),
};

/* ---------- рисунки по клеточкам ---------- */
export const COLORS = {
  k: ['чёрный', '#222'], s: ['серый', '#a9b0b8'], r: ['красный', '#e53935'], o: ['оранжевый', '#fb8c00'], y: ['жёлтый', '#fdd835'],
  g: ['зелёный', '#43a047'], c: ['голубой', '#7fd0f5'], b: ['синий', '#1e66d0'], v: ['фиолетовый', '#8e44ad'], p: ['розовый', '#f78fb3'], n: ['коричневый', '#8d5524'], t: ['бежевый', '#f0c894'], w: ['белый', '#fff'],
};
// 1 — задана левая половина со средним столбцом, правая такая же. [имя, название, половина?, рисунок]
const RAW = [
  ['serdechko', 'Сердечко', 1, `
..kkk..
.krrrk.
krrrrrk
krrrrrr
krrrrrr
.krrrrr
..krrrr
...krrr
....krr
.....kr
......k`],
  ['yabloko', 'Яблоко', 0, `
.....ngg...
.....ngg...
..rrrnrrr..
.rrrrrrrrr.
rrwwrrrrrrr
rrwrrrrrrrr
rrrrrrrrrrr
rrrrrrrrrrr
.rrrrrrrrr.
.rrrrrrrrr.
..rrr.rrr..`],
  ['morozhenoe', 'Мороженое', 1, `
....r
..ppp
.pppp
ppppp
pwppp
ppppw
ppwpp
nnnnn
.tntn
.ntnt
..tnt
..ntn
...nt
...tn
....n`],
  ['cvetok', 'Цветок', 1, `
....pp
.ppppp
pppppp
pppyyy
.ppyyy
pppyyy
pppppp
.ppppp
....pp
.....g
.gg..g
.ggg.g
..gggg
.....g`],
  ['elka', 'Ёлка', 1, `
......y
.....yy
.....gg
....ggr
.....gg
....ggg
...gygg
....ggg
...ggrg
..ggggg
...gggb
..gbggg
.gggggg
ggrgygg
.....nn
.....nn`],
  ['snegovik', 'Снеговик', 1, `
...bbb
...bbb
..bbbb
..cwww
..cwkw
..cwwo
..cwww
..rrrr
.cwwww
ncwwwk
.cwwww
.cwwwk
cwwwww
cwwwwk
cwwwww
.ccccc`],
  ['gribok', 'Мухомор', 1, `
....rrr
..rrrrw
.rwwrrr
.rwwrrr
rrrrrww
rrrrrww
rrwrrrr
rrrrrrr
..ttttt
....ttt
....ttt
....ttt
.g..ttt
ggggggg`],
  ['klubnika', 'Клубника', 1, `
.....g
..g.gg
.ggggg
rrggrg
rrrrrr
rryrrr
rrrrry
.ryrrr
.rrrry
.rryrr
..rrrr
...rry
....rr
.....r`],
  ['arbuz', 'Арбуз', 1, `
grrrrrrr
gwrrkrrk
gwrrrrrr
.gwrrkrr
.gwrrrrr
..gwwrrr
...ggwww
.....ggg`],
  ['raduga', 'Радуга', 1, `
...rrrrr
..rooooo
.royyyyy
royggggg
roygbbbb
roygbvvv
roygbv..
cccc....
ccccc...`],
  ['kotik', 'Котик', 1, `
.k.....
kok....
kpokkkk
koooonn
kooooon
koooooo
kokwooo
kokkooo
kooowwp
kpowwwk
.koowkw
..kooww
...kkkk`],
  ['lisichka', 'Лисичка', 1, `
n......
on.....
oon....
oooooo.
ooooooo
ooooooo
ookkooo
wookooo
wwwoooo
.wwwwoo
..wwwww
....wwk
.....wk`],
  ['sova', 'Сова', 1, `
n.....
nn.nnn
nnnnnn
nwwwnn
nwkwnn
nwwwno
nnnnno
nntttt
nnttnt
nntttt
.nntnt
..nttt
...oo.`],
  ['pingvin', 'Пингвин', 1, `
...kkk
..kkkk
.kkwwk
.kwkww
.kwwwo
.kkwwo
.rrrrr
kkwwww
kkwwww
kkwwww
k.kwww
..kkww
..ooo.`],
  ['bozhya-korovka', 'Божья коровка', 1, `
...k...
....kkk
....kkk
...kkkk
..rrrrk
.rkkrrk
krkkrrk
.rrrrrk
krrkkrk
.rrkkrk
krrrrrk
.rrrrrk
..rrrrk`],
  ['utenok', 'Утёнок', 0, `
....yyyy.....
...yyyyyy....
...yykyyy....
.oooyyyyy....
.oooyyyyy....
....yyyy.....
....yyyyy..yy
..yyyyyyyyyyy
.yyyyooyyyyyy
.yyyyyoooyyyy
.yyyyyyyyyyy.
..yyyyyyyyy..
ccccccccccccc
bbbbbbbbbbbbb`],
  ['rybka', 'Рыбка', 0, `
.....bbb.......
...ooowoo....oo
..oooowooo..ooo
.okooowoooooooo
ooooowwooooooo.
.ooooowoooooooo
..oooowooo..ooo
...ooowoo....oo
.....bbb.......`],
  ['kit', 'Кит', 0, `
..c...c........
...c.c.........
....c..........
....c.......b.b
..bbbbbbb...bbb
.bbbbbbbbb...b.
bbkbbbbbbbb.bb.
bbbbbbbbbbbbbb.
bwwwwbbbbbbbb..
.wwwwwwbbbb....
ccccccccccccccc`],
  ['mashinka', 'Машинка', 0, `
....rrrrrr.....
...rccrccrr....
..rcccrcccr....
.rrrrrrrrrrrrr.
rrrrrrrrrrrrrrr
yrrrrrrrrrrrrrr
rrkkkrrrrkkkrrr
..ksk....ksk...
..kkk....kkk...`],
  ['raketa', 'Ракета', 1, `
....r
...rr
...rr
..sww
..sww
..sbb
..sbc
..sbb
..sww
.rsww
rrsww
rrsww
r.rrr
...oo
...oy
....o`],
];
const NG = [
  ['ded-moroz', 'Дед Мороз', 1, `
......c
.....rr
....rrr
...rrrr
..ccccc
..ccccc
...tttt
..ttktt
..wtttr
..wwwww
..wwwwr
..wwwww
...wwww
....www`],
  ['podarok', 'Подарок', 1, `
..rr.r
.r..rr
..rrrr
bbbbrr
bbbbrr
.cccrr
.cccrr
.cccrr
.cccrr
.cccrr`],
  ['shar', 'Ёлочный шар', 1, `
....ss
....ss
...rrr
..rrrr
.rrrrr
.yyyyy
.wrwrw
.yyyyy
.rrrrr
..rrrr
...rrr`],
  ['snezhinka', 'Снежинка', 1, `
.....b
.b..bb
..b..b
...b.b
.b..bb
bbbbbc
.b..bb
...b.b
..b..b
.b..bb
.....b`],
  ['varezhka', 'Варежка', 0, `
...rrrr.
..rrrrrr
..rwrrwr
..rrrrrr
r.rwrrwr
rrrrrrrr
rrrwrrwr
.rrrrrrr
..rrrrrr
..cccccc
..cwcwcw`],
  ['ledenec', 'Леденец', 0, `
..rrww..
.rrwwrr.
rr....ww
ww....rr
......rr
......ww
......ww
......rr
......rr
......ww
......ww
......rr`],
];
const MINI = [
  ['zvezda', 'Звёздочка', 1, `
....y
....y
...yy
yyyyy
.yyyy
..yyy
..yyy
.yy..
.y...`],
  ['smaylik', 'Смайлик', 1, `
..yyy
.yyyy
yykyy
yykyy
yyyyy
ykyyy
yykkk
.yyyy
..yyy`],
  ['vishnya', 'Вишенка', 0, `
.....ggg.
....ngg..
...n.n...
..n...n..
.rr...rr.
rrrr.rrrr
rwrr.rwrr
.rr...rr.`],
  ['domik', 'Домик', 1, `
....r
...rr
..rrr
.rrrr
rrrrr
.yyyy
.ycyy
.ycyn
.yyyn`],
  ['cyplenok', 'Цыплёнок', 0, `
..yyy...
.yyyyy..
.ykyyy..
oyyyyy..
.yyyyyy.
.yyoyyyy
.yyyyyy.
..yyyy..
..o..o..`],
  ['mishka', 'Мишка', 1, `
.nn..
nttnn
nnnnn
nnknn
nnntt
nnttk
nnttt
.nnnn`],
  ['tyulpan', 'Тюльпан', 1, `
r..r
rrrr
rrrr
.rrr
...g
g..g
gg.g
.ggg
...g`],
  ['zayka', 'Зайка', 1, `
.ss..
.sp..
.sp..
.ssss
sssss
sskss
ssssp
.ssss
..sss`],
];
const load = (list) => list.map(([id, title, half, s]) => {
  const r = rows(s);
  const lens = new Set(s.trim().split(/\r?\n/).map((x) => x.length));
  if (lens.size > 1) throw new Error(`${id}: строки разной длины ${[...lens]}`);
  return { id, title, cells: half ? r.map((x) => x + [...x.slice(0, -1)].reverse().join('')) : r };
});
export const KARTINKI = load(RAW);
export const NOVOGODNIE = load(NG);
export const MALENKIE = load(MINI);

/* ---------- раскраски с примерами ---------- */
export const MATEMATIKA = ['rybka', 'serdechko', 'yabloko', 'arbuz', 'kit', 'mashinka', 'morozhenoe', 'raketa'];
export const UROVNI = {
  'do-10': ['Сложение и вычитание до 10', [2, 3, 4, 5, 6, 7, 8, 9, 10]],
  'do-20': ['Сложение и вычитание до 20', [5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18]],
  umnozhenie: ['Таблица умножения', [12, 15, 16, 18, 20, 21, 24, 27, 28, 30, 32, 35, 36, 42, 45, 48, 54, 56, 63, 72]],
};
/** Примеры для каждой клетки: у цвета свои ответы, один ответ — один цвет. Чем больше у цвета клеток, тем больше у него разных ответов:
 * иначе почти вся картинка решается одним числом и её красят, не считая. Каждый раз одинаково, чтобы файлы не менялись без причины. */
export function primery(k, level) {
  const [, pool] = UROVNI[level];
  let seed = [...(k.id + level)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7);
  const rnd = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
  const free = [...pool];
  const colors = Object.keys(COLORS).filter((c) => c !== 'w' && k.cells.some((r) => r.includes(c)));
  if (colors.length > pool.length) throw new Error(k.id + ': цветов больше, чем ответов');
  const cells = Object.fromEntries(colors.map((c) => [c, k.cells.join('').split(c).length - 1]));
  const total = colors.reduce((s, c) => s + cells[c], 0);
  const spare = Math.min(pool.length, colors.length * 4) - colors.length;
  const size = Object.fromEntries(colors.map((c) => [c, 1 + Math.floor((spare * cells[c]) / total)]));
  for (let left = Math.min(pool.length, colors.length * 4) - Object.values(size).reduce((a, b) => a + b, 0); left > 0; left--) {
    const c = colors.reduce((a, b) => (cells[b] / size[b] > cells[a] / size[a] ? b : a));
    size[c] += 1;
  }
  const answers = Object.fromEntries(colors.map((c) => [c, Array.from({ length: size[c] }, () => free.splice(rnd(free.length), 1)[0]).sort((a, b) => a - b)]));
  const one = (n) => {
    if (level === 'umnozhenie') {
      const a = [2, 3, 4, 5, 6, 7, 8, 9].filter((x) => n % x === 0 && n / x >= 2 && n / x <= 9);
      const x = a[rnd(a.length)];
      return `${x}×${n / x}`;
    }
    const max = level === 'do-10' ? 10 : 20;
    if (n < max && rnd(5) < 2) { const b = 1 + rnd(Math.min(max - n, 9)); return `${n + b}−${b}`; }
    const b = level === 'do-10' || n < 11 ? 1 + rnd(n - 1) : n - 9 + rnd(19 - n);
    return `${n - b}+${b}`;
  };
  return { answers, tasks: k.cells.map((r) => [...r].map((c) => (answers[c] ? one(answers[c][rnd(answers[c].length)]) : ''))) };
}
