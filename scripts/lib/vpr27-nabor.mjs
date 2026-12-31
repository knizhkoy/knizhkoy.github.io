import {nabor} from './shkola-listy.mjs';
import {T,abzac,listy,tablica,zagolovok} from './chasti-lista.mjs';
import {scheduleSheet,sixWeeks,memoSheet} from '../../site/js/engine/vpr27-list.js';
import {rangeText,scales} from '../../site/js/engine/vpr27.js';
const shkaly=g=>{const r=scales(g);const v=Math.min(13,212/r.length);const t=tablica(12,33,[90,24,24,24,24],v,[['Предмет или курс','«2»','«3»','«4»','«5»'],...r.map(s=>[[s.subject,s.level&&s.level.replace('базовый','база').replace('углублённый','углубл.'),s.course&&s.course.toLowerCase()].filter(Boolean).join(', '),...s.ranges.map(rangeText)])],{size:4.2,shapka:10,shs:4.2});const a=abzac('Это рекомендованные шкалы. Отметку в журнал ставит школа по своим правилам. Если предмета нет в таблице, спросите шкалу у учителя.',12,Math.min(272,t.niz+9),184,4);return [...zagolovok('Баллы ВПР 2027 в отметку: '+g+' класс','Первичные баллы и рекомендованная отметка'),...t.chasti,...a.chasti];};
export const NABORY={vpr27:nabor('vpr-2027',[
{id:'sroki',n:'ВПР 2027: сроки и предметы',alt:'Шесть классов, обязательные и случайные предметы, периоды',t:'Сроки и предметы',listy:listy(scheduleSheet)},
{id:'plan',n:'План подготовки к ВПР на шесть недель',alt:'Пустой недельный план с датами, делами и строками',t:'План на 6 недель',listy:listy(sixWeeks)},
{id:'pamyatka',n:'Памятка накануне ВПР',alt:'Восемь советов с клетками для отметок',t:'Памятка накануне',listy:listy(memoSheet)},
{id:'bally',n:'Шкалы баллов ВПР 2027',alt:'Шесть листов по классам: предмет и баллы для каждой отметки',t:'Баллы в отметку',listy:listy(...[4,5,6,7,8,10].map(g=>()=>shkaly(g)))}
],[0,1,2,'#568545'],['ВПР','2027','<rect x="16" y="26" width="88" height="49" rx="4" fill="#daeec9"/><text x="60" y="45" text-anchor="middle" font-size="10">19 апреля</text><text x="60" y="63" text-anchor="middle" font-size="10">21 мая</text>'])};
