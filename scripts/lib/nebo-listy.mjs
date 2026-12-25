// Листы страницы «Солнечная система»: плакаты, схема, карточки, модели из бумаги, задания.
import { chislo, nebo, naMeste, NEBO, PLANETY, stroki, zvezdy } from '../../site/js/engine/planety.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { karandash, listok, stol } from './stol.mjs';
import { L, P, rule, sheet, text } from './listy.mjs';

const T = '#0d1a3f';
const f1 = (v) => Number(v.toFixed(2));
const cvetom = (c) => ` style="fill:${c}"`;
/** Надпись на подложке цвета листа: пунктир орбит под ней не просвечивает. */
const naFone = (t, x, y, size, cls, c, fon) => { const w = shirina(t, size, cls === 'b') + 2; return `<rect x="${f1(x - w / 2)}" y="${f1(y - size * 0.82)}" width="${f1(w)}" height="${f1(size * 1.12)}" fill="${fon}"/>${text(t, x, y, size, cls, cvetom(c))}`; };
/** Строки не длиннее n знаков, по целым словам. */
const vStroki = (t, n) => t.split(' ').reduce((a, s) => { const p = a.at(-1); if (p && `${p} ${s}`.length <= n) a[a.length - 1] = `${p} ${s}`; else a.push(s); return a; }, []);
const abzac = (t, x, y, size, n, cls = 'l', shag = 1.35, extra = '') => vStroki(t, n).map((s, i) => text(s, x, f1(y + i * size * shag), size, cls, extra)).join('');
const zvezda4 = (x, y, r, c, kontur) => `<path d="M${x} ${y - r}Q${f1(x + r * 0.14)} ${f1(y - r * 0.14)} ${x + r} ${y}Q${f1(x + r * 0.14)} ${f1(y + r * 0.14)} ${x} ${y + r}Q${f1(x - r * 0.14)} ${f1(y + r * 0.14)} ${x - r} ${y}Q${f1(x - r * 0.14)} ${f1(y - r * 0.14)} ${x} ${y - r}Z" fill="${kontur ? '#fff' : c}"${kontur ? ' stroke="#222" stroke-width=".5"' : ''}/>`;

/* ---------- Плакат ---------- */
const [CX, CY] = [-55, 112];
// [радиус орбиты, угол, радиус шара]
const NA_PLAKATE = { merkuriy: [100, -17, 4.2], venera: [117, 20, 7], zemlya: [138, -15, 7.6], mars: [162, 15, 5.6], yupiter: [199, -10, 22], saturn: [249, 11.5, 15], uran: [292, -10, 11], neptun: [326, 8, 10.500] };
const KOROTKO = { merkuriy: 'самый маленький', venera: 'самая жаркая', zemlya: 'наш дом', mars: 'красный от ржавчины', yupiter: 'самый большой', saturn: 'с кольцами', uran: 'катится на боку', neptun: 'самый далёкий' };
const mesto = (id) => { const [R, u, r] = NA_PLAKATE[id]; const a = (u * Math.PI) / 180; return [f1(CX + R * Math.cos(a)), f1(CY + R * Math.sin(a)), r, R]; };
/** Небо целиком: vid — noch, den, kontur; tela — krugi (пустые кружки), nichego или как у vid; ostalnoe — чего нет на шагах рисунка. */
export function nebosvod(vid = 'noch', { imena = true, zagolovok = '', orbity = true, tela = 'da', k = 1 } = {}) {
  const [noch, kontur] = [vid === 'noch', vid === 'kontur'];
  const fon = noch ? T : '#fff'; const slova = noch ? '#fff' : '#222'; const tiho = noch ? '#b9c6ee' : '#666';
  const dugi = PLANETY.map((p) => { const R = NA_PLAKATE[p.id][0]; return `M${f1(CX + R)} ${CY}m${-2 * R} 0a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0`; }).join('');
  const solnce = kontur
    ? `<circle cx="${CX}" cy="${CY}" r="70" fill="#fff" stroke="#222" stroke-width="1"/><path d="${Array.from({ length: 9 }, (_, i) => { const a = ((i - 4) * 11 * Math.PI) / 180; const m = (r, b) => `${f1(CX + r * Math.cos(b))} ${f1(CY + r * Math.sin(b))}`; return `M${m(71, a - 0.05)}L${m(79, a)}L${m(71, a + 0.05)}`; }).join('')}" fill="none" stroke="#222" stroke-width=".8" stroke-linejoin="round"/>`
    : `<circle cx="${CX}" cy="${CY}" r="77" fill="#ffb01f" opacity="${noch ? 0.28 : 0.3}"/><circle cx="${CX}" cy="${CY}" r="70" fill="#ffc933"/><circle cx="${CX}" cy="${CY}" r="63" fill="#ffd95c"/><circle cx="0" cy="80" r="4" fill="#ffb01f"/><circle cx="-4" cy="142" r="5.500" fill="#ffb01f"/>`;
  const planety = tela === 'nichego' ? '' : PLANETY.map((p, i) => {
    const [x, y, r0] = mesto(p.id); const r = r0 * k;
    const niz = p.id === 'saturn' ? y + 23.500 : p.id === 'uran' ? y + 24.500 : y + r + 7;
    return (tela === 'krugi' ? `<circle cx="${x}" cy="${y}" r="${f1(r)}" fill="#fff" stroke="#222" stroke-width="1"/>` : naMeste(p.id, x, y, r, { kontur })) + (imena ? naFone(`${i + 1}. ${p.n}`, x, f1(niz), 5.4, 'b', slova, fon) + naFone(KOROTKO[p.id], x, f1(niz + 5), 3.7, '', tiho, fon) : '');
  }).join('');
  const mimo = PLANETY.map((p) => { const [x, y, r] = mesto(p.id); return [x, y + r * 0.5, r + 16]; }).concat([[CX, CY, 84]], zagolovok ? [100, 130, 165, 200, 230].map((x) => [x, 20, 12]) : []);
  return `<svg width="297" height="210" viewBox="0 0 297 210" style="overflow:hidden"><rect width="297" height="210" fill="${fon}"/>${noch ? zvezdy(297, 210, 150, { mimo }) : ''}${orbity ? `<path d="${dugi}" fill="none" stroke="${noch ? '#5f74b8' : kontur ? '#999' : '#a9b7dd'}" stroke-width="${0.4 * k}" stroke-dasharray="1.600 1.400"/>` : ''}${solnce}${planety}${imena ? text('Солнце', 10.300, 112, 5.400, 'b', ' style="fill:#7a4a00" transform="rotate(-90 10.300 112)"') : ''}${zagolovok ? naFone(zagolovok, 165, 27, 14.500, 'b', slova, fon) + naFone('Размеры и расстояния на плакате условные', 118, 199, 3.400, '', tiho, fon) + text('книжкой.рф', 277, 199, 3, '', cvetom(tiho)) : ''}</svg>`;
}
export const plakat = (vid) => sheet(L, nebosvod(vid, { zagolovok: 'Солнечная система' }), false);

/* ---------- Схема строения ---------- */
const NA_SHEME = { merkuriy: [37, 3.4], venera: [51, 5.6], zemlya: [67, 6], mars: [82, 4.4], yupiter: [131, 18], saturn: [177, 10.500], uran: [217, 9], neptun: [241, 9] };
const poyas = (x1, x2, y1, y2, n, zerno) => { let s = zerno; const sl = () => (s = (s * 16807) % 2147483647) / 2147483647; return `<path d="${Array.from({ length: n }, () => { const [x, y, r] = [x1 + sl() * (x2 - x1), y1 + sl() * (y2 - y1), 0.4 + sl() * 0.8]; return `M${f1(x - r)} ${f1(y)}l${f1(r * 0.7)} ${f1(-r)}l${f1(r * 1.1)} ${f1(r * 0.3)}l${f1(r * 0.3)} ${f1(r * 0.9)}l${f1(-r)} ${f1(r * 0.8)}Z`; }).join('')}" fill="#9c8b78"/>`; };
export function shema(sPodpisyami = true) {
  const y = 92; const nomera = [];
  const skobka = (x1, x2, yy, n, t) => `<path d="M${x1} ${yy + 4}V${yy}H${x2}V${yy + 4}" fill="none" stroke="#222" stroke-width=".5"/>${sPodpisyami ? text(t, (x1 + x2) / 2, yy - 3, 5, 'b') : metka(n, (x1 + x2) / 2, yy - 5.5)}`;
  const metka = (n, x, yy) => { nomera.push(n); return `<circle cx="${x}" cy="${yy}" r="3.600" fill="#fff" stroke="#222" stroke-width=".4"/>${text(n, x, yy + 1.700, 4.800)}`; };
  const vynos = (x, ot, do_, t, n, dop = '') => `<path d="M${x} ${ot}V${do_ - 5}" stroke="#888" stroke-width=".3"/>${sPodpisyami ? text(t, x, do_, 4.600, 'b') + (dop ? text(dop, x, do_ + 4.600, 3.300, 's') : '') : metka(n, x, do_ - 1.500)}`;
  const tela = Object.entries(NA_SHEME).map(([id, [x, r]], i) => naMeste(id, x, y, r) + vynos(x, y + (id === 'saturn' ? 13 : id === 'uran' ? 16 : r + 1.5), [128, 136, 128, 136, 128, 128, 128, 136][i], nebo(id).n, i + 2)).join('');
  const spisok = ['Солнце', ...PLANETY.map((p) => p.n), 'Каменные планеты (земная группа)', 'Главный пояс астероидов', 'Планеты-гиганты', 'Пояс Койпера', 'Плутон, карликовая планета'];
  const n = { gruppa: 10, asteroidy: 11, giganty: 12, koyper: 13, pluton: 14 };
  const risunok = `<circle cx="-40" cy="${y}" r="70" fill="#ffb01f" opacity=".3"/><circle cx="-40" cy="${y}" r="65" fill="#ffc933"/><path d="M25 ${y}H290" stroke="#c9d2ea" stroke-width=".5"/>${poyas(93, 103, 58, 122, 90, 11)}${poyas(256, 286, 58, 122, 190, 29)}${tela}${naMeste('pluton', 271, y, 3)}${sPodpisyami ? text('Солнце', 11.500, y + 1.500, 4.600, 'b', ` transform="rotate(-90 11.500 ${y})"`) : metka(1, 14, y)}${sPodpisyami ? text('Пояс', 98, 48, 4.600) + text('астероидов', 98, 53.5, 4.600) : metka(n.asteroidy, 98, 51)}${skobka(31, 84, 50, n.gruppa, 'Каменные планеты')}${skobka(113, 251, 50, n.giganty, 'Планеты-гиганты')}${vynos(271, y + 3.500, 128, 'Плутон', n.pluton)}${sPodpisyami ? text('Пояс', 271, 48, 4.600) + text('Койпера', 271, 53.5, 4.600) : metka(n.koyper, 271, 51)}`;
  const nizhe = sPodpisyami
    ? [['Каменные планеты', 'маленькие и твёрдые, спутников мало или нет', 14], ['Планеты-гиганты', 'из газа и льда, у каждой кольца и много спутников', 108], ['Пояс Койпера', 'ледяные тела за Нептуном, среди них Плутон', 202]].map(([a, b, x]) => text(a, x, 157, 5.8, 'b l') + abzac(b, x, 165, 4.8, 34)).join('') + abzac('Порядок верный, а размеры и расстояния условные: в одном масштабе планеты превратились бы в точки.', 14, 189, 3.8, 130, 'l s')
    : spisok.map((_, i) => { const [k, r] = [Math.floor(i / 5), i % 5]; const [x, yy] = [16 + k * 90, 153 + r * 10]; return text(`${i + 1}.`, x, yy, 4.600, 'b l') + rule(x + 9, x + 82, yy + 1); }).join('');
  return sheet(L, text(sPodpisyami ? 'Строение Солнечной системы' : 'Подпиши части Солнечной системы', 148.5, 25, 10.500) + risunok + nizhe);
}
export const otvetySkhemy = ['Солнце', ...PLANETY.map((p) => p.n), 'каменные планеты', 'пояс астероидов', 'планеты-гиганты', 'пояс Койпера', 'Плутон'];

/* ---------- Кто больше ---------- */
export function ktoBolshe() {
  const k = 60 / nebo('yupiter').d; // мм на километр
  const r = (id) => (nebo(id).d * k) / 2;
  const est = [['yupiter', 46, 96, 134, '11 земель поперёк'], ['saturn', 146, 96, 134, 'почти 9½ земель'], ['uran', 222, 84, 111, '4 земли'], ['neptun', 263, 84, 111, 'почти 4 земли']];
  const melkie = [['zemlya', 214, 'Земля'], ['venera', 236, 'Венера'], ['mars', 257, 'Марс'], ['merkuriy', 278, 'Меркурий']];
  const R = (nebo('solnce').d * k) / 2;
  return sheet(L, `${text('Кто больше?', 148.5, 24, 12)}${text('Все планеты и Солнце в одном масштабе', 148.5, 33, 5, 's')}<circle cx="148.500" cy="${f1(166 + R)}" r="${f1(R)}" fill="#ffc933"/>${est.map(([id, x, y, yt, t]) => naMeste(id, x, y, r(id)) + text(nebo(id).n, x, yt, 6) + text(t, x, yt + 6, 4, 's')).join('')}${melkie.map(([id, x, n]) => naMeste(id, x, 138, r(id)) + text(n, x, 148, 4.400)).join('')}${text('Солнце: виден только верхний край, поперёк него 109 земель', 148.5, 184, 5.400, 'b', cvetom('#7a4a00'))}`, false).replace('</svg>', `${text('книжкой.рф', 277, 200, 3, '', cvetom('#7a4a00'))}</svg>`);
}

/* ---------- Карточки ---------- */
const bolshoy = (t) => t[0].toUpperCase() + t.slice(1);
const nomer = (p) => { const i = PLANETY.indexOf(p); return i < 0 ? '' : `${i + 1}-я от Солнца`; };
export function kartochka(p) {
  const r = p.id === 'saturn' ? 34 : p.id === 'uran' ? 40 : p.id === 'solnce' ? 46 : 50;
  const [y, fakt] = [186, vStroki(p.fakt, 52)];
  return sheet(P, `<rect x="12" y="12" width="186" height="118" rx="7" fill="#e6edfb"/>${zvezda4(28, 34, 6, '#ffd34d')}${zvezda4(182, 28, 4.500, '#ffd34d')}${zvezda4(176, 112, 6, '#ffd34d')}${zvezda4(32, 104, 4, '#ffd34d')}${naMeste(p.id, 105, 71, r)}${text(p.n, 105, 153, 19)}${text([bolshoy(p.chto), nomer(p)].filter(Boolean).join(', '), 105, 165, 7, '', cvetom('#555'))}${stroki(p).map(([a, b], i) => text(a, 18, y + i * 12, 6, 'b l') + text(b, 66, y + i * 12, 6, 'l') + rule(18, 192, y + 4 + i * 12)).join('')}${fakt.map((s, i) => text(s, 105, 264 + i * 8.500, 6.200, 'b', cvetom('#b30062'))).join('')}`);
}
export function raskraska(p) {
  const r = p.id === 'saturn' ? 41 : p.id === 'uran' ? 54 : p.id === 'solnce' ? 74 : 86;
  return sheet(P, `${text(p.n, 105, 42, 26, 'hollow')}${zvezda4(24, 66, 7, '', true)}${zvezda4(188, 60, 5, '', true)}${zvezda4(186, 250, 7, '', true)}${zvezda4(26, 246, 5, '', true)}${naMeste(p.id, 105, 158, r, { kontur: true })}${text(bolshoy(p.chto), 105, 272, 9, '')}`);
}
/** Двенадцать карточек для игры: по шесть на листе. */
export function malye() {
  const [w, h] = [93, 88];
  const mal = (p, x, y) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#fff" stroke="#9aa6c8" stroke-width=".5"/><rect x="${x + 2.5}" y="${y + 2.5}" width="${w - 5}" height="50" rx="3" fill="#e6edfb"/>${naMeste(p.id, x + w / 2, y + 27.5, p.id === 'saturn' ? 17 : p.id === 'uran' ? 13.5 : 20)}${text(p.n, x + w / 2, y + 62.500, 9)}${abzac(p.fakt, x + w / 2, y + 69.500, 4.400, 40, '', 1.22)}`;
  const mesta = [0, 1, 2].flatMap((r) => [0, 1].map((k) => [10 + k * (w + 4), 11 + r * (h + 3)]));
  const poryadok = ([x, y]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#fff" stroke="#9aa6c8" stroke-width=".5"/>${text('Планеты по порядку', x + w / 2, y + 12, 7)}${PLANETY.map((p, i) => text(`${i + 1}. ${p.n}`, x + (i < 4 ? 10 : 50), y + 25 + (i % 4) * 9, 6, 'l')).join('')}${abzac('Мама Взяла Зонт: Мы Юркнули Следом, Укрылись Ненадолго', x + w / 2, y + 66, 4.800, 32, 'b', 1.35, cvetom('#b30062'))}`;
  return [0, 6].map((s) => sheet(P, mesta.map((m, i) => (NEBO[s + i] ? mal(NEBO[s + i], ...m) : poryadok(m))).join('')));
}

/* ---------- Модель с крутящимися планетами ---------- */
export const RUCHKI = { merkuriy: [21.5, 4.6], venera: [30, 5.6], zemlya: [38.5, 6], mars: [47, 5], yupiter: [60, 12], saturn: [73, 8.5], uran: [82, 7], neptun: [90, 7] };
const dyrka = (x, y) => `<circle cx="${x}" cy="${y}" r="1.600" fill="#fff" stroke="#222" stroke-width=".35"/><path d="M${x - 0.8} ${y}h1.600M${x} ${y - 0.8}v1.600" stroke="#222" stroke-width=".25"/>`;
/** Полоска с планетой: ось в точке 0, 0, планета справа. */
export function ruchka(id, kontur, { x = 0, y = 0, ug = 0, podpis = true } = {}) {
  const [R, r] = RUCHKI[id];
  const vynos = id === 'saturn' ? 0 : r; // у Сатурна полоска доходит до шара под кольцами
  return `<g transform="translate(${x} ${y}) rotate(${ug})"><path d="M0-4.500H${R}V4.500H0A4.500 4.500 0 0 1 0-4.500Z" fill="${kontur ? '#fff' : '#eef2fc'}" stroke="#222" stroke-width=".4"/>${podpis ? text(nebo(id).n, (R - vynos + 3) / 2, 1.300, R < 25 ? 2.900 : 3.800, 'b') : ''}${naMeste(id, R, 0, r, { kontur })}${dyrka(0, 0)}</g>`;
}
/** Круг с орбитами — основание модели. */
export const osnovanie = (x, y, kontur, imena = true) => `<circle cx="${x}" cy="${y}" r="97" fill="${kontur ? '#fff' : T}" stroke="#222" stroke-width=".5"/>${kontur ? '' : `<g transform="translate(${x - 97} ${y - 97})">${zvezdy(194, 194, 90, { zerno: 23, mimo: [[0, 0, 62], [194, 0, 62], [0, 194, 62], [194, 194, 62]] })}</g>`}${Object.values(RUCHKI).map(([R]) => `<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="${kontur ? '#888' : '#7f93d6'}" stroke-width=".45"/>`).join('')}${imena ? Object.entries(RUCHKI).map(([id, [R]]) => text(nebo(id).n, x, y - R + 1, 2.900, 'b', ` style="fill:${kontur ? '#222' : '#fff'};stroke:${kontur ? '#fff' : T};stroke-width:1.400;paint-order:stroke"`)).join('') : ''}`;
export function model(kontur) {
  const o = { kontur };
  return [
    sheet(P, `${text('Модель Солнечной системы', 105, 22, 10)}${osnovanie(105, 137, kontur)}${dyrka(105, 137)}${['1. Вырежьте круг по краю и приклейте на картон.', '2. Вырежьте Солнце и полоски со второго листа. Солнце режьте по пунктиру.', '3. Проколите середину круга и крестики на полосках.'].map((s, i) => text(s, 14, 250 + i * 8, 5, 'l')).join('')}`),
    sheet(P, `${text('Планеты на полосках', 105, 22, 10)}${ruchka('neptun', kontur, { x: 18, y: 40 })}${ruchka('mars', kontur, { x: 138, y: 40 })}${ruchka('uran', kontur, { x: 18, y: 64 })}${ruchka('zemlya', kontur, { x: 138, y: 64 })}${ruchka('saturn', kontur, { x: 18, y: 91 })}${ruchka('venera', kontur, { x: 138, y: 91 })}${ruchka('yupiter', kontur, { x: 18, y: 121 })}${ruchka('merkuriy', kontur, { x: 138, y: 121 })}<g transform="translate(42 164)"><circle r="19.500" class="cut"/>${naMeste('solnce', 0, 0, 14.500, o)}${dyrka(0, 0)}</g>${text('Как собрать', 74, 150, 6.500, 'b l')}${[
      '1. Сложите полоски стопкой: внизу Нептун, над ним Уран, Сатурн, Юпитер, Марс, Земля, Венера, Меркурий. Сверху Солнце.',
      '2. Соедините стопку с кругом одной кнопкой-гвоздиком с усиками. Подойдёт и проволочка с бусиной или нитка с узелками.',
      '3. Не затягивайте, чтобы полоски крутились.',
    ].reduce(([t, y], s) => { const str = vStroki(s, 54); return [t + str.map((q, i) => text(q, 74, f1(y + i * 6), 4.500, 'l')).join(''), y + str.length * 6 + 2]; }, ['', 158])[0]}${text('Кто быстрее', 18, 214, 6.500, 'b l')}${abzac('Пока Земля делает один круг, Меркурий делает четыре, Венера полтора, а Марс только половину. Юпитер за это время пройдёт двенадцатую часть круга. Сатурну на круг нужно 29 лет, Урану 84 года, Нептуну 165 лет.', 18, 223, 4.6, 82)}`),
  ];
}

/* ---------- Подвеска ---------- */
export function podveska(kontur) {
  const para = (id, r, y, x1, x2) => [[x1, ''], [x2, ' scale(-1 1)']].map(([x, z]) => `<g transform="translate(${x} ${y})${z}">${naMeste(id, 0, 0, r, { kontur })}</g>`).join('') + text(nebo(id).n, (x1 + x2) / 2, y + (id === 'solnce' ? 1.5 : 1.5), id === 'solnce' || id === 'yupiter' ? 5.500 : 4.200);
  const kak = (y) => text('Как собрать', 18, y, 6.500, 'b l') + abzac('Каждая планета напечатана дважды: лицо и оборот. Вырежьте обе половинки, положите между ними нитку и склейте. Нитки привяжите к палочке или к кругу из картона: Солнце посередине, дальше планеты по порядку.', 18, y + 8.5, 4.6, 82);
  return [
    sheet(P, `${text('Солнечная система на нитках', 105, 22, 10)}${para('solnce', 29, 76, 52, 158)}${para('yupiter', 30, 158, 52, 158)}${para('zemlya', 11, 216, 32, 82)}${para('venera', 10.500, 216, 128, 178)}${kak(247)}`),
    sheet(P, `${text('Солнечная система на нитках', 105, 22, 10)}${para('saturn', 18, 62, 56, 154)}<g>${para('uran', 17, 124, 44, 166)}</g>${para('neptun', 17, 176, 44, 166)}${para('mars', 8, 222, 32, 82)}${para('merkuriy', 7, 222, 128, 178)}${para('luna', 5, 252, 36, 78)}${para('pluton', 4, 252, 132, 174)}`),
  ];
}

/* ---------- Планеты в одном масштабе ---------- */
export const METRY = [['Меркурий', 57.9, '5,8 м'], ['Венера', 108.2, '11 м'], ['Земля', 149.6, '15 м'], ['Марс', 228, '23 м'], ['Юпитер', 778.5, '78 м'], ['Сатурн', 1432, '143 м'], ['Уран', 2867, '287 м'], ['Нептун', 4515, '452 м']];
export function masshtab() {
  const r = (id) => nebo(id).d / 2000;
  const melk = [['zemlya', 186], ['venera', 210], ['mars', 231], ['merkuriy', 250], ['luna', 266], ['pluton', 281]];
  const m = (v) => (v >= 1000 ? `${String(Math.round(v / 100) / 10).replace('.', ',')} км` : `${Math.round(v)} м`);
  return [
    sheet(L, `${text('Планеты в одном масштабе', 226, 24, 9)}${text('1 миллиметр на листе = 1000 километров', 226, 32, 4.600, 's')}${naMeste('yupiter', 84, 103, r('yupiter'))}${text('Юпитер, 143 мм', 84, 184, 6)}${naMeste('uran', 192, 86, r('uran'))}${text('Уран, 51 мм', 192, 136, 5)}${naMeste('neptun', 252, 86, r('neptun'))}${text('Нептун, 50 мм', 252, 136, 5)}${melk.map(([id, x], i) => naMeste(id, x, 157, r(id)) + text(nebo(id).n, x, i % 2 ? 176 : 170, 4)).join('')}`),
    sheet(L, `${text('Сатурн в том же масштабе', 148.5, 24, 9)}${text('шар 120 миллиметров, кольца 273', 148.5, 32, 4.600, 's')}${naMeste('saturn', 148.5, 112, r('saturn'))}${text('Рядом с Сатурном Земля выглядит так:', 20, 192, 4.600, 'l')}${naMeste('zemlya', 116, 190, r('zemlya'))}`),
    sheet(L, `${text('А на каком расстоянии их повесить?', 148.5, 25, 10)}${abzac('Слева: планеты с этих листов. Солнце тогда было бы шаром выше пятиклассника, 1 метр 39 сантиметров. Справа: масштаб для двора, где Солнце размером с грейпфрут, 14 сантиметров.', 148.5, 36, 4.6, 110, 's')}${['Планета', 'С этих листов', 'Во дворе', 'Какой там будет планета'].map((t, i) => text(t, [30, 88, 142, 190][i], 62, 5.400, 'b l')).join('')}${rule(28, 270, 65.5)}${METRY.map(([n, a, dvor], i) => [n, m(a), dvor, ['точка от карандаша, 0,5 мм', 'маковое зёрнышко, 1 мм', 'маковое зёрнышко, 1 мм', 'песчинка, меньше 1 мм', 'маленькая вишня, 14 мм', 'крупная смородина, 12 мм', 'горошина, 5 мм', 'горошина, 5 мм'][i]].map((t, k) => text(t, [30, 88, 142, 190][k], 74 + i * 11.500, 5.200, k ? 'l' : 'b l')).join('') + rule(28, 270, 77.5 + i * 11.500)).join('')}${abzac('Ближайшая звезда на этих листах оказалась бы в 40 тысячах километров: это как обойти всю Землю по экватору.', 148.5, 178, 4.8, 90, 'b')}`),
  ];
}

/* ---------- Задания ---------- */
const VRAZBROS = ['saturn', 'mars', 'uran', 'merkuriy', 'yupiter', 'venera', 'neptun', 'zemlya'];
export function poPoryadku() {
  const mesta = PLANETY.map((_, i) => [38 + (i % 4) * 45, 74 + Math.floor(i / 4) * 52]);
  return sheet(P, `${text('Расставь планеты по порядку', 105, 24, 10)}${text('Вырежи планеты внизу и приклей на свои места. Первая ближе всех к Солнцу.', 105, 33, 4.8, 's')}<circle cx="-22" cy="98" r="34" fill="#ffc933"/>${mesta.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="17" fill="#fff" stroke="#8b96b8" stroke-width=".5" stroke-dasharray="1.800 1.500"/>${text(i + 1, x, y + 4, 12, 'b', cvetom('#d5dbea'))}${rule(x - 18, x + 18, y + 27)}`).join('')}<path class="cut" d="M10 172H200"/>${VRAZBROS.map((id, i) => { const [x, y] = [32 + (i % 4) * 48.500, 201 + Math.floor(i / 4) * 45]; return naMeste(id, x, y, { saturn: 9.500, uran: 11, merkuriy: 10, mars: 11, yupiter: 16.500, neptun: 13, venera: 13, zemlya: 13 }[id]) + text(nebo(id).n, x, y + 23.500, 5); }).join('')}`);
}
const PODSKAZKI = [['yupiter', 'Самая большая планета'], ['zemlya', 'Здесь живём мы'], ['saturn', 'У неё самые заметные кольца'], ['merkuriy', 'Самая близкая к Солнцу'], ['mars', 'Красная от ржавчины'], ['neptun', 'Самая далёкая от Солнца'], ['venera', 'Самая жаркая'], ['uran', 'Катится, лёжа на боку']];
export function soedini(otvet = false) {
  const y = (i) => 52 + i * 28;
  const linii = PLANETY.map((p, i) => { const j = PODSKAZKI.findIndex(([id]) => id === p.id); return `<path d="M79 ${y(i)}L108 ${y(j)}" stroke="#e5007d" stroke-width="1"/>`; }).join('');
  return sheet(P, `${text(otvet ? 'Соедини планету с подсказкой: ответы' : 'Соедини планету с подсказкой', 105, 26, otvet ? 8.500 : 10)}${otvet ? linii : ''}${PLANETY.map((p, i) => naMeste(p.id, 32, y(i), p.id === 'saturn' ? 6 : p.id === 'uran' ? 7 : 10) + text(p.n, 47, y(i) + 1.8, 5.4, 'b l') + `<circle cx="79" cy="${y(i)}" r="1.300" fill="#222"/>`).join('')}${PODSKAZKI.map(([, t], i) => `<circle cx="108" cy="${y(i)}" r="1.300" fill="#222"/><rect x="113" y="${y(i) - 8}" width="84" height="16" rx="3" fill="#f1f4fc"/>${text(t, 118, y(i) + 1.8, 5.2, 'l')}`).join('')}`);
}
export const pasport = () => sheet(P, `${text('Паспорт планеты', 105, 28, 13)}<rect x="14" y="40" width="84" height="84" rx="4" fill="#fff" stroke="#222" stroke-width=".6"/>${text('Рисунок планеты', 56, 84, 5, 's')}${['Название', 'Какая по счёту от Солнца', 'Каменная или гигант'].map((t, i) => text(t, 106, 47 + i * 27, 5, 'b l') + rule(106, 196, 60 + i * 27)).join('')}${['Поперечник', 'Расстояние до Солнца', 'Сутки', 'Год', 'Спутники', 'Температура', 'Почему так названа'].map((t, i) => text(t, 14, 140 + i * 13, 5, 'b l') + rule(76, 196, 141.5 + i * 13)).join('')}${text('Чем удивляет', 14, 233, 5, 'b l')}${[244, 255].map((y) => rule(14, 196, y)).join('')}${text('Подготовил(а)', 14, 270, 5, 'b l')}${rule(52, 150, 271.5)}`);
export function tablica() {
  const st = [16, 58, 100, 146, 188, 232];
  const god = { merkuriy: '88 суток', venera: '225 суток', zemlya: '365 суток', mars: '687 суток', yupiter: '12 лет', saturn: '29 лет', uran: '84 года', neptun: '165 лет' };
  const sutki = { merkuriy: '176 суток', venera: '117 суток', zemlya: '24 часа', mars: '24 ч 40 мин', yupiter: '9 ч 56 мин', saturn: '10 ч 40 мин', uran: '17 часов', neptun: '16 часов' };
  const luny = { merkuriy: 'нет', venera: 'нет', zemlya: '1', mars: '2', yupiter: 'больше 100', saturn: 'больше 280', uran: 'больше 25', neptun: '16' };
  return sheet(L, `${text('Планеты Солнечной системы в числах', 148.5, 25, 10)}${['Планета', 'Поперечник, км', 'От Солнца, млн км', 'Год', 'День и ночь', 'Спутники'].map((t, i) => text(t, st[i] + (i ? 0 : 14), 41, 4.8, 'b l')).join('')}${rule(14, 283, 45)}${PLANETY.map((p, i) => { const y = 55 + i * 16; return naMeste(p.id, 21, y - 1.6, p.id === 'saturn' ? 3.300 : p.id === 'uran' ? 4 : 5.600) + [p.n, chislo(p.d), chislo(p.a), god[p.id], sutki[p.id], luny[p.id]].map((t, k) => text(t, st[k] + (k ? 0 : 14), y, 5.2, k ? 'l' : 'b l')).join('') + rule(14, 283, y + 6.5); }).join('')}${text('День и ночь: от одного рассвета до другого, в земных часах и сутках. Числа округлены.', 16, 196, 3.8, 'l s')}`);
}

/* ---------- Всё вместе ---------- */
/** id, название листа, подпись карточки, раздел, листы, раскраска рядом. */
export const LISTY = [
  { id: 'plakat', n: 'Плакат «Солнечная система»', t: 'Плакат цветной', r: 'plakat', alt: 'тёмное небо, Солнце слева и восемь планет по порядку с подписями', listy: () => [plakat('noch')] },
  { id: 'plakat-svetlyy', n: 'Плакат «Солнечная система», белый фон', t: 'Плакат на белом: меньше краски', r: 'plakat', alt: 'белый фон, Солнце слева и восемь планет по порядку', listy: () => [plakat('den')] },
  { id: 'plakat-raskraska', n: 'Раскраска «Солнечная система»', t: 'Плакат-раскраска', r: 'plakat', alt: 'контурные планеты с подписями по порядку от Солнца', listy: () => [plakat('kontur')] },
  { id: 'shema', n: 'Строение Солнечной системы, схема', t: 'Схема: строение системы', r: 'plakat', alt: 'каменные планеты, пояс астероидов, планеты-гиганты и пояс Койпера', listy: () => [shema(true)] },
  { id: 'shema-podpisat', n: 'Строение Солнечной системы, подписать самому', t: 'Схема: подписать самому', r: 'plakat', alt: 'та же схема с номерами и пустыми строками', listy: () => [shema(false)] },
  { id: 'kto-bolshe', n: 'Кто больше: планеты в одном масштабе', t: 'Кто больше: размеры планет', r: 'plakat', alt: 'Юпитер, Сатурн, Уран, Нептун и четыре маленькие планеты над краем Солнца', listy: () => [ktoBolshe()] },
  { id: 'tablica', n: 'Планеты в числах, таблица', t: 'Таблица: планеты в числах', r: 'plakat', alt: 'размер, расстояние, год, сутки и спутники восьми планет', listy: () => [tablica()] },
  ...NEBO.map((p) => ({ id: `planeta-${p.id}`, n: `${p.n}, карточка`, t: `${p.n}: ${p.chto}`, r: 'kartochki', alt: `крупный рисунок и числа, ${p.chto}`, listy: () => [kartochka(p)], raskraska: () => [raskraska(p)] })),
  { id: 'malye-kartochki', n: 'Маленькие карточки планет для игры', t: '12 карточек для игры', r: 'igra', alt: 'по шесть карточек на листе: рисунок, название и факт', listy: malye },
  { id: 'model', n: 'Модель Солнечной системы, цветная', t: 'Модель крутится, цветная', r: 'model', alt: 'круг с орбитами и полоски с планетами', listy: () => model(false) },
  { id: 'model-raskraska', n: 'Модель Солнечной системы, раскрасить', t: 'Модель крутится, раскрасить', r: 'model', alt: 'контурный круг с орбитами и полоски с планетами', listy: () => model(true) },
  { id: 'podveska', n: 'Планеты на нитках, цветные', t: 'Планеты на нитках, цветные', r: 'model', alt: 'Солнце, планеты и их обороты для склеивания', listy: () => podveska(false) },
  { id: 'podveska-raskraska', n: 'Планеты на нитках, раскрасить', t: 'Планеты на нитках, раскрасить', r: 'model', alt: 'контурные Солнце и планеты с оборотами', listy: () => podveska(true) },
  { id: 'masshtab', n: 'Планеты в масштабе 1 миллиметр к 1000 километров', t: 'В масштабе: 1 мм = 1000 км', r: 'plakat', alt: 'огромный Юпитер, Уран, Нептун и крошечная Земля', listy: masshtab },
  { id: 'rasstav-po-poryadku', n: 'Расставь планеты по порядку', t: 'Вырежи и расставь по порядку', r: 'igra', alt: 'восемь пустых мест от Солнца и планеты для вырезания', listy: () => [poPoryadku()] },
  { id: 'soedini-podskazku', n: 'Соедини планету с подсказкой', t: 'Соедини с подсказкой', r: 'igra', alt: 'слева планеты, справа подсказки', listy: () => [soedini(), soedini(true)] },
  { id: 'pasport-planety', n: 'Паспорт планеты, бланк', t: 'Паспорт планеты: бланк', r: 'igra', alt: 'место для рисунка и строки о планете', listy: () => [pasport()] },
];

/* ---------- Картинки страницы ---------- */
const kartinka = (vnutri, fon = '#fff') => `<svg width="640" height="480" viewBox="0 0 160 120"><rect width="160" height="120" fill="${fon}"/>${vnutri}</svg>`;
const vPole = (o) => kartinka(`<g transform="translate(-4 0) scale(.571)">${nebosvod(o.vid, { imena: false, k: 1.35, ...o })}</g>`);
/** Готовая модель: круг радиусом r с планетами на полосках. */
export const sobrannaya = (x, y, r) => `<g transform="translate(${x} ${y}) scale(${f1(r / 97)})">${osnovanie(0, 0, false, false)}${[['neptun', 28], ['uran', 118], ['saturn', 205], ['yupiter', -38], ['mars', 160], ['zemlya', 72], ['venera', -100], ['merkuriy', 250]].map(([id, ug]) => ruchka(id, false, { ug, podpis: false })).join('')}${naMeste('solnce', 0, 0, 11)}${dyrka(0, 0)}</g>`;
const nitka = (x, y1, y2) => `<path d="M${x} ${y1}V${y2}" stroke="#8a6b3f" stroke-width=".6"/>`;
const STOPKA = ['merkuriy', 'venera', 'zemlya', 'mars', 'yupiter', 'saturn', 'uran', 'neptun'];
const NA_NITKAH = [['merkuriy', 2.6, 30], ['venera', 3.8, 44], ['zemlya', 4, 28], ['mars', 3.2, 46], ['solnce', 12, 40], ['yupiter', 8.5, 34], ['saturn', 5.5, 62], ['uran', 5, 34], ['neptun', 5, 54]];
export const SHAGI = {
  risuem: [
    ['Положите лист широкой стороной. Слева проведите дугу: это край Солнца. Целиком оно не нужно, планетам нужно место.', 'дуга Солнца у левого края', () => vPole({ vid: 'kontur', orbity: false, tela: 'nichego' })],
    ['От Солнца проведите восемь дуг пунктиром. Первые четыре рядом, остальные реже.', 'восемь дуг-орбит', () => vPole({ vid: 'kontur', tela: 'nichego' })],
    ['На каждой дуге нарисуйте по кружку: четыре маленьких, два больших, два средних. Ставьте то выше, то ниже, тогда войдут подписи.', 'восемь кружков на орбитах', () => vPole({ vid: 'kontur', tela: 'krugi' })],
    ['Добавьте приметы: материки Земле, полосы и пятно Юпитеру, кольца Сатурну.', 'планеты с полосами, кольцами и пятнами', () => vPole({ vid: 'kontur' })],
    ['Раскрасьте. Меркурий серый, Венера жёлтая, Земля синяя с зелёным, Марс красный, Юпитер полосатый, Уран голубой, Нептун синий.', 'раскрашенные планеты', () => vPole({ vid: 'den' })],
    ['Закрасьте небо тёмно-синим, обходя планеты. Подпишите их белым карандашом или ручкой с белыми чернилами.', 'тёмное небо со звёздами и подписями', () => vPole({ vid: 'noch', imena: true, k: 1 })],
  ],
  model: [
    ['Вырежьте круг, приклейте на картон. Вырежьте полоски с планетами и Солнце.', 'круг с орбитами и вырезанные полоски', () => kartinka(`<g transform="translate(44 62) scale(.42)">${osnovanie(0, 0, false, false)}${dyrka(0, 0)}</g>${['neptun', 'uran', 'saturn', 'yupiter', 'mars'].map((id, i) => `<g transform="translate(94 ${[14, 30, 50, 73, 95][i]}) scale(.6)">${ruchka(id, false)}</g>`).join('')}`, '#f3e9d6')],
    ['Проколите середину круга и крестик на каждой полоске кончиком карандаша. Дырочки пусть делает взрослый. Подложите ластик, чтобы не поцарапать стол.', 'карандаш прокалывает крестик на полоске', () => kartinka(`<rect x="26" y="70" width="34" height="18" rx="3" fill="#e58ba0"/><g transform="translate(43 68) scale(1.150)">${ruchka('neptun', false)}</g><g transform="translate(43 68) rotate(-58) translate(-1 0) scale(-.8 .8) translate(-106 -4.500)">${karandash(0, 0, 0, '#3b7dc4')}</g>`, '#f3e9d6')],
    ['Соберите стопку. Нептун внизу, Меркурий вверху, на самом верху Солнце.', 'полоски одна над другой, Нептун снизу, Меркурий и Солнце сверху', () => kartinka(`<path d="M34 8V114" stroke="#222" stroke-width=".5" stroke-dasharray="2 1.500"/><g transform="translate(34 12) scale(.5)">${naMeste('solnce', 0, 0, 13)}</g>${STOPKA.map((id, i) => `<g transform="translate(34 ${[25, 34, 44, 54, 67, 82, 95, 108][i]}) scale(.96)">${ruchka(id, false)}</g>`).join('')}`, '#f3e9d6')],
    ['Скрепите всё кнопкой-гвоздиком и разогните усики с обратной стороны. Планеты должны крутиться легко.', 'готовая модель с планетами на полосках', () => kartinka(sobrannaya(80, 60, 55), '#f3e9d6')],
  ],
  nitki: [
    ['Вырежьте лицо и оборот. Положите между ними нитку.', 'две половинки Сатурна и нитка между ними', () => kartinka(`${nitka(80, 0, 96)}${naMeste('saturn', 42, 58, 15)}<g transform="translate(118 58) scale(-1 1)">${naMeste('saturn', 0, 0, 15)}</g>`, '#e6edfb')],
    ['Намажьте клеем до самого края и прижмите книгой минут на десять.', 'склеенный Сатурн на нитке', () => kartinka(`${nitka(80, 0, 62)}${naMeste('saturn', 80, 66, 26)}`, '#e6edfb')],
    ['Привяжите нитки к палочке или плечикам. Солнце посередине, планеты по сторонам на разной высоте.', 'Солнце и планеты висят на палочке', () => kartinka(`<path d="M80 2V14" stroke="#8a6b3f" stroke-width=".8"/>${NA_NITKAH.map(([id, r, y], i) => { const x = [12, 24, 37, 50, 74, 100, 121, 139, 151][i]; return nitka(x, 15, y + 30) + naMeste(id, x, y + 30, r); }).join('')}<rect x="6" y="12.500" width="150" height="4" rx="2" fill="#c08a4c"/>`, '#e6edfb')],
  ],
};
export const svgGlavnaya = () => stol(`${listok(168, 160, 296, 209, -4, `<g transform="translate(-148 -104.500) scale(.9966)">${nebosvod('noch', { zagolovok: 'Солнечная система' })}</g>`)}${listok(446, 116, 142, 201, 5, `<g transform="translate(-71 -100.500) scale(.6762)">${kartochka(nebo('saturn')).replace(/<svg[^>]*>|<\/svg>/g, '')}</g>`)}<circle cx="357" cy="271" r="81" fill="#5b4a33" opacity=".25"/>${sobrannaya(353, 267, 80)}${karandash(40, 316, -8, '#3b7dc4', 96)}${karandash(170, 322, 5, '#e2574c', 70)}`);
export const svgKarty = () => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="${T}"/>${zvezdy(120, 120, 46, { zerno: 31, mimo: [[-8, 128, 60], [84, 36, 26], [35, 38, 14], [93, 88, 17]] })}<circle cx="-8" cy="128" r="58" fill="#ffb01f" opacity=".3"/><circle cx="-8" cy="128" r="50" fill="#ffc933"/><path d="M-8 45A83 83 0 0 1 75 128M-8 12A116 116 0 0 1 108 128" fill="none" stroke="#5f74b8" stroke-width=".7" stroke-dasharray="2.500 2"/>${naMeste('zemlya', 33, 50, 12)}${naMeste('saturn', 80, 34, 16)}${naMeste('mars', 65, 88, 7)}${naMeste('yupiter', 97, 90, 17)}</svg>`;
