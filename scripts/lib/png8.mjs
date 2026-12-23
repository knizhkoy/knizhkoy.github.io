// PNG с прозрачностью и не больше 256 цветов: плоский рисунок весит в 3–5 раз меньше, а на вид такой же.
import { crc32, deflateSync, inflateSync } from 'node:zlib';

const PODPIS = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const blok = (tip, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length); b.write(tip, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };

/** PNG из браузера (8 бит, RGB или RGBA, без чересстрочности) → { w, h, rgba }. */
export function razobrat(png) {
  let [w, h, k] = [0, 0, 4];
  const d = [];
  for (let i = 8; i < png.length;) {
    const n = png.readUInt32BE(i); const tip = png.toString('latin1', i + 4, i + 8); const b = png.subarray(i + 8, i + 8 + n);
    if (tip === 'IHDR') { [w, h, k] = [b.readUInt32BE(0), b.readUInt32BE(4), { 2: 3, 6: 4 }[b[9]]]; if (!k || b[8] !== 8 || b[12]) throw new Error('такой PNG не разбираем'); }
    if (tip === 'IDAT') d.push(b);
    i += 12 + n;
  }
  const s = inflateSync(Buffer.concat(d)); const shag = w * k; const p = new Uint8Array(shag * h);
  for (let y = 0; y < h; y++) {
    const f = s[y * (shag + 1)];
    for (let x = 0; x < shag; x++) {
      const [a, b, c] = [x >= k ? p[y * shag + x - k] : 0, y ? p[(y - 1) * shag + x] : 0, x >= k && y ? p[(y - 1) * shag + x - k] : 0];
      const [pa, pb, pc] = [Math.abs(b - c), Math.abs(a - c), Math.abs(a + b - 2 * c)];
      p[y * shag + x] = s[y * (shag + 1) + 1 + x] + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f];
    }
  }
  if (k === 4) return { w, h, rgba: p };
  const rgba = new Uint8Array(w * h * 4).fill(255);
  for (let i = 0; i < w * h; i++) rgba.set(p.subarray(i * 3, i * 3 + 3), i * 4);
  return { w, h, rgba };
}

/** Палитра: самые частые цвета как есть, остальные — делением пополам по самой разной составляющей. */
function palitra(schet, skolko) {
  const vse = [...schet].map(([c, n]) => [c & 255, (c >>> 8) & 255, (c >>> 16) & 255, c >>> 24, n]).sort((a, b) => b[4] - a[4]);
  if (vse.length <= skolko) return vse.map((q) => q.slice(0, 4));
  const tochnye = vse.slice(0, skolko >> 2);
  const korobka = (sp) => { let luchshe = [-1, 0]; const n = sp.reduce((s, q) => s + q[4], 0); for (let k = 0; k < 4; k++) { const sr = sp.reduce((s, q) => s + q[k] * q[4], 0) / n; const r = sp.reduce((s, q) => s + (q[k] - sr) ** 2 * q[4], 0); if (r > luchshe[0]) luchshe = [r, k, sr]; } return { sp, r: luchshe[0], k: luchshe[1], sr: luchshe[2], n }; };
  const kor = [korobka(vse.slice(tochnye.length))];
  while (kor.length < skolko - tochnye.length) {
    const i = kor.reduce((m, q, j) => (q.sp.length > 1 && q.r > (kor[m].sp.length > 1 ? kor[m].r : -1) ? j : m), 0);
    const { sp, k, sr } = kor[i];
    const [a, b] = [sp.filter((q) => q[k] <= sr), sp.filter((q) => q[k] > sr)];
    if (!a.length || !b.length) break;
    kor.splice(i, 1, korobka(a), korobka(b));
  }
  return [...tochnye.map((q) => q.slice(0, 4)), ...kor.map(({ sp, n }) => [0, 1, 2, 3].map((k) => Math.round(sp.reduce((s, q) => s + q[k] * q[4], 0) / n)))];
}

/** { w, h, rgba } → PNG с палитрой. dpi — чтобы Word и печать знали настоящий размер. */
export function png8({ w, h, rgba }, { cvetov = 256, dpi = 150 } = {}) {
  const p = new Uint32Array(w * h);
  const schet = new Map();
  for (let i = 0; i < p.length; i++) { const a = rgba[i * 4 + 3]; p[i] = a ? (rgba[i * 4] | (rgba[i * 4 + 1] << 8) | (rgba[i * 4 + 2] << 16) | (a << 24)) >>> 0 : 0; schet.set(p[i], (schet.get(p[i]) ?? 0) + 1); }
  const pal = palitra(schet, cvetov).sort((a, b) => a[3] - b[3]); // прозрачные вперёд: список прозрачностей короче
  const nomer = new Map();
  for (const c of schet.keys()) {
    const [r, g, b, a] = [c & 255, (c >>> 8) & 255, (c >>> 16) & 255, c >>> 24];
    let [luchshe, gde] = [Infinity, 0];
    pal.forEach((q, i) => { const s = Math.min(a, q[3]) / 255; const d = 3 * (a - q[3]) ** 2 + s * ((r - q[0]) ** 2 + (g - q[1]) ** 2 + (b - q[2]) ** 2); if (d < luchshe) [luchshe, gde] = [d, i]; });
    nomer.set(c, gde);
  }
  const bit = pal.length <= 2 ? 1 : pal.length <= 4 ? 2 : pal.length <= 16 ? 4 : 8;
  const shag = Math.ceil((w * bit) / 8);
  const s = Buffer.alloc((shag + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) s[y * (shag + 1) + 1 + ((x * bit) >> 3)] |= nomer.get(p[y * w + x]) << (8 - bit - ((x * bit) % 8));
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w); ihdr.writeUInt32BE(h, 4); ihdr[8] = bit; ihdr[9] = 3;
  const phys = Buffer.alloc(9); const nm = Math.round(dpi / 0.0254); phys.writeUInt32BE(nm); phys.writeUInt32BE(nm, 4); phys[8] = 1;
  const alfa = pal.map((q) => q[3]); while (alfa.length && alfa[alfa.length - 1] === 255) alfa.pop();
  return Buffer.concat([PODPIS, blok('IHDR', ihdr), blok('pHYs', phys), blok('PLTE', Buffer.from(pal.flatMap((q) => q.slice(0, 3)))), ...(alfa.length ? [blok('tRNS', Buffer.from(alfa))] : []), blok('IDAT', deflateSync(s, { level: 9, memLevel: 9 })), blok('IEND', Buffer.alloc(0))]);
}
