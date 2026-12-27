import {sobrat} from './lib/azbuka-sborka.mjs';
import {nabor} from './lib/teksty-listy.mjs';
import {PAGES} from '../site/js/engine/teksty-dannye.js';
import {readFileSync,writeFileSync} from 'node:fs';
for(const id of Object.keys(PAGES)){if(process.argv[3]&&process.argv[3]!==id)continue;const n=await nabor(id);await sobrat(id,id,process.argv[2],n);const f='site/shablony/'+id+'/index.html';let s=readFileSync(f,'utf8');for(const q of n.LISTY)s=s.replace('href="'+q.id+'.pdf" download>','href="'+q.id+'.pdf" download="'+q.n.replace(/[<>:"/\\|?*]/g,' – ') +'.pdf">');writeFileSync(f,s);}
