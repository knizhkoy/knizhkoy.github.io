import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {sobrat} from './lib/azbuka-sborka.mjs';
import {nabor} from './lib/okr-listy.mjs';
import {PAGES} from '../site/js/engine/okr-dannye.js';
const cmd=process.argv[2],slug=process.argv[3];
for(const id of Object.keys(PAGES)){if(slug&&slug!==id)continue;if(id==='professii-dlya-detey'&&cmd!=='listy')continue; // страница собрана вручную, отсюда только листы
 const n=await nabor(id);for(const c of cmd?[cmd]:['listy','vid','karty'])await sobrat(id,id,c,n);
 const path='site/shablony/'+id+'/index.html';if(existsSync(path)){let html=readFileSync(path,'utf8');for(const q of n.LISTY){const safe=q.n.replace(/[:/\\?*"<>|]/g,' – ').replace(/\s+/g,' ').trim();html=html.replace('href="'+q.id+'.pdf" download>','href="'+q.id+'.pdf" download="'+safe+'.pdf">');}writeFileSync(path,html);}
}
