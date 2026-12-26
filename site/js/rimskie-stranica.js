// Страница римских чисел. Вычисления выполняет готовый движок.
import { vRimskie, izRimskikh, vek, data, ZADANIYA } from './engine/rimskie.js';
let nachato = false;
/** Цель «играет»: один раз за визит. */
const nachali = (igra) => { if (!nachato) { nachato = true; import('./stats.js').then((m) => m.goal('play', { igra })).catch(() => {}); } };

export function convertRoman(input) {
  const s=String(input).trim();
  if(!s)throw new Error('Введите целое число или римскую запись.');
  if(/^\d+$/.test(s)) {
    const r=vRimskie(s);
    return {value:r.rimskoe,valid:true,steps:r.shagi.map(q=>q.poyasnenie),note:r.shagi.map(q=>q.zapis).join(' + ')+' = '+r.rimskoe};
  }
  const r=izRimskikh(s);
  return {value:r.valid?String(r.chislo):'',valid:r.valid,steps:r.shagi.map(q=>q.poyasnenie),note:r.poyasnenie,canonical:r.pravilnaya};
}
export function centuryFromNumber(input,bce=false) {
  const s=String(input).trim();
  let n;
  if(/^\d+$/.test(s)){vRimskie(s);n=Number(s);}
  else {const r=izRimskikh(s);if(!r.valid)throw new Error('Введите век в правильной римской записи.');n=r.chislo;}
  return vek(n*100,bce);
}
export function dateRoman(input) {
  const r=data(input);
  return {...r,all:r.god<=3999?[r.den,r.mesyac,r.god].map(n=>vRimskie(n).rimskoe).join('.'):null};
}

export const MODES=[['12','до 12'],['20','до 20'],['100','до 100'],['1000','до 1000'],['centuries','века'],['errors','найди ошибку']];
const roman=n=>vRimskie(n).rimskoe;
function shuffled(a,rnd=Math.random) {
  const b=a.slice();
  for(let i=b.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[b[i],b[j]]=[b[j],b[i]];}
  return b;
}
function taskNumber(q) {
  if(q.vid==='в римские'){const r=izRimskikh(q.vernyy);return r.valid?r.chislo:Infinity;}
  if(q.vid==='из римских')return Number(q.vernyy);
  return Infinity;
}
function makeNumberTask(n,to,max) {
  const nums=[n];
  for(let d=1;nums.length<4;d++){
    if(n+d<=max)nums.push(n+d);
    if(nums.length<4&&n-d>=1)nums.push(n-d);
  }
  const ans=to?roman(n):String(n);
  return {vid:to?'в римские':'из римских',vopros:to?'Как записать число '+n+' римскими цифрами?':'Какое число обозначает '+roman(n)+'?',vernyy:ans,nevernye:nums.slice(1).map(k=>to?roman(k):String(k)),poyasnenie:vRimskie(n).shagi.map(q=>q.poyasnenie).join(' ')};
}
export function trainerTasks(mode,rnd=Math.random) {
  let bank;
  if(mode==='centuries')bank=ZADANIYA.filter(q=>q.vid==='век');
  else if(mode==='errors')bank=ZADANIYA.filter(q=>q.vid==='правило'||q.vid==='исправление');
  else {
    const max=Number(mode);if(![12,20,100,1000].includes(max))throw new RangeError('Неизвестный режим.');
    bank=ZADANIYA.filter(q=>taskNumber(q)<=max&&q.nevernye.every(a=>{
      if(q.vid==='из римских')return /^\d+$/.test(a)&&Number(a)>=1&&Number(a)<=max;
      try{const r=izRimskikh(a);return r.valid&&r.chislo<=max;}catch{return false;}
    }));
    const nums=shuffled(Array.from({length:max},(_,i)=>i+1),rnd).slice(0,24);
    nums.forEach((n,i)=>{
      const to=i%2===0;
      if(!bank.some(q=>taskNumber(q)===n&&q.vid===(to?'в римские':'из римских')))bank.push(makeNumberTask(n,to,max));
    });
  }
  return shuffled(bank,rnd).slice(0,12).map(q=>({...q,nevernye:q.nevernye.slice(),options:shuffled([q.vernyy,...q.nevernye],rnd)}));
}

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const opt=(a,first)=>a.map(([v,t])=>'<option value="'+esc(v)+'"'+(v===first?' selected':'')+'>'+esc(t)+'</option>').join('');
const btn=(id,label,extra='')=>'<button type="button" class="btn" id="'+id+'" '+extra+'>'+esc(label)+'</button>';
const result=(id)=>'<div class="rim-result sostav-otvet" id="'+id+'" aria-live="polite" aria-atomic="true"></div>';
const labelInput=(id,label,attr)=>'<label for="'+id+'">'+label+'</label><input id="'+id+'" type="text" '+attr+'>';
const submit=label=>'<button class="btn" type="submit">'+label+'</button>';
function markup(){
  return `<section class="sostav rim-box" aria-labelledby="rim-conv-title">
<h2 id="rim-conv-title">Перевести число</h2>
<form id="rim-conv-form" novalidate>
${labelInput('rim-input','Обычное или римское число','autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="128" placeholder="24 или XXIV"')}
<div class="rim-symbols" role="group" aria-label="Римские знаки">${'IVXLCDM'.split('').map(s=>'<button class="btn" type="button" data-rim-symbol="'+s+'" aria-label="Вставить '+s+'">'+s+'</button>').join('')}</div>
<div class="sostav-knopki">${submit('Перевести')}${btn('rim-copy','Скопировать','disabled')}${btn('rim-clear','Очистить')}</div>
</form>${result('rim-conv-result')}<p id="rim-copy-status" role="status"></p></section>
<section class="sostav rim-box" aria-labelledby="rim-century-title">
<h2 id="rim-century-title">Какой это век?</h2>
<label class="rim-check"><input id="rim-bce" type="checkbox"> До нашей эры</label>
<div class="rim-columns"><form id="rim-year-form" novalidate>
${labelInput('rim-year','Год','inputmode="numeric" maxlength="6" placeholder="2001"')}
${submit('Определить век')}${result('rim-year-result')}</form>
<form id="rim-century-form" novalidate>
${labelInput('rim-century','Номер века','maxlength="15" placeholder="XXI или 21" autocapitalize="characters" spellcheck="false"')}
${submit('Узнать годы')}${result('rim-century-result')}</form></div></section>
<section class="sostav rim-box" aria-labelledby="rim-date-title"><h2 id="rim-date-title">Дата римскими цифрами</h2>
<form id="rim-date-form" novalidate>
${labelInput('rim-date','Дата (день.месяц.год)','maxlength="10" placeholder="9.05.1945" autocomplete="off"')}
${submit('Записать дату')}</form>${result('rim-date-result')}</section>
<section class="sostav rim-box" id="rim-trainer" aria-labelledby="tr-title">
<h2 id="tr-title">Тренажёр</h2><label for="tr-mode">Режим</label>
<select id="tr-mode">${opt(MODES,'12')}</select>
<div class="sostav-knopki">${btn('tr-start','Начать')}${btn('tr-next','Следующий вопрос','disabled')}</div>
<p id="tr-score" role="status"></p><p id="tr-question" tabindex="-1"></p>
<div id="tr-options" class="rim-options" role="group" aria-label="Варианты ответа"></div>
<p id="tr-feedback" role="status"></p>
</section>`;
}
function render(el,heading,note='',steps=[]) {
  el.replaceChildren();
  if(heading){const strong=document.createElement('strong');strong.className='rim-value';strong.textContent=heading;el.append(strong);}
  if(note){const p=document.createElement('p');p.textContent=note;el.append(p);}
  if(steps.length){const ol=document.createElement('ol');steps.forEach(s=>{const li=document.createElement('li');li.textContent=s;ol.append(li);});el.append(ol);}
}
function bindForm(form,fn){form.addEventListener('submit',e=>{e.preventDefault();fn();});}
async function copyValue(value,root) {
  if(navigator.clipboard&&navigator.clipboard.writeText){
    try{await navigator.clipboard.writeText(value);return true;}catch{/* Запасной способ. */}
  }
  const a=document.createElement('textarea');a.value=value;a.readOnly=true;a.className='rim-copy-temp';root.append(a);a.select();
  let ok=false;try{ok=document.execCommand('copy');}catch{/* Недоступно. */}a.remove();return ok;
}
function standaloneTrainer(q) {
  let tasks=[],i=0,correct=0,answered=false;
  const mode=q('tr-mode'),start=q('tr-start'),next=q('tr-next'),question=q('tr-question'),options=q('tr-options'),feedback=q('tr-feedback'),score=q('tr-score');
  function reset(){tasks=[];i=0;correct=0;answered=false;question.textContent='';options.replaceChildren();feedback.textContent='';score.textContent='';next.disabled=true;}
  function show(){
    answered=false;feedback.textContent='';options.replaceChildren();next.disabled=true;next.textContent='Следующий вопрос';
    if(i>=tasks.length){question.textContent='Готово! Верных ответов: '+correct+' из '+tasks.length+'.';score.textContent='';question.focus();return;}
    const task=tasks[i];question.textContent=task.vopros;score.textContent='Вопрос '+(i+1)+' из '+tasks.length+'. Верно: '+correct+'.';
    task.options.forEach(answer=>{
      const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=answer;
      b.addEventListener('click',()=>{
        if(answered)return;answered=true;const ok=answer===task.vernyy;if(ok)correct++;
        Array.from(options.children).forEach(c=>{c.disabled=true;if(c.textContent===task.vernyy)c.classList.add('rim-correct');});
        if(!ok)b.classList.add('rim-wrong');
        feedback.textContent=(ok?'Верно! ':('Верный ответ: '+task.vernyy+'. '))+task.poyasnenie;
        score.textContent='Вопрос '+(i+1)+' из '+tasks.length+'. Верно: '+correct+'.';
        next.disabled=false;next.textContent=i===tasks.length-1?'Итог':'Следующий вопрос';next.focus();
      });
      options.append(b);
    });
    question.focus();
  }
  mode.addEventListener('change',reset);
  start.addEventListener('click',()=>{nachali('rimskie');reset();tasks=trainerTasks(mode.value);show();});
  next.addEventListener('click',()=>{if(answered){i++;show();}});
}
// Передайте адаптер существующего тренажёра, если он подключается иначе.
// Адаптер получает DOM секции, режимы и генератор заданий. true – интерфейс принят.
export function initRimskie(root,config={}) {
  if(!root||(root.dataset.rimReady&&typeof config.trenazher!=='function'))return;
  root.dataset.rimReady='1';root.innerHTML=markup();
  const q=id=>root.querySelector('#'+id);
  const input=q('rim-input'),copy=q('rim-copy'),copyStatus=q('rim-copy-status');
  let current='';
  function convert(){
    current='';copy.disabled=true;copyStatus.textContent='';
    if(!input.value.trim()){render(q('rim-conv-result'),'','Введите число от 1 до 3999 или римскую запись.');return;}
    nachali('rimskie');
    try{const r=convertRoman(input.value);current=r.value;copy.disabled=!r.valid;render(q('rim-conv-result'),r.valid?r.value:'Нестандартная запись',r.note,r.steps);}
    catch(e){render(q('rim-conv-result'),'',e.message);}
  }
  bindForm(q('rim-conv-form'),convert);input.addEventListener('input',convert);
  q('rim-clear').addEventListener('click',()=>{input.value='';input.focus();convert();});
  root.querySelectorAll('[data-rim-symbol]').forEach(b=>b.addEventListener('click',()=>{
    const pos=input.selectionStart==null?input.value.length:input.selectionStart;
    const end=input.selectionEnd==null?pos:input.selectionEnd;
    if(input.value.length-(end-pos)<128)input.setRangeText(b.dataset.rimSymbol,pos,end,'end');
    input.focus();convert();
  }));
  copy.addEventListener('click',async()=>{if(!current)return;const value=current,ok=await copyValue(value,root);if(current===value){copyStatus.textContent=ok?'Скопировано: '+value:'Не удалось скопировать. Выделите результат и скопируйте вручную.';copy.focus();}});
  function showCentury(which){
    const bce=q('rim-bce').checked,field=q(which==='year'?'rim-year':'rim-century'),out=q(which==='year'?'rim-year-result':'rim-century-result');
    try{
      const r=which==='year'?vek(field.value.trim(),bce):centuryFromNumber(field.value,bce);
      const era=bce?' до н. э.':'';
      render(out,r.rimskiy+' век'+era+' ('+r.nachalo+'–'+r.konec+' гг.)',which==='year'?r.poyasnenie:'Первый год века – '+r.nachalo+era+', последний – '+r.konec+era+'.');
    }catch(e){render(out,'',e.message);}
  }
  bindForm(q('rim-year-form'),()=>showCentury('year'));
  bindForm(q('rim-century-form'),()=>showCentury('century'));
  ['year','century'].forEach(k=>q('rim-'+k).addEventListener('input',()=>{if(q('rim-'+k).value.trim())showCentury(k);else q('rim-'+k+'-result').replaceChildren();}));
  q('rim-bce').addEventListener('change',()=>{['year','century'].forEach(k=>{if(q('rim-'+k).value.trim())showCentury(k);});});
  bindForm(q('rim-date-form'),()=>{
    try{const r=dateRoman(q('rim-date').value);render(q('rim-date-result'),r.zapis,r.poyasnenie,[r.all?'Все три части римскими: '+r.all:'Для записи всех трёх частей год должен быть не больше 3999.']);}
    catch(e){render(q('rim-date-result'),'',e.message);}
  });
  const adopted=typeof config.trenazher==='function'&&config.trenazher({root:q('rim-trainer'),modes:MODES,makeTasks:trainerTasks})===true;
  if(!adopted)standaloneTrainer(q);
  convert();
}
if(typeof document!=='undefined'){
  const start=()=>{const root=document.getElementById('rimskie');if(root)initRimskie(root);};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
}
