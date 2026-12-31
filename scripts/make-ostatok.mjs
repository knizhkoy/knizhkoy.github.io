import { readFileSync, writeFileSync } from 'node:fs';
import * as nabor from './lib/ostatok-listy.mjs';

const {papka,kartochki}=nabor;
for (const mode of process.argv[2] ? [process.argv[2]] : ['listy','vid','karty']) {
  if(mode==='karty') {
    const path=`site/shablony/${papka}/index.html`;
    const html=readFileSync(path,'utf8');
    const block=/  <!-- kletki:raspechatat -->[\s\S]*?<!-- \/kletki:raspechatat -->/;
    if(!block.test(html)) throw new Error('Нет блока листов');
    writeFileSync(path,html.replace(block,kartochki()));
  } else {
    const {sobrat}=await import('./lib/azbuka-sborka.mjs');
    await sobrat(papka,papka,mode,nabor);
  }
}
