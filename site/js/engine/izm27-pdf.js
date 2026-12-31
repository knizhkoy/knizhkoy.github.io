import {listyPdf} from './list-pdf.js';
import {personalSheets} from './izm27-list.js';
export const personalPdf=(tags,fonts)=>listyPdf(personalSheets(tags),fonts,'Мой список изменений 2027');
