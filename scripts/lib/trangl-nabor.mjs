import {nabor} from './shkola-listy.mjs';
import {dva} from './shkola-listy.mjs';
import {levo,liniya,OTV} from './chasti-lista.mjs';
import {shirina} from '../../site/js/engine/shirina.js';
import {task,seeded,signature} from '../../site/js/engine/trangl.js';
const rng=seeded(202711);
const wrap=(s,w,size=4.2,bold=false)=>{const a=[];for(const word of String(s).split(/\s+/)){const q=a.length?a[a.length-1]+' '+word:word;if(a.length&&shirina(q,size,bold)*1.08<=w)a[a.length-1]=q;else{if(shirina(word,size,bold)*1.08>w)throw Error('длинное слово');a.push(word)}}return a};
function make(topics,level='A1'){
 const out=[],seen=new Set();let steps=0;
 while(out.length<10&&steps++<500){const top=topics[out.length%topics.length],q=task(top,level,rng,'input');if(seen.has(signature(q)))continue;
 const label=q.prompt.replace(/Выберите/g,'Выбери').replace(/Впиши/g,'Впиши');
 const body=q.kind==='transform'?q.sentence:q.sentence.replace('___','________________');
 if(wrap(label,184,4.2,true).length>2||wrap(body,182).length>2||wrap(q.solution,182).length>2)continue;
 seen.add(signature(q));out.push(q);
 }
 if(out.length<10)throw Error('Недостаточно коротких заданий');return out;
}
const groups=[
 ['to-be','To be: am, is, are, was, were',make(['be','wasWere'])],
 ['present','Present Simple и Continuous',make(['presentSimple','presentContinuous'])],
 ['past','Past Simple',make(['pastSimple'])],
 ['articles','Артикли a, an, the',make(['articles'])],
 ['pronouns','Местоимения',make(['pronouns'])],
 ['questions','Вопросы и отрицания',make(['questions','negatives'],'A2')],
 ['have-modal','Have, has и can, must, should',make(['have','modal'])],
 ['plural','Множественное число и сравнение',make(['plural','comparison'],'A2')],
 ['prepositions','Предлоги времени и места',make(['prepTime','prepPlace'])],
 ['perfect','Present Perfect и будущее',make(['presentPerfect','future'],'A2')]
];
function page(title,qs,answer){
 const out=[levo(title+(answer?': ответы':''),12,16,5.5,{zhirno:true}),levo(answer?'Сверь полные предложения с ответами.':'Впиши ответ. Если нужно, перепиши предложение целиком.',12,26,4.2)];
 qs.forEach((q,i)=>{
   const y=39+i*23.8;
   const prompt=wrap(`${i+1}. ${q.prompt}`,184,4.2,true);prompt.forEach((s,j)=>out.push(levo(s,12,y+6*j,4.2,{zhirno:true})));
   const content=answer?q.solution:q.kind==='transform'?q.sentence:q.sentence.replace('___','________________');
   const lines=wrap(content,180,4.2);lines.forEach((s,j)=>out.push(levo(s,16,y+prompt.length*6+j*6,4.2,answer?{c:OTV}:{})));
   const bottom=y+prompt.length*6+lines.length*6;
   if(!answer&&q.kind==='transform')out.push(liniya(16,bottom+2,198,bottom+2,.22,'#888'));
   if(bottom>y+22)throw Error('Задание не помещается');
 });
 out.push(levo(answer?'Отметь формы, которые нужно повторить.':'Проверь порядок слов и написание окончаний.',12,275,4.2));
 return out;
}
export const PRINT_PARTS=groups.flatMap(([,title,qs])=>[page(title,qs,false),page(title,qs,true)]);
const names=['To be: формы настоящего и прошедшего','Present Simple и Present Continuous','Past Simple: формы глаголов','Английские артикли a, an, the','Личные и притяжательные местоимения','Вопросы и отрицания по-английски','Have, has и модальные глаголы','Множественное число и степени сравнения','Предлоги времени и места в английском','Present Perfect и будущее время'];
export const NABORY={trangl:nabor('trenazher-po-angliyskomu',groups.map(([id,title,qs],i)=>({id,n:names[i],alt:'десять заданий и лист ответов: '+names[i],t:title+': задания',listy:dva(answer=>page(title,qs,answer))})),[0,1,3,'#6688b2'],['Английский','грамматика','<rect x="24" y="16" width="72" height="64" rx="4" fill="#e7f0ff" stroke="#222"/><path d="M32 30h56M32 43h56M32 56h56M32 69h56" stroke="#555" stroke-width="1.5"/><path d="M30 30l3 3 5-7M30 43l3 3 5-7M30 56l3 3 5-7" fill="none" stroke="#287448" stroke-width="1.6"/>'])};
