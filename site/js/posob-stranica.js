import {family,calendar,refusal,showDate,money,ageMonths,CHECKS} from './engine/posob.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id);
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const root=$('posob');
if(root){
 let counted=false;
 const count=()=>{if(!counted){counted=true;schitaem('posob');}};
 const value=id=>$(id).value, checked=id=>$(id).checked;
 const now=new Date(), today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 if(today>='2027-01-01'&&today<='2027-12-31')$('ps-asof').value=today;
 const defaults=i=>i===0?'2026-12-15':i===1?'2022-05-10':'2018-06-01';
 function childRows(){
  const n=Number(value('ps-count')), old=[];
  for(const row of $('ps-children').querySelectorAll('[data-child]')){const i=Number(row.dataset.child);old[i]={birth:$('ps-birth-'+i).value,student:$('ps-student-'+i).checked,disabled:$('ps-disabled-'+i).checked};}
  if(!Number.isInteger(n)||n<0||n>15)return;
  $('ps-children').innerHTML=Array.from({length:n},(_,i)=>{const c=old[i]||{birth:defaults(i)};return '<fieldset class="posob-child" data-child="'+i+'"><legend>Ребёнок '+(i+1)+'</legend><label for="ps-birth-'+i+'">Дата рождения</label><input id="ps-birth-'+i+'" type="date" value="'+esc(c.birth)+'" min="1900-01-01" max="2027-12-31" autocomplete="off"><div class="posob-age" id="ps-age-'+i+'"></div><label class="posob-check"><input id="ps-student-'+i+'" type="checkbox"'+(c.student?' checked':'')+'>Учится очно (18 лет и старше)</label><label class="posob-check"><input id="ps-disabled-'+i+'" type="checkbox"'+(c.disabled?' checked':'')+'>Есть инвалидность (до 18 лет)</label></fieldset>';}).join('');
 }
 const source=c=>'<a href="'+esc(c.source)+'" target="_blank" rel="noopener noreferrer">Условия на официальном сайте</a>';
 function card(c){
  return '<article class="posob-card"><h3>'+esc(c.title)+'</h3><p class="posob-sum">'+esc(c.sum)+'</p><p>'+esc(c.note)+'</p><details class="posob-det"><summary>Условия, документы и сроки</summary><p>'+esc(c.info)+'</p><dl><dt>Кто платит / оформляет</dt><dd>'+esc(c.who)+'</dd><dt>Куда обратиться</dt><dd>'+esc(c.where)+'</dd><dt>Срок</dt><dd>'+esc(c.deadline)+'</dd><dt>Документы</dt><dd>'+esc(c.docs)+'</dd><dt>Без заявления?</dt><dd>'+esc(c.auto)+'</dd></dl><p>'+source(c)+(c.id==='unified'||c.id==='pregnant'?' · <a href="../kalkulyator-edinogo-posobiya/">Калькулятор единого пособия</a>':'')+(c.id==='maternity'?' · <a href="../kalkulyator-dekretnyh/">Калькулятор декретных</a>':'')+(c.id==='capital'||c.id==='capitalMonthly'?' · <a href="../kalkulyator-materinskogo-kapitala/">Материнский капитал</a>':'')+'</p></details></article>';
 }
 function solve(){
  const n=Number(value('ps-count')),pregnant=checked('ps-pregnant'),parents=value('ps-parents'),advanced=$('ps-extra').open;
  $('ps-weeks-wrap').hidden=!pregnant;$('ps-other-wrap').hidden=parents==='1';
  try{
   const children=Array.from({length:n},(_,i)=>{const birth=value('ps-birth-'+i);let age=ageMonths(birth,value('ps-asof'));$('ps-age-'+i).textContent='Возраст: '+Math.floor(age/12)+' г. '+age%12+' мес.';return {birth,student:checked('ps-student-'+i),disabled:checked('ps-disabled-'+i)};});
   const r=family({asof:value('ps-asof'),parents,children,mom:value('ps-mom'),other:parents==='2'?value('ps-other'):'none',pregnant,weeks:pregnant?value('ps-weeks'):null,cap:value('ps-cap'),maternal:value('ps-maternal')==='yes',annual:advanced?value('ps-income'):'',members:advanced?value('ps-members'):'',pmPrevious:advanced?value('ps-pm'):'',adoptDate:advanced?value('ps-adopt'):'',disabledAdult:advanced&&checked('ps-adult-disabled'),conscript:advanced&&checked('ps-conscript'),survivor:advanced&&checked('ps-survivor')});
   $('ps-answer').innerHTML='<p class="sk-itogo">Может быть положено: '+r.list.length+' '+(r.list.length===1?'мера':r.list.length>=2&&r.list.length<=4?'меры':'мер')+' поддержки</p><p>'+esc(r.warning)+'</p>'+(r.waitIndex?'<p>Выбрана дата после 1 февраля 2027 года, а суммы на странице – ещё до февральской индексации. Уточните новые размеры в СФР.</p>':'')+(r.avg===null?'':'<p>Грубый ориентир дохода на человека в месяц ≈ '+esc(money(r.avg))+' (введённый годовой доход : 12 : '+r.members+'). Для каждой выплаты СФР применяет свои правила.</p>')+(r.familyComparison&&r.list.some(c=>c.id==='family')?'<p>Семейная выплата: порог дохода = '+esc(money(r.familyComparison.threshold))+' в месяц на человека. По введённым данным '+(r.familyComparison.within?'доход не превышает порог':'доход выше порога')+'. Это только одна из проверок.</p>':'')+(r.multi?'<p>Проверьте статус многодетной семьи и отдельные меры для неё.</p>':'')+(r.list.length?r.list.map(card).join(''):'<p>По указанным данным основные выплаты не подобраны. При изменении обстоятельств проверьте условия снова.</p>')+'<p>Дополнительно проверьте региональные выплаты в соцзащите или на Госуслугах. Суммы здесь не складываются: некоторые меры нельзя совмещать.</p>';
  }catch(e){$('ps-answer').textContent=e.message||'Проверьте поля.';}
 }
 function timeline(){
  const kind=value('ps-kind'),advanced=$('ps-cal-more').open;
  try{
   const r=calendar({birth:value('ps-birthdate'),kind,asof:value('ps-asof'),end:advanced?value('ps-end'):''});
   const grouped={};for(const q of r){const m=q.when.slice(0,7);(grouped[m]||(grouped[m]=[])).push(q);}
   const html=Object.entries(grouped).map(([month,qs])=>'<li><strong>'+new Intl.DateTimeFormat('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(month+'-01T00:00:00Z'))+'</strong><ul>'+qs.map(q=>'<li><span class="posob-date">'+showDate(q.when)+'</span> '+esc(q.what)+(q.past?' <small>(дата уже прошла)</small>':q.today?' <small>(выбранная дата)</small>':'')+'</li>').join('')+'</ul></li>').join('');
   $('ps-calendar').innerHTML='<p class="sk-itogo">Календарь '+(kind==='expected'?'по предполагаемой дате':'по дате рождения')+'</p><p>Ориентиры рассчитаны по календарным месяцам. Не откладывайте заявление до последнего дня. Дата окончания отпуска берётся из документов, а не из даты рождения.</p><ol class="posob-timeline">'+html+'</ol><details class="posob-det"><summary>Помесячный план первого года</summary>'+firstYear(value('ps-birthdate'))+'</details>';
  }catch(e){$('ps-calendar').textContent=e.message||'Проверьте дату.';}
 }
 function firstYear(birth){
  const d=new Date(birth+'T00:00:00Z');
  const reminders=['Рождение: проверить оформление выплат и сертификата.','Проверить поступление денег и уведомления.','Проверить, нужен ли ещё документ.','Проверить выплату по уходу после окончания декрета, если отпуск закончился.','Сверить поступления с решениями СФР.','Не откладывать обращение за выплатами с рождения.','Шестимесячный срок: сверить дату выше.','Проверить остаток маткапитала, если из него идёт выплата.','Сохранить уведомления и реквизиты решений.','Сверить назначенную сумму с поступлениями.','Проверить дату окончания назначений.','Подготовить сведения для продления, если оно скоро.'];
  return '<ol class="posob-months">'+reminders.map((s,i)=>{const m=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+i,1));return '<li><strong>'+new Intl.DateTimeFormat('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'}).format(m)+'</strong>: '+esc(s)+'</li>';}).join('')+'</ol>';
 }
 function refused(){try{const c=refusal(value('ps-reason'));$('ps-refusal').innerHTML='<h3>'+esc(c.title)+'</h3><p>'+esc(c.meaning)+'</p><p><strong>Что проверить:</strong> '+esc(c.next)+'</p><p>'+source(c)+'. Если вы не согласны, запросите письменное разъяснение и подайте жалобу в СФР (для налогового вычета – в ФНС). Не пропускайте сроки из уведомления.</p>';}catch(e){$('ps-refusal').textContent=e.message;}}
 root.addEventListener('input',e=>{count();if(e.target.id==='ps-count')childRows();if(e.target.id.startsWith('ps-')){if(e.target.closest('#ps-family')){solve();if(e.target.id==='ps-asof')timeline();}else if(e.target.closest('#ps-dates'))timeline();else if(e.target.id==='ps-reason')refused();}});
 root.addEventListener('change',e=>{if(e.target.tagName==='SELECT'||e.target.type==='checkbox'||e.target.type==='date'){count();if(e.target.id==='ps-count')childRows();if(e.target.closest('#ps-family')){solve();if(e.target.id==='ps-asof')timeline();}else if(e.target.closest('#ps-dates'))timeline();else if(e.target.id==='ps-reason')refused();}});
 $('ps-extra').addEventListener('toggle',solve);$('ps-cal-more').addEventListener('toggle',timeline);
 let qi=0;
 function quiz(){const q=CHECKS[qi];$('ps-quiz-q').textContent=q[0];$('ps-quiz-options').innerHTML=q[1].map((v,i)=>'<button type="button" class="btn" data-ps-choice="'+i+'">'+esc(v)+'</button>').join('');$('ps-quiz-result').textContent='';}
 $('ps-quiz-options').addEventListener('click',e=>{const b=e.target.closest('[data-ps-choice]');if(!b)return;count();const q=CHECKS[qi],correct=Number(b.dataset.psChoice)===q[2];$('ps-quiz-result').textContent=(correct?'Верно. ':'Проверьте ответ. ')+q[3];});
 $('ps-quiz-next').addEventListener('click',()=>{qi=(qi+1)%CHECKS.length;quiz();});
 childRows();solve();timeline();refused();quiz();gotovo('posob');
}
