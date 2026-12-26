import {sobrat} from './lib/azbuka-sborka.mjs';
import * as NABOR from './lib/delimost-listy.mjs';
const P='priznaki-delimosti';
for(const c of process.argv[2]?[process.argv[2]]:['listy','vid','karty'])await sobrat(P,P,c,NABOR);
