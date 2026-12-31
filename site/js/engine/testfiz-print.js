import {shirina} from './shirina.js';
import {nb,LETTERS,TOPICS,FORMULAS,variants,grade} from './testfiz.js';
const INK='#234c71',GREY='#526373',ANSWER='#b30062',X=14,W=182,BOTTOM=276;
const sup='⁰¹²³⁴⁵⁶⁷⁸⁹',sub='₀₁₂₃₄₅₆₇₈₉';
const P={
 'λ':'M.08 -.7H.16C.24 -.7 .27 -.6 .3 -.5L.44 -.06C.46 0 .5 0 .54 -.02M.32 -.44L.07 0',
 'ρ':'M.08 .2V-.24C.08 -.4 .18 -.49 .3 -.49C.43 -.49 .52 -.39 .52 -.24C.52 -.09 .43 .01 .3 .01C.2 .01 .12 -.05 .08 -.14',
 'ν':'M.05 -.47C.14 -.49 .17 -.42 .19 -.32L.27 0C.42 -.12 .52 -.3 .48 -.48',
 'Φ':'M.32 -.72V.02M.32 -.57C.02 -.57 .02 -.14 .32 -.14C.62 -.14 .62 -.57 .32 -.57Z',
 'η':'M.07 -.47V0M.07 -.32C.13 -.53 .5 -.58 .5 -.29V.2',
 'μ':'M.1 -.47V.2M.1 -.14C.1 .06 .38 .06 .44 -.14M.44 -.47V-.08C.44 0 .5 .02 .55 -.02',
 'Δ':'M.05 0L.33 -.7L.61 0Z',
 'β':'M.1 .2V-.5C.1 -.8 .47 -.78 .47 -.55C.47 -.42 .36 -.38 .26 -.38C.4 -.38 .53 -.32 .53 -.17C.53 .04 .22 .06 .1 -.08',
 'α':'M.48 -.47L.43 -.11C.4 .05 .11 .05 .08 -.19C.03 -.45 .28 -.58 .39 -.32L.55 0'
};
const path=(d,stroke=GREY,lw=.25,fill)=>({d,m:[0,0,1],stroke,lw,...(fill?{fill}:{})});
export const line=(x,y,x2,y2,c=GREY,lw=.25)=>path('M'+x+' '+y+'L'+x2+' '+y2,c,lw);
export const rect=(x,y,w,h,c=GREY,fill)=>path('M'+x+' '+y+'h'+w+'v'+h+'h'+(-w)+'Z',c,.25,fill);
function tokens(t,size,zh){
 const out=[];let plain='';const flush=()=>{if(plain){out.push({text:plain,size,y:0,w:shirina(plain,size,zh)});plain='';}};
 for(const c of String(t).replace(/[\u202f]/g,'\u00a0').replace(/→/g,'–')){
  if(P[c]){flush();out.push({glyph:c,w:.67*size,size});}
  else if(sup.includes(c)||sub.includes(c)||c==='⁻'||c==='⁺'||c==='ⁿ'){flush();const z=Math.max(3.2,size*.64),up=sup.includes(c)||c==='⁻'||c==='⁺'||c==='ⁿ';const digit=c==='ⁿ'?'n':c==='⁻'?'−':c==='⁺'?'+':String((up?sup:sub).indexOf(c));out.push({text:digit,size:z,y:up?-size*.35:size*.18,w:shirina(digit,z,zh)+size*.03});}
  else plain+=c;
 }
 flush();return out;
}
const width=(t,s,b=false)=>tokens(t,s,b).reduce((a,x)=>a+x.w,0);
const textLine=(t,x,y,s=5.0,b=false,color='#222222')=>{let pos=x;const out=[];for(const u of tokens(t,s,b)){if(u.glyph)out.push({d:P[u.glyph],m:[pos,y,s],stroke:color,lw:s*(b?.09:.065)});else if(u.text.trim()){const pre=u.text.length-u.text.trimStart().length;out.push({t:u.text.trim(),x:pos+shirina(' '.repeat(pre),u.size,b),y:y+u.y,size:u.size,sleva:true,zhirno:b,c:color});}pos+=u.w;}return out;};
export function wrap(t,w=172,s=5,b=false){let a=[],cur='';for(let word of String(t).split(/ +/).filter(Boolean)){while(width(word,s,b)*1.08>w){if(cur){a.push(cur);cur='';}let x='';for(const c of word){if(x&&width(x+c,s,b)*1.08>w)break;x+=c;}a.push(x);word=word.substring(x.length);}if(word){let z=cur?cur+' '+word:word;if(cur&&width(z,s,b)*1.08>w){a.push(cur);cur=word;}else cur=z;}}if(cur)a.push(cur);return a;}
export const paragraph=(t,x,y,w=172,s=5,b=false,c='#222222',step=s*1.38)=>{const rows=wrap(t,w,s,b);return {parts:rows.flatMap((r,i)=>textLine(r,x,y+i*step,s,b,c)),end:y+rows.length*step};};
const title=(t,sub='')=>{let a=paragraph(t,X,17,176,6.3,true,INK);let out=[...a.parts],y=a.end+1;if(sub){const b=paragraph(sub,X,y,176,4.6,false,GREY);out.push(...b.parts);y=b.end;}return {out,y:y+7};};
function questionBlock(q,i){
 const prompt=wrap((i+1)+'. '+q.prompt,172,4.8,true),opts=q.options.map((s,j)=>wrap(LETTERS[j]+'. '+s,80,4.6,false));
 const h=prompt.length*6.65+2+Math.max(opts[0].length,opts[1].length)*6.45+2+Math.max(opts[2].length,opts[3].length)*6.45+9;
 return {height:h,draw(y){const out=[];for(let k=0;k<prompt.length;k++)out.push(...textLine(prompt[k],X,y+k*6.65,4.8,true));let yy=y+prompt.length*6.65+2;
 for(let row=0;row<2;row++){let h=0;for(let col=0;col<2;col++){let a=opts[2*row+col];for(let k=0;k<a.length;k++)out.push(...textLine(a[k],X+4+col*91,yy+k*6.45,4.6));h=Math.max(h,a.length*6.45);}yy+=h+2;}
 out.push(line(X,yy-1,X+W,yy-1,'#d0dbe4'));return out;}};
}
function keyBlock(q,i){
 const answer=(i+1)+'. '+LETTERS[q.correct]+' – '+q.options[q.correct];
 const ans=wrap(answer,172,4.8,true),exp=wrap(q.explain,170,4.6),h=ans.length*6.6+exp.length*6.4+5;
 return {height:h,draw(y){return [...ans.flatMap((s,j)=>textLine(s,X,y+j*6.6,4.8,true,ANSWER)),...exp.flatMap((s,j)=>textLine(s,X+2,y+ans.length*6.6+1+j*6.4,4.6))];}};
}
// Each page splits after full questions only and distributes vertical whitespace.
function sheets(blocks,name,sub){
 const out=[];let i=0;
 while(i<blocks.length){const a=title(name,sub+(out.length?' · продолжение':''));const start=Math.max(37,a.y),list=[];let sum=0;
 while(i<blocks.length){const h=blocks[i].height;if(sum+h>BOTTOM-start-4)break;sum+=h;list.push(blocks[i++]);}
 if(!list.length)throw Error('Вопрос не помещается на А4.');
 const gap=Math.min(15,(BOTTOM-start-sum-3)/list.length);let y=start;
 for(const block of list){a.out.push(...block.draw(y));y+=block.height+gap;}
 if(y<260)a.out.push(...textLine('Проверь, на все ли вопросы есть ответ.',X,269,4.4,false,GREY));
 else a.out.push(...textLine('Лист '+(out.length+1),X,273,4.4,false,GREY));
 out.push(a.out);
 }
 return out;
}
export function testPages(q,titleText='Тест по физике',variant=1){return sheets(q.map(questionBlock),titleText+' · вариант '+variant,'Выбери один ответ. Запиши букву в бланк.');}
export function keyPages(q,titleText='Ответы по физике',variant=1){return sheets(q.map(keyBlock),titleText+' · вариант '+variant,'Верный вариант и пояснение к каждому вопросу.');}
export function blankPage(count,variant=1){
 const a=title('Физика, бланк ответов · вариант '+variant,'Имя _____________________  Класс _____  Дата __________'),out=a.out;
 const y=42,row=(232/count),w=182;
 out.push(rect(X,y-7,w,10,GREY,'#e5eff9'),...textLine('№',X+3,y-0.7,4.4,true),...textLine('Ответ (буква А, Б, В, Г)',X+27,y-0.7,4.4,true));
 let yy=y+3;for(let i=0;i<count;i++){out.push(rect(X,yy,w,row),...textLine(String(i+1),X+4,yy+Math.min(row-2,7),4.8),line(X+20,yy,X+20,yy+row));yy+=row;}
 return out;
}
export function controlPages(pool,count,number,seed,titleText='Контрольная по физике'){
 const v=variants(pool,count,number,seed),pages=[];
 v.variants.forEach((q,i)=>pages.push(...testPages(q,titleText,i+1)));
 v.variants.forEach((q,i)=>pages.push(blankPage(q.length,i+1)));
 v.variants.forEach((q,i)=>pages.push(...keyPages(q,'Физика, ответы',i+1)));
 return {...v,pages};
}
export function graphParts(kind='x',x=27,y=47,w=150,h=64){
 const xx=t=>x+w*t/6,yy=v=>y+h-h*v/8;
 let parts=[line(x,y+h,x+w+6,y+h,INK,.45),line(x,y+h,x,y-6,INK,.45)];
 for(let t=0;t<=6;t++){parts.push(line(xx(t),y+h,xx(t),y+h+2,INK),...textLine(String(t),xx(t)-1.3,y+h+7,4.4));if(t>0)parts.push(line(xx(t),y,xx(t),y+h,'#d6dce1',.13));}
 for(let v=0;v<=8;v+=2){parts.push(line(x-2,yy(v),x,yy(v),INK),...textLine(String(v),x-8,yy(v)+1.5,4.4));if(v>0)parts.push(line(x,yy(v),x+w,yy(v),'#d6dce1',.13));}
 parts.push(...textLine(kind==='x'?'x, м':'v, м/с',x-3,y-8,4.4,true,INK),...textLine('t, с',x+w-10,y+h+11,4.4,true,INK));
 const pts=kind==='x'?[[0,0],[2,6],[4,6],[6,2]]:[[0,2],[2,6],[4,6],[6,2]];
 for(let i=1;i<pts.length;i++)parts.push(line(xx(pts[i-1][0]),yy(pts[i-1][1]),xx(pts[i][0]),yy(pts[i][1]),'#b30062',.9));
 return parts;
}
export const GRAPH_QUESTIONS=[
 [['Координата тела при t = 2 с?','6 м'],['На каком участке тело покоится?','От 2 до 4 с'],['Перемещение тела за 6 с?','2 м'],['Весь путь за 6 с?','10 м']],
 [['Скорость при t = 3 с?','6 м/с'],['Ускорение от 0 до 2 с?','2 м/с²'],['Путь от 2 до 4 с?','12 м'],['Путь за первые 2 с?','8 м']]
];
export function graphSheet(k,answers=false){
 const kind=k===0?'x':'v',a=title(answers?'Графики движения: ответы':'Графики движения',k===0?'График координаты от времени.':'График скорости от времени.');let out=a.out;out.push(...graphParts(kind,27,51,150,72));let y=153;
 for(const [i,[q,ans]] of GRAPH_QUESTIONS[k].entries()){const p=paragraph((i+1)+'. '+q,X,y,170,4.8,true);out.push(...p.parts);if(answers)out.push(...textLine(ans,X+4,p.end+4,5,true,ANSWER));else out.push(line(X+4,p.end+5,X+W,p.end+5,GREY));y+=29;}
 return out;
}
export function memo(k){
 const a=title('Формулы по физике · '+(k+1),'Под каждой формулой – что значат буквы и в чём их измеряют.');let y=39;
 const rows=FORMULAS.slice(k*6,k*6+6);
 for(const [name,f,u] of rows){const p=paragraph(name,X,y,172,5.2,true,INK);a.out.push(...p.parts);const q=paragraph(f,X+2,p.end+1,170,4.8,true);a.out.push(...q.parts);const r=paragraph(nb(u),X+2,q.end+1,170,4.6,false,GREY);a.out.push(...r.parts);const next=y+39;if(r.end>next-3)throw Error('Формула не помещается '+name);a.out.push(line(X,next-7,X+W,next-7,'#d0dbe4'));y=next;}
 return a.out;
}
