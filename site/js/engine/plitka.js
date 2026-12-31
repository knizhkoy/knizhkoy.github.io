// Движок «Калькулятора плитки»: расчёт раскладки (прямая, со сдвигом, по диагонали),
// площади с вырезами, запаса, коробок, клея, затирки, подрезки, стоимости и ванной целиком.
// Без DOM и window: работает и в браузере, и в Node.

import { chislo, chislom, esc, okrugl } from './schet.js';

export const fmt = (n, k = 2) => okrugl(n, k);
export const fmtCel = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');

export function sklon(n, a, b, c) {
  const m = Math.abs(Math.round(n)) % 100;
  const k = m % 10;
  if (m >= 11 && m <= 19) return c;
  if (k === 1) return a;
  if (k >= 2 && k <= 4) return b;
  return c;
}

export function ch(v, min = 0, max = 100000) {
  if (v === '' || v == null) return null;
  const d = chislo(String(v).trim());
  if (!d) return null;
  const n = chislom(d);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return n;
}

/** Площадь набора прямоугольников за вычетом вырезов (м²), не меньше 0. */
export function ploshchadPoverhnosti(poverhnosti, vyrezy = []) {
  let brutto = 0;
  for (const p of poverhnosti) {
    if (p.d > 0 && p.sh > 0) brutto += p.d * p.sh;
  }
  let vychet = 0;
  for (const v of vyrezy) {
    if (v.d > 0 && v.sh > 0) vychet += v.d * v.sh;
  }
  const netto = Math.max(0, brutto - vychet);
  return { brutto, vychet, netto };
}

/** Отсечение выпуклого многоугольника полуплоскостью (Sutherland-Hodgman). */
function clipHalf(poly, fn, intersect) {
  if (!poly.length) return [];
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const fa = fn(a);
    const fb = fn(b);
    if (fa >= -1e-9 && fb >= -1e-9) {
      out.push(b);
    } else if (fa >= -1e-9 && fb < -1e-9) {
      out.push(intersect(a, b));
    } else if (fa < -1e-9 && fb >= -1e-9) {
      out.push(intersect(a, b));
      out.push(b);
    }
  }
  return out;
}

function clipRect(poly, W, H) {
  let p = poly;
  p = clipHalf(p, ([x]) => x, ([x1, y1], [x2, y2]) => [0, y1 + ((y2 - y1) * (0 - x1)) / (x2 - x1 || 1e-12)]);
  p = clipHalf(p, ([x]) => W - x, ([x1, y1], [x2, y2]) => [W, y1 + ((y2 - y1) * (W - x1)) / (x2 - x1 || 1e-12)]);
  p = clipHalf(p, ([, y]) => y, ([x1, y1], [x2, y2]) => [x1 + ((x2 - x1) * (0 - y1)) / (y2 - y1 || 1e-12), 0]);
  p = clipHalf(p, ([, y]) => H - y, ([x1, y1], [x2, y2]) => [x1 + ((x2 - x1) * (H - y1)) / (y2 - y1 || 1e-12), H]);
  return p;
}

function polyArea(poly) {
  if (poly.length < 3) return 0;
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
}

/** Расчёт ширины крайней подрезки на одной оси (мм) при старте от угла и от центра. */
export function raschetNachaloRyada(dlinaM, plitkaSm, shovMm = 2) {
  const L = dlinaM * 1000;
  const tw = plitkaSm * 10;
  const s = shovMm;
  const step = tw + s;
  if (L <= 0 || tw <= 0 || step <= 0) return null;

  // От угла: целая плитка начинается с 0
  const fullUgol = Math.floor((L + 1e-6) / step);
  let remUgol = L - fullUgol * step;
  if (remUgol < 0.01) {
    // ровно целое число плиток (с учётом шва)
    remUgol = tw;
  } else if (remUgol > tw) {
    remUgol = tw;
  }
  const krayUgol = remUgol;

  // Точное вычисление крайних кусков для симметричного старта:
  function edgeSym(centerOffset) {
    // centerOffset = расстояние от центра комнаты L/2 до левой границы ближайшей плитки
    const leftEdge = L / 2 - centerOffset;
    const k = Math.ceil(leftEdge / step);
    const start = leftEdge - k * step;
    // первая плитка [start, start + tw], пересечение с [0, L]
    let minEdge = tw;
    for (let x = start; x < L; x += step) {
      const a = Math.max(0, x);
      const b = Math.min(L, x + tw);
      if (b - a > 0.01 && b - a < minEdge) minEdge = b - a;
    }
    return minEdge;
  }

  const edgeTileCenter = edgeSym(tw / 2);
  const edgeJointCenter = edgeSym(-s / 2);
  const luchshiyCentr = edgeTileCenter >= edgeJointCenter
    ? { tip: 'plitka', kray: edgeTileCenter }
    : { tip: 'shov', kray: edgeJointCenter };

  const porog = tw / 3;
  return {
    dlinaMm: L,
    plitkaMm: tw,
    shovMm: s,
    porogMm: porog,
    ugol: { krayMm: krayUgol, uzko: krayUgol < porog - 0.01 },
    centrPlitka: { krayMm: edgeTileCenter, uzko: edgeTileCenter < porog - 0.01 },
    centrShov: { krayMm: edgeJointCenter, uzko: edgeJointCenter < porog - 0.01 },
    luchshiyCentr: {
      tip: luchshiyCentr.tip,
      krayMm: luchshiyCentr.kray,
      uzko: luchshiyCentr.kray < porog - 0.01,
    },
    rekomendaciya: krayUgol >= luchshiyCentr.kray ? 'ugol' : 'centr',
  };
}

/**
 * Точная раскладка плитки на прямоугольнике dlinaM × shirinaM (м).
 * Прямая, со сдвигом (1/2) и по диагонали (45°).
 */
export function raskladka(dlinaM, shirinaM, pdSm, pshSm, shovMm = 2, sposob = 'pryamaya', nachalo = 'ugol', maxPolygons = 900) {
  const W = dlinaM * 1000;
  const H = shirinaM * 1000;
  const tw = pdSm * 10;
  const th = pshSm * 10;
  const s = Math.max(0, shovMm);
  const px = tw + s;
  const py = th + s;
  const EPS = 0.05;

  if (W <= 0 || H <= 0 || tw <= 0 || th <= 0) {
    return null;
  }

  let vsego = 0;
  let celyh = 0;
  let rezanyh = 0;
  let ploshchadCelMm2 = 0;
  let ploshchadRezMm2 = 0;
  const tileArea = tw * th;
  const poligony = [];
  let krayXMm = tw;
  let krayYMm = th;

  if (sposob === 'diagonal') {
    const c = Math.SQRT1_2;
    // Переход из (u, v) в (x, y) и обратно: поворот на 45° вокруг центра комнаты
    const cx = W / 2;
    const cy = H / 2;
    const toXY = (u, v) => [cx + (u - v) * c, cy + (u + v) * c];
    const R = (W + H) * c + Math.max(px, py);
    const u0 = nachalo === 'centr' ? -tw / 2 : 0;
    const v0 = nachalo === 'centr' ? -th / 2 : 0;
    const iMin = Math.floor((-R - u0) / px) - 1;
    const iMax = Math.ceil((R - u0) / px) + 1;
    const jMin = Math.floor((-R - v0) / py) - 1;
    const jMax = Math.ceil((R - v0) / py) + 1;

    for (let j = jMin; j <= jMax; j++) {
      for (let i = iMin; i <= iMax; i++) {
        const u = u0 + i * px;
        const v = v0 + j * py;
        const raw = [
          toXY(u, v),
          toXY(u + tw, v),
          toXY(u + tw, v + th),
          toXY(u, v + th),
        ];
        const clipped = clipRect(raw, W, H);
        const area = polyArea(clipped);
        if (area <= 1) continue;
        const cel = area >= tileArea - Math.max(2, tileArea * 1e-4);
        vsego++;
        if (cel) {
          celyh++;
          ploshchadCelMm2 += tileArea;
        } else {
          rezanyh++;
          ploshchadRezMm2 += area;
        }
        if (poligony.length < maxPolygons) {
          poligony.push({ pts: clipped, cel });
        }
      }
    }
    krayXMm = Math.round(tw * 0.5);
    krayYMm = Math.round(th * 0.5);
  } else {
    // Прямая или со сдвигом на 1/2
    let x0 = 0;
    let y0 = 0;
    if (nachalo === 'centr') {
      const rx = raschetNachaloRyada(dlinaM, pdSm, s);
      const ry = raschetNachaloRyada(shirinaM, pshSm, s);
      const offX = rx.luchshiyCentr.tip === 'plitka' ? tw / 2 : -s / 2;
      const offY = ry.luchshiyCentr.tip === 'plitka' ? th / 2 : -s / 2;
      x0 = (W / 2 - offX) - Math.ceil((W / 2 - offX) / px) * px;
      y0 = (H / 2 - offY) - Math.ceil((H / 2 - offY) / py) * py;
    }

    let minEdgeX = tw;
    let minEdgeY = th;
    const jMax = Math.ceil((H - y0) / py);
    for (let j = 0; j <= jMax; j++) {
      const y = y0 + j * py;
      const yb = Math.min(H, y + th);
      const ya = Math.max(0, y);
      const hh = yb - ya;
      if (hh <= EPS) continue;
      if (hh < minEdgeY) minEdgeY = hh;

      const shift = sposob === 'sdvig' && (j % 2 === 1) ? -px / 2 : 0;
      const sx0 = x0 + shift;
      const iMin = Math.floor(-sx0 / px) - 1;
      const iMax = Math.ceil((W - sx0) / px) + 1;

      for (let i = iMin; i <= iMax; i++) {
        const x = sx0 + i * px;
        const xb = Math.min(W, x + tw);
        const xa = Math.max(0, x);
        const ww = xb - xa;
        if (ww <= EPS) continue;
        if (ww < minEdgeX) minEdgeX = ww;

        const cel = ww >= tw - EPS && hh >= th - EPS;
        vsego++;
        if (cel) {
          celyh++;
          ploshchadCelMm2 += tileArea;
        } else {
          rezanyh++;
          ploshchadRezMm2 += ww * hh;
        }
        if (poligony.length < maxPolygons) {
          poligony.push({
            pts: [[xa, ya], [xb, ya], [xb, yb], [xa, yb]],
            cel,
          });
        }
      }
    }
    krayXMm = minEdgeX;
    krayYMm = minEdgeY;
  }

  return {
    W,
    H,
    tw,
    th,
    shovMm: s,
    sposob,
    nachalo,
    vsego,
    celyh,
    rezanyh,
    ploshchadM2: (W * H) / 1e6,
    ploshchadCelM2: ploshchadCelMm2 / 1e6,
    ploshchadRezM2: ploshchadRezMm2 / 1e6,
    krayXMm,
    krayYMm,
    poligony,
    obrezano: vsego > maxPolygons,
  };
}

/** Полный расчёт для помощника 1. */
export function raschetPlitki({
  poverhnosti,
  vyrezy = [],
  pdSm,
  pshSm,
  shovMm = 2,
  sposob = 'pryamaya',
  nachalo = 'ugol',
  zapasPct = 10,
  vUpak = 10,
}) {
  const pl = ploshchadPoverhnosti(poverhnosti, vyrezy);
  if (pl.brutto <= 0) return { oshibka: 'Укажите длину и ширину хотя бы одной поверхности больше нуля.' };
  if (!(pdSm > 0 && pshSm > 0)) return { oshibka: 'Укажите размеры плитки больше нуля.' };
  if (shovMm < 0 || shovMm > 30) return { oshibka: 'Ширина шва должна быть от 0 до 30 мм.' };
  if (zapasPct < 0 || zapasPct > 50) return { oshibka: 'Запас должен быть от 0 до 50 %.' };
  if (!(vUpak >= 1)) return { oshibka: 'В коробке должна быть хотя бы 1 плитка.' };

  const odnaPlitkaM2 = (pdSm / 100) * (pshSm / 100);
  const pervyi = poverhnosti.find((p) => p.d > 0 && p.sh > 0);
  const ris = raskladka(pervyi.d, pervyi.sh, pdSm, pshSm, shovMm, sposob, nachalo);

  // Считаем число плиток по каждой поверхности
  let vsegoBrutto = 0;
  let celyhBrutto = 0;
  let rezanyhBrutto = 0;
  for (const p of poverhnosti) {
    if (!(p.d > 0 && p.sh > 0)) continue;
    const r = p === pervyi ? ris : raskladka(p.d, p.sh, pdSm, pshSm, shovMm, sposob, nachalo, 0);
    vsegoBrutto += r.vsego;
    celyhBrutto += r.celyh;
    rezanyhBrutto += r.rezanyh;
  }

  let baza = vsegoBrutto;
  let celyh = celyhBrutto;
  let rezanyh = rezanyhBrutto;
  if (pl.vychet > 0) {
    const k = pl.brutto > 0 ? pl.netto / pl.brutto : 0;
    baza = Math.ceil(vsegoBrutto * k);
    celyh = Math.round(celyhBrutto * k);
    rezanyh = Math.max(0, baza - celyh);
  }

  const sZapasom = pl.netto <= 0 ? 0 : Math.ceil(baza * (1 + zapasPct / 100));
  const m2Pokupka = sZapasom * odnaPlitkaM2;
  const upakovok = sZapasom === 0 ? 0 : Math.ceil(sZapasom / vUpak);
  const shtukVItoge = upakovok * vUpak;
  const m2VUpak = upakovok * vUpak * odnaPlitkaM2;

  return {
    oshibka: null,
    bruttoM2: pl.brutto,
    vychetM2: pl.vychet,
    nettoM2: pl.netto,
    odnaPlitkaM2,
    baza,
    celyh,
    rezanyh,
    sZapasom,
    zapasPct,
    m2Pokupka,
    upakovok,
    vUpak,
    shtukVItoge,
    m2VUpak,
    raskladka: ris,
  };
}

/** Расчёт клея и затирки (помощник 2). */
export function raschetKleyZatirka({
  ploshchad,
  sloyMm = 4,
  rashodKleyMm = 1.4,
  meshokKg = 25,
  pdSm = 30,
  pshSm = 30,
  tolshchinaMm = 8,
  shovMm = 2,
  plotnost = 1.75,
  zapasZatirka = 10,
  bankaKg = 2,
}) {
  if (!(ploshchad > 0)) return { oshibka: 'Укажите площадь больше нуля.' };
  if (!(sloyMm > 0 && rashodKleyMm > 0 && meshokKg > 0)) return { oshibka: 'Параметры клея должны быть больше нуля.' };
  if (!(pdSm > 0 && pshSm > 0 && tolshchinaMm > 0 && shovMm > 0 && plotnost > 0 && bankaKg > 0)) {
    return { oshibka: 'Параметры затирки должны быть больше нуля.' };
  }

  const kleyNaM2 = sloyMm * rashodKleyMm;
  const kleyKg = ploshchad * kleyNaM2;
  const kleyMeshkov = Math.ceil(kleyKg / meshokKg);

  const A = pdSm * 10;
  const B = pshSm * 10;
  const zatirkaNaM2 = ((A + B) / (A * B)) * tolshchinaMm * shovMm * plotnost;
  const zatirkaBezZapasa = zatirkaNaM2 * ploshchad;
  const zatirkaKg = zatirkaBezZapasa * (1 + Math.max(0, zapasZatirka) / 100);
  const zatirkaBanok = Math.ceil(zatirkaKg / bankaKg);

  return {
    oshibka: null,
    ploshchad,
    sloyMm,
    rashodKleyMm,
    kleyNaM2,
    kleyKg,
    meshokKg,
    kleyMeshkov,
    A,
    B,
    tolshchinaMm,
    shovMm,
    plotnost,
    zatirkaNaM2,
    zatirkaBezZapasa,
    zapasZatirka,
    zatirkaKg,
    bankaKg,
    zatirkaBanok,
  };
}

/** Расчёт стоимости (помощник 4): цены вписывает человек, без готовых цен. */
export function raschetStoimost({
  m2Plitki = 0,
  cenaPlitkiM2 = 0,
  meshkovKleya = 0,
  cenaKleyaMeshok = 0,
  banokZatirki = 0,
  cenaZatirkiBanka = 0,
  ploshchadRaboty = 0,
  cenaRabotyM2 = 0,
}) {
  const plitka = m2Plitki > 0 && cenaPlitkiM2 > 0 ? m2Plitki * cenaPlitkiM2 : 0;
  const kley = meshkovKleya > 0 && cenaKleyaMeshok > 0 ? meshkovKleya * cenaKleyaMeshok : 0;
  const zatirka = banokZatirki > 0 && cenaZatirkiBanka > 0 ? banokZatirki * cenaZatirkiBanka : 0;
  const rabota = ploshchadRaboty > 0 && cenaRabotyM2 > 0 ? ploshchadRaboty * cenaRabotyM2 : 0;
  const itogo = plitka + kley + zatirka + rabota;
  return { plitka, kley, zatirka, rabota, itogo, estCeny: itogo > 0 };
}

/** Плитка в ванной под ключ (помощник 5): пол и четыре стены сразу. */
export function raschetVannaya({
  dlina,
  shirina,
  vysota,
  dverSh = 0.7,
  dverV = 2.0,
  vannaDl = 1.7,
  vannaSh = 0.7,
  pdPol = 30,
  pshPol = 30,
  pdStena = 20,
  pshStena = 30,
  shovMm = 2,
  sposob = 'pryamaya',
  zapasPct = 10,
  vUpakPol = 10,
  vUpakStena = 15,
}) {
  if (!(dlina > 0 && shirina > 0 && vysota > 0)) {
    return { oshibka: 'Укажите длину, ширину и высоту ванной больше нуля.' };
  }
  const pol = raschetPlitki({
    poverhnosti: [{ d: dlina, sh: shirina }],
    vyrezy: vannaDl > 0 && vannaSh > 0 ? [{ d: vannaDl, sh: vannaSh }] : [],
    pdSm: pdPol,
    pshSm: pshPol,
    shovMm,
    sposob,
    zapasPct,
    vUpak: vUpakPol,
  });
  const steny = raschetPlitki({
    poverhnosti: [
      { d: dlina, sh: vysota },
      { d: dlina, sh: vysota },
      { d: shirina, sh: vysota },
      { d: shirina, sh: vysota },
    ],
    vyrezy: dverSh > 0 && dverV > 0 ? [{ d: dverSh, sh: dverV }] : [],
    pdSm: pdStena,
    pshSm: pshStena,
    shovMm,
    sposob,
    zapasPct,
    vUpak: vUpakStena,
  });
  if (pol.oshibka || steny.oshibka) {
    return { oshibka: pol.oshibka || steny.oshibka };
  }
  const summaM2 = pol.nettoM2 + steny.nettoM2;
  const kleyKg = summaM2 * 4 * 1.4;
  const kleyMeshkov = Math.ceil(kleyKg / 25);
  return {
    oshibka: null,
    pol,
    steny,
    summaM2,
    vsegoShtuk: pol.sZapasom + steny.sZapasom,
    kleyKg,
    kleyMeshkov,
  };
}

/** SVG-рисунок раскладки в масштабе с подписанными крайними рядами. */
export function svgRaskladka(r, maxW = 320, maxH = 240) {
  if (!r || !r.W || !r.H) return '';
  const padL = 34;
  const padR = 26;
  const padT = 26;
  const padB = 30;
  const availW = Math.max(80, maxW - padL - padR);
  const availH = Math.max(80, maxH - padT - padB);
  const k = Math.min(availW / r.W, availH / r.H);
  const rw = r.W * k;
  const rh = r.H * k;
  const ox = (maxW - rw) / 2 + 4;
  const oy = (maxH - rh) / 2 - 2;

  const tiles = r.poligony.map((p) => {
    const pts = p.pts.map(([x, y]) => `${(ox + x * k).toFixed(1)},${(oy + y * k).toFixed(1)}`).join(' ');
    const fill = p.cel ? '#fff3c9' : '#ffd9e6';
    return `<polygon points="${pts}" fill="${fill}" stroke="#777" stroke-width="0.7"/>`;
  }).join('');

  const topTxt = `${fmt(r.W / 1000, 2)} м`;
  const leftTxt = `${fmt(r.H / 1000, 2)} м`;
  const krayTxt = r.sposob === 'diagonal'
    ? `подрезка ≈ ${fmt(r.krayXMm / 10, 1)} см`
    : `крайний ряд: ${fmt(r.krayXMm / 10, 1)} × ${fmt(r.krayYMm / 10, 1)} см`;

  return `<svg viewBox="0 0 ${maxW} ${maxH}" width="${maxW}" height="${maxH}" role="img" aria-label="${esc(`Схема раскладки плитки ${topTxt} на ${leftTxt}`)}">
    <rect x="${ox.toFixed(1)}" y="${oy.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="#fafafa" stroke="#121212" stroke-width="1.6"/>
    ${tiles}
    <rect x="${ox.toFixed(1)}" y="${oy.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="none" stroke="#121212" stroke-width="1.6"/>
    <text x="${(ox + rw / 2).toFixed(1)}" y="${(oy - 8).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#121212">${esc(topTxt)}</text>
    <text x="${(ox - 8).toFixed(1)}" y="${(oy + rh / 2).toFixed(1)}" text-anchor="end" dominant-baseline="middle" font-size="11" font-weight="700" fill="#121212">${esc(leftTxt)}</text>
    <text x="${(ox + rw / 2).toFixed(1)}" y="${(oy + rh + 16).toFixed(1)}" text-anchor="middle" font-size="10.5" fill="#444">${esc(krayTxt)}</text>
  </svg>`;
}

/** Пять маленьких схем способов раскладки для справочного раздела страницы. */
export function svgSposob(vid) {
  const W = 120;
  const H = 80;
  const cells = [];
  if (vid === 'pryamaya') {
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) cells.push(`<rect x="${x * 30 + 1}" y="${y * 20 + 1}" width="28" height="18" fill="#fff3c9" stroke="#222" stroke-width="1"/>`);
  } else if (vid === 'sdvig') {
    for (let y = 0; y < 4; y++) {
      const sh = y % 2 ? -15 : 0;
      for (let x = -1; x < 5; x++) cells.push(`<rect x="${x * 30 + sh + 1}" y="${y * 20 + 1}" width="28" height="18" fill="#cfe3ff" stroke="#222" stroke-width="1"/>`);
    }
  } else if (vid === 'diagonal') {
    for (let y = -3; y < 7; y++) for (let x = -3; x < 7; x++) {
      const cx = x * 22 + y * 22;
      const cy = y * 22 - x * 22;
      cells.push(`<polygon points="${cx},${cy - 14} ${cx + 14},${cy} ${cx},${cy + 14} ${cx - 14},${cy}" fill="#ffd9e6" stroke="#222" stroke-width="0.9"/>`);
    }
  } else if (vid === 'elochka') {
    for (let y = -1; y < 5; y++) for (let x = -1; x < 4; x++) {
      const bx = x * 36 + (y % 2) * 18;
      const by = y * 18;
      cells.push(`<rect x="${bx}" y="${by}" width="26" height="10" transform="rotate(-45 ${bx} ${by})" fill="#d9f2dd" stroke="#222" stroke-width="0.9"/>`);
      cells.push(`<rect x="${bx + 18}" y="${by}" width="10" height="26" transform="rotate(-45 ${bx + 18} ${by})" fill="#fff3c9" stroke="#222" stroke-width="0.9"/>`);
    }
  } else {
    // шашечный / паркет (модульный)
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const alt = (x + y) % 2 === 0;
      cells.push(`<rect x="${x * 30 + 1}" y="${y * 20 + 1}" width="28" height="18" fill="${alt ? '#ffe27a' : '#f0f0f0'}" stroke="#222" stroke-width="1"/>`);
    }
  }
  const clipId = `pk-c-${vid}`;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><defs><clipPath id="${clipId}"><rect width="${W}" height="${H}"/></clipPath></defs><g clip-path="url(#${clipId})">${cells.join('')}</g><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="none" stroke="#121212" stroke-width="1.2"/></svg>`;
}
