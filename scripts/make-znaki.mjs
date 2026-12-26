import {sobrat} from './lib/azbuka-sborka.mjs';
import * as NABOR from './lib/znaki-listy.mjs';
const p='dorozhnye-znaki';
for(const c of process.argv[2]?[process.argv[2]]:['listy','vid','karty']) await sobrat(p,p,c,NABOR);
