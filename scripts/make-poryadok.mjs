import { readFileSync, writeFileSync } from 'node:fs';
import * as nabor from './lib/poryadok-listy.mjs';

const p = 'poryadok-deystviy';
const cmd = process.argv[2];
if (cmd === 'karty') {
  // Карточки можно обновить и на машине без Chromium.
  const path = `site/shablony/${p}/index.html`;
  const html = readFileSync(path,'utf8');
  const cards = nabor.LISTY.map(({id,n,alt,t}) =>
    `    <li id="${id}"><a href="${id}.pdf" download><img src="${id}.webp" width="480" height="679" alt="${n}: ${alt}" loading="lazy"><span>${t}</span></a></li>`);
  const marker = /<!-- kletki:raspechatat -->[\s\S]*?<!-- \/kletki:raspechatat -->/;
  if (!marker.test(html)) throw Error('Нет места для карточек');
  writeFileSync(path, html.replace(marker, `<!-- kletki:raspechatat -->\n  <ul class="pics tituly">\n${cards.join('\n')}\n  </ul>\n  <!-- /kletki:raspechatat -->`));
  console.log('карточек',cards.length);
} else {
  const { sobrat } = await import('./lib/azbuka-sborka.mjs');
  await sobrat(p,p,cmd,nabor);
}
