import * as NABOR from './lib/znak-listy.mjs';
import {LIST_IDS,listyZnak,proveritRazmery} from '../site/js/engine/znak-list.js';
const P='razdelitelnyy-myagkiy-znak';
const mode=process.argv[2];
if(mode==='check'){
 const bad=LIST_IDS.flatMap(id=>listyZnak(id).flatMap(proveritRazmery).map(q=>({id,...q})));
 if(bad.length){console.error(bad);process.exitCode=1;}
 else console.log('листы в порядке:',NABOR.LISTY.length,'наборов;',NABOR.LISTY.reduce((n,x)=>n+x.listy().length,0),'страниц');
}else{
 const {sobrat}=await import('./lib/azbuka-sborka.mjs');
 for(const c of mode?[mode]:['listy','vid','karty'])await sobrat(P,P,c,NABOR);
}
