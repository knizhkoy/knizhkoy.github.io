import {listyZnak} from '../../site/js/engine/znak-list.js';
import {vSvg} from '../../site/js/engine/list.js';
import {stol,listok,karandash} from './stol.mjs';
const slug='razdelitelnyy-myagkiy-znak';
// SVG совпадает с форматом общего сборщика: 210 × 297 мм, PT Sans.
const tekst=s=>s.replace(/text-anchor="(\w+)" font-weight="(\d+)" fill="([^"]+)"/g,'style="text-anchor:$1;font-weight:$2;fill:$3"');
const body=id=>listyZnak(id).map(parts=>tekst(vSvg(parts)));
const asSheet=s=>'<svg class="sheet" width="210mm" height="297mm" viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>'+s+'<text x="190" y="289.6" font-size="3.4" style="fill:#777;text-anchor:middle">книжкой.рф</text></svg>';
const DATA=[
 ['pamyatka','Мягкий и твёрдый знаки: цветная памятка','четыре правила в цветных рамках с примерами','Цветная памятка'],
 ['pamyatka-chb','Мягкий и твёрдый знаки: чёрно-белая памятка','четыре правила без цветного фона','Чёрно-белая памятка'],
 ['vstav','Вставь мягкий или твёрдый знак','двадцать слов с пропущенным знаком и строками','Вставь ь или ъ'],
 ['tip','Разделительный мягкий знак или показатель мягкости','двадцать слов для определения роли ь','Что обозначает ь'],
 ['slogi','Составь слова из слогов','шестнадцать слов с переставленными слогами','Составь слова из слогов'],
 ['oshibki','Найди ошибки в словах с ь и ъ','двадцать пар слов, нужно выбрать верное','Найди ошибки'],
 ['diktant','Словарный диктант на ь и ъ','тридцать строк для записи слов на слух','Диктант: 30 слов'],
 ['otvety','Ответы к заданиям на мягкий и твёрдый знаки','пять листов с ответами и списком слов для диктанта','Ответы ко всем заданиям']
];
export const LISTY=DATA.map(([id,n,alt,t])=>({id:slug+'-'+id,r:'listy',n,alt,t,listy:()=>body(id).map(asSheet)}));
const paper=(id,x,y,w,ug)=>listok(x,y,w,w*297/210,ug,'<g transform="translate('+(-w/2)+' '+(-w*297/420)+') scale('+w/210+')">'+body(id)[0]+'</g>');
export const svgGlavnaya=()=>stol(paper('vstav',112,182,180,-8)+paper('tip',433,181,180,8)+paper('pamyatka',272,180,222,-1)+karandash(22,340,-14,'#c2185b'));
export const svgKarty=()=>'<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="7" width="102" height="106" rx="3" fill="#fff" stroke="#222"/><text x="35" y="65" font-size="45" style="text-anchor:middle;font-weight:700;fill:#222">ь</text><text x="85" y="65" font-size="45" style="text-anchor:middle;font-weight:700;fill:#222">ъ</text><text x="60" y="83" font-size="8.8" style="text-anchor:middle;font-weight:700">Мягкий и твёрдый</text><text x="60" y="94" font-size="8.8" style="text-anchor:middle;font-weight:700">знаки</text></svg>';
