// Самостоятельные кодировщики линейных штрихкодов. 1 – штрих, 0 – пробел.
// Таблицы ширин и кодов соответствуют таблицам символик ISO/IEC.
export const L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
export const G=L.map(s=>[...s].reverse().map(c=>c==='0'?'1':'0').join(''));
export const R=L.map(s=>s.replace(/[01]/g,c=>c==='0'?'1':'0'));
export const EAN_PARITY=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
export const ITF=['11331','31113','13113','33111','11313','31311','13311','11133','31131','13131'];
export const CODE39_CHARS='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%*';
export const CODE39_WIDTHS='111331311 311311113 113311113 313311111 111331113 311331111 113331111 111311313 311311311 113311311 311113113 113113113 313113111 111133113 311133111 113133111 111113313 311113311 113113311 111133311 311111133 113111133 313111131 111131133 311131131 113131131 111111333 311111331 113111331 111131331 331111113 133111113 333111111 131131113 331131111 133131111 131111313 331111311 133111311 131313111 131311131 131113131 111313131 131131311'.split(' ');
export const CODE128_WIDTHS='212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');
const symWidths={ean13:13,ean8:8,upca:12,itf14:14};
export const NAMES={ean13:'EAN-13',ean8:'EAN-8',upca:'UPC-A',code128:'Code 128',code39:'Code 39',itf14:'ITF-14'};
export function checkDigit(s){if(typeof s!=='string'||!/^\d+$/.test(s))throw Error('Впишите только цифры.');let sum=0;for(let i=s.length-1,j=0;i>=0;i--,j++)sum+=Number(s[i])*(j%2?1:3);return String((10-sum%10)%10);}
export function completeDigits(s,n){if(!/^\d+$/.test(s))throw Error('Впишите только цифры.');if(s.length!==n-1&&s.length!==n)throw Error('Нужно '+(n-1)+' цифр без контрольной или '+n+' цифр с ней.');const body=s.length===n?s.slice(0,-1):s,d=checkDigit(body);if(s.length===n&&s.at(-1)!==d)throw Error('Неверная контрольная цифра: '+s.at(-1)+'. Должна быть '+d+'.');return body+d;}
const bits=w=>[...w].map((v,i)=>(i%2?'0':'1').repeat(Number(v))).join('');
function ean(s,type){
 if(type==='ean8')return '101'+[...s.slice(0,4)].map(d=>L[d]).join('')+'01010'+[...s.slice(4)].map(d=>R[d]).join('')+'101';
 if(type==='upca')return '101'+[...s.slice(0,6)].map(d=>L[d]).join('')+'01010'+[...s.slice(6)].map(d=>R[d]).join('')+'101';
 return '101'+[...s.slice(1,7)].map((d,i)=>EAN_PARITY[s[0]][i]==='L'?L[d]:G[d]).join('')+'01010'+[...s.slice(7)].map(d=>R[d]).join('')+'101';
}
function code39(s){
 if(!s||[...s].some(c=>c==='*'||!CODE39_CHARS.includes(c)))throw Error('Code 39: латинские заглавные буквы, цифры, пробел и знаки - . $ / + %.');
 return [...('*'+s+'*')].map(c=>bits(CODE39_WIDTHS[CODE39_CHARS.indexOf(c)])).join('0');
}
function itf(s){let out='1010';for(let i=0;i<s.length;i+=2){const a=ITF[s[i]],b=ITF[s[i+1]];for(let j=0;j<5;j++)out+='1'.repeat(Number(a[j]))+'0'.repeat(Number(b[j]));}return out+'11101';}
const sets=['A','B','C'], start={A:103,B:104,C:105},sw={A:101,B:100,C:99};
function step(s,i,set){const c=s.charCodeAt(i);if(set==='C')return /^\d{2}$/.test(s.slice(i,i+2))?[Number(s.slice(i,i+2)),2]:null;if(set==='A')return c<=95?[c<32?c+64:c-32,1]:null;return c>=32&&c<=127?[c-32,1]:null;}
export function code128Values(s){
 if(!s||s.length>200||[...s].some(c=>c.length!==1||c.charCodeAt(0)>127))throw Error('Code 128: до 200 знаков ASCII, только латиница, цифры и знаки.');
 // Динамическое программирование: двигаемся с конца, учитывая стоимость
 // каждой прямой записи, смены набора или Shift для одного знака.
 const dp=Array.from({length:s.length+1},()=>({}));
 for(const q of sets)dp[s.length][q]=[];
 for(let i=s.length-1;i>=0;i--)for(const q of sets){
  const variants=[];
  const add=(prefix,next,advance)=>{const tail=dp[i+advance][next];if(tail)variants.push([...prefix,...tail]);};
  for(const t of sets){const st=step(s,i,t);if(!st)continue;const [val,k]=st;
   add(t===q?[val]:[sw[t],val],t,k);
   if(q!=='C'&&t!=='C'&&q!==t)add([98,val],q,k);
  }
  variants.sort((a,b)=>a.length-b.length);dp[i][q]=variants[0]??null;
 }
 const choices=sets.flatMap(q=>dp[0][q]?[[start[q],...dp[0][q]]]:[]).sort((a,b)=>a.length-b.length);
 const out=choices[0],sum=out.reduce((n,x,i)=>n+x*(i||1),0)%103;return [...out,sum,106];
}
export function encode(type,raw){
 if(typeof raw!=='string'||!raw.length)throw Error('Введите данные штрихкода.');if(raw.length>200)throw Error('Слишком длинная строка (до 200 знаков).');
 let value=raw,pattern,quiet=[10,10],values=null;
 if(symWidths[type]){value=completeDigits(raw,symWidths[type]);pattern=type==='itf14'?itf(value):ean(value,type);
  quiet=({ean13:[11,7],ean8:[7,7],upca:[9,9],itf14:[10,10]})[type];
 }else if(type==='code39')pattern=code39(value);
 else if(type==='code128'){values=code128Values(value);pattern=values.map(v=>bits(CODE128_WIDTHS[v])).join('');}
 else throw Error('Выберите вид штрихкода.');
 return {type,value,pattern,quiet,values,total:pattern.length+quiet[0]+quiet[1]};
}
export function posBars(code){const out=[];let k=0;while(k<code.pattern.length){const a=k,b=code.pattern[k];while(k<code.pattern.length&&code.pattern[k]===b)k++;if(b==='1'){const guard=['ean13','upca','ean8'].includes(code.type)&&(a<3||a>=code.pattern.length-3||Math.abs(a-(code.pattern.length-5)/2)<5&&a>=(code.pattern.length-5)/2&&a<(code.pattern.length+5)/2);out.push({x:a+code.quiet[0],n:k-a,guard});}}return out;}
export function mmNumber(x,label,min,max){const s=String(x).trim().replace(',','.');if(!/^\d+(\.\d+)?$/.test(s)||+s<min||+s>max)throw Error(label+': число от '+String(min).replace('.',',')+' до '+String(max).replace('.',',')+'.');return +s;}
export function geometry(code,{module=.33,scale=100,height=23,show=true,caption=''}={},dpi=null){
 const req=mmNumber(module,'Ширина полосы',.15,2)*mmNumber(scale,'Масштаб',80,200)/100, h=mmNumber(height,'Высота полос',4,150);
 if(dpi!==null&&![300,600].includes(dpi))throw Error('Выберите 300 или 600 точек на дюйм.');
 const unit=dpi?25.4/dpi:1, x=dpi?Math.max(1,Math.round(req/unit))*unit:req;
 const itf=code.type==='itf14',bearer=itf?Math.max(1,2*x):0;
 const top=caption?5:1, bottom=show?6:1, bars=posBars(code), ext=show&&['ean13','ean8','upca'].includes(code.type)?5*x:0;
 const vv=x*code.total,heightMM=top+bearer+h+bearer+Math.max(bottom,ext+1);
 return {code,x,requested:req,w:vv,h:heightMM,top,bearer,barHeight:h,ext,bars,show,caption,unit,dpi};
}
export const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
export function labelTexts(g){
 const out=[];if(g.caption)out.push({text:g.caption,x:g.w/2,y:3.5,size:3.2});
 if(!g.show)return out;
 const {code,x}=g, y=g.top+g.bearer+g.barHeight+g.bearer+4.2, off=code.quiet[0];
 const group=(text,c,slot)=>out.push({text,x:c*x,y,size:Math.min(3.3,slot*x/(text.length*.65))});
 if(code.type==='ean13'){group(code.value[0],off/2,off-1);group(code.value.slice(1,7),off+24,42);group(code.value.slice(7),off+71,42);}
 else if(code.type==='upca'){group(code.value[0],off/2,off-1);group(code.value.slice(1,6),off+27.5,35);group(code.value.slice(6,11),off+67.5,35);group(code.value[11],off+95+code.quiet[1]/2,code.quiet[1]-1);}
 else if(code.type==='ean8'){group(code.value.slice(0,4),off+17,28);group(code.value.slice(4),off+50,28);}
 else out.push({text:[...code.value].map(c=>c.charCodeAt(0)<32||c.charCodeAt(0)===127?'·':c).join(''),x:g.w/2,y,size:3.3});
 return out;
}
export function labelSVG(g){
 const r=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
 const barTop=g.top+g.bearer;
 const parts=g.bars.map(b=>r(b.x*g.x,barTop,b.n*g.x,g.barHeight+(b.guard?g.ext:0)));
 if(g.bearer){parts.push(r(0,g.top,g.w,g.bearer),r(0,barTop+g.barHeight,g.w,g.bearer));}
 const texts=labelTexts(g).map(t=>{const size=Math.min(t.size,(g.w-2)/(Math.max(1,[...t.text].length)*1.1));return '<text x="'+t.x+'" y="'+t.y+'" text-anchor="middle" font-family="monospace" font-size="'+size+'">'+escape(t.text)+'</text>';});
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+g.w+'mm" height="'+g.h+'mm" viewBox="0 0 '+g.w+' '+g.h+'" role="img" aria-label="Штрихкод"><rect width="100%" height="100%" fill="white"/><g fill="black" shape-rendering="crispEdges">'+parts.join('')+'</g>'+texts.join('')+'</svg>';
}
// Сетки: учитываем поля и зазоры, ни одна этикетка не выходит за лист.
export const GRIDS={'3x8':{cols:3,rows:8,left:7,right:7,top:10,bottom:10,gapX:2,gapY:2},'4x10':{cols:4,rows:10,left:6,right:6,top:8,bottom:8,gapX:1,gapY:1},'5x13':{cols:5,rows:13,left:5,right:5,top:5,bottom:5,gapX:1,gapY:1}};
export function gridPlan(spec){
 const cols=mmNumber(spec.cols,'Столбцы',1,20),rows=mmNumber(spec.rows,'Строки',1,30);
 if(!Number.isInteger(cols)||!Number.isInteger(rows)||cols*rows>200)throw Error('Нужно целое число строк и столбцов, до 200 этикеток на листе.');
 const left=mmNumber(spec.left,'Левое поле',0,100),right=mmNumber(spec.right,'Правое поле',0,100),top=mmNumber(spec.top,'Верхнее поле',0,140),bottom=mmNumber(spec.bottom,'Нижнее поле',0,140),gapX=mmNumber(spec.gapX,'Зазор по ширине',0,30),gapY=mmNumber(spec.gapY,'Зазор по высоте',0,30);
 const maxW=(210-left-right-(cols-1)*gapX)/cols,maxH=(297-top-bottom-(rows-1)*gapY)/rows;
 const w=spec.width==null?maxW:mmNumber(spec.width,'Ширина этикетки',1,210),h=spec.height==null?maxH:mmNumber(spec.height,'Высота этикетки',1,297);
 if(w<=0||h<=0||w>maxW+1e-7||h>maxH+1e-7)throw Error('Этикетки не помещаются на А4. Уменьшите поля, зазоры или размер этикеток.');
 return {cols,rows,w,h,count:cols*rows,positions:Array.from({length:cols*rows},(_,i)=>({x:left+i%cols*(w+gapX),y:top+Math.floor(i/cols)*(h+gapY)}))};
}
export function labelList(text,type){
 const lines=String(text).split(/\r?\n/).filter(s=>s.trim()!=='');if(!lines.length)throw Error('Введите хотя бы одну строку списка.');if(lines.length>200)throw Error('В списке не больше 200 строк.');
 return lines.map((line,i)=>{const sep=line.indexOf(';'),raw=sep>=0?line.slice(0,sep):line,caption=sep>=0?line.slice(sep+1).trim():'';
  if(caption.length>100)throw Error('Строка '+(i+1)+': подпись длиннее 100 знаков.');
  try{return {code:encode(type,symWidths[type]?raw.trim():raw),caption};}catch(e){throw Error('Строка '+(i+1)+': '+e.message);}
 });
}
export function paginate(grid,items,startAt){
 const n=mmNumber(startAt,'Первая этикетка',1,grid.count);if(!Number.isInteger(n))throw Error('Номер первой этикетки должен быть целым.');
 const pages=[];items.forEach((item,i)=>{const at=n-1+i,j=Math.floor(at/grid.count);if(!pages[j])pages[j]=[];pages[j].push({...item,...grid.positions[at%grid.count]});});return pages;
}
// PNG pHYs: записываем физическое разрешение, а не стандартные 96 dpi Canvas.
export function pngDpi(data,dpi){
 if(![300,600].includes(dpi))throw Error('Выберите 300 или 600 dpi.');
 const a=new Uint8Array(data),v=new DataView(a.buffer,a.byteOffset,a.byteLength),head=[137,80,78,71,13,10,26,10];
 if(!head.every((x,i)=>a[i]===x))throw Error('Неверный PNG.');
 const b=new Uint8Array(21),d=new DataView(b.buffer),ppm=Math.round(dpi/0.0254);d.setUint32(0,9);b.set([112,72,89,115],4);d.setUint32(8,ppm);d.setUint32(12,ppm);b[16]=1;let crc=0xffffffff;
 for(let i=4;i<17;i++){crc^=b[i];for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}d.setUint32(17,(crc^0xffffffff)>>>0);
 const chunks=[a.subarray(0,8)];for(let i=8;i<a.length;){if(i+12>a.length)throw Error('Неверный PNG.');const n=v.getUint32(i),end=i+n+12;if(end>a.length)throw Error('Неверный PNG.');const kind=String.fromCharCode(...a.subarray(i+4,i+8));if(kind!=='pHYs')chunks.push(a.subarray(i,end));if(kind==='IHDR')chunks.push(b);i=end;}
 const all=new Uint8Array(chunks.reduce((n,c)=>n+c.length,0));let at=0;for(const c of chunks){all.set(c,at);at+=c.length;}return all;
}
