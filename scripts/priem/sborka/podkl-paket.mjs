// Подключает страницы пакета к каталогу, поиску, главной и проверкам. Запускает priem.py: KN – копия сайта, PAKET – распакованный пакет, SBORKA – эта папка.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
const K = process.env.KN, S = process.env.SBORKA, P0 = process.env.PAKET;
process.env.BEZ_NOMERA = '1'; // номер выпуска ставит priem.py, один на пачку
const gotovo = new Map();
const chitat = (P) => gotovo.get(P) ?? readFileSync(P, 'utf8').replace(/\r\n/g, '\n');
const zamena = (F, ...pary) => { const P = F.startsWith(S) ? F : K + F; let t = chitat(P); for (const [a, b] of pary) { const n = t.split(a).length - 1; if (n !== 1) throw new Error(`${F}: ${n} раз: ${a.slice(0, 140)}`); t = t.replace(a, () => b); } gotovo.set(P, t); };
const PR = existsSync(S + 'shk-pravki.json') ? JSON.parse(readFileSync(S + 'shk-pravki.json', 'utf8')) : {};
const tolko = (process.env.TOLKO || '').split(/\s+/).filter(Boolean);
let N = readdirSync(`${P0}/podklyuchenie`).filter((f) => f.endsWith('.json')).flatMap((f) => JSON.parse(readFileSync(`${P0}/podklyuchenie/${f}`, 'utf8'))).map((x) => ({ ...x, ...(PR[x.papka] || {}) }));
if (tolko.length) N = N.filter((x) => tolko.includes(x.papka));
if (!N.length) throw new Error('нечего подключать');
const q = (s) => String(s).replace(/\\/g, '').replace(/'/g, '’').replace(/\s+/g, ' ').trim();
const plohie = []; const str = (x, k, m) => { const s = q(x[k] || ''); if (!s) plohie.push(`${x.papka}: пусто ${k}`); if (m && s.length > m) plohie.push(`${x.papka}: ${k} ${s.length} знаков – «${s}»`); if (/занятие|занятия|подарок|пример/i.test(s)) plohie.push(`${x.papka}: ${k} запретное слово – «${s}»`); return s; };
const karta = (i) => `${i}/karta-${i}.webp`;
N = N.map((x) => ({ i: x.papka, n: str(x, 'nazvanie', 40), p: str(x, 'podpis', 40), s: str(x, 'poisk').replace(/,/g, ''), l: str(x, 'slova_listov'), z: x.zaprosy.map(q), r: (x.razdely || []).map((r) => r.map(q)), b: x.podborka.map(q), sos: x.sosedi, k: x.konteyner, pr: x.proverka || [] }));
for (const x of N) { for (const [a, , p] of x.r) { const h = readFileSync(`${K}site/shablony/${x.i}/index.html`, 'utf8'); if (!h.includes(`id="${a}"`)) plohie.push(`${x.i}: нет якоря ${a}`); if (p.length > 40) plohie.push(`${x.i}: подпись раздела длинная ${p}`); } for (const f of [`site/shablony/${x.i}/${x.b[0]}.webp`, `../knizhkoy-pdf/${x.i}/${x.b[0]}.pdf`, `site/shablony/${karta(x.i)}`, `site/shablony/${x.i}/${x.i}.webp`]) if (!existsSync(K + f)) plohie.push('нет файла ' + f); if (!/^[smivtcpz]( [smivtcpz])*$/.test(x.b[3] || '')) plohie.push(`${x.i}: метка подборки ${x.b[3]}`); }
if (plohie.length) { console.log('ПОПРАВИТЬ:\n' + plohie.join('\n')); if (!process.env.PROBA) process.exit(1); }
const DO = "  ['krossvordy/#onlayn', '";
zamena('scripts/make-katalog.mjs',
  ["  'razbor-slova-po-sostavu/': '", `${N.map((x) => `  '${x.i}/': '${x.s}',\n`).join('')}  'razbor-slova-po-sostavu/': '`],
  [DO, `${N.flatMap((x) => x.r.map(([a, t, p, w]) => `  ['${x.i}/#${a}', '${t}', '${p}', '${karta(x.i)}', '${w}'],\n`)).join('')}${DO}`],
  ['const LISTY_TEMY = {\n', `const LISTY_TEMY = {\n${N.map((x) => `  '${x.i}/': '${x.l}',\n`).join('')}`]);
zamena('test/katalog.test.js', ["['кроссворд', 'krossvordy/']", `${N.flatMap((x) => x.z.map((z) => `['${z}', '${x.i}/'], `)).join('')}['кроссворд', 'krossvordy/']`]);
const li = (p, put, n) => `<li><a href="${p}${put}">${n}</a></li>`;
zamena('site/index.html', [li('shablony/', 'cepi-pitaniya/', 'Цепи питания'), N.map((x) => li('shablony/', `${x.i}/`, x.n)).join('') + li('shablony/', 'cepi-pitaniya/', 'Цепи питания')]);
const posl = li('', 'generator-sluchaynyh-chisel/', 'Генератор случайных чисел');
zamena('site/shablony/index.html', [posl, posl + N.map((x) => li('', `${x.i}/`, x.n)).join('')]);
const SOSED = '    <a href="solnechnaya-sistema/"><img src="solnechnaya-sistema/karta-solnechnaya-sistema.webp"';
zamena('site/shablony/index.html', [SOSED, `${N.map((x) => `    <a href="${x.i}/"><img src="${karta(x.i)}" width="320" height="320" alt="" loading="lazy"><b>${x.n}</b><span>${x.p}</span></a>\n`).join('')}${SOSED}`]);
zamena(`${S}stranica-podborki.mjs`, ["    ['uravneniya/', 'uravneniya/shest-pravil-uravneniya'", `${N.map((x) => `    ['${x.i}/', '${x.i}/${x.b[0]}', '${x.b[1]}', '${x.b[2]}', '${x.b[3]}'],\n`).join('')}    ['uravneniya/', 'uravneniya/shest-pravil-uravneniya'`]);
const R = '<p>Рядом: ';
for (const x of N) for (const p of x.sos) { const F = `site/shablony/${p}/index.html`; if (!existsSync(K + F)) { console.log('нет такой страницы', p); continue; } const t = chitat(K + F); if (t.includes(`href="../${x.i}/"`)) continue; if (t.split(R).length === 2) zamena(F, [R, `${R}<a href="../${x.i}/">${/^[А-ЯЁA-Z]{2}/.test(x.n) ? x.n : x.n[0].toLowerCase() + x.n.slice(1)}</a>, `]); else { const v = [['<p class="links">Рядом: ', ' · '], ['<p>Ещё по теме: ', ', '], ['<p><b>Рядом</b> · ', ' · '], ['<h2>Рядом</h2><ul><li>', '</li><li>'], ['<dd>Есть ', ', ']].find(([q]) => t.split(q).length === 2); if (v) zamena(F, [v[0], `${v[0]}<a href="../${x.i}/">${/^[А-ЯЁA-Z]{2}/.test(x.n) ? x.n : x.n[0].toLowerCase() + x.n.slice(1)}</a>${v[1]}`]); else console.log('нет строки «Рядом»', p); } }
{ const F = 'site/js/stats.js'; const t = chitat(K + F); const nov = [...new Set(N.map((x) => x.k))].filter((k) => !t.includes(`${k}, `)); zamena(F, ['#prostye, #sluchay, ', '#prostye, #sluchay, ' + nov.map((k) => `${k}, `).join('')]); console.log('личное +', nov.join(' ')); }
{ const P = K + 'site/sw.js'; const t = chitat(P); const m = t.match(/'knizhkoy-v(\d+)'/); if (process.env.BEZ_NOMERA) console.log('номер прежний', m[0]); else { gotovo.set(P, t.replace(m[0], `'knizhkoy-v${+m[1] + 1}'`)); console.log(m[0], '→', +m[1] + 1); } }
{ const F = 'e2e/site.spec.js', P = K + F; let t = chitat(P); const a = t.indexOf("'harakteristika-na-rebenka'"); const b = t.indexOf('].map(', a); if (a < 0 || b < 0 || t.slice(a, b).includes('\n\n')) throw new Error('список приватности не найден');
  t = `${t.slice(0, b)}, ${N.map((x) => `'${x.i}'`).join(', ')}${t.slice(b)}`; gotovo.set(P, t);
  const e = (s) => JSON.stringify(String(s)).slice(1, -1).replace(/\\"/g, '"').replace(/'/g, "\\'");
  const shag = ([c, k, v]) => (c === 'zhdat' ? `await expect(page.locator('${e(k)}').first()).toContainText('${e(v)}');` : c === 'click' ? `await page.locator('${e(k)}').first().click();` : c === 'check' ? `await page.locator('${e(k)}').first().check();` : ['fill', 'selectOption'].includes(c) ? `await page.locator('${e(k)}').first().${c}('${e(v)}');` : (() => { throw new Error('шаг ' + c); })());
  const T = "test('грамота с именем собирается и скачивается', async ({ page }) => {";
  zamena(F, [T, `${N.filter((x) => x.pr.length).map((x) => `test('школьная страница: ${x.n.toLowerCase()}', async ({ page }) => {\n  await page.goto('shablony/${x.i}/'); await expect(page.locator('${x.k}')).toHaveAttribute('data-gotovo', '1');\n${x.pr.map((p) => `  ${shag(p)}\n`).join('')}});\n\n`).join('')}${T}`]); }
if (process.env.PROBA) { console.log('замены нашлись, файлов', gotovo.size, 'страниц', N.length); process.exit(); }
for (const [Q, t] of gotovo) writeFileSync(Q, t);
const chislo = () => readFileSync(`${K}site/shablony/chto-raspechatat/index.html`, 'utf8').match(/<title>[^<]*: (\d+ иде\S*)/)[1];
const bylo = readFileSync(`${K}site/shablony/labirinty/index.html`, 'utf8').match(/\d+ иде[а-я]*/)[0]; console.log(execFileSync(process.execPath, [`${S}stranica-podborki.mjs`], { cwd: K, encoding: 'utf8' })); const stalo = chislo(); console.log(bylo, '→', stalo);
if (bylo !== stalo) for (const Q of ['site/shablony/index.html', 'site/shablony/labirinty/index.html']) { const t = readFileSync(K + Q, 'utf8'); if (t.split(bylo).length !== 2) throw new Error(Q); writeFileSync(K + Q, t.replace(bylo, stalo)); }
console.log('готово, файлов', gotovo.size, '| папки для og:', N.map((x) => x.i).join(',') + ',chto-raspechatat');
