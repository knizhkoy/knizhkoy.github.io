// Поиск и задания по странам. Данные не покидают браузер.
import {STRANY,REGIONS} from './strany-dannye.js';
export {STRANY,REGIONS};
export const SOSEDI = ['NO','FI','EE','LV','LT','PL','BY','UA','GE','AZ','KZ','CN','MN','KP','US','JP'].map((kod,i)=>({strana:STRANY.find(x=>x.kod===kod),vid:i<14?'сухопутная':'только морская'}));
export const norm = s=>String(s??'').normalize('NFD').toLowerCase().replace(/ё/g,'е').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zа-я0-9]/g,'');
export function rasstoyanie(a,b){
 a=norm(a);b=norm(b);const d=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i===0?j:j===0?i:0));
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
  d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
 }return d[a.length][b.length];
}
const oldNames={
 GB:['Англия','Шотландия','Уэльс','Северная Ирландия'],GQ:['Малабо','Ояла'],ID:['Нусантара'],KZ:['Нур-Султан','Алма-Ата','Алматы'],MM:['Янгон','Рангун'],BI:['Бужумбура'],
 BJ:['Котону'],CI:['Абиджан'],NL:['Гаага'],MY:['Путраджая'],PS:['Рамалла','Иерусалим'],YE:['Аден'],TZ:['Дар-эс-Салам'],ME:['Цетине']
};
const score=(q,v)=>{
 const s=norm(v);if(q===s)return 0;if(q.length<2||!s)return Infinity;
 if(s.startsWith(q))return 10+(s.length-q.length)/100;
 if(q.length>=3&&s.includes(q))return 20+(s.length-q.length)/100;
 if(q.length<4)return Infinity;
 const d=rasstoyanie(q,s),max=q.length<7?1:2;
 return d<=max?30+d+Math.abs(q.length-s.length)/100:Infinity;
};
export function poisk(tekst,vid='vse',limit=8){
 const q=norm(tekst);if(!q)return [];
 if(q.length>100)return [];
 const res=[];
 for(const s of STRANY){
  const a=vid==='stolica'?[]:[s.nazvanie,s.oksm,s.oksmOriginal,...s.poisk,s.kod];
  const b=vid==='strana'?[]:[...s.stolicy,...s.stolicaVarianty];
  const c=vid==='strana'?[]:oldNames[s.kod]||[];
  const sa=Math.min(...a.map(x=>score(q,x))),sb=Math.min(...b.map(x=>score(q,x))),sc=Math.min(...c.map(x=>score(q,x)+.2));
  let best=Math.min(sa,sb,sc);if(Number.isFinite(best))res.push({strana:s,tip:best===sa?'strana':best===sb?'stolica':'osoboe',score:best});
 }
 res.sort((a,b)=>a.score-b.score||a.strana.nazvanie.localeCompare(b.strana.nazvanie,'ru'));
 const exact=res.filter(x=>x.score<1);return (exact.length?exact:res).slice(0,limit);
}
export function vybor(region='vse',uroven='vse',train=false){
 return STRANY.filter(q=>(region==='vse'||q.region===region)&&(uroven==='vse'||Number(uroven)===1&&q.uroven===1)&&(train?q.trenirovka:true));
}
export function sortStrany(a){return [...a].sort((x,y)=>x.nazvanie.localeCompare(y.nazvanie,'ru'))}
export function rndPosev(seed=1){let x=Number(seed)>>>0;return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296;};}
export function mesh(a,rnd=Math.random){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
export function vopros(s,dir='strana',rnd=Math.random){
 if(!s.trenirovka)throw Error('Для этой страны нужен отдельный разбор.');
 const reverse=dir==='stolica';
 const cap=s.stolicy[0];
 const right=reverse?s.nazvanie:cap;
 const same=STRANY.filter(q=>q.kod!==s.kod&&q.trenirovka&&q.region===s.region);
 const other=STRANY.filter(q=>q.kod!==s.kod&&q.trenirovka&&q.region!==s.region);
 const candidates=[...mesh(same,rnd),...mesh(other,rnd)].map(q=>reverse?q.nazvanie:q.stolicy[0]);
 const wrong=[...new Set(candidates.filter(v=>norm(v)!==norm(right)))].slice(0,3);
 const special={CH:'Какой город выполняет функции столицы?',NL:'Как называется официальная столица?',NR:'В каком округе работают правительственные учреждения?',ZA:'Как называется административная столица?',SZ:'Как называется административная столица?',BO:'Как называется конституционная столица?',LK:'Где находится парламент?',GQ:'Как называется столица с января 2026 года?'};
 const prompt=reverse?'С какой страной связан этот город?':special[s.kod]||'Как называется столица?';
 return {kod:s.kod,dir,uslovie:reverse?cap:s.nazvanie,vopros:prompt,otvet:right,varianty:mesh([right,...wrong],rnd),poyasnenie:s.prim||s.nazvanie+' – '+cap+'.'};
}
export function zadaniya({region='vse',uroven='vse',dir='strana',kolichestvo=10}={},rnd=Math.random){
 if(!Number.isInteger(kolichestvo)||kolichestvo<1||kolichestvo>195)throw Error('Выберите количество заданий.');
 return mesh(vybor(region,uroven,true),rnd).slice(0,kolichestvo).map(s=>vopros(s,dir==='mix'?(rnd()<.5?'strana':'stolica'):dir,rnd));
}
