import {sobrat} from './lib/azbuka-sborka.mjs';
import {nabor} from './lib/angl-listy.mjs';
import {PAGES} from '../site/js/engine/angl-dannye.js';
const cmd=process.argv[2],slug=process.argv[3];
for(const [id,p] of Object.entries(PAGES)){if(slug&&slug!==p&&slug!==id)continue;const n=await nabor(id);for(const c of cmd?[cmd]:['listy','vid','karty'])await sobrat(p,p,c,n);}
