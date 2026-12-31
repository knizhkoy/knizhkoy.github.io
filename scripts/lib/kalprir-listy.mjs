// Формат листов совпадает с динамическими PDF и общим сборщиком.
import {listyKalprir} from '../../site/js/engine/kalprir-list.js';
import {znak} from '../../site/js/engine/kalprir.js';
import {vSvg} from '../../site/js/engine/list.js';
import {P,sheet,text} from './listy.mjs';
import {tekst} from './rebusy-listy.mjs';
import {stol,listok,karandash} from './stol.mjs';
const PAPA='kalendar-prirody';
const data=[
 ['sad','Календарь природы для детского сада: январь 2027','календарная сетка месяца с местом для значков','Детский сад, январь 2027'],
 ['school','Календарь природы для 1–4 класса: январь 2027','календарная сетка с четырьмя полями погоды','1–4 класс, январь 2027'],
 ['nedelya','Дневник погоды на неделю','семь строк по дням недели для температуры, ветра, осадков и облаков','Наблюдения за неделю'],
 ['znaki','Условные обозначения погоды: цветные','десять цветных погодных значков и пояснения','Цветные условные обозначения'],
 ['znaki-chb','Условные обозначения погоды: чёрно-белые','десять контурных значков и пояснения','Чёрно-белые обозначения'],
 ['vyrezat','Значки погоды для вырезания','восемь копий каждого из десяти обозначений','Вырежи значки'],
 ['itogi','Итоги месяца: график температуры','график на клетчатой сетке и четыре вопроса','Итоги месяца'],
 ['sezony','Что изменилось в природе за год','четыре сезона, строчки и окна для рисунков','Четыре времени года'],
 ['derevo','Дневник наблюдения за деревом на год','двенадцать месяцев с окнами для рисунков и местом для даты','Дневник дерева']
];
const inside=id=>tekst(vSvg(listyKalprir(id)[0]));
export const LISTY=data.map(([id,n,alt,t])=>({id:PAPA+'-'+id,r:'listy',n,alt,t,listy:()=>listyKalprir(id).map(parts=>sheet(P,tekst(vSvg(parts))))}));
const paper=(id,x,y,w,ug)=>listok(x,y,w,w*297/210,ug,'<g transform="translate('+(-w/2)+' '+(-w*297/420)+') scale('+w/210+')">'+inside(id)+'</g>');
export const svgGlavnaya=()=>stol(paper('znaki',112,180,177,-8)+paper('school',430,180,177,8)+paper('sad',269,178,225,-1)+karandash(22,336,-12,'#245da8'));
export const svgKarty=()=>'<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="7" width="102" height="105" rx="3" fill="#fff" stroke="#222"/>'+tekst(vSvg([...znak('sun',17,13,40),...znak('rain',63,13,40),...znak('snow',17,52,40),...znak('part',63,52,40)]))+text('Календарь природы',60,103,7.2,'b')+'</svg>';
