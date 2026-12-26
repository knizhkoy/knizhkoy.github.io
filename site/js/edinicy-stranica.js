// Страница перевода величин. Общие модули сайта: trenazher.js, list.js, list-pdf.js, holst.js, save-pdf.js.
import {EDINICY,perevesti,sostavnoe} from './engine/edinicy.js';
import {trenazher} from './engine/trenazher.js';
import {trenirovkaEdinicy,segmentText,randomSeed} from './engine/edinicy-list.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export function polite(s){
 const map={Введи:'Введите',Выбери:'Выберите',Запиши:'Запишите',Укажи:'Укажите',Сравни:'Сравните',Умножь:'Умножьте',Раздели:'Разделите',Оставь:'Оставьте',Найди:'Найдите',Переведи:'Переведите',Сложи:'Сложите',Выдели:'Выделите',Проверь:'Проверьте',Сначала:'Сначала'};
 return String(s).replace(/Введи(?=[\s.,:!]|$)|Выбери(?=[\s.,:!]|$)|Запиши(?=[\s.,:!]|$)|Укажи(?=[\s.,:!]|$)|Сравни(?=[\s.,:!]|$)|Умножь(?=[\s.,:!]|$)|Раздели(?=[\s.,:!]|$)|Оставь(?=[\s.,:!]|$)|Найди(?=[\s.,:!]|$)|Переведи(?=[\s.,:!]|$)|Сложи(?=[\s.,:!]|$)|Выдели(?=[\s.,:!]|$)|Проверь(?=[\s.,:!]|$)/gi,x=>{
  const k=x.charAt(0).toUpperCase()+x.slice(1),v=map[k]||x;return x[0]===x[0].toLowerCase()?v[0].toLowerCase()+v.slice(1):v;
 }).replace(/проверяй/g,'проверяйте').replace(/учитывай/g,'учитывайте').replace(/Учти/g,'Учтите').replace(/Складывай/g,'Складывайте');
}
export const GROUPS=['длина','масса','площадь','объём','время','скорость','календарь'];
export const unitsFor=g=>Object.keys(EDINICY).filter(u=>EDINICY[u].gruppa===g);
export function convertSimple(value,from,to){
 if(String(value).length>120)throw Error('Для школьного калькулятора введите запись не длиннее 120 знаков.');
 return perevesti(String(value),from,to);
}
export function convertCompound(input){
 if(String(input).length>240)throw Error('Введите составную запись не длиннее 240 знаков.');
 const result=sostavnoe(input);
 // Сами результаты вычисляет движок. Дополняем составное решение явным коэффициентом каждой части.
 const first=result.shagi[0],details=[];
 if(first&&first.chto==='Переведи в одну единицу'){
  for(const line of first.stroki.slice(0,-1)){
   const eq=line.indexOf(' = ');if(eq<1)continue;
   const from=String(line[eq-1]).trim(),to=String(line[line.length-1]).trim();
   if(EDINICY[from]&&EDINICY[to]&&from!==to){
    const v=segmentText(line.slice(0,eq-1));details.push(...perevesti(v,from,to).shagi);
   }
  }
 }
 return {...result,shagi:[...details,...result.shagi]};
}
export function renderSegments(a){
 return a.map(x=>{
  if(typeof x==='string')return esc(x);
  return (x.w?esc(x.w)+' ':'')+'<span class="ed-frac" role="math" aria-label="'+esc(x.c+' делённое на '+x.z)+'"><span aria-hidden="true">'+esc(x.c)+'</span><span aria-hidden="true">'+esc(x.z)+'</span></span>';
 }).join('');
}
export function renderSolution(r){
 return '<p class="ed-answer"><strong>Ответ: </strong>'+renderSegments(r.otvet)+'</p><ol class="ed-steps">'+r.shagi.map(s=>'<li><strong>'+esc(polite(s.chto))+'</strong>'+s.stroki.map(line=>'<div class="ed-math">'+renderSegments(line)+'</div>').join('')+'<p>'+esc(polite(s.poyasnenie))+'</p></li>').join('')+'</ol>';
}
const o=a=>a.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('');
const select=(id,title,options)=>'<label for="'+id+'">'+title+'</label><select id="'+id+'">'+o(options)+'</select>';
const btn=(id,t)=>'<button type="button" class="btn" id="'+id+'">'+t+'</button>';
export function markup(){
 return `<section class="sostav ed-box" aria-labelledby="ed-title"><h2 id="ed-title" class="ed-sr">Перевод величин</h2>
 <form id="ed-simple"><div class="ed-grid"><div>${select('ed-group','Величина',GROUPS.map(g=>[g,g.charAt(0).toUpperCase()+g.slice(1)]))}</div>
 <div><label for="ed-value">Значение</label><input id="ed-value" type="text" inputmode="decimal" maxlength="120" value="3,5" aria-describedby="ed-help"></div>
 <div>${select('ed-from','Из единицы',[])}</div><div>${select('ed-to','В единицу',[])}</div></div>
 <p class="hint ed-sr" id="ed-help">Введите неотрицательное число, например 3,5 или 1/2.</p>
 
 </form><p id="ed-status" role="status"></p><div id="ed-result" class="sostav-otvet" aria-live="polite" aria-atomic="true"></div><div class="ed-buttons">${btn('ed-swap','Поменять единицы')}${btn('ed-copy','Скопировать решение')}</div>
 <form id="ed-compound"><h3>Составная запись</h3><label for="ed-com-value">Пример со знаком равенства</label><input id="ed-com-value" type="text" maxlength="240" value="3 м 5 см = ? см" aria-describedby="ed-com-help">
 <p id="ed-com-help">Например: 2 ч 15 мин = ? мин; 7250 г = ? кг ? г. Единицы слева и справа расположите от крупных к мелким.</p>
 <div class="ed-buttons">${btn('ed-com-copy','Скопировать решение')}</div></form><p id="ed-com-status" role="status"></p><div id="ed-com-result" class="sostav-otvet" aria-live="polite" aria-atomic="true"></div></section>
 <section class="sostav ed-box" aria-labelledby="ed-tr-title"><h2 id="ed-tr-title">Тренажёр</h2><div class="ed-grid">
 <div>${select('tr-nabor','Задания',[['all','Все виды'],['convert','Перевести'],['compare','Сравнить'],['add','Сложить именованные числа']])}</div>
 <div>${select('tr-skolko','Количество',[['10','10'],['5','5']])}</div></div>
 <p id="tr-schet" role="status"></p><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty" class="ed-choices" role="group" aria-label="Варианты ответа"></div><p id="tr-otvet" role="status"></p><div id="tr-itog" tabindex="-1"></div><div id="tr-knopki" class="ed-buttons"></div></section>
`;
}
function shuffled(a,seed){
 const r=randomSeed(seed),b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;
}
export function trainerStep(d,seed=Date.now()){
 if(d.k>0)return null;
 const q=d.q;
 return {pole:'<p class="ed-usl">'+esc(q.question)+'</p>',vopros:q.tip==='compare'?'Выберите знак сравнения.':'Выберите правильный ответ.',v:shuffled(q.options,seed).map(t=>({t:esc(t),verno:t===q.answer,h:polite(q.hint)}))};
}
const trainerCard=q=>renderSolution({shagi:q.shagi,otvet:[q.answer]});
function bind(form,fn){form.addEventListener('submit',e=>{e.preventDefault();fn();});}
async function copyText(v,root){
 if(navigator.clipboard&&navigator.clipboard.writeText)try{await navigator.clipboard.writeText(v);return true;}catch{}
 const a=document.createElement('textarea');a.className='ed-copy-temp';a.value=v;a.readOnly=true;root.append(a);a.focus();a.select();a.setSelectionRange(0,v.length);
 let ok=false;try{ok=document.execCommand('copy');}catch{}a.remove();return ok;
}
function clipboardText(r){return r.shagi.map(s=>polite(s.chto)+'\n'+s.stroki.map(segmentText).join('\n')+'\n'+polite(s.poyasnenie)).join('\n\n')+'\nОтвет: '+segmentText(r.otvet);}
export function initEdinicy(root){
 if(!root||root.dataset.edReady)return;root.dataset.edReady='1';root.classList.add('ym-hide-content','ym-disable-keys');root.innerHTML=markup();let started=false;const startedOnce=()=>{if(started)return;started=true;import('./stats.js').then(({goal})=>goal('play',{igra:'edinicy'})).catch(()=>{});};
 const q=id=>root.querySelector('#'+id),group=q('ed-group'),from=q('ed-from'),to=q('ed-to');
 function fill(){
  const a=unitsFor(group.value),option=a.map(u=>[u,u+' – '+EDINICY[u].nazvanie]);
  from.innerHTML=o(option);to.innerHTML=o(option);
  if(group.value==='длина'){from.value='м';to.value='см';}else{from.value=a[Math.min(1,a.length-1)];to.value=a[0];}
 }
 let simple=null,compound=null;
 function solve(isCompound){
  const result=q(isCompound?'ed-com-result':'ed-result'),status=q(isCompound?'ed-com-status':'ed-status'),copy=q(isCompound?'ed-com-copy':'ed-copy');
  result.replaceChildren();status.textContent='';copy.disabled=true;
  if(isCompound)compound=null;else simple=null;
  try{
   const r=isCompound?convertCompound(q('ed-com-value').value):convertSimple(q('ed-value').value,from.value,to.value);
   if(isCompound)compound=r;else simple=r;
   result.innerHTML=renderSolution(r);copy.disabled=false;
  }catch(e){status.textContent=polite(e.message);}
 }
 group.addEventListener('change',()=>{startedOnce();fill();solve(false);});
 [from,to].forEach(x=>x.addEventListener('change',()=>{startedOnce();solve(false);}));
 q('ed-value').addEventListener('input',()=>{startedOnce();solve(false);});q('ed-com-value').addEventListener('input',()=>{startedOnce();solve(true);});
 bind(q('ed-simple'),()=>solve(false));bind(q('ed-compound'),()=>solve(true));q('ed-swap').addEventListener('click',()=>{startedOnce();const a=from.value;from.value=to.value;to.value=a;solve(false);});
 [false,true].forEach(c=>q(c?'ed-com-copy':'ed-copy').addEventListener('click',async()=>{
  const r=c?compound:simple;if(!r)return;const b=q(c?'ed-com-copy':'ed-copy'),ok=await copyText(clipboardText(r),root);if(!b.disabled)b.focus();
  q(c?'ed-com-status':'ed-status').textContent=ok?'Решение скопировано.':'Не удалось скопировать. Выделите текст решения вручную.';
 }));
 const mode=q('tr-nabor'),count=q('tr-skolko');
 const newRound=trenazher({vzyat:()=>trenirovkaEdinicy(mode.value,Math.floor(Math.random()*4294967296),Number(count.value)),shag:trainerStep,karta:trainerCard,nachali:startedOnce,imya:t=>esc(t.question+' → '+t.answer)});
 [mode,count].forEach(x=>x.addEventListener('change',()=>newRound()));
 fill();solve(false);solve(true);root.dataset.gotovo='1';
}
if(typeof document!=='undefined'){const start=()=>initEdinicy(document.getElementById('edinicy'));if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();}
