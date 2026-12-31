// Самостоятельный кодировщик QR Model 2 (ISO/IEC 18004), версии 1–20.
// Таблица блоков: число блоков, полная длина блока, длина данных.
const BLOCKS = [
  [1,26,19], [1,26,16], [1,26,13], [1,26,9], // 1
  [1,44,34], [1,44,28], [1,44,22], [1,44,16], // 2
  [1,70,55], [1,70,44], [2,35,17], [2,35,13], // 3
  [1,100,80], [2,50,32], [2,50,24], [4,25,9], // 4
  [1,134,108], [2,67,43], [2,33,15,2,34,16], [2,33,11,2,34,12], // 5
  [2,86,68], [4,43,27], [4,43,19], [4,43,15], // 6
  [2,98,78], [4,49,31], [2,32,14,4,33,15], [4,39,13,1,40,14], // 7
  [2,121,97], [2,60,38,2,61,39], [4,40,18,2,41,19], [4,40,14,2,41,15], // 8
  [2,146,116], [3,58,36,2,59,37], [4,36,16,4,37,17], [4,36,12,4,37,13], // 9
  [2,86,68,2,87,69], [4,69,43,1,70,44], [6,43,19,2,44,20], [6,43,15,2,44,16], // 10
  [4,101,81], [1,80,50,4,81,51], [4,50,22,4,51,23], [3,36,12,8,37,13], // 11
  [2,116,92,2,117,93], [6,58,36,2,59,37], [4,46,20,6,47,21], [7,42,14,4,43,15], // 12
  [4,133,107], [8,59,37,1,60,38], [8,44,20,4,45,21], [12,33,11,4,34,12], // 13
  [3,145,115,1,146,116], [4,64,40,5,65,41], [11,36,16,5,37,17], [11,36,12,5,37,13], // 14
  [5,109,87,1,110,88], [5,65,41,5,66,42], [5,54,24,7,55,25], [11,36,12,7,37,13], // 15
  [5,122,98,1,123,99], [7,73,45,3,74,46], [15,43,19,2,44,20], [3,45,15,13,46,16], // 16
  [1,135,107,5,136,108], [10,74,46,1,75,47], [1,50,22,15,51,23], [2,42,14,17,43,15], // 17
  [5,150,120,1,151,121], [9,69,43,4,70,44], [17,50,22,1,51,23], [2,42,14,19,43,15], // 18
  [3,141,113,4,142,114], [3,70,44,11,71,45], [17,47,21,4,48,22], [9,39,13,16,40,14], // 19
  [3,135,107,5,136,108], [3,67,41,13,68,42], [15,54,24,5,55,25], [15,43,15,10,44,16], // 20
];
export const ALPHA = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
const LEVELS = ['L','M','Q','H'], FORMAT = {L:1,M:0,Q:3,H:2};
export function blockPlan(version, level) {
  if (!Number.isInteger(version) || version<1 || version>20 || !LEVELS.includes(level)) throw new Error('Выберите версию 1–20 и уровень L, M, Q или H.');
  const t=BLOCKS[(version-1)*4+LEVELS.indexOf(level)], out=[];
  for(let i=0;i<t.length;i+=3) for(let j=0;j<t[i];j++) out.push({total:t[i+1], data:t[i+2]});
  return out;
}
export const countBits = (v,mode) => ({numeric:v<10?10:12,alpha:v<10?9:11,byte:v<10?8:16})[mode];
const MODE={numeric:1,alpha:2,byte:4};
function append(a,n,k) { for(let i=k-1;i>=0;i--) a.push((n>>>i)&1); }
function payload(s,mode,v) {
  const bytes=new TextEncoder().encode(s), a=[], n=mode==='byte'?bytes.length:s.length, k=countBits(v,mode);
  if(n>=2**k) return null;
  if(mode==='byte' && bytes.some(b=>b>=128)) { append(a,7,4);append(a,26,8); } // ECI UTF-8
  append(a,MODE[mode],4); append(a,n,k);
  if(mode==='numeric') for(let i=0;i<s.length;i+=3){const t=s.slice(i,i+3);append(a,Number(t),[0,4,7,10][t.length]);}
  else if(mode==='alpha') for(let i=0;i<s.length;i+=2){const x=ALPHA.indexOf(s[i]);append(a,i+1<s.length?45*x+ALPHA.indexOf(s[i+1]):x,i+1<s.length?11:6);}
  else for(const b of bytes) append(a,b,8);
  return a;
}
function gfMul(a,b){let r=0;while(b){if(b&1)r^=a;a<<=1;if(a&256)a^=285;b>>>=1;}return r;}
function ecc(data,len){
  // Последовательно умножаем многочлен на (x + 2^i).
  let g=[1], root=1;
  for(let i=0;i<len;i++){const p=new Array(g.length+1).fill(0);g.forEach((c,j)=>{p[j]^=c;p[j+1]^=gfMul(c,root);});g=p;root=gfMul(root,2);}
  const rem=[...data,...new Array(len).fill(0)];
  for(let i=0;i<data.length;i++){const f=rem[i];if(f)for(let j=0;j<g.length;j++)rem[i+j]^=gfMul(g[j],f);}
  return rem.slice(data.length);
}
function codewords(bits, plan){
  const capacity=plan.reduce((s,b)=>s+b.data,0)*8;
  append(bits,0,Math.min(4,capacity-bits.length));while(bits.length%8)bits.push(0);
  const bytes=[];for(let i=0;i<bits.length;i+=8)bytes.push(bits.slice(i,i+8).reduce((n,b)=>n*2+b,0));
  for(let j=0;bytes.length<capacity/8;j++)bytes.push(j%2?17:236);
  let at=0;const data=plan.map(b=>{const a=bytes.slice(at,at+b.data);at+=b.data;return a;});
  const checks=data.map((d,i)=>ecc(d,plan[i].total-plan[i].data)), out=[];
  for(const a of [data,checks])for(let j=0;j<Math.max(...a.map(b=>b.length));j++)for(const b of a)if(j<b.length)out.push(b[j]);
  return out;
}
function bch(n,poly,shift){let r=n<<shift; for(let i=31-Math.clz32(r);i>=shift;i--)if((r>>>i)&1)r^=poly<<(i-shift);return (n<<shift)|r;}
export function formatBits(level,mask){return bch((FORMAT[level]<<3)|mask,0x537,10)^0x5412;}
export function alignPositions(v){if(v===1)return [];const n=v*4+17,k=Math.floor(v/7)+2,step=2*Math.ceil((n-13)/(2*(k-1)));return [6,...Array.from({length:k-1},(_,i)=>n-7-(k-2-i)*step)];}
function blank(v){
  const n=v*4+17,m=Array.from({length:n},()=>new Array(n).fill(null)), f=Array.from({length:n},()=>new Array(n).fill(false));
  const set=(x,y,b)=>{if(x>=0&&x<n&&y>=0&&y<n){m[y][x]=Number(b);f[y][x]=true;}};
  for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0);}
  for(const [x,y] of [[3,3],[n-4,3],[3,n-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy));set(x+dx,y+dy,d!==2&&d!==4);}
  const pos=alignPositions(v);
  for(const y of pos)for(const x of pos){if((x===6&&y===6)||(x===6&&y===n-7)||(x===n-7&&y===6))continue;
    for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(x+dx,y+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);}
  function format(level,mask){const b=formatBits(level,mask), bit=i=>(b>>>i)&1;
    for(let i=0;i<=5;i++)set(8,i,bit(i));set(8,7,bit(6));set(8,8,bit(7));set(7,8,bit(8));for(let i=9;i<15;i++)set(14-i,8,bit(i));
    for(let i=0;i<8;i++)set(n-1-i,8,bit(i));for(let i=8;i<15;i++)set(8,n-15+i,bit(i));set(8,n-8,1);}
  format('L',0);
  if(v>=7){const b=bch(v,0x1f25,12);for(let i=0;i<18;i++){const a=n-11+i%3,c=Math.floor(i/3);set(a,c,(b>>>i)&1);set(c,a,(b>>>i)&1);}}
  return {m,f,format};
}
export function maskAt(i,x,y){const p=x*y;return [((x+y)%2)===0,y%2===0,x%3===0,(x+y)%3===0,(Math.floor(y/2)+Math.floor(x/3))%2===0,p%2+p%3===0,(p%2+p%3)%2===0,((x+y)%2+p%3)%2===0][i];}
function place(v,level,mask,bytes){
  const {m,f,format}=blank(v), n=m.length;let at=0,up=true;
  for(let right=n-1;right>0;right-=2){if(right===6)right--;for(let j=0;j<n;j++){const y=up?n-1-j:j;for(let x=right;x>=right-1;x--)if(!f[y][x]){const b=at<bytes.length*8?(bytes[at>>>3]>>>(7-at%8))&1:0;m[y][x]=b^Number(maskAt(mask,x,y));at++;}}up=!up;}
  if(at<bytes.length*8 || at-bytes.length*8>7)throw new Error('Ошибка таблицы блоков.');
  format(level,mask);return m;
}
export function penalty(m){
  const n=m.length;let p=0,dark=0;
  function line(a){let run=1;for(let i=1;i<=a.length;i++){if(i<a.length&&a[i]===a[i-1])run++;else{if(run>=5)p+=run-2;run=1;}}
    // Узоры 1:1:3:1:1 с четырьмя белыми клетками перед ними или после них.
    const runs=[];let color=0,len=n;for(const b of a){if(b===color)len++;else{runs.push([color,len]);color=b;len=1;}}
    if(color===0)len+=n; runs.push([color,len]);if(color===1)runs.push([0,n]);
    for(let i=1;i+5<runs.length;i++){if(runs[i][0]!==1)continue;const unit=runs[i][1];
      if(runs[i+1][1]===unit&&runs[i+2][1]===3*unit&&runs[i+3][1]===unit&&runs[i+4][1]===unit){
        if(runs[i-1][1]>=4*unit&&runs[i+5][1]>=unit)p+=40;if(runs[i+5][1]>=4*unit&&runs[i-1][1]>=unit)p+=40;}}
  }
  for(let y=0;y<n;y++){line(m[y]);line(m.map(a=>a[y]));for(let x=0;x<n;x++){dark+=m[y][x];if(x&&y&&m[y][x]===m[y-1][x]&&m[y][x]===m[y][x-1]&&m[y][x]===m[y-1][x-1])p+=3;}}
  return p+10*Math.floor(Math.abs(dark*20-n*n*10)/(n*n));
}
export function encodeQR(text,level='M', options={}){
  if(typeof text!=='string'||!text.length)throw new Error('Введите текст или данные.');
  if(!LEVELS.includes(level))throw new Error('Выберите уровень защиты.');
  const mode=options.mode??(/^[0-9]+$/.test(text)?'numeric':[...text].every(c=>ALPHA.includes(c))?'alpha':'byte');
  if(!Object.prototype.hasOwnProperty.call(MODE,mode)||(mode==='numeric'&&!/^[0-9]+$/.test(text))||(mode==='alpha'&&![...text].every(c=>ALPHA.includes(c))))throw new Error('Текст не подходит этому режиму.');
  let v=options.version??1, end=options.version??20,bits,plan;
  if(!Number.isInteger(v)||v<1||v>20)throw new Error('Неверная версия QR-кода.');
  for(;v<=end;v++){plan=blockPlan(v,level);bits=payload(text,mode,v);if(bits&&bits.length<=8*plan.reduce((s,b)=>s+b.data,0))break;}
  if(v>end)throw new Error('Данные не помещаются. Сократите текст или выберите меньший уровень защиты.');
  const bytes=codewords(bits,plan);let matrix,mask,best=Infinity;
  for(let i=0;i<8;i++){if(options.mask!==undefined&&options.mask!==i)continue;const m=place(v,level,i,bytes),p=penalty(m);if(p<best){best=p;matrix=m;mask=i;}}
  if(!matrix)throw new Error('Неверная маска.');
  return {matrix,version:v,level,mask,mode,size:matrix.length};
}
const wifiEscape=s=>String(s??'').replace(/[\\;,:"\u0000]/g,c=>c==='\0'?'': '\\'+c);
const vEscape=s=>String(s??'').replace(/\\/g,'\\\\').replace(/\r\n|\n|\r/g,'\\n').replace(/([;,])/g,'\\$1');
export function dataText(type,o={}){
  const val=k=>String(o[k]??'');
  if(type==='text'){if(!val('text'))throw new Error('Введите ссылку или текст.');return val('text');}
  if(type==='wifi'){if(!val('ssid'))throw new Error('Введите название сети.');const t=val('security');if(!['WPA','WEP','nopass'].includes(t))throw new Error('Выберите вид защиты.');if(t!=='nopass'&&!val('password'))throw new Error('Введите пароль сети.');return 'WIFI:T:'+t+';S:'+wifiEscape(val('ssid'))+';'+(t==='nopass'?'':'P:'+wifiEscape(val('password'))+';')+(o.hidden?'H:true;':'')+';';}
  if(type==='phone'){const p=val('phone').trim();if(!/^\+?[\d ()-]+$/.test(p)||!/[0-9]/.test(p))throw new Error('Введите номер телефона.');return 'tel:'+p.replace(/[ ()-]/g,'');}
  if(type==='mail'){const e=val('email').trim();if(!/^[^\s@?#&]+@[^\s@?#&]+\.[^\s@?#&]+$/.test(e))throw new Error('Введите адрес почты.');return 'mailto:'+e+(val('subject')?'?subject='+encodeURIComponent(val('subject')):'');}
  if(type==='vcard'){if(!val('name').trim())throw new Error('Введите имя.');return ['BEGIN:VCARD','VERSION:3.0','FN:'+vEscape(val('name')),'N:'+vEscape(val('name'))+';;;;',...(val('phone')?['TEL:'+vEscape(val('phone'))]:[]),...(val('email')?['EMAIL:'+vEscape(val('email'))]:[]),'END:VCARD'].join('\r\n');}
  throw new Error('Выберите вид QR-кода.');
}
export function contrast(hex){
  if(!/^#[0-9a-f]{6}$/i.test(hex))return 0;
  const [r,g,b]=hex.slice(1).match(/../g).map(c=>parseInt(c,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return 1.05/(.05+.2126*r+.7152*g+.0722*b);
}
export const xml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
export function qrSvg(code,color='#000000',caption='',width=512){
  if(contrast(color)<4.5)throw new Error('Выберите более тёмный цвет.');
  const n=code.size+8, h=n+(caption?6:0), d=code.matrix.flatMap((row,y)=>row.map((b,x)=>b?'M'+(x+4)+' '+(y+4)+'h1v1h-1z':'')).join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+Math.round(width*h/n)+'" viewBox="0 0 '+n+' '+h+'" role="img" aria-label="QR-код"><rect width="100%" height="100%" fill="white"/><path fill="'+color+'" shape-rendering="crispEdges" d="'+d+'"/>'+(caption?'<text x="'+n/2+'" y="'+(n+4)+'" text-anchor="middle" font-size="'+Math.min(3.2,(n-2)/(Math.max(1,[...caption].length)*1.15))+'" font-family="sans-serif">'+xml(caption)+'</text>':'')+'</svg>';
}
export function printLayout(count,size,caption=false){
  const dims={1:[1,1],6:[2,3],12:[3,4],24:[4,6]}[count];if(!dims)throw new Error('Выберите 1, 6, 12 или 24 кода.');
  const [cols,rows]=dims,w=186/cols,h=273/rows, side=Math.min(w-6,(h-6)/(1+(caption?6/(size+8):0)));
  if(side/(size+8)<.4)throw new Error('Клетки слишком мелкие. Выберите меньше кодов на листе.');
  return {cols,rows,w,h,side};
}
