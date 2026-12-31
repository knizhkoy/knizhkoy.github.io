import {listyPdf} from './list-pdf.js';
import {textSheets} from './indpro-list.js';
export const makePdf=(title,text,fonts)=>listyPdf(textSheets(title,text),fonts,title);
