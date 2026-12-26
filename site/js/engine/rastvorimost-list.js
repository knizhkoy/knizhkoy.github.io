// Листы A4 альбомно, совместимые с list.js: массив частей, width/height в мм.
// tip: table | small | blank | tasks; chb: монохромный; otvety: отдельные ответы.
// kolvo: количество упражнений; zadaniya: необязательный набор из тренажёра.
import {CATIONS,ANIONS,RAW_MATRIX,COMPARISON} from './rastvorimost-dannye.js';
import {ionLabel,pokFont,trenirovka,poFormule} from './rastvorimost.js';
const W=297,H=210,T='#222222',S='#555555';
const n=x=>+x.toFixed(3);
const txt=(t,x,y,size=4,b=false,center=false,c=T)=>({t:String(t),x:n(x),y:n(y),size:n(size),c,sleva:!center,zhirno:b});
const rect=(x,y,w,h,fill='#ffffff')=>({d:'M'+n(x)+' '+n(y)+'h'+n(w)+'v'+n(h)+'h-'+n(w)+'Z',m:[0,0,1],stroke:'#444444',lw:.26,fill});
const line=(x,y,w)=>({d:'M'+n(x)+' '+n(y)+'h'+n(w),m:[0,0,1],stroke:'#666666',lw:.3});
const fills={'Р':'#d8efdb','Р*':'#d8efdb','М':'#fff0bd','Н':'#eed6d6','–':'#e9e9e9','?':'#e9e9e9'};
const shrink=(s,w,size)=>Math.min(size,w/(String(s).length*.62));
const title=(parts,t,sub)=>{const p=[txt(t,W/2,19.6,6,true,true),txt(sub,W/2,26.1,shrink(sub,269,3.4),false,true,S),...parts];Object.defineProperties(p,{width:{value:W},height:{value:H}});return p;};
const smallC=['H','Li','Na','K','NH4','Mg','Ca','Ba','Al','Fe2','Fe3','Cu'];
const smallA=['OH','Cl','S','SO3','SO4','NO3','CO3','PO4','SiO3','CH3COO'];
function table(small,blank,bw){
 const cs=(small?smallC.map(id=>CATIONS.find(x=>x.id===id)):CATIONS),as=(small?smallA.map(id=>ANIONS.find(x=>x.id===id)):ANIONS);
 const p=[],baseX=12,baseY=30,headW=small?34:28,headH=small?12:6.1,rowH=small?14:6.1,w=(273-headW)/cs.length;
 p.push(rect(baseX,baseY,headW,headH),txt('Анион / катион',baseX+headW/2,baseY+headH*.69,shrink('Анион / катион',headW-2,small?3.8:3.0),true,true));
 cs.forEach((c,j)=>{const x=baseX+headW+j*w;const t=ionLabel(c);p.push(rect(x,baseY,w,headH),txt(t,x+w/2,baseY+headH*.70,shrink(t,w-1.4,small?5:3.3),true,true));});
 as.forEach((a,i)=>{const yy=baseY+headH+i*rowH;
  p.push(rect(baseX,yy,headW,rowH),txt(ionLabel(a),baseX+headW/2,yy+rowH*.70,small?5:3.3,true,true));
  cs.forEach((c,j)=>{const xx=baseX+headW+j*w,v=RAW_MATRIX[ANIONS.indexOf(a)][CATIONS.indexOf(c)];
   p.push(rect(xx,yy,w,rowH,bw||blank?'#ffffff':fills[v]));
   if(!blank)p.push(txt(v,xx+w/2,yy+rowH*.70,small?6.2:3.8,true,true));
  });
 });
 p.push(txt('Р – растворимо; М – малорастворимо; Н – практически нерастворимо; – – не выделяется или не существует.',12,193,shrink('Р – растворимо; М – малорастворимо; Н – практически нерастворимо; – – не выделяется или не существует.',270,3),false,false,S),
 txt('Р* – в растворе есть, выделить нельзя; ? – нет достоверных данных; H⁺ / OH⁻ – вода. ФИПИ 2027, 20 °C.',12,197,3,false,false,S));
 return title(p,blank?'Таблица растворимости: заполни клетки':small?'Растворимость: 12 катионов, 10 анионов':'Таблица растворимости: 20 катионов, 25 анионов','Школьная справочная таблица ФИПИ 2027; отметки при 20 °C');
}
function tasks(q,answers){
 const pages=[];
 for(let j=0;j<q.length;j+=18){
  const v=q.slice(j,j+18),p=[];
  v.forEach((r,i)=>{const x=12+(i>=9?139:0),y=35+(i%9)*17.8,t=pokFont(r.formula);p.push(txt((j+i+1)+')',x,y,5.1,true),txt(t,x+16,y,shrink(t,43,5.2),true),txt('Отметка:',x+64,y,4),line(x+89,y+1,36),txt('Объяснение:',x,y+8.2,4,false,false,S),line(x+34,y+9,91));});
  pages.push(title(p,'Растворяется ли вещество?','Запиши Р, М или Н. Объясни выбор по таблице.'));
 }
 if(answers)for(let j=0;j<q.length;j+=18){
  const v=q.slice(j,j+18),p=[];
  v.forEach((r,i)=>{const x=12+(i>=9?139:0),y=35+(i%9)*17.8,z=poFormule(r.formula);p.push(txt((j+i+1)+')',x,y,5.1,true),txt(pokFont(z.formula)+' = '+z.value,x+16,y,4.8,true),txt(z.name,x,y+7.4,shrink(z.name,128,3.5),false,false,S));});
  pages.push(title(p,'Ответы к заданиям','Сверь обозначение и найди соответствующую клетку.'));
 }
 return pages;
}
export function listyRastvorimost(o={}){
 const t=o.tip||'table',bw=!!(o.chb||o.bw),ans=o.otvety!==false;
 if(t==='table')return [table(false,false,bw)];
 if(t==='small')return [table(true,false,bw)];
 if(t==='blank')return ans?[table(true,true,true),table(true,false,true)]:[table(true,true,true)];
 if(t==='blank-full')return ans?[table(false,true,true),table(false,false,true)]:[table(false,true,true)];
 if(t==='tasks'){const q=o.zadaniya??trenirovka(o.kolvo??18,o.rnd??Math.random);if(!Array.isArray(q)||!q.length||q.length>100)throw new Error('Нужно от 1 до 100 заданий.');return tasks(q,ans);}
 throw new Error('Выберите вид листа.');
}

// Готовая альбомная серия. Размер матрицы постоянен: все 500 клеток ФИПИ.
import {obmen} from './rastvorimost.js';
import {shirina} from './shirina.js';
export const ACTIVITY='Li Rb K Ba Sr Ca Na Mg Al Mn Zn Cr Fe Cd Co Ni Sn Pb (H₂) Cu Hg Ag Pt Au';
const center=(t,x,y,size,b=true,c=T)=>txt(t,x,y,size,b,true,c);
const fitIon=(t,w,size)=>Math.min(size,size*(w-1.05)/shirina(t,size,true));
function readyPage(parts){Object.defineProperties(parts,{width:{value:W},height:{value:H}});return parts;}
export function tableA4({chb=false,pusto=false,otvet=false}={}){
 const p=[],x0=12,y0=24,head=30,cw=(273-head)/CATIONS.length,rh=5.52;
 p.push(center(pusto?'Заполни таблицу растворимости':otvet?'Ответы: таблица растворимости':'Таблица растворимости',W/2,17.2,8));
 p.push(rect(x0,y0,head,rh,'#ffffff'),center('Анионы / катионы',x0+head/2,y0+3.95,3.25));
 CATIONS.forEach((c,j)=>{const x=x0+head+j*cw,t=ionLabel(c);p.push(rect(x,y0,cw,rh),center(t,x+cw/2,y0+3.95,fitIon(t,cw,4.4)));});
 ANIONS.forEach((a,i)=>{
   const y=y0+(i+1)*rh,t=ionLabel(a);p.push(rect(x0,y,head,rh),center(t,x0+head/2,y+3.95,fitIon(t,head,4.4)));
   CATIONS.forEach((c,j)=>{const x=x0+head+j*cw,v=RAW_MATRIX[i][j];p.push(rect(x,y,cw,rh,pusto||chb||otvet?'#fff':fills[v]));if(!pusto)p.push(center(v,x+cw/2,y+3.95,4.4,true,otvet?'#c2185b':T));});
 });
 p.push(txt('Р – растворимо; М – малорастворимо; Н – практически нерастворимо; прочерк – не выделяется или не существует.',12,174,3.9,false,false,S));
 p.push(txt('Р* – есть в растворе, не выделяется; H⁺ + OH⁻ → H₂O (особый случай). Таблица ФИПИ 2027.',12,180,3.9,false,false,S));
 p.push(center('Ряд напряжений металлов в водных растворах',W/2,188,4.5));
 p.push(center(ACTIVITY,W/2,195,5.1,true));
 return readyPage(p);
}
export const PRECIPITATE_PAIRS=[
 ['BaCl2','Na2SO4'],['NaCl','KNO3'],['AgNO3','NaCl'],['CaCl2','Na2CO3'],
 ['CuSO4','KOH'],['Na2CO3','KCl'],['FeCl3','NaOH'],['K2SO4','NaNO3'],
 ['Na2S','CuCl2'],['NaBr','AgNO3'],['K3PO4','NaCl'],['AgNO3','KI'],
 ['NaNO3','KBr'],['Na2SO4','KCl'],['Ba(NO3)2','NaCl'],['Na2SO4','KNO3']];
export function precipitateTasks(otvet=false){
 const p=[center(otvet?'Ответы: выпадет ли осадок?':'Выпадет ли осадок?',W/2,17.2,8),
 center(otvet?'Сверь вывод и формулу осадка.':'Для школьной задачи: смешивают два раствора. Запиши формулу осадка или «нет».',W/2,25,4.6,false,S)];
 PRECIPITATE_PAIRS.forEach((pair,i)=>{
   const x=12+(i%2)*139,y=32+Math.floor(i/2)*20.4,w=134,r=obmen(...pair);
   p.push(rect(x,y,w,18.5,'#ffffff'),txt(String(i+1)+')',x+4,y+7.4,5.1,true),txt(pair.map(pokFont).join(' + '),x+19,y+7.4,6.0,true));
   if(otvet)p.push(txt(r.precipitates.length?'Осадок: '+pokFont(r.precipitates[0].formula):'Нет осадка.',x+19,y+15.6,5.3,true,false,'#c2185b'));
   else p.push(line(x+19,y+15,w-24));
 });
 return readyPage(p);
}
