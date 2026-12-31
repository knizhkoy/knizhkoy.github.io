import {money,fmt,deduction,payroll,inverse,partial,extras,delay,MONTHS,dateFmt} from './engine/zarpl.js';
import {UPDATED} from './engine/zarpl-dannye.js';
import {annualPdfParts} from './engine/zarpl-pdf.js';
import {godSeychas,gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id), root=typeof document==='undefined'?null:$('zarpl');
const val=id=>$(id).value, get=id=>money(val(id));
const P=t=>'<p>'+t+'</p>', rub=n=>fmt(n)+' руб.', big=t=>'<p class="sk-itogo"><b>'+t+'</b></p>';
let latest=null;
function updateSalary(){
 const open=$('zp-rows')?.open;latest=null;
 const y=Number(val('zp-year')), reverse=val('zp-mode')==='net';
 $('zp-sum-label').textContent=reverse?'На руки за первый месяц, руб.':'Оклад без районного коэффициента, руб.';
 try{
  const amount=get('zp-sum'),d=deduction({first:$('zp-child1').checked,second:$('zp-child2').checked,next:val('zp-child3'),disabled:val('zp-disabled'),double:$('zp-double').checked});
  const args={year:y,start:val('zp-start'),coef:val('zp-coef'),children:d};
  const r=reverse?inverse({...args,net:amount}):payroll({...args,base:amount});latest={r,year:y};
  const events=r.rows.filter(z=>z.change||z.regionChange).map(z=>MONTHS[z.month-1]+' – '+(z.change?z.rate+' % зарплата':'')+(z.change&&z.regionChange?', ':'')+(z.regionChange?z.regRate+' % районная часть':''));
  const endDed=r.rows.find(z=>z.active&&z.deduction===0n&&d>0n);
  const main=reverse?'Оклад '+(r.exact?'= ':'≈ ')+rub(r.base):'На руки = '+rub(r.first.net);
  const totals=P('Начислено за первый месяц: '+rub(r.first.gross))+P('НДФЛ: '+rub(r.first.tax))+P('Районная часть: '+rub(r.first.region))+P('Вычет на детей: '+rub(r.first.deduction));
  const cards=r.rows.filter(z=>z.active).map(z=>'<article class="zarpl-month"><h3>'+MONTHS[z.month-1]+'</h3><dl><dt>Начислено</dt><dd>'+rub(z.gross)+'</dd><dt>НДФЛ</dt><dd>'+rub(z.tax)+'</dd><dt>На руки</dt><dd>'+rub(z.net)+'</dd><dt>Ставка*</dt><dd>'+z.rate+' %'+(z.regRate?' / '+z.regRate+' %':'')+'</dd><dt>С начала года</dt><dd>'+rub(z.accrued)+'</dd><dt>НДФЛ с начала года</dt><dd>'+rub(z.cumulativeTax)+'</dd><dt>На руки с начала года</dt><dd>'+rub(z.cumulativeNet)+'</dd></dl></article>').join('');
  $('zp-result').innerHTML=big(main)+totals+(reverse?P('Фактически на руки: '+rub(r.first.net)):'')+(reverse&&!r.exact?P('Точной суммы с этим коэффициентом нет. Показан ближайший оклад.'):reverse&&r.alternatives>1?P('Из-за округления подходят несколько окладов. Показан меньший.'):'')+
   '<div class="zarpl-annual"><h3>Итого за '+y+' год</h3>'+P('Начислено: '+rub(r.total))+P('НДФЛ: '+rub(r.tax))+P('На руки: '+rub(r.net))+P('Стоимость для работодателя по общему тарифу без травматизма: '+rub(r.cost))+'</div>'+
   P(events.length?'Переходы на новую ступень: '+events.join('; ')+'.':'Ставка за период не повышается.')+
   (endDed?P('Первый месяц без детского вычета: '+MONTHS[endDed.month-1]+'.'):'')+
   '<details id="zp-rows"'+(open?' open':'')+'><summary>Помесячный расчёт</summary><p>* Верхняя ставка; после косой черты ставка районной части.</p><div class="zarpl-months">'+cards+'</div></details>';
  $('zp-pdf').disabled=false;
 }catch(e){$('zp-result').textContent=e.message;$('zp-pdf').disabled=true;}
}
function updatePartial(){
 try{const r=partial({salary:get('zp-part-salary'),from:val('zp-from'),to:val('zp-to')});
  $('zp-part-result').innerHTML=big('Начислено '+(r.rounded?'≈ ':'= ')+rub(r.amount))+P('Рабочих дней в месяце: '+r.days+'. Отработано: '+r.worked+'.')+P('Норма часов по пятидневке: '+r.hours+'.')+P('Дней до 15-го: '+r.half+'.')+P('За первую половину: '+rub(r.advance))+P('За вторую половину: '+rub(r.second))+P('Суммы до НДФЛ.');
 }catch(e){$('zp-part-result').textContent=e.message;}
}
function updateExtra(){
 try{const r=extras({day:val('zp-extra-date'),rate:get('zp-rate'),nightRate:get('zp-night-rate'),overtime:val('zp-ot'),prior:val('zp-prior'),night:val('zp-night'),weekIn:val('zp-week-in'),weekOut:val('zp-week-out')});
  $('zp-extra-result').innerHTML=big('Доплата '+(r.rounded?'≈ ':'= ')+rub(r.total))+P('Сверхурочные: '+rub(r.over))+P('Ночные: '+rub(r.night))+P('Выходной или праздник: '+rub(r.holiday))+P('До НДФЛ. Каждая доплата округлена до копеек.');
 }catch(e){$('zp-extra-result').textContent=e.message;}
}
function updateDelay(){
 const futureBox=$('zp-future-box');futureBox.hidden=val('zp-paid')<='2026-12-31';
 try{
  let future=[];
  if(!futureBox.hidden){const lines=val('zp-future').trim();if(lines)future=lines.split(/\n/).map(s=>{const m=/^\s*(\d{2})\.(\d{2})\.(\d{4})\s+([\d,.]+)\s*$/.exec(s);if(!m)throw Error('Введите дату ДД.ММ.ГГГГ и ставку через пробел, по одной строке.');return [m[3]+'-'+m[2]+'-'+m[1],m[4]];});}
  const r=delay({amount:get('zp-debt'),due:val('zp-due'),paid:val('zp-paid'),future});
  $('zp-delay-result').innerHTML=big('Компенсация '+(r.rounded?'≈ ':'= ')+rub(r.compensation))+P('Календарных дней просрочки: '+r.days+'.')+r.parts.map(p=>P(dateFmt(p.from)+' – '+dateFmt(p.to)+': '+p.days+' дн., ставка '+fmt(p.rate)+' %.')).join('')+(r.assumption?P('Для будущих дат использованы введённые вами ставки. Проверьте их на сайте Банка России.'):'');
 }catch(e){$('zp-delay-result').textContent=e.message;}
}
async function download(){
 if(!latest)return;const b=$('zp-pdf'),s=$('zp-pdf-status');b.disabled=true;s.textContent='Готовим файл…';
 try{
  const pages=annualPdfParts(latest.r,latest.year);
  const [{shrift,holst},{savePdf}]=await Promise.all([import('./engine/holst.js'),import('./save-pdf.js')]);
  let bytes;
  try{
   const {listyPdf}=await import('./engine/list-pdf.js');
   const fonts=(await Promise.all([shrift('Regular'),shrift('Bold')])).map(x=>new Uint8Array(x));
   bytes=await listyPdf(pages,fonts,'Расчёт зарплаты');
  }catch{
   const {PDFDocument}=await import('../vendor/pdf-lib.esm.min.js');
   const doc=await PDFDocument.create(),k=72/25.4;doc.setTitle('Расчёт зарплаты');
   for(const page of pages){
    const canvas=await holst(page,{okno:[0,0,210,297],k:200/25.4,vid:q=>({vnutri:q.c||'#222222'}),fon:'#fff'});
    try{const blob=await new Promise((res,rej)=>canvas.toBlob(x=>x?res(x):rej(Error('PDF')),'image/png'));const image=await doc.embedPng(new Uint8Array(await blob.arrayBuffer()));doc.addPage([210*k,297*k]).drawImage(image,{x:0,y:0,width:210*k,height:297*k});}finally{canvas.width=canvas.height=1;}
   }bytes=await doc.save();
  }
  await savePdf(bytes,'Расчёт-зарплаты.pdf',b);s.textContent='Файл готов.';
 }catch{s.textContent='Не получилось собрать PDF. Попробуйте снова.';}finally{b.disabled=!latest;}
}
if(root){
 godSeychas('zp-year');
 const map={'zp-payroll':updateSalary,'zp-part':updatePartial,'zp-extra':updateExtra,'zp-delay':updateDelay};
 for(const [id,fn] of Object.entries(map)){ $(id).addEventListener('input',()=>{schitaem('zarpl');fn();});$(id).addEventListener('change',()=>{schitaem('zarpl');fn();});fn();}
 $('zp-pdf').addEventListener('click',download);
 $('zp-data').textContent='Данные проверены '+UPDATED+'.';
 gotovo('zarpl');
}
