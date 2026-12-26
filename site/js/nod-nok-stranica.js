// Страница НОД и НОК. Использует приложенный движок и общий тренажёр без изменений.
import {prostyeMnozhiteli,deliteli,prostoe,nod,nok,priznaki} from './engine/nod-nok.js';
import {trenazher} from './engine/trenazher.js';
import {trenirovkaNodNok,randomSeed,mathSigns} from './engine/nod-nok-list.js';
let started=false;
function nachali(){if(started)return;started=true;void import('./stats.js').then(m=>m.goal('play',{igra:'nod-nok'})).catch(()=>{});}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const LIMIT=1000000000000n;
const step=(chto,stroki,poyasnenie)=>({chto,stroki:stroki.map(s=>[s]),poyasnenie});
export const MODES=[['both','НОД и НОК'],['nod','Только НОД'],['nok','Только НОК'],['factor','Простые множители'],['divisors','Все делители'],['rules','Делимость'],['prime','Простое число?']];
export function parseNumbers(raw,multiple){
 const str=String(raw).trim();
 if(str.length>520)throw Error('Слишком длинная запись.');
 if(multiple&&/(?:^|[;,])\s*(?:[;,]|$)/.test(str))throw Error('Введите все выбранные числа.');
 const tokens=multiple?str.split(/[;,\s]+/):[str];
 if(multiple&&(tokens.length<2||tokens.length>4))throw Error('Введите от двух до четырёх чисел через точку с запятой или пробел.');
 if(tokens.some(t=>!/^\d{1,120}$/.test(t)))throw Error('Введите целые неотрицательные числа, до 120 цифр в каждом. Без дробей и знака минус.');
 const values=tokens.map(t=>BigInt(t).toString());
 if(multiple&&values.includes('0'))throw Error('Для школьных задач на НОД и НОК введите положительные числа (больше нуля).');
 return values;
}
export function factorColumn(value){
 const f=prostyeMnozhiteli(value);
 return {n:String(value),zapis:f.zapis,rows:[...f.stolbik,['1','']],shagi:f.shagi};
}
export function solve(kind,raw,method='both'){
 if(!MODES.some(m=>m[0]===kind))throw Error('Выберите действие.');
 const multiple=['both','nod','nok'].includes(kind),values=parseNumbers(raw,multiple),n=values[0];
 if(multiple){
  if(!['both','mnozhiteli','evklid'].includes(method))throw Error('Выберите способ решения.');
  const allowed=values.every(x=>BigInt(x)<=LIMIT);
  if(!allowed&&method==='mnozhiteli')throw Error('Для разложения каждое число должно быть не больше 1 000 000 000 000.');
  const useFactors=allowed&&method!=='evklid',useEuclid=method!=='mnozhiteli';
  const methods=[...(useFactors?['mnozhiteli']:[]),...(useEuclid?['evklid']:[])],sections=[];
  const kinds=kind==='both'?['nod','nok']:[kind],answers=[];
  for(const k of kinds){
   let found;
   for(const m of methods){
    const r=(k==='nod'?nod:nok)(values,m);
    if(found!==undefined&&found!==r.otvet)throw Error('Результаты двух способов не совпали.');
    found=r.otvet;sections.push({title:(k==='nod'?'НОД':'НОК')+' – '+(m==='mnozhiteli'?'простые множители':'алгоритм Евклида'),shagi:r.shagi});
   }
   answers.push((k==='nod'?'НОД':'НОК')+'('+values.join('; ')+') = '+found);
  }
  return {kind,values,columns:useFactors?values.map(factorColumn):[],sections,answer:answers.join('; '),note:!allowed&&method==='both'?'Для чисел больше 1 000 000 000 000 доступен только алгоритм Евклида.':''};
 }
 if(kind==='factor'){
  const f=factorColumn(n);
  return {kind,values,columns:[f],sections:[{title:'Разложение по шагам',shagi:f.shagi}],answer:n==='1'?'У числа 1 нет простых множителей.':n+' = '+f.zapis};
 }
 if(kind==='divisors'){
  if(n==='0')return {kind,values,answer:'У нуля бесконечно много положительных делителей.',sections:[]};
  const ds=deliteli(n),pairs=ds.filter(x=>BigInt(x)*BigInt(x)<=BigInt(n)).map(x=>x+' · '+(BigInt(n)/BigInt(x))+' = '+n);
  return {kind,values,sections:[{title:'Пары делителей',shagi:[step('Подберите пары',pairs,'Перечислите оба числа из каждой пары без повторений.')] }],answer:ds.join(', '),note:'Количество положительных делителей: '+ds.length+'.'};
 }
 if(kind==='prime'){
  const p=prostoe(n);
  return {kind,values,sections:[{title:'Проверка',shagi:[step('Объяснение',[p.poyasnenie],'Простое число имеет ровно два положительных делителя.')]}],answer:n==='0'||n==='1'?n+' – ни простое, ни составное':n+' – '+(p.da?'простое':'составное')+' число'};
 }
 const rules=priznaki(n).priznaki.map(r=>({...r,poyasnenie:mathSigns(r.poyasnenie)}));
 const get=d=>rules.find(r=>r.delitel===d);
 get('6').poyasnenie='На 2: '+(get('2').da?'делится':'не делится')+'; на 3: '+(get('3').da?'делится':'не делится')+'. Для делимости на 6 нужны оба признака.';
 const yes=rules.filter(r=>r.da).map(r=>r.delitel);
 return {kind,values,rules,sections:[],answer:yes.length?n+' делится на '+yes.join(', ')+'.':n+' не делится ни на одно из указанных чисел.'};
}
export function renderColumn(f){
 return '<table class="nn-factor"><caption>Разложение числа '+esc(f.n)+'</caption><thead><tr><th scope="col">Число</th><th scope="col">Делитель</th></tr></thead><tbody>'+f.rows.map(([a,b])=>'<tr><td>'+esc(a)+'</td><td>'+esc(b)+'</td></tr>').join('')+'</tbody></table><p class="nn-math">'+esc(f.n==='1'?'У единицы нет простых множителей.':f.n+' = '+f.zapis)+'</p>';
}
export function renderSteps(shagi){
 return '<ol class="nn-steps">'+shagi.map(s=>'<li><strong>'+esc(s.chto)+'</strong>'+s.stroki.map(v=>'<div class="nn-math">'+esc(mathSigns(v.join('')))+'</div>').join('')+'<p>'+esc(mathSigns(s.poyasnenie))+'</p></li>').join('')+'</ol>';
}
export function renderResult(r){
 const rules=r.rules?'<div class="nn-table-scroll"><table class="nn-rules"><caption>Признаки для числа '+esc(r.values[0])+'</caption><thead><tr><th scope="col">На</th><th scope="col">Делится?</th><th scope="col">Почему</th></tr></thead><tbody>'+r.rules.map(x=>'<tr><th scope="row">'+esc(x.delitel)+'</th><td>'+ (x.da?'Да':'Нет')+'</td><td>'+esc(x.poyasnenie)+'</td></tr>').join('')+'</tbody></table></div>':'';
 const sections=r.sections||[],alternate=sections.filter(s=>s.title.includes('алгоритм Евклида')),main=sections.filter(s=>!s.title.includes('алгоритм Евклида'));
 const show=(a,compact=false)=>a.map(s=>'<section><h3>'+esc(s.title)+'</h3>'+renderSteps(compact?s.shagi.filter(x=>x.chto==='Выберите множители'):s.shagi)+'</section>').join('');
 const columns=r.columns&&r.columns.length?'<div class="nn-columns">'+r.columns.map(f=>'<div>'+renderColumn(f)+'</div>').join('')+'</div>':'';
 const compact=!!columns&&['both','nod','nok'].includes(r.kind);
 return '<p class="nn-answer"><strong>Ответ:</strong> '+esc(r.answer)+'</p>'+(r.note?'<p class="hint">'+esc(r.note)+'</p>':'')+columns+rules+show(main,compact)+(alternate.length?(main.length?'<details class="bukva nn-alt"><summary>Другой способ: алгоритм Евклида</summary>'+show(alternate)+'</details>':show(alternate)):'');
}
const option=a=>a.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('');
const select=(id,label,options)=>'<label for="'+id+'">'+label+'</label><select id="'+id+'">'+option(options)+'</select>';
const btn=(id,t)=>'<button type="button" class="btn" id="'+id+'">'+t+'</button>';
export function markup(){
 return `<section class="sostav nn-box ym-hide-content ym-disable-keys" aria-label="Найти НОД и НОК">
 <form id="nn-form"><div class="nn-grid sostav-vybor"><div>${select('nn-mode','Что найти',MODES)}</div><div id="nn-count-wrap">${select('nn-count','Сколько чисел',[['2','Два'],['3','Три'],['4','Четыре']])}</div>
 ${[48,72,120,96].map((n,i)=>'<div class="nn-number" id="nn-number-'+i+'"'+(i>1?' hidden':'')+'><label for="nn-value-'+i+'">'+(i+1)+'-е число</label><input type="text" inputmode="numeric" id="nn-value-'+i+'" maxlength="120" value="'+n+'" autocomplete="off" spellcheck="false"></div>').join('')}</div></form>
 <p id="nn-announcement" class="nn-sr" role="status"></p><div id="nn-result" class="sostav-otvet"></div>
 <p class="sostav-knopki"><button type="button" class="btn" id="nn-copy">Скопировать решение</button></p><p id="nn-status" class="hint" role="status"></p></section>
 <section id="trenazher" class="sostav nn-box" aria-labelledby="nn-tr-title"><h2 id="nn-tr-title">Тренажёр</h2><div class="nn-grid sostav-vybor">
 <div>${select('tr-nabor','Задания',[['all','Все виды'],['priznak','Делится ли число'],['mnozhiteli','Простые множители'],['nod','Найти НОД'],['nok','Найти НОК']])}</div><div>${select('tr-skolko','Количество',[['10','10'],['5','5']])}</div></div>
 <p id="tr-schet" role="status"></p><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty" class="nn-choices" role="group" aria-label="Варианты ответа" aria-describedby="tr-pole tr-vopros"></div><p id="tr-otvet" role="status"></p><div id="tr-itog" tabindex="-1"></div><div id="tr-knopki" class="nn-buttons sostav-knopki"></div></section>`;
}
function shuffle(a,seed){
 const r=randomSeed(seed),b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;
}
const polite=s=>String(s);
export function trainerStep(d,seed=Date.now()){
 if(d.k>0)return null;
 const t=d.q;
 return {pole:'<p class="nn-usl">'+esc(polite(t.question))+'</p>',vopros:'Выбери верный ответ.',v:shuffle(t.options,seed).map(v=>({t:esc(v),verno:v===t.answer,h:t.hint}))};
}
function trainerCard(t){
 return '<p><strong>Ответ: </strong>'+esc(t.answer)+'</p>'+(t.stolbik?renderColumn({n:t.data.n,zapis:t.answer,rows:[...t.stolbik,['1','']]}):'')+renderSteps(t.shagi);
}
function bind(form,fn){form.addEventListener('submit',e=>{e.preventDefault();fn();});}
async function copyText(v,root){
 if(navigator.clipboard&&navigator.clipboard.writeText)try{await navigator.clipboard.writeText(v);return true;}catch{}
 const a=document.createElement('textarea');a.className='nn-copy-temp';a.value=v;a.readOnly=true;root.append(a);a.focus();a.select();a.setSelectionRange(0,v.length);
 let ok=false;try{ok=document.execCommand('copy');}catch{}a.remove();return ok;
}
export function initNodNok(root){
 if(!root||root.dataset.nnReady)return;root.dataset.nnReady='1';root.innerHTML=markup();
 const q=id=>root.querySelector('#'+id),mode=q('nn-mode'),countField=q('nn-count'),copy=q('nn-copy'),result=q('nn-result'),status=q('nn-status'),announce=q('nn-announcement');
 const values=Array.from({length:4},(_,i)=>q('nn-value-'+i));
 let current=null;
 function calculate(){
  const multiple=['both','nod','nok'].includes(mode.value),count=multiple?Number(countField.value):1;
  q('nn-count-wrap').hidden=!multiple;
  values.forEach((input,i)=>{q('nn-number-'+i).hidden=i>=count;input.disabled=i>=count;});
  current=null;copy.disabled=true;announce.textContent='';status.textContent='';
  const raw=values.slice(0,count).map(x=>x.value.trim()).join(';');
  try{if(values.slice(0,count).some(x=>!/^\d{1,120}$/.test(x.value.trim())))throw Error('Введите в каждое поле одно целое неотрицательное число.');current=solve(mode.value,raw,'both');result.innerHTML=renderResult(current);copy.disabled=false;announce.textContent='Ответ: '+current.answer;}
  catch(e){result.textContent=e.message;announce.textContent=e.message;}
 }
 q('nn-form').addEventListener('input',()=>{nachali();calculate();});
 q('nn-form').addEventListener('change',e=>{if(e.target.matches('select')){nachali();calculate();}});
 q('nn-form').addEventListener('submit',e=>e.preventDefault());
 copy.addEventListener('click',async()=>{if(!current)return;const ok=await copyText(result.innerText,root);if(!copy.disabled)copy.focus();status.textContent=ok?'Решение скопировано.':'Не удалось скопировать. Выделите текст решения вручную.';});
 const trMode=q('tr-nabor'),count=q('tr-skolko');
 const newRound=trenazher({vzyat:()=>trenirovkaNodNok(trMode.value,Math.floor(Math.random()*4294967296),Number(count.value)),shag:trainerStep,karta:trainerCard,imya:t=>esc(polite(t.question)+' → '+t.answer),nachali});
 [trMode,count].forEach(x=>x.addEventListener('change',()=>{nachali();newRound();}));
 q('tr-knopki').addEventListener('click',e=>{
  const b=e.target.closest('[data-k]');if(!b)return;
  if(['dalshe','novye','eshche'].includes(b.dataset.k)){const v=q('tr-varianty');const next=!v.hidden?v.querySelector('button'):q('tr-knopki').querySelector('button');if(next)next.focus();}
 });
 calculate();root.dataset.gotovo='1'; if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
if(typeof document!=='undefined'){const start=()=>initNodNok(document.getElementById('nod-nok'));if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();}
