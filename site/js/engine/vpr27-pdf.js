import {listyPdf} from './list-pdf.js';
import {mySheets,prepSheets} from './vpr27-list.js';
export const myPdf=(g,ref,schoolDate,fonts)=>listyPdf(mySheets(g,ref,schoolDate),fonts,'Моя ВПР 2027');
export const prepPdf=(g,rows,target,fonts)=>listyPdf(prepSheets(g,rows,target),fonts,'План подготовки к ВПР 2027');
