// Листы тяжёлых разделов лежат во втором репозитории (knizhkoy/pdf, на сайте /pdf/<раздел>/): в первом не хватает места.
// Запускать из папки сайта после сборки такого раздела: переносит PDF, правит ссылки на страницах и список pdf-otdelno.txt.
// Потом make-katalog.mjs. Второй репозиторий отправлять раньше сайта. Старые адреса ведёт на новые site/404.html (там тот же список разделов).
import { mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';

const PDF = '../knizhkoy-pdf/';
const RAZDELY = ['raskraski', 'naydi-otlichiya', 'valentinki', 'nakleyki', 'matematicheskie-raskraski',
  'cepi-pitaniya', 'podelki-na-8-marta', 'proekt-professii', 'semeynye-tradicii', 'prirodnye-zony', 'proekt-moya-semya', 'rebusy', 'proekt-krasnaya-kniga', 'professii-dlya-detey', 'razvitie-rechi',
  'maski', 'raskraski-po-nomeram', 'soedini-po-tochkam', 'skvishi-iz-bumagi', 'cvety-iz-bumagi', 'bukvy-dlya-vyrezaniya', 'zhivotnye-severa', 'risunok-professii', 'zimuyushchie-pticy', 'risunok-k-skazke', 'pereletnye-pticy',
  'slovarnye-slova', 'poslovicy', 'zagadki', 'krossvordy', 'artikulyacionnaya-gimnastika', 'podelki-na-23-fevralya', 'podelki-na-maslenitsu', 'otkrytka-8-marta', 'origami-iz-bumagi', 'korobochka-iz-bumagi', 'konvert-iz-bumagi',
  'proekt-tayna-imeni', 'zimnie-vidy-sporta', 'dinozavry-dlya-detey', 'zhivotnye-na-angliyskom', 'detskiy-sad', 'fizminutki', 'okna-pobedy', 'gerb-semi', 'derevya-kustarniki-travy', 'gruppy-zhivotnyh', 'samoletik-iz-bumagi', 'risunok-krasnaya-kniga', 'palchikovaya-gimnastika', 'pravila-bezopasnosti-dlya-detey', 'otkrytka-23-fevralya', 'dikie-i-domashnie-zhivotnye', 'dikorastushchie-i-kulturnye-rasteniya', 'shablon-serdca', 'dorisuj', 'gerb-klassa', 'risunok-blokada-leningrada', 'morskie-obitateli', 'pismo-soldatu', 'nasekomye', 'filvordy', 'kartoteka-progulok', 'shar-iz-bumagi', 'risunok-na-8-marta', 'transport-dlya-detey', 'komnatnye-rasteniya', 'risunok-na-maslenitsu', 'ovoshchi-i-frukty-dlya-detey', 'pticy-nazvaniya-dlya-detey', 'risunok-na-23-fevralya', 'korablik-iz-bumagi', 'zhivotnye-i-ih-detenyshi', 'zhivotnye-afriki-dlya-detey', 'den-kosmonavtiki'];
const pdfy = (dir) => readdirSync(dir).filter((f) => f.endsWith('.pdf')).sort();

let faylov = 0;
for (const r of RAZDELY) {
  mkdirSync(PDF + r, { recursive: true });
  for (const f of pdfy(`site/shablony/${r}`)) { renameSync(`site/shablony/${r}/${f}`, `${PDF}${r}/${f}`); faylov++; }
}
const spisok = RAZDELY.toSorted().flatMap((r) => pdfy(PDF + r).map((f) => `${r}/${f}`));
writeFileSync('scripts/pdf-otdelno.txt', spisok.map((x) => `${x}\n`).join(''));

const est = new Set(spisok);
let ssylok = 0;
for (const f of readdirSync('site', { recursive: true }).filter((x) => x.endsWith('.html'))) {
  const page = `/${f.replaceAll('\\', '/')}`, bylo = readFileSync(`site${page}`, 'utf8');
  const stalo = bylo.replace(/(href|data-put)="([^"#?:]+)"/g, (vsyo, attr, u) => {
    const [, r, imya] = posix.resolve(posix.dirname(page), u).match(/^\/shablony\/([\w-]+)\/([\w-]+(?:\.pdf)?)$/) ?? [];
    if (!RAZDELY.includes(r) || !(attr === 'data-put' || est.has(`${r}/${imya}`))) return vsyo;
    ssylok++;
    return `${attr}="${posix.relative(posix.dirname(page), `/pdf/${r}/${imya}`)}"`;
  });
  if (stalo !== bylo) writeFileSync(`site${page}`, stalo);
}
console.log(`PDF перенесено ${faylov}, ссылок исправлено ${ssylok}, во втором репозитории листов ${spisok.length}`);