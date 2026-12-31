import {AZ,TAB} from './translit-slova.js';
export {AZ,TAB,IMENA,LEVELS} from './translit-slova.js';
const limit=s=>{s=String(s).normalize('NFC');if(s.length>20000)throw Error('Введите не больше 20 000 знаков.');return s;};
const isUpper=c=>c!==c.toLowerCase();
function caseOf(t,c,whole){return !isUpper(c)?t:whole?t.toUpperCase():t.charAt(0).toUpperCase()+t.slice(1);}
const b=String.fromCharCode(96);
export function translit(s,mode='obychn'){
 s=limit(s);const tab=TAB[mode];if(!tab)throw Error('Выберите правила.');
 const a=s.replace(/[а-яё]+/giu,word=>{const all=word===word.toUpperCase();return Array.from(word,(c,i)=>{const k=AZ.indexOf(c.toLowerCase());let t=tab[k];if(mode==='gost'&&c.toLowerCase()==='ц'&&/[иеёыйюя]/i.test(word[i+1]||''))t='c';return caseOf(t,c,all);}).join('');});
 return mode==='url'?a.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,''):a;
}
const common={shch:'щ',sch:'щ',shh:'щ',zh:'ж',sh:'ш',ch:'ч',kh:'х',ts:'ц',cz:'ц',ya:'я',yu:'ю',yo:'ё',a:'а',b:'б',v:'в',g:'г',d:'д',e:'е',z:'з',i:'и',j:'й',k:'к',l:'л',m:'м',n:'н',o:'о',p:'п',r:'р',s:'с',t:'т',u:'у',f:'ф',h:'х',x:'х',c:'ц',y:'ы',[b+b]:'ъ',[b]:'ь'};
export function obratno(s,mode='obychn'){
 s=limit(s);if(!TAB[mode])throw Error('Выберите правила.');
 const table={...common};
 if(mode==='gost')Object.assign(table,{['y'+b]:'ы',['e'+b]:'э',yo:'ё',j:'й',x:'х'});
 if(mode==='pas')Object.assign(table,{iu:'ю',ia:'я'});
 const keys=Object.keys(table).sort((a,b)=>b.length-a.length);
 return s.replace(/[a-z`]+/gi,word=>{
  let out='',i=0;const all=word===word.toUpperCase(),lower=word.toLowerCase();
  while(i<word.length){const k=keys.find(x=>lower.startsWith(x,i));if(!k){out+=word[i++];continue;}out+=caseOf(table[k],word[i],all);i+=k.length;}return out;
 });
}
export function pasport(s){
 s=limit(s).trim().replace(/\s+/g,' ');
 if(!s)return '';
 if(!/^[а-яё]+(?:[- ][а-яё]+)*$/i.test(s))throw Error('Введите имя, фамилию и отчество русскими буквами. Допустимы пробел и дефис.');
 return translit(s,'pas').toUpperCase();
}
const en='\`qwertyuiop[]asdfghjkl;\'zxcvbnm,./',ru='ёйцукенгшщзхъфывапролджэячсмитьбю.',EN='~QWERTYUIOP{}ASDFGHJKL:"ZXCVBNM<>?',RU='ЁЙЦУКЕНГШЩЗХЪФЫВАПРОЛДЖЭЯЧСМИТЬБЮ,';
export function raskladka(s,dir='ru'){
 s=limit(s);if(!['ru','en'].includes(dir))throw Error('Выберите направление.');
 const a=dir==='ru'?en+EN+'!@#$%^&*()':ru+RU+'!"№;%:?*()',b=dir==='ru'?ru+RU+'!"№;%:?*()':en+EN+'!@#$%^&*()';
 return Array.from(s,c=>{const i=a.indexOf(c);return i<0?c:b[i];}).join('');
}
export function bukvy(){return Array.from(AZ,(c,i)=>[c.toUpperCase(),TAB.pas[i].toUpperCase()||'–',c==='ц'?'c / cz':TAB.gost[i],TAB.url[i]||'–']);}
