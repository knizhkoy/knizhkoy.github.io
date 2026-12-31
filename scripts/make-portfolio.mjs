import {RAMKI} from '../site/js/engine/portfolio.js';
import {proveritRazmery} from '../site/js/engine/portfolio-list.js';
const I='portfolio-uchenika';
if(process.argv[2]==='check'){
 for(const r of RAMKI)for(const vid of ['uchenik','doshkolnik']){
  const err=proveritRazmery({ramka:r.id,vid});if(err.length)throw new Error(JSON.stringify(err));
 }
 console.log('168 листов: размеры в порядке');
}else{
 const [{sobrat},NABOR]=await Promise.all([import('./lib/azbuka-sborka.mjs'),import('./lib/portfolio-listy.mjs')]);
 for(const c of process.argv[2]?[process.argv[2]]:['listy','vid','karty'])await sobrat(I,I,c,NABOR);
}
