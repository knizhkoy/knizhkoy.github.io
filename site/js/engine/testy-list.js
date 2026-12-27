import {readyTest,getTest,ABC} from './testy.js';
import {shirina} from './shirina.js';
import {esc} from './okr.js';
export function wrapText(s,width,size,bold=false){
 const arr=String(s).split(/\s+/);let lines=[],line='';
 for(const w of arr){const t=line?line+' '+w:w;if(line&&shirina(t,size,bold)>width){lines.push(line);line=w;}else line=t;if(shirina(line,size,bold)>width)throw Error('Слово шире поля: '+line);}
 if(line)lines.push(line);return lines;
}
const t=(s,x,y,size,bold=false,fill='#222')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" style="font-family:PT,PTSans,Arial,sans-serif;text-anchor:start;font-weight:'+(bold?700:400)+';fill:'+fill+'">'+esc(s)+'</text>';
const rule=(x,y,x2)=>'<path d="M'+x+' '+y+'H'+x2+'" fill="none" stroke="#aaa" stroke-width=".35"/>';
const title=(title,sub)=>'<text x="105" y="20" font-size="8" class="b" style="font-family:PT,PTSans,Arial,sans-serif;text-anchor:middle">'+esc(title)+'</text><text x="105" y="29" font-size="5.2" style="font-family:PT,PTSans,Arial,sans-serif;text-anchor:middle">'+esc(sub)+'</text>';
// На строке с вычислением не оставляем одинокий знак или единицу
// измерения. Делим соседние строки по смыслу, не увеличивая их число.
function prose(s,width,size,bold,space){
 const lines=wrapText(s,width,size,bold);
 if(!space)return lines;
 for(let i=lines.length-1;i>0;i--){
  const words=(lines[i-1]+' '+lines[i]).split(' ');
  let best=Infinity;
  for(let k=1;k<words.length;k++){
   const left=words.slice(0,k).join(' '),right=words.slice(k).join(' ');
   const a=shirina(left,size,bold),b=shirina(right,size,bold);
   if(a>width||b>width)continue;
   let cost=Math.abs(a-b);
   if(/[.?!]$/.test(left))cost-=45;
   if(/(?:^| )([А-Яа-яЁё]{1,2}|–)$/.test(left))cost+=35;
   if(/[+−·=:]$/.test(left)||/^[+−·=:–]/.test(right)||(/\d$/.test(left)&&/^(?:\d|[а-я])/.test(right)))cost+=180;
   if(cost<best){best=cost;lines[i-1]=left;lines[i]=right;}
  }
 }
 return lines;
}
function sizeQ(q,space){
 const example=space && q.prompt.startsWith('Вычисли:');
 const promptSize=example?7:5.2, optionSize=example?7:4.8;
 const promptStep=example?7.7:5.9, optionStep=example?7.7:5.5;
 const ql=prose(q.prompt,q.img?136:168,promptSize,true,space);
 const ans=q.options.map(x=>wrapText(x,q.img?37:48,optionSize));
 const h=Math.max(ql.length*promptStep+Math.max(...ans.map(a=>a.length))*optionStep+4+space,q.img?30:0);
 return {ql,ans,h,promptSize,optionSize,promptStep,optionStep};
}
const questionHeight=229;
function questionPage(d,grade,variant,items,index,total,resolve,space){
 let s=title(d.subject,grade+' класс · вариант '+variant+(total>1?' · часть '+index:''));
 s+=t('Имя:',12,39,4.8,true)+rule(30,39,198)+t('Обведи одну букву правильного ответа.',12,47,4.8);
 const sum=items.reduce((a,b)=>a+b.h,0), gap=(questionHeight-sum)/items.length;
 if(gap<0)throw Error('Переполнение листа');
 let y=53;
 for(const b of items){
  s+=t(b.n+')',12,y+b.promptSize,5.2,true);
  const off=24,has=!!b.q.img;
  b.ql.forEach((line,i)=>s+=t(line,off,y+b.promptSize+i*b.promptStep,b.promptSize,true));
  if(has)s+='<image href="'+esc(resolve(b.q.img))+'" x="166" y="'+y+'" width="30" height="30" preserveAspectRatio="xMidYMid meet"/>';
  const ay=y+b.ql.length*b.promptStep+b.optionSize+space;
  const cols=has?[24,72,120]:[24,83,142];
  b.ans.forEach((lines,j)=>{
   s+=t(ABC[j]+')',cols[j],ay,4.8,true);
   lines.forEach((l,k)=>s+=t(l,cols[j]+7,ay+k*b.optionStep,b.optionSize));
  });
  y+=b.h+gap;s+=rule(12,y-1,198);
 }
 return s;
}
function answers(d,grade,variant,items,space){
 const step=5.2+space*.5;
 let s=title('Ответы: '+d.subject,grade+' класс · вариант '+variant);
 const blocks=items.map((q,i)=>{const left=ABC[q.options.indexOf(q.answer)]+') '+q.answer;return{n:i+1,left:wrapText(left,166,5.2,true),exp:prose(q.explanation,166,4.8,false,space)}});
 const heights=blocks.map(b=>b.left.length*5.7+b.exp.length*step+4+space), avail=244, sum=heights.reduce((a,b)=>a+b,0);
 if(sum>avail)throw Error('Ключи не помещаются');
 const gap=(avail-sum)/blocks.length;let y=36;
 blocks.forEach((b,i)=>{s+=t(b.n+')',12,y+5.2,5.2,true);b.left.forEach((l,k)=>s+=t(l,24,y+5.2+k*5.7,5.2,true,'#c2185b'));const ey=y+b.left.length*5.7+4.8+space;b.exp.forEach((l,k)=>s+=t(l,24,ey+k*step,4.8));y+=heights[i]+gap;s+=rule(12,y-1,198);});return s;
}
export function listyTesty(id,grade,variant,resolve=x=>x){
 const d=getTest(id),q=readyTest(id,grade,variant);
 // Дополнительный миллиметр между вопросом и вариантами, ключом и пояснением.
 const space=id==='testy-po-okruzhayushchemu-miru'?0:1;
 const rows=q.map((q,i)=>({q,n:i+1,...sizeQ(q,space)}));
 const groups=rows.reduce((s,r)=>s+r.h,0)>questionHeight?[rows.slice(0,5),rows.slice(5)]:[rows];
 return [...groups.map((g,i)=>questionPage(d,grade,variant,g,i+1,groups.length,resolve,space)),answers(d,grade,variant,q,space)];
}
