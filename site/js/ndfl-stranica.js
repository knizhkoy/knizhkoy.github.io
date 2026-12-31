import {GODY,MESYACY,dengi,fmt,zarplata,deti,vozvrat,prodazha,arenda} from './engine/ndfl.js';
import {godSeychas,gotovo,schitaem} from './engine/zadachka.js';
import {shirina} from './engine/shirina.js';
const $=id=>document.getElementById(id),root=$('ndfl');
const get=id=>dengi($(id).value),year=()=>Number($('nl-year').value);
const int=(id,max)=>{const s=$(id).value;if(!/^\d{1,3}$/.test(s)||Number(s)>max)throw Error('Проверьте число в поле.');return Number(s);};
const p=(t)=>'<p>'+t+'</p>';
const money=x=>fmt(x).replace(/(\d) (?=\d)/g,'$1\u00a0');
const tochka=s=>s.replaceAll('руб..','руб.');
let reports={};
function run(id,fn){try{const {html,report}=fn(),open=$(id).querySelector('details')?.open;$(id).innerHTML=tochka(html);if(open)$(id).querySelector('details').open=true;reports[id]=report.map(tochka);}catch(e){$(id).textContent=e.message;delete reports[id];}}
function salary(){run('nl-salary-result',()=>{
 const v=zarplata(get('nl-salary'),$('nl-mode').value,year());const r=v.rows;
 const summary='За год: начислено '+money(v.gross)+', НДФЛ '+money(v.tax)+', на руки '+money(v.net)+'.';
 const events=r.filter(x=>x.reached.length).map(x=>x.month+': '+x.reached.join(', ')).join('; ');
 const html=p('<b>На руки за первый месяц: '+money(r[0].net)+'</b>')+p(summary)+p(events?'Новые ступени: '+events+'.':'Ставка не меняется.')+(r.some(x=>x.ambiguous)?p('Из-за округления возможны два начисления. Выбрано меньшее.'): '')+
 '<details><summary>По месяцам</summary><div class="ndfl-months">'+r.map(x=>'<div class="ndfl-month"><b>'+x.month+'</b><dl><dt>Начислено</dt><dd>'+money(x.gross)+'</dd><dt>Налог</dt><dd>'+money(x.tax)+'</dd><dt>На руки</dt><dd>'+money(x.net)+'</dd><dt>Верхняя ставка</dt><dd>'+x.rate+' %</dd></dl></div>').join('')+'</div></details>';
 return {html,report:['Зарплата за '+year()+' год',summary,events?'Новые ступени: '+events:'Ставка не меняется.',...r.map(x=>x.month+': '+money(x.gross)+' | налог '+money(x.tax)+' | на руки '+money(x.net))]};
 });}
function children(){
 run('nl-child-result',()=>{
 const count=int('nl-child-count',20);
 const parsed=String($('nl-child-orders').value).trim();
 const disabled=String($('nl-child-disabled').value).trim();
 function list(s){if(!s)return [];if(!/^\d+(?:[ ,;]+\d+)*$/.test(s))throw Error('Укажите номера детей через пробел.');const a=s.split(/[ ,;]+/).map(Number);if(a.some(x=>x<1||x>count)||new Set(a).size!==a.length)throw Error('Номера должны быть разными и не больше числа детей.');return a;}
 const orders=list(parsed),d=list(disabled);if(d.some(x=>!orders.includes(x)))throw Error('Укажите инвалидность только для ребёнка с правом на вычет.');
 const r=deti(get('nl-child-income'),orders,d,$('nl-child-double').checked,year());
 const a='Вычет за месяц: '+money(r.monthly)+'.',b=r.ended?'Первый месяц без вычета: '+r.ended.toLowerCase()+'. Доход превысил предел.':'Предел дохода не превышен за год.',c='Экономия НДФЛ за год: '+money(r.savings)+'.';
 return {html:p('<b>'+c+'</b>')+p(a)+p(b)+p('Всего уменьшено доходов: '+money(r.ded)+'.'),report:['Вычеты на детей за '+year()+' год',a,b,c,'Уменьшение доходов: '+money(r.ded)]};
 });}
function refund(){
 run('nl-refund-result',()=>{
 const r=vozvrat({year:year(),base:get('nl-base'),paid:get('nl-paid'),buy:get('nl-buy'),interest:get('nl-interest'),buyUsed:get('nl-buy-used'),interestUsed:get('nl-interest-used'),medical:get('nl-med'),study:get('nl-study'),sport:get('nl-sport'),otherSocial:get('nl-other-social'),expensive:get('nl-expensive'),childStudy:get('nl-study-child'),childCount:1,otherChildUsed:get('nl-study-child-used')});
 const lines=['Покупка жилья: '+money(r.housing),'Проценты по ипотеке: '+money(r.mortgage),'Общие социальные расходы: '+money(r.social),'Обучение ребёнка: '+money(r.child),'Всего доступно вычетов: '+money(r.available),'Уменьшена налоговая база: '+money(r.applied),'Налог до вычетов: '+money(r.before),'Налог после вычетов: '+money(r.after),'К возврату: '+money(r.refund)];
 return {html:p('<b>'+lines[8]+'</b>')+lines.slice(0,8).map(p).join('')+p('Вернуть можно не больше налога, который вы уплатили за год.'),report:['Возврат налога за '+year()+' год',...lines]};
 });}
function other(){
 const type=$('nl-other-type').value;
 $('nl-sale-fields').hidden=type==='rent';$('nl-rent-fields').hidden=type!=='rent';$('nl-flat-fields').hidden=type!=='flat';
 run('nl-other-result',()=>{
 const g=GODY[year()],additional=get('nl-add-base');
 if(type==='rent'){const income=get('nl-rent-income')*BigInt(int('nl-rent-months',12));const tax=arenda({income,additional,year:year()});const lines=['Доход от аренды: '+money(income),'Дополнительный НДФЛ: '+money(tax)];return {html:p('<b>'+lines[1]+'</b>')+p(lines[0]),report:['Аренда жилья за '+year()+' год',...lines]};}
 const minimum=type==='car'?g.carTerm:Number($('nl-flat-term').value);
 const coef=type==='flat'?get('nl-coef'):0n;if(coef>100n)throw Error('Кадастровый коэффициент должен быть от 0 до 1.');
 const r=prodazha({type,year:year(),price:get('nl-sale-price'),term:int('nl-term',100),minimum,exempt:type==='flat'&&$('nl-exempt').checked,kadastr:type==='flat'?get('nl-kadastr'):0n,coef,expenses:get('nl-expenses'),used:get('nl-sale-used'),additional});
 const lines=['Доход для налога: '+money(r.income),'Вычет или расходы: '+money(r.ded),'Облагаемая база: '+money(r.base),'Дополнительный НДФЛ: '+money(r.tax)];
 if(r.free)lines.push('Освобождение по сроку владения или подтверждённой льготе.');
 return {html:p('<b>'+lines[3]+'</b>')+lines.filter((_,i)=>i!==3).map(p).join(''),report:['Продажа имущества за '+year()+' год',...lines]};
 });}
function update(){salary();children();refund();other();$('nl-year-note').textContent=year()===2027?'С 01.01.2027 большинство доходов суммируется для пятиступенчатой шкалы, включая продажи имущества, дивиденды и проценты по вкладам.':'В 2026 году для продажи имущества действует отдельная шкала 13/15 %, для зарплаты и аренды – 13–22 %.';$('nl-add-note').textContent=year()===2027?'Укажите прочую облагаемую базу, входящую в общую шкалу, после её вычетов.':'Для продажи – прочую базу пассивных доходов после вычетов; для аренды – прочую основную базу, например зарплату.';}
root.addEventListener('input',()=>{schitaem('ndfl');update();});root.addEventListener('change',()=>{schitaem('ndfl');update();});
function pdfPage(lines){
 const out=[{t:lines[0],x:12,y:19,size:6.4,sleva:true,zhirno:true}];let y=34;
 for(const line of lines.slice(1)){
  let st='';const rows=[];for(const word of line.split(' ')){const next=(st+' '+word).trim();if(st&&shirina(next,4.4,false)>172){rows.push(st);st=word;}else st=next;}if(st)rows.push(st);
  for(const t of rows){out.push({t,x:12,y,size:4.4,sleva:true});y+=6;}y+=2;
 }
 out.push({t:'Справочный расчёт. Точный делает бухгалтерия или ФНС.',x:12,y:278,size:4.2,sleva:true});return out;
}
$('nl-pdf').addEventListener('click',async()=>{
 const pages=Object.values(reports).map(pdfPage);if(!pages.length){$('nl-pdf-status').textContent='Сначала заполните поля.';return;}
 const button=$('nl-pdf');button.disabled=true;$('nl-pdf-status').textContent='Готовим файл…';
 try{
  const [{shrift,holst},{savePdf}]=await Promise.all([import('./engine/holst.js'),import('./save-pdf.js')]);
  let bytes;
  try{const {listyPdf}=await import('./engine/list-pdf.js');const fonts=await Promise.all([shrift('Regular'),shrift('Bold')]);bytes=await listyPdf(pages,fonts,'Расчёт НДФЛ');}
  catch{const {PDFDocument}=await import('../vendor/pdf-lib.esm.min.js');const doc=await PDFDocument.create(),k=72/25.4;doc.setTitle('Расчёт НДФЛ');for(const page of pages){const canvas=await holst(page,{okno:[0,0,210,297],k:200/25.4,vid:q=>({vnutri:q.c||'#222222'}),fon:'#fff'});try{const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PDF')),'image/png'));const image=await doc.embedPng(await blob.arrayBuffer());doc.addPage([210*k,297*k]).drawImage(image,{x:0,y:0,width:210*k,height:297*k});}finally{canvas.width=canvas.height=1;}}bytes=await doc.save();}
  await savePdf(bytes,'Расчёт-НДФЛ.pdf',button);$('nl-pdf-status').textContent='Лист готов.';
 }catch{$('nl-pdf-status').textContent='Не получилось скачать PDF. Попробуйте снова.';}finally{button.disabled=false;}
});
godSeychas('nl-year');update();gotovo('ndfl');
