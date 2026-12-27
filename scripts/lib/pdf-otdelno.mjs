// Есть ли файл сайта. Листы из второго репозитория (knizhkoy/pdf, на сайте /pdf/) сверяем по списку scripts/pdf-otdelno.txt.
import { existsSync, readFileSync } from 'node:fs';

const SPISOK = new Set(readFileSync(new URL('../pdf-otdelno.txt', import.meta.url), 'utf8').split(/\r?\n/).filter(Boolean));
const PDF = new URL('../../site/pdf/', import.meta.url).href;

// Адрес листа в каталоге: «valentinki/x.pdf» во втором репозитории – это «../pdf/valentinki/x.pdf»
export const adres = (u) => (SPISOK.has(u) ? `../pdf/${u}` : u);
export const est = (url) => (url.href.startsWith(PDF) ? SPISOK.has(url.href.slice(PDF.length)) : existsSync(url));
