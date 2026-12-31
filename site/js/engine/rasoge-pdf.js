import {listyPdf} from './list-pdf.js';
import {mySheets,planSheets} from './rasoge-list.js';
export const myPdf=(exam,fonts)=>listyPdf(mySheets(exam),fonts,'Мои экзамены 2027');
export const planPdf=(plan,fonts)=>listyPdf(planSheets(plan),fonts,'План подготовки к экзаменам');
