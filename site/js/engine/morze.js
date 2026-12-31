import {RU,EN,CIFRY,ZNAKI,SLOVA} from './morze-slova.js';
export {RU,EN,CIFRY,ZNAKI};
export const SOS='...---...';
export const napev = kod => [...kod].map(x=>x==='.'?'ти':'ТА').join('-');
export const kodBukvy = (s,lang='ru') => ({...(lang==='en'?EN:RU),...CIFRY,...ZNAKI})[s.toUpperCase()];
const reverse=lang=>Object.fromEntries(Object.entries({...lang==='en'?EN:RU,...CIFRY,...ZNAKI}).filter(([x])=>x!=='Ё').map(([k,v])=>[v,k]));
const normText=s=>s.replace(/[«»“”]/g,'"').replace(/[–—−]/g,'-').replace(/’/g,"'");
export function kodirovat(value,lang='ru'){
 const txt=normText(String(value)).trim();
 if(!txt)throw Error('Введите текст.');
 const bad=new Set(); const result=txt.split(/\s+/u).map(w=>[...w].map(l=>{const k=kodBukvy(l,lang);if(!k)bad.add(l);return k||'?';}).join(' ')).join(' / ');
 if(bad.size)throw Error('Нет кода для знаков: '+[...bad].map(s=>'«'+s+'»').join(', ')+'. Проверьте язык.');
 return result;
}
export function gruppy(value){
 const s=String(value).trim().replace(/[·•]/g,'.').replace(/[−–—]/g,'-');
 if(!s)throw Error('Введите точки и тире.');
 if(!/^[.\-/\s]+$/u.test(s))throw Error('Используйте точки, тире, пробелы и косую черту.');
 const parts=s.split('/').map(w=>w.trim().split(/\s+/u));
 if(parts.some(w=>w[0]===''))throw Error('Между косыми чертами должно быть слово.');
 return parts;
}
export function dekodirovat(value,lang='ru'){
 const r=reverse(lang);
 return gruppy(value).map(w=>w.map(k=>{if(k===SOS)return 'SOS';if(!r[k])throw Error('Неизвестный код: '+k+'.');return r[k];}).join('')).join(' ');
}
// Длительности в единицах точки; каждая пара [есть сигнал, длительность].
export function vremya(value){
 const w=gruppy(value), seq=[];
 w.forEach((word,i)=>{if(i)seq.push([false,7]);word.forEach((k,j)=>{if(j)seq.push([false,3]);[...k].forEach((s,n)=>{if(n)seq.push([false,1]);seq.push([true,s==='.'?1:3]);});});});
 return seq;
}
const distinct=(xs)=>[...new Set(xs)];
const pool=Object.keys(RU).filter(x=>x!=='Ё');
function choices(answer,all,index){
 const d=distinct(all).filter(x=>x!==answer); const v=[d[index%d.length],d[(index+1)%d.length],d[(index+2)%d.length]];v.splice(index%4,0,answer);return v;
}
export const VOPROSY=Object.freeze([
 ...pool.map((x,i)=>({q:RU[x],ask:'Какая это буква?',a:x,v:choices(x,pool,i)})),
 ...pool.map((x,i)=>({q:x,ask:'Какой код у буквы?',a:RU[x],v:choices(RU[x],Object.values(RU),i+1)})),
 ...SLOVA.map((x,i)=>({q:kodirovat(x),ask:'Какое слово зашифровано?',a:x,v:choices(x,SLOVA,i+2)})),
 ...Object.keys(CIFRY).map((x,i)=>({q:CIFRY[x],ask:'Какая это цифра?',a:x,v:choices(x,Object.keys(CIFRY),i+3)})),
 ...[['Е И С Х','Е С И Х','И Е Х С','Х С И Е'],['Т М О Ш','Т О М Ш','М Ш Т О','Ш О М Т']].map(v=>({q:'От коротких кодов к длинным',ask:'В каком ряду порядок верный?',a:v[0],v}))
]);
