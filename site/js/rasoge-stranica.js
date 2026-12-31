import {TITLES,STAGES,NAMES,CASES,LANGUAGE_OPTIONS,choices,exams,plan,transfer,ics,date,minsText,daysText,today} from './engine/rasoge.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const root=document.getElementById('rasoge'),el=k=>document.getElementById('ro-'+k),val=k=>el(k).value;
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const option=(v,n,s='')=>'<option value="'+esc(v)+'"'+(v===s?' selected':'')+'>'+esc(n)+'</option>';
const saved={oge:new Set(['math','ru']),ege:new Set(['prof','ru'])};
let assigned={},current=null,currentPlan=null;
const selected=()=>[...root.querySelectorAll('#ro-subjects input:checked')].map(x=>x.value);
function subjects(){
 const k=val('kind');el('subjects').innerHTML=choices(k).map(o=>'<label class="rasgz-check"><input type="checkbox" id="ro-sub-'+o.code+'" value="'+o.code+'" '+(saved[k].has(o.code)?'checked':'')+'><span>'+esc(o.label)+'</span></label>').join('');
 el('language').innerHTML=LANGUAGE_OPTIONS.filter(x=>k==='ege'||x[0]!=='chinese').map(x=>option(x[0],x[1],'english')).join('');
 assigned={};
}
function render(){
 const k=val('kind'),s=val('stage'),codes=selected();saved[k]=new Set(codes);el('lang-wrap').hidden=!codes.includes('written')&&!codes.includes('lang');
 current=null;currentPlan=null;
 try{
 const a=exams(k,s,codes,assigned,val('language'),today());current=a;
 const title=a.rows.length?'<p class="sk-itogo">'+a.rows.length+(a.rows.length===1?' дата':a.rows.length>=2&&a.rows.length<=4?' даты':' дат')+' в списке</p>':'';
 const warn=[a.conflicts.length?'Совпадают экзамены: '+a.conflicts.map(date).join(', ')+'. Выберите другую разрешённую дату или обратитесь в школу.':null,a.missing.length?'В этом периоде нет дат для: '+a.missing.join(', ')+'.':null,a.rows.some(r=>r.tentative)?'Есть несколько дат. Укажите ту, которую назначила школа.':null].filter(Boolean);
 const cards=a.rows.map(r=>'<div class="rasgz-card"><strong>'+esc(r.name)+'</strong><div>'+esc(date(r.date))+' · '+r.weekday+' · '+esc(daysText(r.days))+(r.tentative?' (предварительно)':'')+'</div><div>'+esc(minsText(r.mins))+(r.comment?' · '+esc(r.comment):'')+'</div>'+(r.take?'<div>Допустимо: '+esc(r.take)+'</div>':'')+(r.given?'<div>Средства на экзамене: '+esc(r.given)+'</div>':'')+(r.reserve.length?'<div>Резерв: '+r.reserve.map(date).join(', ')+'</div>':'')+'</div>').join('');
 el('my-result').innerHTML=title+warn.map(t=>'<p class="rasgz-alert">'+esc(t)+'</p>').join('')+cards;
 el('dates').innerHTML=a.rows.filter(r=>r.available.length>1).map(r=>'<label>'+esc(r.name)+'<select data-date-code="'+r.code+'">'+option('','Уточните дату',r.tentative?'':r.date)+r.available.map(d=>option(d,date(d),r.tentative?'':r.date)).join('')+'</select></label>').join('');
 }catch(e){el('my-result').textContent=e.message;el('dates').innerHTML='';}
 const confirmed=current&&current.rows.length&&!current.conflicts.length&&!current.missing.length&&!current.rows.some(r=>r.tentative);
 el('my-pdf').disabled=!current||!current.rows.length;el('my-ics').disabled=!confirmed;
 renderPlan();
}
function renderPlan(){
 currentPlan=null;
 try{if(!current)throw Error('Сначала отметьте экзамены выше.');currentPlan=plan(current,val('frequency'),today());
 const q=currentPlan;el('plan-result').innerHTML='<p class="sk-itogo">'+(q.rows.length?q.rows.length+' '+(q.rows.length%10===1&&q.rows.length%100!==11?'день':q.rows.length%10>=2&&q.rows.length%10<=4&&!(q.rows.length%100>=12&&q.rows.length%100<=14)?'дня':'дней')+' подготовки':'До первого экзамена дней не осталось')+'</p><p>До '+date(q.target)+'.</p>'+(q.rows.length?'<details open><summary>Первые 7 дней плана</summary><ul>'+q.rows.slice(0,7).map(r=>'<li><strong>'+date(r.date)+' '+r.day+' · '+esc(r.subject)+'</strong><br>'+esc(r.task)+'</li>').join('')+'</ul></details>'+(q.rows.length>7?'<details><summary>Остальные дни ('+(q.rows.length-7)+')</summary><ul>'+q.rows.slice(7).map(r=>'<li><strong>'+date(r.date)+' '+r.day+' · '+esc(r.subject)+'</strong><br>'+esc(r.task)+'</li>').join('')+'</ul></details>':''):'');
 }catch(e){el('plan-result').textContent=e.message;}
 el('plan-pdf').disabled=!currentPlan||!currentPlan.rows.length;
}
function transferFields(){
 const k=val('tr-kind'),cs=choices(k);const one=el('tr-first'),two=el('tr-second');const old1=one.value,old2=two.value;
 one.innerHTML=cs.map(o=>option(o.code,o.label,cs.some(x=>x.code===old1)?old1:'ru')).join('');
 two.innerHTML=cs.map(o=>option(o.code,o.label,cs.some(x=>x.code===old2)?old2:k==='oge'?'math':'base')).join('');
 el('tr-only-label').hidden=k!=='oge';if(k!=='oge')el('tr-only').checked=false;
 el('tr-second-label').hidden=val('tr-case')!=='two';
 renderTransfer();
}
function renderTransfer(){
 try{const codes=[val('tr-first')];if(val('tr-case')==='two')codes.push(val('tr-second'));
 const q=transfer(val('tr-kind'),val('tr-stage'),val('tr-case'),codes,el('tr-only').checked,today());
 el('tr-result').innerHTML='<p>'+esc(q.advice)+'</p>'+q.results.map(r=>'<p><strong>'+esc(r.name)+' · '+esc(STAGES[r.stage])+'</strong><br>'+r.dates.map(d=>date(d.date)+(d.days<0?' (прошла)':'')).join(', ')+'</p>').join('')+'<p><a href="'+q.source+'" rel="noopener">Порядок проведения ГИА</a>. Даты не заменяют решение ГЭК.</p>';
 }catch(e){el('tr-result').textContent=e.message;}
}
function localDownload(bytes,name,type){const url=URL.createObjectURL(new Blob([bytes],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
async function pdf(t,what){const status=el(what+'-status');t.disabled=true;status.textContent='Готовим PDF…';try{
 const [{myPdf,planPdf},{savePdf},fonts]=await Promise.all([import('./engine/rasoge-pdf.js'),import('./save-pdf.js'),Promise.all(['Regular','Bold'].map(async n=>{const r=await fetch(new URL('../fonts/PTSans-'+n+'.ttf',import.meta.url));if(!r.ok)throw Error('Шрифт недоступен.');return new Uint8Array(await r.arrayBuffer());}))]);
 const bytes=what==='my'?await myPdf(current,fonts):await planPdf(currentPlan,fonts);savePdf(bytes,'raspisanie-2027-'+what+'.pdf',t);status.textContent='PDF готов.';
 }catch(e){status.textContent='Не удалось собрать PDF. Попробуйте ещё раз.';}finally{t.disabled=what==='my'?!(current?.rows.length):!(currentPlan?.rows.length);}
}
root.addEventListener('change',e=>{
 const t=e.target,k=t.id;
 if(k==='ro-kind'){subjects();render();}
 else if(k==='ro-stage'){assigned={};render();}
 else if(t.closest('#ro-subjects')){if(t.checked&&['base','prof'].includes(t.value)){const other=root.querySelector('#ro-subjects input[value="'+(t.value==='base'?'prof':'base')+'"]');if(other)other.checked=false;}render();}
 else if(t.dataset.dateCode){assigned[t.dataset.dateCode]=t.value;render();}
 else if(k==='ro-language')render();
 else if(k==='ro-frequency')renderPlan();
 else if(k==='ro-tr-kind'||k==='ro-tr-case')transferFields();
 else if(k.startsWith('ro-tr-'))renderTransfer();
 if(t.matches('input,select')){schitaem('rasoge');el('my-status').textContent='';el('plan-status').textContent='';}
});
root.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;
 if(t.id==='ro-my-pdf')await pdf(t,'my');
 if(t.id==='ro-plan-pdf')await pdf(t,'plan');
 if(t.id==='ro-my-ics'){try{localDownload(ics(current),'moi-ekzameny-2027.ics','text/calendar;charset=utf-8');el('my-status').textContent='Файл календаря готов.';}catch(err){el('my-status').textContent=err.message;}}
});
subjects();render();transferFields();gotovo('rasoge');
