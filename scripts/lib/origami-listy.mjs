// Листы страницы «Оригами»: квадрат с мордочкой и мини-схемой, шаблоны с линиями сгиба, шесть мордочек на листе, туловища, фоны, картинки.
import { P, L, sheet, text } from './listy.mjs';
import { cv, o } from './ukrasheniya.mjs';
import { kartinka, liniiSgiba, vmestit } from './skladki.mjs';
import { A, ST, TY, YOLKI, ZAK, figurka, kvadratIzA4, naKvadrate } from './origami.mjs';
import { FIGURKI, ZAKLADKI, mod, okras, okrasTyulpana, okrasYolki, okrasZakladki, vid, vidZakladki } from './origami-okraski.mjs';

const f = (n) => String(Number(n.toFixed(2)));
const C = 'cvet';
const V = (inner, x, y, w) => `<svg x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(w)}" viewBox="0 0 100 100">${inner}</svg>`;

/** Схемы: имя, цвета бумаги на картинках, первая фигурка, последний шаг. */
export const SHEMY = {
  sobaka: { name: 'Собака', cvet: ['#d98a4a', '#fff4e8'], itog: 'Нарисуйте глаза и нос. Собака готова' },
  kotik: { name: 'Кошка', cvet: ['#f7a64a', '#fff3e2'], itog: 'Нарисуйте мордочку и усы. Кошка готова' },
  zayac: { name: 'Заяц', cvet: ['#ccd3db', '#f5f7f9'], itog: 'Нарисуйте глаза, нос и усы. Заяц готов' },
  lisa: { name: 'Лиса', cvet: ['#f58435', '#fff1e6'], itog: 'Нарисуйте глаза, нос и белые щёки. Лиса готова' },
  mishka: { name: 'Медведь', cvet: ['#b98055', '#fbeedd'], itog: 'Нарисуйте глаза и нос. Медведь готов' },
  pingvin: { name: 'Пингвин', cvet: ['#6f86a5', '#ffffff'], itog: 'Нарисуйте глаза и клюв. Пингвин готов' },
  ryba: { name: 'Рыбка', cvet: ['#5fb0e8', '#e6f4fd'], itog: 'Нарисуйте глаз и полоски. Рыбка готова' },
  kit: { name: 'Кит', cvet: ['#4f9fdc', '#e6f3fc'], itog: 'Нарисуйте глаз и рот. Кит готов' },
  babochka: { name: 'Бабочка', cvet: ['#f583ae', '#fff0f5'], itog: 'Нарисуйте узор на крыльях. Бабочка готова' },
  lebed: { name: 'Лебедь', cvet: ['#ffffff', '#dfeaf3'], itog: 'Потяните шею вверх, потом голову вперёд и прижмите. Лебедь готов' },
  tyulpan: { name: 'Тюльпан', cvet: ['#ee4b62', '#fdeaee'], itog: 'Потяните внутренний слой в сторону: это лист. Приклейте цветок к стеблю' },
  yolka: { name: 'Ёлка', cvet: ['#5cb878', '#e9f7ee'], itog: 'Наденьте один треугольник на другой, самый большой внизу, и склейте' },
  zakladka: { name: 'Закладка-уголок', cvet: ['#7ccf6b', '#ffffff'], itog: 'Готово. Наденьте уголок на страницу' },
  stakanchik: { name: 'Стаканчик', cvet: ['#5bbfc9', '#ecf9fa'], itog: 'Раскройте сверху. Стаканчик готов' },
};
/** Как получить квадрат из А4. */
export const KVADRAT = kvadratIzA4();
const PERVAYA = { stakanchik: 'stakanchik-goroshek' };
const naEkrane = (id, m) => (id === 'zakladka' ? vidZakladki('monstr', m) : vid(PERVAYA[id] ?? id, m));
const STEBEL = ['#6cc073', '#eaf7ec'];
/** Все шаги схемы вместе с последней картинкой, где фигурка уже с лицом. */
export const shagi = (id) => {
  const s = [...mod(id).shagi];
  if (id === 'tyulpan') { const st = mod('stebel'); const k0 = vmestit(st.shagi[0].st, { pole: 78 }).k; s.push(...st.shagi.map((q) => ({ st: q.st, sgiby: [], tekst: q.tekst, svoya: (m) => kartinka(q, { m, cvet: STEBEL, k0 }) }))); }
  return [...s, { st: mod(id).st, sgiby: [], tekst: SHEMY[id].itog, svoya: (m) => naEkrane(id, m === 'chb' ? 'chb' : C) }];
};
/** Для памятки и картинок шагов: то же, что модель. */
export const shema = (id) => ({ shagi: shagi(id) });
/** Цвет бумаги в мини-схеме — как у самой фигурки; у чёрных и белых линии бы пропали, им цвет схемы. */
const svoyCvet = (id, { fon, vn }) => { const y = [1, 3, 5].reduce((s, i) => s + parseInt(fon.slice(i, i + 2), 16), 0) / 3; return y < 100 || y > 225 ? SHEMY[id].cvet : [fon, vn ?? '#ffffff']; };
const malenkie = (id, m, cvet = SHEMY[id].cvet) => { const s = shagi(id); const k0 = vmestit(s[0].st, { pole: 78 }).k; return s.map((q) => kartinka(q, { cvet, m: m === C ? C : 'chb', k0 })); };

/* ---------- Квадрат на листе ---------- */
const uglom = (id) => !['ryba', 'babochka', 'yolka'].includes(id);
/** Матрица: место на модели → место на листе. x, y — левый верхний угол квадрата стороной a. zerk — печатаем сторону, которая потом ляжет вниз. */
const mesto = (id, a, x, y, zerk, k = 1) => { const s = zerk ? -k : k; if (uglom(id)) { const h = Math.SQRT1_2; return [s * h, s * h, -k * h, k * h, x + (a * k) / 2, y + (a * k) / 2]; } return [s, 0, 0, k, zerk ? x + a * k : x, y]; };
const tochka = ([a, b, c, d, e, g], [x, y]) => [a * x + c * y + e, b * x + d * y + g];
export const linii = (md, M, { zerk, tonko }) => {
  const vse = liniiSgiba(md).map((q) => ({ ...q, ot: q.ot !== zerk, a: tochka(M, q.a), b: tochka(M, q.b) })); const d = (ot) => vse.filter((q) => q.ot === ot).map((q) => `M${q.a.map(f).join(' ')}L${q.b.map(f).join(' ')}`).join('');
  return { vse, svg: tonko ? `<g opacity=".45"><path d="${d(false)}" fill="none" stroke="#222" stroke-width=".25" stroke-dasharray="2.500 1.800"/><path d="${d(true)}" fill="none" stroke="#222" stroke-width=".25" stroke-dasharray="3 1.200 .6 1.200"/></g>` : `<path d="${d(false)}" fill="none" stroke="#e0354a" stroke-width=".6" stroke-dasharray="3 2"/><path d="${d(true)}" fill="none" stroke="#2f6fb5" stroke-width=".6" stroke-dasharray="4 1.500 .8 1.500"/>` };
};
const kontur = (x, y, a, c = '#222') => `<path d="M${f(x)} ${f(y)}h${f(a)}v${f(a)}h${f(-a)}Z" fill="none" stroke="${c}" stroke-width=".5"/>`;
/** Квадрат с рисунком: сторона, которая потом окажется снаружи. */
const kvadrat = (id, md, okr, a, x, y, m, k = 1) => { const M = mesto(id, a, x, y, true, k); return `<rect x="${f(x)}" y="${f(y)}" width="${f(a * k)}" height="${f(a * k)}" fill="${okr.fon}"/><g transform="matrix(${M.map((v) => v.toFixed(5)).join(' ')})">${naKvadrate(md.st, okr)}</g>${linii(md, M, { zerk: true, tonko: true }).svg}${kontur(x, y, a * k)}`; };
/** Как повернуть вырезанный квадрат перед тем, как перевернуть. */
const kakDerzhat = (id, md, okr, a, m) => { const u = uglom(id); const k = (u ? 70 / Math.SQRT2 : 62) / a; const M = u ? [-k, 0, 0, k, 50, 42] : [-k, 0, 0, k, 50 + (a * k) / 2, 42 - (a * k) / 2]; const h = 35; const d = u ? `M50 ${42 - h}L${50 + h} 42L50 ${42 + h}L${50 - h} 42Z` : `M19 11H81V73H19Z`;
  return `<path d="${d}" fill="${okr.fon}"/><g transform="matrix(${M.map((v) => v.toFixed(5)).join(' ')})">${naKvadrate(md.st, okr)}</g><path d="${d}" fill="none" stroke="#222" stroke-width=".9"/><path d="M34 82Q50 91 64 83" fill="none" stroke="${m === C ? '#2f6fb5' : '#222'}" stroke-width="1.500" stroke-linecap="round"/><path d="M68 80.500L64.800 86.600L62 81.400Z" fill="${m === C ? '#2f6fb5' : '#222'}"/>`; };
const okoshko = (inner, x, y, w, n) => `<path d="M${f(x)} ${f(y)}h${f(w)}v${f(w)}h${f(-w)}Z" fill="#fff" stroke="#999" stroke-width=".3"/>${V(inner, x, y, w)}${n === undefined ? '' : `<circle cx="${f(x + 2.6)}" cy="${f(y + 2.6)}" r="2.600" fill="#e0254a"/><text class="b" x="${f(x + 2.6)}" y="${f(y + 3.8)}" font-size="3.400" style="fill:#fff">${n}</text>`}`;
/** Полоска мини-схемы: сначала «как держать», потом шаги с номерами. */
const poloska = (kart, x, y, shir, vys, zazor = 3) => { const n = kart.length; let luch = [1, 0]; for (let kol = 1; kol <= n; kol++) { const r = Math.ceil(n / kol); const w = Math.min((shir - zazor * (kol - 1)) / kol, (vys - zazor * (r - 1)) / r); if (w > luch[1]) luch = [kol, w]; } const [kol, w] = luch; const x0 = x + (shir - kol * w - (kol - 1) * zazor) / 2; return kart.map((s, i) => okoshko(s, x0 + (i % kol) * (w + zazor), y + Math.floor(i / kol) * (w + zazor), w, i || undefined)).join(''); };
const PODSKAZKA = 'Вырежьте квадрат, поверните, как на первой картинке, и переверните рисунком вниз. Дальше по номерам.';

export const listFigurki = (id, m) => {
  const q = FIGURKI[id]; const md = mod(q.shema); const okr = okras(id, m);
  return sheet(P, kvadrat(q.shema, md, okr, A, 10, 9, m) + text(q.name, 105, 208.5, 7) + text(PODSKAZKA, 105, 214, 3.7, 's') + poloska([kakDerzhat(q.shema, md, okr, A, m), ...malenkie(q.shema, m, svoyCvet(q.shema, q)).slice(0, -1), vid(id, m)], 12, 217, 186, 70));
};
export const listZakladok = (para, m) => sheet(P, para.map((id, i) => { const y = 9 + i * 141; const okr = okrasZakladki(id, m); const md = mod('zakladka'); return kvadrat('zakladka', md, okr, ZAK, 10, y, m) + text(ZAKLADKI[id].name, 174, y + 6, id === 'strashilka' ? 5.4 : 6) + poloska([kakDerzhat('zakladka', md, okr, ZAK, m), ...malenkie('zakladka', m, svoyCvet('zakladka', ZAKLADKI[id])).slice(0, -1), vidZakladki(id, m)], 145, y + 10, 58, 104); }).join('') + text('Вырежьте квадрат, поверните, как на первой картинке, и переверните рисунком вниз.', 105, 287.5, 3.5, 's'), false);
export const listTyulpana = (m) => {
  const okr = okrasTyulpana(m); const zel = { fon: m === C ? '#6cc073' : '#fff', vnutri: '#fff', list: [], ed: {} }; const s = malenkie('tyulpan', m); const [md, st] = [mod('tyulpan'), mod('stebel')];
  return sheet(P, kvadrat('tyulpan', md, okr, TY, 10, 9, m) + kvadrat('stebel', st, zel, ST, 10, 136, m) + text('Тюльпан', 168, 18, 8) + text('Вырежьте два квадрата.', 168, 26, 3.7, 's') + text('Складывайте рисунком вниз.', 168, 31, 3.7, 's') + poloska([kakDerzhat('tyulpan', md, okr, TY, m), ...s.slice(0, 2)], 136, 36, 64, 92) + s.slice(2).map((k, i) => okoshko(k, 165, 136 + i * 30, 27.5, i + 3)).join(''));
};
export const listYolki = (m) => {
  const md = mod('yolka'); const [a, b, c] = YOLKI; const s = malenkie('yolka', m);
  return sheet(P, [[a, 10, 9], [b, 10, 133], [c, 116, 133]].map(([r, x, y], n) => kvadrat('yolka', md, okrasYolki(m, n), a, x, y, m, r / a)).join('') + text('Ёлка из трёх', 167, 18, 7.6) + text('квадратов', 167, 27, 7.6) + poloska([kakDerzhat('yolka', md, okrasYolki(m, 0), a, m), ...s.slice(0, 3)], 136, 32, 64, 97) + okoshko(s[3], 116, 217, 39, 4) + okoshko(s[4], 158, 217, 39, 5) + text('Вырежьте три квадрата. Каждый сложите', 63, 243, 3.9, 's') + text('рисунком наружу и склейте ёлку.', 63, 248.5, 3.9, 's'));
};
/** Шесть мордочек сразу: квадраты по 9 сантиметров. */
export const NABORY6 = { domashnie: { name: 'Шесть мордочек, первый набор', kto: 'Собака, кошка, заяц, лиса, медведь, пингвин', list: ['sobaka', 'kotik', 'zayac', 'lisa', 'mishka', 'pingvin'] }, dikie: { name: 'Шесть мордочек, второй набор', kto: 'Тигр, панда, волк, поросёнок, коала, сова', list: ['tigr', 'panda', 'volk', 'porosyonok', 'koala', 'sova'] } };
export const list6 = (n, m) => sheet(P, NABORY6[n].list.map((id, i) => kvadrat(FIGURKI[id].shema, mod(FIGURKI[id].shema), okras(id, m), A, 12 + (i % 2) * 96, 8 + Math.floor(i / 2) * 93, m, 90 / A)).join('') + text('Вырежьте квадраты и складывайте рисунком вниз. Схемы на странице книжкой.рф', 105, 291, 3.4, 's'), false);

/* ---------- Шаблон с линиями и номерами ---------- */
export const nomera = (vse, x, y, a, zanyato = [], vys = a) => {
  const kr = [...zanyato]; const dl = (q) => Math.hypot(q.a[0] - q.b[0], q.a[1] - q.b[1]); const r = [];
  for (const [n, list] of Object.entries(Object.groupBy(vse, (q) => q.n))) {
    const dlin = Math.max(...list.map(dl)); const t = list.filter((q) => dl(q) > dlin * 0.5).flatMap((q) => Array.from({ length: 17 }, (_, i) => 0.1 + i * 0.05).map((k) => [q.a[0] + (q.b[0] - q.a[0]) * k, q.a[1] + (q.b[1] - q.a[1]) * k])).filter(([u, v]) => u > x + 6 && u < x + a - 6 && v > y + 6 && v < y + vys - 6);
    const svoboda = ([u, v]) => Math.min(30, ...kr.map((c) => Math.hypot(c[0] - u, c[1] - v))); const luch = t.toSorted((p, q) => svoboda(q) - svoboda(p))[0]; if (luch) { kr.push(luch); r.push([...luch, n]); }
  }
  return r.map(([u, v, n]) => `<circle cx="${f(u)}" cy="${f(v)}" r="3.800" fill="#fff" ${o(0.4)}/>` + text(n, f(u), f(v + 1.8), 5)).join('');
};
const sLiniyami = (id, md, a, x, y, k = 1, sdvig = 0) => { const { vse, svg } = linii(md, mesto(id, a, x, y, false, k), { zerk: false }); return svg + nomera(vse.map((q) => ({ ...q, n: q.n + sdvig })), x, y, a * k) + kontur(x, y, a * k); };
export const legenda = (x, y, stolbik) => [['#e0354a', '3 2', 'согнуть к себе'], ['#2f6fb5', '4 1.500 .8 1.500', 'согнуть от себя']].map(([c, d, t], i) => { const [u, v] = stolbik ? [x, y + i * 6] : [x + i * 48, y]; return `<path d="M${u} ${v}h14" stroke="${c}" stroke-width=".8" stroke-dasharray="${d}"/>` + text(t, u + 16, f(v + 1.3), 4, 'l'); }).join('');
export const shablon = (id) => {
  const s = malenkie(id, C);
  if (id === 'tyulpan') return sheet(P, sLiniyami('tyulpan', mod('tyulpan'), TY, 10, 9) + sLiniyami('stebel', mod('stebel'), ST, 10, 136, 1, 2) + text('Тюльпан', 168, 18, 8) + text('Линии держите к себе.', 168, 26, 3.7, 's') + ryad(s.slice(0, 2), 136, 32, 64, 78) + legenda(143, 119, true) + s.slice(2).map((k, i) => okoshko(k, 165, 136 + i * 30, 27.5, i + 3)).join(''));
  if (id === 'yolka') { const [a, b, c] = YOLKI; return sheet(P, [[a, 10, 9], [b, 10, 133], [c, 116, 133]].map(([r, x, y]) => sLiniyami('yolka', mod('yolka'), a, x, y, r / a)).join('') + text('Ёлка из трёх', 167, 18, 7.6) + text('квадратов', 167, 27, 7.6) + ryad(s.slice(0, 3), 136, 32, 64, 97) + okoshko(s[3], 116, 217, 39, 4) + okoshko(s[4], 158, 217, 39, 5) + legenda(14, 246)); }
  const a = id === 'zakladka' ? ZAK : A; const x = (210 - a) / 2; const y1 = 9 + a;
  return sheet(P, sLiniyami(id, mod(id), a, x, 9) + text(SHEMY[id].name, 105, y1 + 9, 7) + legenda(56, y1 + 14.5) + ryad(s, 12, y1 + 18.5, 186, 287 - y1 - 18.5));
};
/** Мини-схема без «как держать»: все шаги с первого номера. */
export const ryad = (kart, x, y, shir, vys, nachalo = 1) => { const n = kart.length; let luch = [1, 0]; for (let kol = 1; kol <= n; kol++) { const r = Math.ceil(n / kol); const w = Math.min((shir - 3 * (kol - 1)) / kol, (vys - 3 * (r - 1)) / r); if (w > luch[1]) luch = [kol, w]; } const [kol, w] = luch; const x0 = x + (shir - kol * w - (kol - 1) * 3) / 2; return kart.map((s, i) => okoshko(s, x0 + (i % kol) * (w + 3), y + Math.floor(i / kol) * (w + 3), w, i + nachalo)).join(''); };

/* ---------- Туловища: голову складываем, остальное печатаем ---------- */
const TELA = {
  sobaka: { pech: '#fff4e8', hvost: (c, m) => `<path d="M150 236Q186 226 184 190Q182 178 172 182Q168 206 144 214Z" fill="${cv(m, c)}" ${o(1)}/>` },
  kotik: { pech: '#fff3e2', hvost: (c, m) => `<path d="M146 246Q196 246 190 200Q186 172 170 180Q160 188 172 200Q176 224 142 226Z" fill="${cv(m, c)}" ${o(1)}/>` },
  tigr: { pech: '#ffffff', polosy: CHERNYE(), hvost: (c, m) => `<path d="M146 246Q196 246 190 200Q186 172 170 180Q160 188 172 200Q176 224 142 226Z" fill="${cv(m, c)}" ${o(1)}/><path d="M190 200Q186 172 170 180Q160 188 170 197Q180 192 190 200Z" fill="${cv(m, '#2b2f36')}" ${o(1)}/>` },
  mishka: { pech: '#e2b98d', hvost: () => '' }, panda: { pech: '#ffffff', lapy: '#33383f', hvost: () => '' },
  lisa: { pech: '#ffffff', lapy: '#4a3a35', hvost: (c, m) => `<path d="M142 250Q204 256 198 206Q194 170 176 158Q180 186 160 204Q144 220 140 236Z" fill="${cv(m, c)}" ${o(1)}/><path d="M196.500 192Q191 168 176 158Q179 172 174 186Q180 182 184 190Q190 184 196.500 192Z" fill="${cv(m, '#fff')}" ${o(1)}/>` },
  volk: { pech: '#eef1f4', lapy: '#6b7682', hvost: (c, m) => `<path d="M142 250Q200 256 196 208Q192 176 176 164Q180 190 160 206Q144 220 140 236Z" fill="${cv(m, c)}" ${o(1)}/>` },
  zayac: { pech: '#ffffff', hvost: (c, m) => `<circle cx="158" cy="240" r="13" fill="${cv(m, '#fff')}" ${o(1)}/>` },
};
function CHERNYE() { return ['M67 136L84 143L63 149Z', 'M143 136L126 143L147 149Z', 'M55 220L74 226L56 233Z', 'M155 220L136 226L154 233Z']; }
export const TULOVISHCHA = Object.keys(TELA);
/** Где на листе нулевая точка схемы, чтобы подбородок лёг на плечи. */
const SHEYA = { sobaka: 54, kotik: 128, mishka: 128, lisa: 136, zayac: 154 };
export const tulovishche = (id, m) => {
  const { pech, lapy, hvost, polosy } = TELA[id]; const q = FIGURKI[id]; const c = q.fon; const lp = lapy ?? c; const st = mod(q.shema).st; const k = Math.SQRT1_2; const [cx, cy] = [105, SHEYA[q.shema]]; const chasti = st.map((s) => `M${s.p.map(([x, y]) => `${f(cx + x * k)} ${f(cy + y * k)}`).join('L')}Z`);
  const telo = 'M105 112Q142 112 150 160Q160 206 152 240Q146 262 105 262Q64 262 58 240Q50 206 60 160Q68 112 105 112Z';
  return sheet(P, hvost(c, m) + `<path d="${telo}" fill="${cv(m, id === 'panda' ? '#fff' : c)}" ${o(1.1)}/>` + (polosy ? `<g fill="${cv(m, '#2b2f36')}" ${m === C ? '' : o(0.8)}>${polosy.map((d) => `<path d="${d}"/>`).join('')}</g>` : '') + `<path d="M105 146Q132 148 134 190Q136 238 105 242Q74 238 76 190Q78 148 105 146Z" fill="${cv(m, pech)}" ${o(0.9)}/>`
    + [-1, 1].map((s) => { const X = (v) => f(105 + s * v); return `<path d="M${X(12)} 262Q${X(8)} 240 ${X(34)} 240Q${X(64)} 240 ${X(62)} 256Q${X(62)} 268 ${X(36)} 268Q${X(16)} 268 ${X(12)} 262Z" fill="${cv(m, lp)}" ${o(1)}/><path d="M${X(28)} 268V260M${X(40)} 268V260" ${o(0.8)} fill="none"/><path d="M${X(44)} 160Q${X(62)} 176 ${X(48)} 206Q${X(40)} 220 ${X(28)} 212Q${X(20)} 206 ${X(28)} 192Q${X(34)} 180 ${X(32)} 166Z" fill="${cv(m, lp)}" ${o(1)}/>`; }).join('')
    + `<g class="golova"><g fill="none" stroke="#8a949c" stroke-width="1.200" stroke-dasharray="3 2.500">${chasti.map((d) => `<path d="${d}"/>`).join('')}</g><g fill="#fff" stroke="#fff" stroke-width=".2">${chasti.map((d) => `<path d="${d}"/>`).join('')}</g></g>` + text('голова', 105, f(cy + ({ sobaka: 36, zayac: -46 }[q.shema] ?? -28)), 8, 's') + text(`${q.name}: приклейте голову из бумаги`, 105, 279, 5.4) + text('Лист с головой печатайте в размере «2 на листе», тогда она ляжет точно по пунктиру.', 105, 286, 3.5, 's'), false);
};
export const kartTulovishcha = (id, m) => { const q = FIGURKI[id]; const s = tulovishche(id, m).replace(/<svg class="sheet" width="[^"]+" height="[^"]+" viewBox="[^"]+"/, '<svg x="8" y="-2" width="84" height="104" viewBox="22 14 168 260"').replace(/<text.*?<\/text>/g, '').replace('<rect width="210" height="297" fill="#fff"/>', '').replace(/<g class="golova">.*?<\/g><\/g>/, ''); const st = mod(q.shema).st; const k = Math.SQRT1_2 * 0.4; const cy = SHEYA[q.shema]; const o1 = okras(id, m); const { k: kk } = vmestit(st, { pole: 100 }); const [x1, y1, x2, y2] = kray2(st);
  return `<rect width="100" height="100" fill="${m === C ? '#eaf6ee' : '#fff'}"/>${s}<g transform="translate(${f(8 + (105 - 22 + ((x1 + x2) / 2) * Math.SQRT1_2) * 0.4 + 8.4)} ${f(-2 + (cy - 14 + ((y1 + y2) / 2) * Math.SQRT1_2) * 0.4)}) scale(${f((k / kk) * 1)}) translate(-50 -50)">${figurka(st, o1, { pole: 100, m, lw: 1.4 })}</g>`; };
const kray2 = (st) => { const v = st.flatMap((q) => q.p); return [Math.min(...v.map((q) => q[0])), Math.min(...v.map((q) => q[1])), Math.max(...v.map((q) => q[0])), Math.max(...v.map((q) => q[1]))]; };

/* ---------- Фоны для аппликации ---------- */
const vodorosl = (x, y, h, c, m) => `<path d="M${x} ${y}Q${x - 10} ${f(y - h * 0.25)} ${x} ${f(y - h * 0.5)}Q${x + 9} ${f(y - h * 0.75)} ${x - 1} ${y - h}Q${x + 17} ${f(y - h * 0.72)} ${x + 8} ${f(y - h * 0.48)}Q${x - 1} ${f(y - h * 0.24)} ${x + 9} ${y}Z" fill="${cv(m, c)}" ${o(0.8)}/>`;
const cvetok = (x, y, r, c, m) => `<path d="M${x} ${y}V${f(y + r * 4)}" stroke="${m === C ? '#4fa65a' : '#222'}" stroke-width="1.200"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${f(y - r * 0.8)}" rx="${f(r * 0.52)}" ry="${f(r * 0.75)}" fill="${cv(m, c)}" ${o(0.6)} transform="rotate(${a} ${x} ${y})"/>`).join('')}<circle cx="${x}" cy="${y}" r="${f(r * 0.5)}" fill="${cv(m, '#ffd23f')}" ${o(0.6)}/>`;
export const fonMore = (m) => sheet(L, `<rect width="297" height="210" fill="${m === C ? '#c9e9f8' : '#fff'}"/>${m === C ? '<path d="M0 40Q74 26 148 40T297 40V210H0Z" fill="#a9dbf2"/><path d="M0 96Q74 82 148 96T297 96V210H0Z" fill="#8ccceb"/>' : ''}<path d="M0 26q9 -8 18 0${'t18 0'.repeat(16)}" fill="none" stroke="${m === C ? '#fff' : '#222'}" stroke-width="${m === C ? 2.4 : 0.8}"/><path d="M0 176Q60 160 128 174T297 168V210H0Z" fill="${cv(m, '#f3d99a')}" ${o(0.9)}/>`
  + [[22, 186, 74, '#4fae7a'], [38, 190, 48, '#7cc36b'], [262, 184, 82, '#4fae7a'], [244, 190, 54, '#7cc36b']].map(([x, y, h, c]) => vodorosl(x, y, h, c, m)).join('') + `<path d="M92 200Q84 178 108 176Q132 176 128 200Z" fill="${cv(m, '#b7a6d8')}" ${o(0.9)}/><path d="M122 200Q120 186 138 186Q154 188 150 200Z" fill="${cv(m, '#d0c4e6')}" ${o(0.9)}/>` + `<path d="M196 178l3.500 9l9.500 .5l-7.500 6l2.700 9.200l-8.200 -5.200l-8.200 5.200l2.700 -9.200l-7.500 -6l9.500 -.5Z" fill="${cv(m, '#ff9f3b')}" ${o(0.9)}/>` + [[70, 62, 4], [77, 50, 2.6], [212, 74, 3.6], [220, 58, 5], [214, 44, 2.6], [150, 120, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${m === C ? '#e6f6fd' : '#fff'}" ${o(0.6)}/>`).join('') + text('Приклейте рыбок и кита', 148.5, 14, 6), true);
export const fonLug = (m) => sheet(L, `<rect width="297" height="210" fill="${m === C ? '#d3ecfb' : '#fff'}"/><circle cx="262" cy="34" r="18" fill="${cv(m, '#ffd84d')}" ${o(0.9)}/>${[[58, 44, 1.3], [168, 48, 1]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-26 12a10 10 0 0 1 3 -19a15 15 0 0 1 28 -4a11 11 0 0 1 17 9a7.500 7.500 0 0 1 0 14Z" fill="#fff" ${m === C ? '' : o(0.8 / k)}/>`).join('')}<path d="M0 132Q70 104 150 126T297 118V210H0Z" fill="${cv(m, '#a8dd8f')}" ${o(0.9)}/><path d="M0 164Q90 142 180 162T297 156V210H0Z" fill="${cv(m, '#86cc70')}" ${o(0.9)}/>`
  + [[26, 160, 8, '#ff8fb0'], [62, 176, 7, '#fff'], [98, 158, 8, '#e5484d'], [204, 174, 8, '#fff'], [236, 158, 7, '#ff9f3b'], [272, 176, 8, '#b79be6'], [134, 180, 6.5, '#ffd95c'], [166, 166, 7, '#ff8fb0']].map(([x, y, r, c]) => cvetok(x, y, r, c, m)).join('') + text('Приклейте бабочек и тюльпаны', 128, 14, 6), true);

/* ---------- Картинки ---------- */
const FON = { sobaka: '#fdf1e3', kotik: '#e6f3fb', mishka: '#e8f5e4', lisa: '#e8f5e4', zayac: '#fdeef3', pingvin: '#e6f3fb', ryba: '#e3f6f3', kit: '#e9f1fb', babochka: '#eef7e2', lebed: '#dcedf8', stakanchik: '#fff6da', tyulpan: '#eaf4fc', yolka: '#e9f1fb' };
const podlozhka = (id, m) => `<rect width="100" height="100" fill="${m === C ? FON[id] : '#fff'}"/>`;
export const kartFigurki = (id, m) => podlozhka(FIGURKI[id]?.shema ?? id, m) + vid(id, m);
export const kartZakladok = ([a, b], m) => `<rect width="100" height="100" fill="${m === C ? '#fff6da' : '#fff'}"/>` + V(vidZakladki(a, m), -2, 2, 60) + V(vidZakladki(b, m), 42, 38, 60);
export const kart6 = (n, m) => `<rect width="100" height="100" fill="${m === C ? '#f4f0fa' : '#fff'}"/>` + NABORY6[n].list.map((id, i) => V(vid(id, m), 6 + (i % 2) * 46, -4 + Math.floor(i / 2) * 32, 42)).join('');
export const scena = () => `<rect width="540" height="360" fill="#f7e6c8"/>${Array.from({ length: 6 }, (_, i) => `<path d="M0 ${60 * i}H540" stroke="#ecd4ab" stroke-width="2"/>`).join('')}<path d="M0 236H540V360H0Z" fill="#bfe3f0"/><path d="M0 236q15 -10 30 0${'t30 0'.repeat(17)}" fill="none" stroke="#fff" stroke-width="4"/>`
  + [['sobaka', 4, -22, 138], ['lisa', 132, -8, 126], ['zayac', 262, -8, 122], ['kotik', 388, -20, 146], ['mishka', 0, 76, 134], ['panda', 134, 80, 128], ['tyulpan', 268, 114, 116], ['babochka', 392, 92, 138], ['kit', -2, 210, 140], ['ryba', 136, 224, 116], ['pingvin', 300, 236, 116], ['lebed', 414, 214, 122]].map(([id, x, y, w]) => V(vid(id), x, y, w)).join('');
