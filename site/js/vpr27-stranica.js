import {grades,info,subjectOptions,mark,makeScale,rangeText,prep,ics,DATES,countdown,total,date,today,duration} from './engine/vpr27.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const root=document.getElementById('vpr27'),el=k=>document.getElementById('v27-'+k),value=k=>el(k).value;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const list=(rs,title)=>rs.map((r,i)=>'<li><strong>'+title+(rs.length>1?' '+(i+1):'')+':</strong> '+esc(r.names.join(', '))+' – '+duration(r.lessons)+'</li>').join('');
let currentPlan=[],currentMyValid=false;
const reference=()=>today();
function my(){
 const g=Number(value('grade')),c=info(g);
 currentMyValid=false;
 if(!c){el('my-result').textContent='В этом классе ВПР по приказу № 901 не предусмотрены.';el('my-pdf').disabled=true;return;}
 try{const d=countdown(g,reference(),value('school-date'));
 const msg=d.status==='ahead'?'До '+(d.school?'указанной даты':'начала федерального периода')+': '+d.days+' '+(d.days%10===1&&d.days%100!==11?'день':d.days%10>=2&&d.days%10<=4&&(d.days%100<12||d.days%100>14)?'дня':'дней')+'.':d.status==='today'?'Сегодня '+(d.school?'указанная дата':'начало федерального периода')+'.':d.period==='after'?'Федеральный период завершён.':'Начальная или выбранная дата уже прошла.';
 el('my-result').innerHTML='<p class="sk-itogo">'+total(g)+' работы</p><p>'+msg+'</p><p>Бумага: 19 апреля – 21 мая 2027 года.</p><ul>'+list(c.required,'Обязательно')+list(c.groups,'Один из группы')+'</ul>'+(c.computer.length?'<p>Компьютер только по отдельным предметам: 19–28 апреля, 29 апреля – резерв.</p><ul>'+list(c.computer,'Возможный предмет')+'</ul>':'<p>Компьютерный формат для этой параллели не указан в приказе.</p>')+(c.exception?'<p>Уточните, участвует ли ваша школа в НСИ или международном исследовании.</p>':'')+'<p>Точный день и случайно назначенные предметы сообщит школа.</p>';currentMyValid=true;
 }catch(e){el('my-result').textContent=e.message;}
 el('my-pdf').disabled=!currentMyValid;
}
let opts=[];
function subjects(){
 opts=subjectOptions(value('mark-grade'));el('subject').innerHTML=opts.map(s=>'<option value="'+esc(s.id)+'">'+esc(s.label)+(s.scale?'':' (своя шкала)')+'</option>').join('');
 const preferred=opts.find(x=>x.scale&&x.scale.subject==='Математика')||opts.find(x=>x.scale)||opts[0];
 if(preferred)el('subject').value=preferred.id;
 el('local').checked=false;el('local').disabled=false;resetMark();
}
function resetMark(){const s=opts.find(o=>o.id===value('subject'))?.scale;el('local').checked=!s;el('local').disabled=!s;
 for(const k of ['max','three','four','five'])el(k).value='';
 if(s)el('points').value=String(s.ranges[2][0]);else el('points').value='';
 renderMark();
}
function renderMark(){
 const opt=opts.find(o=>o.id===value('subject')),s=opt?.scale,useLocal=el('local').checked;
 el('local-fields').hidden=!useLocal;
 const msg=el('mark-result');
 try{const ranges=useLocal?makeScale(value('max'),value('three'),value('four'),value('five')):s?.ranges;
 const v=mark(ranges,value('points'));
 msg.innerHTML='<p class="sk-itogo">Отметка: '+v.grade+'</p><p>'+(v.next===null?'Это верхняя отметка.':'До отметки «'+(v.grade+1)+'»: '+v.next+' балл'+(v.next%10===1&&v.next%100!==11?'':v.next%10>=2&&v.next%10<=4&&!(v.next%100>=12&&v.next%100<=14)?'а':'ов'))+'</p><p>Шкала: '+ranges.map((r,i)=>'«'+(i+2)+'» '+rangeText(r)).join('; ')+'. Максимум '+v.max+'.</p><p>'+(useLocal?'По введённой вами шкале.':'Это рекомендованная шкала 2027 года. Отметку в журнал ставит школа.')+'</p>';
 }catch(e){msg.textContent=(opt&&!s?'Для этого предмета общей шкалы у нас нет: впишите границы, которые назвал учитель. ':'')+e.message;}
}
function plan(){try{currentPlan=prep(value('plan-grade'),value('plan-date'),value('per-week'),reference());el('plan-result').innerHTML=currentPlan.length?'<p class="sk-itogo">Дней подготовки: '+currentPlan.length+'</p><details><summary>Календарь по дням</summary><table class="vprdv-table"><thead><tr><th>Дата</th><th>Что повторить</th></tr></thead><tbody>'+currentPlan.map(r=>'<tr><th>'+date(r.date)+' '+r.weekday+'</th><td><strong>'+esc(r.subject)+'</strong><br>'+esc(r.task)+'</td></tr>').join('')+'</tbody></table></details>':'<p>До указанной даты не осталось дней для подготовки.</p>';}catch(e){currentPlan=[];el('plan-result').textContent=e.message;}el('plan-pdf').disabled=!currentPlan.length;el('plan-ics').disabled=!currentPlan.length;}
function download(data,name,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
async function pdf(t,kind){const status=el(kind+'-status');t.disabled=true;status.textContent='Готовим PDF…';try{const [{myPdf,prepPdf},{savePdf},fonts]=await Promise.all([import('./engine/vpr27-pdf.js'),import('./save-pdf.js'),Promise.all(['Regular','Bold'].map(async n=>{const r=await fetch(new URL('../fonts/PTSans-'+n+'.ttf',import.meta.url));if(!r.ok)throw Error('Шрифт недоступен');return new Uint8Array(await r.arrayBuffer());}))]);const b=kind==='my'?await myPdf(value('grade'),reference(),value('school-date'),fonts):await prepPdf(value('plan-grade'),currentPlan,value('plan-date'),fonts);savePdf(b,'vpr-2027-'+kind+'.pdf',t);status.textContent='PDF готов.';}catch{status.textContent='Не удалось собрать PDF. Попробуйте ещё раз.';}finally{t.disabled=kind==='my'?!currentMyValid:!currentPlan.length;}}
root.addEventListener('input',e=>{const k=e.target.id.slice(4);if(k==='grade'||k==='school-date')my();if(k==='mark-grade')subjects();if(k==='subject')resetMark();if(['points','local','max','three','four','five'].includes(k))renderMark();if(['plan-grade','plan-date','per-week'].includes(k))plan();if(e.target.matches('input,select'))schitaem('vpr27');});
root.addEventListener('change',e=>{if(e.target.tagName==='SELECT')e.target.dispatchEvent(new Event('input',{bubbles:true}));});
root.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;if(t.id==='v27-my-pdf')await pdf(t,'my');if(t.id==='v27-plan-pdf')await pdf(t,'plan');if(t.id==='v27-plan-ics'){download(ics(currentPlan),'vpr-2027-plan.ics','text/calendar;charset=utf-8');el('plan-status').textContent='Файл календаря готов.';}});
my();subjects();plan();try{gotovo('vpr27');}catch{root.dataset.gotovo='1';}
