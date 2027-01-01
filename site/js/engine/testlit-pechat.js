// Те же части для PDF браузера и листов сайта; размеры в миллиметрах.
import { shirina } from './shirina.js';
import { letters, titleBy } from './testlit.js';
const t=(text,x,y,size=4.2,more={})=>({t:String(text),x,y,size,sleva:true,...more});
const line=(x,y,x2,y2,color='#888888')=>({d:`M${x} ${y}L${x2} ${y2}`,m:[0,0,1],stroke:color,lw:0.22});
const c='#a40048';
const wrap=(text,w,size=4.2,bold=false)=>{
  const a=[];
  for(const word of String(text).split(/\s+/)){const q=a.length?a[a.length-1]+' '+word:word;if(a.length&&shirina(q,size,bold)*1.08<=w)a[a.length-1]=q;else{if(shirina(word,size,bold)*1.08>w)throw Error('Слишком длинное слово: '+word);a.push(word)}}
  return a;
};
const paragraph=(s,x,y,w,opts={})=>{const {size=4.2,zhirno=false,c}=opts,rows=wrap(s,w,size,zhirno);return {parts:rows.map((r,i)=>t(r,x,y+i*6.3,size,{zhirno,...(c?{c}:{})})),end:y+rows.length*6.3};};
const heading=(title,sub)=>[...paragraph(title,12,16,184,{size:5.6,zhirno:true}).parts,...paragraph(sub,12,25,184,{size:4.2}).parts];
// Вопрос целиком на одной странице. Два ровных столбца вариантов.
export function questionParts(q,num,y,answer=false){
  const cap=paragraph(titleBy(q.work),12,y,184,{c:'#555555'});const p=paragraph(`${num}. ${q.prompt}`,12,cap.end,184,{zhirno:true});let end=p.end;const parts=[...cap.parts,...p.parts];
  for(let i=0;i<4;i+=2){const rows=[0,1].map(j=>paragraph(`${letters[i+j]}) ${q.options[i+j]}`,14+j*94,end,88,{c:answer&&i+j===q.correct?c:undefined}));parts.push(...rows.flatMap(r=>r.parts));end=Math.max(...rows.map(r=>r.end));}
  if(answer){const r=paragraph(`Ответ: ${letters[q.correct]}) ${q.explanation}`,14,end+1,182,{c});parts.push(...r.parts);end=r.end;}
  else {parts.push(line(14,end+2,194,end+2));end+=6;}
  return {parts,end:end+4};
}
export function questionPages(title,q,answer=false){
  const blocks=q.map((z,i)=>questionParts(z,i+1,0,answer));const groups=[];let group=[],total=0;
  for(const b of blocks){if(total+b.end>235&&group.length){groups.push(group);group=[];total=0;}if(b.end>235)throw Error('Вопрос не помещается');group.push(b);total+=b.end;}
  if(group.length)groups.push(group);
  // Распределяем интервалы между целыми блоками, не меняя размеры букв.
  return groups.map((g,idx)=>{const h=heading(title+(groups.length>1?` (${idx+1}/${groups.length})`:''),answer?'Ответы и пояснения.':'Выбери один верный ответ в каждом задании.');let y=38;
    const gap=Math.max(0,(270-y-g.reduce((a,b)=>a+b.end,0))/Math.max(1,g.length-1));
    for(const b of g){for(const p of b.parts){if(p.t!==undefined)h.push({...p,y:p.y+y});else{const z=p.d.match(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/);if(!z)throw Error('Линия');h.push(line(+z[1],+z[2]+y,+z[3],+z[4]+y,p.stroke));}}y+=b.end+Math.min(gap,12);}
    // На короткой последней странице остаётся место для самостоятельного разбора.
    if(y<251){h.push(t(answer?'Запиши, что нужно повторить или перечитать.':'Место для заметок и исправлений.',12,Math.max(y,245)));for(let a=Math.max(y+11,254);a<=264;a+=10)h.push(line(12,a,198,a));h.push(t('Проверка завершена: __________________',12,274));}
    return h;
  });
}
export function answerGrid(title,qs,keys=false){
  const out=heading(title,keys?'Ключ. Сверьте буквы с выбранными ответами.':'Фамилия и имя: ________________________________');const n=qs.length;
  for(let i=0;i<n;i++){const col=i%2,row=Math.floor(i/2),x=16+col*94,y=45+row*(n>14?22:28);out.push(t(`${i+1}.  ${keys?letters[qs[i].correct]:'________'}`,x,y,5,{...(keys?{c}: {})}));}
  out.push(t(keys?'Каждый верный ответ – 1 балл.':'Верных ответов: ______ из '+n,12,271,4.4));
  return out;
}
export function controlPages(poolVariants){
  const pages=[];
  for(const [i,qs] of poolVariants.entries())pages.push(...questionPages('Контрольная. Вариант '+(i+1),qs),answerGrid('Бланк. Вариант '+(i+1),qs));
  for(const [i,qs] of poolVariants.entries())pages.push(answerGrid('Ключ. Вариант '+(i+1),qs,true));
  return pages;
}
