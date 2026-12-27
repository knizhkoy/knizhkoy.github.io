// node scripts/make-odnokor.mjs [listy|vid|karty]
import { readFileSync, writeFileSync } from 'node:fs';
import * as nabor from './lib/odnokor-listy.mjs';

const p = nabor.PAPKA;
for (const c of process.argv[2] ? [process.argv[2]] : ['listy', 'vid', 'karty']) {
  if (c === 'karty') {
    const file = `site/shablony/${p}/index.html`;
    const html = readFileSync(file, 'utf8');
    const mesto = /<!-- kletki:raspechatat -->[\s\S]*?<!-- \/kletki:raspechatat -->/;
    if (!mesto.test(html)) throw new Error('Нет меток для листов');
    writeFileSync(file, html.replace(mesto, `<!-- kletki:raspechatat -->\n${nabor.kartochki()}\n  <!-- /kletki:raspechatat -->`));
    console.log('карточек', nabor.LISTY.length);
  } else if (c === 'listy' || c === 'vid') {
    const { sobrat } = await import('./lib/azbuka-sborka.mjs');
    await sobrat(p, p, c, nabor);
  } else throw new Error(`Неизвестная команда: ${c}`);
}
