import kolobok from './skazki-temy/kolobok.js';
import repka from './skazki-temy/repka.js';
import teremok from './skazki-temy/teremok.js';
import kurochka from './skazki-temy/kurochka-ryaba.js';
import zayushkina from './skazki-temy/zayushkina-izbushka.js';
import kozlyata from './skazki-temy/volk-i-semero-kozlyat.js';
import zhuravl from './skazki-temy/lisa-i-zhuravl.js';
import zimovye from './skazki-temy/zimovye-zverey.js';
import gusi from './skazki-temy/gusi-lebedi.js';
import medvedi from './skazki-temy/tri-medvedya.js';
export const SKAZKI=[kolobok,repka,teremok,kurochka,zayushkina,kozlyata,zhuravl,zimovye,gusi,medvedi];
export const PAGES=Object.fromEntries(SKAZKI.map(d=>[d.folder,d.name]));
export const skazka=id=>SKAZKI.find(d=>d.id===id||d.folder===id);
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const kart=(d,num,bw=false,print=false)=>d.prefix+(bw?'-k':'-')+num+(print?'.jpg':bw?'.png':'.webp');
export const proverit=(q,i)=>Number.isInteger(i)&&q.answer===i;
export const bukva=i=>'АБВ'[i];
export const voice=voices=>voices.find(v=>/^ru(?:[-_]|$)/i.test(v.lang)&&v.localService!==false);
export const LISTY=[
 ['knizhka','Цветная книжка-малышка','8 страниц на одном А4'],
 ['raskraska','Книжка для раскрашивания','8 страниц с контурами'],
 ['slozhit','Как сложить книжку','6 шагов со схемами'],
 ['pereskaz','Картинки для пересказа','9 сцен по порядку'],
 ['poryadok','Разложи по порядку','9 картинок без чисел'],
 ['teatr','Настольный театр','6 рамок и подставки'],
 ['dnevnik','Читательский дневник','место для записей'],
 ['test','Тест по сказке','8 вопросов и лист ответов']
];
