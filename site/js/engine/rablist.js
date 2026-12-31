import {DATA1} from './rablist-1.js';
import {DATA2} from './rablist-2.js';
import {DATA3} from './rablist-3.js';
import {DATA4} from './rablist-4.js';
import {MAT,TIPY,mathCards,nabratVidy,rngFrom,shuffled} from './rablist-mat.js';
import {shirina} from './shirina.js';
export const KLASSY=[1,2,3,4];
export const PREDMETY={mat:'Математика',rus:'Русский язык',mir:'Окружающий мир'};
export const BANK={1:DATA1,2:DATA2,3:DATA3,4:DATA4};
export const TRUDNOST=['Проще','Как в классе','Труднее'];
export function temy(klass,subject){
 const g=Number(klass);if(!KLASSY.includes(g)||!Object.prototype.hasOwnProperty.call(PREDMETY,subject))return [];
 return subject==='mat'?MAT[g].map(([id,title])=>({id,title})):BANK[g][subject].map(({id,title})=>({id,title}));
}
const integer=(n,min,max)=>String(n).trim()!==''&&Number.isInteger(Number(n))&&Number(n)>=min&&Number(n)<=max;
const safe=s=>String(s??'').replace(/[^А-Яа-яЁё0-9 .\-]/gu,'').replace(/\s+/g,' ').trim();
export const ochistitImya=s=>safe(s).slice(0,30).trim();
export const ochistitKlass=s=>safe(s).slice(0,12).trim();
function bankCards(klass,subject,id,d,count,r){
 const theme=BANK[klass][subject].find(x=>x.id===id);
 if(!theme)throw Error('Выберите тему.');
 const vzyaty=new Set();
 return nabratVidy(count,r).map(type=>{
   const a=theme.cards.filter(x=>x.type===type);
   // Each type has four authored cards, ordered by increasing complexity.
   const choices=(d===0?a.slice(0,2):d===1?a.slice(1,3):a.slice(2,4)).filter(x=>!vzyaty.has(x));
   const i=Math.floor(r()*choices.length),c=choices[i];vzyaty.add(c);
   return {...c,id:subject+'-'+theme.id+'-'+theme.cards.indexOf(c)};
 });
}
export function sobrat(klass,subject,id,d=1,count=5,seed=1,name='',klassText=''){
 const g=Number(klass),dif=Number(d),n=Number(count);
 if(!KLASSY.includes(g))return {ok:false,error:'Выберите класс от 1 до 4.'};
 if(!Object.prototype.hasOwnProperty.call(PREDMETY,subject))return {ok:false,error:'Выберите предмет.'};
 if(!integer(d,0,2)||!integer(count,4,8)||!integer(seed,1,4294967295))return {ok:false,error:'Выберите трудность, от 4 до 8 заданий и номер листа.'};
 const t=temy(g,subject).find(x=>x.id===id);if(!t)return {ok:false,error:'Выберите тему.'};
 const r=rngFrom(Number(seed));let cards;
 try {cards=subject==='mat'?mathCards(g,id,dif,n,r):bankCards(g,subject,id,dif,n,r);}catch(e){return {ok:false,error:'Не удалось собрать лист. Выберите другой номер.'};}
 return {ok:true,klass:g,subject,theme:id,title:t.title,difficulty:dif,seed:Number(seed),name:ochistitImya(name),klassText:ochistitKlass(klassText),cards};
}
export function smeshannyy(g,seed=1){
 const rng=rngFrom(seed);const sets=Object.keys(PREDMETY).map((s,i)=>sobrat(g,s,temy(g,s)[(i+seed)%temy(g,s).length].id,1,6,seed+i+1));
 const types=shuffled(TIPY,rng),cards=[];
 for(let i=0;i<6;i++){const set=sets[i%3],c=set.cards.find(x=>x.type===types[i]);cards.push({...c,id:'mix-'+set.subject+'-'+c.id,prompt:c.prompt,subject:set.subject});}
 return {ok:true,klass:g,subject:'mix',theme:'weekend',title:'На выходные',difficulty:1,seed,name:'',klassText:'',cards};
}
// Convert compact authored matching and table notation into actual columns.
function splitList(s){return s.trim().replace(/\.$/u,'').split(s.includes(';')?/\s*;\s*/u:/\s*,\s*|\s*\/\s*/u).filter(Boolean);}
function sentenceItems(s){return (s.match(/[^.!?]+[.!?]?/gu)||[]).map(x=>x.trim()).filter(Boolean);}
const blank=s=>/^(?:_+\.?|\.{1,}|…+\.?|\?)$/u.test(s.replace(/\s+/gu,''))||!s.trim();
// The first row starts a sentence: give the other rows the same capital letter.
function rovno(rows){const slovo=x=>/^[а-яё]{2}|^[а-яё] [а-яё]/iu.test(x);if(!rows.every(r=>slovo(r[0]))||!/^[А-ЯЁ]/u.test(rows[0][0]))return rows;return rows.map(r=>[r[0][0].toUpperCase()+r[0].slice(1),...r.slice(1)]);}
function rowsText(s){return s.split(';').map(x=>x.trim()).filter(Boolean).map(x=>x.split('|').map(y=>y.trim()));}
export function formatCard(card){
 const c={...card};if(c.table||c.grid)return c;
 if(c.type==='Соедини'&&c.prompt.includes('|')){
   const p=c.prompt.indexOf(':'),a=c.prompt.slice(p+1).split('|');
   if(p>=0&&a.length===2){
     let l=splitList(a[0]),r=splitList(a[1]);
     if(l.length===1&&/[.!?]/u.test(a[0]))l=sentenceItems(a[0]);
     if(r.length===1&&/[.!?]/u.test(a[1]))r=sentenceItems(a[1]);
     // "идти, убедившись в безопасности" is one action, not two.
     if(r.length===3&&l.length===2&&r[2].startsWith('убедившись'))r=[r[0],r[1]+', '+r[2]];
     if(l.length===r.length&&l.length>=2&&l.length<=4){
       const norm=x=>String(x).toLowerCase().replace(/[\s.!?]+/gu,'');
       const pairs=c.answer.split(';').map(z=>z.split(/\s+–\s+/u));
       const mapping=l.map(x=>pairs.find(z=>z.length===2&&norm(z[0])===norm(x)));
       const ordered=mapping.map(z=>z&&r.find(y=>norm(y)===norm(z[1])));
       if(ordered.every(Boolean)&&new Set(ordered).size===l.length){const rot=1+(c.prompt.length%(l.length-1));r=ordered.map((_,i)=>ordered[(i+rot)%ordered.length]);}
       c.prompt=c.prompt.slice(0,p)+'.';c.grid=l.map((x,i)=>[x,r[i]]);return c;
     }
   }
 }
 if(c.type==='Таблица'&&c.prompt.includes('|')){
   const p=c.prompt.indexOf(':');if(p>=0){
     let tail=c.prompt.slice(p+1).trim(),extra='';
     // Keep separate word choices/conditions in the instruction.
     const ext=/\s+\.?(?:\s*)(Выбор:|Выбери:|Слово:)\s*/u.exec(tail);
     if(ext){extra=tail.slice(ext.index).replace(/^\s*\.\s*/u,'').trim();tail=tail.slice(0,ext.index).trim();}
     const m=/^([^:;.]+\|[^:;.]+)[:;.]\s*(.*)$/u.exec(tail);
     if(m){
       const head=m[1].split('|').map(x=>x.trim()),rows=rowsText(m[2]);
       if(head.length>=2&&head.length<=3&&!head.some(blank)&&rows.length&&rows.every(r=>r.length===head.length)){
         c.prompt=c.prompt.slice(0,p)+'. '+extra;c.table=[head,...rovno(rows).map(r=>r.map(x=>blank(x)?'':x.replace(/\s*\.$/u,'')))];return c;
       }
     }
     // A table that begins directly with row labels and empty cells.
     const rs=rowsText(tail);if(rs.length&&rs.every(r=>r.length===2&&blank(r[1]))){c.prompt=c.prompt.slice(0,p)+'. '+extra;c.table=[['Часть','Ответ'],...rs.map(r=>[r[0],''])];return c;}
   }
 }
 return c;
}
const T=(t,x,y,size,bold=false,c='#222222')=>({t:String(t),x,y,size,sleva:true,zhirno:bold,c});
const line=(x1,y1,x2,y2,lw=.25,c='#888888')=>({d:'M'+x1+' '+y1+'L'+x2+' '+y2,m:[0,0,1],stroke:c,lw});
const box=(x,y,w,h,lw=.25,fill='none')=>({d:'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',m:[0,0,1],stroke:'#999999',lw,...(fill==='none'?{}:{fill})});
const color='#315b80';
const X=14,W=168;
export function wrap(text,width,size,bold=false){
 const out=[];let current='';
 for(const word of String(text).trim().split(/[ \n\t]+/u).filter(Boolean)){
  const cand=current?current+' '+word:word;
  if(current&&shirina(cand,size,bold)>width){out.push(current);current=word;}
  else current=cand;
  // user names may contain a single very long word, split without clipping
  if(shirina(current,size,bold)>width){let part='';for(const ch of current){if(part&&shirina(part+ch,size,bold)>width){out.push(part);part=ch;}else part+=ch;}current=part;}
 }
 if(current)out.push(current);return out;
}
function para(text,x,y,w,size,bold=false,c='#222222'){
 const chunks=String(text).split(/\n/u).flatMap(s=>wrap(s,w,size,bold));const h=size*1.42;
 return {chasti:chunks.map((s,i)=>T(s,x,y+i*h,size,bold,c)),niz:y+chunks.length*h};
}
const kindBez=c=>/^(?:perim|area|length|dist|place)$/u.test(c.data?.exprs?.[0]?.op||'');
function blockSheet(card,n,size,isAnswer){
 const c=formatCard(card);let y=0;const out=[];
 if(isAnswer){
   const a=para(n+'. '+c.answer,X,y,W,size,true,'#b30062');out.push(...a.chasti);y=a.niz;return {chasti:out,height:y};
 }
 const q=para(n+'. '+c.prompt,X,y,W,size);out.push(...q.chasti);y=q.niz+1;
 if(c.dots){for(let j=0;j<c.dots;j++){const cx=20+j*15,cy=y+4;out.push({d:'M'+(cx-3)+' '+cy+'a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z',m:[0,0,1],stroke:'#555555',lw:.25,fill:'#e3edf7'});}y+=12;out.push(line(16,y+5,196,y+5));y+=13;}else if(c.primery){
   const shir=Math.max(...c.primery.map(s=>shirina(s+' =',size)*1.06)),stolb=shir<36?3:2,shag=182/stolb,pol=Math.ceil(c.primery.length/stolb);
   c.primery.forEach((s,j)=>{const x=18+Math.floor(j/pol)*shag,yy=y+size*.5+(j%pol)*size*1.9,t=/__/u.test(s)||kindBez(c)?s:s+' =';out.push(T(t,x,yy,size));if(!/__/u.test(s))out.push(line(x+shirina(t,size)*1.05+2,yy+1,x+shag-10,yy+1));});
   y+=pol*size*1.9;
 }else if(c.grid){
   // two visibly separated columns. Each row may wrap independently.
   for(const [j,row] of c.grid.entries()){
     const a=para((j+1)+') '+row[0],X,y,94,size),b=para(['А','Б','В','Г'][j]+') '+row[1],124,y,62,size);
     out.push(...a.chasti,...b.chasti);y=Math.max(a.niz,b.niz)+1.2;
   }
 }else if(c.table){
   const cols=c.table[0].length,width=182/cols;
   let top=y-3;
   for(let j=0;j<c.table.length;j++){
     const row=c.table[j],baseline=top+size+1;
     const cells=row.map((s,k)=>s?para(s,17+k*width,baseline,width-8,size,j===0):{chasti:[],niz:baseline+size*1.42});
     const bottom=Math.max(...cells.map(z=>z.niz-size*.40))+1;
     out.push(box(14,top,182,bottom-top,.22,j===0?'#f2f7fb':'none'));
     for(let k=1;k<cols;k++)out.push(line(14+k*width,top,14+k*width,bottom,.22,'#999999'));
     for(const cell of cells)out.push(...cell.chasti);top=bottom;
   }
   y=top+4;
 }else{
  // Answer lines: preserve a full writing space for corrections and problems.
  const lines=c.type==='Задача'&&(c.data?.exprs?.[0]?.op==='two'||c.data?.exprs?.[0]?.op==='dist')?2:1;
  for(let j=0;j<lines;j++)out.push(line(16,y+5+j*8.6,196,y+5+j*8.6));
  y+=6+lines*8.6;
 }
 return {chasti:out,height:y+2};
}
function header(sheet,answer,pg,total){
 const out=[];const size=sheet.klass===1?6:5.5;
 out.push(T((answer?'Ответы · ':'Рабочий лист · ')+sheet.klass+' класс',X,18,7.4,true,color));if(sheet.seed)out.push(T('№ '+sheet.seed,134,18,5.5,true,color));
 const label=(sheet.subject==='mix'?'Повторение':PREDMETY[sheet.subject])+': '+sheet.title;
 const a=para(label,X,29,W,size,true);out.push(...a.chasti);let y=a.niz+4;
 if(!answer){
   const n=para('Имя: '+(sheet.name||'________________'),X,y,109,size);out.push(...n.chasti);
   const k=para('Класс: '+(sheet.klassText||'______'),132,y,62,size);out.push(...k.chasti);y=Math.max(n.niz,k.niz)+2;
 }
 if(total>1){out.push(T('Лист '+pg+' из '+total,X,y,size));y+=size*1.42+2;}
 return {chasti:out,y:y+4};
}
export function layoutList(sheet,answer=false){
 if(!sheet?.ok||!Array.isArray(sheet.cards)||!sheet.cards.length)throw Error('Сначала соберите лист.');
 // самый крупный шрифт, при котором лист остаётся одним
 const melko=sheet.klass===1?5:4.4;
 for(let s=sheet.klass===1?7:6;s>melko;s-=.2){const l=razlozhit(sheet,answer,s);if(l.length===1)return l;}
 return razlozhit(sheet,answer,melko);
}
function razlozhit(sheet,answer,size){
 const blocks=sheet.cards.map((c,i)=>blockSheet(c,i+1,size,answer));
 // Reserve space for repeated header; calculate pages without cutting tasks.
 const limit=270,one=header(sheet,answer,1,1).y+blocks.reduce((z,b)=>z+b.height+3,0)<=limit;const begin=header(sheet,answer,1,one?1:2).y;const groups=[];let group=[],used=begin;
 for(const b of blocks){if(group.length&&used+b.height+3>limit){groups.push(group);group=[];used=begin;}group.push(b);used+=b.height+3;}if(group.length)groups.push(group);
 if(groups.length===2){
   let best=null;for(let cut=1;cut<blocks.length;cut++){const a=blocks.slice(0,cut),b=blocks.slice(cut),ha=a.reduce((s,x)=>s+x.height+3,0),hb=b.reduce((s,x)=>s+x.height+3,0);if(begin+Math.max(ha,hb)<=limit&&(!best||Math.abs(ha-hb)<best.diff))best={a,b,diff:Math.abs(ha-hb)};}
   if(best)groups.splice(0,2,best.a,best.b);
 }
 return groups.map((g,i)=>{
    const h=header(sheet,answer,i+1,groups.length);let y=h.y;const out=[...h.chasti];
    const free=268-y-g.reduce((a,b)=>a+b.height,0);const gap=Math.min(answer?5:13,Math.max(2,free/Math.max(1,g.length)));
    for(const b of g){out.push(...b.chasti.map(q=>q.t?{...q,y:q.y+y}:{...q,m:[q.m[0],q.m[1]+y,q.m[2]]}));y+=b.height+gap;}
    out.push(T(answer?'Сверь ответы.':'Проверь свою работу.',X,276,5,true,color));
    return out;
 });
}
export function plan(klass,weeks,subjects){
 const g=Number(klass),w=Number(weeks);const s=[...new Set(subjects||[])].filter(x=>Object.prototype.hasOwnProperty.call(PREDMETY,x));
 if(!KLASSY.includes(g)||!integer(weeks,1,8)||!s.length)return {ok:false,error:'Выберите хотя бы один предмет и от 1 до 8 недель.'};
 const rows=Array.from({length:w*7},(_,i)=>{if(i%7>=5)return {week:Math.floor(i/7)+1,day:['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][i%7],subject:'Отдых',title:'По желанию: чтение или прогулка'};const k=Math.floor(i/7)*5+i%7,sub=s[k%s.length],ts=temy(g,sub),t=ts[Math.floor(k/s.length)%ts.length];return {week:Math.floor(i/7)+1,day:['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][i%7],subject:PREDMETY[sub],title:t.title};});
 return {ok:true,klass:g,weeks:w,rows};
}
export function layoutPlan(p){
 if(!p?.ok)throw Error('Выберите предметы.');const pages=[];
 for(let i=0;i<p.weeks;i++){
  const out=[T('Лист в день · '+p.klass+' класс',14,18,7.4,true,color),T('Неделя '+(i+1)+' из '+p.weeks,14,30,6,true)];
  p.rows.slice(i*7,i*7+7).forEach((r,j)=>{const y=49+j*31;out.push(T(r.day,14,y,5.5,true),...para(r.subject+': '+r.title,32,y,135,5.2).chasti,box(183,y-5,9,9,.3));if(r.done)out.push(line(185,y-1,187,y+1,.6,color),line(187,y+1,191,y-3,.6,color));});
  out.push(T('Отмечай выполненный лист галочкой.',14,272,5,true,color));pages.push(out);
 }
 return pages;
}
