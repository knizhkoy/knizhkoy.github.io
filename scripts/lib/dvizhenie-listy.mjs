import { listyDvizhenie } from '../../site/js/engine/dvizhenie-list.js';
import { vSvg } from '../../site/js/engine/list.js';
import { P,sheet,text } from './listy.mjs';
import { tekst } from './rebusy-listy.mjs';
import { naStole,vpisat } from './listy-teksta.mjs';
import { stol,karandash } from './stol.mjs';
const slug='zadachi-na-dvizhenie';
const sets=[
 ['pamyatka','Скорость, время, путь: памятка','Цветная памятка со схемами',{vid:'pamyatka'}],
 ['pamyatka-chb','Памятка чёрно-белая','Чёрно-белая памятка со схемами',{vid:'pamyatka',cvet:false}],
 ['4-klass','Задачи на движение, 4 класс','4 класс: 5 задач и решения',{klass:4,kolichestvo:5}],
 ['4-klass-vstrecha','Задачи навстречу, 4 класс','Навстречу: 5 задач и решения',{klass:4,tip:'meeting',kolichestvo:5}],
 ['5-klass','Задачи на движение, 5 класс','5 класс: 5 задач и решения',{klass:5,kolichestvo:5}],
 ['reka','Движение по реке','По реке: 5 задач и решения',{tip:'river',kolichestvo:5}],
 ['6-klass','Задачи на движение, 6 класс','6 класс: 5 задач и решения',{klass:6,kolichestvo:5}]
];
export const LISTY=sets.map(([id,n,t,o])=>({id:slug+'-'+id,r:'raspechatat',n,t,alt:t,listy:()=>listyDvizhenie(o).map(l=>sheet(P,tekst(vSvg(l))))}));
const p=i=>LISTY[i].listy()[0];
export const svgGlavnaya=()=>stol(naStole(100,196,188,-6,p(2))+naStole(446,196,188,6,p(5))+naStole(272,188,226,1,p(0))+karandash(18,336,-14,'#c2185b'));
export const svgKarty=()=>`<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="6" width="100" height="96" rx="3" fill="#fff"/><svg x="14" y="8" width="92" height="88" viewBox="0 0 210 201">${tekst(vSvg(listyDvizhenie({vid:'pamyatka'})[0].filter(q=>q.t?q.y<170:!q.d.includes('M12 175'))))}</svg>${vpisat('Задачи на движение',60,106,8,108)}</svg>`;
