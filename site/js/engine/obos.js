// Школьные правила согласованных определений, без конструкций со сказуемым.
import {PREDLOZHENIYA} from './obos-slova.js';
export const PRAVILA={
 after:'Распространённое согласованное определение после определяемого существительного обособляется.',
 before:'Согласованное определение перед существительным без добавочного обстоятельственного значения не обособляется.',
 pronoun:'Определение при личном местоимении обособляется.',
 two:'Два одиночных согласованных определения после существительного обособляются, если перед ним уже есть определение.',
 cause:'Согласованное определение перед существительным с добавочным значением причины обособляется.',
 apart:'Определение, отделённое от определяемого слова другими членами предложения, обособляется.',
 unagreed:'Несогласованное определение при личном местоимении или собственном имени обособляется, если оно добавляет отдельное пояснение.',
 unagreed0:'Несогласованное определение при существительном, называющее его признак и тесно связанное с ним, не обособляется.',
 single:'Одиночное согласованное определение перед существительным не обособляется.'
};
export const DA='Обособляем',NET='Не обособляем';
export function pomoshch({slovo='sush',mesto='posle',vid='raspr',uslovie='net'}={}){
 if(!['sush','mestoim'].includes(slovo)||!['do','posle'].includes(mesto)||!['raspr','odno','dva'].includes(vid)||!['net','prichina','otdeleno','utochnenie','pered','tesno'].includes(uslovie))return {ok:false,otvet:'Выберите один ответ в каждой строке.'};
 const r=(da,pravilo,primer,tip)=>({ok:true,da,otvet:da?DA:NET,pravilo,primer,tip});
 if(slovo==='mestoim')return r(true,PRAVILA.pronoun,'Он, уставший после тренировки, отдохнул.','pronoun');
 if(uslovie==='otdeleno')return r(true,PRAVILA.apart,'Укрытая снегом, блестела на солнце крыша.','apart');
 if(uslovie==='prichina')return r(true,'Определение с добавочным значением причины обособляется.',mesto==='do'?'Уставшая после дороги, Лена сразу уснула.':'Лена, уставшая после дороги, сразу уснула.','cause');
 if(mesto==='do')return r(false,PRAVILA.before,vid==='raspr'?'Усыпанная снегом тропинка вела к дому.':vid==='dva'?'Тихий и светлый зал был пуст.':'Маленький котёнок уснул.','before');
 if(uslovie==='tesno')return r(false,'Определение, тесно связанное с существительным и необходимое для смысла, не обособляется.','Нужна ткань плотная.','single');
 if(vid==='raspr')return r(true,PRAVILA.after,'Тропинка, усыпанная снегом, вела к дому.','after');
 if(uslovie==='utochnenie')return r(true,'Одиночное определение с добавочным пояснением обособляется.','Коля, радостный, прибежал домой.','two');
 if(vid==='dva'&&uslovie==='pered')return r(true,PRAVILA.two,'Старый сад, тихий и тенистый, манил прохладой.','two');
 return {ok:true,da:null,otvet:'Нужен смысл предложения',pravilo:'Одиночное или несколько одиночных определений после существительного могут обособляться. Если они добавляют отдельное пояснение, ставим запятые; если тесно связаны со словом, запятых нет.',primer:'Нужна ткань плотная. Сравните: старый сад, тихий и тенистый, манил прохладой.',tip:'context'};
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export function razobrat(row){
 const [tip,text,opred]=row;const slov=text.split(' ').map(w=>w.replace(/,/g,''));
 const zap=[];text.split(' ').forEach((w,i)=>{if(w.endsWith(','))zap.push(i+1);});
 const ch=opred.split(' ').map(w=>w.replace(/,/g,''));
 const start=slov.findIndex((_,i)=>ch.every((v,j)=>v===slov[i+j]?.replace(/[.!?]$/,'')));
 if(start<0)throw new Error('Нет выделенного определения: '+text+' | '+opred);
 const end=start+ch.length;
 const boundaries=[start,end].filter(n=>n>0&&n<slov.length);
 const obos=boundaries.some(x=>zap.includes(x));
 return {tip,text,opred,slov,zap,start,end,obos,nesog:tip.startsWith('unagreed'),pravilo:PRAVILA[tip]};
}
export const BANK=PREDLOZHENIYA.map(razobrat);
export function proverit(r,zap){
 const a=[...new Set(zap)].sort((x,y)=>x-y),b=r.zap;
 return {verno:a.length===b.length&&a.every((v,i)=>v===b[i]),lishnie:a.filter(n=>!b.includes(n)),propuski:b.filter(n=>!a.includes(n)),text:r.text,pravilo:r.pravilo};
}
export function bezZap(r,mark=false){
 return r.slov.map((w,i)=>(mark&&i===r.start?'<b>':'')+esc(w)+(mark&&i+1===r.end?'</b>':'')).join(' ');
}
const sZap=(r,z)=>r.slov.map((w,i)=>w+(z.includes(i+1)?',':'')).join(' ');
export function nomera(r){
 const possible=Array.from({length:r.slov.length-1},(_,i)=>i+1);
 const gaps=[...new Set([...r.zap,...possible.filter(x=>!r.zap.includes(x)).sort((a,b)=>Math.abs(a-r.start)-Math.abs(b-r.start)).slice(0,Math.max(0,4-r.zap.length))])].sort((a,b)=>a-b);
 const n=r.zap.map(x=>gaps.indexOf(x)+1);
 return {pole:r.slov.map((w,i)=>esc(w)+(gaps.includes(i+1)?' ('+(gaps.indexOf(i+1)+1)+')':'')).join(' '),n,gaps};
}
function varianti(q){
 const r=q.r,vid=q.vid;let pole,vopros,answer,vals;
 if(vid==='nuzhno'){pole=bezZap(r,true);vopros='Нужно ли обособить выделенное определение?';answer=r.obos?'Да':'Нет';vals=['Да','Нет'];}
 else if(vid==='skolko'){pole=bezZap(r,true);vopros='Сколько запятых нужно в предложении?';answer=String(r.zap.length);vals=['0','1','2','3'];}
 else if(vid==='nomera'){
  const z=nomera(r);pole=z.pole;vopros='На месте каких цифр нужны запятые?';answer=z.n.join(', ')||'Нигде';
  const d=['Нигде',...z.gaps.map((_,i)=>String(i+1)),z.gaps.map((_,i)=>i+1).join(', '),'1, 2','2, 3','1, 3','1, 4','2, 4','3, 4'];
  vals=[answer,...new Set(d.filter(v=>v!==answer&&v.split(', ').every(s=>s==='Нигде'||Number(s)<=z.gaps.length)))].slice(0,4);
 }else if(vid==='soglas'){pole=bezZap(r,true);vopros='Какое определение выделено?';answer=r.nesog?'Несогласованное':'Согласованное';vals=['Согласованное','Несогласованное'];}
 else{pole='Найдите ошибку.';vopros='В каком предложении ошибка в запятых?';const z=r.zap.length?r.zap.slice(1):[r.start||r.end];answer=sZap(r,z);vals=[r.text,answer];}
 return {pole,vopros,v:vals.map(t=>({t:esc(t),verno:t===answer,h:r.pravilo}))};
}
export const UPR=BANK.map((r,i)=>({id:i,r,vid:['nuzhno','skolko','nomera','soglas','oshibka'][i%5]}));
export function voprosy(k=15,random=Math.random){
 const a=UPR.slice();for(let j=a.length-1;j>0;j--){const i=Math.floor(random()*(j+1));[a[i],a[j]]=[a[j],a[i]];}
 return a.slice(0,k).map(q=>{const s=varianti(q);for(let j=s.v.length-1;j>0;j--){const i=Math.floor(random()*(j+1));[s.v[i],s.v[j]]=[s.v[j],s.v[i]];}return {...q,s};});
}
export const shag=({q,k})=>k?null:q.s||varianti(q);
export const ZAPYATYE=[0,1,2,3,4,5,6,7,11,12,13,19].map(i=>BANK[i]);
