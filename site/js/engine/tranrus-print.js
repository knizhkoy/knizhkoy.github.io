import {shirina} from './shirina.js';
import {printSelection,shuffle,gapText} from './tranrus.js';
const INK='#234c71',OTV='#b30062',GREY='#64727e',S=5.2;
const text=(t,x,y,size=5,o={})=>({t:String(t),x,y,size,sleva:true,...o});
const line=(x,y,x2,y2)=>({d:'M'+x+' '+y+'L'+x2+' '+y2,m:[0,0,1],stroke:'#cfd6dd',lw:.22});
const width=(t,s,b=false)=>shirina(t,s,b)*1.08;
function wrap(s,w,size,b=false){const out=[];let row='';for(const word of String(s).split(' ')){const n=row?row+' '+word:word;if(row&&width(n,size,b)>w){out.push(row);row=word;}else row=n;}if(row)out.push(row);if(out.some(x=>width(x,size,b)>w))throw Error('Длинная строка: '+s);return out;}
export const printQuestion=q=>q.kind==='comma'?q.words.join(' '):q.before+gapText(q)+q.after;
const fits=q=>{try{return wrap('30. '+printQuestion(q),86,S).length<3&&wrap('30. '+q.full,86,S,true).length<3;}catch{return false;}};
/** Одни предложения с запятыми – 15 в один столбец, остальное – 30 в два столбца. */
export function choose(items,seed){
 if(items.some(q=>q.kind==='letters')){const a=items.filter(fits);if(a.length>=30)return shuffle(a,seed).slice(0,30);}
 return printSelection(items,seed,15);
}
function task(qs){
 const has=f=>qs.some(f),out=[];
 if(has(q=>q.kind==='letters'&&!['ne','join'].includes(q.topic)))out.push(has(q=>q.answer==='')?'заполни пропуски; если буква не нужна, оставь пустым':'заполни пропуски');
 if(has(q=>q.topic==='join'))out.push('напиши слитно, раздельно или через дефис');
 if(has(q=>q.topic==='ne'))out.push('раскрой скобки: слитно или раздельно');
 if(has(q=>q.kind==='comma'))out.push('расставь запятые, где они нужны');
 const s=out.length>1?'заполни пропуски, раскрой скобки, расставь запятые, где они нужны':out[0];
 return s[0].toUpperCase()+s.slice(1)+'.';
}
export function printPage(qs,name,answer=false){
 if(![15,30].includes(qs.length))throw Error('На листе 15 или 30 заданий.');
 const out=[text(answer?'Русский язык · ответы':'Русский язык · тренажёр',14,17,6.2,{zhirno:true,c:INK})];
 const title=wrap(name,176,5,true);if(title.length>1)throw Error('Длинный заголовок.');out.push(text(title[0],14,25,5,{zhirno:true}));
 const instruction=wrap(answer?'Сверь ответы по номерам.':task(qs),182,4.5);if(instruction.length>1)throw Error('Длинное задание.');out.push(text(instruction[0],14,33,4.5,{c:GREY}));
 const two=qs.length===30,w=two?86:176;
 for(const [i,q] of qs.entries()){
  const x=two&&i>14?110:14,y=45+(i%15)*15.6,rows=wrap((i+1)+'. '+(answer?q.full:printQuestion(q)),w,S,answer);if(rows.length>2)throw Error('Строка слишком длинная: '+q.full);
  rows.forEach((r,j)=>out.push(text(r,x,y+j*6.1,S,{zhirno:answer,c:answer?OTV:'#222222'})));
  out.push(line(x,y+9.6,two?x+86:196,y+9.6));
 }
 out.push(text(answer?'Повтори слова и предложения, в которых ошибся.':'Проверь ответы перед сдачей.',14,279,4.2,{c:GREY}));return out;
}
export function pages(items,name,seed){const a=choose(items,seed);return [printPage(a,name),printPage(a,name,true)];}
