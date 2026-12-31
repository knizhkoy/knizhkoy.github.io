import {calc,period,holidayDates,accrual,comparison,MES,fmt,ru,YEARS} from './engine/otpusk.js';
import {raschetListy} from './engine/otpusk-list.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const item=(s,v)=>'<p class="otpusk-result"><span>'+s+'</span><b>'+v+'</b></p>',rub=k=>(fmt(k)+' руб.').replace(/(\d) (?=\d)/g,'$1\u00a0');
export async function zapusk(){
 const root=document.getElementById('otpusk');if(!root||root.dataset.gotovo)return;const {gotovo,schitaem}=await import('./engine/zadachka.js'),f=k=>root.querySelector('#ot-'+k),val=k=>f(k).value;
 let p=[],r=null,key='',cache=new Map(),pdfBusy=false;
 function draw(){
  for(const tr of f('rows').children)cache.set(tr.dataset.key,{salary:tr.querySelector('[data-salary]').value,bonus:tr.querySelector('[data-bonus]').value,excluded:tr.querySelector('[data-ex]').value});
  p=period(val('start'),val('hire'));const k=p.map(x=>x.key+':'+x.available).join(';');
  if(k!==key){key=k;f('rows').innerHTML=p.map(x=>{const v=cache.get(x.key)||{salary:val('salary'),bonus:'0',excluded:'0'};return '<tr data-key="'+x.key+'"><td>'+MES[x.month-1]+' '+x.year+'<br><small>'+x.available+' из '+x.days+' календ. дней</small></td><td><label>Заработок, руб.<input data-salary value="'+esc(v.salary)+'" inputmode="decimal" maxlength="18"></label></td><td><label>Премия, руб.<input data-bonus value="'+esc(v.bonus)+'" inputmode="decimal" maxlength="18"></label></td><td><label>Исключаемые дни<input data-ex value="'+esc(v.excluded)+'" inputmode="numeric" maxlength="2"></label></td></tr>';}).join('');}
  for(const tr of f('rows').children){const field=tr.querySelector('[data-salary]');field.disabled=val('mode')==='same';if(field.disabled)field.value=val('salary');}
 }
 function update(){f('salary-label').hidden=val('mode')!=='same';f('raise-fields').hidden=!f('raise').checked;
 try{draw();const rows=Array.from(f('rows').children,tr=>({salary:tr.querySelector('[data-salary]').value,bonus:tr.querySelector('[data-bonus]').value,excluded:tr.querySelector('[data-ex]').value}));if(val('mode')==='same'&&p.some((x,i)=>x.available<x.days||Number(rows[i].excluded)>0))throw Error('При неполном месяце выберите «По месяцам» и введите фактический заработок за оставшиеся дни.');
 const raise=f('raise').checked?{old:val('old'),now:val('new'),month:val('raise-month')}:null;
 r=calc({start:val('start'),hire:val('hire'),days:val('days'),rows,annual:val('annual'),raise,base:val('base'),fullMinimum:f('minimum').checked,payYear:val('tax-year')==='auto'?null:val('tax-year')});
 f('result').innerHTML=item('Учитываемый заработок',rub(r.earned))+item('Расчётные дни',fmt(r.norm))+item('Средний дневной заработок',rub(r.avg))+item('Начислено',rub(r.gross))+item('НДФЛ ('+r.taxYear+')',rub(r.tax))+item('На руки',rub(r.net))+item('Последний день отпуска',ru(r.last))+item('Выход на работу (пятидневка)',r.next?ru(r.next):'Уточните график следующего года')+item('Выплатить не позднее',r.pay?ru(r.pay):'Уточните календарь')+item('Праздники не оплачиваются',r.hols.length?r.hols.map(ru).join(', '):'Нет')+(r.floor?'<p>Учтён федеральный МРОТ.</p>':'');f('pdf').disabled=pdfBusy;
 }
 catch(e){r=null;f('result').textContent=e.message;f('pdf').disabled=true;}
 }
 function saldo(){try{const a=accrual({hire:val('hire2'),asof:val('asof'),used:val('used'),annual:val('annual-days'),excluded:val('ex-staj'),avg:val('avg')});f('saldo').innerHTML=item('Учтено месяцев',a.months)+item('Начислено дней',fmt(a.earned))+item('Остаток дней',fmt(a.balance))+item('Дней для компенсации',fmt(a.compDays))+item('Компенсация до НДФЛ',rub(a.compensation));}catch(e){f('saldo').textContent=e.message;}}
 function compare(){try{const a=comparison(Number(val('year')),val('oklad'),val('compare-days'));f('compare-result').innerHTML='<p>Отпуск: '+rub(a[0].leave)+' до НДФЛ в каждом месяце. Начало – первый рабочий день.</p><div class="sk-shirokaya"><table class="sheets otpusk-compare"><thead><tr><th>Месяц</th><th>Рабочие дни</th><th>Зарплата + отпускные, руб.</th></tr></thead><tbody>'+a.map(x=>'<tr><td>'+MES[x.m-1]+'<br><small>с '+ru(x.start)+'</small></td><td>'+x.working+'<br><small>в отпуске '+x.miss+'</small></td><td>'+rub(x.total).replace(' руб.','')+'<br><small>зарплата '+rub(x.salary).replace(' руб.','')+'</small></td></tr>').join('')+'</tbody></table></div>';}catch(e){f('compare-result').textContent=e.message;}}
 for(const id of ['start','hire','days','mode','salary','annual','raise','old','new','raise-month','minimum','base','tax-year'])f(id).addEventListener('input',()=>{schitaem('otpusk');update();});f('rows').addEventListener('input',()=>{schitaem('otpusk');update();});
 for(const id of ['hire2','asof','used','annual-days','ex-staj','avg'])f(id).addEventListener('input',()=>{schitaem('otpusk');saldo();});for(const id of ['year','oklad','compare-days'])f(id).addEventListener('input',()=>{schitaem('otpusk');compare();});
 f('pdf').addEventListener('click',async()=>{if(!r)return;pdfBusy=true;f('pdf').disabled=true;try{const pages=raschetListy(r),{listyPdf}=await import('./engine/list-pdf.js'),{shrift}=await import('./engine/holst.js'),{savePdf}=await import('./save-pdf.js');const bytes=await listyPdf(pages,await Promise.all([shrift('Regular'),shrift('Bold')]),'Расчёт отпускных');await savePdf(bytes,'raschet-otpusknyh.pdf',f('pdf'));f('note').textContent='';}catch{f('note').textContent='Не удалось собрать PDF. Попробуйте ещё раз.';}finally{pdfBusy=false;f('pdf').disabled=!r;}});
 f('mode').addEventListener('change',()=>{f('details').open=val('mode')==='monthly';});
 update();saldo();compare();gotovo('otpusk');
}
if(typeof document!=='undefined')zapusk();
