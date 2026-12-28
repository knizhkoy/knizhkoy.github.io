import * as set from './lib/vremgl-listy.mjs';
import { readFileSync, writeFileSync } from 'node:fs';

const page = 'vremena-glagola';
const command = process.argv[2];
if (command === 'karty') {
  const file = 'site/shablony/'+page+'/index.html';
  const html = readFileSync(file,'utf8');
  const pattern = /<!-- kletki:raspechatat -->[\s\S]*?<!-- \/kletki:raspechatat -->/;
  if (!pattern.test(html)) throw new Error('Нет места для карточек');
  writeFileSync(file,html.replace(pattern,'<!-- kletki:raspechatat -->\n'+set.cards()+'\n<!-- /kletki:raspechatat -->'));
} else {
  const { sobrat } = await import('./lib/azbuka-sborka.mjs');
  for (const mode of command ? [command] : ['listy','vid','karty']) await sobrat(page,page,mode,set);
}
