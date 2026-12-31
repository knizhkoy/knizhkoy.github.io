// Рисовалка: операции над пикселями и геометрия без браузера.
export const W=768, H=576, LIMIT=8*1024*1024, HISTORY=40;
export const PALETTE=['#151515','#ffffff','#7d8490','#a66b43','#e53935','#fa8072','#f28c28','#ffcc00','#f9e78b','#99ce42','#299b51','#125c39','#3fd4c6','#16a0cd','#1674e8','#173c9e','#7454c4','#ad45b0','#e92e8d','#f9a5cb','#efc4a4','#794a2f','#525d70','#e1eef3'];
export const RAYS=[2,4,6,8,12];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export function rgba(hex) { if(!/^#[0-9a-f]{6}$/i.test(hex)) throw Error('Выберите цвет.'); return [...[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),255]; }
export const hex=(rgb)=>'#'+Array.from(rgb).slice(0,3).map(v=>v.toString(16).padStart(2,'0')).join('');
export function fill(data,w,h,x,y,color) {
  x=Math.floor(x); y=Math.floor(y);
  if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||data.length!==w*h*4||x<0||x>=w||y<0||y>=h||!Number.isFinite(x+y)||color.length!==4) return 0;
  const start=y*w+x, target=data.slice(start*4,start*4+4);
  if(target.every((v,i)=>v===color[i]))return 0;
  const same=i=>target.every((v,j)=>data[i*4+j]===v);
  const stack=[start];data.set(color,start*4);let count=1;
  while(stack.length){const i=stack.pop(),px=i%w;
    for(const j of [px>0?i-1:-1,px<w-1?i+1:-1,i>=w?i-w:-1,i+w<w*h?i+w:-1]){
      if(j>=0&&same(j)){data.set(color,j*4);stack.push(j);count++;}
    }
  }return count;
}
// Разница пикселей через XOR обратима: обе операции используют один и тот же массив.
const words=a=>new Uint32Array(a.buffer,a.byteOffset,a.byteLength/4);
export function delta(before,after){
  if(before.length!==after.length||before.length%4)throw Error('Разные размеры холстов');
  const a=words(before),b=words(after);let count=0;
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])count++;
  if(!count)return null;
  if(count*2<a.length){
    const values=new Uint32Array(count*2);let j=0;
    for(let i=0;i<a.length;i++)if(a[i]!==b[i]){values[j++]=i;values[j++]=a[i]^b[i];}
    return {sparse:true,values,count};
  }
  const values=new Uint32Array(a.length);for(let i=0;i<a.length;i++)values[i]=a[i]^b[i];
  return {sparse:false,values,count};
}
export function applyDelta(data,d){const a=words(data),v=d.values;if(d.sparse){for(let i=0;i<v.length;i+=2)a[v[i]]^=v[i+1];}else{for(let i=0;i<v.length;i++)a[i]^=v[i];}return data;}
export class History {
  constructor(limit=HISTORY){this.limit=Math.max(40,limit);this.past=[];this.future=[];}
  push(x){if(!x)return false;this.future=[];this.past.push(x);if(this.past.length>this.limit)this.past.shift();return true;}
  undo(){if(!this.past.length)return null;const x=this.past.pop();this.future.push(x);return x;}
  redo(){if(!this.future.length)return null;const x=this.future.pop();this.past.push(x);return x;}
}
export function rotate(p,k,n,cx=W/2,cy=H/2){
  const a=2*Math.PI*k/n, x=p.x-cx,y=p.y-cy;
  return {...p,x:cx+x*Math.cos(a)-y*Math.sin(a),y:cy+x*Math.sin(a)+y*Math.cos(a)};
}
export const copies=(pts,n)=>Array.from({length:RAYS.includes(n)?n:1},(_,k)=>pts.map(p=>rotate(p,k,RAYS.includes(n)?n:1)));
export function width(size,pressure=0.5,pen=false){size=clamp(Number(size)||1,1,80);return pen?size*(0.22+0.78*clamp(pressure,0,1)):size;}
export function star(a,b){const r=Math.hypot(b.x-a.x,b.y-a.y),ang=Math.atan2(b.y-a.y,b.x-a.x);return Array.from({length:10},(_,i)=>{const t=ang+i*Math.PI/5,s=r*(i%2?0.43:1);return {x:a.x+s*Math.cos(t),y:a.y+s*Math.sin(t)};});}
export function storageBytes(blobs){return blobs.reduce((s,x)=>s+(typeof x==='string'?x.length*2:x.size||0),0);}
export const maySave=blobs=>storageBytes(blobs)<=LIMIT;
// Размер изображения на листе А4 (пункты PDF), поля 12 мм.
export function a4Rect(w,h){const mm=72/25.4,Wp=210*mm,Hp=297*mm,m=12*mm,k=Math.min((Wp-2*m)/w,(Hp-2*m)/h);return {page:[Wp,Hp],x:(Wp-w*k)/2,y:(Hp-h*k)/2,width:w*k,height:h*k};}

// PDF содержит только изображение, вложенных шрифтов и текста нет.
export async function picturePdf(bytes,PDFDocument){const doc=await PDFDocument.create(),r=a4Rect(W,H),page=doc.addPage(r.page);const pic=await doc.embedPng(bytes);page.drawImage(pic,{x:r.x,y:r.y,width:r.width,height:r.height});return doc.save();}
