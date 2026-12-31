import {defaults,pageParts,RASKLADKA,guideParts,W,H,MH,SHAGI} from '../../site/js/engine/malysh.js';
import {listy,levo,T,abzac,liniya,pole,zagolovok} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
// Стандартная сборка listy. У каждого элемента внутри листа независимая
// ориентация: весь A4 повёрнут по часовой стрелке, верхний ряд – ещё на 180°.
function foldSheet(book){
 const entries=[];
 for(let r=0;r<2;r++)for(let c=0;c<4;c++){
  const n=RASKLADKA[r][c]-1;
  for(const q of pageParts(book,n)){
   const matrix=r===1?`matrix(0 1 -1 0 ${H} ${c*W})`:`matrix(0 -1 1 0 ${H} ${(c+1)*W})`;
   if(q.t){const x=r===1?H-q.y:H+q.y,y=r===1?c*W+q.x:(c+1)*W-q.x,angle=r===1?90:-90;
    entries.push({q:{...q,x:105,y},transform:`translate(${x-105} 0) rotate(${angle} 105 ${y})`});
   }else entries.push({q,transform:matrix});
  }
 }
 for(const q of guideParts())entries.push({q,transform:`matrix(0 1 -1 0 ${MH} 0)`});
 const [svg]=listy(()=>entries.map(e=>e.q))();let i=0;
 return svg.replace(/<(text|path)(\s[^>]*?)>/g,(m,tag,attrs)=>{
  if(i>=entries.length)return m;
  const e=entries[i++];if(tag==='path')return '<path'+attrs.replace(/transform="/,`transform="${e.transform} `)+'>';
  return '<text transform="'+e.transform+'"'+attrs+'>';
 });
}
const bookList=(tema,lines,cvet,blank=false)=>()=>[foldSheet({...defaults(tema,1,undefined,'','3',''),lines,cvet,blank})];
function scheme(){
 const a=[...zagolovok('Как сложить книжку'),T('Один лист А4, один разрез',105,25.5,4.2)];
 SHAGI.forEach(([h,d],i)=>{
  const y=35+i*34.5; const x=13,w=42;
  a.push(pole(x,y,w,26,'#ffffff',.35));
  if(i<=3){
   if(i>0)a.push(liniya(x,y+13,x+w,y+13,.25,'#999999'));
   if(i>1)for(let j=1;j<4;j++)a.push(liniya(x+j*w/4,y,x+j*w/4,y+26,.25,'#999999'));
   if(i===3)a.push(liniya(x+w/4,y+13,x+3*w/4,y+13,.8));
  }else if(i===4){a.push(pole(x+3,y+7,w-6,12,'#d9f2dd',.35),liniya(x+12,y+7,x+30,y+7,.8));}
  else if(i===5){a.push({d:`M${x+3} ${y+13}H${x+19}V${y+2}H${x+23}V${y+13}H${x+39}V${y+17}H${x+23}V${y+24}H${x+19}V${y+17}H${x+3}Z`,m:[0,0,1],fill:'#d9f2dd',stroke:'#222222',lw:.35});}
  else a.push(pole(x+12,y+3,20,20,'#d9f2dd',.3),T('1',x+22,y+16,5));
  a.push(levo(`${i+1}. ${h}`,63,y+5,4.6,{zhirno:true}));
  a.push(...abzac(d,63,y+11,123,4.3,{shag:5.4}).chasti);
 });
 return a;
}
const l=[
{id:'zhivotnye-cvet',n:'Книжка «Берегите животных» цветная',alt:'Готовая книжка на одном листе с тигром и правилами',t:'Берегите животных: цветной лист',listy:bookList('zhivotnye',false,true)},
{id:'zhivotnye-stroki',n:'Книжка о животных с линейками',alt:'Раскраска со строчками для собственных ответов',t:'Берегите животных: раскрась и напиши',listy:bookList('zhivotnye',true,false)},
{id:'rasteniya-cvet',n:'Книжка «Берегите растения» цветная',alt:'Восемь страниц о растениях и женьшене',t:'Берегите растения: готовый текст',listy:bookList('rasteniya',false,true)},
{id:'rasteniya-stroki',n:'Книжка о растениях для заполнения',alt:'Контурные рисунки и линии для письма',t:'Берегите растения: раскраска',listy:bookList('rasteniya',true,false)},
{id:'pustaya',n:'Пустая раскладка книжки на восемь страниц',alt:'Номера, места для текста и рисунков',t:'Пустая книжка: восемь страниц',listy:bookList('zhivotnye',true,false,true)},
{id:'skladyvanie',n:'Схема складывания книжки из листа А4',alt:'Семь шагов сгибов и одного разреза',t:'Как сложить книжку: семь шагов',listy:listy(scheme)}
];
export const NABORY={malysh:nabor('kak-sdelat-knizhku-malyshku',l,[0,2,5,'#629379'],['Книжка','из А4','<path d="M20 28H100V71H20Z M40 28V71M60 28V71M80 28V71M20 49H100" stroke="#667" fill="none" stroke-width="1.5"/><path d="M40 49H80" stroke="#222" stroke-width="3"/>'])};
