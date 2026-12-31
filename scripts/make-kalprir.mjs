// node scripts/make-kalprir.mjs check – проверка без браузера.
// listy, vid, karty – стандартная сборка сайта по образцу.
import {LIST_IDS,listyKalprir,proveritRazmery} from '../site/js/engine/kalprir-list.js';
const P='kalendar-prirody',mode=process.argv[2];
if(mode==='check'){
 const bad=LIST_IDS.flatMap(id=>listyKalprir(id).flatMap(proveritRazmery).map(q=>({id,...q})));
 if(bad.length){console.error(bad);process.exitCode=1;}
 else console.log('листы в порядке:',LIST_IDS.length,'наборов');
}else{
 const [{sobrat},NABOR]=await Promise.all([import('./lib/azbuka-sborka.mjs'),import('./lib/kalprir-listy.mjs')]);
 for(const c of mode?[mode]:['listy','vid','karty'])await sobrat(P,P,c,NABOR);
}
