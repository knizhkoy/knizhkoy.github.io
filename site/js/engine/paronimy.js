import { ryady } from './paronimy-slova.js';

const norm = s => s.toLowerCase().replace(/ё/g,'е').trim();
export const imya = r => r.map(x=>x.w).join(' – ');
const index = ryady.map(r=>({
  r, words:r.map(x=>norm(x.w)),
  body:norm(r.flatMap(x=>[x.w,...x.c,x.s]).join(' '))
})).sort((a,b)=>a.words[0].localeCompare(b.words[0],'ru'));

export function poisk(s) {
  const z = norm(s);
  if (!z) return {msg:'Введите слово или откройте весь словарь.',rows:[]};
  const keys=z.split(/[\s,–—-]+/).filter(Boolean);
  if (!keys.length || keys.some(k=>/[^а-я]/.test(k))) return {msg:'Введите русские слова без цифр и знаков.',rows:[]};
  const rows=index.filter(x=>keys.every(k=>x.body.includes(k)))
    .sort((a,b)=>score(b)-score(a)).map(x=>x.r);
  function score(x){return x.words.includes(keys[0])?2:x.words.some(w=>w.startsWith(keys[0]))?1:0}
  return {rows,msg:rows.length?'Найдено рядов – '+rows.length:'Совпадений нет. Попробуйте начало слова.'};
}
export const vse = index.map(x=>x.r);
export const bank=ryady.flatMap(r=>r.flatMap(x=>x.quiz?[{
  r,x, gap:x.s.replace(new RegExp('(^|[^а-яё])'+x.w+'(?![а-яё])'),'$1_____'), full:x.s,
  why:[x,...r.filter(y=>y!==x)].map(y=>y.w[0].toUpperCase()+y.w.slice(1)+' – '+y.m+' («'+y.c[0]+'»).').join(' ')
}]:[]));
export function zadanie(q,position) {
  const v=q.r.filter(x=>x!==q.x);
  v.splice(position,0,q.x);
  return v.map(x=>({t:x.w,verno:x===q.x,h:'«'+x.w+'» – '+x.m+'. Подумайте, подходит ли это значение здесь.'}));
}
export function mix(list) {
  const a=list.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
export function seria(n) {
  const slots=mix(Array.from({length:n},(_,i)=>i%2));
  const seen=new Set();
  return mix(bank).filter(q=>!seen.has(q.r)&&seen.add(q.r)).slice(0,n)
    .map((q,i)=>({...q,v:zadanie(q,slots[i])}));
}
