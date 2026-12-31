import {DATA2} from './rabcht-2.js';
import {DATA3} from './rabcht-3.js';
import {DATA4} from './rabcht-4.js';
import {shirina} from './shirina.js';

export const KLASSY=[2,3,4],BANK={2:DATA2,3:DATA3,4:DATA4};
const ALPH='АБВГДЕЖЗ';
const color='#315b80',pink='#b30062';
const point=x=>/[.!?]$/u.test(String(x).trim())?String(x).trim():String(x).trim()+'.';
const noPoint=x=>String(x).trim().replace(/[.!?]+$/u,'');
const lowerFirst=x=>x?x[0].toLowerCase()+x.slice(1):x;
export function proizvedeniya(klass){return BANK[Number(klass)]||[];}
export const nayti=(g,id)=>proizvedeniya(g).find(x=>x.id===id)||null;
function hash(s){let h=2166136261;for(const c of s){h=Math.imul(h^c.charCodeAt(0),16777619);}return h>>>0;}
function scramble(n,seed){let x=seed>>>0,a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){x=(Math.imul(x,1664525)+1013904223)>>>0;let j=x%(i+1);[a[i],a[j]]=[a[j],a[i]];}if(a.every((x,i)=>x===i))a.push(a.shift());return a;}
function rotation(n,seed){const r=1+(seed%(n-1));return Array.from({length:n},(_,i)=>(i+r)%n);}
function shuffleChoice(q,seed,forcedIndex){
 // For the five questions distribute correct answer positions; other
 // alternatives are also shuffled.
 const n=q.options.length,other=scramble(n,seed).filter(i=>i!==q.answer),right=forcedIndex??(seed%n);
 other.splice(right,0,q.answer);
 return {...q,options:other.map(i=>q.options[i]),answer:right};
}
export function sdelat(g,id){
 const b=nayti(g,id);if(!b)return {ok:false,error:'Выберите произведение.'};
 const seed=hash(g+'-'+id);
 const pos=scramble(4,seed);
 const questions=b.questions.map((q,i)=>shuffleChoice(q,seed+i*41,i<4?pos[i]:((pos[3]+1+(seed%3))%4)));
 const eidx=scramble(b.events.length,seed+23);
 const events=eidx.map(i=>b.events[i]);const eventAnswer=b.events.map((_,i)=>ALPH[eidx.indexOf(i)]).join('');
 const pairidx=rotation(b.pairs.length,seed+47),wordidx=rotation(b.words.length,seed+117);
 const acts=pairidx.map(i=>b.pairs[i].action),meanings=wordidx.map(i=>b.words[i].meaning);
 const pairs=b.pairs.map((p,i)=>({...p,answer:pairidx.indexOf(i)}));
 const words=b.words.map((w,i)=>({...w,answer:wordidx.indexOf(i)}));
 const trait0=[...b.hero.traits,...b.hero.other],hidx=scramble(trait0.length,seed+31),traits=hidx.map(i=>trait0[i]),traitAnswer=hidx.map((i,j)=>i<b.hero.traits.length?j:-1).filter(i=>i>=0);
 const proverb=shuffleChoice(b.proverb,seed+29);
 const variants={'gusi-lebedi':'Версия с мышкой (собрание МГУ)','kasha-topor':'Версия собрания МГУ','lisa-zhuravl':'Запись А. Н. Афанасьева, № 33','alyonushka-ivanushka':'Версия с купцом (собрание МГУ)','sivka-burka':'Запись А. Н. Афанасьева, № 180','ivan-carevich-seryy-volk':'Версия А. Н. Афанасьева','ilya-i-solovey':'Запись Т. Г. Рябинина, № 74'};
 return {ok:true,klass:Number(g),version:variants[id]||'',book:b,questions,events,eventAnswer,pairs,acts,words,meanings,traits,traitAnswer,proverb,author:b.author,genre:b.genre};
}
export const letters=ALPH;
const normal=s=>String(s??'').toUpperCase().replace(/[\s,.;–-]/gu,'');
const normalize=s=>String(s??'').toLowerCase().replace(/ё/g,'е').trim();
const checkIndex=(x,y)=>x!==undefined&&x!==null&&String(x).trim()!==''&&Number(x)===y;
export function proverit(sheet,ans={}){
 if(!sheet?.ok)return {ok:false,error:'Выберите произведение.'};
 const author=normalize(ans.author)===normalize(sheet.author),genre=normalize(ans.genre)===normalize(sheet.genre);
 const qs=sheet.questions.map((q,i)=>checkIndex(ans.questions?.[i],q.answer));
 const order=normal(ans.order)===sheet.eventAnswer;
 const pairs=sheet.pairs.map((p,i)=>checkIndex(ans.pairs?.[i],p.answer));
 const words=sheet.words.map((p,i)=>checkIndex(ans.words?.[i],p.answer));
 const picked=Array.isArray(ans.traits)?[...new Set(ans.traits.map(Number))].sort((a,b)=>a-b):[];
 const hero=picked.length===sheet.traitAnswer.length&&picked.every((x,i)=>x===sheet.traitAnswer[i]);
 const proverb=checkIndex(ans.proverb,sheet.proverb.answer);
 const score=[author,genre,...qs,order,...pairs,...words,hero,proverb];
 return {ok:true,correct:score.filter(Boolean).length,total:score.length,author,genre,qs,order,pairs,words,hero,proverb};
}
const clean=s=>String(s??'').replace(/[^А-Яа-яЁёA-Za-z0-9 .,!?:;«»()\-–]/gu,'').replace(/\s+/gu,' ').trim();
export function blankBook(title='',author='',heroes=''){
 return {title:clean(title).slice(0,100),author:clean(author).slice(0,60),heroes:clean(heroes).slice(0,120)};
}
const T=(t,x,y,size=5,bold=false,c='#222222')=>({t:String(t),x,y,size,sleva:true,zhirno:bold,c});
const L=(x1,y1,x2,y2,lw=.25,c='#888888')=>({d:'M'+x1+' '+y1+'L'+x2+' '+y2,m:[0,0,1],stroke:c,lw});
const box=(x,y,w,h,lw=.28)=>({d:'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',m:[0,0,1],stroke:'#999999',lw});
const X=14,W=168;
const para=(out,t,x,y,w,size=5,bold=false,c='#222222',shag=6.7)=>{
 const lines=[];let row='';
 for(const v of String(t).trim().split(/\s+/u).filter(Boolean)){const s=row?row+' '+v:v;if(row&&shirina(s,size,bold)>w){lines.push(row);row=v;}else row=s;
  if(shirina(row,size,bold)>w){let part='';for(const ch of row){if(part&&shirina(part+ch,size,bold)>w){lines.push(part);part=ch;}else part+=ch;}row=part;}
 }
 if(row)lines.push(row);for(let i=0;i<lines.length;i++)out.push(T(lines[i],x,y+i*shag,size,bold,c));return y+lines.length*shag;
};
function header(s,sub,includeName=true){
 const out=[];let y=para(out,s.book.title,X,17,W,6.7,true,color,8.2);
 out.push(T(sub+' · '+s.klass+' класс',X,y+1,5,true,color));y+=9.2;
 if(s.version)y=para(out,s.version,X,y,W,5,false,'#222222',6.4)+1;
 if(includeName){out.push(T('Имя',X,y,5),L(28,y+1,121,y+1),T('Дата',130,y,5),L(145,y+1,196,y+1));y+=9;}
 return {out,y};
}
function columns(out,arr,y,labels=true,font=5,lead=6.25){
 for(let i=0;i<arr.length;i+=2){const a=para(out,(labels?ALPH[i]+') ':'')+arr[i],X+2,y,78,font,false,'#222222',lead);const b=i+1<arr.length?para(out,(labels?ALPH[i+1]+') ':'')+arr[i+1],106,y,82,font,false,'#222222',lead):y;
 y=Math.max(a,b)+.4;}
 return y;
}
function matches(out,left,right,y,lead=6.25){
 for(let i=0;i<left.length;i++){
    const a=para(out,(i+1)+') '+left[i],X+2,y,71,5,false,'#222222',lead);
    const b=para(out,ALPH[i]+') '+right[i],101,y,87,5,false,'#222222',lead);
    y=Math.max(a,b)+.6;
 }
 return y;
}
function firstSheet(s,lead=6.25,margin=.5){
 const {out,y:begin}=header(s,'Знаю содержание');let y=begin;
 out.push(T('Автор',X,y,5),L(31,y+1,105,y+1),T('Жанр',111,y,5),L(129,y+1,196,y+1));y+=9;
 for(let i=0;i<s.questions.length;i++){
  const q=s.questions[i];y=para(out,(i+1)+'. '+q.q,X,y,W,5,true,'#222222',lead);
  y=columns(out,q.options,y,true,5,lead)+margin;
 }
 y=para(out,'6. Запиши буквы в порядке событий в тексте.',X,y,W,5,true,color,lead);
 for(let j=0;j<s.events.length;j++)y=para(out,ALPH[j]+') '+s.events[j].text,X+2,y,166,5,false,'#222222',lead);
 out.push(T('Порядок:',X,y+.4,5),L(40,y+1.3,196,y+1.3));y+=8.3;
 y=para(out,'7. Соедини героя и поступок.',X,y,W,5,true,color,lead);
 y=matches(out,s.pairs.map(p=>p.hero),s.acts,y,lead);
 return {parts:out,niz:y};
}
export function know(s){
 if(!s?.ok)throw Error('Выберите произведение.');
 for(const [lead,margin] of [[6.9,1],[6.6,.6],[6.25,.35],[6,.15]]){
   const q=firstSheet(s,lead,margin);if(q.niz<=277){
    // A short self-check fills any reasonable gap below tasks.
    if(q.niz<263)q.parts.push(T('Проверь порядок событий и свои ответы.',X,Math.min(276,q.niz+8),5,true,color));
    return q.parts;
   }
 }
 throw Error('Не помещается лист содержания: '+s.book.title);
}
export function think(s){
 if(!s?.ok)throw Error('Выберите произведение.');
 const {out,y:begin}=header(s,'Думаю и пишу',false);let y=begin+1;
 y=para(out,'1. Соедини слова и толкования.',X,y,W,5,true,color,6.5);
 y=matches(out,s.words.map(w=>w.word),s.meanings,y,6.4)+2;
 y=para(out,'2. Выбери две подходящие черты: '+s.book.hero.name+'.',X,y,W,5,true,color,6.6);
 y=columns(out,s.traits,y,true,5,6.4)+2;
 y=para(out,'Подтверди выбор поступком героя.',X,y,W,5,false,'#222222',6.5);
 for(let i=0;i<2;i++)out.push(L(X,y+4+i*8.5,196,y+4+i*8.5));y+=21;
 y=para(out,'3. Выбери пословицу, которая лучше всего выражает главную мысль.',X,y,W,5,true,color,6.6);
 for(let i=0;i<s.proverb.options.length;i++)y=para(out,ALPH[i]+') '+s.proverb.options[i],X+2,y,166,5,false,'#222222',6.3);
 y+=1;out.push(T('Почему эта пословица подходит?',X,y,5));out.push(L(X,y+9,196,y+9));y+=14;
 y=para(out,'4. '+s.book.write.prompt,X,y,W,5,true,color,6.5);
 for(let i=0;i<3;i++)out.push(L(X,y+3+i*8.5,196,y+3+i*8.5));y+=25.8;
 y=para(out,'5. '+s.book.drawing,X,y,W,5,true,color,6.5);
 const top=y-1;if(top>235)throw Error('Не помещается рамка рисунка: '+s.book.title);
 out.push(box(14,top,182,263-top));out.push(T('Подпиши рисунок:',14,275,5));out.push(L(60,276,196,276));
 return out;
}
export function answers(s){
 if(!s?.ok)throw Error('Выберите произведение.');
 const out=[];let y;
 function start(){const h=header(s,'Ответы и образцы',false);out.push(h.out);y=h.y+1;}
 function paragraph(t,bold=false,c='#222222'){
  let a=[];let next=para(a,t,X,y,W,5,bold,c,6.8);
  if(next>273){start();a=[];next=para(a,t,X,y,W,5,bold,c,6.8);}
  out[out.length-1].push(...a);y=next+1.4;
 }
 start();paragraph('Автор: '+s.author+'. Жанр: '+s.genre+'.',true,pink);
 paragraph('Знаю содержание',true,color);
 s.questions.forEach((q,i)=>paragraph((i+1)+'. '+ALPH[q.answer]+') '+point(q.options[q.answer])+' '+q.fakt,false));
 paragraph('6. Порядок: '+s.eventAnswer.split('').join(', ')+'.',true,pink);
 paragraph('7. Пары: '+s.pairs.map((p,i)=>(i+1)+' – '+ALPH[p.answer]).join('; ')+'.');
 paragraph(s.pairs.map(p=>p.hero+' – '+lowerFirst(noPoint(p.action))).join('; ')+'.');
 paragraph('Думаю и пишу',true,color);
 paragraph('1. Слова: '+s.words.map((w,i)=>(i+1)+' – '+ALPH[w.answer]).join('; ')+'.');
 paragraph(s.words.map(w=>w.word+' – '+lowerFirst(noPoint(w.meaning))).join('; ')+'.');
 paragraph('2. Черты: '+s.book.hero.traits.join(', ')+'. '+s.book.hero.model);
 paragraph('3. '+ALPH[s.proverb.answer]+') '+point(s.proverb.options[s.proverb.answer])+' '+s.proverb.why);
 paragraph('4. Образец: '+s.book.write.model);
 paragraph('5. Рисунок: '+s.book.drawing+' Рисунок может отличаться.');
 paragraph('Развёрнутые ответы могут быть другими, если они подтверждаются произведением.',false);
 // Answer pages don't need empty lines, but indicate where to compare.
 for(const pg of out){const bottom=Math.max(...pg.filter(q=>q.t).map(q=>q.y));if(bottom<248){pg.push(T('Что нужно перечитать?',X,bottom+12,5,true,color));for(let j=bottom+21;j<268;j+=8.5)pg.push(L(X,j,196,j));}if(bottom<260)pg.push(T('Сверь свои ответы с текстом книги.',X,274,5,true,color));}
 return out;
}
export function universal(info,g){
 const s=blankBook(info?.title,info?.author,info?.heroes),out=[];
 let y=para(out,'Рабочий лист по любой книге',X,17,W,6.7,true,color,8);
 out.push(T(g+' класс',X,y+2,5,true,color));y+=10;
 for(const [label,value] of [['Книга',s.title],['Автор',s.author],['Герои',s.heroes]]){
  if(value)y=para(out,label+': '+value,X,y,W,5,false,'#222222',6.6)+2;
  else {out.push(T(label+':',X,y,5));out.push(L(39,y+1,196,y+1));y+=9;}
 }
 function task(title,n){y=para(out,title,X,y,W,5,true,color,6.5);for(let j=0;j<n;j++)out.push(L(X,y+3+j*8.5,196,y+3+j*8.5));y+=n*8.5+5;}
 task('1. Запиши три главных события по порядку.',3);
 task('2. Назови героя и две черты характера. Подтверди поступком.',3);
 task('3. Запиши главную мысль книги.',2);
 task('4. Напиши короткий отзыв: что тебе запомнилось и почему?',3);
 if(y>277)throw Error('Слишком длинные записи для листа.');if(y<249){out.push(T('Что перечитать?',X,y+2,5,true,color));for(let j=y+12;j<268;j+=8.5)out.push(L(X,j,196,j));}out.push(T('Проверь план и свой отзыв.',X,276,5,true,color));
 return [out];
}
