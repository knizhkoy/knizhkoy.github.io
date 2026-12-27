// node scripts/make-sozv.mjs [listy|vid|karty]
import { readFileSync, writeFileSync } from 'node:fs';
import * as nabor from './lib/sozv-listy.mjs';

const page = 'sozvezdiya';
const file = 'site/shablony/' + page + '/index.html';
for (const mode of process.argv[2] ? [process.argv[2]] : ['listy','vid','karty']) {
  if (mode === 'karty') {
    const html = readFileSync(file,'utf8');
    const section = /<!-- kletki:raspechatat -->[\s\S]*?<!-- \/kletki:raspechatat -->/;
    if (!section.test(html)) throw Error('Нет места для карточек листов');
    writeFileSync(file,html.replace(section, () => nabor.kartochki()));
    console.log('карточек', nabor.LISTY.length);
  } else if (mode === 'listy' || mode === 'vid') {
    const { sobrat } = await import('./lib/azbuka-sborka.mjs');
    await sobrat(page, page, mode, nabor);
  } else throw Error('Укажите listy, vid или karty');
}
