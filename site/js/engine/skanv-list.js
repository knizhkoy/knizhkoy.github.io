// Единая геометрия для SVG-листов и PDF. Координаты в миллиметрах.
import {shirina} from './shirina.js';
const T=(t,x,y,size,o={})=>({t:String(t),x,y,size,...o});
const path=(d,stroke='#222',lw=.25,fill='none')=>({d,m:[0,0,1],stroke,lw,fill});
export function arrowPoints(dir){
 if(dir==='r')return [[1,5],[9,5],[6.8,2.8],[9,5],[6.8,7.2]];
 if(dir==='d')return [[5,1],[5,9],[2.8,6.8],[5,9],[7.2,6.8]];
 if(dir==='rd')return [[1,2],[7,2],[7,9],[4.8,6.8],[7,9],[9.2,6.8]];
 return [[2,1],[2,7],[9,7],[6.8,4.8],[9,7],[6.8,9.2]];
}
export const arrowSVG=dir=>'<svg viewBox="0 0 10 10" class="skanv-arrow" aria-hidden="true"><polyline points="'+arrowPoints(dir).map(p=>p.join(',')).join(' ')+'" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const artD=['M1 8V4L5 1L9 4V8Z M4 8V5H6V8','M5 1L9 5L5 9L1 5Z','M5 5C1 5 1 2 3 2C3 0 7 0 7 2C9 2 9 5 5 5M5 5V9M5 7L2 6M5 7L8 6','M5 1L6.4 3.8L9.5 4.2L7.2 6.4L7.8 9.5L5 8L2.2 9.5L2.8 6.4L0.5 4.2L3.6 3.8Z','M1 8H9M2 8L5 2L8 8M5 2V0'];
export const artSVG=i=>'<svg viewBox="0 0 10 10" class="skanv-art" aria-hidden="true"><path d="'+artD[i%artD.length]+'" fill="none" stroke="#92928a" stroke-width=".65" stroke-linejoin="round"/></svg>';
const GL=/[аеёиоуыэюя]/i;
// Можно ли перенести слово перед буквой i: по две буквы с гласной с каждой стороны, ь ъ й ы не отрываем.
const mozhno=(s,i)=>{const a=s.slice(0,i),b=s.slice(i).replace(/[^а-яё]/gi,'');return a.length>1&&b.length>1&&GL.test(a)&&GL.test(b)&&!/[ьъйы]/i.test(s[i])&&!/[ьъ]/i.test(s[i+1]||'')&&!(s[i]===s[i+1]&&!GL.test(s[i]))&&!(/[рлмн]/i.test(s[i])&&/[бвгджзклмнпрстфхцчшщ]/i.test(s[i+1]||''))&&(GL.test(s[i-1])||/[ьъй]/i.test(s[i-1])||!GL.test(s[i]));};
export function lineWrap(text,max,size,strogo=false){
 const list=[],word=String(text).split(/\s+/);let line='';
 for(const s of word){const next=(line?line+' ':'')+s;if(shirina(next,size,false)<=max){line=next;continue;}
  if(line){list.push(line);line='';}
  if(shirina(s,size,false)<=max){line=s;continue;}
  // Перенос длинного слова между строками: ни одна буква не удаляется.
  let r=s;while(shirina(r,size,false)>max){let i=r.length-1;while(i>1&&shirina(r.slice(0,i)+'-',size,false)>max)i--;let j=i;const est=n=>strogo?mozhno(r,n):r.length-n>1&&!/[ьъйы]/i.test(r[n]);while(j>1&&!est(j))j--;if(j<2){if(strogo)return null;j=i;}list.push(r.slice(0,j)+'-');r=r.slice(j);}line=r;
 }
 if(line)list.push(line);return list;
}
export function clueFit(text,k,{min=2.2,max=Math.min(4.4,k*.22)}={}){
 for(const strogo of [true,false])for(let size=max;size>=min-.001;size-=.1){
  const v=Math.max(min,Math.round(size*100)/100),lines=lineWrap(text,k*.82/1.08,v,strogo),step=v*1.08;if(!lines)continue;
  if(lines.every(t=>shirina(t,v,false)*1.08<=k*.82+1e-6)&&lines.length*step<=k-3.6)return {size:v,lines,step};
 }
 return null;
}
export function layoutGrid(g,{answer=false,large=false,min=2.2}={}){
 const k=Math.min(180/g.w,241/g.h),x=105-g.w*k/2,y=33+(241-g.h*k)/2;
 const questions=new Map(g.words.map(a=>[a.q,a])),art=new Set(g.art),parts=[
 T('Сканворд № '+g.id+(answer?' – ответы':''),105,17,7.4),
 T(answer?'Сверь заполненные клетки.':'Читай вопрос и вписывай ответ по стрелке.',105,25,4.3)
 ];
 for(let i=0;i<g.letters.length;i++){
  const xx=x+i%g.w*k,yy=y+Math.floor(i/g.w)*k,q=questions.get(i),a=art.has(i);
  parts.push(path(`M${xx} ${yy}h${k}v${k}h${-k}Z`,'#333',.27,q?'#f3e6a9':a?'#f4f4ef':'#ffffff'));
  if(q){
   const f=clueFit(q.short,k,{min,max:large?Math.min(5,k*.24):Math.min(4.4,k*.22)});if(!f)throw Error('Вопрос не помещается: '+g.id+' '+q.short);
   const center=yy+(k-3.6)/2,top=center-(f.lines.length*f.step)/2+f.size*.87;
   f.lines.forEach((s,j)=>parts.push(T(s,xx+k*.5,top+j*f.step,f.size,{sleva:true,x:xx+k*.5-shirina(s,f.size,false)/2})));
   const pts=arrowPoints(q.dir).map(([a,b])=>[xx+k-3.8+a*.32,yy+k-3.8+b*.32]);
   parts.push(path('M'+pts.map(p=>p.join(' ')).join('L'),'#222',.34));
  }else if(a){parts.push({d:artD[i%artD.length],m:[xx+k*.27,yy+k*.27,k*.046],fill:'none',stroke:'#aaa',lw:.32});}
  else if(answer)parts.push(T(g.letters[i],xx+k*.5,yy+k*.5+Math.min(k*.19,2.9),Math.min(6.7,k*.46),{c:'#a00051'}));
 }
 parts.push(T('Размер: '+g.w+' × '+g.h+' клеток. Слов: '+g.words.length+'.',105,282,4.6));
 return parts;
}
