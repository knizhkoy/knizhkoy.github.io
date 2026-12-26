import {sobrat} from './lib/azbuka-sborka.mjs';
import * as NABOR from './lib/spryazhenie-listy.mjs';
for(const c of process.argv[2]?[process.argv[2]]:['listy','vid','karty'])await sobrat('spryazhenie-glagolov','spryazhenie-glagolov',c,NABOR);
