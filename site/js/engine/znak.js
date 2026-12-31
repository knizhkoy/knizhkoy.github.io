import {SLOVA,FORMY,ZAIM,INO_TV,OPISKI,PERENOS,FRAZY} from './znak-dannye.js';
export {SLOVA,FORMY,ZAIM,INO_TV};
export const IMYA={razd:'Разделительный мягкий знак',tv:'Разделительный твёрдый знак',myag:'Показатель мягкости',forma:'Мягкий знак для формы слова'};
const lower=s=>s.toLowerCase().replace(/ё/g,'е');
const cons='бвгджзйклмнпрстфхцчшщ', jot='еёюя', hish='жшчщ';
const DICT=new Map();
for(const q of SLOVA)DICT.set(lower(q.slovo),q);
for(const slovo of FORMY)DICT.set(lower(slovo),{slovo,tip:'forma'});
for(const [_,__,slovo] of FRAZY)if(!DICT.has(lower(slovo))) {
  const i=slovo.search(/[ьъ]/),z=slovo[i],next=slovo[i+1]||'';
  DICT.set(lower(slovo),{slovo,tip:z==='ъ'?'tv':next&&('еёюяи'.includes(next)||next==='о'&&ZAIM.includes(slovo))?'razd':'myag'});
}
function znaki(s) {
  const out=[];for(let i=0;i<s.length;i++)if(s[i]==='ь'||s[i]==='ъ')out.push(i);return out;
}
const replace=(s,i,z)=>s.slice(0,i)+z+s.slice(i+1);
function popravka(s){
  if(Object.prototype.hasOwnProperty.call(OPISKI,s))return OPISKI[s];
  const c=new Set();
  for(const i of znaki(s)){
    const x=DICT.get(lower(replace(s,i,s[i]==='ь'?'ъ':'ь')));
    if(x)c.add(x.slovo);
    const y=DICT.get(lower(s.slice(0,i)+s.slice(i+1)));
    if(y)c.add(y.slovo);
  }
  return c.size===1?[...c][0]:null;
}
const predTv=['двух','трёх','четырёх']; // первые части сложных слов проверяются словарём
const prefix=['в','вз','вс','воз','вос','вы','до','за','из','ис','меж','над','на','об','от','пере','по','под','пред','при','про','раз','рас','с','сверх','без','бес'];
function type(s,i,word) {
  const prev=s[i-1]||'',after=s[i+1]||'',sign=s[i];
  const one=znaki(s).length===1;
  if(one&&word)return word.tip;
  if(word?.tip==='tv'&&sign==='ь'&&s.slice(i-1)==='ть')return 'forma';
  if(!prev||!cons.includes(prev))return null;
  if(sign==='ъ')return after&&jot.includes(after)?'tv':null;
  if(after&&'еёюяи'.includes(after))return 'razd';
  if(after==='о'&&ZAIM.includes(s))return 'razd';
  if(s.slice(i-1)==='ться'||hish.includes(prev)&&(!after||after==='с'&&s.slice(i+1)==='ся'))return 'forma';
  if((!after||cons.includes(after))&&!hish.includes(prev)&&prev!=='ц'&&prev!=='й')return 'myag';
  return null;
}
function reason(s,i,tip) {
  const before=s[i-1]||'',after=s[i+1]||'',part=s.slice(0,i);
  if(tip==='tv'){
    if(INO_TV.some(w=>lower(s).startsWith(lower(w))))return 'В этом заимствованном слове пишется ъ. Он разделяет согласный и гласную.';
    if(predTv.includes(part))return 'После части сложного слова на согласную перед '+after+' пишется ъ.';
    if(prefix.includes(part))return 'После приставки '+part+' перед гласной '+after+' пишется ъ.';
    return 'Перед '+after+' стоит разделительный ъ. Он показывает, что согласный и звук [й] произносятся раздельно.';
  }
  if(tip==='razd')return after==='о'?'В этом заимствованном слове разделительный ь пишется перед о.':'Перед '+after+' пишется разделительный ь. После согласного слышится звук [й].';
  if(tip==='forma'){
    if(hish.includes(before))return 'Ь после '+before+' нужен для формы слова, а не для обозначения мягкости.';
    return 'Ь пишется в неопределённой форме глагола.';
  }
  return 'Ь показывает мягкость согласного '+before+'.';
}
export function razobrat(raw){
  if(typeof raw!=='string')return {ok:false,oshibka:'Введите одно русское слово.'};
  let s=raw.trim().toLowerCase().normalize('NFC');
  if(!s)return {ok:false,oshibka:'Введите слово, например семья или подъезд.'};
  if(!/^[а-яё]+$/u.test(s)||s.length>60)return {ok:false,oshibka:'Введите одно русское слово, без пробелов и других знаков.'};
  const original=s,entry0=DICT.get(lower(s));
  let corrected=null;
  if(!entry0){const c=popravka(s);if(c){s=c;corrected=c;}}
  const entry=DICT.get(lower(s));
  if(entry&&entry.slovo!==s&&lower(entry.slovo)===lower(s))s=entry.slovo;
  const known=!!entry,idx=znaki(s);
  if(!idx.length)return {ok:false,oshibka:'В слове нет ни ь, ни ъ. Введите слово с одним из этих знаков.'};
  const signs=idx.map(i=>{const tip=type(s,i,entry);return {i,znak:s[i],tip,nazvanie:tip?IMYA[tip]:'Нужно проверить написание',p:tip?reason(s,i,tip):'В таком месте знак обычно не пишется. Проверьте слово.'};});
  return {ok:true,slovo:s,original,corrected,known,signs,slogi:entry?.slogi??null,
    napominanie:known?'':'Слова нет в нашем списке. Проверьте написание по словарю.'};
}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export {esc};
export function sPropuskom(s) {const i=s.search(/[ьъ]/);return i<0?s:replace(s,i,'_');}
const wrongSign=s=>{const i=s.search(/[ьъ]/);return replace(s,i,s[i]==='ь'?'ъ':'ь');};
const svar=(t,verno,h)=>({t,verno,h});
const opt=(values,right,h)=>values.map(t=>svar(t,t===right,h));
const Q=[];
const add=(mode,pole,vopros,values,right,h,answer)=>Q.push({id:Q.length+1,mode,pole,vopros,v:opt(values,right,h),answer});
for(const w of [...SLOVA.filter(q=>q.tip==='razd').slice(0,24),...SLOVA.filter(q=>q.tip==='tv').slice(0,24)]){
  const z=w.slovo.match(/[ьъ]/)[0];
  add('znak',sPropuskom(w.slovo),'Какой знак пропущен?',['ь','ъ'],z,'Посмотри, где стоит знак.',w.slovo+' – '+reason(w.slovo,w.slovo.indexOf(z),w.tip));
}
for(const w of [...SLOVA.filter(q=>q.tip==='razd').slice(24,44),...SLOVA.filter(q=>q.tip==='myag').slice(0,20)]){
  add('tip',w.slovo,'Что обозначает ь?',['Разделяет звуки','Показывает мягкость'],w.tip==='razd'?'Разделяет звуки':'Показывает мягкость','Произнеси слово и посмотри на букву после ь.',w.slovo+' – '+IMYA[w.tip]+'. '+reason(w.slovo,w.slovo.indexOf('ь'),w.tip));
}
for(const [s,z,w] of FRAZY)add('vstav',s,'Вставь знак.',['ь','ъ'],z,'Прочитай слово вслух.',w+' – '+reason(w,w.search(/[ьъ]/),DICT.get(lower(w))?.tip??type(w,w.search(/[ьъ]/))));
for(const [w,a,b] of PERENOS)add('perenos',w,'Как правильно перенести слово?',[a,b],a,'Не отделяй ь или ъ от буквы перед ним.',a+' – знак остаётся с предыдущей буквой.');
for(const w of [...SLOVA.filter(q=>q.tip==='razd').slice(44,58),...SLOVA.filter(q=>q.tip==='tv').slice(24,38)]){
  const bad=wrongSign(w.slovo);add('oshibka','Два написания','Найди слово с ошибкой.',[w.slovo,bad],bad,'Вспомни, где пишутся ь и ъ.','Правильно: '+w.slovo+'.');
}
export const ZADANIYA=Q;
export const REZHIMY=[['vse','Все задания'],['znak','Выбери ь или ъ'],['tip','Разделительный ь или мягкость'],['vstav','Вставь знак в предложение'],['perenos','Перенос слова'],['oshibka','Найди ошибку']];
function shuffle(a,r){const q=a.slice();for(let i=q.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[q[i],q[j]]=[q[j],q[i]];}return q;}
export function vzyat(mode='vse',n=10,r=Math.random){
 const a=shuffle(Q.filter(q=>mode==='vse'||q.mode===mode),r).slice(0,n).map(q=>({...q,v:shuffle(q.v,r)}));
 if(a.length>1&&a.every(q=>q.v[0].verno===a[0].v[0].verno)){const q=a[Math.floor(r()*a.length)];q.v.reverse();}
 return a;
}
