import { readFileSync, writeFileSync } from 'node:fs';
import * as nabor from './lib/razryady-listy.mjs';

const p = 'razryady-chisel';
const mode = process.argv[2];
if (mode === 'karty') {
  const file = 'site/shablony/'+p+'/index.html';
  const html = readFileSync(file,'utf8');
  const re = /  <!-- kletki:raspechatat -->[\s\S]*?<!-- \/kletki:raspechatat -->/;
  if (!re.test(html)) throw Error('Не найден раздел листов');
  writeFileSync(file,html.replace(re,nabor.kartochki()));
  console.log('Карточек', nabor.LISTY.length);
} else {
  const { sobrat } = await import('./lib/azbuka-sborka.mjs');
  await sobrat(p,p,mode,nabor);
}
