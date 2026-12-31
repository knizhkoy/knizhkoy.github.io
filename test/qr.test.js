import test from 'node:test';
import assert from 'node:assert/strict';
import {encodeQR,blockPlan,formatBits,alignPositions,penalty,dataText,contrast,qrSvg,printLayout} from '../site/js/engine/qr.js';

// Независимое чтение матрицы: резервируем служебные области, идём от правого края,
// убираем маску, разбираем чередование блоков и читаем сегменты.
const alpha='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
function decode(q){
  const a=q.matrix,n=a.length,v=(n-17)/4;
  let fmt=0; const loc=[[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
  loc.forEach(([x,y],i)=>fmt|=a[y][x]<<i);
  const f=(fmt^0x5412)>>>10,level=['M','L','H','Q'][f>>>3],mask=f&7;
  assert.equal(level,q.level);assert.equal(mask,q.mask);
  let g=Array.from({length:n},()=>Array(n).fill(false));
  const rect=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)g[j][i]=true;};
  rect(0,0,9,9);rect(n-8,0,8,9);rect(0,n-8,9,8);rect(6,9,1,n-17);rect(9,6,n-17,1);
  if(v>=7){rect(n-11,0,3,6);rect(0,n-11,6,3);}
  const coords=alignPositions(v); for(let j=0;j<coords.length;j++)for(let i=0;i<coords.length;i++){
    if((i===0&&j===0)||(i===0&&j===coords.length-1)||(i===coords.length-1&&j===0))continue;
    rect(coords[i]-2,coords[j]-2,5,5);
  }
  const unmask=(x,y)=>{switch(mask){case 0:return (x+y)%2===0;case 1:return y%2===0;case 2:return x%3===0;case 3:return (x+y)%3===0;case 4:return ((y>>1)+Math.floor(x/3))%2===0;case 5:return x*y%2+x*y%3===0;case 6:return (x*y%2+x*y%3)%2===0;case 7:return ((x+y)%2+x*y%3)%2===0;}};
  let bits=[], y=n-1, dy=-1;
  for(let x=n-1;x>0;x-=2){if(x===6)x--;for(let j=0;j<n;j++,y+=dy)for(let i=0;i<2;i++)if(!g[y][x-i])bits.push(a[y][x-i]^unmask(x-i,y));dy=-dy;y+=dy;}
  const blocks=blockPlan(v,level),b=blocks.map(()=>[]);let at=0;
  const get=()=>{let x=0;for(let i=0;i<8;i++)x=x*2+bits[at++];return x;};
  for(let i=0;i<Math.max(...blocks.map(x=>x.data));i++)blocks.forEach((x,j)=>{if(i<x.data)b[j].push(get());});
  for(let i=0;i<Math.max(...blocks.map(x=>x.total-x.data));i++)blocks.forEach((x,j)=>{if(i<x.total-x.data)b[j].push(get());});
  // Синдромы в поле GF(256) должны быть нулевыми.
  const ex=[1],logs=[];for(let i=1;i<255;i++)ex[i]=(ex[i-1]<<1)^((ex[i-1]&128)?285:0);ex.forEach((x,i)=>logs[x]=i);
  const mul=(x,y)=>x&&y?ex[(logs[x]+logs[y])%255]:0;
  blocks.forEach((z,i)=>{for(let k=0;k<z.total-z.data;k++){let s=0;for(const x of b[i])s=mul(s,ex[k])^x;assert.equal(s,0);}});
  bits=b.flatMap((z,i)=>z.slice(0,blocks[i].data)).flatMap(x=>Array.from({length:8},(_,i)=>(x>>>(7-i))&1));at=0;
  const read=k=>{let x=0;while(k--)x=x*2+bits[at++];return x;};
  let mode=read(4);if(mode===7){assert.equal(read(8),26);mode=read(4);}
  let count=read(mode===1?(v<10?10:12):mode===2?(v<10?9:11):(v<10?8:16)), out='';
  if(mode===1){while(count>=3){out+=String(read(10)).padStart(3,'0');count-=3;}if(count)out+=String(read(count===1?4:7)).padStart(count,'0');}
  else if(mode===2){while(count>=2){const x=read(11);out+=alpha[Math.floor(x/45)]+alpha[x%45];count-=2;}if(count)out+=alpha[read(6)];}
  else {assert.equal(mode,4);out=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from({length:count},()=>read(8)));}
  return out;
}
test('таблицы формата, версий, блоков',()=>{
 assert.equal(formatBits('M',0),0x5412);assert.equal(formatBits('L',0),0x77c4);assert.equal(formatBits('H',7),0x083b);
 assert.deepEqual(alignPositions(1),[]);assert.deepEqual(alignPositions(7),[6,22,38]);assert.deepEqual(alignPositions(20),[6,34,62,90]);
 const totals=[26,44,70,100,134,172,196,242,292,346,404,466,532,581,655,733,815,901,991,1085];
 for(let v=1;v<=20;v++)for(const l of 'LMQH'){assert.equal(blockPlan(v,l).reduce((s,x)=>s+x.total,0),totals[v-1]);const q=encodeQR('A',l,{version:v,mask:7});assert.equal(decode(q),'A');}
});
test('300 псевдослучайных строк, все режимы и уровни',()=>{
 let state=1245;const random=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n;};
 const modes=['0123456789',alpha,'а́Яёabc🙂;-@тест123'],levels='LMQH';
 for(let i=0;i<300;i++){const alphabet=[...modes[i%3]],n=1+random(i%3===2?90:440),s=Array.from({length:n},()=>alphabet[random(alphabet.length)]).join(''),l=levels[i%4];const q=encodeQR(s,l);assert.equal(decode(q),s);}
});
test('маски и выбор штрафа',()=>{const s='QR 123 DATA';const q=encodeQR(s,'Q');for(let i=0;i<8;i++){const m=encodeQR(s,'Q',{mask:i});assert.equal(decode(m),s);assert.ok(penalty(q.matrix)<=penalty(m.matrix));}});
test('заполнение, ошибки, UTF-8',()=>{for(const [s,l] of [['0','M'],['1234567890'.repeat(180),'L'],['Я🙂'.repeat(400),'L']]){if(s.length>900&&s.startsWith('Я'))continue;if(s.startsWith('Я'))assert.throws(()=>encodeQR(s,l));else assert.equal(decode(encodeQR(s,l)),s);}assert.throws(()=>encodeQR(''));assert.throws(()=>encodeQR('a'.repeat(1000),'H'));});
test('форматы данных',()=>{
 assert.equal(dataText('wifi',{ssid:'дом;:',password:'a,b"\\',security:'WPA',hidden:true}),'WIFI:T:WPA;S:дом\\;\\:;P:a\\,b\\"\\\\;H:true;;');
 assert.equal(dataText('phone',{phone:'+7 (900) 123-45-67'}),'tel:+79001234567');
 assert.equal(dataText('mail',{email:'a@example.com',subject:'Привет!'}),'mailto:a@example.com?subject=%D0%9F%D1%80%D0%B8%D0%B2%D0%B5%D1%82!');
 assert.equal(dataText('vcard',{name:'Коля',phone:'123',email:'a@example.com'}),'BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Коля\r\nN:Коля;;;;\r\nTEL:123\r\nEMAIL:a@example.com\r\nEND:VCARD');
});
test('контраст, белое поле, печать',()=>{assert.equal(contrast('#000000'),21);assert.equal(contrast('#ffffff'),1);const q=encodeQR('ABC');assert.ok(qrSvg(q,'#000000','<x>').includes('&lt;x&gt;'));assert.ok(qrSvg(q).includes('viewBox="0 0 29 29"'));assert.throws(()=>qrSvg(q,'#ffffff'));for(const c of [1,6,12,24]){const p=printLayout(c,q.size,true);assert.equal(p.cols*p.rows,c);assert.ok(p.side/(q.size+8)>=.4);}assert.throws(()=>printLayout(24,97,true));});
import {createHash} from 'node:crypto';
test('три эталонные матрицы внешнего кодировщика (контрольные суммы)',()=>{
 for(const [s,v,l,m,hash] of [
 ['Hello',1,'L',0,'34e3b5bc5d066a810a6bae431091920d154e874c9aa04dfe6b94346ac2ec7c20'],
 ['hello 42',2,'H',5,'ee55408243ea22da941e492993bb944cdd220333f69e71583d1185bb03bd03b0'],
 ['a'.repeat(90),8,'Q',3,'3f73e537d17367610bc7f78c5567170ec8d0b5874dbac03e0b58cbf377706be6']
 ]){const q=encodeQR(s,l,{mode:'byte',version:v,mask:m});assert.equal(createHash('sha256').update(q.matrix.map(r=>r.join('')).join('\n')).digest('hex'),hash);}
});
