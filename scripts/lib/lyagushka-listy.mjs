// Листы страницы «Лягушка из бумаги»: лягушки с рисунком, шаблон со сгибами, игры с прыжками, дипломы, опыт.
import { L, P, rule, sheet, text } from './listy.mjs';
import { cv, o, zvyozdochka } from './ukrasheniya.mjs';
import { kartinka, vmestit } from './skladki.mjs';
import { naKvadrate } from './origami.mjs';
import { legenda, linii, listFigurki, nomera, ryad } from './origami-listy.mjs';
import { mod as figura, vid as vidFigurki } from './origami-okraski.mjs';
import { H, W } from './lyagushka.mjs';
import { LYAGUSHKI, mod, okras, vid } from './lyagushka-okraski.mjs';

const f = (n) => String(Number(n.toFixed(2)));
const C = 'cvet';
const V = (inner, x, y, w) => `<svg x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(w)}" viewBox="0 0 100 100">${inner}</svg>`;

/* ---------- Схемы ---------- */
export const CVET = ['#86cf6f', '#f1faec'];
/** Прыгающая: все шаги и готовая лягушка. */
export const shagi = () => [...mod().shagi, { st: mod().st, sgiby: [], tekst: 'Поставьте на стол, нажмите на край спинки и отпустите. Прыг!', svoya: (m) => vid('zelyonaya', m === 'chb' ? 'chb' : C) }];
/** Лягушонок из квадрата складывается как медведь, только «уши» становятся глазами. */
export const shagiLyagushonka = () => { const t = { 'Согните углы справа и слева вверх: это уши': 'Согните углы справа и слева вверх: тут будут глаза', 'Кончики ушей согните к себе, чтобы уши стали круглее': 'Кончики согните к себе, чтобы глаза стали круглее' }; const md = figura('mishka'); const s = md.shagi.map((q) => ({ ...q, tekst: t[q.tekst] ?? q.tekst })); if (s.filter((q) => Object.values(t).includes(q.tekst)).length !== 2) throw new Error('у медведя другие подписи'); return [...s, { st: md.st, sgiby: [], tekst: 'Нарисуйте глаза и широкий рот. Лягушонок готов', svoya: (m) => vidFigurki('lyagushonok', m === 'chb' ? 'chb' : C) }]; };
const malenkie = (sh, m) => { const k0 = vmestit(sh[0].st, { pole: 78 }).k; return sh.map((q) => kartinka(q, { cvet: CVET, m: m === C ? C : 'chb', k0 })); };

/* ---------- Лист с лягушкой ---------- */
/** Прямоугольник шириной w с рисунком: сторона, которая потом окажется снаружи. */
const listok = (id, x, y, w, m) => { const k = w / W; const M = [-k, 0, 0, k, x + w, y]; const okr = okras(id, m); const r = `x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(k * H)}"`; return `<rect ${r} fill="${okr.fon}"/><g transform="matrix(${M.map((v) => v.toFixed(5)).join(' ')})">${naKvadrate(mod().st, okr)}</g>${linii(mod(), M, { zerk: true, tonko: true }).svg}<rect ${r} fill="none" stroke="#222" stroke-width=".5"/>`; };
const SHIR = 176;
export const listLyagushki = (id, m) => sheet(P, listok(id, 17, 9, SHIR, m) + text(LYAGUSHKI[id].name, 105, 281, 6.6) + text('Вырежьте, переверните рисунком вниз, носом от себя, и сложите по схеме.', 105, 287.5, 3.7, 's'));
/** Четыре маленькие лягушки для гонок. */
export const chetyre = (m) => sheet(P, [1, 2, 3, 4].map((n, i) => listok(`nomer-${n}`, 14 + (i % 2) * 94, 8 + Math.floor(i / 2) * 136, 88, m)).join('') + text('Вырежьте четыре прямоугольника. Маленькие лягушки прыгают дальше больших.', 105, 288, 3.7, 's'));
export const shablon = () => { const w = 126; const [x, y] = [14, 10]; const k = w / W; const { vse, svg } = linii(mod(), [k, 0, 0, k, x, y], { zerk: false }); const s = malenkie(shagi(), C); return sheet(P, svg + nomera(vse, x, y, w, [], k * H) + `<rect x="${x}" y="${y}" width="${w}" height="${f(k * H)}" fill="none" stroke="#222" stroke-width=".5"/>` + text('Прыгающая', 170, 22, 7.6) + text('лягушка', 170, 31, 7.6) + text('Линии держите к себе,', 170, 40, 3.7, 's') + text('цифры это номера шагов.', 170, 45, 3.7, 's') + legenda(148, 54, true) + ryad(s.slice(0, 3), 150, 66, 40, 130) + ryad(s.slice(3), 12, 206, 186, 80, 4)); };
export { listFigurki };

/* ---------- Болото-мишень ---------- */
const list = (x, y, r, ug, m, c = '#6fbf73') => { const rad = (a) => (a * Math.PI) / 180; const t = (a) => `${f(x + r * Math.cos(rad(a)))} ${f(y + r * Math.sin(rad(a)))}`; return `<path d="M${x} ${y}L${t(ug + 14)}A${r} ${r} 0 1 1 ${t(ug - 14)}Z" fill="${cv(m, c)}" ${o(1)}/>${[60, 120, 180, 240, 300].map((a) => `<path d="M${f(x + r * 0.62 * Math.cos(rad(ug + a)))} ${f(y + r * 0.62 * Math.sin(rad(ug + a)))}L${f(x + r * 0.88 * Math.cos(rad(ug + a)))} ${f(y + r * 0.88 * Math.sin(rad(ug + a)))}" stroke="${m === C ? '#4c9a55' : '#222'}" stroke-width="${m === C ? 1.2 : 0.5}" stroke-linecap="round"/>`).join('')}`; };
const kuvshinka = (x, y, r, m) => `<g transform="translate(${x} ${y}) scale(${f(r / 10)})">${[-72, -40, 40, 72, -20, 20, 0].map((a, i) => `<path d="M0 0Q-4 -6 0 -12Q4 -6 0 0Z" transform="rotate(${a})" fill="${cv(m, i < 4 ? '#ffd9e6' : '#fff')}" ${o(0.6)}/>`).join('')}<circle cy="-1.500" r="2.400" fill="${cv(m, '#ffd23f')}" ${o(0.6)}/></g>`;
const kamysh = (x, y, h, m) => `<path d="M${x} ${y}Q${x + 2} ${f(y - h / 2)} ${x} ${y - h}" fill="none" stroke="${m === C ? '#4c9a55' : '#222'}" stroke-width="${m === C ? 1.6 : 0.6}"/><path d="M${x} ${y}Q${x - 9} ${f(y - h * 0.4)} ${x - 11} ${f(y - h * 0.72)}Q${x - 3} ${f(y - h * 0.45)} ${x} ${y}Z" fill="${cv(m, '#7cc36b')}" ${o(0.6)}/><rect x="${x - 2.4}" y="${y - h - 9}" width="4.800" height="15" rx="2.400" fill="${cv(m, '#9b6a42')}" ${o(0.7)}/>`;
const KRUGI = [[105, 62, 27, 30, 10], [48, 108, 24, 200, 5], [163, 116, 24, 330, 5], [103, 156, 26, 80, 3], [46, 196, 25, 140, 2], [164, 204, 25, 250, 2]];
export const boloto = (m) => sheet(P, `<rect width="210" height="297" fill="${m === C ? '#c3e7f4' : '#fff'}"/>` + (m === C ? `<path d="${Array.from({ length: 30 }, (_, i) => `M${(i * 47) % 196 + 2} ${30 + ((i * 71) % 214)}q3 -3 6 0t6 0`).join('')}" fill="none" stroke="#94d1ea" stroke-width="1.200" stroke-linecap="round"/>` : '')
  + KRUGI.map(([x, y, r, u, n]) => list(x, y, r, u, m, n === 10 ? '#57ad5e' : n === 5 ? '#6fbf73' : '#8fd08a') + `<circle cx="${x}" cy="${y}" r="10" fill="#fff" ${o(0.8)}/>` + text(String(n), x, y + 4.4, 12)).join('') + kuvshinka(126, 47, 11, m)
  + `<path d="M0 252Q52 238 108 250T210 246V297H0Z" fill="${cv(m, '#a8dd8f')}" ${o(1)}/>` + kamysh(16, 262, 44, m) + kamysh(195, 260, 52, m) + text('Болото-мишень', 105, 21, 10) + text('Лягушка сидит на берегу и прыгает на листья', 105, 270, 6) + text('Сложите очки за пять прыжков. Крупнее: выберите размер «большой, из 4 листов».', 105, 281, 3.9, 's'), false);

/* ---------- Мерка, таблица, комары ---------- */
/** Метр из четырёх полосок по 25 сантиметров. */
export const merka = (m) => sheet(L, text('Мерка для прыжков, один метр', 148.5, 17, 8) + text('Вырежьте четыре полоски и склейте по порядку. Печатайте без подгонки под страницу, 100%.', 148.5, 24, 4, 's')
  + [0, 1, 2, 3].map((i) => { const [x, y, h] = [15, 30 + i * 41, 36]; const posl = i === 3; return `<rect x="${x}" y="${y}" width="${posl ? 250 : 264}" height="${h}" fill="${cv(m, ['#e4f6df', '#dff0fa', '#fff6d6', '#fde8ef'][i])}" stroke="#222" stroke-width=".45"/><path d="${Array.from({ length: 26 }, (_, j) => `M${x + j * 10} ${y + h}v${j % 5 ? -7 : -13}`).join('')}" stroke="#222" stroke-width=".45"/>` + Array.from({ length: 5 }, (_, j) => text(String(i * 25 + (j + 1) * 5), x + (j + 1) * 50 - (j < 4 ? 0 : posl ? 8 : 6), y + h - 15, 8)).join('') + (i ? '' : text('старт', x + 9, y + h - 15, 5)) + (posl ? '' : `<path d="M279 ${y}V${y + h}" stroke="none"/><path d="M265 ${y}V${y + h}" stroke="#222" stroke-width=".35" stroke-dasharray="2 1.500"/>` + `<text x="272" y="${y + h / 2}" font-size="4" class="s" transform="rotate(90 272 ${y + h / 2})">клей</text>`) + V(vid(['zelyonaya', 'drevolaz', 'tomat', 'tsarevna'][i], m), x + 14 + i * 50, y + 1, 22); }).join(''), true);
export const tablica = () => {
  const kol = [[12, 'Имя', 58], [70, 'Лягушка', 58], [128, '1-й прыжок', 38], [166, '2-й прыжок', 38], [204, '3-й прыжок', 38], [242, 'Лучший', 43]]; const [y0, hh, n] = [46, 12.2, 11];
  return sheet(L, V(vid('zelyonaya'), 12, 3, 38) + V(vid('nomer-2'), 247, 3, 38) + text('Кто прыгнет дальше', 148.5, 24, 12) + text('Дата: ______________   Меряем от линии старта до задних лапок, в сантиметрах', 148.5, 35, 4.8, 's')
    + `<rect x="12" y="${y0}" width="273" height="${hh}" fill="#dff3da"/>` + kol.map(([x, t, w]) => text(t, x + w / 2, f(y0 + 8), 5)).join('') + `<path d="M12 ${y0}H285V${f(y0 + hh * (n + 1))}H12Z${kol.slice(1).map(([x]) => `M${x} ${y0}V${f(y0 + hh * (n + 1))}`).join('')}${Array.from({ length: n }, (_, i) => `M12 ${f(y0 + hh * (i + 1))}H285`).join('')}" fill="none" stroke="#555" stroke-width=".4"/>`);
};
const krylo = (x, y, rx, ry, u, m) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${u} ${x} ${y})" fill="${m === C ? '#e3f3fb' : '#fff'}" ${o(0.7)}/>`;
const glazki = (x, y, r = 2.2, d = 2.6) => [-1, 1].map((s) => `<circle cx="${x + s * d}" cy="${y}" r="${r}" fill="#fff" ${o(0.6)}/><circle cx="${x + s * d}" cy="${y + 0.3}" r="${r * 0.5}" fill="#222"/>`).join('');
/** Насекомые в поле примерно 40 × 30 вокруг нуля. */
const MOSHKI = {
  komar: (m) => krylo(-9, -8, 9, 3.6, 28, m) + krylo(9, -8, 9, 3.6, -28, m) + `<path d="M-2 4L-13 13M0 6L-5 16M2 6L7 16M4 4L15 13" fill="none" ${o(0.8)}/><ellipse cx="0" cy="3" rx="3.600" ry="9" fill="${cv(m, '#b9a7d6')}" ${o(0.8)}/><path d="M-3.400 2H3.400M-3 6H3" ${o(0.7)}/><circle cx="0" cy="-8" r="5" fill="${cv(m, '#d3c6ea')}" ${o(0.8)}/><path d="M0 -4L0 1.500" ${o(1)}/>` + glazki(0, -9),
  muha: (m) => krylo(-10, -1, 9, 5, 35, m) + krylo(10, -1, 9, 5, -35, m) + `<ellipse cx="0" cy="4" rx="7" ry="9.500" fill="${cv(m, '#7f8c9c')}" ${o(0.8)}/><path d="M-6.600 3H6.600M-6 8H6" ${o(0.7)}/><circle cx="0" cy="-8" r="6" fill="${cv(m, '#98a5b5')}" ${o(0.8)}/>` + glazki(0, -9, 2.8, 3.2) + `<path d="M-2 -4.600Q0 -3 2 -4.600" fill="none" ${o(0.8)}/>`,
  strekoza: (m) => krylo(-12, -6, 11, 3.4, 12, m) + krylo(12, -6, 11, 3.4, -12, m) + krylo(-11, 1, 10, 3, -12, m) + krylo(11, 1, 10, 3, 12, m) + `<path d="M-2.400 -4H2.400L1.400 18Q0 20 -1.400 18Z" fill="${cv(m, '#4fb7c4')}" ${o(0.8)}/><path d="M-2.200 3H2.200M-2 8H2M-1.700 13H1.700" ${o(0.7)}/><circle cx="0" cy="-9" r="5" fill="${cv(m, '#74cdd6')}" ${o(0.8)}/>` + glazki(0, -10),
  osa: (m) => krylo(-10, -4, 8, 4, 35, m) + krylo(10, -4, 8, 4, -35, m) + `<path d="M0 17L-2 13H2Z" fill="#222"/><ellipse cx="0" cy="5" rx="6" ry="9.500" fill="${cv(m, '#ffd23f')}" ${o(0.8)}/><path d="M-5.700 2H5.700M-6 6H6M-5 10.500H5" stroke="#222" stroke-width="${m === C ? 2.4 : 1.2}"/><circle cx="0" cy="-8" r="5.200" fill="${cv(m, '#ffe27a')}" ${o(0.8)}/>` + glazki(0, -8.500) + `<path d="M-5 -12.500L-2 -11M5 -12.500L2 -11" ${o(1)}/>`,
};
const KARTOCHKI = [['komar', 'Комар', '1'], ['komar', 'Комар', '1'], ['komar', 'Комар', '1'], ['komar', 'Комар', '1'], ['muha', 'Муха', '2'], ['muha', 'Муха', '2'], ['muha', 'Муха', '2'], ['strekoza', 'Стрекоза', '3'], ['strekoza', 'Стрекоза', '3'], ['osa', 'Оса', 'минус 2'], ['osa', 'Оса', 'минус 2'], ['komar', 'Комар', '1']];
const FONY = { komar: '#eee8f7', muha: '#e8edf2', strekoza: '#e0f4f5', osa: '#fdeceb' };
const ochki = (n) => (n === '1' ? '1 очко' : n === '2' || n === '3' ? `${n} очка` : `${n} очка`);
export const komary = (m) => sheet(P, text('Лягушка охотится', 105, 20, 10) + text('Вырежьте карточки и разложите на полу. На какую прыгнет лягушка, ту и забирайте.', 105, 28, 4, 's') + KARTOCHKI.map(([id, name, n], i) => { const [x, y] = [15 + (i % 3) * 60, 33 + Math.floor(i / 3) * 62]; return `<rect x="${x}" y="${y}" width="60" height="62" fill="${cv(m, FONY[id])}" stroke="#222" stroke-width=".45"/><g transform="translate(${x + 30} ${y + (id === 'strekoza' ? 20 : 24)}) scale(${id === 'strekoza' ? 1.05 : 1.15})">${MOSHKI[id](m)}</g>` + text(name, x + 30, y + 51, 5) + text(ochki(n), x + 30, y + 57.5, 4.4, 's'); }).join(''));
export const kartKomary = (m) => `<rect width="100" height="100" fill="${m === C ? '#f3f7f0' : '#fff'}"/>` + ['komar', 'muha', 'strekoza', 'osa'].map((id, i) => { const [x, y] = [6 + (i % 2) * 45, 6 + Math.floor(i / 2) * 45]; return `<rect x="${x}" y="${y}" width="42" height="42" rx="3" fill="${cv(m, FONY[id])}" ${o(0.6)}/><g transform="translate(${x + 21} ${y + 21})">${MOSHKI[id](m)}</g>`; }).join('');

/* ---------- Дипломы и опыт ---------- */
export const DIPLOMY = [
  { id: 'dalniy', name: 'Самый длинный прыжок', lya: 'kvaksha', c: '#3f9f4c', chto: 'Сантиметров:' },
  { id: 'metkiy', name: 'Самый меткий прыжок', lya: 'drevolaz', c: '#2f8fe6', chto: 'Очков:' },
  { id: 'krasivaya', name: 'Самая красивая лягушка', lya: 'tsarevna', c: '#e5548a', chto: 'Имя лягушки:' },
];
const medal = (x, y, c, m) => `<path d="M${x - 11} ${y + 8}l-6 30l11 -7l6 11l5 -30ZM${x + 11} ${y + 8}l6 30l-11 -7l-6 11l-5 -30Z" fill="${cv(m, c)}" ${o(0.8)}/><circle cx="${x}" cy="${y}" r="17" fill="${cv(m, '#ffd23f')}" ${o(0.9)}/><circle cx="${x}" cy="${y}" r="12.500" fill="${cv(m, '#fff3b0')}" ${o(0.6)}/>${zvyozdochka(x, y + 0.6, 9, '#ff9f3b', m, 0.7)}`;
export const diplom = (q, m) => sheet(L, `<path d="M7 184Q60 174 120 183T290 180V203H7Z" fill="${cv(m, '#c3e7f4')}" ${m === C ? '' : o(0.6)}/><rect x="7" y="7" width="283" height="196" rx="6" fill="none" stroke="${m === C ? q.c : '#222'}" stroke-width="${m === C ? 2.4 : 0.8}"/><rect x="11" y="11" width="275" height="188" rx="4" fill="none" stroke="${m === C ? '#ffd23f' : '#222'}" stroke-width="${m === C ? 1.2 : 0.4}"/>`
  + list(76, 128, 58, 300, m, '#8fd08a') + kamysh(28, 192, 62, m) + kamysh(41, 194, 44, m) + kuvshinka(122, 178, 13, m) + V(vid(q.lya, m), 23, 70, 108) + text('Диплом', 206, 50, 26) + text(q.name, 206, 68, 11) + medal(256, 146, q.c, m)
  + [['Награждается', 92], [q.chto, 112], ['Дата:', 132]].map(([t, y]) => { const x2 = y > 120 ? 230 : 276; return text(t, 146, y, 6, 'l') + rule(146 + t.length * 3.15 + 3, x2, y + 1.5); }).join('') + text('Ква! Так держать!', 186, 163, 8), false);
const setka = (kol, y0, hh, ryady) => { const [x1, x2] = [kol[0][0], kol.at(-1)[0] + kol.at(-1)[2]]; return `<rect x="${x1}" y="${y0 - 10}" width="${x2 - x1}" height="10" fill="#dff3da"/>` + kol.map(([x, t, w]) => text(t, x + w / 2, f(y0 - 3.2), 4.6)).join('') + ryady.map((t, i) => (t ? text(t, x1 + 4, f(y0 + hh * i + hh / 2 + 1.9), 5, 'b l') : '')).join('') + `<path d="M${x1} ${y0 - 10}H${x2}V${y0 + hh * ryady.length}H${x1}Z${kol.slice(1).map(([x]) => `M${x} ${y0 - 10}V${y0 + hh * ryady.length}`).join('')}${ryady.map((_, i) => `M${x1} ${y0 + i * hh}H${x2}`).join('')}" fill="none" stroke="#555" stroke-width=".4"/>`; };
const vopros = (t, y, x) => text(t, 14, y, 5, 'l') + rule(x, 196, y + 1.5);
export const opyt = () => sheet(P, text('Опыт: какая лягушка прыгает дальше', 105, 22, 9) + vopros('Имя и класс:', 36, 44) + text('Сложите лягушек из листов разного размера и из плотной бумаги. Нажимайте одинаково,', 105, 48, 4.2, 's') + text('с одной линии. Каждой лягушке три прыжка, пишите сантиметры.', 105, 54, 4.2, 's')
  + vopros('Я думаю, дальше прыгнет:', 67, 77) + vopros('потому что:', 80, 42) + setka([[14, 'Лягушка', 62], [76, '1-й', 28], [104, '2-й', 28], [132, '3-й', 28], [160, 'Лучший', 36]], 104, 14, ['Из А4, целый лист', 'Из А5, половина', 'Из А6, четверть', 'Из плотной бумаги', 'Без пружинки', ''])
  + vopros('Дальше всех прыгнула:', 203, 68) + vopros('Зачем лягушке пружинка из бумаги:', 218, 96) + rule(14, 196, 233) + text('Вывод:', 14, 247, 5, 'b l') + rule(33, 196, 248.5) + rule(14, 196, 262) + rule(14, 196, 275.5));

/* ---------- Картинки ---------- */
export const kartLyagushki = (id, m) => `<rect width="100" height="100" fill="${m === C ? '#dff1f9' : '#fff'}"/>${m === C ? '<path d="M50 50L92 33A46 46 0 1 1 80 16Z" fill="#c4e8c6"/>' : ''}${vid(id, m, { pole: 78 })}`;
export const kartLyagushonka = (m) => `<rect width="100" height="100" fill="${m === C ? '#dff1f9' : '#fff'}"/>${vidFigurki('lyagushonok', m)}`;
export const kartChetyre = (m) => `<rect width="100" height="100" fill="${m === C ? '#fff6da' : '#fff'}"/>` + [1, 2, 3, 4].map((n, i) => V(vid(`nomer-${n}`, m), 2 + (i % 2) * 48, 2 + Math.floor(i / 2) * 47, 49)).join('');
const vKartu = (s, m, stoya) => `<rect width="100" height="100" fill="${m === C ? '#eaf6ee' : '#fff'}"/>` + (stoya ? s.replace(/<svg class="sheet" width="[^"]+" height="[^"]+"/, '<svg x="17" y="3" width="66" height="94"') : `<rect x="3" y="16" width="94" height="66.500" fill="#fff" stroke="#9aa7b3" stroke-width=".5"/>` + s.replace(/<svg class="sheet" width="[^"]+" height="[^"]+"/, '<svg x="3" y="16" width="94" height="66.5"'));
export const kartDiplom = (q, m) => vKartu(diplom(q, m), m);
export const kartBoloto = (m) => vKartu(boloto(m), m, true);
export const kartMerka = (m) => vKartu(merka(m), m);
export const scena = () => {
  const lya = (id, x, y, w, u = 0) => `<g transform="translate(${x + w / 2} ${y + w / 2}) rotate(${u})">${V(vid(id), -w / 2, -w / 2, w)}</g>`; const duga = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="2 11" stroke-linecap="round"/>`;
  const bol = (x, y, r, u, c) => `<g transform="translate(${x} ${y}) scale(1 .82)">${list(0, 0, r, u, C, c)}</g>`;
  return `<rect width="540" height="360" fill="#a9dcee"/><path d="${Array.from({ length: 46 }, (_, i) => `M${(i * 83) % 530} ${14 + ((i * 59) % 340)}q7 -6 14 0t14 0`).join('')}" fill="none" stroke="#8acce4" stroke-width="2.400" stroke-linecap="round"/>`
    + bol(104, 108, 92, 330, '#7cc67e') + bol(286, 92, 78, 200, '#8fd08a') + bol(452, 122, 84, 250, '#7cc67e') + bol(168, 270, 88, 60, '#8fd08a') + bol(390, 280, 92, 140, '#7cc67e')
    + `<g transform="translate(24 214) scale(1.700)">${kamysh(0, 0, 52, C)}</g><g transform="translate(520 352) scale(1.900)">${kamysh(0, 0, 50, C)}</g>` + kuvshinka(276, 200, 26, C) + kuvshinka(516, 40, 20, C) + kuvshinka(60, 336, 22, C)
    + duga('M150 60Q220 -10 262 40') + duga('M330 60Q400 10 430 62') + duga('M230 240Q300 170 352 232')
    + lya('zelyonaya', 34, 34, 144, -8) + lya('drevolaz', 226, 26, 126, 10) + lya('tomat', 384, 50, 138, -6) + lya('tsarevna', 98, 196, 146, 6) + lya('polosataya', 318, 204, 148, -8);
};
