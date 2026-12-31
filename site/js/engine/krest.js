// Движок игры «Крестики-нолики»: поля 3×3, 4×4, 10×10, 15×15; режимы, полный перебор 3×3, ИИ для больших полей.

export const REZHIMY = {
  obychnaya: 'Обычные',
  perevernutaya: 'Перевёрнутые (три – проиграл)',
  tri: 'Три фишки (седьмой ход убирает первый)',
};

export const RAZMERY = [
  { k: '3', n: '3 × 3 (три в ряд)', razmer: 3, nado: 3 },
  { k: '4', n: '4 × 4 (четыре в ряд)', razmer: 4, nado: 4 },
  { k: '10', n: '10 × 10 (пять в ряд)', razmer: 10, nado: 5 },
  { k: '15', n: '15 × 15 (пять в ряд)', razmer: 15, nado: 5 },
];

export const drugoy = (z) => (z === 'X' ? 'O' : 'X');
export const novoePole = (razmer) => Array(razmer * razmer).fill('');

/** Число выигрышных линий длиной nado на квадратном поле razmer × razmer. */
export function skolkoLiniy(razmer, nado) {
  if (nado < 2 || nado > razmer) return 0;
  const vdol = razmer * (razmer - nado + 1);
  const diag = (razmer - nado + 1) * (razmer - nado + 1);
  return 2 * vdol + 2 * diag;
}

/** Все возможные выигрышные линии на небольшом поле. */
export function vseLinii(razmer, nado) {
  const out = [];
  const dob = (r, c, dr, dc) => {
    const l = [];
    for (let i = 0; i < nado; i++) l.push((r + i * dr) * razmer + (c + i * dc));
    out.push(l);
  };
  for (let r = 0; r < razmer; r++) {
    for (let c = 0; c < razmer; c++) {
      if (c + nado <= razmer) dob(r, c, 0, 1);
      if (r + nado <= razmer) dob(r, c, 1, 0);
      if (r + nado <= razmer && c + nado <= razmer) dob(r, c, 1, 1);
      if (r + nado <= razmer && c - nado + 1 >= 0) dob(r, c, 1, -1);
    }
  }
  return out;
}

/** Поиск собранной линии длиной nado. Возвращает { znak, liniya } или null. */
export function liniyaPobedy(pole, razmer, nado) {
  const napravleniya = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < razmer; r++) {
    for (let c = 0; c < razmer; c++) {
      const z = pole[r * razmer + c];
      if (!z) continue;
      for (const [dr, dc] of napravleniya) {
        const krR = r + (nado - 1) * dr;
        const krC = c + (nado - 1) * dc;
        if (krR < 0 || krR >= razmer || krC < 0 || krC >= razmer) continue;
        let ok = true;
        const lin = [r * razmer + c];
        for (let i = 1; i < nado; i++) {
          const idx = (r + i * dr) * razmer + (c + i * dc);
          if (pole[idx] !== z) { ok = false; break; }
          lin.push(idx);
        }
        if (ok) return { znak: z, liniya: lin };
      }
    }
  }
  return null;
}

/** Итог партии: { konec, pobeditel: 'X'|'O'|'nichya'|null, liniya: number[] }. */
export function statusIgry(pole, razmer, nado, rezhim = 'obychnaya') {
  const p = liniyaPobedy(pole, razmer, nado);
  if (p) {
    const pobeditel = rezhim === 'perevernutaya' ? drugoy(p.znak) : p.znak;
    return { konec: true, pobeditel, liniya: p.liniya };
  }
  if (rezhim !== 'tri' && !pole.includes('')) {
    return { konec: true, pobeditel: 'nichya', liniya: [] };
  }
  return { konec: false, pobeditel: null, liniya: [] };
}

/** Сделать ход на копии поля с учётом режима «три фишки». */
export function sdelatHod(pole, ochered, idx, hod, rezhim = 'obychnaya') {
  const novPole = [...pole];
  const novOch = { X: [...(ochered?.X ?? [])], O: [...(ochered?.O ?? [])] };
  let ubrano = -1;
  if (rezhim === 'tri' && novOch[hod].length >= 3) {
    ubrano = novOch[hod].shift();
    novPole[ubrano] = '';
  }
  novPole[idx] = hod;
  if (rezhim === 'tri') novOch[hod].push(idx);
  return { pole: novPole, ochered: novOch, ubrano };
}

/* ---------- Точный полный перебор для 3 × 3 ---------- */

const LINII3 = vseLinii(3, 3);
const kesh3 = new Map();

function lin3(pole) {
  for (let i = 0; i < LINII3.length; i++) {
    const [a, b, c] = LINII3[i];
    if (pole[a] && pole[a] === pole[b] && pole[b] === pole[c]) return pole[a];
  }
  return '';
}

/**
 * Точная оценка позиции 3×3 с точки зрения игрока, чей сейчас ход:
 *  +1 — выигрыш, 0 — ничья, −1 — проигрыш.
 */
export function ocenka3x3(pole, hod, rezhim = 'obychnaya') {
  const r = rezhim === 'perevernutaya' ? 'p' : 'o';
  const klyuch = `${r}:${hod}:${pole.map((x) => x || '.').join('')}`;
  if (kesh3.has(klyuch)) return kesh3.get(klyuch);

  const l = lin3(pole);
  if (l) {
    const pob = r === 'p' ? drugoy(l) : l;
    const v = pob === hod ? 1 : -1;
    kesh3.set(klyuch, v);
    return v;
  }

  let estPustye = false;
  let luchshaya = -2;
  for (let i = 0; i < 9; i++) {
    if (pole[i]) continue;
    estPustye = true;
    pole[i] = hod;
    const oc = -ocenka3x3(pole, drugoy(hod), rezhim);
    pole[i] = '';
    if (oc > luchshaya) luchshaya = oc;
    if (luchshaya === 1) break;
  }
  const res = estPustye ? luchshaya : 0;
  kesh3.set(klyuch, res);
  return res;
}

const SLOVO_OC = { 1: 'победа', 0: 'ничья', '-1': 'проигрыш' };

/** Разбор каждой пустой клетки на поле 3×3. */
export function razbor3x3(pole, hod, rezhim = 'obychnaya') {
  const r = rezhim === 'perevernutaya' ? 'perevernutaya' : 'obychnaya';
  const kopi = [...pole];
  const st = statusIgry(kopi, 3, 3, r);
  if (st.konec) return [];
  const out = [];
  for (let i = 0; i < 9; i++) {
    if (kopi[i]) continue;
    kopi[i] = hod;
    const l = lin3(kopi);
    let oc;
    if (l) {
      const pob = r === 'perevernutaya' ? drugoy(l) : l;
      oc = pob === hod ? 1 : -1;
    } else if (!kopi.includes('')) {
      oc = 0;
    } else {
      oc = -ocenka3x3(kopi, drugoy(hod), r);
    }
    kopi[i] = '';
    out.push({ idx: i, ocenka: oc, slovo: SLOVO_OC[oc] });
  }
  return out;
}

/** Оценка хода в режиме «три фишки» (ограниченный перебор на глубину). */
function ocenkaTri(pole, ochered, hod, glubina, alpha, beta) {
  const l = lin3(pole);
  if (l) return l === hod ? 100 + glubina : -100 - glubina;
  if (glubina === 0) return 0;
  let best = -1000;
  for (let i = 0; i < 9; i++) {
    if (pole[i]) continue;
    const next = sdelatHod(pole, ochered, i, hod, 'tri');
    const sc = -ocenkaTri(next.pole, next.ochered, drugoy(hod), glubina - 1, -beta, -alpha);
    if (sc > best) best = sc;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best === -1000 ? 0 : best;
}

/* ---------- Эвристика и выбор хода для больших полей ---------- */

const VES_DLYA_LINII = {
  4: [0, 2, 18, 180, 100000],
  5: [0, 2, 14, 140, 1800, 1000000],
};

function oceniOkno(pole, idxList, znak, nado) {
  let moi = 0;
  let chuzh = 0;
  const vrag = drugoy(znak);
  for (let i = 0; i < idxList.length; i++) {
    const c = pole[idxList[i]];
    if (c === znak) moi++;
    else if (c === vrag) chuzh++;
  }
  if (moi > 0 && chuzh > 0) return 0;
  const tabl = VES_DLYA_LINII[nado] ?? [0, 2, 20, 200, 2000, 1000000];
  if (moi > 0) return tabl[moi];
  if (chuzh > 0) return -tabl[chuzh] * 1.15;
  return 0;
}

/** Быстрая оценка клетки для 4×4, 10×10, 15×15. */
function oceniKletku(pole, razmer, nado, idx, znak) {
  const r0 = Math.floor(idx / razmer);
  const c0 = idx % razmer;
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  let score = 0;
  for (const [dr, dc] of dirs) {
    for (let s = -(nado - 1); s <= 0; s++) {
      const r1 = r0 + s * dr;
      const c1 = c0 + s * dc;
      const r2 = r1 + (nado - 1) * dr;
      const c2 = c1 + (nado - 1) * dc;
      if (r1 < 0 || r1 >= razmer || c1 < 0 || c1 >= razmer) continue;
      if (r2 < 0 || r2 >= razmer || c2 < 0 || c2 >= razmer) continue;
      let moi = 0;
      let chuzh = 0;
      const vrag = drugoy(znak);
      for (let i = 0; i < nado; i++) {
        const val = pole[(r1 + i * dr) * razmer + (c1 + i * dc)];
        if (val === znak) moi++;
        else if (val === vrag) chuzh++;
      }
      if (moi > 0 && chuzh > 0) continue;
      if (moi === nado - 1) score += 200000;
      else if (chuzh === nado - 1) score += 120000;
      else if (moi === nado - 2) score += 4500;
      else if (chuzh === nado - 2) score += 3200;
      else if (moi === nado - 3) score += 350;
      else if (chuzh === nado - 3) score += 220;
      else if (moi > 0) score += 25;
      else if (chuzh > 0) score += 18;
      else score += 2;
    }
  }
  const centr = (razmer - 1) / 2;
  const dist = Math.abs(r0 - centr) + Math.abs(c0 - centr);
  score += Math.max(0, razmer - dist);
  return score;
}

function kandidaty(pole, razmer) {
  let estZanyatye = false;
  const set = new Set();
  for (let i = 0; i < pole.length; i++) {
    if (!pole[i]) continue;
    estZanyatye = true;
    const r = Math.floor(i / razmer);
    const c = i % razmer;
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < razmer && nc >= 0 && nc < razmer) {
          const idx = nr * razmer + nc;
          if (!pole[idx]) set.add(idx);
        }
      }
    }
  }
  if (!estZanyatye) {
    const mid = Math.floor(razmer / 2);
    return [mid * razmer + mid];
  }
  return [...set];
}

/** Оценка всего поля для глубины 1–2 на больших досках (использует список линий 4×4). */
function oceniPole(pole, linii, znak, nado) {
  let s = 0;
  for (let i = 0; i < linii.length; i++) s += oceniOkno(pole, linii[i], znak, nado);
  return s;
}

/** Проверка, выигрывает ли ход idx сразу (без изменения pole). */
export function srazuPobeda(pole, razmer, nado, idx, znak) {
  if (pole[idx]) return false;
  pole[idx] = znak;
  const p = liniyaPobedy(pole, razmer, nado);
  pole[idx] = '';
  return !!p;
}

/** Выбрать ход компьютера. Возвращает индекс клетки или -1, если ходов нет. */
export function hodII(pole, razmer, nado, hod, uroven = 'silnyy', rezhim = 'obychnaya', ochered = null, rnd = Math.random) {
  const pustye = [];
  for (let i = 0; i < pole.length; i++) if (!pole[i]) pustye.push(i);
  if (!pustye.length) return -1;

  // Лёгкий уровень
  if (uroven === 'legkiy') {
    if (rezhim === 'obychnaya' && rnd() < 0.35) {
      for (const i of pustye) if (srazuPobeda(pole, razmer, nado, i, hod)) return i;
    }
    if (razmer >= 10) {
      const k = kandidaty(pole, razmer);
      return k[Math.floor(rnd() * k.length)];
    }
    return pustye[Math.floor(rnd() * pustye.length)];
  }

  // Режим «три фишки» на 3×3
  if (razmer === 3 && rezhim === 'tri') {
    const och = ochered ?? { X: [], O: [] };
    if (uroven === 'sredniy' && rnd() < 0.35) {
      return pustye[Math.floor(rnd() * pustye.length)];
    }
    let best = -Infinity;
    let bestList = [];
    for (const i of pustye) {
      const next = sdelatHod(pole, och, i, hod, 'tri');
      const sc = -ocenkaTri(next.pole, next.ochered, drugoy(hod), 5, -10000, 10000);
      if (sc > best) { best = sc; bestList = [i]; }
      else if (sc === best) bestList.push(i);
    }
    return bestList[Math.floor(rnd() * bestList.length)];
  }

  // Поле 3×3: полный перебор (обычные и перевёрнутые)
  if (razmer === 3) {
    if (uroven === 'sredniy' && rnd() < 0.4) {
      // сначала пытаемся выиграть или не проиграть
      if (rezhim === 'obychnaya') {
        for (const i of pustye) if (srazuPobeda(pole, 3, 3, i, hod)) return i;
        for (const i of pustye) if (srazuPobeda(pole, 3, 3, i, drugoy(hod))) return i;
      }
      return pustye[Math.floor(rnd() * pustye.length)];
    }
    const r = razbor3x3(pole, hod, rezhim);
    let max = -2;
    for (const x of r) if (x.ocenka > max) max = x.ocenka;
    const luchshie = r.filter((x) => x.ocenka === max);
    // Предпочитаем центр, затем углы
    const prior = [4, 0, 2, 6, 8, 1, 3, 5, 7];
    luchshie.sort((a, b) => prior.indexOf(a.idx) - prior.indexOf(b.idx));
    if (uroven === 'silnyy') return luchshie[0].idx;
    return luchshie[Math.floor(rnd() * luchshie.length)].idx;
  }

  // Большие поля (4×4, 10×10, 15×15)
  const k = kandidaty(pole, razmer);
  const vrag = drugoy(hod);

  // Мгновенная победа / блок в обычном режиме
  if (rezhim === 'obychnaya') {
    for (const i of k) if (srazuPobeda(pole, razmer, nado, i, hod)) return i;
    for (const i of k) if (srazuPobeda(pole, razmer, nado, i, vrag)) return i;
  }

  if (uroven === 'sredniy' && rnd() < 0.3) {
    return k[Math.floor(rnd() * k.length)];
  }

  // Оценка каждого кандидата
  const scored = k.map((i) => ({ idx: i, sc: oceniKletku(pole, razmer, nado, i, hod) }));
  scored.sort((a, b) => b.sc - a.sc);

  // На поле 4×4 в сильном режиме делаем дополнительный просмотр на 1 ход вперёд
  if (razmer === 4 && uroven === 'silnyy' && k.length <= 12 && rezhim === 'obychnaya') {
    const linii = vseLinii(4, 4);
    let best = -Infinity;
    let bestIdx = scored[0].idx;
    for (const { idx } of scored.slice(0, 8)) {
      pole[idx] = hod;
      let worst = Infinity;
      const otvet = k.filter((x) => x !== idx);
      for (const j of otvet) {
        pole[j] = vrag;
        const val = liniyaPobedy(pole, 4, 4) ? -1000000 : oceniPole(pole, linii, hod, 4);
        pole[j] = '';
        if (val < worst) worst = val;
      }
      pole[idx] = '';
      if (worst > best) { best = worst; bestIdx = idx; }
    }
    return bestIdx;
  }

  return scored[0].idx;
}

/** Перевод строки-шаблона ('X.O/.X./...') в массив клеток и размер. */
export function izStroki(s) {
  const ryady = s.trim().split('/').map((r) => r.trim());
  const razmer = ryady.length;
  const pole = [];
  for (const r of ryady) {
    for (const ch of r) {
      if (ch === 'X' || ch === 'O') pole.push(ch);
      else pole.push('');
    }
  }
  return { pole, razmer };
}

/** Подпись клетки вида «B2» (столбец буквой, строка с 1). */
export function imyaKletki(idx, razmer) {
  const bukvy = 'ABCDEFGHIJKLMNO';
  const r = Math.floor(idx / razmer);
  const c = idx % razmer;
  return `${bukvy[c] ?? c + 1}${r + 1}`;
}

/** Полный подсчёт всех возможных партий 3 × 3 и различных позиций. */
export function podschetPartiy3x3() {
  const p = novoePole(3);
  let pobX = 0;
  let pobO = 0;
  let nich = 0;
  const unikalnye = new Set();
  const bezKonca = new Set();

  function dfs(hod) {
    const key = p.map((x) => x || '.').join('');
    unikalnye.add(key);
    const l = lin3(p);
    if (l) {
      if (l === 'X') pobX++;
      else pobO++;
      return;
    }
    let est = false;
    for (let i = 0; i < 9; i++) {
      if (p[i]) continue;
      est = true;
      p[i] = hod;
      dfs(drugoy(hod));
      p[i] = '';
    }
    if (!est) nich++;
    else bezKonca.add(key);
  }

  dfs('X');
  return {
    vsego: pobX + pobO + nich,
    pobX,
    pobO,
    nich,
    pozicii: unikalnye.size,
    bezKonca: bezKonca.size,
  };
}
