// Общая оболочка новых страниц шаблонов: шапка, подвал и значок берутся с готовой страницы сайта.
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
const S = `${process.env.KN}site/shablony/`;
const obrazec = readFileSync(`${S}vertep/index.html`, 'utf8');
const icon = obrazec.match(/<link rel="icon"[^>]*>/)[0];
const header = obrazec.match(/<header class="top">[\s\S]*?<\/header>/)[0];
const footer = obrazec.match(/<footer class="foot">[\s\S]*?<\/footer>/)[0];
/** o.js — свои скрипты страницы, o.css — свой файл стилей, o.pdf — нужна ли сборка PDF в браузере. */
export const page = (title, desc, main, o = {}) => `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | Книжкой</title>
<meta name="description" content="${desc}">
<link rel="stylesheet" href="../../css/style.css">${o.css ? `\n<link rel="stylesheet" href="../../css/${o.css}">` : ''}
${icon}${o.pdf ? `
<script type="importmap">
{ "imports": { "pdf-lib": "../../vendor/pdf-lib.esm.min.js", "pako": "../../vendor/pako-shim.js"${o.shrift ? ', "@pdf-lib/fontkit": "../../vendor/fontkit.es.min.js"' : ''} } }
</script>` : ''}
<!-- head-extras -->
<!-- /head-extras -->
</head>
<body>
${header}

<main class="wrap article wide">
  <p class="crumbs"><a href="../../">Главная</a> › <a href="../">Шаблоны</a></p>
${main}
</main>

${footer}
<script type="module" src="../../js/share-page.js"></script>${(o.js ?? []).map((j) => `\n<script type="module" src="../../js/${j}"></script>`).join('')}
</body>
</html>
`;
/** Прежние карточки сохраняются: страницу можно собирать заново, не запуская генератор. */
export const zapisat = (papka, html) => {
  mkdirSync(S + papka, { recursive: true });
  const f = `${S}${papka}/index.html`;
  let staroe = '';
  try { staroe = readFileSync(f, 'utf8'); } catch { /* страницы ещё нет */ }
  const bylo = Object.fromEntries([...staroe.matchAll(/<!-- kletki:([\w-]+) -->[\s\S]*?<!-- \/kletki:\1 -->/g)].map((m) => [m[1], m[0]]));
  const head = staroe.match(/<!-- head-extras -->[\s\S]*?<!-- \/head-extras -->/)?.[0];
  let t = html.replace(/<!-- kletki:([\w-]+) -->\n  <!-- \/kletki:\1 -->/g, (m, k) => bylo[k] ?? m);
  if (head) t = t.replace(/<!-- head-extras -->\n<!-- \/head-extras -->/, () => head);
  writeFileSync(f, t);
  const d = html.match(/<meta name="description" content="([^"]*)"/)[1].length;
  console.log(papka, 'описание', d, 'знаков', d > 180 ? '— ДЛИННО' : '');
};
export const kletki = (k) => `  <!-- kletki:${k} -->\n  <!-- /kletki:${k} -->`;
export const cta = (slova) => `  <div class="cta">
    <p>${slova}</p>
    <p><button class="btn primary" type="button" data-share>Отправить страницу</button> <a class="btn" href="../">Все шаблоны</a></p>
  </div>`;
/** list: [текст, описание картинки][] — картинки <prefix>-1.webp … */
export const shagi = (prefix, alt, list) => `  <ol class="steps-pics${list.length % 4 ? ' shest' : ''}">
${list.map(([t, a], i) => `    <li><img src="${prefix}-${i + 1}.webp" width="320" height="320" alt="${alt}: ${a}" loading="lazy"><p>${t}</p></li>`).join('\n')}
  </ol>`;
