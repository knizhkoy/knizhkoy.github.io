// Листы страницы «Кораблик из бумаги»: шаблоны с линиями сгиба, кораблики с рисунком, флажки, регата, ходилка, опыты, дипломы, картинки.
import { L, P, rule, sheet, text } from './listy.mjs';
import { cv, klip, o, serdce, zvyozdochka } from './ukrasheniya.mjs';
import { liniiSgiba } from './skladki.mjs';
import { linii } from './samoletiki.mjs';
import { gotovyy, klassika, lodochka, parusnik, shapka } from './korabliki.mjs';
import { RASKRASKI } from './korabliki-raskraski.mjs';

const f = (n) => String(Number(n.toFixed(2)));
const C = 'cvet';
export const MODELI = { klassika: { name: 'Кораблик', cvet: 'krasnyy', fn: klassika }, shapka: { name: 'Шапка', cvet: 'goluboy', fn: shapka }, lodochka: { name: 'Лодочка', cvet: 'oranzh', fn: lodochka }, parusnik: { name: 'Парусник', cvet: 'biryuz', fn: parusnik } };
const gotovye = {}; export const mod = (id) => (gotovye[id] ??= MODELI[id].fn());
const V = (inner, x, y, st) => `<svg x="${f(x)}" y="${f(y)}" width="${st}" height="${st}" viewBox="0 0 100 100">${inner}</svg>`;
const podlozhka = (t, x, y, k, cls = 'b l') => { const w = t.length * k * 0.54 + k * 0.4; return `<rect x="${f(cls.includes('l') ? x - k * 0.2 : x - w / 2)}" y="${f(y - k * 0.82)}" width="${f(w)}" height="${f(k * 1.1)}" rx="${f(k * 0.2)}" fill="#fff"/>` + text(t, x, y, k, cls); };

/* ---------- Шаблоны с линиями сгиба ---------- */
/** Номер шага в кружке — на самой длинной линии, слева и справа, подальше от других кружков. */
const nomera = (m, w, h, niz) => {
  const kr = []; const dl = (q) => Math.hypot(q.a[0] - q.b[0], q.a[1] - q.b[1]);
  for (const [n, list] of Object.entries(Object.groupBy(liniiSgiba(m), (q) => q.n))) {
    const bok = (z) => list.filter((q) => Math.sign(Math.round((q.a[0] + q.b[0]) / 2 - w / 2)) === z); const gruppy = bok(-1).length && bok(1).length ? [bok(-1), bok(1)] : [list];
    for (const g of gruppy) {
      const dlin = Math.max(...g.map(dl)); const t = g.filter((q) => dl(q) > dlin * 0.55).flatMap((q) => Array.from({ length: 15 }, (_, i) => 0.08 + i * 0.06).map((k) => [q.a[0] + (q.b[0] - q.a[0]) * k, q.a[1] + (q.b[1] - q.a[1]) * k])).filter(([x, y]) => x > 9 && x < w - 9 && y > 9 && y < h - niz);
      const svoboda = ([x, y]) => Math.min(24, ...kr.map((c) => Math.hypot(c[0] - x, c[1] - y))); const luch = t.toSorted((a, b) => svoboda(b) - svoboda(a))[0]; if (luch) kr.push([...luch, n]);
    }
  }
  return kr.map(([x, y, n]) => `<circle cx="${f(x)}" cy="${f(y)}" r="4.400" fill="#fff" ${o(0.45)}/>` + text(n, f(x), f(y + 2), 5.6)).join('');
};
const legenda = (y) => [['#e0354a', '3 2', 'согнуть к себе'], ['#2f6fb5', '4 1.500 .8 1.500', 'согнуть от себя']].map(([c, d, t], i) => `<rect x="11" y="${y + i * 7 - 2.5}" width="20" height="5" fill="#fff"/><path d="M12 ${y + i * 7}h18" stroke="${c}" stroke-width=".8" stroke-dasharray="${d}"/>` + podlozhka(t, 33, f(y + 1.5 + i * 7), 4.4, 'l')).join('');
const parusnikVid = () => mod('parusnik').shagi.at(-1).svoya(C, ['#6bcfc6', '#eaf9f7']);
export const shablon = (id) => {
  if (id === 'parusnik') {
    const kv = (x, y, a, linii2, t) => `<path d="M${x} ${y}h${a}v${a}h${-a}Z" fill="none" stroke="#222" stroke-width=".7"/>${linii2}${t}`; const kSebe = (d) => `<path d="${d}" fill="none" stroke="#e0354a" stroke-width=".6" stroke-dasharray="3 2"/>`; const otSebya = (d) => `<path d="${d}" fill="none" stroke="#2f6fb5" stroke-width=".6" stroke-dasharray="4 1.500 .8 1.500"/>`;
    return sheet(P, text('Парусник из двух квадратов', 105, 20, 9) + text('Вырежьте по чёрным линиям. Красный пунктир согните к себе, синий от себя.', 105, 28.5, 4.3, 's')
      + kv(45, 36, 120, kSebe('M45 36L165 156') + otSebya('M105 156L165 96'), text('корпус', 82, 118, 7) + text('1', 105, 86, 7) + text('2', 138, 116, 7))
      + kv(20, 172, 84, kSebe('M20 172L104 256'), text('парус', 46, 228, 7) + text('3', 68, 211, 7)) + V(parusnikVid(), 116, 170, 80) + text('Приклейте парус позади корпуса.', 105, 268, 4.6, 's'));
  }
  const m = mod(id); const y0 = 264;
  return sheet(P, linii(m, { lw: 0.6 }).svg + nomera(m, 210, 297, 41) + podlozhka(`${MODELI[id].name} из бумаги`, 12, y0, 6.4) + legenda(y0 + 8) + podlozhka('Номер — это шаг схемы. Кладите линиями к себе.', 12, y0 + 23, 4.4, 'l'));
};

/* ---------- Кораблик с рисунком ---------- */
const VERH = 43.5; const NIZ = 253.5; const SER = 148.5;
const TRAP = 'M-105 0H105L52.500 52.500H-52.500Z';
export const okras = (id, m) => { const r = RASKRASKI[id]; const c = m === C; return { fonBort: c ? r.fonBort : '#fff', fonParus: c ? r.fonParus : '#fff', vnutri: c ? r.vnutri ?? r.fonBort : '#fff', bort: r.bort(m), parus: r.parus(m) }; };
/** Лист 1 — борта, лист 2 — паруса (по желанию, на обороте). Место рисунка сосчитано по схеме: борт начинается в 43,5 мм от короткого края. */
export const listKorablika = (id, m) => {
  const r = RASKRASKI[id]; const q = okras(id, m); const cvet = m === C; const seryy = 'stroke="#8a949c" stroke-width=".3" stroke-dasharray="2.500 2"'; const obvod = (d) => `<path d="${d}" fill="none" stroke="${cvet ? '#8a949c' : '#222'}" stroke-width="${cvet ? 0.25 : 0.7}"/>`;
  const bort = (tr) => `<g transform="${tr}">${klip(TRAP, `<rect x="-106" y="-1" width="212" height="55" fill="${q.fonBort}"/>${q.bort}`)}${obvod(TRAP)}</g>`;
  const vnutri = cvet ? `<rect width="210" height="${VERH}" fill="${q.vnutri}"/><rect y="${NIZ}" width="210" height="${297 - NIZ}" fill="${q.vnutri}"/>` : '';
  const l1 = sheet(P, vnutri + bort(`translate(105 ${VERH})${r.odinNos ? ' scale(-1 1)' : ''}`) + bort(`translate(105 ${NIZ}) rotate(180)`) + `<path d="M0 ${SER}H210M105 0V297" ${seryy}/>`
    + podlozhka(`Кораблик «${r.name}»`, 105, 114, 9, 'b') + podlozhka('1. Положите лист рисунком к себе.', 105, 126, 4.8, 's') + podlozhka('2. Согните верхнюю половину вниз и складывайте по схеме.', 105, 134, 4.8, 's') + podlozhka('3. Второй лист — рисунок для паруса, его печатают на обороте.', 105, 164, 4.8, 's') + podlozhka('Можно и без него: парус останется белым.', 105, 172, 4.8, 's') + podlozhka('книжкой.рф', 105, 184, 4, 's'), false);
  const fon = `<rect x="-64" y="-1" width="128" height="64" fill="${q.fonParus}"/>${q.parus}`;
  // передний парус лежит верхушкой к середине листа, задний складывается из двух половинок по бокам от него
  const polov = (s) => { const d = `M0 0V62L${s * 62} 62Z`; return klip(d, fon) + (cvet ? '' : obvod(d)); }; const pered = 'M0 0L62 62H-62Z';
  const parusa = klip(pered, fon) + (cvet ? '' : obvod(pered)) + `<g transform="matrix(0 1 -1 0 0 0)">${polov(1)}</g><g transform="matrix(0 -1 1 0 0 0)">${polov(-1)}</g>`;
  const l2 = sheet(P, `<g transform="translate(105 ${SER})">${parusa}</g><g transform="translate(105 ${SER}) rotate(180)">${parusa}</g><path d="M0 ${SER}H210M105 0V297" ${seryy}/>` + podlozhka(`Парус кораблика «${r.name}»`, 105, 60, 8, 'b') + podlozhka('Оборот первого листа. Рисунок сам встанет на парус с двух сторон.', 105, 70, 4.8, 's'), false);
  return [l1, l2];
};
const more = (m) => (m === C ? '<rect width="100" height="100" fill="#e3f3fc"/><circle cx="16" cy="17" r="7.500" fill="#ffd84d"/><path d="M40 27a5 5 0 0 1 6 -6a7 7 0 0 1 13 1a5 5 0 0 1 2 9H44a4 4 0 0 1 -4 -4Z" fill="#fff"/>' : '<rect width="100" height="100" fill="#fff"/>');
export const korabl = (id, m = C, voda = true) => gotovyy(okras(id, m))(m === C ? C : 'chb', ['#fff', '#fff'], { voda });
const bezTeni = (s) => s.replace(/<path d="M24 79Q[^>]+>/, '');
export const kartKorablika = (id, m) => more(m) + korabl(id, m);

/* ---------- Флажки на мачту ---------- */
const FLAGI = [
  (m) => `<rect width="34" height="8" fill="#fff"/><rect y="7.300" width="34" height="7.400" fill="${cv(m, '#2f5fb3')}" ${m === C ? '' : o(0.4)}/><rect y="14.700" width="34" height="7.300" fill="${cv(m, '#d8352f')}"/>`,
  (m) => `<rect width="34" height="22" fill="${cv(m, '#5cb6ea')}"/><circle cx="17" cy="11" r="6.500" fill="${cv(m, '#ffd23f')}" ${o(0.4)}/>`,
  (m) => `<rect width="34" height="22" fill="${cv(m, '#e5484d')}"/>${zvyozdochka(17, 11.5, 8, '#ffd23f', m, 0.4)}`,
  (m) => `<rect width="34" height="22" fill="${cv(m, '#ffffff')}"/>${[4, 11, 18].map((y) => `<path d="M0 ${y}${'q2.830 -4 5.670 0t5.670 0'.repeat(3)}" fill="none" stroke="${m === C ? '#2f6fb5' : '#222'}" stroke-width="${m === C ? 1.8 : 0.5}"/>`).join('')}`,
  (m) => `<rect width="34" height="22" fill="${cv(m, '#fdeff3')}"/>${serdce(17, 11, 7, '#e5484d', m, 0.4)}`,
  (m) => `<rect width="34" height="22" fill="${cv(m, '#bfe3f7')}"/><path d="M8 11Q15 3 23 11L28 6V16L23 11Q15 19 8 11Z" fill="${cv(m, '#ff9f3b')}" ${o(0.4)}/><circle cx="12.500" cy="10" r="1" fill="#222"/>`,
  () => `<rect width="34" height="22" fill="#fff"/><path d="${Array.from({ length: 12 }, (_, i) => `M${f((i % 6) * 5.667)} ${f((i % 2) * 5.5 + Math.floor(i / 6) * 11)}h5.667v5.500h-5.667Z`).join('')}" fill="#222"/>`,
  (m) => `<rect width="34" height="22" fill="${cv(m, '#ffd23f')}"/>${[0, 2, 4].map((i) => `<rect x="${f(i * 6.8)}" width="6.800" height="22" fill="${cv(m, '#5fb95f')}" ${m === C ? '' : o(0.4)}/>`).join('')}`,
];
export const flazhki = (m) => sheet(P, text('Флажки для корабликов', 105, 21, 10) + text('Вырежьте, согните по пунктиру вокруг зубочистки или трубочки и склейте половинки.', 105, 29.5, 4.2, 's')
  + Array.from({ length: 16 }, (_, i) => { const [x, y] = [20 + (i % 2) * 92, f(38 + Math.floor(i / 2) * 29.5)]; const s = FLAGI[Math.floor(i / 2)](m); return `<g transform="translate(${x} ${y})"><g transform="translate(44 0)">${s}</g><g transform="translate(34 0) scale(-1 1)">${s}</g><path d="M0 0H78V22H0Z" fill="none" stroke="#222" stroke-width=".45"/><path d="M34 0V22M44 0V22" stroke="#8a949c" stroke-width=".35"/><path d="M39 0V22" stroke="#e0354a" stroke-width=".5" stroke-dasharray="2 1.500"/></g>`; }).join(''));
export const kartFlazhki = (m) => `<rect width="100" height="100" fill="${m === C ? '#eaf4fc' : '#fff'}"/>` + [[0, 14, 10], [1, 58, 10], [2, 14, 40], [5, 58, 40], [6, 14, 70], [4, 58, 70]].map(([i, x, y]) => `<path d="M${x - 1} ${y - 2}V${y + 26}" stroke="#9b6a42" stroke-width="1.600" stroke-linecap="round"/><g transform="translate(${x} ${y}) scale(.92)">${FLAGI[i](m)}<path d="M0 0H34V22H0Z" fill="none" stroke="#222" stroke-width=".7"/></g>`).join('');

/* ---------- Регата ---------- */
export const tablica = () => {
  const kol = [[12, 'Капитан', 62], [74, 'Имя корабля', 62], [136, '1-й заплыв', 36], [172, '2-й заплыв', 36], [208, '3-й заплыв', 36], [244, 'Лучший', 41]]; const [y0, hh, n] = [46, 12.2, 11];
  return sheet(L, V(korabl('morskoy', C, false), 10, 0, 44) + V(korabl('alye', C, false), 243, 0, 44) + text('Регата бумажных корабликов', 148.5, 24, 12) + text('Дата: ______________   Пишем секунды от старта до финиша', 148.5, 35, 4.8, 's')
    + `<rect x="12" y="${y0}" width="273" height="${hh}" fill="#d9ecf8"/>` + kol.map(([x, t, w]) => text(t, x + w / 2, f(y0 + 8), 5)).join('') + `<path d="M12 ${y0}H285V${f(y0 + hh * (n + 1))}H12Z${kol.slice(1).map(([x]) => `M${x} ${y0}V${f(y0 + hh * (n + 1))}`).join('')}${Array.from({ length: n }, (_, i) => `M12 ${f(y0 + hh * (i + 1))}H285`).join('')}" fill="none" stroke="#555" stroke-width=".4"/>`);
};
export const DIPLOMY = [
  { id: 'bystryy', name: 'Самый быстрый корабль', kor: 'alye', c: '#e5484d', chto: 'Время:' },
  { id: 'krepkiy', name: 'Самый крепкий корабль', kor: 'fevral', c: '#4a9fe0', chto: 'Выдержал монет:' },
  { id: 'krasivyy', name: 'Самый красивый корабль', kor: 'raduga', c: '#8a63c9', chto: 'Имя корабля:' },
];
const medal = (x, y, c, m) => `<path d="M${x - 11} ${y + 8}l-6 30l11 -7l6 11l5 -30ZM${x + 11} ${y + 8}l6 30l-11 -7l-6 11l-5 -30Z" fill="${cv(m, c)}" ${o(0.8)}/><circle cx="${x}" cy="${y}" r="17" fill="${cv(m, '#ffd23f')}" ${o(0.9)}/><circle cx="${x}" cy="${y}" r="12.500" fill="${cv(m, '#fff3b0')}" ${o(0.6)}/>${zvyozdochka(x, y + 0.6, 9, '#ff9f3b', m, 0.7)}`;
const volny = (y, w, m, c) => `<path d="M0 ${y}${'q8.250 -8 16.500 0t16.500 0'.repeat(Math.ceil(w / 33))}V${y + 40}H0Z" fill="${cv(m, c)}" ${o(m === C ? 0 : 0.6)}/>`;
export const diplom = (q, m) => sheet(L, klip('M7 7H290V203H7Z', volny(181, 297, m, '#8fd0ee') + volny(190, 297, m, '#5cb6ea')) + `<rect x="7" y="7" width="283" height="196" rx="6" fill="none" stroke="${m === C ? q.c : '#222'}" stroke-width="${m === C ? 2.4 : 0.8}"/><rect x="11" y="11" width="275" height="188" rx="4" fill="none" stroke="${m === C ? '#ffd23f' : '#222'}" stroke-width="${m === C ? 1.2 : 0.4}"/>`
  + (m === C ? '<circle cx="42" cy="42" r="15" fill="#ffd84d"/>' : `<circle cx="42" cy="42" r="15" fill="#fff" ${o(0.7)}/>`) + `<path transform="translate(94 60) scale(1.700)" d="M-14 6a6.500 6.500 0 0 1 3 -12a9.500 9.500 0 0 1 17.500 -1.500a7 7 0 0 1 4.500 13.500Z" fill="${cv(m, '#dceefa')}" ${m === C ? '' : o(0.5)}/>` + V(bezTeni(korabl(q.kor, m, false)), 12, 86, 128) + text('Диплом', 206, 50, 26) + text(q.name, 206, 68, 11) + medal(256, 146, q.c, m)
  + [['Капитан:', 92], [q.chto, 112], ['Дата:', 132]].map(([t, y]) => { const x2 = y > 120 ? 230 : 276; return text(t, 146, y, 6, 'l') + rule(146 + t.length * 3.15 + 3, x2, y + 1.5); }).join('') + text('Семь футов под килем!', 186, 163, 8), false);
const vKartu = (s, m) => `<rect width="100" height="100" fill="${m === C ? '#eaf4fc' : '#fff'}"/><rect x="3" y="16" width="94" height="66.500" fill="#fff" stroke="#9aa7b3" stroke-width=".5"/>` + s.replace(/<svg class="sheet" width="[^"]+" height="[^"]+"/, '<svg x="3" y="16" width="94" height="66.5"');
export const kartDiplom = (q, m) => vKartu(diplom(q, m), m);

/* ---------- Ходилка ---------- */
const ostrov = (x, y, k, m) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-15 6Q-10 -3 0 -3T15 6Q8 10 0 10T-15 6Z" fill="${cv(m, '#ffe08a')}" ${o(0.6)}/><path d="M-1 0Q-3 -9 1 -17" fill="none" stroke="${m === C ? '#9b6a42' : '#222'}" stroke-width="${m === C ? 2 : 0.7}"/>${[[-9, -14], [-7, -21], [3, -24], [10, -18], [9, -11]].map(([a, b]) => `<path d="M1 -17Q${f(a * 0.7)} ${b - 2} ${a} ${b}Q${f(a * 0.5)} ${b + 5} 1 -17Z" fill="${cv(m, '#5fb95f')}" ${o(0.5)}/>`).join('')}</g>`;
const KLETKI = { 4: ['Попутный ветер', 'вперёд на 2', '#8ed09a'], 8: ['Штиль', 'пропустите ход', '#d5dde2'], 12: ['Дельфины', 'ещё один ход', '#8ed09a'], 16: ['Туман', 'назад на 3', '#f3a6a0'], 20: ['Маяк', 'вперёд на 2', '#8ed09a'], 22: ['Мель', 'пропустите ход', '#d5dde2'], 27: ['Шторм', 'назад на 5', '#f3a6a0'] };
export const hodilka = (m) => {
  // путь змейкой в четыре ряда, повороты — полукругом
  const N = 30; const [x1, x2, y1, dy] = [48, 249, 56, 38]; const vse = [];
  for (let r = 0; r < 4; r++) { for (let i = 0; i <= 200; i++) { const u = i / 200; vse.push([r % 2 ? x2 - u * (x2 - x1) : x1 + u * (x2 - x1), y1 + r * dy]); } if (r < 3) for (let i = 1; i < 60; i++) { const a = (Math.PI * i) / 60; vse.push([(r % 2 ? x1 : x2) + (r % 2 ? -1 : 1) * Math.sin(a) * 19, y1 + r * dy + ((1 - Math.cos(a)) * dy) / 2]); } }
  const dl = [0]; vse.slice(1).forEach((q, i) => dl.push(dl[i] + Math.hypot(q[0] - vse[i][0], q[1] - vse[i][1]))); const t = Array.from({ length: N }, (_, k) => vse[Math.min(vse.length - 1, dl.findIndex((d) => d >= (dl.at(-1) * k) / (N - 1) - 0.01))]);
  const liniya = `M${vse.filter((_, i) => i % 10 === 0).concat([vse.at(-1)]).map((q) => q.map(f).join(' ')).join('L')}`;
  const kl = t.map(([x, y], i) => { const n = i + 1; const z = KLETKI[n]; const kr = n === 1 || n === N; return `<circle cx="${f(x)}" cy="${f(y)}" r="${kr ? 10 : 8}" fill="${cv(m, kr ? '#ffd23f' : z ? z[2] : '#ffffff')}" ${o(0.7)}/>` + text(n === 1 ? 'старт' : n === N ? 'порт' : String(n), f(x), f(y + (kr ? 1.8 : 2.5)), kr ? 5.4 : 7) + (z ? podlozhka(z[0], f(x), f(y + 13.4), 4.2, 'b') + podlozhka(z[1], f(x), f(y + 18), 3.8, '') : ''); }).join('');
  return sheet(L, `<rect width="297" height="210" fill="${m === C ? '#c9e9f8' : '#fff'}"/>` + (m === C ? `<path d="${Array.from({ length: 34 }, (_, i) => `M${(i * 53) % 280 + 4} ${44 + ((i * 37) % 156)}q3 -3 6 0t6 0`).join('')}" fill="none" stroke="#9ad5ef" stroke-width="1.200" stroke-linecap="round"/>` : '') + `<path d="${liniya}" fill="none" stroke="${m === C ? '#fff' : '#999'}" stroke-width="${m === C ? 3 : 0.6}" stroke-dasharray="${m === C ? '5 4' : '3 3'}" stroke-linecap="round"/>`
    + text('Кругосветка: ходилка с бумажными корабликами', 148.5, 21, 9.4) + text('Бросайте кубик по очереди. Кто первым придёт в порт, тот победил.', 148.5, 30, 4.8, 's') + ostrov(22, 78, 0.9, m) + ostrov(281, 129, 0.8, m) + ostrov(24, 190, 0.8, m) + kl + text('Фишки: крошечные кораблики из квадратиков бумаги или пуговицы.', 148.5, 200, 4.4, 's'), false);
};
export const kartHodilka = (m) => vKartu(hodilka(m), m);

/* ---------- Опыты ---------- */
const setka = (kol, y0, hh, ryady) => { const [x1, x2] = [kol[0][0], kol.at(-1)[0] + kol.at(-1)[2]]; return `<rect x="${x1}" y="${y0 - 10}" width="${x2 - x1}" height="10" fill="#d9ecf8"/>` + kol.map(([x, t, w]) => text(t, x + w / 2, f(y0 - 3.2), 4.6)).join('') + ryady.map((t, i) => (t ? text(t, x1 + 4, f(y0 + hh * i + hh / 2 + 1.9), 5, 'b l') : '')).join('') + `<path d="M${x1} ${y0 - 10}H${x2}V${y0 + hh * ryady.length}H${x1}Z${kol.slice(1).map(([x]) => `M${x} ${y0 - 10}V${y0 + hh * ryady.length}`).join('')}${ryady.map((_, i) => `M${x1} ${y0 + i * hh}H${x2}`).join('')}" fill="none" stroke="#555" stroke-width=".4"/>`; };
const vopros = (t, y, x) => text(t, 14, y, 5, 'l') + rule(x, 196, y + 1.5);
export const opyt = () => sheet(P, text('Опыт: сколько груза выдержит кораблик', 105, 22, 8.6) + vopros('Имя и класс:', 36, 44)
  + text('Сложите кораблики из листов разного размера. Кладите одинаковые монеты', 105, 48, 4.3, 's') + text('по одной, пока кораблик не утонет, и записывайте, сколько выдержал.', 105, 54, 4.3, 's')
  + vopros('Я думаю, больше выдержит:', 66, 78) + vopros('потому что:', 79, 42)
  + setka([[14, 'Из какого листа', 58], [72, '1-й раз', 30], [102, '2-й раз', 30], [132, '3-й раз', 30], [162, 'Лучший', 34]], 102, 14, ['А4, целый', 'А5, половина', 'А6, четверть', 'Из двух листов', ''])
  + vopros('Больше всех выдержал:', 187, 70) + text('Монет:', 14, 201, 5, 'l') + rule(33, 100, 202.5) + vopros('Почему он не тонул:', 215, 63) + rule(14, 196, 230) + vopros('Что было, когда бумага намокла:', 243, 90) + rule(14, 196, 258) + text('Вывод:', 14, 271, 5, 'b l') + rule(33, 196, 272.5));
export const opytBumaga = () => sheet(P, text('Опыт: какая бумага дольше не промокает', 105, 22, 8.6) + vopros('Имя и класс:', 36, 44)
  + text('Сложите одинаковые кораблики из разной бумаги, поставьте на воду и включите секундомер.', 105, 48, 4.2, 's') + text('Запишите, когда дно стало мокрым и когда кораблик лёг на бок.', 105, 54, 4.2, 's')
  + vopros('Я думаю, дольше всех проплавает:', 67, 92)
  + setka([[14, 'Бумага', 78], [92, 'Дно намокло', 34], [126, 'Лёг на бок', 34], [160, 'Место', 36]], 92, 15, ['Офисная', 'Газета', 'Страница журнала', 'Натёрта свечой', 'Оклеена скотчем', 'Для выпечки', ''])
  + vopros('Дольше всех плавал:', 212, 64) + vopros('Почему вода не прошла:', 227, 71) + rule(14, 196, 242) + text('Вывод:', 14, 256, 5, 'b l') + rule(33, 196, 257.5) + rule(14, 196, 271));

/* ---------- Большая картинка страницы ---------- */
export const scena = () => {
  const kor = (id, x, y, st, ug = 0) => `<g transform="translate(${x + st / 2} ${y + st / 2}) rotate(${ug})">${V(bezTeni(korabl(id, C, false)), -st / 2, -st / 2, st)}</g>`; const oblako = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-14 6a6.500 6.500 0 0 1 3 -12a9.500 9.500 0 0 1 17.500 -1.500a7 7 0 0 1 4.500 13.500Z" fill="#fff"/>`;
  const vol = (y, c, sd = 0) => `<path d="M${-40 - sd} ${y}${'q15 -11 30 0t30 0'.repeat(12)}V400H-40Z" fill="${c}"/>`;
  return `<defs><linearGradient id="nebo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0f2"/><stop offset="1" stop-color="#e6f6fd"/></linearGradient></defs><rect width="540" height="360" fill="url(#nebo)"/><circle cx="478" cy="48" r="28" fill="#ffd84d"/>${[[80, 44, 2], [262, 30, 1.6], [386, 66, 1.5]].map((q) => oblako(...q)).join('')}`
    + kor('teplohod', 20, 20, 170, -2) + kor('serdechki', 196, 24, 164, 3) + kor('kosmos', 364, 20, 170, -3) + vol(146, '#9ed8f0')
    + kor('kit', -2, 78, 188, 3) + kor('alye', 176, 78, 188, -2) + kor('arbuz', 354, 78, 188, 2) + vol(218, '#74c4e8', 14)
    + kor('rybka', 26, 130, 238, -3) + kor('krokodil', 278, 130, 240, 2) + vol(306, '#3f9fd4', 5) + vol(336, '#2f8fc6', 18);
};
