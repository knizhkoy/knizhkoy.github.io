// Листы А4 для неправильных глаголов. IPA использует Liberation Serif.
import {vybrat,formy,skupina} from './glagoly.js';
import {shirina} from './shirina.js';
import {vSvg} from './list.js';
const C='#222222',G='#777777',RED='#c2185b',YELLOW='#fff3c9',W=210,H=297;
const rd=n=>Math.round(n*1000)/1000;
const tx=(t,x,y,size=5,c=C,b=false,ipa=false)=>({t:String(t),x:rd(x),y:rd(y),size:rd(size),c,sleva:true,zhirno:b,...(ipa?{ipa:true}:{})});
const mid=(t,x,y,size=5,c=C,ipa=false)=>({t:String(t),x:rd(x),y:rd(y),size:rd(size),c,...(ipa?{ipa:true}:{})});
const l=(x,y,X,Y,c=G,lw=.25)=>({d:'M'+rd(x)+' '+rd(y)+'L'+rd(X)+' '+rd(Y),m:[0,0,1],stroke:c,lw});
const box=(x,y,w,h,fill,stroke=G,lw=.25)=>({d:'M'+rd(x)+' '+rd(y)+'h'+rd(w)+'v'+rd(h)+'h-'+rd(w)+'Z',m:[0,0,1],...(fill?{fill}:{}),stroke,lw});
const esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
// Метрики знаков IPA взяты из LiberationSerif-Regular.ttf (unitsPerEm).
const IPAM={"a": 0.44385, "b": 0.5, "d": 0.5, "e": 0.44385, "f": 0.33301, "h": 0.5, "i": 0.27783, "j": 0.27783, "k": 0.5, "l": 0.27783, "m": 0.77783, "n": 0.5, "o": 0.5, "p": 0.5, "r": 0.33301, "s": 0.38916, "t": 0.27783, "u": 0.5, "v": 0.5, "w": 0.72217, "z": 0.44385, "æ": 0.66699, "ð": 0.5, "ŋ": 0.49463, "ɑ": 0.52295, "ɒ": 0.52295, "ɔ": 0.44385, "ə": 0.44385, "ɚ": 0.62695, "ɜ": 0.41992, "ɝ": 0.58789, "ɡ": 0.5, "ɪ": 0.27783, "ʃ": 0.33301, "ʊ": 0.54883, "ʌ": 0.5, "ˈ": 0.33301, "ˌ": 0.33301, "ː": 0.27783, "θ": 0.479, " ": 0.25, "/": 0.27783};
const ipaWidth=(s,z)=>Array.from(s).reduce((a,x)=>a+(IPAM[x]??.6),0)*z;
export function svgGlagolyParts(p){return p.map(q=>q.ipa?'<text x="'+q.x+'" y="'+q.y+'" font-size="'+q.size+'" style="font-family:GlagIPA, Liberation Serif, Times New Roman, serif;font-weight:400;text-anchor:'+(q.sleva?'start':'middle')+';fill:'+(q.c||C)+'">'+esc(q.t)+'</text>':vSvg([q])).join('');}
const flag=a=>a==='us'?'AmE':'BrE';
const formsText=a=>a.map(x=>x.word).join(' / ');
const ipaText=a=>a.map(x=>'/'+x.ipa+'/').join(' ');
const title=(t,s)=>[mid(t,105,18,Math.min(8.2,8.2*186/shirina(t,8.2,true))),tx(s,105-shirina(s,4.6)/2,26,4.6,G)];
const page=p=>{Object.defineProperties(p,{width:{value:W},height:{value:H}});return p;};
const foot=()=>tx('книжкой.рф',171,285,3.4,G);
const wrap=(s,w,z,b=false)=>{let r=[],t='';for(const x of s.split(' ')){if(!x)continue;const q=t?t+' '+x:x;if(t&&shirina(q,z,b)>w){r.push(t);t=x;}else t=q;}if(t)r.push(t);return r;};
const cellText=(p,s,x,y,w,size=5.1,c=C,b=false)=>{const z=Math.min(size,w/shirina(s,1,b));if(z>=4.4)p.push(tx(s,x,y,z,c,b));else{const rows=wrap(s,w,4.4,b);if(rows.length>2||rows.some(q=>shirina(q,4.4,b)>w))throw Error('Слишком длинная строка '+s);rows.forEach((q,i)=>p.push(tx(q,x,y+(i-.5)*4.7,4.4,c,b)));}};
const color=(bw)=>bw?'#efefef':YELLOW;
function header(p,cols,xs,w,y,h,bw){
 p.push(box(xs[0],y,w.reduce((s,n)=>s+n,0),h,color(bw)));
 cols.forEach((s,i)=>{cellText(p,s,xs[i]+2,y+h*.68,w[i]-4,4.9,C,true);if(i)p.push(l(xs[i],y,xs[i],y+h));});
}
function fullTable(data,accent,bw,label,showIpa,groupMode=false){
 const cols=groupMode?['Гр.','V1 / Infinitive','V2 / Past Simple','V3 / Participle','Перевод']:['V1 / Infinitive','V2 / Past Simple','V3 / Participle','Перевод'];
 const ws=groupMode?[14,40,43,43,46]:[43,46,46,51],xs=ws.reduce((a,w,i)=>i?[...a,a[i-1]+ws[i-1]]:[12],[]);
 const per=showIpa?15:groupMode?20:30;
 const pages=[];
 for(let j=0;j<data.length;j+=per){
  const part=data.slice(j,j+per),total=data.length,subtitle=flag(accent)+' · '+(j+1)+'–'+(j+part.length)+' из '+total+(showIpa?' · с транскрипцией':' · без транскрипции');
  const p=title(label,subtitle),y0=31,hh=10;
  header(p,cols,xs,ws,y0,hh,bw);
  const h=(278-(y0+hh))/part.length;
  part.forEach((v,i)=>{
   const y=y0+hh+i*h,f=formy(v,accent),off=groupMode?1:0;
   p.push(box(12,y,186,h,groupMode&&i%2===0?bw?'#f5f5f5':'#fff9e5':'#fff','#aaa',.2));
   for(let k=1;k<ws.length;k++)p.push(l(xs[k],y,xs[k],y+h,'#aaa',.2));
   if(groupMode)cellText(p,skupina(v,accent),xs[0]+2,y+h*.57,ws[0]-4,4.8,C,true);
   for(let k=0;k<3;k++){
    const word=formsText(f[k]); const x=xs[k+off]+2,w=ws[k+off]-4;
    if(showIpa){
     cellText(p,word,x,y+h*.35,w,6.0,C,true);
     const ipa=ipaText(f[k]),z=Math.min(4.8,w/ipaWidth(ipa,1));
     if(z<4.4)throw Error('IPA слишком длинная: '+ipa);
     p.push(tx(ipa,x,y+h*.76,z,G,false,true));
    }else cellText(p,word,x,y+h*.61,w,5.2,C,true);
   }
   cellText(p,v.translation,xs[3+off]+2,y+h*.58,ws[3+off]-4,5.0);
  });
  pages.push(page(p));
 }
 return pages;
}
function cards(data,accent,bw){
 const pages=[];
 for(let j=0;j<data.length;j+=8){
  const part=data.slice(j,j+8),front=title('Карточки неправильных глаголов','Лицо · '+flag(accent)+' · двусторонняя печать, переворот по длинному краю'),back=title('Карточки неправильных глаголов','Оборот · перевод · двусторонняя печать, переворот по длинному краю');
  const w=93,h=60,x0=12,y0=33;
  for(let i=0;i<8;i++){
   const v=part[i],x=x0+(i%2)*w,xb=x0+(1-i%2)*w,y=y0+Math.floor(i/2)*h;
   front.push(box(x,y,w,h,bw?'#fff':'#fffdf4'));
   back.push(box(xb,y,w,h,bw?'#fff':'#fffdf4'));
   if(!v)continue;
   const forms=formy(v,accent);
   front.push(tx((j+i+1)+')',x+3,y+6,4.5,G,true));
   back.push(tx((j+i+1)+')',xb+3,y+6,4.5,G,true));
   forms.forEach((a,k)=>{const yy=y+13+k*15.5;front.push(tx(['V1','V2','V3'][k],x+4,yy,4.6,G,true));cellText(front,formsText(a),x+14,yy,75,6.8,C,true);const ipa=ipaText(a),z=Math.min(5.0,75/ipaWidth(ipa,1));if(z<4.4)throw Error('Длинная IPA');front.push(tx(ipa,x+14,yy+6,z,G,false,true));});
   const rr=wrap(v.translation,w-12,8.4,true);
   rr.forEach((s,k)=>back.push(mid(s,xb+w/2,y+31+(k-(rr.length-1)/2)*10,8.4)));
  }
  pages.push(page(front),page(back));
 }
 return pages;
}
function blanks(data,accent,bw,answer=false,offset=0){
 const per=15,ws=[50,45,45,46],xs=[12,62,107,152],pages=[];
 for(let j=0;j<data.length;j+=per){
  const q=data.slice(j,j+per),p=title(answer?'Ответы: впиши формы':'Впиши вторую и третью формы',flag(accent)+' · задания '+(offset+j+1)+'–'+(offset+j+q.length));
  p.push(tx('Имя:',12,35,4.6),l(24,36,116,36),tx('Дата:',124,35,4.6),l(137,36,198,36));
  header(p,['V1 / Infinitive','V2 / Past Simple','V3 / Participle','Перевод'],xs,ws,40,10,bw);
  const h=228/q.length;
  q.forEach((v,i)=>{
   const y=50+i*h,f=formy(v,accent);
   p.push(box(12,y,186,h,'#fff','#aaa',.24));
   for(let k=1;k<4;k++)p.push(l(xs[k],y,xs[k],y+h,'#aaa',.24));
   p.push(tx((offset+j+i+1)+')',xs[0]+2,y+h*.6,5.8,C,true));
   cellText(p,v.base,xs[0]+15,y+h*.6,ws[0]-17,5.8,C,true);
   for(let k=1;k<3;k++){if(answer)cellText(p,formsText(f[k]),xs[k]+2,y+h*.60,ws[k]-4,5.7,RED,true);else p.push(l(xs[k]+3,y+h-3,xs[k]+ws[k]-3,y+h-3,G,.22));}
   cellText(p,v.translation,xs[3]+2,y+h*.59,ws[3]-4,4.9);
  });
  pages.push(page(p));
 }
 return pages;
}
export function listyGlagoly(o={}){
 const tip=o.tip||'table',accent=o.accent==='us'?'us':'uk',bw=!!(o.chb||o.bw),level=Number(o.level??30);
 let data=o.verbs??vybrat({level,group:o.group||'',accent});
 if(!Array.isArray(data)||!data.length||data.length>200)throw Error('Нет глаголов для печати по этим условиям.');
 if(Number.isInteger(o.start)&&o.start>=0)data=data.slice(o.start);
 if(Number.isInteger(o.kolichestvo)&&o.kolichestvo>0)data=data.slice(0,o.kolichestvo);
 if(!data.length)throw Error('Нет глаголов для печати по этим условиям.');
 if(tip==='group')data=[...data].sort((a,b)=>skupina(a,accent).localeCompare(skupina(b,accent))||a.base.localeCompare(b.base));
 if(tip==='cards')return cards(data,accent,bw);
 if(tip==='blank'){const p=blanks(data,accent,bw,false,o.start||0);return o.otvety===false?p:[...p,...blanks(data,accent,bw,true,o.start||0)];}
 if(!['table','group'].includes(tip))throw Error('Выберите вид листа.');
 return fullTable(data,accent,bw,tip==='group'?'Глаголы по группам':'Неправильные глаголы',o.ipa??(level===30&&tip==='table'),tip==='group');
}
