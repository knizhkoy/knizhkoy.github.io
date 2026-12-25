// Кроссворд из своих слов: разобрать список, уложить слова в сетку, пронумеровать. Рисует krossvord-list.js.
// Слово в сетке: { slovo, vopros, x, y, vniz, n }; x и y — клетка первой буквы, n — номер вопроса.

/** Буквы для клеток: «ё» и «е» в кроссвордах пишут в одну клетку одинаково, пробелы и дефисы пропускают. */
export const bukvy = (s) => [...s.toUpperCase().replace(/Ё/g, 'Е').replace(/[^А-ЯA-Z]/g, '')];
export const klyuchSlova = (s) => bukvy(s).join('');

/** Список «слово — вопрос» по строкам; можно без вопросов, тогда хватит запятых. */
export function razobrat(text) {
  const byli = new Set();
  const stroki = text.split(/\n/).flatMap((s) => (/[—–:=\t]| - /.test(s) ? [s] : s.split(/[,;]/)));
  return stroki.flatMap((s) => {
    const [, slovo, vopros = ''] = s.trim().replace(/^\d+\s*[.)]\s*/, '').match(/^(.*?)(?:\s*[—–:=\t]\s*|\s+-+\s+)(.*)$/) ?? [null, s.trim().replace(/^\d+\s*[.)]\s*/, '')];
    const k = klyuchSlova(slovo);
    if (k.length < 2 || byli.has(k)) return [];
    byli.add(k);
    return [{ slovo: slovo.trim(), vopros: vopros.trim() }];
  });
}

/** Одинаковые случайные числа для одного зерна: тот же список и тот же вариант дают ту же сетку. */
const sluchay = (h) => () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9 | 0; h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const POLE = 64; // сторона рабочего поля; слова начинают класть из середины

function popytka(spisok, r) {
  const setka = new Array(POLE * POLE).fill('');
  const zanyato = new Uint8Array(POLE * POLE); // 1 — здесь идёт слово вправо, 2 — вниз
  const gde = new Map(); // буква → клетки
  const slova = [];
  let [x0, y0, x1, y1] = [POLE, POLE, 0, 0];
  const pusto = (x, y) => !setka[y * POLE + x];
  const polozhit = (q, x, y, vniz) => {
    q.b.forEach((c, i) => {
      const [u, v] = vniz ? [x, y + i] : [x + i, y];
      const k = v * POLE + u;
      if (!setka[k]) { setka[k] = c; if (!gde.has(c)) gde.set(c, []); gde.get(c).push(k); }
      zanyato[k] |= vniz ? 2 : 1;
    });
    const [u, v] = vniz ? [x, y + q.b.length - 1] : [x + q.b.length - 1, y];
    [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, u), Math.max(y1, v)];
    slova.push({ q, x, y, vniz });
  };
  /** Сколько пересечений получится; 0 — класть нельзя. */
  const godno = (b, x, y, vniz) => {
    const n = b.length;
    const [dx, dy] = vniz ? [0, 1] : [1, 0];
    if (x < 2 || y < 2 || x + dx * n > POLE - 3 || y + dy * n > POLE - 3) return 0;
    if (!pusto(x - dx, y - dy) || !pusto(x + dx * n, y + dy * n)) return 0;
    let peresech = 0;
    for (let i = 0; i < n; i++) {
      const [u, v] = [x + dx * i, y + dy * i];
      const k = v * POLE + u;
      if (setka[k]) { if (setka[k] !== b[i] || zanyato[k] & (vniz ? 2 : 1)) return 0; peresech++; } else if (!pusto(u + dy, v + dx) || !pusto(u - dy, v - dx)) return 0;
    }
    return peresech === n ? 0 : peresech;
  };
  let ostalos = spisok.map((q) => [q, q.b.length + r() * 5]).sort((a, b) => b[1] - a[1]).map(([q]) => q);
  const pervoe = ostalos.shift();
  polozhit(pervoe, Math.floor((POLE - pervoe.b.length) / 2), POLE / 2, false);
  for (let est = true; est && ostalos.length;) {
    est = false;
    const potom = [];
    for (const q of ostalos) {
      let luchshe = null;
      q.b.forEach((c, i) => {
        for (const k of gde.get(c) ?? []) for (const vniz of [true, false]) {
          if (zanyato[k] === 3 || zanyato[k] & (vniz ? 2 : 1)) continue;
          const [x, y] = [(k % POLE) - (vniz ? 0 : i), Math.floor(k / POLE) - (vniz ? i : 0)];
          const p = godno(q.b, x, y, vniz);
          if (!p) continue;
          const [a, b, u, v] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, vniz ? x : x + q.b.length - 1), Math.max(y1, vniz ? y + q.b.length - 1 : y)];
          const [w, h] = [u - a + 1, v - b + 1];
          const ocenka = p * 7 - (w * h - (x1 - x0 + 1) * (y1 - y0 + 1)) * 0.16 - Math.max(0, w - 20) * 4 - Math.max(0, h - 18) * 4 + r() * 3;
          if (!luchshe || ocenka > luchshe.ocenka) luchshe = { ocenka, x, y, vniz };
        }
      });
      if (luchshe) { polozhit(q, luchshe.x, luchshe.y, luchshe.vniz); est = true; } else potom.push(q);
    }
    ostalos = potom;
  }
  const [w, h] = [x1 - x0 + 1, y1 - y0 + 1];
  const peresech = zanyato.reduce((n, z) => n + (z === 3), 0);
  return { w, h, ne: ostalos, slova: slova.map((s) => ({ ...s, x: s.x - x0, y: s.y - y0 })), ocenka: slova.length * 1000 + peresech * 9 - w * h * 0.5 - Math.abs(w - h * 1.15) * 3 - Math.max(0, w - 21) * 60 - Math.max(0, h - 19) * 60 };
}

/** Номера идут по строкам слева направо; у двух слов из одной клетки номер общий. */
function pronumerovat({ w, h, slova, ne, ...eshche }) {
  const nachala = [...new Set(slova.map((s) => s.y * 1000 + s.x))].sort((a, b) => a - b);
  return { w, h, ...eshche, ne: ne.map((q) => q.slovo), slova: slova.map(({ q, x, y, vniz }) => ({ slovo: q.slovo, vopros: q.vopros, x, y, vniz, n: nachala.indexOf(y * 1000 + x) + 1 })).sort((a, b) => a.vniz - b.vniz || a.n - b.n) };
}

/** Одинаковые сетки дают одинаковую подпись. */
export const podpis = (slova) => slova.map((s) => `${(s.q ?? s).slovo} ${s.x} ${s.y} ${s.vniz}`).sort().join('|');

/** Уложить слова. variant — номер раскладки, 0, 1, 2 … krome — подписи сеток, которые уже видели. Не нашлось общих букв — слово попадёт в ne. */
export function sostavit(slova, variant = 0, krome = new Set()) {
  const spisok = slova.map((q) => ({ ...q, b: bukvy(q.slovo) })).filter((q) => q.b.length > 1 && q.b.length <= 24);
  if (!spisok.length) return null;
  let h = 2166136261 ^ Math.imul(variant + 1, 7919);
  for (const c of spisok.map((q) => q.b.join('')).join()) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  const r = sluchay(h);
  let luchshe = null;
  let novaya = null;
  for (let i = spisok.length > 24 ? 40 : 110; i > 0; i--) {
    const p = popytka(spisok, r);
    if (!luchshe || p.ocenka > luchshe.ocenka) luchshe = p;
    if (krome.size && (!novaya || p.ocenka > novaya.ocenka) && !krome.has(podpis(p.slova))) novaya = p;
  }
  return pronumerovat(novaya ?? luchshe);
}

/** Кроссворд с ключевым словом: каждое слово в своей строке, ключевое читается сверху вниз. variant меняет выбор слов. */
export function sKlyuchom(klyuch, slova, variant = 0) {
  const k = bukvy(klyuch);
  const spisok = slova.map((q) => ({ ...q, b: bukvy(q.slovo) })).filter((q) => q.b.length > 1 && q.b.join('') !== k.join(''));
  if (k.length < 2) return null;
  const r = sluchay(Math.imul(variant + 3, 104729) ^ k.length);
  const kandidaty = k.map((c) => spisok.map((q, i) => [i, r()]).filter(([i]) => spisok[i].b.includes(c)).sort((a, b) => a[1] - b[1]).map(([i]) => i));
  // паросочетание: каждой букве ключа — своё слово
  const chyo = new Map(); // слово → буква ключа
  const nayti = (j, vidno) => kandidaty[j].some((i) => { if (vidno.has(i)) return false; vidno.add(i); if (!chyo.has(i) || nayti(chyo.get(i), vidno)) { chyo.set(i, j); return true; } return false; });
  const net = k.map((c, j) => (nayti(j, new Set()) ? '' : c)).filter(Boolean);
  if (net.length) return { net: [...new Set(net)] };
  const stroki = k.map((c, j) => {
    const q = spisok[[...chyo].find(([, x]) => x === j)[0]];
    const mesta = q.b.flatMap((x, i) => (x === c ? [i] : []));
    const seredina = (q.b.length - 1) / 2;
    return { q, sdvig: mesta.sort((a, b) => Math.abs(a - seredina) - Math.abs(b - seredina))[0] };
  });
  const x = Math.max(...stroki.map((s) => s.sdvig));
  const w = x + Math.max(...stroki.map((s) => s.q.b.length - s.sdvig));
  const vzyaty = new Set(stroki.map((s) => s.q));
  return pronumerovat({ w, h: k.length, klyuch: { slovo: k.join(''), x }, ne: [], lishnie: spisok.filter((q) => !vzyaty.has(q)).map((q) => q.slovo), slova: stroki.map(({ q, sdvig }, y) => ({ q, x: x - sdvig, y, vniz: false })) });
}

/** Клетки сетки: Map «x,y» → буква. Заодно проверка: в одной клетке не бывает двух разных букв. */
export function kletki({ slova }) {
  const m = new Map();
  for (const { slovo, x, y, vniz } of slova) bukvy(slovo).forEach((c, i) => {
    const k = vniz ? `${x},${y + i}` : `${x + i},${y}`;
    if (m.has(k) && m.get(k) !== c) throw new Error(`в клетке ${k} две буквы: ${m.get(k)} и ${c}`);
    m.set(k, c);
  });
  return m;
}
