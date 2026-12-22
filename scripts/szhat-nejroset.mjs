// node szhat.mjs <model.onnx> <куда.onnx> — веса float32 → int8 (вчетверо меньше). Каждый крупный вес заменяется на int8 × множитель по каналам;
// при загрузке onnxruntime один раз превращает их обратно, поэтому скорость та же. Без сторонних пакетов: формат ONNX (protobuf) читаем и пишем сами.
import fs from 'node:fs';
const [from, to] = process.argv.slice(2);

function read(buf) {
  const out = [];
  let p = 0;
  const varint = () => { let r = 0n; for (let s = 0n; ; s += 7n) { const b = buf[p++]; r |= BigInt(b & 127) << s; if (b < 128) return r; } };
  while (p < buf.length) {
    const key = Number(varint());
    const [f, w] = [key >>> 3, key & 7];
    if (w === 0) { out.push({ f, w, v: varint() }); continue; }
    const n = w === 2 ? Number(varint()) : w === 5 ? 4 : w === 1 ? 8 : NaN;
    if (!(p + n <= buf.length)) throw new Error('не похоже на ONNX');
    out.push({ f, w, v: buf.subarray(p, p + n) });
    p += n;
  }
  return out;
}
const varint = (v) => { const b = []; for (let x = BigInt(v); ; x >>= 7n) { if (x < 128n) { b.push(Number(x)); return Buffer.from(b); } b.push(Number(x & 127n) | 128); } };
const write = (list) => Buffer.concat(list.flatMap(({ f, w, v }) => (w === 0 ? [varint((f << 3) | w), varint(v)] : w === 2 ? [varint((f << 3) | w), varint(v.length), v] : [varint((f << 3) | w), v])));
const text = (f, s) => ({ f, w: 2, v: Buffer.from(s) });
const num = (f, v) => ({ f, w: 0, v: BigInt(v) });
const bytes = (f, v) => ({ f, w: 2, v });
const all = (list, f) => list.filter((x) => x.f === f);
const one = (list, f) => all(list, f)[0]?.v;
const str = (v) => Buffer.from(v ?? []).toString();
const tensor = (name, type, dims, raw) => bytes(5, write([...dims.map((d) => num(1, d)), num(2, type), text(8, name), bytes(9, Buffer.from(raw.buffer, raw.byteOffset, raw.byteLength))]));

const model = read(fs.readFileSync(from));
const graph = read(one(model, 7));
const nodes = all(graph, 1).map((n) => { const x = read(n.v); return { op: str(one(x, 4)), in: all(x, 1).map((i) => str(i.v)), out: all(x, 2).map((i) => str(i.v)) }; });
console.log('слои:', Object.entries(nodes.reduce((s, n) => ({ ...s, [n.op]: (s[n.op] ?? 0) + 1 }), {})).map(([k, v]) => `${k} ${v}`).join(', '));
console.log('версия набора:', all(model, 8).map((o) => { const x = read(o.v); return `${str(one(x, 1)) || 'основной'} ${one(x, 2)}`; }).join(', '), '; входы:', all(graph, 11).map((i) => str(one(read(i.v), 1))).join(', '));

const extra = [];
let packed = 0;
const rest = graph.flatMap((x) => {
  if (x.f !== 5) return [x];
  const t = read(x.v);
  const name = str(one(t, 8));
  // dims бывают и по одному, и списком подряд
  const dims = all(t, 1).flatMap((d) => (d.w === 0 ? [Number(d.v)] : (() => { const o = []; let [r, s] = [0, 0]; for (const b of d.v) { r += (b & 127) * 2 ** s; s += 7; if (b < 128) { o.push(r); [r, s] = [0, 0]; } } return o; })()));
  const count = dims.reduce((a, b) => a * b, 1);
  const raw = one(t, 9);
  if (Number(one(t, 2)) !== 1 || count < 2000 || !raw) return [x];
  const src = new Float32Array(Uint8Array.from(raw).buffer);
  const step = count / dims[0];
  const scale = new Float32Array(dims[0]);
  const q = new Int8Array(count);
  for (let c = 0; c < dims[0]; c++) {
    let top = 0;
    for (let i = 0; i < step; i++) top = Math.max(top, Math.abs(src[c * step + i]));
    scale[c] = top / 127 || 1;
    for (let i = 0; i < step; i++) q[c * step + i] = Math.round(src[c * step + i] / scale[c]);
  }
  packed += count;
  const to1 = bytes(5, write([text(1, 'to'), num(3, 1), num(20, 2)]));
  extra.push(bytes(1, write([text(1, `${name}__q`), text(2, `${name}__f`), text(3, `${name}__cast`), text(4, 'Cast'), to1])));
  extra.push(bytes(1, write([text(1, `${name}__f`), text(1, `${name}__s`), text(2, name), text(3, `${name}__mul`), text(4, 'Mul')])));
  return [tensor(`${name}__q`, 3, dims, q), tensor(`${name}__s`, 1, dims.map((d, i) => (i ? 1 : d)), scale)];
});
const out = write(model.map((x) => (x.f === 7 ? bytes(7, write([...extra, ...rest])) : x)));
fs.writeFileSync(to, out);
console.log(`весов сжато ${packed}, было ${fs.statSync(from).size}, стало ${out.length} байт`);
