import {sobrat} from './lib/azbuka-sborka.mjs';
import * as NABOR from './lib/dvizhenie-listy.mjs';
for(const c of process.argv[2]?[process.argv[2]]:['listy','vid','karty'])await sobrat('zadachi-na-dvizhenie','zadachi-na-dvizhenie',c,NABOR);
