import {DATA,WEEK,preset,validate,allBreaks,counts,next,calendar,leave,ics,share,unshare,day,date,iso,today,returnDay} from './engine/kanik.js';
import {gotovo,schitaem,zadachka} from './engine/zadachka.js';
const root=document.getElementById('kanik'),el=id=>document.getElementById('kn-'+id),val=id=>el(id).value;
let config=unshare(location.hash)||preset(),baseSystem=config.system==='trimester'?'trimester':'quarter',valid=true;
const grade=()=>Number(val('grade')),week=()=>Number(val('week'));
const draft=()=>({system:'custom',grade:grade(),week:week(),start:val('start'),end:val('end'),breaks:[...el('breaks').querySelectorAll('[data-row]')].map(r=>({name:r.dataset.name,a:r.querySelector('[data-a]').value,b:r.querySelector('[data-b]').value}))});
function row(r,i){
 const div=document.createElement('div');div.className='kanik-edit-row';div.dataset.row='1';div.dataset.name=r.name;
 div.innerHTML='<h4></h4><div class="kanik-grid"><label>Начало <input type="date" data-a id="kn-a-'+i+'"></label><label>Конец <input type="date" data-b id="kn-b-'+i+'"></label></div><button type="button" class="btn" data-remove>Удалить период</button>';
 div.querySelector('h4').textContent=r.name;div.querySelector('[data-a]').value=r.a||'';div.querySelector('[data-b]').value=r.b||'';
 return div;
}
let rowId=0;
function fill(c){
 el('system').value=c.system;el('grade').value=String(c.grade);el('week').value=String(c.week);el('start').value=c.start;el('end').value=c.end;
 el('breaks').replaceChildren(...c.breaks.map(r=>row(r,rowId++)));
 el('editor').open=c.system==='custom';
}
function fixWeek(){const six=el('week').querySelector('option[value="6"]');six.disabled=grade()===1;if(grade()===1)el('week').value='5';}
function list(c){
 return '<table class="kanik-table"><thead><tr><th scope="col">Каникулы</th><th scope="col">Даты</th><th scope="col">Дней</th><th scope="col">В школу*</th></tr></thead><tbody>'+allBreaks(c).map(r=>'<tr><th scope="row">'+r.name+'</th><td>'+date(r.from)+'<br>– '+date(r.to)+'</td><td>'+r.days+'</td><td>'+returnDay(r,c)+'</td></tr>').join('')+'</tbody></table><p class="hint">* С учётом выбранной учебной недели и федеральных праздничных дней. 1 сентября – обычное начало, график следующего года уточняйте.</p>';
}
function cal(c){
 return calendar(c).map(m=>'<section class="kanik-month"><h3>'+m.name+' '+m.year+'</h3><div class="kanik-days">'+WEEK.map(w=>'<b>'+w+'</b>').join('')+m.cells.map(d=>d?'<span class="kanik-'+d.kind+(d.vacation&&d.kind==='holiday'?' kanik-both':'')+'" aria-label="'+d.day+' '+m.name+': '+({school:'учёба',vacation:'каникулы',holiday:d.vacation?'праздник в каникулы':'праздник или перенос',rest:'выходной'})[d.kind]+'">'+d.day+'</span>':'<span aria-hidden="true"></span>').join('')+'</div></section>').join('');
}
function until(){
 if(!valid){el('until-result').textContent='Поправьте даты учебного графика.';return;}
 try{const n=day(val('today')),r=next(config,n);
  if(r.kind==='none')el('until-result').textContent='После 31 августа 2027 года данных о следующих каникулах пока нет.';
  else el('until-result').innerHTML='<p class="sk-itogo">'+r.name+' каникулы</p><p>'+date(day(r.from))+' – '+date(day(r.to))+'</p>'+(r.kind==='during'?'<p><b>Идут каникулы. Осталось дней: '+r.days+'</b> (включая сегодня).</p>':'<p><b>До начала осталось дней: '+r.days+'</b></p><p>Учебных дней до начала: '+r.schoolDays+'</p>')+'<p>В школу: '+r.back+'</p>';
 }catch(e){el('until-result').textContent=e.message;}
}
function leaveRender(){
 try{const a=leave(val('leave-a'),val('leave-b'));el('leave-result').innerHTML='<p class="sk-itogo">Рабочих дней, которые надо закрыть: '+a.work+'</p>'+(a.work?'<p>Отпуск одним периодом с '+a.first+' по '+a.last+' включительно: '+a.continuous+' календарных дней отпуска.</p>':'<p>При пятидневке отпуск не нужен: весь период приходится на дни отдыха.</p>')+'<p>Если оформить отпуск на весь выбранный период, включая выходные по краям: '+a.whole+' дней по правилам ежегодного отпуска.</p>';}
 catch(e){el('leave-result').textContent=e.message;}
}
function leaveOptions(initial=false){
 const r=allBreaks(config),old=val('leave-type');
 el('leave-type').replaceChildren(...r.map((x,i)=>new Option(x.name,String(i))),new Option('Свои даты','custom'));
 const spring=r.findIndex(x=>x.name==='Весенние');
 el('leave-type').value=initial?String(spring>=0?spring:0):([ ...el('leave-type').options].some(x=>x.value===old)?old:'custom');
 if(val('leave-type')!=='custom'){const v=r[Number(val('leave-type'))];el('leave-a').value=v.a;el('leave-b').value=v.b;}
 leaveRender();
}
function render(initial=false){
 try{
  if(config.system==='custom')config=validate(draft());
  valid=true;
  const n=counts(config);
  el('source').textContent=config.system==='quarter'?DATA.quarter.source+'. Рекомендация.':config.system==='trimester'?'Вариант графика одной школы, не федеральные даты.':'Ваши даты. Сверьте их со школьным графиком.';
  el('count').innerHTML='<p class="sk-itogo">Учебных дней: '+n.days+'</p><p>Недель хотя бы с одним учебным днём: '+n.weeks+'. Календарных дней каникул: '+n.breakDays+'.</p><p>В пересчёте на полные учебные недели: '+Math.floor(n.days/config.week)+' нед., остаток '+(n.days%config.week)+' дн. Это не нормативная продолжительность учебного года.</p>';
  if(config.system==='custom'&&allBreaks(config).some(r=>r.days<7))el('count').innerHTML+='<p>Есть период короче семи дней. Уточните, каникулы ли это или дополнительный выходной.</p>';
  if([9,11].includes(config.grade))el('count').innerHTML+='<p>Для выпускного класса уточните даты экзаменов: они не учтены.</p>';
  el('list').innerHTML=list(config);el('calendar').innerHTML=cal(config);el('pdf').disabled=false;el('ics').disabled=false;el('share').disabled=false;el('add').disabled=el('breaks').children.length>=6;
  leaveOptions(initial);
 }catch(e){valid=false;el('count').textContent=e.message;el('list').textContent='';el('calendar').textContent='';el('pdf').disabled=true;el('ics').disabled=true;el('share').disabled=true;el('add').disabled=el('breaks').children.length>=6;}
 until();
}
function custom(){el('system').value='custom';config={...config,system:'custom'};}
function selection(){
 fixWeek();const s=val('system');
 if(s==='custom'){custom();el('editor').open=true;render();}
 else{baseSystem=s;config=preset(s,grade(),week());fill(config);render();}
}
function download(data,name,type){
 const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
}
root.addEventListener('input',e=>{
 const t=e.target,id=t.id;
 if(id==='kn-today'){schitaem('kanik');until();return;}
 if(id==='kn-leave-a'||id==='kn-leave-b'){el('leave-type').value='custom';schitaem('kanik');leaveRender();return;}
 if(t.closest('#kn-editor')&&t.type==='date'){schitaem('kanik');custom();render();}
});
root.addEventListener('change',e=>{
 const id=e.target.id;
 if(['kn-system','kn-grade','kn-week'].includes(id)){schitaem('kanik');selection();}
 if(id==='kn-leave-type'){schitaem('kanik');leaveOptions();}
});
root.addEventListener('click',async e=>{
 const t=e.target.closest('button');if(!t)return;
 if(t.id==='kn-now'){el('today').value=iso(today());until();}
 if(t.id==='kn-add'&&el('breaks').children.length<6){custom();el('breaks').append(row({name:'Каникулы '+(el('breaks').children.length+1),a:'',b:''},rowId++));render();}
 if(t.hasAttribute('data-remove')){custom();t.closest('[data-row]').remove();render();}
 if(t.id==='kn-reset'){config=preset(baseSystem,grade(),week());fill(config);render();}
 if(!valid)return;
 if(t.id==='kn-ics'){download(ics(config),'kanikuly-2026-2027.ics','text/calendar;charset=utf-8');el('files').textContent='Файл календаря готов. Откройте его в приложении календаря.';}
 if(t.id==='kn-share'){
  const url=new URL(location.href);url.hash=share(config);
  el('link-wrap').hidden=false;el('link').value=url.href;el('link').select();
  try{await navigator.clipboard.writeText(url.href);el('files').textContent='Ссылка скопирована.';}catch{el('files').textContent='Скопируйте выделенную ссылку.';}
 }
 if(t.id==='kn-pdf'){
  const old=config,kind=val('print');t.disabled=true;el('files').textContent='Готовим PDF…';
  try{
   const [{kanikPdf},{savePdf},fonts]=await Promise.all([import('./engine/kanik-pdf.js'),import('./save-pdf.js'),Promise.all(['Regular','Bold'].map(async n=>{const r=await fetch(new URL('../fonts/PTSans-'+n+'.ttf',import.meta.url));if(!r.ok)throw Error('Не удалось открыть шрифт.');return new Uint8Array(await r.arrayBuffer());}))]);
   savePdf(await kanikPdf(old,kind,fonts),'kanikuly-2026-2027-'+kind+'.pdf',t);el('files').textContent='PDF готов.';
  }catch(e){el('files').textContent='Не удалось собрать PDF. Попробуйте ещё раз.';}
  finally{t.disabled=!valid;}
 }
});
fill(config);fixWeek();el('today').value=iso(today());render(true);
const tasks=[['Каникулы с 10 по 16 октября включительно. Сколько дней?',7],['Каникулы начнутся 27 мая. Сегодня 25 мая. Сколько дней до начала?',2],['Сегодня последний день каникул. Сколько дней осталось, включая сегодняшний?',1]];
let i=0;zadachka(el('task'),'kanik',()=>{const [v,a]=tasks[i++%tasks.length];return {vopros:v,otvet:String(a),verno:s=>/^\d+$/.test(s.trim())&&Number(s)===a,razbor:'<p>Считайте даты: '+(a===7?'16 − 10 + 1 = 7':a===2?'27 − 25 = 2':'Остался сегодняшний день.')+'</p>'};});
try{gotovo('kanik');}catch{root.dataset.gotovo='1';}
