// Картинка для ссылки на каждую страницу (ВКонтакте, Telegram, MAX): заголовок и листы с этой страницы → site/og/<адрес>.jpg.
// У инструментов и статей своих листов нет — для них раскладка нарисована здесь же (RISUNOK).
// Запуск: node scripts/make-og.mjs — только новые страницы; node scripts/make-og.mjs vse — все; или адреса через пробел (shablony/slogi).
// Потом node scripts/sync-layout.js: он ставит картинку на страницу. Главной остаётся site/og.png. Нужен Edge.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { chromium } from '@playwright/test';

const SITE = 'site/';
const data = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`;
const font = (name, file, range) => `@font-face{font-family:'${name}';font-weight:100 900;src:url(${data(`${SITE}fonts/web/${file}`, 'font/woff2')}) format('woff2');unicode-range:${range}}`;
const CYR = 'U+0400-045F';
const LAT = 'U+0000-00FF,U+2000-206F';
const CSS = [['Unbounded', 'unbounded'], ['Onest', 'onest']].flatMap(([n, f]) => [font(n, `${f}-cyrillic-wght-normal.woff2`, CYR), font(n, `${f}-latin-wght-normal.woff2`, LAT)]).join('') + `
html,body{margin:0;width:1200px;height:630px;overflow:hidden}
body{position:relative;background:#f5f4ef;color:#121212;font-family:Onest}
.cmyk{position:absolute;inset:0 0 auto;height:14px;background:linear-gradient(90deg,#009fe3 0 25%,#e5007d 25% 50%,#ffd200 50% 75%,#121212 75%)}
.logo{position:absolute;left:64px;top:58px;display:flex;align-items:center;gap:14px;font:800 36px Unbounded}
.logo svg{width:58px;height:58px}
h1{position:absolute;left:64px;top:150px;width:620px;height:350px;margin:0;display:flex;align-items:center;font:800 64px/1.12 Unbounded;letter-spacing:-.03em;text-wrap:balance}
.url{position:absolute;left:64px;bottom:46px;font-size:30px;color:#53565c;white-space:nowrap}
.url b{color:#121212}
.right{position:absolute;left:726px;top:64px;width:424px;height:520px;display:flex;flex-wrap:wrap;gap:22px;align-content:center;justify-content:center;transform:rotate(-3deg)}
.right img{display:block;box-sizing:border-box;border:3px solid #121212;border-radius:5px;background:#fff}
.right img:nth-child(1){box-shadow:9px 9px 0 #009fe3}.right img:nth-child(2){box-shadow:9px 9px 0 #e5007d}.right img:nth-child(3){box-shadow:9px 9px 0 #ffd200}.right img:nth-child(4){box-shadow:9px 9px 0 #121212}
.kv img{width:200px;height:200px}.odin img{width:400px}.odin.shire{left:690px;width:480px}.odin.shire img{width:480px}.para img{width:350px}
.para img:nth-child(1){margin-right:60px}.para img:nth-child(2){margin-left:60px}
.sheet{width:380px;height:269px;box-sizing:border-box;background:#fff;border:3px solid #121212;border-radius:5px;box-shadow:12px 12px 0 #e5007d;display:grid;grid-template:1fr 1fr/repeat(4,1fr);overflow:hidden}
.sheet div{border:1px dashed #b9b6ad;display:flex;align-items:center;justify-content:center;font:800 42px Unbounded}
.sheet .r{transform:rotate(180deg);color:#b9b6ad}.sheet .c{background:#fde4f1;color:#e5007d}
.raz{width:310px;height:219px;grid-template:1fr/1fr 1fr}.raz div{font-size:72px}
.raz:nth-child(1){margin-right:80px}.raz:nth-child(2){margin-left:80px;box-shadow:12px 12px 0 #009fe3}
.plakat{gap:12px}.plakat div{width:194px;height:220px;box-sizing:border-box;border:3px solid #121212;border-radius:5px;background:#fff;background-size:400px 452px;box-shadow:7px 7px 0 #ffd200}
.foto div{width:200px;height:200px;box-sizing:border-box;border:3px solid #121212;border-radius:5px;overflow:hidden;box-shadow:9px 9px 0 #121212;font:800 58px/194px Unbounded;text-align:center;background:#fde4f1;color:#e5007d}
.foto svg{display:block;width:100%;height:100%}`;
const LOGO = '<div class="cmyk"></div><div class="logo"><svg viewBox="0 0 64 64"><path d="M32 14C24 9 13 9 6 11v40c7-2 18-2 26 3 8-5 19-5 26-3V11c-7-2-18-2-26 3z" fill="#121212"/><path d="M32 14v40" stroke="#e5007d" stroke-width="4"/></svg>Книжкой</div>';
const cells = (list, r = 0) => list.map((n, i) => `<div class="${i < r ? 'r' : n === 1 ? 'c' : ''}">${n}</div>`).join('');
const sheet8 = `<div class="sheet">${cells([5, 4, 3, 2, 6, 7, 8, 1], 4)}</div>`;
const razvorot = (...sides) => sides.map((s) => `<div class="sheet raz">${cells(s)}</div>`).join('');
const foto = (nebo, gora, x) => `<div><svg viewBox="0 0 100 100"><path fill="${nebo}" d="M0 0h100v100H0z"/><circle cx="${x}" cy="28" r="12" fill="#ffd200"/><path fill="${gora}" d="M0 78l30-34 22 24 18-16 30 30v18H0z"/></svg></div>`;
const plakat = () => {
  const img = data(`${SITE}shablony/raskraski/raskraska-zamok.webp`, 'image/webp');
  return [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => `<div style="background-image:url(${img});background-position:${x * 100}% ${y * 100}%"></div>`).join('');
};
export const KONVERT = (w, kuda = '') => `<svg viewBox="-8 -8 380 260" style="width:${w}px;${kuda}" stroke="#121212" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path fill="#121212" stroke="none" d="M12 12h360v236H12z"/><path fill="#ff8fa6" d="M2 2h356v236H2z"/><path fill="none" d="M4 236l142-120M356 236L214 116"/><path fill="#ffb3c6" d="M2 2h356L190 148q-10 8-20 0z"/><path fill="#e8415a" d="M180 180c-28-21-46-39-46-58 0-15 12-24 24-24 9 0 18 5 22 14 4-9 13-14 22-14 12 0 24 9 24 24 0 19-18 37-46 58z"/></svg>`;
/** Открытка с героем, как её видит получатель. */
const otkrytka = (geroj, fon, kuda) => `<div style="position:absolute;${kuda};width:190px;height:253px;box-sizing:border-box;border:3px solid #121212;border-radius:9px;background:${fon};display:flex;align-items:center;justify-content:center"><img src="${data(`${SITE}valentinka/${geroj}.webp`, 'image/webp')}" style="width:160px;border:0;background:none;box-shadow:none"></div>`;
const BROSHYURA = ['', () => razvorot([8, 1], [2, 7])];
const TETRAD = ['', () => razvorot([16, 1], [2, 15])];
const RISUNOK = {
  valentinka: ['', () => KONVERT(420)],
  'shablony/valentinka-onlayn': ['', () => `<div style="position:relative;width:424px;height:430px">${otkrytka('kotik', '#ffd6e0', 'left:14px;top:0;transform:rotate(-7deg)')}${otkrytka('pingviny', '#d9edfb', 'right:14px;top:8px;transform:rotate(7deg)')}${KONVERT(360, 'position:absolute;left:32px;top:178px')}</div>`],
  broshyura: BROSHYURA,
  'stati/kak-raspechatat-pdf-knizhkoy': BROSHYURA,
  'stati/kak-raspechatat-knizhkoy-v-word': BROSHYURA,
  'kniga-iz-tetradey': TETRAD,
  'stati/kak-sshit-knigu-iz-listov-a4': TETRAD,
  'stati/spusk-polos': TETRAD,
  'kartinka-na-neskolko-listov-a4': ['plakat', plakat],
  'foto-v-pdf': ['foto', () => `${foto('#bfe6f7', '#3d8b4f', 74)}${foto('#fbd3e6', '#7a4fa3', 28)}${foto('#dff0c8', '#009fe3', 60)}<div>PDF</div>`],
};
/** Страница без своих листов показывает листы соседней. */
const SOSED = { 'kalendar-2027': 'shablony/kalendari-2027', 'shablony/foto-po-kletochkam': 'shablony/risunki-po-kletochkam' };
// Вторая картинка, если по порядку страницы выпала бы не о теме
const VTORAYA = { 'shablony/proekt-professii': 'kart/mini-vrach.webp' };

/** Адреса всех страниц — из карты сайта, без главной. */
export const pages = () => [...readFileSync(`${SITE}sitemap.xml`, 'utf8').matchAll(/<loc>https:\/\/[^/]+\/([^<]+)\/<\/loc>/g)].map((m) => m[1]);
export const ogFile = (path) => `og/${path.replaceAll('/', '-')}.jpg`;

const mainOf = (path) => {
  const page = readFileSync(`${SITE}${path}/index.html`, 'utf8');
  return page.slice(page.indexOf('<main'), page.indexOf('</main>'));
};

function html(path) {
  const main = mainOf(path);
  const h1 = main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<br>/g, ' ').replaceAll(' — ', '&nbsp;— ').replace(/(\d)–(\d)/g, '$1\u2060–\u2060$2');
  // Первые картинки страницы: комплект (640 × 448) — одна или две, листы (320 × 320) — четыре
  const otkuda = SOSED[path] ?? path;
  const imgs = [...mainOf(otkuda).matchAll(/<img src="([^"]+\.(?:webp|jpg))" width="(\d+)" height="(\d+)"/g)].map(([, src, w, h]) => ({ file: posix.join(SITE, otkuda, src), square: w === h }));
  if (VTORAYA[path]) imgs.splice(1, 0, { file: posix.join(SITE, path, VTORAYA[path]), square: imgs[0].square });
  const list = [...new Map(imgs.filter((x) => x.square === imgs[0].square).map((x) => [x.file, x])).values()].slice(0, imgs[0]?.square ? 4 : 2);
  const karta = `${SITE}${path}/karta-${posix.basename(path)}.webp`; // своя карточка раздела: рамки веером
  const [kind, draw] = RISUNOK[path] ?? (path.includes('ramk') && existsSync(karta) ? ['odin shire', () => `<img src="${data(karta, 'image/webp')}">`] : list.length ? [list[0].square ? 'kv' : list.length > 1 ? 'para' : 'odin', () => list.map((x) => `<img src="${data(x.file, 'image/webp')}">`).join('')] : ['', () => sheet8]);
  const print = /\.pdf" download/.test(main);
  return `<style>${CSS}</style>${LOGO}<h1><span>${h1}</span></h1><div class="url"><b>книжкой.рф</b> · ${print ? 'бесплатно, листы А4' : 'бесплатно, без регистрации'}</div><div class="right ${kind}">${draw()}</div>`;
}

if (process.argv[1]?.endsWith('make-og.mjs')) {
  const arg = process.argv.slice(2);
  const jobs = arg[0] === 'vse' ? pages() : arg.length ? arg : pages().filter((p) => !existsSync(SITE + ogFile(p)));
  mkdirSync(`${SITE}og`, { recursive: true });
  const total = jobs.length;
  if (total) {
    const browser = await chromium.launch({ channel: 'msedge' });
    await Promise.all(Array.from({ length: Math.min(4, total) }, async () => {
      const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
      for (let j = jobs.shift(); j; j = jobs.shift()) {
        await p.setContent(html(j));
        await p.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all([...document.images].map((i) => i.decode()));
          // Заголовок как можно крупнее: пока помещается по высоте и ни одно слово не шире поля
          const [h, s] = [document.querySelector('h1'), document.querySelector('h1 span')];
          for (let size = 66; size > 30 && (s.offsetHeight > 350 || s.scrollWidth > 620 || h.scrollWidth > 620); size -= 2) h.style.fontSize = `${size}px`;
        });
        await p.screenshot({ path: join(SITE, ogFile(j)), type: 'jpeg', quality: 82 });
      }
    }));
    await browser.close();
  }
  console.log(`картинок для ссылок: ${total}`);
}
