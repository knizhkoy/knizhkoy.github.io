import {gotovyeSklonenie} from '../../site/js/engine/sklonenie-list.js';
import {vSvg} from '../../site/js/engine/list.js';
import {P,sheet,text} from './listy.mjs';
import {naStole,vpisat} from './listy-teksta.mjs';
import {tekst} from './rebusy-listy.mjs';
import {karandash,stol} from './stol.mjs';
const listy=k=>()=>gotovyeSklonenie(k).map(p=>sheet(P,tekst(vSvg(p))));
const defs=[
 ['pamyatka','Три склонения существительных','Цветная памятка','pamyatki'],
 ['pamyatka-chb','Три склонения, чёрно-белая','Чёрно-белая памятка','pamyatki'],
 ['padezhi','Падежи существительных','Таблица падежей','pamyatki'],
 ['okonchaniya','Окончания существительных','Окончания: два листа','pamyatki'],
 ['sklonenie','Определи склонение','Определи склонение · 18 заданий','zadaniya'],
 ['okonchanie-1','Вставь окончание, простые слова','Вставь окончание · 1','zadaniya'],
 ['okonchanie-2','Вставь окончание, особые случаи','Вставь окончание · 2','zadaniya'],
 ['prosklonyay','Просклоняй слова','Просклоняй · 6 слов','zadaniya']
];
export const LISTY=defs.map(([id,n,t,r])=>({id:'sklonenie-'+id,r,n,t,alt:r==='pamyatki'?'таблица на А4':'задания и отдельные ответы',listy:listy(id)}));
export const svgGlavnaya=()=>stol(naStole(100,196,188,-6,LISTY[2].listy()[0])+naStole(446,196,188,6,LISTY[4].listy()[0])+naStole(272,188,226,1,LISTY[0].listy()[0])+karandash(18,336,-14,'#c2185b'));
export const svgKarty=()=>`<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222"/><svg x="15" y="14" width="90" height="76" viewBox="10 105 190 116">${tekst(vSvg(gotovyeSklonenie('pamyatka')[0]))}</svg>${vpisat('Три склонения',60,99,10.5,94)}${text('таблица и задания',60,108,6.6,'s')}</svg>`;

