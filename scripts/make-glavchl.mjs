import {readFileSync,writeFileSync} from 'node:fs';
import * as nabor from './lib/glavchl-listy.mjs';
const p='glavnye-chleny-predlozheniya';
for(const step of process.argv[2]?[process.argv[2]]:['listy','vid','karty']){
  if(step==='karty'){
    const f='site/shablony/'+p+'/index.html';
    const html=readFileSync(f,'utf8');
    if(!html.includes('<!-- kletki:listy -->'))throw Error('Нет места для листов');
    writeFileSync(f,html.replace(/<!-- kletki:listy -->[\s\S]*?<!-- \/kletki:listy -->/,
      '<!-- kletki:listy -->\n'+nabor.cards()+'\n  <!-- /kletki:listy -->'));
  }else{
    const {sobrat}=await import('./lib/azbuka-sborka.mjs');
    await sobrat(p,p,step,nabor);
  }
}
