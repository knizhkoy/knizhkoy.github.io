// Работник для szhat-pdf.py: получает поток содержимого PDF, отдаёт такой же короче.
// Лишние знаки в координатах убирает, цепочки мелких кривых сливает в длинные с допуском GLAD.
// Обмен: [длина u32][масштаб f64][байты] -> [длина u32][байты]; длина 0xFFFFFFFF = отказ, дальше [длина][текст причины].
import { Buffer } from 'node:buffer';

const DOPUSK = Number(process.env.DOPUSK || 0.012);   // пунктов: округление
const GLAD = Number(process.env.GLAD || 0.06);        // пунктов: слияние у точных фигур (0,06 пт = 0,02 мм)
const OBVOD = Number(process.env.OBVOD || 0.19);      // пунктов: слияние у обведённых картинок (0,07 мм)

const f = (v, z) => {
  let t = v.toFixed(z);
  if (z) { let n = t.length; while (t[n - 1] === '0') n--; if (t[n - 1] === '.') n--; t = t.slice(0, n); }
  if (t.startsWith('0.')) t = t.slice(1); else if (t.startsWith('-0.')) t = '-' + t.slice(2);
  return t === '-0' || t === '' || t === '-' ? '0' : t;
};
const znakov = (k) => Math.max(0, Math.min(6, Math.ceil(Math.log10(0.5 * k / DOPUSK))));
const znach = (v, n) => v === 0 ? '0' : f(v, Math.max(0, Math.min(10, n - 1 - Math.floor(Math.log10(Math.abs(v))))));

// ——— слияние кривых (Шнайдер): точки X, Y -> список [c1x, c1y, c2x, c2y, x, y]
function vpisat(X, Y, a, b, tol, out, K) {
  const n = b - a + 1;
  const kas = (i, s) => {   // касательная внутрь от конца: у точных фигур своя, у обведённых по нескольким точкам
    if (K) { const [x, y] = s > 0 ? K.vyh[i] : K.vh[i]; if (x || y) return [x * s, y * s]; }
    let dx = 0, dy = 0;
    const m = Math.min(4, n - 1);
    for (let j = 1; j <= m; j++) { dx += X[i + s * j] - X[i]; dy += Y[i + s * j] - Y[i]; }
    const l = Math.hypot(dx, dy) || 1;
    return [dx / l, dy / l];
  };
  const kub = (a, b, t1, t2, glub) => {
    const n = b - a + 1, x0 = X[a], y0 = Y[a], x3 = X[b], y3 = Y[b];
    const hord = Math.hypot(x3 - x0, y3 - y0);
    if (n <= 2) {
      out.push([x0 + (x3 - x0) / 3, y0 + (y3 - y0) / 3, x3 - (x3 - x0) / 3, y3 - (y3 - y0) / 3, x3, y3, 1]);
      return;
    }
    const u = new Float64Array(n);
    for (let i = 1; i < n; i++) u[i] = u[i - 1] + Math.hypot(X[a + i] - X[a + i - 1], Y[a + i] - Y[a + i - 1]);
    const dl = u[n - 1] || 1;
    for (let i = 0; i < n; i++) u[i] /= dl;
    // прямая?
    if (hord > 0.5) {
      let mx = 0;
      for (let i = 1; i < n - 1; i++) mx = Math.max(mx, Math.abs((X[a + i] - x0) * (y3 - y0) - (Y[a + i] - y0) * (x3 - x0)) / hord);
      if (mx < tol * (K ? 0.35 : 0.45) && dl < hord * 1.02) { out.push([0, 0, 0, 0, x3, y3, 1]); return; }
    }
    let c, poh, gde;
    for (let pop = 0; pop < 5; pop++) {
      let c00 = 0, c01 = 0, c11 = 0, p0 = 0, p1 = 0;
      for (let i = 0; i < n; i++) {
        const t = u[i], s = 1 - t, b0 = s * s * s, b1 = 3 * t * s * s, b2 = 3 * t * t * s, b3 = t * t * t;
        const ax = t1[0] * b1, ay = t1[1] * b1, bx = t2[0] * b2, by = t2[1] * b2;
        c00 += ax * ax + ay * ay; c01 += ax * bx + ay * by; c11 += bx * bx + by * by;
        const rx = X[a + i] - (x0 * (b0 + b1) + x3 * (b2 + b3)), ry = Y[a + i] - (y0 * (b0 + b1) + y3 * (b2 + b3));
        p0 += ax * rx + ay * ry; p1 += bx * rx + by * ry;
      }
      const det = c00 * c11 - c01 * c01;
      let l1 = det ? (p0 * c11 - p1 * c01) / det : 0, l2 = det ? (c00 * p1 - c01 * p0) / det : 0;
      if (!(l1 > 1e-6 * dl) || !(l2 > 1e-6 * dl) || l1 > dl * 3 || l2 > dl * 3) l1 = l2 = dl / 3;
      const x1 = x0 + t1[0] * l1, y1 = y0 + t1[1] * l1, x2 = x3 + t2[0] * l2, y2 = y3 + t2[1] * l2;
      poh = 0; gde = a + (n >> 1);
      for (let i = 1; i < n - 1; i++) {
        const t = u[i], s = 1 - t, b0 = s * s * s, b1 = 3 * t * s * s, b2 = 3 * t * t * s, b3 = t * t * t;
        const d = Math.hypot(x0 * b0 + x1 * b1 + x2 * b2 + x3 * b3 - X[a + i], y0 * b0 + y1 * b1 + y2 * b2 + y3 * b3 - Y[a + i]);
        if (d > poh) { poh = d; gde = a + i; }
      }
      c = [x1, y1, x2, y2, x3, y3, 0];
      if (poh <= tol) { out.push(c); return; }
      if (poh > tol * 6) break;
      for (let i = 1; i < n - 1; i++) {   // уточнение параметра
        const t = u[i], s = 1 - t;
        const qx = s * s * s * x0 + 3 * t * s * s * x1 + 3 * t * t * s * x2 + t * t * t * x3 - X[a + i];
        const qy = s * s * s * y0 + 3 * t * s * s * y1 + 3 * t * t * s * y2 + t * t * t * y3 - Y[a + i];
        const ax = 3 * (s * s * (x1 - x0) + 2 * s * t * (x2 - x1) + t * t * (x3 - x2)), ay = 3 * (s * s * (y1 - y0) + 2 * s * t * (y2 - y1) + t * t * (y3 - y2));
        const bx = 6 * (s * (x2 - 2 * x1 + x0) + t * (x3 - 2 * x2 + x1)), by = 6 * (s * (y2 - 2 * y1 + y0) + t * (y3 - 2 * y2 + y1));
        const zn = ax * ax + ay * ay + qx * bx + qy * by;
        if (zn) { const nt = t - (qx * ax + qy * ay) / zn; if (nt > 0 && nt < 1) u[i] = nt; }
      }
    }
    // делим в худшем месте
    if (gde - a < 1) gde = a + 1; if (b - gde < 1) gde = b - 1;
    if (K && (K.vyh[gde][0] || K.vyh[gde][1]) && (K.vh[gde][0] || K.vh[gde][1])) {
      const [vx, vy] = K.vh[gde], [ux, uy] = K.vyh[gde];
      kub(a, gde, t1, [-vx, -vy], glub + 1); kub(gde, b, [ux, uy], t2, glub + 1); return;
    }
    const l = Math.max(a, gde - 3), r = Math.min(b, gde + 3);
    let dx = X[l] - X[r], dy = Y[l] - Y[r]; const q = Math.hypot(dx, dy) || 1; dx /= q; dy /= q;
    kub(a, gde, t1, [dx, dy], glub + 1); kub(gde, b, [-dx, -dy], t2, glub + 1);
  };
  kub(a, b, kas(a, 1), kas(b, -1), 0);
}

// один подконтур: seg = [[x,y] | [x1,y1,x2,y2,x,y]], начало x0, y0
function slit(x0, y0, seg, tol, shag, tochno) {
  const X = [x0], Y = [y0], ugol = [];
  const K = tochno ? { vh: [[0, 0]], vyh: [[0, 0]] } : null;
  const ed = (x, y) => { const l = Math.hypot(x, y); return l > 1e-9 ? [x / l, y / l] : [0, 0]; };
  const tk = (kon, nach) => { K.vh.push(kon); K.vyh.push(nach); };
  let px = x0, py = y0;
  for (const s of seg) {
    if (s.length === 2) {
      const d = Math.hypot(s[0] - px, s[1] - py), n = Math.max(1, Math.min(400, Math.ceil(d / (shag * 2))));
      // длинная прямая – отдельным отрезком
      if (d > shag * 12) { ugol.push(X.length - 1); X.push(s[0]); Y.push(s[1]); ugol.push(X.length - 1); if (K) { const e = ed(s[0] - px, s[1] - py); K.vyh[K.vyh.length - 1] = e; tk(e, [0, 0]); } }
      else for (let i = 1; i <= n; i++) { if (K) { const e = ed(s[0] - px, s[1] - py); K.vyh[K.vyh.length - 1] = e; tk(e, i < n ? e : [0, 0]); } X.push(px + (s[0] - px) * i / n); Y.push(py + (s[1] - py) * i / n); }
    } else {
      const [x1, y1, x2, y2, x3, y3] = s;
      const d = Math.hypot(x1 - px, y1 - py) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2);
      const n = Math.max(K ? 3 : 1, Math.min(200, Math.ceil(d / shag)));
      if (d < 1e-9) continue;
      if (K) { let e = ed(x1 - px, y1 - py); if (!e[0] && !e[1]) e = ed(x2 - px, y2 - py); if (!e[0] && !e[1]) e = ed(x3 - px, y3 - py); K.vyh[K.vyh.length - 1] = e; }
      for (let i = 1; i <= n; i++) {
        const t = i / n, q = 1 - t, b0 = q * q * q, b1 = 3 * t * q * q, b2 = 3 * t * t * q, b3 = t * t * t;
        X.push(px * b0 + x1 * b1 + x2 * b2 + x3 * b3); Y.push(py * b0 + y1 * b1 + y2 * b2 + y3 * b3);
        if (K) {
          let e = i < n ? ed(q * q * (x1 - px) + 2 * q * t * (x2 - x1) + t * t * (x3 - x2), q * q * (y1 - py) + 2 * q * t * (y2 - y1) + t * t * (y3 - y2)) : ed(x3 - x2, y3 - y2);
          if (i === n && !e[0] && !e[1]) e = ed(x3 - x1, y3 - y1);
          tk(e, i < n ? e : [0, 0]);
        }
      }
    }
    px = s[s.length - 2]; py = s[s.length - 1];
  }
  const n = X.length;
  // углы: поворот на окне в несколько точек
  const W = K ? 1 : 6, ug = new Float64Array(n);
  for (let i = 1; i < n - 1; i++) {
    if (K) { const a = K.vh[i], b = K.vyh[i]; ug[i] = Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])) > 0.12 ? 1 + i * 1e-9 : 0; continue; }
    const l = Math.max(0, i - W), r = Math.min(n - 1, i + W);
    const ax = X[i] - X[l], ay = Y[i] - Y[l], bx = X[r] - X[i], by = Y[r] - Y[i];
    ug[i] = Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by));
  }
  const kraya = new Set([0, n - 1, ...ugol]);
  for (let i = 1; i < n - 1; i++) {
    if (ug[i] < 0.8) continue;
    let mx = true;
    if (!K) for (let j = Math.max(1, i - W); j <= Math.min(n - 2, i + W); j++) if (ug[j] > ug[i] || (ug[j] === ug[i] && j < i)) { mx = false; break; }
    if (mx) kraya.add(i);
  }
  const k = [...kraya].sort((a, b) => a - b), out = [];
  for (let i = 1; i < k.length; i++) vpisat(X, Y, k[i - 1], k[i], tol, out, K);
  return out;
}

class Slozhno extends Error {}
const BEL = new Uint8Array(256); for (const c of [0, 9, 10, 12, 13, 32]) BEL[c] = 1;
const RAZ = new Uint8Array(256); for (const c of '()<>[]{}/%') RAZ[c.charCodeAt(0)] = 1;

function potok(b, baza) {
  const out = [], n = b.length;
  let st = [], i = 0, k = baza, z = znakov(k);
  const stek = [];
  let put = null;   // подконтуры пути: { x, y, seg, zakr }
  const TOCH = new Set(['m', 'l', 'c', 'v', 'y', 're', 'h']);
  const cel = () => put.every((p) => Number.isInteger(p.x) && Number.isInteger(p.y) && (p.seg || []).every((s) => s.every(Number.isInteger)));
  const vypusk = () => {
    if (!put) return;
    const c0 = cel(), zc = c0 && k < 0.36 ? 0 : z;
    const P = (v) => f(v, zc);
    for (const p of put) {
      if (p.re) { out.push(p.re.map((v) => f(v, z)).join(' ') + ' re'); continue; }
      let cx = P(p.x), cy = P(p.y);
      const pishem = (seg) => {
        const r = [];
        cx = P(p.x); cy = P(p.y);
        for (const s of seg) {
          const x = P(s.at(-2)), y = P(s.at(-1));
          if (s.length === 2) { if (x === cx && y === cy && seg.length > 1) continue; r.push(`${x} ${y} l`); }
          else {
            const a = P(s[0]), b = P(s[1]), c = P(s[2]), d = P(s[3]);
            if (a === cx && b === cy) r.push(c === x && d === y ? (x === cx && y === cy ? '' : `${x} ${y} l`) : `${c} ${d} ${x} ${y} v`);
            else if (c === x && d === y) r.push(`${a} ${b} ${x} ${y} y`);
            else r.push(`${a} ${b} ${c} ${d} ${x} ${y} c`);
          }
          cx = x; cy = y;
        }
        return r.filter(Boolean);
      };
      let r = pishem(p.seg);
      const kr = p.seg.filter((s) => s.length > 2).length;
      if (kr >= 6) {
        const tol = c0 ? Math.min(0.65, OBVOD / k) : GLAD / k, novye = slit(p.x, p.y, p.seg, tol, c0 ? Math.max(tol, 0.6) : tol * 3, !c0);
        const q = pishem(novye.map((s) => s[6] ? [s[4], s[5]] : s.slice(0, 6)));
        if (q.join('\n').length < r.join('\n').length * 0.93) r = q;
      }
      out.push(`${P(p.x)} ${P(p.y)} m`);
      if (r.length) out.push(r.join('\n'));
      if (p.zakr) out.push('h');
    }
    put = null;
  };
  while (i < n) {
    const c = b[i];
    if (BEL[c]) { i++; continue; }
    const s = i;
    if (c === 40) {            // (
      let g = 0;
      for (; i < n; i++) { if (b[i] === 92) { i++; continue; } if (b[i] === 40) g++; else if (b[i] === 41 && --g === 0) { i++; break; } }
      st.push(b.latin1Slice(s, i)); continue;
    }
    if (c === 60) {
      if (b[i + 1] === 60) { i += 2; st.push('<<'); continue; }
      while (i < n && b[i] !== 62) i++; i++; st.push(b.latin1Slice(s, i)); continue;
    }
    if (c === 62) { i += 2; st.push('>>'); continue; }
    if (c === 91 || c === 93) { i++; st.push(String.fromCharCode(c)); continue; }
    if (c === 37) { while (i < n && b[i] !== 10 && b[i] !== 13) i++; continue; }
    if (c === 123 || c === 125 || c === 41) throw new Slozhno('скобка');
    i++;
    while (i < n && !BEL[b[i]] && !RAZ[b[i]]) i++;
    const w = b.latin1Slice(s, i);
    if (c === 47 || (c >= 48 && c <= 57) || c === 45 || c === 46 || c === 43 || w === 'true' || w === 'false' || w === 'null') { st.push(w); continue; }
    // оператор
    if (w === 'BI' || w === 'ID') throw new Slozhno('встроенная картинка');
    if (TOCH.has(w)) {
      const a = st.map(Number); st = [];
      if (a.some(Number.isNaN)) throw new Slozhno('не число в пути');
      put ??= [];
      let p = put.at(-1);
      if (w === 'm') { put.push({ x: a[0], y: a[1], seg: [] }); continue; }
      if (w === 're') { put.push({ re: a }); continue; }
      if (!p || p.re) throw new Slozhno('путь без начала');
      if (w === 'h') { p.zakr = true; continue; }
      if (p.zakr) { p = { x: p.x, y: p.y, seg: [] }; put.push(p); }
      const pr = p.seg.at(-1), px = pr ? pr.at(-2) : p.x, py = pr ? pr.at(-1) : p.y;
      p.seg.push(w === 'l' ? [a[0], a[1]] : w === 'c' ? a : w === 'v' ? [px, py, ...a] : [a[0], a[1], a[2], a[3], a[2], a[3]]);
      continue;
    }
    vypusk();
    if (w === 'cm') {
      const a = st.map(Number);
      k *= Math.sqrt(Math.max(Math.abs(a[0] * a[3] - a[1] * a[2]), 1e-18)); z = znakov(k);
      st = [...a.slice(0, 4).map((v) => znach(v, 7)), ...a.slice(4).map((v) => znach(v, 8))];
    } else if (w === 'q') stek.push(k);
    else if (w === 'Q') { if (!stek.length) throw new Slozhno('лишний Q'); k = stek.pop(); z = znakov(k); }
    else if (w === 'w') st = st.map((v) => znach(Number(v), 5));
    out.push(st.length ? st.join(' ') + ' ' + w : w);
    st = [];
  }
  vypusk();
  if (st.length) throw new Slozhno('хвост');
  return Buffer.from(out.join('\n') + '\n', 'latin1');
}

let bufy = [], vsego = 0;
process.stdin.on('data', (d) => {
  bufy.push(d); vsego += d.length;
  for (;;) {
    if (vsego < 12) return;
    let b = bufy.length > 1 ? Buffer.concat(bufy) : bufy[0]; bufy = [b];
    const n = b.readUInt32LE(0);
    if (vsego < 12 + n) { return; }
    const baza = b.readDoubleLE(4), t = b.subarray(12, 12 + n);
    b = b.subarray(12 + n); bufy = [b]; vsego = b.length;
    const h = Buffer.alloc(4);
    try { const r = potok(t, baza); h.writeUInt32LE(r.length); process.stdout.write(Buffer.concat([h, r])); }
    catch (e) {
      const m = Buffer.from(e instanceof Slozhno ? e.message : 'СБОЙ ' + e.message), l = Buffer.alloc(4);
      h.writeUInt32LE(0xFFFFFFFF); l.writeUInt32LE(m.length); process.stdout.write(Buffer.concat([h, l, m]));
    }
  }
});
