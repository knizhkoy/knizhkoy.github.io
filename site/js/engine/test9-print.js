import {shirina} from './shirina.js';
import {LETTERS,TOPICS,FORMULAS,variants,grade} from './test9.js';
const INK='#234c71',GREY='#526373',ANSWER='#b30062',X=14,W=182,BOTTOM=276;
const sup='⁰¹²³⁴⁵⁶⁷⁸⁹',sub='₀₁₂₃₄₅₆₇₈₉';
const P={
 'λ':'M.08 -.7H.16C.24 -.7 .27 -.6 .3 -.5L.44 -.06C.46 0 .5 0 .54 -.02M.32 -.44L.07 0',
 'ρ':'M.08 .2V-.24C.08 -.4 .18 -.49 .3 -.49C.43 -.49 .52 -.39 .52 -.24C.52 -.09 .43 .01 .3 .01C.2 .01 .12 -.05 .08 -.14',
 'ν':'M.05 -.47C.14 -.49 .17 -.42 .19 -.32L.27 0C.42 -.12 .52 -.3 .48 -.48',
 'Φ':'M.32 -.72V.02M.32 -.57C.02 -.57 .02 -.14 .32 -.14C.62 -.14 .62 -.57 .32 -.57Z',
 'η':'M.07 -.47V0M.07 -.32C.13 -.53 .5 -.58 .5 -.29V.2',
 '→':'M.02 -.25H.61M.41 -.45L.61 -.25L.41 -.05',
 '↑':'M.3 .1V-.65M.1 -.45L.3 -.65L.5 -.45',
 '↓':'M.3 -.65V.1M.1 -.1L.3 .1L.5 -.1',
 '∪':'M.07 -.5V-.16C.07 .04 .55 .04 .55 -.16V-.5',
 '∞':'M.31 -.25C.04 -.58 -.12 -.05 .16 -.06C.35 -.07 .39 -.52 .57 -.45C.77 -.36 .63 -.01 .45 -.13Z',
 'α':'M.48 -.47L.43 -.11C.4 .05 .11 .05 .08 -.19C.03 -.45 .28 -.58 .39 -.32L.55 0'
};
const path=(d,stroke=GREY,lw=.25,fill)=>({d,m:[0,0,1],stroke,lw,...(fill?{fill}:{})});
export const line=(x,y,x2,y2,c=GREY,lw=.25)=>path('M'+x+' '+y+'L'+x2+' '+y2,c,lw);
export const rect=(x,y,w,h,c=GREY,fill)=>path('M'+x+' '+y+'h'+w+'v'+h+'h'+(-w)+'Z',c,.25,fill);
function tokens(t,size,zh){
 const out=[];let plain='';const flush=()=>{if(plain){out.push({text:plain,size,y:0,w:shirina(plain,size,zh)});plain='';}};
 for(const c of String(t).replace(/[\u202f]/g,'\u00a0')){
  if(P[c]){flush();out.push({glyph:c,w:.67*size,size});}
  else if(sup.includes(c)||sub.includes(c)||c==='⁻'||c==='⁺'||c==='ⁿ'||c==='ₙ'){flush();const z=Math.max(3.2,size*.64),up=sup.includes(c)||c==='⁻'||c==='⁺'||c==='ⁿ';const digit=c==='ⁿ'||c==='ₙ'?'n':c==='⁻'?'−':c==='⁺'?'+':String((up?sup:sub).indexOf(c));out.push({text:digit,size:z,y:up?-size*.35:size*.18,w:shirina(digit,z,zh)+size*.03});}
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
 const h=prompt.length*6.65+2+Math.max(opts[0].length,opts[1].length)*6.45+2+Math.max(opts[2].length,opts[3].length)*6.45+6;
 return {height:h,draw(y){const out=[];for(let k=0;k<prompt.length;k++)out.push(...textLine(prompt[k],X,y+k*6.65,4.8,true));let yy=y+prompt.length*6.65+2;
 for(let row=0;row<2;row++){let h=0;for(let col=0;col<2;col++){let a=opts[2*row+col];for(let k=0;k<a.length;k++)out.push(...textLine(a[k],X+4+col*91,yy+k*6.45,4.6));h=Math.max(h,a.length*6.45);}yy+=h+2;}
 out.push(line(X,yy+1,X+W,yy+1,'#d0dbe4'));return out;}};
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
 if(y<260)a.out.push(...textLine('Проверь номера и ответы.',X,269,4.4,false,GREY));
 else a.out.push(...textLine('Лист '+(out.length+1),X,273,4.4,false,GREY));
 out.push(a.out);
 }
 return out;
}
export function testPages(q,titleText='Тест, 9 класс',variant=1){return sheets(q.map(questionBlock),titleText+' · вариант '+variant,'Выбери один ответ. Запиши букву в бланк.');}
export function keyPages(q,titleText='Ответы, 9 класс',variant=1){return sheets(q.map(keyBlock),titleText+' · вариант '+variant,'Верный вариант и пояснение к каждому вопросу.');}
export function blankPage(count,variant=1){
 const a=title('Бланк ответов · вариант '+variant,'Имя _____________________  Класс _____  Дата __________'),out=a.out;
 const y=42,row=(232/count),w=182;
 out.push(rect(X,y-7,w,10,GREY,'#e5eff9'),...textLine('№',X+3,y-0.7,4.4,true),...textLine('Ответ (буква А, Б, В, Г)',X+27,y-0.7,4.4,true));
 let yy=y+3;for(let i=0;i<count;i++){out.push(rect(X,yy,w,row),...textLine(String(i+1),X+4,yy+Math.min(row-2,7),4.8),line(X+20,yy,X+20,yy+row));yy+=row;}
 return out;
}
export function controlPages(pool,count,number,seed,titleText='Контрольная, 9 класс'){
 const v=variants(pool,count,number,seed),pages=[];
 v.variants.forEach((q,i)=>pages.push(...testPages(q,titleText,i+1)));
 v.variants.forEach((q,i)=>pages.push(blankPage(q.length,i+1)));
 v.variants.forEach((q,i)=>pages.push(...keyPages(q,'Ответы',i+1)));
 return {...v,pages};
}
