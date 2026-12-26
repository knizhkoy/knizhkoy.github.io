// Листы страницы «Цепи питания»: плакаты по местам, устройство цепи, сеть питания, карточки, задания с ответами, бланки.
import { readFileSync } from 'node:fs';
import { shirina } from '../../site/js/engine/shirina.js';
import { CEPI, EDYAT, MESTA, NELZYA, ROLI, ZV, bol, cepSlovami, kartinka as put, sOshibkoy } from '../../site/js/engine/cepi.js';
import { P, rule, sheet, text } from './listy.mjs';
import { karandash, stol } from './stol.mjs';
import { abzac as abz, f1, kartinka, naStole, razbit, vpisat, zagolovok, zagruzit } from './listy-teksta.mjs';
import { imya, krug, ramka, setka, testLista } from './zony-listy.mjs';

const abzac = (t, ...o) => abz(t.replace(/ – /g, '\u00a0– '), ...o);
const [KR, SIN, ZEL, SER] = ['#c2185b', '#1f5fae', '#1d7a37', '#666'];
const cvet = (c) => ` style="fill:${c}"`;
const FON = { les: '#e6f4d6', lug: '#eef6d0', pole: '#fdf3cd', vodoyom: '#dff0f8', boloto: '#e6ecd3', more: '#d9ecf8', arktika: '#e3f1fa', tundra: '#eaf1e2', tayga: '#dcefe0', step: '#fdf3cd', pustynya: '#fde6cc', sad: '#e9f5d8' };
const nomerMesta = (id) => MESTA.findIndex((q) => q[0] === id);
const cepi = (id) => CEPI.filter((q) => q[0] === nomerMesta(id));

export async function gotovit() {
  const vse = [...new Set([...ZV.map((q) => q.k), ...EDYAT.map((q) => q.k)])]; const zon = (k) => put(k).includes('prirodnye-zony');
  await zagruzit('cepi-pitaniya', [...vse.filter((k) => !zon(k)), 'opad', 'cherv', 'mokrica', 'zemleroyka', 'lyagushka', 'krot', 'solnce', 'grib']);
  await zagruzit('prirodnye-zony', vse.filter(zon));
}
const foto = (k, x, y, a) => `<rect x="${f1(x - 0.6)}" y="${f1(y - 0.6)}" width="${f1(a + 1.2)}" height="${f1(a + 1.2)}" rx="1.6" fill="#fff" stroke="#c9c5b8" stroke-width=".3"/>${kartinka(k, f1(x), f1(y), a)}`;
const strelka = (x1, y1, x2, y2, c = '#222', lw = 1) => { const u = Math.atan2(y2 - y1, x2 - x1); const n = (d) => `${f1(x2 - 3.2 * Math.cos(u + d))} ${f1(y2 - 3.2 * Math.sin(u + d))}`; return `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}M${n(0.6)}L${f1(x2)} ${f1(y2)}L${n(-0.6)}" fill="none" stroke="${c}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round"/>`; };
/** Цепь в строку: zv – [[картинка, имя]], pusto – место, где вместо картинки рамка. */
function ryad(zv, y, a, { x0 = 12, w = 186, size = 4.5, shag = 48, pusto = -1, krasnyy = -1 } = {}) {
  const s = Math.min(shag, w / zv.length); const nach = x0 + (w - s * zv.length) / 2;
  return zv.map(([k, n], i) => {
    const x = nach + i * s + (s - a) / 2;
    const st = i ? strelka(x - (s - a) + 2, y + a / 2, x - 2.4, y + a / 2, i === krasnyy ? KR : '#222') : '';
    if (i === pusto) return `${st}<rect x="${f1(x)}" y="${f1(y)}" width="${a}" height="${a}" rx="1.600" fill="#fff" stroke="#555" stroke-width=".5" stroke-dasharray="2 1.500"/>${text('?', f1(x + a / 2), f1(y + a / 2 + 3.4), 10)}${rule(f1(x - 4), f1(x + a + 4), f1(y + a + 5))}`;
    return `${st}${foto(k, x, y, a)}${vpisat(bol(n), f1(x + a / 2), f1(y + a + 4.8), size, s - 1.5)}`;
  }).join('');
}
const zvenya = (c) => c.map((i) => [ZV[i].k, ZV[i].n]);

/* ---------- Плакаты ---------- */
const plakatMesta = (id) => () => [sheet(P, `${zagolovok(`Цепи питания ${MESTA[nomerMesta(id)][2]}`)}${cepi(id).map(([, c, t], i) => { const y = 25 + i * 43.4; return `${ramka(10, y, 190, 41.6, FON[id])}${ryad(zvenya(c), y + 3, 24)}${vpisat(t, 105, y + 38.4, 4.2, 182, 'l').replace('<text ', '<text style="text-anchor:middle" ')}`; }).join('')}`)];
const USTROYSTVO = [
  ['solnce', 'Солнце', 'Источник энергии', 'Без его света растения не смогли бы расти и создавать питательные вещества.'],
  ['trava', 'Растения', 'Производители', 'Сами создают питательные вещества из воды, углекислого газа и солнечного света. С них начинается цепь. В воде это делают водоросли.'],
  ['rusak', 'Растительноядные животные', 'Потребители 1-го порядка', 'Едят растения: заяц, лось, гусеница, полёвка.'],
  ['lisa', 'Хищники', 'Потребители 2-го порядка', 'Едят других животных. Если хищника тоже кто-то ловит, цепь идёт дальше: 3-й, 4-й порядок.'],
  ['grib', 'Грибы и бактерии', 'Разрушители', 'Разлагают остатки растений и животных. В почву и в воду возвращаются вещества, которые снова нужны растениям.'],
];
const ustroystvo = () => [sheet(P, `${zagolovok('Как устроена цепь питания', 'Стрелка идёт от пищи к тому, кто её ест')}${USTROYSTVO.map(([k, n, r, t], i) => { const y = 33 + i * 50; return `${ramka(52, y, 146, 36, ['#fff3c9', '#e2f3dc', '#fdeccf', '#fbdde6', '#ebe6f5'][i])}${foto(k, 14, y, 36)}${text(n, 57, f1(y + 9.4), 6.6, 'b l')}${text(r, 57, f1(y + 16.4), 5, 'b l', cvet(SIN))}${abzac(t, 57, y + 22.6, 138, 4.5, 5.3)[0]}${i ? strelka(32, y - 11.5, 32, y - 2.4) : ''}`; }).join('')}`)];

/* ---------- Сеть питания леса ---------- */
const [X, VERH, SRED, NIZ] = [[25, 57, 89, 121, 153, 185], 36, 158, 236];
const UZLY = [['ryabina', 'ягоды рябины', X[0], NIZ], ['dub', 'листья дуба', X[1], NIZ], ['zheludi', 'жёлуди', X[2], NIZ], ['oreshnik', 'орехи', X[3], NIZ], ['osina', 'осина', 169, NIZ], ['drozd', 'дрозд', X[0], SRED], ['gusenica', 'гусеница', X[1], SRED], ['mysh', 'лесная мышь', X[2], SRED], ['belka', 'белка', X[3], SRED], ['belyak', 'заяц-беляк', X[4], SRED], ['los', 'лось', X[5], SRED], ['sinica', 'синица', X[1], 98], ['yastreb', 'ястреб', X[0], VERH], ['neyasyt', 'неясыть', X[2], VERH], ['kunica', 'куница', X[3], VERH], ['rys', 'рысь', X[4], VERH], ['volk', 'волк', X[5], VERH]];
export const SET_STRELKI = [['ryabina', 'drozd'], ['drozd', 'yastreb'], ['dub', 'gusenica'], ['gusenica', 'sinica'], ['sinica', 'yastreb'], ['sinica', 'neyasyt'], ['zheludi', 'mysh'], ['zheludi', 'belka'], ['oreshnik', 'mysh'], ['oreshnik', 'belka'], ['mysh', 'neyasyt'], ['mysh', 'kunica'], ['belka', 'kunica'], ['osina', 'belyak'], ['osina', 'los'], ['belyak', 'rys'], ['belyak', 'volk'], ['los', 'volk'], ['belyak', 'kunica']];
const set = (strelki, t, chto) => sheet(P, `${zagolovok(t, chto)}${strelki ? SET_STRELKI.map(([a, b]) => { const [p, q] = [a, b].map((k) => UZLY.find((u) => u[0] === k)); const d = Math.sign(q[2] - p[2]); return strelka(p[2] + d * 5, p[3] - 1.6, q[2] - d * 5, q[3] + 33, p[3] === NIZ ? ZEL : KR, 0.9); }).join('') : ''}${UZLY.map(([k, n, x, y]) => `${foto(k, x - 12.5, y, 25)}${vpisat(bol(n), x, f1(y + 30), 4.4, 31)}`).join('')}${text('Внизу растения, в середине растительноядные животные и синица, наверху хищники', 105, 277, 4.4, 's')}`);

/* ---------- Цепи разложения ---------- */
const RAZLOZHENIE = [
  ['Сад', [['opad', 'опавшие листья'], ['cherv', 'дождевой червь'], ['drozd', 'дрозд-рябинник']], 'Червь перерабатывает опавшие листья, а дрозд добывает червей.'],
  ['Луг', [['opad', 'опавшие листья'], ['cherv', 'дождевой червь'], ['krot', 'крот']], 'Червь питается растительными остатками, а крот ловит червей под землёй.'],
  ['Лес', [['opad', 'опавшие листья'], ['mokrica', 'мокрица'], ['zemleroyka', 'бурозубка'], ['neyasyt', 'неясыть']], 'Мокрица ест мёртвые листья, бурозубка ест мокриц, а бурозубку ловит сова.'],
  ['Берег пруда', [['opad', 'опавшие листья'], ['mokrica', 'мокрица'], ['lyagushka', 'лягушка']], 'Мокрица поедает размягчённые листья и может стать добычей лягушки.'],
  ['Пруд', [['opad', 'листья в воде'], ['bokoplav', 'бокоплав'], ['okun', 'окунь']], 'Некоторые бокоплавы едят разлагающиеся листья, а окунь ловит мелких рачков.'],
];
const razlozhenie = () => [sheet(P, `${zagolovok('Цепи питания, которые начинаются с опавших листьев', 'Их называют цепями разложения')}${RAZLOZHENIE.map(([m, c, t], i) => { const y = 31 + i * 43; return `${ramka(10, y, 190, 41, '#f3e9da')}${text(m, 15, f1(y + 7), 4.4, 'b l', cvet(SER))}${ryad(c, y + 3, 24)}${vpisat(t, 105, y + 38, 4.2, 180, 'l').replace('<text ', '<text style="text-anchor:middle" ')}`; }).join('')}${ramka(10, 247, 190, 34, '#ebe6f5')}${text('Кто завершает работу', 15, 256, 5, 'b l')}${abzac('Грибы и бактерии разлагают остатки до простых веществ, их называют разрушителями. Черви и мокрицы измельчают остатки и помогают им. Вещества возвращаются в почву и снова нужны растениям.', 15, 263, 180, 4.5, 5.6)[0]}`)];

/* ---------- Таблица «Кто чем питается» ---------- */
const stolbec = (t, x, y, w) => { let s = 4.3; let r = razbit(t, w, s); while (r.length > 2) { s -= 0.1; r = razbit(t, w, s); } return r.map((q, i) => text(q, x, f1(y + (r.length > 1 ? 5.2 : 7.7) + i * 4.9), f1(s), 'l')).join(''); };
const tablica = () => [0, 20].map((n) => sheet(P, `${zagolovok('Кто чем питается', `Часть ${n / 20 + 1} из 2: ${EDYAT[n].n.toLowerCase()} и другие`)}<rect x="10" y="30" width="190" height="8" fill="#ffd200"/>${[['Животное', 44], ['Что ест', 105], ['Кто его ест', 169]].map(([t, x]) => text(t, x, 35.8, 4.8)).join('')}
${EDYAT.slice(n, n + 20).map((q, i) => { const y = 38 + i * 12.3; return `${i % 2 ? `<rect x="10" y="${f1(y)}" width="190" height="12.300" fill="#f7f3e4"/>` : ''}${kartinka(q.k, 11, f1(y + 0.7), 11)}${stolbec(q.n, 24, y, 42).replaceAll('class="l"', 'class="b l"')}${stolbec(bol(q.e), 70, y, 68)}${stolbec(bol(q.x), 141, y, 57)}`; }).join('')}<path d="M10 30h190v254H10ZM68.500 30v254M139.500 30v254" fill="none" stroke="#6b6b6b" stroke-width=".35"/>`));

/* ---------- Бланки ---------- */
const kletka = (x, y, w, h) => `<rect x="${f1(x)}" y="${f1(y)}" width="${w}" height="${h}" rx="2" fill="#fff" stroke="#222" stroke-width=".6"/>`;
const pustaya = (y, w, h) => { const z = (186 - w * 4) / 3; return [0, 1, 2, 3].map((i) => `${kletka(12 + i * (w + z), y, w, h)}${i ? strelka(12 + i * (w + z) - z + 1.4, y + h / 2, 12 + i * (w + z) - 1.4, y + h / 2) : ''}`).join(''); };
const blank = () => [
  sheet(P, `${zagolovok('Мои цепи питания', 'Нарисуй звенья, подпиши их. Стрелка идёт от пищи к тому, кто её ест')}${imya(false)}${[0, 1, 2].map((n) => { const y = 49 + n * 79; return `${krug(n + 1, 17, y - 1.6)}${text('Где живут', 26, y, 4.8, 's l')}${rule(48, 198, y + 0.6)}${pustaya(y + 6, 38, 38)}${[0, 1, 2, 3].map((i) => { const x = 12 + i * 49.33; return `${rule(f1(x), f1(x + 38), f1(y + 53))}${vpisat(ROLI[i], f1(x + 19), f1(y + 59), 3.6, 40, 's')}`; }).join('')}`; }).join('')}`),
  sheet(P, `${zagolovok('Цепи питания нашего края', 'Узнай, кто живёт рядом с тобой, и составь свои цепи')}${text('Мой край', 14, 38, 5.2, 'b l')}${rule(42, 196, 38.6)}${[['Лес', 'les'], ['Луг или поле', 'lug'], ['Река, пруд или озеро', 'vodoyom'], ['Сад, огород или парк', 'sad']].map(([t, id], n) => { const y = 47 + n * 58; return `${ramka(10, y, 190, 54, FON[id])}${text(t, 15, f1(y + 8.4), 5.4, 'b l')}${pustaya(y + 13, 38, 30)}${[0, 1, 2, 3].map((i) => rule(f1(12 + i * 49.33), f1(50 + i * 49.33), f1(y + 50.4))).join('')}`; }).join('')}`),
];

/* ---------- Вырежи и составь ---------- */
const naydi = (...c) => { const q = CEPI.find((x) => String(x[1]) === String(c)); if (!q) throw new Error(`цепь ${c}`); return q; };
const VYREZ = [naydi(13, 14, 15), naydi(21, 22, 23), naydi(52, 53, 54), naydi(79, 80, 81), naydi(100, 101, 102), naydi(113, 114, 112), naydi(122, 123, 124), naydi(149, 150, 151)];
const KARTY = VYREZ.flatMap(([m, c]) => c.map((i) => [m, i]));
const PORYADOK = Array.from({ length: 24 }, (_, i) => (i * 7 + 5) % 24); // вперемешку, но всегда одинаково
const vyrezhi = () => [
  ...[0, 12].map((n) => sheet(P, setka(12, 3, [64, 68], 12.5, (i, x, y) => { const [m, z] = KARTY[PORYADOK[n + i]]; return `${ramka(x + 3, y + 2.4, 58, 7.4, FON[MESTA[m][0]])}${vpisat(MESTA[m][1], f1(x + 32), f1(y + 7.8), 4.8, 54)}${kartinka(ZV[z].k, f1(x + 9), f1(y + 11), 46)}${vpisat(bol(ZV[z].n), f1(x + 32), f1(y + 63.5), 5.6, 58)}`; }))),
  sheet(P, `${zagolovok('Вырежи и составь: ответы', 'Восемь мест, в каждом цепь из трёх звеньев')}${VYREZ.map(([m, c], i) => { const y = 31 + i * 31.4; return `${ramka(10, y, 190, 29.8, FON[MESTA[m][0]])}${abzac(MESTA[m][1], 15, y + 13, 36, 5, 6, 'b l')[0]}${ryad(zvenya(c), y + 2.4, 19.5, { x0: 52, w: 146 })}`; }).join('')}`),
];

/* ---------- Вставь звено ---------- */
export const VSTAV = [[naydi(0, 1, 2, 3), 2], [naydi(21, 22, 23), 1], [naydi(35, 36, 37), 2], [naydi(48, 49, 50, 51), 3], [naydi(79, 80, 81), 1], [naydi(88, 57, 89, 90, 91), 4], [naydi(100, 101, 102), 0], [naydi(113, 114, 112), 1], [naydi(130, 25, 131), 2]];
const vstav = () => [false, true].map((otv) => sheet(P, `${zagolovok(otv ? 'Вставь пропущенное звено: ответы' : 'Вставь пропущенное звено', otv ? '' : 'Нарисуй или напиши, кого не хватает. Слова-помощники внизу листа')}${imya(otv)}${VSTAV.map(([[m, c], n], i) => { const y = 40 + i * 24.6; return `${i ? `<path d="M10 ${f1(y - 1.3)}H200" stroke="#ddd" stroke-width=".4"/>` : ''}${krug(i + 1, 16, y + 6, 4.4)}${abzac(MESTA[m][1], 11, y + 15.6, 32, 4, 4.8)[0]}${ryad(zvenya(c), y, 16.5, { x0: 40, w: 158, size: 4.1, shag: 40, pusto: otv ? -1 : n })}${otv ? '' : ''}`; }).join('')}${otv ? '' : `${ramka(10, 262, 190, 20, '#fff6d6')}${abzac(`Слова: ${[4, 0, 7, 2, 8, 5, 1, 6, 3].map((i) => ZV[VSTAV[i][0][1][VSTAV[i][1]]].n).join(', ')}.`, 15, 270.5, 180, 4.8, 6.4)[0]}`}`));

/* ---------- Найди ошибку ---------- */
const nelzya = (a, b) => { const q = NELZYA.find((x) => x[1] === a && x[2] === b); if (!q) throw new Error(`ошибка ${a} ${b}`); return { ...sOshibkoy(q), da: false }; };
const verno = (...c) => { const [m, z, t] = naydi(...c); return { m, c: z, t, da: true }; };
export const OSHIBKI = [verno(27, 28, 29), nelzya(0, 3), nelzya(55, 51), verno(40, 41, 34), nelzya(76, 77), verno(63, 64, 65), verno(143, 25, 144), nelzya(104, 107), verno(147, 148, 20), nelzya(12, 25)];
const oshibki = () => [
  sheet(P, `${zagolovok('Верно или есть ошибка?', 'Проверь каждую стрелку: ест ли он то, что стоит перед ним? Отметь ответ')}${imya(false)}${OSHIBKI.map((q, i) => { const y = 40 + i * 24.4; return `${i ? `<path d="M10 ${f1(y - 1.3)}H200" stroke="#ddd" stroke-width=".4"/>` : ''}${krug(i + 1, 16, y + 8, 4.4)}${ryad(zvenya(q.c), y, 16.5, { x0: 23, w: 134, size: 4, shag: 40 })}${['верно', 'ошибка'].map((t, j) => `<rect x="164" y="${f1(y + 3 + j * 8.4)}" width="4.400" height="4.400" fill="#fff" stroke="#555" stroke-width=".4"/>${text(t, 171, f1(y + 6.7 + j * 8.4), 4.8, 'l')}`).join('')}`; }).join('')}`),
  sheet(P, `${zagolovok('Верно или есть ошибка? Ответы', 'Ошибки спрятались в пяти цепях')}${OSHIBKI.map((q, i) => { const y = 36 + i * 24.4; return `${krug(i + 1, 17, y + 4, 4.6)}${vpisat(cepSlovami(q.c), 26, y + 3, 5, 172, 'b l')}${text(q.da ? 'Верно.' : 'Ошибка.', 26, f1(y + 10), 4.8, 'b l', cvet(q.da ? ZEL : KR))}${abzac(q.d ? `${q.t} ${q.d}` : q.t, 26 + shirina(q.da ? 'Верно. ' : 'Ошибка. ', 4.8, true), y + 10, 152, 4.5, 5.4)[0]}`; }).join('')}`),
];

/* ---------- Соедини ---------- */
export const PARY = [[1, 2], [50, 51], [103, 95], [90, 91], [114, 112], [80, 81], [123, 124], [11, 12]];
const SPRAVA = [4, 6, 0, 7, 2, 5, 1, 3]; // какая пара стоит справа в этой строке
const soedini = () => [false, true].map((otv) => sheet(P, `${zagolovok(otv ? 'Кто кого ест: ответы' : 'Кто кого ест?', otv ? '' : 'Проведи стрелку от пищи к тому, кто её ест. Подумай, где они живут')}${imya(otv)}${PARY.map(([a], i) => { const y = 42 + i * 30.4; const b = PARY[SPRAVA[i]][1]; return `${foto(ZV[a].k, 14, y, 24)}${vpisat(bol(ZV[a].n), 42, f1(y + 13.6), 5.4, 38, 'l')}<circle cx="84" cy="${f1(y + 12)}" r="1.400" fill="#222"/>${foto(ZV[b].k, 172, y, 24)}${vpisat(bol(ZV[b].n), 131, f1(y + 13.6), 5.4, 38, 'l')}<circle cx="126" cy="${f1(y + 12)}" r="1.400" fill="#222"/>${otv ? strelka(86, y + 12, 124, 42 + SPRAVA.indexOf(i) * 30.4 + 12, KR) : ''}`; }).join('')}`));

/* ---------- Тест ---------- */
export const TEST = [
  { v: 'С чего обычно начинается цепь питания на лугу?', da: 'с растения', net: ['с хищника', 'с птицы'], p: 'Растения сами создают питательные вещества, ими кормятся животные.' },
  { v: 'Что показывает стрелка в цепи питания?', da: 'кому достаётся пища', net: ['кто сильнее', 'кто быстрее бегает'], p: 'Она идёт от того, кого едят, к тому, кто ест.' },
  { v: 'Какая цепь записана верно?', da: 'трава → заяц → рысь', net: ['рысь → заяц → трава', 'заяц → трава → рысь'], p: 'Траву ест заяц, а зайца ловит рысь.' },
  { v: 'Кого называют производителями?', da: 'растения и водоросли', net: ['хищных зверей', 'насекомых'], p: 'Они создают питательные вещества на свету.' },
  { v: 'Листья дуба → гусеница → синица. Кто здесь потребитель 1-го порядка?', da: 'гусеница', net: ['синица', 'листья дуба'], p: 'Первым растение ест гусеница, а синица уже потребитель 2-го порядка.' },
  { v: 'Кто относится к разрушителям?', da: 'грибы и бактерии', net: ['волк и лисица', 'дуб и берёза'], p: 'Они разлагают остатки растений и животных.' },
  { v: 'Какое животное растительноядное?', da: 'лось', net: ['щука', 'рысь'], p: 'Лось ест побеги, листья, кору и водные растения.' },
  { v: 'Кто ест и растения, и других животных?', da: 'бурундук', net: ['заяц-беляк', 'щука'], p: 'Бурундук ест семена, ягоды и грибы, а иногда насекомых.' },
  { v: 'Микроводоросли → дафния → ? → щука. Кого не хватает?', da: 'окуня', net: ['ряски', 'лося'], p: 'Молодой окунь ест рачков, а щука ловит окуней.' },
  { v: 'Полынь → волк → сайгак. Что здесь не так?', da: 'волк и сайгак стоят не на своих местах', net: ['полынь не растение', 'всё верно'], p: 'Нужно так: полынь → сайгак → волк.' },
  { v: 'Что такое сеть питания?', da: 'несколько цепей, связанных друг с другом', net: ['самая длинная цепь питания', 'цепь, которая начинается в воде'], p: 'Одно животное может входить сразу в несколько цепей.' },
  { v: 'Что может случиться, если на лугу исчезнут полёвки?', da: 'канюкам и лисицам станет меньше пищи', net: ['сразу исчезнет вся трава', 'ничего не изменится'], p: 'Те, кто ими кормился, останутся без части пищи.' },
];

/* ---------- Раскраски ---------- */
const RASKRASKI = [
  ['lug', 'Кто живёт на лугу', 'заяц, аист, пчела, кузнечик, божья коровка'],
  ['pole', 'Кто живёт в поле', 'полевая мышь, перепёлка с птенцами, хищная птица, кузнечик'],
  ['prud', 'Кто живёт в пруду', 'утка с утятами, щука, окуни, лягушка, стрекоза'],
  ['boloto', 'Кто живёт на болоте', 'журавль, цапля, змея, лягушка, стрекоза'],
  ['more', 'Кто живёт в море', 'калан, тюлень, рыбы, краб, морская звезда'],
  ['sad', 'Кто живёт в саду и огороде', 'скворец, жаба, гусеница, улитка, червь'],
];
const raskraska = (f, podpis) => () => [sheet(P, `<image href="data:image/png;base64,${readFileSync(`scripts/risunki/cepi/${f}.png`).toString('base64')}" x="5" y="10" width="200" height="266.7"/>${text(podpis, 10, 289.6, 4.4, 'l b')}`)];

/* ---------- Набор ---------- */
const PRO_MESTO = { les: 'дуб, гусеница, синица, ястреб', lug: 'трава, полёвка, канюк', pole: 'пшеница, хомяк, филин', vodoyom: 'водоросли, дафния, окунь, щука', boloto: 'осока, водяная полёвка, лунь', more: 'водоросли, рачки, хамса, дельфин', arktika: 'водоросли, рачки, сайка, нерпа, белый медведь', tundra: 'карликовая берёза, лемминг, белая сова', tayga: 'еловые шишки, белка, соболь', step: 'трава, суслик, степной орёл', pustynya: 'растения пустыни, песчанка, корсак', sad: 'листья капусты, гусеница, скворец' };
const id = (s) => `cepi-pitaniya-${s}`;
export const LISTY = [
  { id: id('ustroystvo'), r: 'listy', n: 'Как устроена цепь питания', alt: 'солнце, растение, заяц, лисица, гриб и их роли', t: 'Плакат: производители, потребители, разрушители', listy: ustroystvo },
  ...MESTA.map(([k, n, chego]) => ({ id: id(k), r: 'listy', n: `Цепи питания ${chego}`, alt: PRO_MESTO[k], t: `${n}: 6 цепей питания в картинках`, listy: plakatMesta(k) })),
  { id: id('set'), r: 'listy', n: 'Сеть питания леса', alt: 'семнадцать картинок и стрелки между ними', t: 'Сеть питания леса: схема со стрелками', listy: () => [set(true, 'Сеть питания леса', 'Стрелка идёт от пищи к тому, кто её ест')] },
  { id: id('razlozhenie'), r: 'listy', n: 'Цепи разложения', alt: 'опавшие листья, червь, дрозд, крот, мокрица', t: 'Цепи разложения: с чего начинается почва', listy: razlozhenie },
  { id: id('tablica'), r: 'listy', n: 'Кто чем питается: таблица', alt: 'сорок животных, что едят и кто их ест', t: 'Таблица «Кто чем питается»: 40 животных', listy: tablica },
  { id: id('blank'), r: 'zadaniya', n: 'Пустая схема цепи питания', alt: 'клетки и стрелки, чтобы заполнить самому', t: 'Пустые схемы: свои цепи и цепи нашего края', listy: blank },
  { id: id('vyrezhi'), r: 'zadaniya', n: 'Вырежи и составь цепь питания', alt: 'двадцать четыре карточки с животными и растениями', t: 'Вырежи и составь: 24 карточки, 8 цепей', listy: vyrezhi },
  { id: id('vstav'), r: 'zadaniya', n: 'Вставь пропущенное звено', alt: 'девять цепей с пустой клеткой', t: 'Вставь пропущенное звено, с ответами', listy: vstav },
  { id: id('oshibki'), r: 'zadaniya', n: 'Найди ошибку в цепи питания', alt: 'десять цепей, пять из них с ошибкой', t: 'Верно или есть ошибка, с ответами', listy: oshibki },
  { id: id('soedini'), r: 'zadaniya', n: 'Кто кого ест: соедини', alt: 'восемь животных слева и восемь справа', t: 'Кто кого ест: проведи стрелки, с ответами', listy: soedini },
  { id: id('set-zadanie'), r: 'zadaniya', n: 'Сеть питания: нарисуй стрелки', alt: 'картинки обитателей леса без стрелок', t: 'Сеть питания: нарисуй стрелки, с ответами', listy: () => [set(false, 'Сеть питания леса', 'Нарисуй стрелки от пищи к тому, кто её ест'), set(true, 'Сеть питания леса: ответы', 'Возможны и другие верные стрелки')] },
  { id: id('test'), r: 'zadaniya', n: 'Тест «Цепи питания»', alt: 'двенадцать вопросов, три варианта ответа', t: 'Тест: 12 вопросов с ответами', listy: () => testLista(TEST, 'Цепи питания: тест', 'Отметь один верный ответ') },
  ...RASKRASKI.map(([f, n, alt]) => ({ id: id(`raskraska-${f}`), r: 'raskraski', n: `Раскраска: ${n.toLowerCase()}`, alt, t: n, listy: raskraska(f, n) })),
];
if (new Set(LISTY.map((q) => q.id)).size !== LISTY.length) throw new Error('повтор листа');

const p1 = (s) => LISTY.find((q) => q.id === id(s)).listy()[0];
const svgKarty = () => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="8" y="10" width="104" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${[['trava', 'rusak', 'lisa'], ['vodorosli', 'dafniya', 'okun']].map((c, j) => c.map((k, i) => `${kartinka(k, 11 + i * 34.5, 15 + j * 35, 29)}${i ? strelka(6.6 + i * 34.5, 30 + j * 35, 10.6 + i * 34.5, 30 + j * 35, '#222', 1.3) : ''}`).join('')).join('')}${vpisat('Цепи питания', 60, 101, 13, 94)}</svg>`;
export const NABORY_LISTOV = { 'cepi-pitaniya': { LISTY, svgKarty, svgGlavnaya: () => stol(`${naStole(436, 190, 188, 6, p1('vyrezhi'))}${naStole(106, 192, 188, -6, p1('les'))}${naStole(272, 184, 226, 1, p1('set'))}${karandash(18, 330, -14, '#2f7d4f')}`) } };
