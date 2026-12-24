// Самолётики из бумаги по шагам. Лист А4 стоя, нос вверху, середина — x = 105. Сгибы считает skladki.mjs,
// готовый самолётик рисуется в объёме из того же листа, а раскраска ложится на лист там, где после сгибов окажутся крылья и бока.
import { liniiSgiba, model, naList, polovina, pryam, strelka } from './skladki.mjs';
import { klip } from './ukrasheniya.mjs';

const S = 105;
const f = (n) => String(Number(n.toFixed(2)));
const os = [[S, 0], [S, 297]];
const TEMN = '#2b2f36';
const rad = (g) => (g * Math.PI) / 180;
const storona = ([a, b], q) => Math.sign((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) || 1;
const put = (p) => `M${p.map((q) => q.map(f).join(' ')).join('L')}Z`;

/** Крыло: линия сгиба kr = [[от середины, y], [от середины, y]], вдоль неё e, поперёк наружу n. */
const osnova = ({ kr: [[d0, y0], [d1, y1]] }) => { const dl = Math.hypot(d1 - d0, y1 - y0); const e = [(d1 - d0) / dl, (y1 - y0) / dl]; return { d0, y0, d1, y1, dl, e, n: [e[1], -e[0]] }; };
const liniya = ({ d0, y0, d1, y1, n }, s, w = 0) => [[S + s * (d0 + n[0] * w), y0 + n[1] * w], [S + s * (d1 + n[0] * w), y1 + n[1] * w]];

/** Только те куски раскраски (левое и правое крыло, бока), что задевают этот кусочек бумаги: иначе листы тяжелеют втрое. */
const chastRaskraski = (g, list, p) => { const o = osnova(g); return list.filter(({ s, chto }) => { const a = polovina(p, os, storona(os, [S + s * 50, 100])); if (!a || !chto) return Boolean(a); const l = liniya(o, s); const vnutr = storona(l, [S - s * 500, (o.y0 + o.y1) / 2]); return polovina(a, l, chto === 'bok' ? vnutr : -vnutr); }).map((q) => q.svg).join(''); };
/** Готовый самолётик. g: st — лист перед сгибом пополам; kr; naruzhu — пополам согнули назад, рисунком наружу;
 *  konchik — загнутые края крыльев; ugol — подъём крыльев; vid — повороты. okras — раскраска из okraska(). */
export const polyot = (g, { konchik = g.konchik ?? 0, ugol = g.ugol ?? 12, vid = g.vid } = {}) => (m, [lic, izn], okras) => {
  const { st, naruzhu } = g; const { yaw = 34, tang = 34, kren = -4 } = vid ?? {}; const o = osnova(g); const { d0, y0, e, n } = o; const beta = rad(ugol);
  const maxW = Math.max(...st.flatMap((q) => q.p.map(([x, y]) => (Math.abs(x - S) - d0) * n[0] + (y - y0) * n[1]))); const lom = konchik ? maxW - konchik : Infinity;
  const v3 = ([x, y], s, chto) => {
    const d = s * (x - S); if (chto === 'bok') return [y, 0, d];
    const w = (d - d0) * n[0] + (y - y0) * n[1]; const t = (d - d0) * e[0] + (y - y0) * e[1]; const [nw, ost] = chto === 'konec' ? [lom, w - lom] : [w, 0];
    const [fd, fy] = [d0 + t * e[0], y0 + t * e[1]]; const vverh = nw * Math.sin(beta) + ost * Math.sin(1.25); const vbok = nw * Math.cos(beta) + ost * Math.cos(1.25);
    return [fy + vverh * n[1], s * vbok, fd + vverh * n[0]];
  };
  const [cy, sy, ct, sst, ck, sk] = [Math.cos(rad(yaw)), Math.sin(rad(yaw)), Math.cos(rad(tang)), Math.sin(rad(tang)), Math.cos(rad(kren)), Math.sin(rad(kren))];
  const naEkran = ([a, b, c]) => { const [b2, c2] = [b * ck - c * sk, b * sk + c * ck]; const [x, z] = [a * cy + b2 * sy, -a * sy + b2 * cy]; return [x, z * sst - c2 * ct]; };
  const chasti = []; const obratno = (list) => list.map((q) => ({ ...q, lic: !q.lic, snizu: true })).reverse();
  const verh = naruzhu ? obratno(st) : st; const bok = naruzhu ? st : obratno(st);
  const dobav = (list, s, chto) => { for (const q of list) {
    let p = polovina(q.p, os, storona(os, [S + s * 50, 100])); if (!p) continue;
    const l = liniya(o, s); const vnutr = storona(l, [S - s * 500, (o.y0 + o.y1) / 2]); p = polovina(p, l, chto === 'bok' ? vnutr : -vnutr); if (!p) continue;
    if (chto !== 'bok' && konchik) { p = polovina(p, liniya(o, s, lom), chto === 'krylo' ? vnutr : -vnutr); if (!p) continue; }
    chasti.push({ p, q, chto, s });
  } };
  // дальние части, потом ближние: сверху крылья закрывают бока, загнутые концы — поверх крыльев
  dobav(bok, -1, 'bok'); dobav(bok, 1, 'bok'); dobav(verh, -1, 'krylo'); if (konchik) dobav(verh, -1, 'konec'); dobav(verh, 1, 'krylo'); if (konchik) dobav(bok, 1, 'konec');
  const ekr = (c) => (v) => naEkran(v3(v, c.s, c.chto)); const v = chasti.flatMap((c) => c.p.map(ekr(c)));
  const [x1, x2, yy1, yy2] = [Math.min(...v.map((q) => q[0])), Math.max(...v.map((q) => q[0])), Math.min(...v.map((q) => q[1])), Math.max(...v.map((q) => q[1]))]; const k = Math.min(88 / (x2 - x1), 78 / (yy2 - yy1));
  const na = ([x, y]) => [50 + (x - (x1 + x2) / 2) * k, 50 + (y - (yy1 + yy2) / 2) * k];
  return chasti.map((c) => {
    const e2 = ekr(c); const d = put(c.p.map((q) => na(e2(q)))); let r = `<path d="${d}" fill="${c.q.lic ? (okras?.fon ?? lic) : izn}"/>`;
    if (okras && c.q.lic) { const [a, b, h] = [[0, 0], [1, 0], [0, 1]].map((q) => na(e2(q))); r += klip(d, `<g transform="matrix(${[b[0] - a[0], b[1] - a[1], h[0] - a[0], h[1] - a[1], a[0], a[1]].map((q) => q.toFixed(4)).join(' ')})">${chastRaskraski(g, okras[c.q.snizu ? 'niz' : 'verh'], c.p)}</g>`); }
    return r + (c.chto === 'bok' && m === 'cvet' ? `<path d="${d}" fill="#1d3a55" opacity=".14"/>` : '') + `<path d="${d}" fill="none" stroke="${TEMN}" stroke-width=".8" stroke-linejoin="round"/>`;
  }).join('');
};

/** Согнуть пополам, крылья, готовый: одинаковый конец у всех. */
const konec = (m, { kr, naruzhu = false, tekstPol, tekstKr, konchik, tekstKon, ugol, vid, itog }) => {
  const st = m.st; const g = { st, kr, naruzhu, konchik, ugol, vid };
  m.shag(tekstPol, { l: os, t: [200, 250], kak: naruzhu ? 'ot' : 'k' });
  // сложили: всё лежит слева от середины. Ближняя половина — та, что сверху
  const o = osnova(g); const l = liniya(o, -1); const vsego = m.st.length; const pol = st.filter((q) => polovina(q.p, os, storona(os, [naruzhu ? S - 50 : S + 50, 100]))).length;
  m.shag(tekstKr, [{ l, t: [S - 100, 290], kak: 'k', sloi: pol }, { l, t: [S - 100, 290], kak: 'ot', sloi: (_, i) => i < vsego - pol, bezStrelki: true }]);
  if (konchik) {
    const maxW = Math.max(...st.flatMap((q) => q.p.map(([x, y]) => (Math.abs(x - S) - o.d0) * o.n[0] + (y - o.y0) * o.n[1])));
    for (const s of [-1, 1]) m.sgiby.push({ st, sg: { l: liniya(o, s, maxW - konchik), kak: naruzhu ? 'ot' : 'k' }, n: m.shagi.length + 1, lic0: false });
    m.vid(tekstKon, { svoya: polyot(g, { konchik: 0 }) });
  }
  m.samolyot = g;
  return m.vid(itog, { svoya: polyot(g) });
};
const seredina = (m) => m.tuda('Согните лист вдоль пополам и разогните: это линия середины', { l: os, t: [200, 150] });
const ugly = (m, tekst = 'Согните верхние углы к середине', y = 0) => m.shag(tekst, [{ l: [[S, y], [0, S + y]], t: [1, y + 1] }, { l: [[S, y], [210, S + y]], t: [209, y + 1] }]);
const lista = () => model(pryam(210, 297));
const KRYLYA = 'Отогните крылья: одно к себе, другое назад';

/** Стрела: быстрый и прямой. */
export const strela = () => { const t = Math.tan(Math.PI / 8); const t2 = Math.tan(Math.PI / 16); return konec(ugly(seredina(lista()))
  .shag('Ещё раз согните косые края к середине', [{ l: [[S, 0], [S - 297 * t, 297]], t: [1, 120] }, { l: [[S, 0], [S + 297 * t, 297]], t: [209, 120] }]), {
  kr: [[2, 0], [2 + 297 * t2, 297]], tekstPol: 'Сложите пополам', tekstKr: KRYLYA, itog: 'Расправьте крылья. «Стрела» готова', vid: { yaw: 36, tang: 40 } }); };

/** Дальнолёт с замком: бока держит маленький треугольник. */
export const dalnolyot = () => { const q = 186; const c = [(210 + S) / 2, (S + q) / 2]; const l = [c, [c[0] + q - S, c[1] + S]]; return konec(ugly(seredina(lista()))
  .shag('Согните получившийся треугольник вниз', { l: [[0, S], [210, S]], t: [S, 5] })
  .shag('Согните верхние углы к середине, чтобы внизу выглядывал кончик', [{ l: l.map(([x, y]) => [210 - x, y]), t: [1, S + 1] }, { l, t: [209, S + 1] }])
  .shag('Согните кончик вверх: это замок, он держит углы', { l: [[0, q], [210, q]], t: [S, 208], sloi: (x) => x.p.some((v) => Math.hypot(v[0] - S, v[1] - 210) < 2) }), {
  kr: [[22, S], [22, 297]], naruzhu: true, tekstPol: 'Сложите пополам назад, чтобы замок остался снаружи', tekstKr: KRYLYA, itog: 'Расправьте крылья. «Дальнолёт» готов', vid: { yaw: 34, tang: 40 } }); };

/** Бульдог: короткий тяжёлый нос. */
export const buldog = () => { const t = Math.tan(Math.PI / 8); const m = ugly(seredina(lista())); m.perevernut('Переверните лист на другую сторону', { pole: 70 });
  m.shag('Согните косые края к середине', [{ l: [[S, 0], [S - 297 * t, 297]], t: [1, 120] }, { l: [[S, 0], [S + 297 * t, 297]], t: [209, 120] }]);
  m.shag('Согните острый нос вниз, до конца косых краёв', { l: [[0, 74], [210, 74]], t: [S, 2] });
  return konec(m, { kr: [[17, 74], [24, 297]], tekstPol: 'Сложите пополам, носом внутрь', tekstKr: KRYLYA, itog: 'Расправьте крылья. «Бульдог» готов', vid: { yaw: 34, tang: 40 } }); };

/** Ястреб: широкие крылья с загнутыми краями. */
export const yastreb = () => konec(ugly(ugly(seredina(lista()))
  .shag('Согните треугольник вниз, чуть ниже его края', { l: [[0, S + 12], [210, S + 12]], t: [S, 5] }), 'Снова согните верхние углы к середине', S + 12), {
  kr: [[16, S + 16], [26, 297]], naruzhu: true, konchik: 16, ugol: 8, tekstPol: 'Сложите пополам назад, уголками наружу', tekstKr: 'Отогните широкие крылья: одно к себе, другое назад', tekstKon: 'Расправьте крылья', itog: 'Загните края крыльев вверх. «Ястреб» готов', vid: { yaw: 34, tang: 42 } });

/** Планёр: нос из скрученного края, летит медленно. */
export const planyor = () => { const w = 25; const m = lista();
  m.shag('Согните верхний край вниз полоской в два с половиной сантиметра', { l: [[0, w], [210, w]], t: [S, 2] }, { razmery: [[[210, 0], [210, w], '2,5 см', -4]] });
  m.shag('Согните эту полоску ещё раз', { l: [[0, 2 * w], [210, 2 * w]], t: [S, w + 2] }); m.shag('И ещё два раза: нос станет тяжёлым и крепким', { l: [[0, 3 * w], [210, 3 * w]], t: [S, 2 * w + 2] }); m.tiho({ l: [[0, 4 * w], [210, 4 * w]], t: [S, 3 * w + 2] });
  return konec(m, { kr: [[24, 100], [24, 297]], naruzhu: true, konchik: 18, ugol: 6, tekstPol: 'Сложите пополам назад, полоской наружу', tekstKr: KRYLYA, tekstKon: 'Расправьте крылья', itog: 'Загните края крыльев вверх. «Планёр» готов', vid: { yaw: 34, tang: 42 } }); };

/* ---------- Кольцо ---------- */
/** Кольцелёт: крыло-трубочка. */
const kolco = (m, [lic, izn], { shov = true } = {}) => {
  // труба радиуса 40, длина 78: нос слева-снизу, смотрим чуть сверху
  const [R, D] = [27, 42]; const u = rad(24); const [dx, dy] = [D * Math.cos(u), -D * Math.sin(u) * 0.9]; const [ax, ay] = [30, 58]; const rx = R * 0.52; const el = (x, y, c, w = 0.9) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${R}" transform="rotate(${f(-14)} ${f(x)} ${f(y)})" fill="${c}" stroke="${TEMN}" stroke-width="${w}"/>`;
  const kr = (x, y, g) => { const a = rad(g); const p = [rx * Math.cos(a), R * Math.sin(a)]; const c = rad(-14); return [x + p[0] * Math.cos(c) - p[1] * Math.sin(c), y + p[0] * Math.sin(c) + p[1] * Math.cos(c)]; };
  const [v0, n0] = [kr(ax, ay, -83), kr(ax, ay, 97)]; const vd = ([x, y], k = 1) => [x + dx * k, y + dy * k]; const T = (p) => p.map(f).join(' ');
  const poyas = (k0, k1, c) => `<path d="M${T(vd(v0, k0))}L${T(vd(v0, k1))}A${f(rx)} ${R} -14 0 1 ${T(vd(n0, k1))}L${T(vd(n0, k0))}A${f(rx)} ${R} -14 0 0 ${T(vd(v0, k0))}Z" fill="${c}" stroke="${TEMN}" stroke-width=".9" stroke-linejoin="round"/>`;
  return poyas(0, 1, izn) + poyas(0, 0.3, lic) + el(ax, ay, izn) + `<ellipse cx="${ax}" cy="${ay}" rx="${f(rx * 0.93)}" ry="${f(R * 0.95)}" transform="rotate(-14 ${ax} ${ay})" fill="${m === 'chb' ? '#ececec' : izn}" stroke="${TEMN}" stroke-width=".45"/>` + (shov ? `<path d="M${T(vd(kr(ax, ay, -30), 0))}L${T(vd(kr(ax, ay, -30), 1))}" stroke="${TEMN}" stroke-width=".6"/><path d="M${T(vd(kr(ax, ay, -44), 0.42))}L${T(vd(kr(ax, ay, -44), 0.62))}L${T(vd(kr(ax, ay, -14), 0.62))}L${T(vd(kr(ax, ay, -14), 0.42))}Z" fill="#fff3a8" stroke="#b9a227" stroke-width=".5"/>` : '');
};
const stol = (m, [lic, izn]) => { const d = m === 'chb'; const [c1, c2] = d ? ['#d6d6d6', '#f0f0f0'] : ['#c99a63', '#e2bd8a']; return `<path d="M4 46H62V58H4Z" fill="${c2}" stroke="${TEMN}" stroke-width=".8"/><path d="M12 58H20V92H12ZM46 58H54V92H46Z" fill="${c1}" stroke="${TEMN}" stroke-width=".8"/><path d="M16 42.500H58Q65.500 42.500 66 50Q67 66 80 76L77.500 79Q62.500 68 62 51.500Q62 46 57 46H16Z" fill="${izn}" stroke="${TEMN}" stroke-width=".9" stroke-linejoin="round"/><path d="M16 42.500H30V46H16Z" fill="${lic}" stroke="${TEMN}" stroke-width=".8"/>${strelka([72, 52], [90, 72], -0.25, d ? '#222' : undefined)}`; };
export const kolcelyot = () => { const m = model(pryam(297, 210)); const w = 35;
  m.shag('Положите лист боком. Согните верхний край вниз на три с половиной сантиметра', { l: [[0, w], [297, w]], t: [148, 2] }, { pole: 60, razmery: [[[297, 0], [297, w], '3,5 см', -3]] });
  m.shag('Согните эту полоску ещё раз', { l: [[0, 2 * w], [297, 2 * w]], t: [148, w + 2] });
  m.shag('И ещё раз: край станет тяжёлым', { l: [[0, 3 * w], [297, 3 * w]], t: [148, 2 * w + 2] });
  m.vid('Протяните бумагу по краю стола, чтобы она стала круглой', { svoya: stol });
  m.vid('Сверните кольцом, полоской наружу. Вставьте один конец в другой на три сантиметра и закрепите скотчем', { svoya: kolco });
  return m.vid('«Кольцелёт» готов. Держите его за задний край сверху и бросайте тяжёлым краем вперёд', { svoya: (r, c) => `<g transform="translate(13 -4)">${kolco(r, c, { shov: false })}</g><path d="M16 88Q8 86 4 78M27 94Q14 94 6 88" transform="translate(4 0)" fill="none" stroke="#9fb0bb" stroke-width="1.200" stroke-linecap="round"/>` }); };

/* ---------- Раскраска ---------- */
const vnutriP = (p, [x, y]) => { let zn = 0; for (let i = 0; i < p.length; i++) { const [a, b] = [p[i], p[(i + 1) % p.length]]; const k = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (Math.abs(k) < 1e-6) continue; if (zn && Math.sign(k) !== zn) return false; zn = Math.sign(k); } return true; };
/** Самый большой круг на крыле там, где сверху бумага с рисунком: место для звезды или номера. */
const mestoKruga = (g, o, W, L) => {
  const list = g.naruzhu ? g.st.map((q) => ({ ...q, lic: !q.lic })).reverse() : g.st; const na = (x, y) => [S + o.d0 + x * o.n[0] + y * o.e[0], o.y0 + x * o.n[1] + y * o.e[1]];
  const est = (x, y) => x > 0 && list.findLast((q) => vnutriP(q.p, na(x, y)))?.lic === true && x < W - (g.konchik ?? 0);
  let luch = { x: W / 2, y: L / 2, r: 0 }; const ugl = Array.from({ length: 16 }, (_, i) => [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)]);
  for (let y = 4; y < L; y += 3) for (let x = 3; x < W; x += 2) { if (!est(x, y)) continue; let r = luch.r + 0.5; while (r < 40 && ugl.every(([a, b]) => est(x + a * r, y + b * r))) r += 0.5; if (r > luch.r + 0.5) luch = { x, y, r: r - 0.5 }; }
  // где крыло у носа уже шириной 15: сюда глаза
  let nos = 0; while (nos < L * 0.8 && !(est(4, nos) && est(15, nos))) nos += 1;
  const naBok = (y) => { const p = [S + Math.min(9, o.d0 * 0.8 + (o.d1 - o.d0) * (y / L) * 0.8), o.y0 + y]; const st = g.naruzhu ? g.st : g.st.map((q) => ({ ...q, lic: !q.lic })).reverse(); return st.findLast((q) => vnutriP(q.p, p))?.lic === true; };
  let bok = 14; while (bok < L && naBok(bok)) bok += 1;
  return { ...luch, r: Math.min(luch.r - 2, 17), nos: nos + 3, bok };
};
/** Рисунок раскраски лёжит в удобных координатах, okraska переносит его на сложенный лист (verh и niz — две стороны).
 *  krylo(o) — правое крыло: x от сгиба наружу, y от носа к хвосту; bok(o) — бок: x от низа вверх, y от носа к хвосту; pod — крыло снизу. */
export const okraska = (g, r, m) => {
  const o = osnova(g); const razm = { ...o, W: Math.max(...g.st.flatMap((q) => q.p.map(([x, y]) => (Math.abs(x - S) - o.d0) * o.n[0] + (y - o.y0) * o.n[1]))), L: o.dl, D: o.d1, D0: o.d0, m };
  const kon = Math.max(...g.st.flatMap((q) => q.p.map((v) => v[1]))); razm.L = Math.max(razm.L, (kon - o.y0) / o.e[1]); razm.kon = g.konchik ?? 0; razm.krug = g.krug ??= mestoKruga(g, o, razm.W, razm.L);
  const nakrylo = (s, inner) => `<g transform="matrix(${[s * o.n[0], o.n[1], s * o.e[0], o.e[1], S + s * o.d0, o.y0].map((q) => q.toFixed(5)).join(' ')})">${inner}</g>`;
  const nabok = (s, inner) => `<g transform="matrix(${s} 0 0 1 ${S} ${f(o.y0)})">${inner}</g>`;
  const vyrez = (s, chto) => { const l = liniya(o, s); const [a, b] = l; const u = [b[0] - a[0], b[1] - a[1]]; const [p, q] = [[a[0] - u[0], a[1] - u[1]], [b[0] + u[0], b[1] + u[1]]]; const dal = chto === 'bok' ? S : S + s * 400; return put([p, q, [dal, q[1]], [dal, p[1]]]); };
  // сверху крылья, снаружи бока. zerk — смотрим с обратной стороны: слово на крыле повернёт само
  const kr = (chto, zerk) => [-1, 1].map((s) => ({ s, chto: 'krylo', svg: klip(vyrez(s, 'krylo'), nakrylo(s, r[chto]({ ...razm, s, zerk: (s < 0) !== zerk }))) }));
  const bk = (zerk) => [-1, 1].map((s) => ({ s, chto: 'bok', svg: klip(vyrez(s, 'bok'), nabok(s, r.bok({ ...razm, s, zerk: (s < 0) !== zerk }))) }));
  const pod = (z) => (r.pod ? kr('pod', z) : []);
  const [sverhu, snaruzhi] = g.naruzhu ? ['niz', 'verh'] : ['verh', 'niz'];
  // адрес сайта: на боку у хвоста, а если там белая сторона листа — внутри корпуса
  const adres = g.naruzhu || razm.krug.bok < razm.L - 20 ? [-1, 1].map((s) => ({ s, svg: s > 0 ? '' : `<g transform="translate(${S} ${f(kon - 7)}) scale(${g.naruzhu ? -1 : 1} 1)"><text font-size="4" style="font-family:PT;text-anchor:middle;fill:${m === 'cvet' && r.temnyy ? '#fff' : '#555'}">книжкой.рф</text></g>` })) : [];
  return { fon: m === 'cvet' ? r.fon : '#fff', [sverhu]: [...kr('krylo', g.naruzhu), ...adres], [snaruzhi]: [...bk(!g.naruzhu), ...pod(!g.naruzhu)] };
};
/** Рисунок на плоском листе: каждый кусочек бумаги получает ту часть раскраски, что окажется на нём. Печатается сторона, которая сначала лежит вниз. */
export const naListe = (g, okras) => `<g transform="matrix(-1 0 0 1 210 0)"><rect width="210" height="297" fill="${okras.fon}"/>${g.st.map((q) => { const { m, v } = naList(q); return klip(put(q.p.map(v)), `<g transform="matrix(${m.map((x) => x.toFixed(5)).join(' ')})">${chastRaskraski(g, okras[q.lic ? 'verh' : 'niz'], q.p)}</g>`); }).join('')}</g>`;
/** Линии сгиба на листе. zerk — для стороны с рисунком. */
export const linii = (mod, { zerk = false, cveta = ['#e0354a', '#2f6fb5'], lw = 0.45 } = {}) => {
  const vse = liniiSgiba(mod).map((q) => ({ ...q, ot: q.ot !== zerk, a: zerk ? [210 - q.a[0], q.a[1]] : q.a, b: zerk ? [210 - q.b[0], q.b[1]] : q.b }));
  const d = (ot) => vse.filter((q) => q.ot === ot).map((q) => `M${q.a.map(f).join(' ')}L${q.b.map(f).join(' ')}`).join('');
  return { vse, svg: `<path d="${d(false)}" fill="none" stroke="${cveta[0]}" stroke-width="${lw}" stroke-dasharray="3 2"/><path d="${d(true)}" fill="none" stroke="${cveta[1]}" stroke-width="${lw}" stroke-dasharray="4 1.500 .8 1.500"/>` };
};
