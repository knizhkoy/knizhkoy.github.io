import {nabor} from './shkola-listy.mjs';
import {listy} from './chasti-lista.mjs';
import {mainSheet,calendarSheet,checklistSheet} from '../../site/js/engine/izm27-list.js';
export const NABORY={izm27:nabor('chto-izmenitsya-v-2027-godu',[
{id:'glavnoe',n:'Главные изменения 2027 года',alt:'Десять важных изменений с датами',t:'Главное за год',listy:listy(mainSheet)},
{id:'kalendar',n:'Календарь перемен 2027 года',alt:'Три листа с датами вступления изменений в силу',t:'Календарь законов',listy:listy(()=>calendarSheet(1,1),()=>calendarSheet(2,6),()=>calendarSheet(7,12))},
{id:'dela',n:'Что мне сделать в 2027 году',alt:'Восемь разделов для записи своих дел и отметок',t:'Личный список дел',listy:listy(checklistSheet)}
],[0,1,2,'#568545'],['2027','Перемены','<rect x="14" y="25" width="92" height="50" rx="4" fill="#e8f4dc"/><text x="60" y="46" font-size="11" text-anchor="middle">Главные даты</text><text x="60" y="64" font-size="10" text-anchor="middle">Мой список</text>'])};
