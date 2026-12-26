import {sobrat} from './lib/azbuka-sborka.mjs';
import * as NABOR from './lib/strany-listy.mjs';
for(const cmd of process.argv[2]?[process.argv[2]]:['listy','vid','karty'])await sobrat('strany-i-stolicy','strany-i-stolicy',cmd,NABOR);
