import test from 'node:test';
import assert from 'node:assert/strict';
import {encode,checkDigit,completeDigits,L,G,R,EAN_PARITY,ITF,CODE39_CHARS,CODE39_WIDTHS,CODE128_WIDTHS,code128Values,geometry,labelSVG,labelTexts,gridPlan,GRIDS,labelList,paginate} from '../site/js/engine/shtrih.js';
const run=s=>[...s.matchAll(/(0+|1+)/g)].map(m=>m[0].length).join('');
function decode(code){
 const {type,pattern:s}=code;
 if(type.startsWith('ean')||type==='upca'){
  const half=type==='ean8'?4:6;assert.equal(s.slice(0,3),'101');assert.equal(s.slice(3+7*half,8+7*half),'01010');assert.equal(s.slice(-3),'101');
  let parity='',a='',b='';for(let i=0;i<half;i++){let p=s.slice(3+7*i,10+7*i),k=L.indexOf(p);parity+=k<0?'G':'L';if(k<0)k=G.indexOf(p);assert.ok(k>=0);a+=k; k=R.indexOf(s.slice(8+7*half+i*7,15+7*half+i*7));assert.ok(k>=0);b+=k;}
  return (type==='ean13'?String(EAN_PARITY.indexOf(parity)):'')+a+b;
 }
 if(type==='code39'){const widths=run(s);let out='';for(let i=0;i<widths.length;i+=10){const c=CODE39_WIDTHS.indexOf(widths.slice(i,i+9));assert.ok(c>=0);out+=CODE39_CHARS[c];if(i+9<widths.length)assert.equal(widths[i+9],'1');}assert.equal(out[0],'*');assert.equal(out.at(-1),'*');return out.slice(1,-1);}
 if(type==='itf14'){const w=run(s);assert.equal(w.slice(0,4),'1111');assert.equal(w.slice(-3),'311');let out='';for(let i=4;i<w.length-3;i+=10){let x='',y='';for(let j=0;j<10;j+=2){x+=w[i+j];y+=w[i+j+1];}assert.ok(ITF.includes(x)&&ITF.includes(y));out+=ITF.indexOf(x);out+=ITF.indexOf(y);}return out;}
 const w=run(s);assert.equal(w.slice(-7),CODE128_WIDTHS[106]);const values=[];for(let i=0;i<w.length-7;i+=6){const n=CODE128_WIDTHS.indexOf(w.slice(i,i+6));assert.ok(n>=0);values.push(n);}
 let set='ABC'[values[0]-103],out='';assert.equal(values.slice(0,-1).reduce((a,b,i)=>a+b*(i===0?1:i),0)%103,values.at(-1));
 const char=(n,t)=>String.fromCharCode(t==='B'?32+n:n<64?n+32:n-64);
 for(let i=1;i<values.length-1;i++){const v=values[i];if(v===99&&set!=='C'){set='C';continue;}if(v===100&&set!=='B'){set='B';continue;}if(v===101&&set!=='A'){set='A';continue;}if(set==='C'){out+=String(v).padStart(2,'0');continue;}if(v===98){out+=char(values[++i],set==='A'?'B':'A');continue;}out+=char(v,set);}
 return out;
}
function sumCheck(s){return [...s].reverse().reduce((n,c,i)=>n+Number(c)*(i%2?3:1),0)%10;}
test('контрольные цифры EAN и ITF, ошибки',()=>{
 assert.equal(checkDigit('400638133393'),'1');assert.equal(checkDigit('460123456789'),'3');assert.equal(completeDigits('1234567',8),'12345670');assert.throws(()=>encode('ean13','4601234567890'),/Должна быть 3/);
 for(const s of ['','-12','3,2','3/2','12345678901234567890123'])assert.throws(()=>encode('ean13',s));assert.throws(()=>encode('code39','abc'));assert.throws(()=>encode('code128','Привет'));assert.throws(()=>encode('code39','*ABC*'));
});
test('известные последовательности и таблицы',()=>{
 assert.equal(encode('ean13','4006381333931').pattern,'10100011010100111010111101111010001001011001101010100001010000101000010111010010000101100110101');
 assert.deepEqual(code128Values('123456'),[105,12,34,56,44,106]);assert.deepEqual(code128Values('ABC'),[103,33,34,35,0,106]);assert.equal(CODE128_WIDTHS.length,107);
 assert.equal(encode('ean8','1234567').pattern.length,67);assert.equal(encode('upca','01234567890').pattern.length,95);assert.equal(encode('itf14','1460123456789').pattern.length,135);
 assert.equal(CODE39_WIDTHS.length,44);
});
test('500 случайных строк: прямой и обратный ход всех типов',()=>{
 let st=123456;const rand=n=>{st=(Math.imul(st,1664525)+1013904223)>>>0;return (st>>>12)%n;};
 const ts=['ean13','ean8','upca','code128','code39','itf14'],lens={ean13:12,ean8:7,upca:11,itf14:13};
 for(let z=0;z<500;z++){const type=ts[z%6],n=lens[type]??(1+rand(65)),chars=lens[type]?'0123456789':type==='code39'?CODE39_CHARS.replace('*',''):'01234567890123456789ABcd! -_@'+String.fromCharCode(1,10,127);
  const s=Array.from({length:n},()=>chars[rand(chars.length)]).join(''),q=encode(type,s);assert.equal(decode(q),q.value);if(lens[type])assert.equal(sumCheck(q.value),0);}
});
test('Code 128: кратчайшая запись сверена поиском по графу',()=>{
 function short(s){const seen=new Set(),q=['A','B','C'].map(t=>[0,t,1]);while(q.length){q.sort((a,b)=>a[2]-b[2]);const [i,t,k]=q.shift(),key=i+t;if(seen.has(key))continue;seen.add(key);if(i===s.length)return k;const x=s.charCodeAt(i);if(t==='C'&&/^\d\d$/.test(s.slice(i,i+2)))q.push([i+2,t,k+1]);if(t==='A'&&x<96||t==='B'&&x>=32)q.push([i+1,t,k+1]);for(const u of ['A','B','C'])if(u!==t)q.push([i,u,k+1]);if(t==='A'&&x>=32||t==='B'&&x<96)q.push([i+1,t,k+2]);q.sort((a,b)=>a[2]-b[2]);}}
 // Поиск стоимости собственными переходами, включая не потребляющие знак.
 for(const s of ['AB12cd','999999x1','12a12345678','ab\x01cd','ABC\x01xyz','1','001234567890','\x00','x\x01x\x01','abcd1234567890ABC'])assert.equal(code128Values(s).length-2,short(s));
});
test('тихие поля, размеры, пиксели и SVG',()=>{
 const q=encode('ean13','460123456789');assert.deepEqual(q.quiet,[11,7]);
 const g=geometry(q);assert.equal(g.w,113*.33);assert.ok(g.ext>0);assert.ok(labelTexts(g).length===3);assert.ok(labelSVG(geometry(q,{caption:'<код>'})).includes('&lt;код&gt;'));
 for(const dpi of [300,600]){const z=geometry(q,{},dpi);assert.ok(Math.abs(z.x/z.unit-Math.round(z.x/z.unit))<1e-9);}
 assert.throws(()=>geometry(q,{module:'0'}));assert.throws(()=>geometry(q,{scale:'201'}));
});
test('сетки, списки, начало с любой позиции',()=>{
 for(const [k,p] of Object.entries(GRIDS)){const g=gridPlan(p);assert.equal(g.count,p.rows*p.cols);assert.ok(g.positions.every(z=>z.x+g.w<=210&&z.y+g.h<=297));}
 const g=gridPlan(GRIDS['3x8']),items=labelList('460123456789;Товар 1\n460123456780;Товар 2','ean13');const p=paginate(g,items,24);assert.equal(p.length,2);assert.equal(p[1][0].x,g.positions[0].x);assert.equal(p[1][0].caption,'Товар 2');assert.throws(()=>gridPlan({...GRIDS['3x8'],width:100}));assert.throws(()=>labelList('x;Товар','ean13'));
});
import {pngDpi} from '../site/js/engine/shtrih.js';
test('PNG: физическое разрешение и правильный CRC',()=>{
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR9sAAAAASUVORK5CYII=','base64');
 for(const dpi of [300,600]){const b=Buffer.from(pngDpi(png,dpi));const p=b.indexOf('pHYs');assert.ok(p>0);assert.equal(b.readUInt32BE(p+4),Math.round(dpi/.0254));assert.equal(b.readUInt32BE(p+8),Math.round(dpi/.0254));assert.equal(b[p+12],1);let crc=0xffffffff;const table=Array.from({length:256},(_,v)=>{for(let j=0;j<8;j++)v=v&1?(v>>>1)^0xedb88320:v>>>1;return v;});for(const c of b.subarray(p,p+13))crc=(crc>>>8)^table[(crc^c)&255];assert.equal(b.readUInt32BE(p+13),(crc^0xffffffff)>>>0);}
});
