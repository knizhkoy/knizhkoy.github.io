import {nabor} from './shkola-listy.mjs';
import {listy} from './chasti-lista.mjs';
import {scheduleSheet,blankSheet,memoSheet} from '../../site/js/engine/rasoge-list.js';
export const NABORY={rasoge:nabor('raspisanie-oge-ege-2027',[
 {id:'oge',n:'Расписание ОГЭ 2027 на одном листе',t:'Все даты ОГЭ',alt:'ОГЭ: основные и резервные даты, досрочный и сентябрьский периоды',listy:listy(()=>scheduleSheet('oge'))},
 {id:'ege',n:'Расписание ЕГЭ 2027 на одном листе',t:'Все даты ЕГЭ',alt:'ЕГЭ: экзамены, резерв, пересдача и сентябрьские дни',listy:listy(()=>scheduleSheet('ege'))},
 {id:'moi',n:'Мои экзамены – пустое расписание',t:'Мои экзамены',alt:'Пустая таблица на десять экзаменов с резервными датами',listy:listy(blankSheet)},
 {id:'pamyatka',n:'Памятка накануне экзамена',t:'Памятка выпускнику',alt:'Восемь дел перед экзаменом с клетками для отметок',listy:listy(memoSheet)}
],[0,1,2,'#307c9b'],['Экзамены','2027','<rect x="22" y="28" width="76" height="48" rx="4" fill="#e0f1ff" stroke="#4c718e"/><text x="60" y="47" text-anchor="middle" font-size="10">ОГЭ · ЕГЭ</text><text x="60" y="64" text-anchor="middle" font-size="12">2027</text>'])};
