import {SETS,poster,compare} from '../../site/js/engine/znaki-list.js';
const ALT={'znaki-deti':'12 знаков, плакат А4','znaki-shkola':'24 знака, плакат А4','znaki-gruppy':'все 69 знаков, 8 листов','znaki-kartochki':'24 знака, названия на обороте','znaki-raskraska':'цветной образец и контур','znaki-pary':'соедини знак и название, с ответом','znaki-formy':'форма, цвет и назначение','znaki-marshrut':'лист для своей схемы','znaki-hodilka':'30 клеток, нужен кубик','znaki-vozrast':'велосипед и самокат с 1 марта 2027','znaki-perehod':'сравни три знака'};
export const LISTY=SETS.map(([id,n,listy])=>({id,n,listy,r:'raspechatat',alt:ALT[id],t:n}));
export const svgGlavnaya=()=>poster(12).replace('width="210mm" height="297mm"','width="1200" height="800"');
export const svgKarty=()=>compare().replace('width="210mm" height="297mm"','width="480" height="480"');
