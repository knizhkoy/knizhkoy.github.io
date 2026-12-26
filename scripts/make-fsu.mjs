import {sobrat} from './lib/azbuka-sborka.mjs';
import * as NABOR from './lib/fsu-listy.mjs';
const P='formuly-sokrashchennogo-umnozheniya';
for(const c of process.argv[2]?[process.argv[2]]:['listy','vid','karty'])await sobrat(P,P,c,NABOR);
