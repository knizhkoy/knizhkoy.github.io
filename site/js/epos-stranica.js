import {calc,period,property,propertyQuestions,rub,EXAMPLE} from './engine/epos.js';
import {PM,RULES} from './engine/epos-dannye.js';
import {godSeychas,gotovo} from './engine/zadachka.js';
const $=id=>document.getElementById('ep-'+id),v=id=>$(id).value;
const main=['year','month','kind','adults','kids','students','recipients','pm','workPm','childPm','citizenship','pregnancy','residence','special','multiple','extra'];
const M=n=>rub(n)+' руб.';
const choices=['Нет причины','Уход за ребёнком до 3 лет','Один родитель многодетной семьи','Единственный родитель','Очное обучение до 23 лет','Подтверждённая безработица (до 6 месяцев)','Лечение от 3 месяцев','Беременность по условиям СФР','Уход за человеком с инвалидностью или пожилым','Служба по призыву или период после неё','Лишение свободы или период после него','Другая подтверждённая причина'];
let previous=[];
godSeychas('ep-year2');if(PM[new Date().getFullYear()]?.[v('region')])godSeychas('ep-year');
function people(){
 const count=Number(v('adults'))+Number(v('students'));if(!Number.isInteger(count)||count<1||count>50)return;
 const existing=$('people').querySelectorAll('fieldset');
 if(existing.length===count)return;
 previous=Array.from(existing,(x,i)=>({income:v('personal-'+i),months:v('months-'+i),reason:v('reason-'+i)}));
 $('people').replaceChildren();
 for(let i=0;i<count;i++){
  const d=document.createElement('fieldset');const old=previous[i]||EXAMPLE.personal[i]||{income:'0',months:'0'};
  d.innerHTML='<legend>Член семьи № '+(i+1)+'</legend><label>Личный учитываемый заработок и выплаты для правила МРОТ за 12 месяцев, руб.<input id="ep-personal-'+i+'" inputmode="decimal" autocomplete="off"></label><label>Причина отсутствия дохода<select id="ep-reason-'+i+'">'+choices.map((s,k)=>'<option value="'+k+'">'+s+'</option>').join('')+'</select></label><label>Подтверждённых месяцев (0–12), без двойного счёта<input id="ep-months-'+i+'" inputmode="numeric" autocomplete="off"></label>';
  $('people').append(d);$('personal-'+i).value=old.income;$('months-'+i).value=old.months;$('reason-'+i).value=old.reason||'0';
 }
}
function updatePM(){const a=PM[v('year')]?.[v('region')];['pm','workPm','childPm'].forEach((k,i)=>{$(k).value=a?String(a[i]):'';});$('pmnote').textContent=a?'Это величина в целом по региону. Если в вашем районе действует своя, исправьте число.':'Для этого региона и года числа не подтверждены. Введите три значения из официального справочника СФР для вашего района.';}
function render(){
 try{
  people();
  $('preg-wrap').hidden=v('kind')!=='pregnant';$('child-wrap').hidden=v('kind')!=='child';$('res-wrap').hidden=!(v('year')==='2027'&&Number(v('month'))>=4);
  $('extra-wrap').hidden=v('multiple')!=='yes'||v('kind')!=='child';
  const count=Number(v('adults'))+Number(v('students'));
  if(!Number.isInteger(count)||count<1||count>50)throw Error('Проверьте состав семьи.');
  const personal=Array.from({length:count},(_,i)=>{
   const reason=Number(v('reason-'+i)),months=v('months-'+i);
   if(Number(months)>0&&reason===0)throw Error('Выберите причину отсутствия дохода у члена семьи № '+(i+1)+'.');
   if(reason===5&&Number(months)>6)throw Error('Для безработицы укажите не более 6 месяцев; другие причины уточните в СФР.');
   return {income:v('personal-'+i),months};
  });
  const r=calc({...Object.fromEntries(main.map(k=>[k,v(k)])),incomes:Array.from({length:7},(_,i)=>v('income-'+i)),personal,property:propertyQuestions.map((_,i)=>v('prop-'+i))});
  $('result').replaceChildren();
  function line(s,tag='p',cls=''){const e=document.createElement(tag);e.textContent=s;if(cls)e.className=cls;$('result').append(e);}
  line(r.reasons.length?'По общим правилам есть препятствия':r.unknown.length?'Право требует уточнения':'Предварительно условия выполнены','p','sk-itogo');
  line('Период: '+r.period.start+' – '+r.period.end+'.');line('Средний доход на человека '+(r.averageExact?'= ':'≈ ')+M(r.average)+'; минимум = '+M(r.pm));
  line('Минимальный личный доход за полный период = '+M(r.minYear));
  r.req.forEach((n,i)=>line('Член семьи № '+(i+1)+': необходимый личный доход = '+M(n)));
  if(r.tier)line((r.unknown.length?'Если право подтвердится: ':'Расчётная выплата: ')+r.tier+'%, '+M(r.per)+' на получателя; всего = '+M(r.monthly)+' в месяц','p','sk-itogo');
  [...r.reasons,...r.unknown].forEach(s=>line(s));
  if(r.reasons.length)line('При исключениях из общих правил обратитесь в СФР.');
 }catch(e){$('result').textContent=e.message;}
 try{const a=period(v('year2'),v('month2'));$('period-result').textContent=a.start+' – '+a.end+' включительно.';}catch(e){$('period-result').textContent=e.message;}
 const a=property(propertyQuestions.map((_,i)=>v('prop-'+i)));$('prop-result').textContent=a.fail.length?'Есть возможные препятствия: '+a.fail.map(i=>i+1).join(', ')+'.':a.unknown?'Ответьте на оставшиеся вопросы.':'По указанным ответам превышений нет.';
}
$('year').addEventListener('change',updatePM);$('region').addEventListener('change',updatePM);
document.getElementById('epos').addEventListener('input',render);document.getElementById('epos').addEventListener('change',render);
updatePM();people();render();gotovo('epos');
