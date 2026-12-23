// Валентинка по ссылке: слова прячутся в самой ссылке после «#», на сайт они не попадают.
// Здесь упаковка в ссылку и обратно, перенос строк и рисунок открытки на холсте. Проверки — test/valentinka.test.js.

/** Рисунки. Порядок не менять, новые только в конец: в разосланных ссылках записан номер. */
export const GEROI = [
  ['kotik', 'Котик', 'Мур тебе!'],
  ['pingviny', 'Пингвины', 'С тобой тепло даже на льдине'],
  ['mishka', 'Мишка', 'Обнимаю крепко-крепко'],
  ['zayka', 'Зайка', 'Скок — и к тебе!'],
  ['lisyonok', 'Лисёнок', 'Скажу без хитростей: ты мне нравишься'],
  ['korgi', 'Корги', 'Лапа и сердце — твои'],
  ['sova', 'Сова', 'Не сплю, думаю о тебе'],
  ['ezhik', 'Ёжик', 'С тобой я совсем не колючий'],
  ['dinozavr', 'Динозаврик', 'Обнял бы, да лапки коротки'],
  ['lyagushka', 'Лягушка', 'Ква-лентинка!'],
  ['ulitka', 'Улитка', 'Лечу к тебе!'],
  ['osminog', 'Осьминог', 'Обнимаю восемь раз'],
  ['kapibara', 'Капибара', 'С тобой спокойно'],
  ['edinorog', 'Единорог', 'Ты просто чудо!'],
  ['ponchik', 'Пончик', 'Без тебя во мне дырка'],
  ['avokado', 'Авокадо', 'Мы — две половинки'],
  ['magnit', 'Магнит', 'Меня к тебе тянет'],
  ['batareyka', 'Батарейка', 'Ты меня заряжаешь!'],
  ['kosmos', 'Планета', 'Ты просто космос!'],
  ['kaktus', 'Кактус', 'Обними. Я почти не колюсь'],
];
/** Фоны: название, цвет, сердечки. Порядок тоже не менять. */
export const FONY = [
  ['Розовый', '#ffd6e0', '#ffb3c6'],
  ['Персиковый', '#ffeac6', '#ffd08a'],
  ['Мятный', '#dcf2dd', '#aeddb8'],
  ['Голубой', '#d9edfb', '#a9d5f3'],
  ['Сиреневый', '#ebe2fb', '#cbb6f3'],
  ['Красный', '#ff8fa6', '#ffb0c0'],
];
export const MAX = { komu: 30, tekst: 160, ot: 30 };

/* ---------- Упаковка: буква — один байт, редкие знаки и эмодзи — четыре ---------- */
// Порядок букв в таблице тоже навсегда.
const TABL = [...'\n !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдежзийклмнопрстуфхцчшщъыьэюяЁё«»„“”‘’—–…№°•♥❤'];
const [KONEC, REDKIY] = [254, 255];
// Байты пишем одним большим числом в системе из 62 знаков: только буквы и цифры, поэтому мессенджер не обрежет ссылку на «-» или «_».
const ZNAKI = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const pole = (s) => [...[...s].flatMap((c) => { const i = TABL.indexOf(c); if (i >= 0) return [i]; const n = c.codePointAt(0); return [REDKIY, n >> 16, (n >> 8) & 255, n & 255]; }), KONEC];
const summa = (b) => b.reduce((a, x) => (a * 31 + x + 7) % 251, 1);
/** Лишние пробелы и служебные знаки убираем, длину держим в пределах. */
const chisto = (s, max) => [...String(s ?? '').replace(/\r/g, '').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/ {2,}/g, ' ').replace(/\n{2,}/g, '\n').trim()].slice(0, max).join('').trim();
const odnoj = (s, max) => chisto(String(s ?? '').replace(/\n/g, ' '), max);

/** v: { geroj: 'kotik', fon: 0…5, komu, tekst, ot } → строка для адреса. */
export function zapakovat(v) {
  const b = [Math.max(0, GEROI.findIndex((g) => g[0] === v.geroj)), v.fon, ...pole(odnoj(v.komu, MAX.komu)), ...pole(chisto(v.tekst, MAX.tekst)), ...pole(odnoj(v.ot, MAX.ot))];
  let n = [summa(b), ...b].reduce((a, x) => a * 256n + BigInt(x), 1n);
  let s = '';
  for (; n; n /= 62n) s = ZNAKI[Number(n % 62n)] + s;
  return s;
}
/** Обратно; ссылка оборвана или испорчена — null. */
export function raspakovat(s) {
  const znaki = String(s).match(/^[0-9A-Za-z]*/)[0]; // точку или скобку после ссылки не читаем
  if (znaki.length > 1200) return null;
  let n = [...znaki].reduce((a, c) => a * 62n + BigInt(ZNAKI.indexOf(c)), 0n);
  const b = [];
  for (; n > 255n; n /= 256n) b.unshift(Number(n % 256n));
  const [k, ...t] = b;
  if (t.length < 5 || summa(t) !== k || !GEROI[t[0]] || !FONY[t[1]]) return null;
  const polya = [''];
  for (let i = 2; i < t.length; i++) {
    if (t[i] === KONEC) polya.push('');
    else if (t[i] === REDKIY) { const kod = (t[i + 1] << 16) | (t[i + 2] << 8) | t[i + 3]; i += 3; if (!(kod <= 0x10ffff)) return null; polya[polya.length - 1] += String.fromCodePoint(kod); }
    else polya[polya.length - 1] += TABL[t[i]] ?? '';
  }
  if (polya.length !== 4) return null;
  return { geroj: GEROI[t[0]][0], fon: t[1], komu: odnoj(polya[0], MAX.komu), tekst: chisto(polya[1], MAX.tekst), ot: odnoj(polya[2], MAX.ot) };
}

/** Подпись: без имени — загадка. */
export const podpis = (ot) => (ot ? `— ${ot}` : '— угадай, кто');

/* ---------- Рисунок 900 × 1200 ---------- */
/** Предлог не висит в конце строки, тире — в начале. */
const skleit = (s) => s.split(' ').reduce((a, x, i, vse) => a + (i ? (/^[—–-]$/.test(x) || /^[«(]?[а-яёa-z]{1,2}$/i.test(vse[i - 1]) ? '\u00a0' : ' ') : '') + x, '');
/** Самый крупный размер, при котором слова встают в ширину w и высоту h; shir(строка, размер) — ширина строки. */
export function razbit(tekst, shir, w, h, ot = 76, doo = 34) {
  const razlozhit = (r, w) => {
    const stroki = [];
    for (const abzac of skleit(tekst).split('\n')) {
      let s = '';
      for (let slovo of abzac.split(' ')) {
        if (s && shir(`${s} ${slovo}`, r) <= w) { s += ` ${slovo}`; continue; }
        if (s) stroki.push(s);
        while (shir(slovo, r) > w && [...slovo].length > 1) { // слово длиннее строки режем по буквам
          const b = [...slovo];
          let n = b.length - 1;
          while (n > 1 && shir(b.slice(0, n).join(''), r) > w) n--;
          stroki.push(b.slice(0, n).join(''));
          slovo = b.slice(n).join('');
        }
        s = slovo;
      }
      stroki.push(s);
    }
    return stroki;
  };
  for (let r = ot; ; r -= 2) {
    const dlinnoe = Math.max(...skleit(tekst).split(/[ \n]/).map((s) => shir(s, r)));
    const stroki = razlozhit(r, w);
    if (r > doo && (dlinnoe > w || stroki.length * r * 1.24 > h)) continue;
    let u = w; // строки похожей длины красивее: сужаем, пока их не станет больше
    while (u - 20 >= dlinnoe && razlozhit(r, u - 20).length === stroki.length) u -= 20;
    return { r, stroki: razlozhit(r, u) };
  }
}
const [W, H] = [900, 1200];
const TEMNYY = '#8f1f3f';
/** Сердце с центром (x, y), шириной w. */
function serdce(c, x, y, w, h = w * 0.92) {
  const p = (a, b) => [x + (a * w) / 100, y + (b * h) / 100];
  c.beginPath();
  c.moveTo(...p(0, -32));
  c.bezierCurveTo(...p(-8, -52), ...p(-50, -60), ...p(-50, -16));
  c.bezierCurveTo(...p(-50, 12), ...p(-20, 30), ...p(0, 50));
  c.bezierCurveTo(...p(20, 30), ...p(50, 12), ...p(50, -16));
  c.bezierCurveTo(...p(50, -60), ...p(8, -52), ...p(0, -32));
  c.closePath();
}
const FON_SERDCA = [[110, 170, 46], [770, 120, 60], [830, 420, 40], [70, 520, 56], [835, 760, 54], [80, 840, 40], [84, 1010, 44], [822, 1000, 36], [450, 90, 34], [610, 250, 30], [250, 290, 30]];
const TEKST_SHRIFT = (r) => `700 ${r}px Onest, 'PT Sans', system-ui, sans-serif`;
const IMYA_SHRIFT = (r) => `800 ${r}px Unbounded, Onest, system-ui, sans-serif`;
/** Шрифты сайта для холста: без ожидания первый рисунок вышел бы системным. */
export const shrifty = () => Promise.all([document.fonts.load(TEKST_SHRIFT(60), 'Яя'), document.fonts.load(IMYA_SHRIFT(60), 'Яя'), document.fonts.load(TEKST_SHRIFT(60), 'Az'), document.fonts.load(IMYA_SHRIFT(60), 'Az')]).catch(() => {});

/** Открытка на холст 900 × 1200; img — рисунок героя (квадратный, прозрачный). */
export function narisovat(canvas, v, img) {
  Object.assign(canvas, { width: W, height: H });
  const c = canvas.getContext('2d');
  const [, cvet, melkie] = FONY[v.fon];
  c.fillStyle = cvet;
  c.fillRect(0, 0, W, H);
  c.fillStyle = melkie;
  for (const [x, y, w] of FON_SERDCA) { serdce(c, x, y, w); c.fill(); }
  c.strokeStyle = '#fff';
  c.lineWidth = 7;
  c.lineCap = 'round';
  c.setLineDash([22, 17]);
  c.beginPath();
  c.moveTo(80, 34); // не roundRect: его нет на айфонах до iOS 16
  for (const [a, b, d, e] of [[W - 34, 34, W - 34, H], [W - 34, H - 34, 0, H - 34], [34, H - 34, 34, 0], [34, 34, W, 34]]) c.arcTo(a, b, d, e, 46);
  c.closePath();
  c.stroke();
  c.setLineDash([]);
  c.textAlign = 'center';
  c.fillStyle = TEMNYY;
  const shir = (shrift) => (s, r) => { c.font = shrift(r); return c.measureText(s).width; };
  let verh = 96;
  if (v.komu) {
    const { r } = razbit(v.komu.replace(/ /g, '\u00a0'), shir(IMYA_SHRIFT), 700, 90, 68, 26);
    c.font = IMYA_SHRIFT(r);
    c.fillText(v.komu, W / 2, 140 + r * 0.2);
    verh = 196;
  }
  const niz = H - 150; // выше подписи
  const slova = v.tekst ? razbit(v.tekst, shir(TEKST_SHRIFT), 720, 420) : { r: 0, stroki: [] };
  const vysota = slova.stroki.length * slova.r * 1.24;
  const D = Math.min(620, niz - verh - vysota - (vysota ? 34 : 0)); // герою всё, что осталось от слов
  const y0 = verh + (niz - verh - vysota - (vysota ? 34 : 0) - D) / 2;
  c.fillStyle = 'rgba(255,255,255,.72)';
  serdce(c, W / 2, y0 + D * 0.52, D * 1.2, D * 1.04);
  c.fill();
  if (img) c.drawImage(img, W / 2 - D * 0.43, y0 + D * 0.05, D * 0.86, D * 0.86);
  c.fillStyle = TEMNYY;
  c.font = TEKST_SHRIFT(slova.r);
  slova.stroki.forEach((s, i) => c.fillText(s, W / 2, y0 + D + 34 + slova.r * (0.92 + i * 1.24)));
  const { r } = razbit(podpis(v.ot).replace(/ /g, '\u00a0'), shir(TEKST_SHRIFT), 660, 60, 46, 24);
  c.font = TEKST_SHRIFT(r);
  c.textAlign = 'right';
  c.fillText(podpis(v.ot), W - 104, H - 92);
}
/** Те же слова для тех, кто слушает, а не смотрит. */
export const vsluh = (v) => [v.komu, v.tekst, podpis(v.ot)].filter(Boolean).join('. ').replace(/([.!?…])\. /g, '$1 ');
