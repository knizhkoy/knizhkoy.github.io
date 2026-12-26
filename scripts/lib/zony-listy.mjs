// Листы страниц о природных зонах: таблица, лента зон, карточки, паспорта, тесты и задания с ответами.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { shirina } from '../../site/js/engine/shirina.js';
import { KTO, VOPROSY, zona } from '../../site/js/engine/zony.js';
import { ZONY } from './zony-teksty.mjs';
import { DOP, KRATKO, sluchay } from './zony-kratko.mjs';
import { L, P, rule, sheet, text } from './listy.mjs';
import { karandash, stol } from './stol.mjs';
import { abzac as abz, f1, kartinka, naStole, vpisat, zagolovok, zagruzit } from './listy-teksta.mjs';

const abzac = (t, ...o) => abz(t.replace(/ – /g, '\u00a0– '), ...o);
const [KR, SIN, ZEL] = ['#c2185b', '#1f5fae', '#1d7a37'];
const cvet = (c) => ` style="fill:${c}"`;
export const ramka = (x, y, w, h, fon) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="3" fill="${fon}"/>`;
export const krug = (t, x, y, r = 5.2) => `<circle cx="${x}" cy="${f1(y)}" r="${r}" fill="#ffd200" stroke="#222" stroke-width=".5"/>${text(t, x, f1(y + r * 0.4), f1(r * 1.15))}`;
const bol = (t) => t[0].toUpperCase() + t.slice(1);
export const imya = (otv, y = 35) => (otv ? '' : `${text('Имя', 15, y, 4.6, 's l')}${rule(25, 108, y + 0.6)}${text('Дата', 118, y, 4.6, 's l')}${rule(130, 195, y + 0.6)}`);
const Z = Object.fromEntries(ZONY.map((z) => [z.id, z]));
const SEM = ZONY.filter((z) => z.id !== 'gory').map((z) => z.id);
export const CVET = { arktika: '#e3f1fa', tundra: '#eaf1e2', tayga: '#dcefe0', les: '#e6f4d6', step: '#fdf3cd', pustynya: '#fde6cc', subtropiki: '#fbdde6', gory: '#ebe6f5' };
const VSE = [...KTO, ...DOP];
const kto = (id) => VSE.filter((q) => q.z === id);

/* ---------- Сцены 4:3 ---------- */
const sceny = new Map();
export async function gotovit() {
  await zagruzit('prirodnye-zony', VSE.map((q) => q.k));
  const { chromium } = createRequire(import.meta.url)('@playwright/test');
  const b = await chromium.launch({ channel: 'msedge' }); const p = await b.newPage();
  for (const { id } of ZONY) sceny.set(id, await p.evaluate(async (src) => { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'); c.width = 1000; c.height = 750; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/jpeg', 0.76); }, `data:image/webp;base64,${readFileSync(`site/shablony/prirodnye-zony/kartinki/zona-${id}.webp`).toString('base64')}`));
  await b.close();
}
const scena = (id, x, y, w) => `<image href="${sceny.get(id)}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(w * 0.75)}"/>`;

/* ---------- Таблица-плакат и пустая таблица ---------- */
const KOL = [['Природная зона', 42], ['Где находится', 46], ['Зима и лето', 60], ['Растения', 63], ['Животные', 64]];
const tablicaZon = (pusto) => sheet(L, `${vpisat(pusto ? 'Природные зоны России: заполни таблицу' : 'Природные зоны России', 148.5, 15, 8.6, 260)}
${(() => { const [x0, y0, h] = [11, 21, 24.2]; let x = x0; const w = KOL.reduce((s, q) => s + q[1], 0); return `${SEM.map((id, i) => `<rect x="${x0}" y="${f1(y0 + 9 + i * h)}" width="${pusto ? KOL[0][1] : w}" height="${h}" fill="${CVET[id]}"/>`).join('')}<rect x="${x0}" y="${y0}" width="${w}" height="9" fill="#ffd200"/>${KOL.map(([n, kw]) => { x += kw; return text(n, f1(x - kw / 2), y0 + 6.3, 4.8); }).join('')}
${SEM.map((id, i) => { const y = y0 + 9 + i * h; const k = KRATKO[id]; let xx = x0; return `${(id === 'les' ? ['Смешанные и', 'широколиственные', 'леса'] : id === 'pustynya' ? ['Пустыни и', 'полупустыни'] : Z[id].n.split(' ')).map((t, j) => text(t, x0 + 2.500, f1(y + 7 + j * 5.8), id === 'les' ? 4.3 : 4.8, 'b l')).join('')}${pusto ? '' : [k.gde, k.klimat, k.rast, k.zhiv].map((t, j) => { xx += KOL[j][1]; return abzac(t, xx + 2, y + 5.6, KOL[j + 1][1] - 3, 4.4, 5.2)[0]; }).join('')}`; }).join('')}
<path d="M${x0} ${y0}h${w}v${f1(9 + h * SEM.length)}h${-w}Z${SEM.map((_, i) => `M${x0} ${f1(y0 + 9 + i * h)}h${w}`).join('')}${(() => { let q = x0; return KOL.slice(0, -1).map(([, kw]) => { q += kw; return `M${q} ${y0}v${f1(9 + h * SEM.length)}`; }).join(''); })()}" fill="none" stroke="#6b6b6b" stroke-width=".35"/>`; })()}`);

/* ---------- Лента с севера на юг ---------- */
const lenta = () => sheet(P, `${zagolovok('Природные зоны с севера на юг')}<path d="M12 27V280" stroke="#222" stroke-width=".8"/><path d="M12 283l-2.600 -6h5.200Z" fill="#222"/>${text('С', 12, 24.6, 5)}
${SEM.map((id, i) => { const y = 24 + i * 37; const k = KRATKO[id]; return `${ramka(17, y, 181, 35.4, CVET[id])}${scena(id, 19, y + 1.6, 43)}${krug(i + 1, 12, y + 17.700, 4.200)}${vpisat(Z[id].n, 66, y + 9.4, 6.6, 128, 'b l')}${abzac(k.lenta, 66, y + 16.6, 130, 4.9, 5.8)[0]}${vpisat(`Здесь живут: ${k.zhiv.split(', ').slice(0, 4).map((t) => t.toLowerCase()).join(', ')}.`, 66, y + 30.6, 4.5, 130, 'l')}`; }).join('')}`);

/* ---------- Карточки ---------- */
export const setka = (n, kol, [w, h], y0, risovat) => { const ryadov = Math.ceil(n / kol); return `${Array.from({ length: kol - 1 }, (_, i) => `<path class="cut" d="M${f1((210 - w * kol) / 2 + (i + 1) * w)} ${f1(y0)}V${f1(y0 + ryadov * h)}"/>`).join('')}${Array.from({ length: ryadov + 1 }, (_, i) => `<path class="cut" d="M8 ${f1(y0 + i * h)}H202"/>`).join('')}${Array.from({ length: n }, (_, i) => risovat(i, (210 - w * kol) / 2 + (i % kol) * w, y0 + Math.floor(i / kol) * h)).join('')}`; };
const PO12 = [0, 12, 24, 36, 48, 60].map((n) => sluchay(VSE, 7).slice(n, n + 12));
const kartKto = () => [
  ...PO12.map((c) => sheet(P, setka(c.length, 3, [64, 68], 12.5, (i, x, y) => `${kartinka(c[i].k, f1(x + 7), f1(y + 2.500), 50)}${vpisat(c[i].n, f1(x + 32), f1(y + 61), 5.6, 58)}`))),
  sheet(P, setka(ZONY.length, 2, [96, 66], 16, (i, x, y) => `${ramka(x + 4, y + 4, 88, 58, CVET[ZONY[i].id])}${scena(ZONY[i].id, x + 23, y + 7, 50)}${vpisat(ZONY[i].n, f1(x + 48), f1(y + 55.500), 6.4, 82)}`)),
  sheet(P, `${zagolovok('Кто где живёт: ответы', 'Некоторые животные и растения встречаются в нескольких зонах: здесь та, где их чаще всего изучают')}${ZONY.map((z, i) => { const y = 34 + i * 30.6; return `${ramka(12, y, 186, 28.8, CVET[z.id])}${vpisat(z.n, 17, y + 9, 5.8, 176, 'b l')}${abzac(bol(kto(z.id).map((q) => q.n.toLowerCase()).join(', ')) + '.', 17, y + 16.5, 176, 4.6, 6)[0]}`; }).join('')}`),
];
/** Девять карточек зоны с пояснением. */
const kartZony = (id) => () => { const c = kto(id); return [sheet(P, setka(c.length, 3, [66, 93], 9, (i, x, y) => `${kartinka(c[i].k, f1(x + 8), f1(y + 3), 50)}${vpisat(c[i].n, f1(x + 33), f1(y + 61), 5.8, 60)}${abzac(c[i].p, f1(x + 4), f1(y + 68), 58, 4.2, 5.3)[0]}`))]; };

/* ---------- Паспорт зоны ---------- */
const stroki = (vse, x, y0, w, size = 4.7, shag = 5.9, zazor = 2.4) => vse.reduce(([t, y], [n, v]) => { const [k, ny] = abzac(v, x + 34, y, w - 34, size, shag); return [`${t}${text(n, x, f1(y), size, 'b l', cvet(SIN))}${k}`, ny + zazor]; }, ['', y0]);
const pasport = (id) => () => {
  const z = Z[id]; const v = stroki([['Где', z.gde], ['Зима', z.zima], ['Лето', z.leto], ['Почва', z.pochva]], 14, 111, 183);
  const n = v[1]; const s = (vse) => bol(vse.map((q) => q[0].toLowerCase()).join(', ')) + '.';
  const w = stroki([['Растения', s(z.rast)], ['Животные', s(z.zhiv)], ['Люди', z.lyudi], ['Беда', z.beda], ['Охрана', z.ohrana]], 14, n, 183);
  const c = w[1] + 1.4;
  return [sheet(P, `${zagolovok(z.n, id === 'gory' ? 'Высотная поясность: природа меняется с высотой' : 'Паспорт природной зоны')}${scena(id, 55, 28, 100)}${v[0]}${w[0]}${ramka(12, c - 4, 186, 11.4 + z.cep.length * 7.4, CVET[id])}${text('Кто кого ест', 17, f1(c + 3), 4.8, 'b l')}${z.cep.map((q, i) => vpisat(bol(q.join(' → ')), 17, f1(c + 10.6 + i * 7.2), q.length > 4 ? 4.2 : 4.7, 176, 'l')).join('')}`)];
};
const POLYA = [['Где находится', 2], ['Какая зима', 2], ['Какое лето', 2], ['Почва', 1], ['Растения', 3], ['Животные', 3], ['Как приспособились к жизни здесь', 2], ['Цепь питания', 1], ['Чем занимаются люди', 2], ['Что угрожает природе и как её охраняют', 2]];
const pasportPustoy = () => [sheet(P, `${zagolovok('Паспорт природной зоны', 'Заполни по учебнику, а потом расскажи по этому листу')}${text('Природная зона', 14, 38, 5.4, 'b l')}${rule(56, 196, 39)}${(() => { let y = 49; return POLYA.map(([n, k]) => { const t = `${text(n, 14, f1(y), 4.8, 'b l', cvet(SIN))}${Array.from({ length: k }, (_, i) => rule(14, 196, f1(y + 7.6 + i * 7.4))).join('')}`; y += 8.6 + k * 7.4; return t; }).join(''); })()}`)];

/* ---------- Вопросы и тесты ---------- */
const BUKVY = ['а', 'б', 'в'];
const varianty = (q, n) => { const v = [q.da, ...q.net]; const s = (n * 2 + q.v.length) % 3; return [...v.slice(s), ...v.slice(0, s)]; };
const galka = (o, j, x, y) => `<rect x="${f1(x)}" y="${f1(y - 3.3)}" width="3.800" height="3.800" fill="#fff" stroke="#555" stroke-width=".4"/>${text(`${BUKVY[j]}) ${o}`, f1(x + 6), f1(y), 4.8, 'l')}`;
/** Короткие варианты стоят в строку, длинные столбиком; свободное место делим между вопросами поровну. */
/** s – сколько вопросов уже было, niz(y) – что нарисовать под вопросами. */
export const testLista = (vse, nazv, chto, s = 0, niz = () => '') => [false, true].map((otv) => {
  const bloki = vse.map((q, i) => {
    const v = varianty(q, i); const dl = v.map((o) => shirina(`а) ${o}`, 4.8) + 13);
    return (y) => {
      const [t, ny] = abzac(q.v, 26, y, 170, 5.3, 6.4, 'b l'); const nomer = krug(s + i + 1, 17.500, y - 1.8, 4.600);
      if (otv) { const [o, k] = abzac(`${BUKVY[v.indexOf(q.da)]}) ${q.da}. ${q.p}`, 26, ny + 0.6, 170, 4.8, 6); return [`${nomer}${t}${o.replaceAll('<text ', `<text style="fill:${ZEL}" `)}`, k]; }
      if (dl.reduce((s, d) => s + d, 0) < 176) { let x = 26; return [`${nomer}${t}${v.map((o, j) => { const g = galka(o, j, x, ny + 0.8); x += dl[j]; return g; }).join('')}`, ny + 6.4]; }
      return [`${nomer}${t}${v.map((o, j) => galka(o, j, 26, ny + 0.6 + j * 5.7)).join('')}`, ny + 17.4];
    };
  });
  const y0 = otv ? 40 : 47; const zanyato = bloki.reduce((s, q) => s + q(0)[1], 0); const zazor = Math.min(8, (283 - y0 - zanyato) / (vse.length - 1));
  let y = y0; const telo = bloki.map((q) => { const [s, n] = q(y); y = n + zazor; return s; }).join('');
  return sheet(P, `${zagolovok(otv ? `${nazv}, ответы` : nazv, otv ? 'Верные ответы с пояснением' : chto)}${imya(otv)}${telo}${niz(y)}`);
});
const voprosyZony = (id) => () => testLista(VOPROSY.filter((q) => q.z === id), `${Z[id].n}: проверь себя`, 'Отметь один верный ответ');
/** Два варианта: по вопросу-двум из каждой зоны. */
const variant = (n) => { const c = ZONY.map((z) => VOPROSY.filter((q) => q.z === z.id)); return [...c.map((q) => q[n]), c[n][n + 4], c[n + 3][n + 5]].map((q) => ({ ...q, v: `${zona(q.z).n}. ${q.v}` })); };
const testy = () => [1, 2].flatMap((n) => testLista(variant(n), `Природные зоны: тест, вариант ${n}`, '4 класс. Отметь один верный ответ'));

/* ---------- Соедини, цепи, гора ---------- */
const PARY = ['belyy-medved', 'severnyy-olen', 'burunduk', 'zubr', 'drofa', 'saygak', 'afalina', 'snezhnyy-bars'];
const PORYADOK = [5, 2, 7, 0, 6, 3, 1, 4];
const soediniZony = () => [false, true].map((otv) => sheet(P, `${zagolovok(otv ? 'Кто где живёт: ответы' : 'Кто где живёт?', otv ? '' : 'Соедини животное и природную зону')}${imya(otv)}${PARY.map((k, i) => { const q = KTO.find((x) => x.k === k); const y = 42 + i * 30.4; const z = zona(KTO.find((x) => x.k === PARY[PORYADOK[i]]).z); return `${kartinka(k, 14, f1(y), 24)}${vpisat(q.n, 41, f1(y + 14), 5.6, 42, 'l')}<circle cx="87" cy="${f1(y + 12.500)}" r="1.400" fill="#222"/>${ramka(128, y + 2, 70, 21, CVET[z.id])}${abzac(z.n, 133, z.n.length > 22 ? y + 10.5 : y + 14.2, 62, 5.2, 6.6, 'b l')[0]}<circle cx="123" cy="${f1(y + 12.500)}" r="1.400" fill="#222"/>${otv ? `<path d="M87 ${f1(y + 12.500)}L123 ${f1(42 + PORYADOK.indexOf(i) * 30.400 + 12.500)}" stroke="${KR}" stroke-width="1"/>` : ''}`; }).join('')}`));
const CEPI = ZONY.flatMap((z) => z.cep.map((c) => ({ z: z.id, c }))).filter((q) => q.c.length < 5).filter((_, i) => i % 2 === 0).slice(0, 11);
const cepi = () => [false, true].map((otv) => sheet(P, `${zagolovok(otv ? 'Кто кого ест: ответы' : 'Кто кого ест: вставь пропущенное', otv ? '' : 'Стрелка показывает, кому достаётся пища. Слова для вставки внизу листа')}${imya(otv)}${CEPI.map(({ z, c }, i) => { const y = 48 + i * 17.4; const n = i % 2 && c.length > 2 ? c.length - 1 : 1; const s = c.map((t, j) => (j === n ? (otv ? `<tspan style="fill:${KR};font-weight:700">${t}</tspan>` : '. '.repeat(15).trim()) : t)); return `${text(`${i + 1}. ${Z[z].n}`, 14, f1(y), 3.9, 's l')}${text(bol(s.join(' → ')), 14, f1(y + 7), 5.1, 'l')}`; }).join('')}${otv ? '' : `${ramka(12, 238, 186, 40, '#fff6d6')}${text('Слова для вставки', 17, 247, 4.8, 'b l')}${abzac(sluchay(CEPI.map(({ c }, i) => c[i % 2 && c.length > 2 ? c.length - 1 : 1]), 3).join(', ') + '.', 17, 255, 176, 5, 6.6)[0]}`}`));
const POYASA = [['Снега и ледники', 0.17, 0.6], ['Голые скалы и каменные россыпи', 0.33, 0.7], ['Горные луга', 0.5, 0.45], ['Хвойный лес', 0.6, 0.34], ['Лиственный лес', 0.72, 0.48], ['Степь у подножия', 0.88, 0.4]];
const gora = () => [false, true].map((otv) => sheet(P, `${zagolovok(otv ? 'Горы: пояса с низу до верху, ответы' : 'Горы: подпиши пояса', otv ? 'Высотная поясность: чем выше, тем холоднее' : 'Чем выше, тем холоднее. Подпиши, что растёт на каждой высоте')}${scena('gory', 12, 32, 130)}${POYASA.map(([n, dy, dx], i) => { const y = 32 + 97.5 * dy; const ys = 38 + i * 17.4; return `<path d="M${f1(12 + 130 * dx)} ${f1(y)}L147 ${f1(ys)}" stroke="#222" stroke-width=".5"/><circle cx="${f1(12 + 130 * dx)}" cy="${f1(y)}" r="1.200" fill="${KR}"/>${otv ? abzac(n, 149, ys + (n.length > 20 ? -1 : 1.6), 50, 4.6, 5.4, 'b l')[0] : rule(149, 199, f1(ys + 1))}`; }).join('')}
${otv ? `${ramka(12, 144, 186, 46, CVET.gory)}${text('Почему наверху холоднее?', 17, 154, 5.4, 'b l')}${abzac('Чем выше, тем разреженнее воздух и тем хуже он держит тепло. На каждый километр подъёма становится холоднее примерно на 6 градусов. Поэтому за один день пути можно пройти от степи до вечных снегов.', 17, 162, 176, 4.9, 6.4)[0]}` : `${ramka(12, 143, 186, 29, '#fff6d6')}${text('Подсказка', 17, 153, 4.8, 'b l')}${abzac('Горные луга, лиственный лес, снега и ледники, степь, хвойный лес, голые скалы.', 17, 161, 176, 5, 6.4)[0]}${text('Ответь на вопросы', 14, 182, 5.6, 'b l', cvet(SIN))}${['Почему на вершине лежит снег даже летом?', 'Какие горы есть в России? Назови не меньше трёх.', 'Кто живёт высоко в горах и как он приспособился?'].map((t, i) => `${text(`${i + 1}. ${t}`, 14, 193 + i * 29, 5, 'l')}${rule(14, 196, 202 + i * 29)}${rule(14, 196, 210.5 + i * 29)}`).join('')}`}`));

/* ---------- Раскраски ---------- */
const RASKRASKI = [
  ['arktika', 'Арктика', 'белая медведица с медвежонком, морж, нерпа, чайки'],
  ['tundra', 'Тундра', 'северный олень, песец, белая сова, лемминг'],
  ['tayga', 'Тайга', 'медведь, рысь, бурундук, глухарь'],
  ['les', 'Смешанный лес', 'кабаниха с поросятами, белка, дятел, ёжик'],
  ['step', 'Степь', 'сайгак, дрофа, сурок, орёл'],
  ['pustynya', 'Пустыня', 'верблюд, ушастый ёж, тушканчик, ящерица'],
  ['subtropiki', 'Субтропики', 'черепаха, краб, дельфины, богомол, магнолия'],
  ['gory', 'Горы', 'снежный барс, горный козёл, орёл'],
];
const raskraska = (f, podpis) => () => [sheet(P, `<image href="data:image/png;base64,${readFileSync(`scripts/risunki/zony/${f}.png`).toString('base64')}" x="5" y="10" width="200" height="266.7"/>${text(podpis, 10, 289.6, 4.4, 'l b')}`)];

/* ---------- Наборы ---------- */
const poZone = (papka, id, s = '') => [
  { id: `${papka}${s}-pasport`, r: 'listy', n: `${Z[id].n}: паспорт зоны`, alt: 'картинка, климат, растения, животные и охрана', t: `${bol(KRATKO[id].kak)}: паспорт зоны на одном листе`, listy: pasport(id) },
  { id: `${papka}${s}-karty`, r: 'listy', n: `${Z[id].n}: карточки`, alt: `${kto(id).slice(0, 4).map((q) => q.n.toLowerCase()).join(', ')} и другие`, t: `${bol(KRATKO[id].kak)}: 9 карточек с пояснением`, listy: kartZony(id) },
  { id: `${papka}${s}-voprosy`, r: 'listy', n: `${Z[id].n}: вопросы с ответами`, alt: 'десять вопросов, три варианта ответа', t: `${bol(KRATKO[id].kak)}: 10 вопросов с ответами`, listy: voprosyZony(id) },
];
const LISTY = {
  'prirodnye-zony': [
    { id: 'prirodnye-zony-tablica', r: 'listy', n: 'Природные зоны России: таблица', alt: 'семь зон, климат, растения и животные', t: 'Таблица: семь зон на одном листе', listy: () => [tablicaZon(false)] },
    { id: 'prirodnye-zony-pustaya-tablica', r: 'listy', n: 'Пустая таблица природных зон', alt: 'названия зон и пустые клетки', t: 'Пустая таблица, чтобы заполнить самому', listy: () => [tablicaZon(true)] },
    { id: 'prirodnye-zony-lenta', r: 'listy', n: 'Природные зоны с севера на юг', alt: 'семь картинок по порядку от Арктики до субтропиков', t: 'Плакат: зоны с севера на юг в картинках', listy: () => [lenta()] },
    { id: 'prirodnye-zony-pasport', r: 'listy', n: 'Паспорт природной зоны: пустой бланк', alt: 'поля для климата, растений, животных и охраны', t: 'Пустой бланк: паспорт любой зоны', listy: pasportPustoy },
    { id: 'prirodnye-zony-gory', r: 'zadaniya', n: 'Горы: высотная поясность', alt: 'гора с выносками, пояса нужно подписать', t: 'Горы: подпиши пояса, с ответами', listy: gora },
    { id: 'prirodnye-zony-karty', r: 'zadaniya', n: 'Карточки «Кто где живёт»', alt: 'семьдесят две карточки с животными и растениями', t: '72 карточки «Кто где живёт» с ответами', listy: kartKto },
    { id: 'prirodnye-zony-soedini', r: 'zadaniya', n: 'Соедини животное и природную зону', alt: 'восемь животных слева, восемь зон справа', t: 'Соедини животное и зону, с ответами', listy: soediniZony },
    { id: 'prirodnye-zony-cepi', r: 'zadaniya', n: 'Цепи питания в природных зонах', alt: 'одиннадцать цепей с пропущенным звеном', t: 'Кто кого ест: вставь звено, с ответами', listy: cepi },
    { id: 'prirodnye-zony-test', r: 'zadaniya', n: 'Тест «Природные зоны России»', alt: 'десять вопросов, три варианта ответа', t: 'Тест: два варианта по 10 вопросов, с ответами', listy: testy },
    { id: 'prirodnye-zony-gory-karty', r: 'zadaniya', n: 'Горы: карточки', alt: 'снежный барс, горный козёл, марал и другие', t: 'Горы: 9 карточек с пояснением', listy: kartZony('gory') },
    ...RASKRASKI.map(([f, n, alt]) => ({ id: `prirodnye-zony-raskraska-${f}`, r: 'raskraski', n: `Раскраска «${n}»`, alt, t: n, listy: raskraska(f, n) })),
  ],
  'arkticheskie-pustyni': poZone('arkticheskie-pustyni', 'arktika'),
  tundra: poZone('tundra', 'tundra'),
  'zona-lesov': [...poZone('zona-lesov', 'tayga', '-tayga'), ...poZone('zona-lesov', 'les', '-smeshannye')],
  'zona-stepey': poZone('zona-stepey', 'step'),
  'zona-pustyn': poZone('zona-pustyn', 'pustynya'),
  subtropiki: poZone('subtropiki', 'subtropiki'),
};
for (const [papka, vse] of Object.entries(LISTY)) if (new Set(vse.map((q) => q.id)).size !== vse.length) throw new Error(`повтор в ${papka}`);

/* ---------- Главные картинки и карточки ---------- */
const GLAV = { 'prirodnye-zony': null, 'arkticheskie-pustyni': 'arktika', tundra: 'tundra', 'zona-lesov': 'tayga', 'zona-stepey': 'step', 'zona-pustyn': 'pustynya', subtropiki: 'subtropiki' };
const KARTA = { 'prirodnye-zony': 'Природные зоны', 'arkticheskie-pustyni': 'Арктика', tundra: 'Тундра', 'zona-lesov': 'Зона лесов', 'zona-stepey': 'Степи', 'zona-pustyn': 'Пустыни', subtropiki: 'Субтропики' };
const plakat = (ids, nazv) => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="10" width="100" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${ids.length > 1 ? ids.map((id, i) => scena(id, 14 + (i % 2) * 46.5, 15 + Math.floor(i / 2) * 35.5, 45)).join('') : scena(ids[0], 14, 14, 92)}${vpisat(nazv, 60, ids.length > 1 ? 101 : 98, 13, 92)}</svg>`;
export const NABORY_LISTOV = Object.fromEntries(Object.entries(LISTY).map(([papka, vse]) => {
  const p1 = (n) => vse[n].listy()[0]; const id = GLAV[papka];
  const lezhit = (x, y, w, ug, svg) => `<g transform="translate(${x} ${y}) rotate(${ug})"><rect x="${-w / 2 + 2}" y="${f1((-w * 210) / 594 + 3)}" width="${w}" height="${f1((w * 210) / 297)}" fill="#5b4a33" opacity=".22"/><g transform="translate(${-w / 2} ${f1((-w * 210) / 594)}) scale(${f1(w / 297 * 1000) / 1000})">${svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></g>`;
  return [papka, { LISTY: vse, svgKarty: () => plakat(id ? [id] : ['arktika', 'tayga', 'step', 'subtropiki'], KARTA[papka]), svgGlavnaya: () => (id ? stol(`${naStole(436, 190, 188, 6, p1(2))}${naStole(106, 192, 188, -6, p1(1))}${naStole(272, 184, 226, 1, p1(0))}${karandash(18, 330, -14, '#2f7d4f')}`) : stol(`${naStole(98, 190, 192, -5, p1(2))}${lezhit(362, 128, 320, 3, p1(0))}${lezhit(396, 282, 250, -5, p1(1))}${karandash(200, 332, -10, '#2f7d4f')}`)) }];
}));
