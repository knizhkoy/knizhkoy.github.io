// Те же части для PDF браузера и листов сайта; размеры в миллиметрах.
import { shirina } from './shirina.js';
import { letters, equationText } from './testhim.js';
const t=(text,x,y,size=4.2,more={})=>({t:String(text),x,y,size,sleva:true,...more});
// Индексы, степени и заряды рисуем мелкими обычными знаками со сдвигом: в PT Sans таких знаков нет.
const NIZ={'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9','ₙ':'n','₊':'+','₋':'−'};
const VERH={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁺':'+','⁻':'−','ⁿ':'n'};
const STRELKA='M.08 -.26H.86M.64 -.42L.86 -.26L.64 -.1';
function kuski(text,size,bold){
  const a=[];
  for(const z of String(text)){
    const vid=z==='→'?'s':NIZ[z]?'n':VERH[z]?'v':'o',c=NIZ[z]||VERH[z]||z,p=a[a.length-1];
    if(p&&p.vid===vid&&vid!=='s')p.t+=c;else a.push({vid,t:c});
  }
  for(const k of a){k.size=k.vid==='n'||k.vid==='v'?Math.max(3.2,size*.7):size;k.w=k.vid==='s'?size*.94:shirina(k.t,k.size,bold)+(k.vid==='o'?0:size*.03);}
  return a;
}
export const dlina=(text,size,bold=false)=>kuski(text,size,bold).reduce((s,k)=>s+k.w,0);
export function stroka(text,x,y,size=4.2,more={}){
  const out=[];let u=x;
  for(const k of kuski(text,size,!!more.zhirno)){
    if(k.vid==='s')out.push({d:STRELKA,m:[u,y,size],stroke:more.c||'#222222',lw:size*.07});
    else{const golo=k.t.trimStart(),pre=shirina(k.t.slice(0,k.t.length-golo.length),k.size,!!more.zhirno);if(golo.trim())out.push(t(golo.trimEnd(),u+pre,y+(k.vid==='n'?size*.2:k.vid==='v'?-size*.36:0),k.size,more));}
    u+=k.w;
  }
  return out;
}
const line=(x,y,x2,y2,color='#888888')=>({d:`M${x} ${y}L${x2} ${y2}`,m:[0,0,1],stroke:color,lw:0.22});
const c='#b30062';
const wrap=(text,w,size=4.2,bold=false)=>{
  const a=[];
  for(const word of String(text).split(/[ \n]+/)){const q=a.length?a[a.length-1]+' '+word:word;if(a.length&&dlina(q,size,bold)*1.08<=w)a[a.length-1]=q;else{if(dlina(word,size,bold)*1.08>w)throw Error('Слишком длинное слово: '+word);a.push(word)}}
  return a;
};
const paragraph=(s,x,y,w,opts={})=>{const {size=4.2,zhirno=false,c}=opts,rows=wrap(s,w,size,zhirno);return {parts:rows.flatMap((r,i)=>stroka(r,x,y+i*6.3,size,{zhirno,...(c?{c}:{})})),end:y+rows.length*6.3};};
const heading=(title,sub)=>[...paragraph(title,12,16,184,{size:5.6,zhirno:true}).parts,...paragraph(sub,12,25,184,{size:4.2}).parts];
// Вопрос целиком на одной странице. Два ровных столбца вариантов.
export function questionParts(q,num,y,answer=false){
  const p=paragraph(`${num}. ${q.prompt}`,12,y,184,{zhirno:true});let end=p.end;const parts=[...p.parts];
  if(!answer)for(let i=0;i<4;i+=2){const rows=[0,1].map(j=>paragraph(`${letters[i+j]}) ${q.options[i+j]}`,14+j*94,end,88,{c:answer&&i+j===q.correct?c:undefined}));parts.push(...rows.flatMap(r=>r.parts));end=Math.max(...rows.map(r=>r.end));}
  if(answer){const r=paragraph(`${letters[q.correct]}) ${q.options[q.correct]}${/[.!?]$/.test(q.options[q.correct])?'':'.'} ${q.explanation}`,14,end,182,{c});parts.push(...r.parts);end=r.end;}
  else {parts.push(line(14,end+2,194,end+2));end+=6;}
  return {parts,end:end+4};
}
export function questionPages(title,q,answer=false){
  const blocks=q.map((z,i)=>questionParts(z,i+1,0,answer));const groups=[];let group=[],total=0;
  for(const b of blocks){if(total+b.end>235&&group.length){groups.push(group);group=[];total=0;}if(b.end>235)throw Error('Вопрос не помещается');group.push(b);total+=b.end;}
  if(group.length)groups.push(group);
  // Распределяем интервалы между целыми блоками, не меняя размеры букв.
  return groups.map((g,idx)=>{const h=heading(title+(groups.length>1?` (${idx+1}/${groups.length})`:''),answer?'Ответы и пояснения.':'Выбери один верный ответ.');let y=38;
    const gap=Math.max(0,(270-y-g.reduce((a,b)=>a+b.end,0))/Math.max(1,g.length-1));
    for(const b of g){for(const p of b.parts){if(p.t!==undefined)h.push({...p,y:p.y+y});else if(p.d===STRELKA)h.push({...p,m:[p.m[0],p.m[1]+y,p.m[2]]});else{const z=p.d.match(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/);if(!z)throw Error('Линия');h.push(line(+z[1],+z[2]+y,+z[3],+z[4]+y,p.stroke));}}y+=b.end+Math.min(gap,12);}
    // На короткой последней странице остаётся место для самостоятельного разбора.
    if(y<251){h.push(t(answer?'Что повторить:':'Место для расчётов.',12,Math.max(y,245)));for(let a=Math.max(y+9,254);a<=264;a+=10)h.push(line(12,a,198,a));}
    return h;
  });
}
export function answerGrid(title,qs,keys=false){
  const out=heading(title,keys?'Верные ответы для проверки.':'Фамилия и имя: ________________________________');const n=qs.length;
  for(let i=0;i<n;i++){const col=i%2,row=Math.floor(i/2),x=16+col*94,y=45+row*(n>14?22:28);out.push(t(`${i+1}.  ${keys?letters[qs[i].correct]:'________'}`,x,y,5,{...(keys?{c}: {})}));}
  out.push(t(keys?'Каждый верный ответ – 1 балл.':'Верных ответов: ______ из '+n,12,271,4.4));
  return out;
}
export function eqPage(title,eqs,answer=false){
  const out=heading(title,answer?'Коэффициент 1 не пишут.':'Расставь коэффициенты. Индексы в формулах не меняй.');
  eqs.forEach((e,i)=>{let y=42+i*29;const s=equationText(e,answer?e.expected:undefined,'=');const row=paragraph(`${i+1}. ${s}`,12,y,184,{size:4.4,c:answer?c:undefined});out.push(...row.parts);if(answer)out.push(...paragraph(e.kind,16,row.end+1,178).parts);else out.push(line(16,y+17,194,y+17));});
  out.push(t(answer?'Атомов каждого элемента слева и справа поровну.':'Проверь: атомов каждого элемента слева и справа должно быть поровну.',12,272,4.2));return out;
}
export function controlPages(poolVariants){
  const pages=[];
  for(const [i,qs] of poolVariants.entries())pages.push(...questionPages('Контрольная по химии. Вариант '+(i+1),qs),answerGrid('Бланк. Химия, вариант '+(i+1),qs));
  for(const [i,qs] of poolVariants.entries())pages.push(answerGrid('Ключ. Химия, вариант '+(i+1),qs,true));
  return pages;
}
