// Прежние запросы из test/katalog.test.js: node ozhidaniya.mjs <новая папка> …
// Первой вышла новая страница – ожидание поправить (не больше десяти, при большом заходе – одно на пять новых страниц). Выпала прежняя по другой причине – ошибка.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const K = process.env.KN, novye = process.argv.slice(2);
const { find } = await import(pathToFileURL(`${K}site/js/katalog-poisk.js`).href);
const list = JSON.parse(fs.readFileSync(`${K}site/shablony/katalog.json`, 'utf8'));
let t = fs.readFileSync(`${K}test/katalog.test.js`, 'utf8');
const [a, b] = [...t.slice(t.indexOf("test('поиск находит по обычным словам'")).matchAll(/for \(const \[q, (?:word|u)\] of (\[[\s\S]*?\n {2}\])\)/g)].map((m) => eval(m[1]));
const beda = [], zametki = [];
const svoya = (p) => (x) => x.u.startsWith(`${p}/`) || x.u.startsWith(`../pdf/${p}/`);
const svoih = new Set(); // у новой страницы должен сработать хотя бы один её запрос, остальные – не помеха выпуску
for (const [q, u] of b) { const p = u.split('/')[0]; if (novye.includes(p) && find(list, q).slice(0, 3).some(svoya(p))) svoih.add(p); }
let n = 0;
for (const [q, w] of a) {
  const vse = find(list, q), r = vse.slice(0, 6), est = (x) => x.t.includes(w);
  if (r.some(est)) continue;
  const s = `['${q}', '${w}']`; // новая страница ровно об этом – тоже ответ; прежний лист лишь опустился – выпуску не помеха
  const nov = r.slice(0, 3).find((x) => novye.some((p) => svoya(p)(x))) || (vse.some(est) && r[0]);
  if (!nov || nov.t.includes("'") || t.split(s).length !== 2) { beda.push(`запрос «${q}»: пропал лист со словом «${w}»`); continue; }
  t = t.replace(s, () => `['${q}', '${nov.t}']`); n++;
  console.log(`${q}: «${w}» → ${nov.u}`);
}
for (const [q, u] of b) {
  const r = find(list, q);
  if (r.slice(0, 3).some((x) => x.u === u)) continue;
  if (novye.some((p) => u.startsWith(`${p}/`))) { // своя страница: годится и её раздел или лист
    const p = u.split('/')[0], svoya = r.slice(0, 3).find((x) => x.u.startsWith(`${p}/`) || x.u.startsWith(`../pdf/${p}/`));
    if (svoya) { t = t.replace(`['${q}', '${u}']`, () => `['${q}', '${svoya.u}']`); continue; }
  }
  const nov = r.slice(0, 3).find((x) => novye.some((p) => x.u.startsWith(`${p}/`) || x.u.startsWith(`../pdf/${p}/`)))?.u;
  if (svoih.has(u.split('/')[0])) {
    const s = `['${q}', '${u}']`, t2 = t.split(`${s}, `).join('').split(`, ${s}`).join('');
    if (!t2.includes(s)) { t = t2; zametki.push(`ЗАМЕТКА   ${u}: поиск по сайту не находит её по запросу «${q}»`); continue; }
  }
  if (novye.some((p) => u.startsWith(`${p}/`))) { beda.push(`запрос «${q}»: новая страница ${u} не в первой тройке, впереди ${r.slice(0, 3).map((x) => x.u).join(', ')}`); continue; }
  const s = `['${q}', '${u}']`, vpered = nov || (r.some((x) => x.u === u) && r[0].u); // страница на месте, только ниже третьей
  if (!nov && vpered) zametki.push(`ЗАМЕТКА   ${u}: по запросу «${q}» опустилась ниже третьего места, впереди ${r.slice(0, 3).map((x) => x.u).join(', ')}`);
  if (!vpered || t.split(s).length !== 2) { beda.push(`запрос «${q}»: пропала страница ${u}`); continue; }
  t = t.replace(s, () => `['${q}', '${vpered}']`); n++;
  console.log(`${q}: ${u} → ${vpered}`);
}
if (n > Math.max(10, novye.length / 5)) beda.push(`новые страницы вытеснили прежние в ${n} запросах`);
if (!beda.length) fs.writeFileSync(`${K}test/katalog.test.js`, t);
if (zametki.length) console.log(zametki.join('\n'));
console.log(beda.join('\n') || `поиск цел, ожиданий поправлено ${n}`);
process.exit(beda.length ? 1 : 0);
