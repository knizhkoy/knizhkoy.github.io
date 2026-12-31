import {listyPdf} from './list-pdf.js';
import {makeList} from './kanik-list.js';
export const kanikPdf=(c,kind,fonts)=>listyPdf([makeList(c,kind)],fonts,'Каникулы 2026–2027');
