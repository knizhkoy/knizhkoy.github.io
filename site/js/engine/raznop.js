import { REGIONY1 } from './raznop-regiony-1.js';
import { REGIONY2 } from './raznop-regiony-2.js';
import { REGIONY3 } from './raznop-regiony-3.js';
import { shirina } from './shirina.js';
export const REGIONY=[...REGIONY1,...REGIONY2,...REGIONY3];
export const region=id=>REGIONY.find(r=>r.id===Number(id));
export const TEMY=['Обложка','Где находится мой край','Поверхность','Реки и озёра','Растения','Грибы','Животные','Кого нужно беречь','Что я видел','Как беречь природу'];
export const GRUPPY=['derevya','travy','griby','zveri','pticy','ryby','nasekomye'];
export const NAZVANIYA={derevya:'Деревья и кустарники',travy:'Травы и цветы',griby:'Грибы',zveri:'Звери',pticy:'Птицы',ryby:'Рыбы',nasekomye:'Насекомые'};
const join=a=>a.join(', ');
const malo=s=>s[0].toLowerCase()+s.slice(1);
const safe=(v,n)=>Array.from(String(v??'').replace(/[\t\r\n]+/g,' ').trim()).slice(0,n).join('');
export const obrazec={imya:'Коля',klass:'3',region:2,videl:['берёза повислая','большая синица'],variant:0,teksty:{}};
export const vidy=r=>GRUPPY.flatMap(k=>r[k]);
export function normalize(input={}){
 const r=region(input.region)||region(2), opts=new Set(vidy(r));
 const texts={};
 for(const i of TEMY.keys())if(typeof input.teksty?.[i]==='string')texts[i]=safe(input.teksty[i],i===0?150:460);
 return {imya:safe(input.imya,55)||'Имя ученика',klass:/^[1-4][А-Яа-я]?$/.test(String(input.klass))?String(input.klass):'3',region:r.id,videl:[...new Set(Array.isArray(input.videl)?input.videl.filter(x=>opts.has(x)):[])],variant:input.variant===1?1:0,teksty:texts};
}
export function zagotovki(input){
 const a=normalize(input),r=region(a.region),v=join(a.videl),obs=v?'Мне удалось увидеть: '+v+'.':'Я пока не отметил наблюдения. В следующую прогулку я возьму блокнот и заполню его.';
 const ob=a.imya+'. '+a.klass+' класс. '+r.nazv+'.';
 return [
 [ob,'Выполнил ученик: '+a.imya+'. Класс: '+a.klass+'. Регион: '+r.nazv+'.'],
 ['Мой родной край – '+r.nazv+'. Природная зона: '+malo(r.zona)+'. Здесь много мест, где можно наблюдать природу.','Я изучаю природу региона «'+r.nazv+'». Природные зоны: '+malo(r.zona)+'.'],
 [r.relief+' Полезные ископаемые: '+join(r.iskopaemye)+'.','Поверхность моего края разнообразна. '+r.relief+' В недрах есть '+join(r.iskopaemye)+'.'],
 ['Водоёмы моего края: '+join(r.voda)+'. Вода нужна растениям, животным и людям. Возле воды я наблюдаю с безопасного берега.','На карте можно найти '+join(r.voda)+'. Возле рек и озёр живут птицы и другие животные.'],
 ['Деревья и кустарники: '+join(r.derevya)+'. Травы и цветы: '+join(r.travy)+'.','Я узнал, какие деревья и кустарники можно искать: '+join(r.derevya)+'. Среди трав и цветов – '+join(r.travy)+'.'],
 ['Примеры грибов: '+join(r.griby)+'. Грибы нужны лесу. Незнакомые грибы не трогаю и не пробую.','Грибы не относятся к растениям. В моём проекте: '+join(r.griby)+'. Наблюдаю их, не нарушая грибницу.'],
 ['Звери: '+join(r.zveri)+'. Птицы: '+join(r.pticy)+'. Рыбы: '+join(r.ryby)+'. Насекомые: '+join(r.nasekomye)+'.','Животных можно встретить в лесу, на лугу, у воды. Примеры зверей: '+join(r.zveri)+'. Птиц: '+join(r.pticy)+'. Рыб: '+join(r.ryby)+'. Насекомых: '+join(r.nasekomye)+'.'],
 ['Редкие виды, которые нужно беречь: '+join(r.redkie)+'. Охраняемая территория: '+join(r.oopt)+'.','Чтобы сохранить природу, создают охраняемые территории. Пример: '+join(r.oopt)+'. Редкие виды: '+join(r.redkie)+'.'],
 [obs,v?'Мои находки: '+v+'. Я могу показать фото и рассказать, где их заметил.':'Я планирую наблюдать за живой природой вместе со взрослым.'],
 ['Я не оставляю мусор, не ломаю ветки, не разоряю гнёзда. Даже небольшой добрый поступок помогает сохранить родной край.','Мне хочется, чтобы реки были чистыми, а растения и животные жили спокойно. Буду ходить по тропам, уносить мусор и беречь природу.']
 ];
}
export function project(input){
 const a=normalize(input), z=zagotovki(a);
 return TEMY.map((title,i)=>({title,text:a.teksty[i]??z[i][a.variant]}));
}
export function speech(input,count=8){
 const a=normalize(input),r=region(a.region),p=project(a),v=join(a.videl);
 const st=[
 [`Мой проект о природе родного края: ${r.nazv}.`,`Сегодня я расскажу о природе региона «${r.nazv}».`],
 [`Природная зона: ${malo(r.zona)}.`,`Я узнал, какие природные зоны есть в моём крае: ${malo(r.zona)}.`],
 [r.relief,`Вот как выглядит поверхность: ${r.relief}`],
 [`Здесь есть водоёмы: ${join(r.voda)}.`,`На карте моего края я нашёл такие водоёмы: ${join(r.voda)}.`],
 [`В своём проекте я назвал такие деревья и кустарники: ${join(r.derevya)}.`,`Примеры деревьев и кустарников: ${join(r.derevya)}.`],
 [`Травы и цветы моего края: ${join(r.travy)}.`,`Я хочу научиться различать травы и цветы: ${join(r.travy)}.`],
 [`Грибы, о которых я узнал: ${join(r.griby)}.`,`Из грибов я выбрал ${join(r.griby)}.`],
 [`Примеры зверей: ${join(r.zveri.slice(0,3))}.`,`В проекте есть звери: ${join(r.zveri.slice(2))}.`],
 [`Здесь встречаются птицы, например ${join(r.pticy.slice(0,3))}.`,`Я рассказал и о птицах: ${join(r.pticy.slice(2))}.`],
 [`Редкие виды: ${join(r.redkie)}.`,`Я узнал о редких видах: ${join(r.redkie)}.`],
 [v?`Лично я заметил: ${v}.`:'Я ещё не отметил наблюдения.',v?`Мои собственные наблюдения: ${v}.`:'Я хочу записать свои находки во время прогулки.'],
 ['Я буду беречь природу и уносить с собой мусор.','Спасибо за внимание! Я хочу сохранить природу родного края.']
 ];
 // 5 and 8 are abridged, not abruptly cut.
 const indexes=count===5?[0,3,4,9,11]:count===8?[0,1,3,4,7,9,10,11]:st.map((_,i)=>i);
 const linked={0:1,1:1,2:2,3:3,4:4,5:4,6:5,7:6,8:6,9:7,10:8,11:9};
 return indexes.map(i=>{const raw=a.teksty[linked[i]];if(!raw)return st[i];const sentence=raw.match(/^[^.!?]+[.!?]?/)?.[0]?.trim();return sentence?[sentence.replace(/[.!?]*$/,'')+'.',st[i][0]]:st[i];});
}
export function questions(input){
 const a=normalize(input),r=region(a.region);
 return [
 ['О каком регионе твой проект?',r.nazv+'.'],
 ['Какая природная зона есть в твоём крае?',r.zona+'.'],
 ['Какая здесь поверхность?',r.relief],
 ['Какие реки или озёра ты знаешь?',join(r.voda)+'.'],
 ['Назови деревья и кустарники.',join(r.derevya)+'.'],
 ['Какие травы ты назвал?',join(r.travy)+'.'],
 ['Назови грибы.',join(r.griby)+'.'],
 ['Какие звери есть в проекте?',join(r.zveri)+'.'],
 ['Каких птиц ты назвал?',join(r.pticy)+'.'],
 ['Какие редкие виды и охраняемые места ты выбрал?',join(r.redkie)+'. '+join(r.oopt)+'.'],
 ['Что ты наблюдал сам?',a.videl.length?join(a.videl)+'.':'Пока не отмечал наблюдения.'],
 ['Как сберечь природу?','Не мусорить, не ломать растения, не тревожить животных.']
 ];
}
const L=(t,x,y,size=5,o={})=>({t,x,y,size,sleva:true,...o});
const C=(t,x,y,size=5,o={})=>({t,x,y,size,...o});
const P=(d,fill='none',stroke='#59816e',lw=.5)=>({d,m:[0,0,1],...(fill==='none'?{}:{fill}),...(stroke==='none'?{}:{stroke,lw})});
function lines(t,w,size){
 const out=[]; let cur='';
 for(let token of String(t).split(/\s+/).filter(Boolean)){
  while(shirina(token,size,false)*1.08>w){let n=1; const a=Array.from(token); while(n<a.length&&shirina(a.slice(0,n+1).join(''),size,false)*1.08<=w)n++; if(cur){out.push(cur);cur='';}out.push(a.slice(0,n).join(''));token=a.slice(n).join('');}
  const s=cur?cur+' '+token:token;
  if(cur&&shirina(s,size,false)*1.08>w){out.push(cur);cur=token;}else cur=s;
 }
 if(cur)out.push(cur);return out;
}
export function parts(input,photos={},placeholder='Наклей фото или нарисуй'){
 const pages=project(input),r=region(normalize(input).region);
 return pages.map(({title,text},i)=>{
  const ar=[P('M12 12H198V283H12Z','none','#47795f',.7),P('M12 12H198V36H12Z','#e5f2df','none',0),C(i===0?'Разнообразие природы':title,105,25,i===0?7:6,{c:'#244d36'})];
  // Короткий текст печатаем крупно, ниже оставляем строчки для своих слов.
  const size=[7,6.4,5.7].find(n=>lines(text,166,n).length*n*1.5<=(i===0?80:72))??5,content=lines(text,166,size);
  content.forEach((t,j)=>ar.push(L(t,20,50+j*size*1.5,size)));
  if(i>0)for(let y=50+content.length*size*1.5+4;y<=151;y+=11)ar.push(P(`M20 ${y}H190`,'none','#b7cbbf',.25));
  // One picture per page. PDF picture is placed under line-only frame.
  ar.push(P('M20 158H190V253H20Z','none','#47795f',.55));
  if(!photos[i]){ar.push(C(placeholder,105,192,5,{c:'#617b68'}),P('M78 246L94 225L108 237L122 218L140 246Z','none','#91ab91',.45));}
  if(i===0)ar.push(C('Проект по окружающему миру',105,147,5.3,{c:'#244d36'}));
  ar.push(C('Разнообразие природы родного края',105,270,4.5,{c:'#244d36'}),C(String(i+1),105,279,4.4));
  return ar;
 });
}
export function textProject(input){return project(input).map((p,i)=>p.title+'\n'+p.text).join('\n\n');}
