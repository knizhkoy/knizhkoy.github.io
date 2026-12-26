import { FIGURES } from './znaki-temy/znaki-figury.js';
import { SIGNS,GROUPS,SITUATIONS,PICTURE_SITUATIONS } from './znaki-dannye.js';
export { SIGNS,GROUPS };
export const getSign=id=>SIGNS.find(s=>s.id===id);
export function znakSvg(id,{outline=false}={}){
 let s=FIGURES[id]; if(!s)throw new Error('Не найден рисунок: '+id);
 if(outline)s=s.replace(/fill="(?:#d31920|#1357a0|#ffcc00|#178641|#fff)"/g,'fill="#fff" stroke="#222" stroke-width="1"').replace(/stroke="#fff"/g,'stroke="#222"');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-label="${id}">${s}</svg>`;
}
export function filterSigns(query='',group=0,age=0){query=query.toLowerCase().trim().replace(/ё/g,'е');return SIGNS.filter(s=>(!+group||s.group===+group)&&(!+age||s.age<=+age)&&(!query||[s.id,s.name,s.meaning].join(' ').toLowerCase().replace(/ё/g,'е').includes(query)));}
// В исходных строках ситуаций правильный ответ идёт первым.
// Страница перемешивает варианты вместе с признаком правильного ответа.
export function questions(mode='name'){
  if(mode==='situation'){
    const task = ([prompt,...answers]) => ({prompt,answers,correct:0,explain:answers[0]});
    return SITUATIONS.map(task).concat(
      PICTURE_SITUATIONS.map(([photo,alt,...row])=>({photo,alt,...task(row)}))
    );
  }
  const names = [...new Map(SIGNS.map(s=>[s.name,s])).values()];
  return SIGNS.map((s,i)=>{
    const base = {image:s.id,explain:s.meaning};
    if(mode==='group') return {...base,prompt:'К какой группе относится знак?',answers:[...GROUPS],correct:s.group-1};
    const pool = names.filter(v=>v.name!==s.name);
    const options = [s,...[0,1,2].map(k=>pool[(i+k)%pool.length])];
    if(mode==='picture') return {
      prompt:s.id+' '+s.name,answers:options.map(v=>v.id),icons:true,correct:0,explain:s.meaning
    };
    return {...base,prompt:'Как называется знак?',answers:options.map(v=>v.name),correct:0};
  });
}
