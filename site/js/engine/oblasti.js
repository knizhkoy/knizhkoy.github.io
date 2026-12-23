// Области рисунка для раскрашивания на экране: всё, что обведено линией. Краска не вытекает и через разрыв линии.
// Размеры в точках — для листа А4 с длинной стороной 1400 точек.

const SVET = 200; // светлее — бумага, темнее — линия
const ZAZOR = 6; // линии с разрывом до двух зазоров считаются сомкнутыми
const PROEM = 24; // то же для фона: между лапами или под животом контур бывает открыт широко
const MELOCH = 60; // меньше — соринка между штрихами, отдельно её не закрасить
const MALAYA = 1500; // через узкий проход такая область — часть соседней, а две больших — разные
const FIGURA = 4000; // больше — фигура, которая слилась с фоном через проём

/** Рамка рисунка на листе, с небольшим полем: [x, y, ширина, высота]. */
export function ramka(seryj, w, h, pole = 12) {
  let [x1, y1, x2, y2] = [w, h, -1, -1];
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (seryj[i] <= SVET) { if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; y2 = y; }
  if (x2 < 0) return [0, 0, w, h];
  [x1, y1, x2, y2] = [Math.max(0, x1 - pole), Math.max(0, y1 - pole), Math.min(w, x2 + pole + 1), Math.min(h, y2 + pole + 1)];
  return [x1, y1, x2 - x1, y2 - y1];
}

/**
 * Рисунок в оттенках серого → номер области у каждой точки, от 1 до skolko. Точка под линией — у ближайшей области,
 * поэтому между краской и линией не остаётся белой каймы. ramki — [x1, y1, x2, y2] каждой области подряд.
 */
export function oblasti(seryj, w, h) {
  const n = w * h;
  const nomer = new Int32Array(n);
  const ochered = new Int32Array(n);
  const bumaga = new Uint8Array(n);
  for (let i = 0; i < n; i++) bumaga[i] = seryj[i] > SVET ? 1 : 0;

  /** Оставить на карте только то, что дальше зазора от её края; край листа не в счёт. */
  const otojti = (karta, zazor) => {
    const proyti = (skolko, dlina, nach, shag) => {
      const byla = new Uint8Array(dlina);
      for (let r = 0; r < skolko; r++) {
        const s0 = nach(r);
        for (let k = 0; k < dlina; k++) byla[k] = karta[s0 + k * shag];
        for (let k = 0, s = -Infinity; k < dlina; k++) { if (!byla[k]) s = k; else if (k - s <= zazor) karta[s0 + k * shag] = 0; }
        for (let k = dlina - 1, s = Infinity; k >= 0; k--) { if (!byla[k]) s = k; else if (s - k <= zazor) karta[s0 + k * shag] = 0; }
      }
    };
    proyti(h, w, (r) => r * w, 1);
    proyti(w, h, (r) => r, w);
    return karta;
  };
  const sosedi = (i, fn) => { const x = i % w; if (x) fn(i - 1); if (x < w - 1) fn(i + 1); if (i >= w) fn(i - w); if (i < n - w) fn(i + w); };
  /** Разметить всё, что соединено с точкой по этой карте; вернёт, сколько точек вышло. */
  const razlit = (nachalo, karta, id) => {
    let konec = 1;
    ochered[0] = nachalo;
    nomer[nachalo] = id;
    for (let a = 0; a < konec; a++) sosedi(ochered[a], (j) => { if (karta[j] && !nomer[j]) { nomer[j] = id; ochered[konec++] = j; } });
    return konec;
  };
  /** Расширить размеченное по карте (без карты — везде). vstrecha — где сошлись две области. */
  const rasshirit = (karta, vstrecha) => {
    let konec = 0;
    for (let i = 0; i < n; i++) if (nomer[i]) ochered[konec++] = i;
    for (let a = 0; a < konec; a++) { const i = ochered[a]; sosedi(i, (j) => { if (karta && !karta[j]) return; if (!nomer[j]) { nomer[j] = nomer[i]; ochered[konec++] = j; } else if (vstrecha && nomer[j] !== nomer[i]) vstrecha(nomer[i], nomer[j]); }); }
  };

  const ploshchad = [0];
  const glavnyj = [0];
  const novaya = (tochek) => { ploshchad.push(tochek); glavnyj.push(glavnyj.length); };
  const koren = (k) => { while (glavnyj[k] !== k) k = glavnyj[k]; return k; };

  const daleko = otojti(Uint8Array.from(bumaga), ZAZOR);
  for (let i = 0; i < n; i++) if (daleko[i] && !nomer[i]) novaya(razlit(i, daleko, glavnyj.length));
  rasshirit(bumaga, (p, q) => {
    const [a, b] = [koren(p), koren(q)];
    if (a === b || Math.min(ploshchad[a], ploshchad[b]) >= MALAYA) return;
    const [bolshaya, malaya] = ploshchad[a] >= ploshchad[b] ? [a, b] : [b, a];
    glavnyj[malaya] = bolshaya;
    ploshchad[bolshaya] += ploshchad[malaya];
  });

  // Фон — то, что доходит до края листа. Фигуру, которая сообщается с ним через проём, отделяем
  const kraj = [];
  for (let x = 0; x < w; x++) kraj.push(x, n - 1 - x);
  for (let y = 0; y < h; y++) kraj.push(y * w, y * w + w - 1);
  const fon = new Set(kraj.map((i) => koren(nomer[i])).filter(Boolean));
  const svoj = new Uint8Array(n);
  for (let i = 0; i < n; i++) if (fon.has(koren(nomer[i]))) svoj[i] = 1;
  const seredina = otojti(Uint8Array.from(svoj), PROEM);
  const byl = nomer.slice();
  const pervaya = glavnyj.length;
  const otkuda = [];
  for (let i = 0; i < n; i++) if (svoj[i]) nomer[i] = 0;
  for (const i of kraj) if (seredina[i] && !nomer[i]) razlit(i, seredina, koren(byl[i]));
  for (let i = 0; i < n; i++) {
    if (!seredina[i] || nomer[i]) continue;
    const tochek = razlit(i, seredina, glavnyj.length);
    if (tochek >= FIGURA) { otkuda.push(koren(byl[i])); novaya(tochek); }
    else for (let a = 0; a < tochek; a++) { nomer[ochered[a]] = 0; seredina[ochered[a]] = 0; }
  }
  rasshirit(svoj);
  for (let i = 0; i < n; i++) if (svoj[i] && !nomer[i]) nomer[i] = byl[i]; // фон без середины остаётся как был
  // Фигура обведена почти целиком. Открыто больше шести сотых границы — это просвет в фоне: небо между бабочками должно остаться одним
  const otkryto = new Int32Array(glavnyj.length);
  for (let i = 0; i < n; i++) if (nomer[i] >= pervaya) sosedi(i, (j) => { otkryto[nomer[i]] += !svoj[j] ? -1 : nomer[j] === nomer[i] ? 0 : 16; });
  otkuda.forEach((k, i) => { if (otkryto[pervaya + i] > 0) glavnyj[pervaya + i] = k; });

  // Узкие места: тонкий ободок, щель между линиями
  for (let i = 0; i < n; i++) {
    if (!bumaga[i] || nomer[i]) continue;
    const tochek = razlit(i, bumaga, glavnyj.length);
    if (tochek >= MELOCH) { novaya(tochek); continue; }
    for (let a = 0; a < tochek; a++) { nomer[ochered[a]] = 0; bumaga[ochered[a]] = 0; }
  }
  rasshirit();

  const podryad = new Map();
  const ramki = [0, 0, 0, 0];
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const k = koren(nomer[i]);
    if (!k) continue; // лист без единой области: сплошная краска
    let q = podryad.get(k);
    if (!q) { podryad.set(k, (q = podryad.size + 1)); ramki.push(x, y, x, y); }
    nomer[i] = q;
    q *= 4;
    if (x < ramki[q]) ramki[q] = x;
    if (x > ramki[q + 2]) ramki[q + 2] = x;
    ramki[q + 3] = y;
  }
  return { nomer, ramki, skolko: podryad.size };
}
