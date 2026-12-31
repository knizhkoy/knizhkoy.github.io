// Движок страницы «Давление»: расчёты p = F/S, p = ρgh, гидравлический пресс и SVG-чертежи.
import { chislo, chislom, esc } from './schet.js';
import { ED_P, MAP_F, MAP_H, MAP_M, MAP_P, MAP_S, ZHIDKOSTI } from './davl-slova.js';

export const tys = (s) => (s.length > 4 ? s.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : s);

/** Число по-русски без научного формата и лишних нулей. */
export function fmt(n, k = 3) {
  if (!Number.isFinite(n)) return '–';
  if (Math.abs(n) < 1e-12) return '0';
  const abs = Math.abs(n);
  let digits = k;
  if (abs >= 1000) digits = Math.min(k, 1);
  else if (abs >= 100) digits = Math.min(k, 2);
  else if (abs < 0.01 && abs >= 1e-6) digits = 6;
  else if (abs < 1e-6) return n.toExponential(2).replace('.', ',').replace('-', '−');
  const s = digits ? n.toFixed(digits).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '') : n.toFixed(0);
  const [c, d] = s.replace('-', '').split('.');
  return `${n < 0 && Number(s) !== 0 ? '−' : ''}${tys(c)}${d ? `,${d}` : ''}`;
}

/** Разобрать положительное число из поля ввода. */
export function polozh(raw, nazvanie) {
  const s = String(raw ?? '').trim();
  if (!s) return { err: `Введите значение поля «${nazvanie}».` };
  const q = chislo(s);
  if (!q) return { err: `Не понял «${esc(s)}» в поле «${nazvanie}». Введите число, например 12,5.` };
  const v = chislom(q);
  if (!Number.isFinite(v) || Math.abs(v) > 1e15) return { err: `Число в поле «${nazvanie}» слишком большое.` };
  if (v < 0) return { err: `Значение поля «${nazvanie}» не может быть отрицательным.` };
  if (v === 0) return { err: `Значение поля «${nazvanie}» должно быть больше нуля.` };
  return { v };
}

/** Перевести давление в Па во все основные единицы. */
export function vseEdinicyP(pPa) {
  return ED_P.map(([k, n, f]) => ({ k, n, v: pPa / f, t: fmt(pPa / f, k === 'Pa' ? 1 : 3) }));
}

export function najtiZhidkost(id) {
  return ZHIDKOSTI.find((z) => z.id === id) ?? ZHIDKOSTI[0];
}

/** Давление твёрдого тела: p = F / S (или F = m · g, S = opory · S1). */
export function schitatTverdoe({ chto = 'p', vidF = 'F', F, m, S, p, edF = 'N', edM = 'kg', edS = 'm2', edP = 'Pa', opory = 1, g = 10 }) {
  const kF = MAP_F[edF]?.f ?? 1;
  const kM = MAP_M[edM]?.f ?? 1;
  const kS = MAP_S[edS]?.f ?? 1;
  const kP = MAP_P[edP]?.f ?? 1;
  const nOp = Number(opory) === 2 ? 2 : 1;
  const gv = Number(g) === 9.8 ? 9.8 : 10;
  const shagi = [];

  let F_N = 0;
  if (chto !== 'F') {
    if (vidF === 'm') {
      const rm = polozh(m, 'Масса m');
      if (rm.err) return rm;
      const m_kg = rm.v * kM;
      F_N = m_kg * gv;
      shagi.push(`Переводим массу: m = ${fmt(m_kg)} кг; g = ${fmt(gv, 1)} Н/кг.`);
      shagi.push(`Сила тяжести: F = m · g = ${fmt(m_kg)} · ${fmt(gv, 1)} = ${fmt(F_N)} Н.`);
    } else {
      const rF = polozh(F, 'Сила F');
      if (rF.err) return rF;
      F_N = rF.v * kF;
      shagi.push(`Сила: F = ${fmt(F_N)} Н.`);
    }
  }

  let S_m2 = 0;
  if (chto !== 'S') {
    const rS = polozh(S, nOp === 2 ? 'Площадь одной опоры S₁' : 'Площадь опоры S');
    if (rS.err) return rS;
    const S1_m2 = rS.v * kS;
    S_m2 = S1_m2 * nOp;
    if (nOp === 2) {
      shagi.push(`Две опоры: S = 2 · S₁ = 2 · ${fmt(S1_m2, 6)} = ${fmt(S_m2, 6)} м².`);
    } else {
      shagi.push(`Площадь: S = ${fmt(S_m2, 6)} м².`);
    }
  }

  let p_Pa = 0;
  if (chto !== 'p') {
    const rp = polozh(p, 'Давление p');
    if (rp.err) return rp;
    p_Pa = rp.v * kP;
    shagi.push(`Давление: p = ${fmt(p_Pa, 2)} Па.`);
  }

  if (chto === 'p') {
    p_Pa = F_N / S_m2;
    shagi.push(`Формула: p = F : S = ${fmt(F_N)} : ${fmt(S_m2, 6)} = ${fmt(p_Pa, 2)} Па.`);
    return {
      chto,
      itog: `${fmt(p_Pa / kP, edP === 'Pa' ? 1 : 3)} ${MAP_P[edP].n}`,
      p_Pa, F_N, S_m2, opory: nOp,
      ed: vseEdinicyP(p_Pa),
      shagi,
      svg: svgTverdoe(F_N, S_m2, p_Pa, nOp),
    };
  }
  if (chto === 'F') {
    F_N = p_Pa * S_m2;
    const m_kg = F_N / gv;
    shagi.push(`Формула: F = p · S = ${fmt(p_Pa, 2)} · ${fmt(S_m2, 6)} = ${fmt(F_N, 2)} Н.`);
    shagi.push(`Если это вес тела: m = F : g = ${fmt(F_N, 2)} : ${fmt(gv, 1)} = ${fmt(m_kg, 2)} кг.`);
    return {
      chto,
      itog: `${fmt(F_N / kF, 2)} ${MAP_F[edF].n}`,
      p_Pa, F_N, S_m2, m_kg, opory: nOp,
      ed: vseEdinicyP(p_Pa),
      shagi,
      svg: svgTverdoe(F_N, S_m2, p_Pa, nOp),
    };
  }
  S_m2 = F_N / p_Pa;
  const S1_m2 = S_m2 / nOp;
  shagi.push(`Формула: S = F : p = ${fmt(F_N, 2)} : ${fmt(p_Pa, 2)} = ${fmt(S_m2, 6)} м².`);
  if (nOp === 2) shagi.push(`На одну опору: S₁ = S : 2 = ${fmt(S1_m2, 6)} м².`);
  return {
    chto,
    itog: `${fmt(S_m2 / kS, 4)} ${MAP_S[edS].n}`,
    p_Pa, F_N, S_m2, S1_m2, opory: nOp,
    ed: vseEdinicyP(p_Pa),
    shagi,
    svg: svgTverdoe(F_N, S_m2, p_Pa, nOp),
  };
}

/** Давление жидкости: p = ρ · g · h. */
export function schitatZhidkost({ chto = 'p', zhid = 'voda', rho, h, p, edH = 'm', edP = 'Pa', g = 10 }) {
  const kH = MAP_H[edH]?.f ?? 1;
  const kP = MAP_P[edP]?.f ?? 1;
  const gv = Number(g) === 9.8 ? 9.8 : 10;
  const info = najtiZhidkost(zhid);
  const shagi = [];

  let rho_v = info.rho;
  if (chto !== 'rho') {
    const rRho = polozh(rho ?? String(info.rho), 'Плотность ρ');
    if (rRho.err) return rRho;
    rho_v = rRho.v;
    shagi.push(`Плотность: ρ = ${fmt(rho_v, 0)} кг/м³; g = ${fmt(gv, 1)} Н/кг.`);
  }

  let h_m = 0;
  if (chto !== 'h') {
    const rh = polozh(h, 'Глубина h');
    if (rh.err) return rh;
    h_m = rh.v * kH;
    shagi.push(`Глубина: h = ${fmt(h_m, 4)} м.`);
  }

  let p_Pa = 0;
  if (chto !== 'p') {
    const rp = polozh(p, 'Давление p');
    if (rp.err) return rp;
    p_Pa = rp.v * kP;
    shagi.push(`Давление: p = ${fmt(p_Pa, 2)} Па.`);
  }

  if (chto === 'p') {
    p_Pa = rho_v * gv * h_m;
    shagi.push(`Формула: p = ρ · g · h = ${fmt(rho_v, 0)} · ${fmt(gv, 1)} · ${fmt(h_m, 4)} = ${fmt(p_Pa, 2)} Па.`);
    return {
      chto, itog: `${fmt(p_Pa / kP, edP === 'Pa' ? 1 : 3)} ${MAP_P[edP].n}`,
      p_Pa, h_m, rho: rho_v, ed: vseEdinicyP(p_Pa), shagi,
      svg: svgZhidkost(h_m, rho_v, p_Pa, info.color, info.name),
    };
  }
  if (chto === 'h') {
    h_m = p_Pa / (rho_v * gv);
    shagi.push(`Формула: h = p : (ρ · g) = ${fmt(p_Pa, 2)} : (${fmt(rho_v, 0)} · ${fmt(gv, 1)}) = ${fmt(h_m, 4)} м.`);
    return {
      chto, itog: `${fmt(h_m / kH, 3)} ${MAP_H[edH].n}`,
      p_Pa, h_m, rho: rho_v, ed: vseEdinicyP(p_Pa), shagi,
      svg: svgZhidkost(h_m, rho_v, p_Pa, info.color, info.name),
    };
  }
  rho_v = p_Pa / (gv * h_m);
  shagi.push(`Формула: ρ = p : (g · h) = ${fmt(p_Pa, 2)} : (${fmt(gv, 1)} · ${fmt(h_m, 4)}) = ${fmt(rho_v, 1)} кг/м³.`);
  return {
    chto, itog: `${fmt(rho_v, 1)} кг/м³`,
    p_Pa, h_m, rho: rho_v, ed: vseEdinicyP(p_Pa), shagi,
    svg: svgZhidkost(h_m, rho_v, p_Pa, info.color, info.name),
  };
}

/** Гидравлический пресс: F₂ / F₁ = S₂ / S₁. */
export function schitatPress({ chto = 'F2', F1, F2, S1, S2, edF1 = 'N', edF2 = 'N', edS1 = 'cm2', edS2 = 'cm2' }) {
  const kF1 = MAP_F[edF1]?.f ?? 1;
  const kF2 = MAP_F[edF2]?.f ?? 1;
  const kS1 = MAP_S[edS1]?.f ?? 1;
  const kS2 = MAP_S[edS2]?.f ?? 1;
  const shagi = [];

  let f1 = 0, f2 = 0, s1 = 0, s2 = 0;
  if (chto !== 'F1') { const r = polozh(F1, 'Сила F₁'); if (r.err) return r; f1 = r.v * kF1; }
  if (chto !== 'F2') { const r = polozh(F2, 'Сила F₂'); if (r.err) return r; f2 = r.v * kF2; }
  if (chto !== 'S1') { const r = polozh(S1, 'Площадь S₁'); if (r.err) return r; s1 = r.v * kS1; }
  if (chto !== 'S2') { const r = polozh(S2, 'Площадь S₂'); if (r.err) return r; s2 = r.v * kS2; }

  let itog = '';
  if (chto === 'F2') {
    f2 = f1 * (s2 / s1);
    shagi.push(`Формула: F₂ = F₁ · (S₂ : S₁).`);
    shagi.push(`Подставляем: F₂ = ${fmt(f1)} · (${fmt(s2, 6)} : ${fmt(s1, 6)}) = ${fmt(f2, 2)} Н.`);
    itog = `${fmt(f2 / kF2, 2)} ${MAP_F[edF2].n}`;
  } else if (chto === 'F1') {
    f1 = f2 * (s1 / s2);
    shagi.push(`Формула: F₁ = F₂ · (S₁ : S₂).`);
    shagi.push(`Подставляем: F₁ = ${fmt(f2)} · (${fmt(s1, 6)} : ${fmt(s2, 6)}) = ${fmt(f1, 2)} Н.`);
    itog = `${fmt(f1 / kF1, 2)} ${MAP_F[edF1].n}`;
  } else if (chto === 'S2') {
    s2 = s1 * (f2 / f1);
    shagi.push(`Формула: S₂ = S₁ · (F₂ : F₁).`);
    shagi.push(`Подставляем: S₂ = ${fmt(s1, 6)} · (${fmt(f2)} : ${fmt(f1)}) = ${fmt(s2, 6)} м².`);
    itog = `${fmt(s2 / kS2, 3)} ${MAP_S[edS2].n}`;
  } else {
    s1 = s2 * (f1 / f2);
    shagi.push(`Формула: S₁ = S₂ · (F₁ : F₂).`);
    shagi.push(`Подставляем: S₁ = ${fmt(s2, 6)} · (${fmt(f1)} : ${fmt(f2)}) = ${fmt(s1, 6)} м².`);
    itog = `${fmt(s1 / kS1, 3)} ${MAP_S[edS1].n}`;
  }

  const vyigr = s2 / s1;
  shagi.push(`Выигрыш в силе: S₂ : S₁ = ${fmt(vyigr, 2)} раза.`);
  const p = f1 / s1;
  shagi.push(`Давление в жидкости одинаково: p = ${fmt(p, 1)} Па.`);

  return { chto, itog, F1: f1, F2: f2, S1: s1, S2: s2, p, vyigr, shagi, svg: svgPress(f1, f2, s1, s2) };
}

/** SVG: брусок на опоре (1 или 2 опоры). Подписи строго вне линий. */
export function svgTverdoe(F_N, S_m2, p_Pa, opory = 1) {
  const fStr = `F = ${fmt(F_N)} Н`;
  const sStr = `S = ${fmt(S_m2, 4)} м²`;
  const pStr = `p = ${fmt(p_Pa, 1)} Па`;
  // Пропорциональная ширина опоры (логарифмически сжата, чтобы не ломаться от 1 мм² до 10 м²).
  const w = Math.max(58, Math.min(156, Math.round(108 + 18 * Math.log10(Math.max(S_m2, 1e-6) / 0.1))));
  const cx = 140;
  const x = cx - w / 2;
  const yFloor = 132;
  const hBlock = 48;
  const yBlock = opory === 2 ? yFloor - hBlock - 14 : yFloor - hBlock;

  const legs = opory === 2
    ? `<rect x="${x + 6}" y="${yFloor - 14}" width="18" height="14" fill="#d4b16a" stroke="#222" stroke-width="2"/>`
      + `<rect x="${x + w - 24}" y="${yFloor - 14}" width="18" height="14" fill="#d4b16a" stroke="#222" stroke-width="2"/>`
    : '';

  return `<svg viewBox="0 0 280 175" role="img" aria-label="${esc(`Брусок: ${fStr}; ${sStr}; ${pStr}`)}">
  <rect x="0" y="0" width="280" height="175" fill="#fffdf6" rx="6"/>
  <line x1="22" y1="${yFloor}" x2="258" y2="${yFloor}" stroke="#222" stroke-width="3"/>
  <rect x="${x}" y="${yBlock}" width="${w}" height="${hBlock}" fill="#ffe27a" stroke="#222" stroke-width="2.2" rx="3"/>
  ${legs}
  <line x1="${cx}" y1="26" x2="${cx}" y2="${yBlock - 6}" stroke="#b30062" stroke-width="3"/>
  <polygon points="${cx - 6},${yBlock - 12} ${cx + 6},${yBlock - 12} ${cx},${yBlock - 2}" fill="#b30062"/>
  <text x="${cx}" y="18" text-anchor="middle" font-size="13" font-weight="700" fill="#b30062">${esc(fStr)}</text>
  <text x="${cx}" y="${yBlock + hBlock / 2 + 5}" text-anchor="middle" font-size="12" font-weight="700" fill="#222">${esc(pStr)}</text>
  <text x="${cx}" y="158" text-anchor="middle" font-size="13" fill="#222">${esc(sStr)}</text>
</svg>`;
}

/** SVG: столб жидкости в сосуде. Подписи строго вне стенок и уровня. */
export function svgZhidkost(h_m, rho, p_Pa, color = '#7cc4fa', name = 'Вода') {
  const fillH = Math.max(24, Math.min(104, Math.round(28 + 74 * Math.min(h_m, 10) / 10)));
  const x = 68, w = 88, yTop = 26, yBot = 142;
  const yLvl = yBot - fillH;
  const darkText = color === '#5c534d' ? '#fff' : '#222';
  return `<svg viewBox="0 0 280 175" role="img" aria-label="${esc(`Сосуд: ${name}; h = ${fmt(h_m, 2)} м; p = ${fmt(p_Pa, 1)} Па`)}">
  <rect x="0" y="0" width="280" height="175" fill="#fffdf6" rx="6"/>
  <rect x="${x + 2}" y="${yLvl}" width="${w - 4}" height="${fillH - 1}" fill="${color}"/>
  <path d="M${x} ${yTop}V${yBot}H${x + w}V${yTop}" fill="none" stroke="#222" stroke-width="3" stroke-linejoin="round"/>
  <line x1="${x + 2}" y1="${yLvl}" x2="${x + w - 2}" y2="${yLvl}" stroke="#222" stroke-width="1.5"/>
  <line x1="${x + w + 16}" y1="${yLvl}" x2="${x + w + 16}" y2="${yBot}" stroke="#b30062" stroke-width="2"/>
  <line x1="${x + w + 10}" y1="${yLvl}" x2="${x + w + 22}" y2="${yLvl}" stroke="#b30062" stroke-width="1.8"/>
  <line x1="${x + w + 10}" y1="${yBot}" x2="${x + w + 22}" y2="${yBot}" stroke="#b30062" stroke-width="1.8"/>
  <text x="${x + w + 28}" y="${(yLvl + yBot) / 2 + 4}" font-size="13" font-weight="700" fill="#b30062">h = ${esc(fmt(h_m, 2))} м</text>
  <text x="${x + w / 2}" y="${Math.min(yBot - 8, yLvl + Math.max(18, fillH / 2 + 4))}" text-anchor="middle" font-size="12" font-weight="700" fill="${darkText}">${esc(fmt(rho, 0))}</text>
  <text x="${x + w / 2}" y="162" text-anchor="middle" font-size="12.5" font-weight="700" fill="#222">p = ${esc(fmt(p_Pa, 1))} Па</text>
  <text x="${x - 8}" y="${yLvl + 4}" text-anchor="end" font-size="11.5" fill="#444">0</text>
</svg>`;
}

/** SVG: гидравлический пресс с поршнями S₁ и S₂. Ширины пропорциональны √S. */
export function svgPress(f1, f2, s1, s2) {
  const ratio = Math.sqrt(Math.max(0.05, Math.min(20, s2 / s1)));
  let w1 = 36, w2 = Math.round(w1 * ratio);
  if (w2 > 96) { const k = 96 / w2; w2 = 96; w1 = Math.max(24, Math.round(w1 * k)); }
  if (w2 < 24) { const k = 24 / w2; w2 = 24; w1 = Math.min(96, Math.round(w1 * k)); }
  const x1 = 44, x2 = 236 - w2;
  const yBot = 142, yPipe = 122, yP1 = 76, yP2 = 88;
  const cx1 = x1 + w1 / 2, cx2 = x2 + w2 / 2;
  return `<svg viewBox="0 0 280 175" role="img" aria-label="${esc(`Пресс: F₁ = ${fmt(f1)} Н; F₂ = ${fmt(f2)} Н`)}">
  <rect x="0" y="0" width="280" height="175" fill="#fffdf6" rx="6"/>
  <path d="M${x1} ${yP1}H${x1 + w1}V${yPipe}H${x2}V${yP2}H${x2 + w2}V${yBot}H${x1}Z" fill="#7cc4fa" stroke="none"/>
  <path d="M${x1} 54V${yBot}H${x2 + w2}V54" fill="none" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M${x1 + w1} 54V${yPipe}H${x2}V54" fill="none" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/>
  <rect x="${x1 + 2}" y="${yP1 - 10}" width="${w1 - 4}" height="10" fill="#ffe27a" stroke="#222" stroke-width="1.8"/>
  <rect x="${x2 + 2}" y="${yP2 - 10}" width="${w2 - 4}" height="10" fill="#ffe27a" stroke="#222" stroke-width="1.8"/>
  <line x1="${cx1}" y1="30" x2="${cx1}" y2="${yP1 - 18}" stroke="#b30062" stroke-width="2.6"/>
  <polygon points="${cx1 - 5},${yP1 - 22} ${cx1 + 5},${yP1 - 22} ${cx1},${yP1 - 12}" fill="#b30062"/>
  <line x1="${cx2}" y1="${yP2 - 14}" x2="${cx2}" y2="38" stroke="#1d7a37" stroke-width="2.6"/>
  <polygon points="${cx2 - 5},42 ${cx2 + 5},42 ${cx2},32" fill="#1d7a37"/>
  <text x="${cx1}" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#b30062">F₁=${esc(fmt(f1))} Н</text>
  <text x="${cx2}" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#1d7a37">F₂=${esc(fmt(f2))} Н</text>
  <text x="${cx1}" y="162" text-anchor="middle" font-size="12" fill="#222">S₁</text>
  <text x="${cx2}" y="162" text-anchor="middle" font-size="12" fill="#222">S₂</text>
  <text x="140" y="162" text-anchor="middle" font-size="11.5" fill="#444">×${esc(fmt(s2 / s1, 1))}</text>
</svg>`;
}

/** SVG для пары рисунков в тренажёре «сравни по рисунку». */
export function svgSravnenie(z) {
  const odin = (d, ox) => {
    if (d.vid === 'blok') {
      const w = d.w * 2.8;
      const h = d.h * 2.2;
      const cx = ox + 65;
      const yFloor = 78;
      return `<line x1="${ox + 12}" y1="${yFloor}" x2="${ox + 118}" y2="${yFloor}" stroke="#222" stroke-width="2.5"/>`
        + `<rect x="${cx - w / 2}" y="${yFloor - h}" width="${w}" height="${h}" fill="#ffe27a" stroke="#222" stroke-width="2" rx="2"/>`
        + `<text x="${cx}" y="${yFloor - h / 2 + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#222">${d.m} кг</text>`
        + `<text x="${cx}" y="97" text-anchor="middle" font-size="11" fill="#222">${esc(d.l)}</text>`;
    }
    const w = d.uzkiy ? 28 : 48;
    const h = Math.min(54, d.h * 2.5);
    const cx = ox + 65;
    const yBot = 78;
    return `<rect x="${cx - w / 2 + 1}" y="${yBot - h}" width="${w - 2}" height="${h}" fill="${d.c}"/>`
      + `<path d="M${cx - w / 2} 18V${yBot}H${cx + w / 2}V18" fill="none" stroke="#222" stroke-width="2.2"/>`
      + `<text x="${cx}" y="97" text-anchor="middle" font-size="11" fill="#222">${esc(d.l)}</text>`;
  };
  return `<svg viewBox="0 0 280 110" role="img" aria-label="Сравнение А и Б"><rect width="280" height="110" fill="#fffdf6" rx="6"/>${odin(z.a, 4)}${odin(z.b, 146)}</svg>`;
}
