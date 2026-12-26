import {gotovyeListyDelimost} from '../../site/js/engine/delimost-list.js';
import {vSvg} from '../../site/js/engine/list.js';
import {P,sheet,text} from './listy.mjs';
import {naStole,vpisat} from './listy-teksta.mjs';
import {tekst} from './rebusy-listy.mjs';
import {karandash,stol} from './stol.mjs';
const listy=vid=>()=>gotovyeListyDelimost(vid).map(p=>sheet(P,tekst(vSvg(p))).replace('font-size="3">книжкой.рф','font-size="3.5">книжкой.рф'));
const card=(id,vid,r,n,t,alt)=>({id,r,n,t,alt,listy:listy(vid)});
export const LISTY=[
 card('priznaki-delimosti-pamyatka','memo','pamyatka','Признаки делимости, цветная памятка','Памятка, цветная','десять признаков с примерами'),
 card('priznaki-delimosti-pamyatka-chb','memo-bw','pamyatka','Признаки делимости, чёрно-белая памятка','Памятка, чёрно-белая','десять признаков с примерами'),
 card('delitsya-ili-net','table-basic','zadaniya','Делится или нет: 2, 3, 5, 9, 10','Делится или нет: пять основных','12 чисел, ответы отдельно'),
 card('delitsya-ili-net-2','table-more','zadaniya','Делится или нет: 4, 6, 8, 11, 25','Делится или нет: пять дополнительных','12 чисел, ответы отдельно'),
 card('podberi-cifru','mask-basic','zadaniya','Подбери цифру: основные признаки','Подбери цифру: проще','10 заданий и ответы'),
 card('podberi-cifru-2','mask-more','zadaniya','Подбери цифру: дополнительные признаки','Подбери цифру: сложнее','10 заданий и ответы')
];
const odin=vid=>listy(vid)()[0];
export const svgGlavnaya=()=>stol(`${naStole(446,196,188,6,odin('mask-basic'))}${naStole(100,196,188,-6,odin('table-basic'))}${naStole(272,188,226,1,odin('memo'))}${karandash(18,336,-14,'#c2185b')}`);
export const svgKarty=()=>`<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222"/><g transform="translate(8 4) scale(.49)">${tekst(vSvg(gotovyeListyDelimost('memo')[0].filter(x=>x.t!==undefined?x.y>=35&&x.y<160:false)))}</g>${vpisat('Признаки делимости',60,99,10.5,94)}</svg>`;
