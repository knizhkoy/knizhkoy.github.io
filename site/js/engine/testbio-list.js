import { shirina } from './shirina.js';
import { SHEMY } from './testbio-shemy.js';
import { crossing,printGenotype } from './testbio.js';
const T=(t,x,y,size=4.6,o={})=>({t:String(t),x,y,size,sleva:true,...o});
const L=(x,y,x2,y2)=>({d:`M${x} ${y}L${x2} ${y2}`,m:[0,0,1],stroke:'#777',lw:0.24});
const box=(x,y,w,h,c='#fff')=>({d:`M${x} ${y}h${w}v${h}h${-w}Z`,m:[0,0,1],stroke:'#344054',lw:.3,fill:c});
const bold={zhirno:true};
const ABC=['А','Б','В','Г'];
function wrap(s,x,y,w,size=4.5,o={}){
 w=Math.min(172,w);
 const lines=['']; for(const z of String(s).split(' ')){const j=lines.length-1,n=(lines[j]+' '+z).trim();if(lines[j]&&shirina(n,size,!!o.zhirno)*1.08>w)lines.push(z);else lines[j]=n;}
 return {items:lines.map((l,i)=>T(l,x,y+6*i,size,o)),end:y+6*lines.length};
}
const head=(title,sub)=>[T(title,105,17,6.4,{sleva:false}),T(sub,105,25,4.4,{sleva:false})];
function block(q,i,y,answers){
 const a=wrap((i+1)+'. '+q.q,12,y,186,4.5,bold),out=[...a.items];let pos=a.end+1;
 if(answers){
  const b=wrap(ABC[q.answer]+'. '+q.options[q.answer],16,pos,178,4.5,{c:'#b30062',zhirno:true});out.push(...b.items);
  const c=wrap(q.exp,16,b.end+1,178,4.5);out.push(...c.items);pos=c.end;
 } else {
  for(const [j,k] of [[0,1],[2,3]]){
   const l=wrap(ABC[j]+'. '+q.options[j],15,pos,87,4.4);
   const r=wrap(ABC[k]+'. '+q.options[k],107,pos,87,4.4);
   out.push(...l.items,...r.items);pos=Math.max(l.end,r.end)+2;
  }
 }
 return {out,height:pos-y+4};
}
export function testPages(q,title,answers=false){
 const pages=[];
 for(let i=0;i<q.length;){
  const group=[];let used=0;
  const left=q.length-i, target=Math.ceil(left/Math.ceil(left/5));
  while(i<q.length&&group.length<target){
   const b=block(q[i],i,0,answers);
   if(group.length&&used+b.height>230)break;
   group.push({q:q[i],i,h:b.height});used+=b.height;i++;
  }
  const out=head(title,answers?'Ответы и объяснения':'Выбери один верный ответ в каждом вопросе.');
  const gaps=Math.max(0,(232-used)/Math.max(1,group.length));
  let y=36;
  for(let k=0;k<group.length;k++){
   const b=group[k],itm=block(b.q,b.i,y,answers);out.push(...itm.out);
   y+=b.h+gaps;
   if(k<group.length-1)out.push(L(12,y-5,198,y-5));
  }
  if(!answers)out.push(T('Имя: _____________________   Дата: ______________',12,277,4.4));
  else out.push(T('Лист ответов · страница '+(pages.length+1),12,277,4.4));
  pages.push(out);
 }
 return pages;
}
export function answerBlank(n,title){
 const out=head(title,'Поставь букву выбранного ответа напротив номера.');
 const rows=n<=10?n:Math.ceil(n/2),y0=40,sh=Math.min(22,220/rows);
 for(let i=0;i<n;i++){
  const x=i<rows?12:108,y=y0+(i%rows)*sh;
  out.push(T(String(i+1)+'.',x+4,y+5,5),box(x+20,y-1,15,10));
 }
 out.push(T('Имя: _____________________   Дата: ______________',12,277,4.4));return out;
}
export function controlPages(variants,n,title){
 const tests=[],answers=[];
 for(let k=0;k<variants.length;k++){const name=title+' – вариант '+(k+1);tests.push(...testPages(variants[k],name),answerBlank(n,name));answers.push(...testPages(variants[k],name,true));}
 return [...tests,...answers];
}
const circle=(x,y,r)=>({d:`M${x-r} ${y}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0Z`,m:[0,0,1],fill:'#fff',stroke:'#253547',lw:.28});
export function schemePage(index,answers=false){
 const out=head(answers?'Схемы: ответы':'Подпиши рисунки',answers?'Проверь названия частей.':'Запиши названия частей рядом с номерами.');
 for(let k=0;k<2;k++){
  const s=SHEMY[index+k],y=32+k*121,sc=.78,x=12;
  out.push(T(s.n,x,y+4,5,bold));
  for(const p of s.paths)out.push({d:p.d,m:[x,y+10,sc],fill:p.c==='none'?undefined:p.c,stroke:'#43525d',lw:.32});
  for(let j=0;j<s.parts.length;j++){
   const a=s.parts[j],yy=y+16+j*17,xx=145;
   out.push(circle(x+a.x*sc,y+10+a.y*sc,3.5),T(j+1,x+a.x*sc,y+11.5+a.y*sc,4.4,{sleva:false,zhirno:true}));
   out.push(T(j+1+'.',xx,yy,4.4,bold));
   if(answers)out.push(...wrap(a.name,xx+6,yy,46,4.3,{c:'#b30062'}).items);
   else out.push(L(xx+7,yy+2,198,yy+2));
  }
 }
 out.push(T(answers?'Ответы к схемам':'Имя: _____________________   Дата: ______________',12,277,4.4));
 return out;
}
export function solvedGenetics(){
 const r=crossing('Aa','Aa'),out=head('Генетика: решённая задача','Проследи наследование признака при полном доминировании.');
 const txt=[
 'У гороха А – жёлтые семена, а – зелёные. Скрещены два растения с генотипом Аа.',
 'Найди долю зелёных семян в потомстве.',
 '1. Запишем родителей: Аа и Аа.',
 '2. Гаметы каждого родителя: А и а.',
 '3. Заполним решётку. В каждой клетке – генотип потомка.'
 ];let y=39;for(const s of txt){const b=wrap(s,12,y,186,5);out.push(...b.items);y=b.end+7;}
 const rows=[['','А','а'],['А',printGenotype(r.cells[0]),printGenotype(r.cells[1])],['а',printGenotype(r.cells[2]),printGenotype(r.cells[3])]];
 rows.forEach((row,i)=>row.forEach((v,j)=>{out.push(box(45+j*40,y+i*16,40,16,i===0||j===0?'#fff2b6':'#fff'));if(v)out.push(T(v,65+j*40,y+10+i*16,6,{sleva:false,zhirno:true}));}));
 y+=62;
 for(const s of ['4. Генотип аа встретился 1 раз из 4.','Ответ: 1/4 потомства имеет зелёные семена.','Жёлтые семена будут у потомков с генотипами АА и Аа.', 'Доля жёлтых семян = 3/4.']){
  const b=wrap(s,12,y,186,5,{c:s.startsWith('Ответ')?'#b30062':'#222'});out.push(...b.items);y=b.end+7;
 }
 out.push(T('При скрещивании записывай гаметы и генотипы потомков.',12,277,4.4));return out;
}
