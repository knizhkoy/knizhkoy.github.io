import {writeFileSync} from 'node:fs';
import {makeGrid} from './skanv-sostavit.mjs';
import {DICTIONARY,GRID_WORDS} from '../site/js/engine/skanv-slova.js';
import {clueFit} from '../site/js/engine/skanv-list.js';
// Имена и определения остаются общими, сетки оригинальные.
// Для типографской чёткости короткие вопросы отбираются по реальной ширине PT Sans.
const good=new Set(GRID_WORDS);const bankFor=(w,h)=>DICTIONARY.filter(e=>good.has(e[0])&&clueFit(e[1],Math.min(180/w,241/h),{min:3.2})&&e[1].length<=23&&!/[α-ωΑ-Ω]/.test(e[1]));
const grids=[];
for(let id=1;id<=50;id++){
 const [w,h]=id<=20?[8,10]:id<=40?[10,13]:[12,16],bank=bankFor(w,h);let best=null,value=-Infinity;
 for(let variant=0;variant<6;variant++){
  const g=makeGrid(w,h,id+variant*10000,bank);g.id=id;
  const score=(w*h-g.art.length)*2+g.words.length*1.4+new Set(g.words.map(a=>a.dir)).size*6;
  if(score>value){best=g;value=score;}
 }
 grids.push(best);if(id%10===0)console.log(id,'слов',best.words.length,'рисунков',best.art.length,'банк',bank.length);
}
writeFileSync('site/js/engine/skanv-setki.js','// 50 заранее составленных и проверенных авторских сеток.\nexport const GRIDS='+JSON.stringify(grids)+';\n');
