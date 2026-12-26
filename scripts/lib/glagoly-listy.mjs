// Готовые листы и карточки, включая IPA из Liberation Serif.
import {readFileSync} from 'node:fs';
import {listyGlagoly,svgGlagolyParts} from '../../site/js/engine/glagoly-list.js';
import {P,sheet,text} from './listy.mjs';
import {naStole,vpisat} from './listy-teksta.mjs';
import {tekst} from './rebusy-listy.mjs';
import {karandash,stol} from './stol.mjs';
const font=readFileSync(new URL('../../site/fonts/LiberationSerif-Regular.ttf',import.meta.url)).toString('base64');
const IPA='<style>@font-face{font-family:GlagIPA;font-weight:400;src:url(data:font/ttf;base64,'+font+') format("truetype")}</style>';
const listy=o=>()=>listyGlagoly(o).map(p=>sheet(P,(p.some(q=>q.ipa)?IPA:'')+tekst(svgGlagolyParts(p))));
const I='nepravilnye-glagoly', opts={accent:'uk'};
export const LISTY=[
 {id:I+'-30',r:'tablicy',n:'30 неправильных глаголов',alt:'крупная таблица с IPA и переводом, два листа',t:'30 глаголов с транскрипцией',listy:listy({...opts,tip:'table',level:30})},
 {id:I+'-30-chb',r:'tablicy',n:'30 неправильных глаголов чёрно-белые',alt:'крупная таблица с IPA и переводом, два листа',t:'30 глаголов, чёрно-белые',listy:listy({...opts,tip:'table',level:30,chb:true})},
 {id:I+'-60',r:'tablicy',n:'60 неправильных глаголов',alt:'три формы и перевод, два листа, без IPA',t:'60 глаголов с переводом',listy:listy({...opts,tip:'table',level:60})},
 {id:I+'-120',r:'tablicy',n:'120 неправильных глаголов',alt:'три формы и перевод, четыре листа, без IPA',t:'120 глаголов с переводом',listy:listy({...opts,tip:'table',level:120})},
 {id:I+'-gruppy',r:'tablicy',n:'Неправильные глаголы по группам',alt:'60 глаголов, по совпадению написания форм',t:'60 глаголов по группам',listy:listy({...opts,tip:'group',level:60})},
 {id:I+'-kartochki',r:'zadaniya',n:'24 карточки неправильных глаголов',alt:'8 карточек на листе, перевод на обороте',t:'24 двусторонние карточки',listy:listy({...opts,tip:'cards',level:30,kolichestvo:24})},
 {id:I+'-vstav-1',r:'zadaniya',n:'Впиши формы: часть 1',alt:'15 глаголов с пропусками и ответы',t:'Впиши формы: 1–15',listy:listy({...opts,tip:'blank',level:30,kolichestvo:15,otvety:true})},
 {id:I+'-vstav-2',r:'zadaniya',n:'Впиши формы: часть 2',alt:'15 глаголов с пропусками и ответы',t:'Впиши формы: 16–30',listy:listy({...opts,tip:'blank',level:30,start:15,kolichestvo:15,otvety:true})},
];
const odin=o=>listy({...opts,...o})()[0];
export const svgGlavnaya=()=>stol(naStole(420,199,180,8,odin({tip:'cards',level:30,kolichestvo:8}))+naStole(115,194,180,-8,odin({tip:'blank',level:30,kolichestvo:15}))+naStole(270,178,220,0,odin({tip:'table',level:30}))+karandash(27,336,-14,'#c2185b'));
export const svgKarty=()=>'<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>'+text('go – went – gone',60,32,9.2)+text('идти, ехать',60,44,6.6,'s')+text('see – saw – seen',60,61,9.2)+text('видеть',60,73,6.6,'s')+vpisat('Неправильные',60,89,8,96)+vpisat('глаголы',60,101,9,96)+'</svg>';
