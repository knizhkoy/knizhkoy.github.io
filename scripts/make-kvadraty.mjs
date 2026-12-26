import {sobrat} from './lib/azbuka-sborka.mjs';
import * as NABOR from './lib/kvadraty-listy.mjs';
for (const c of process.argv[2]?[process.argv[2]]:['listy','vid','karty']) await sobrat('tablica-kvadratov','tablica-kvadratov',c,NABOR);

