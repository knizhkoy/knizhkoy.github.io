// Страница для <div id="chislitelnye"></div>. Вычисления делегированы движку.
import { propisyu, sklonenie, soglasovat, poryadkovoe, poryadkovoeSklonenie, drobnoe, sobiratelnoe, ZADANIYA } from './engine/chislitelnye.js';
let nachato = false;
/** Цель «играет»: один раз за визит. */
const nachali = (igra) => { if (!nachato) { nachato = true; import('./stats.js').then((m) => m.goal('play', { igra })).catch(() => {}); } };

export const CASES=[
 ['И','Именительный','кто? что?'],['Р','Родительный','кого? чего?'],
 ['Д','Дательный','кому? чему?'],['В','Винительный','кого? что?'],
 ['Т','Творительный','кем? чем?'],['П','Предложный','о ком? о чём?']
];
export const SUBJECTS={
 rub:['m','рубль','рубля','рублей'],day:['m','день','дня','дней'],
 meter:['m','метр','метра','метров'],student:['m','ученик','ученика','учеников'],
 pupil:['f','ученица','ученицы','учениц'],book:['f','книга','книги','книг'],
 apple:['n','яблоко','яблока','яблок'],window:['n','окно','окна','окон'],
 kopeck:['f','копейка','копейки','копеек']
};
function num(v){
 const s=String(v).trim();
 if(!/^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)$/.test(s))throw new Error('Введите целое неотрицательное число; пробелы разрешены между группами из трёх цифр.');
 const d=s.replace(/[ \u00a0\u202f]/g,'');
 if(d.length>12)throw new Error('Введите не более 12 цифр.');
 return Number(d);
}
const clean=v=>String(v).trim().replace(/\s+/g,' ');
const upper=s=>s.charAt(0).toUpperCase()+s.slice(1);
const MONTHS=['','января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];

export function parseFraction(input){
 const s=String(input).trim();
 const dec=s.match(/^(.+?)[,.](\d+)$/);
 if(dec){
  if(dec[2].length>11)throw new Error('После запятой – не более 11 цифр.');
  return {c:num(dec[2]),z:10**dec[2].length,whole:num(dec[1])};
 }
 const slash=s.split('/');
 if(slash.length!==2)throw new Error('Введите дробь, например 3/5 или 0,5; смешанную – 2 + 3/5.');
 let left=slash[0].trim(),z=num(slash[1]),c,whole;
 if(!z)throw new Error('Знаменатель не может быть нулём.');
 if(left.includes('+')){
  const a=left.split('+');if(a.length!==2)throw new Error('Формат смешанного числа: 2 + 3/5.');
  whole=num(a[0]);c=num(a[1]);
 }else{
  // Запись 1 005/10 означает 1005/10; для смешанного числа используйте +.
  try{c=num(left);}catch(e){
   const m=left.match(/^(.+?)\s+(\d+)$/);
   if(!m)throw e;
   whole=num(m[1]);c=num(m[2]);
  }
 }
 if(whole!==undefined&&c>=z)throw new Error('Дробная часть смешанного числа должна быть меньше единицы.');
 return {c,z,whole};
}
const fracOpts=(f,o={})=>f.whole===undefined?o:{...o,celoe:f.whole};
export function dateWords(input){
 const m=String(input).trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{1,4})$/);
 if(!m)throw new Error('Введите дату в формате ДД.ММ.ГГГГ, например 09.05.2027.');
 const d=Number(m[1]),month=Number(m[2]),year=Number(m[3]);
 if(year<1||month<1||month>12)throw new Error('Такой даты нет.');
 const leap=year%4===0&&(year%100!==0||year%400===0);
 const days=[0,31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
 if(d<1||d>days[month])throw new Error('Такой даты нет.');
 return poryadkovoe(d,{rod:'n',padezh:'Р'})+' '+MONTHS[month]+' '+poryadkovoe(year,{rod:'m',padezh:'Р'})+' года';
}
export function moneyWords(input){
 const s=String(input).trim(),m=s.match(/^(.+?)(?:[,.](\d{1,2}))?$/);
 if(!m)throw new Error('Введите сумму, например 125,40.');
 const rub=num(m[1]),kop=m[2]===undefined?0:Number(m[2].padEnd(2,'0'));
 return upper(propisyu(rub,{rod:'m'})+' '+soglasovat(rub,SUBJECTS.rub.slice(1))+' '+propisyu(kop,{rod:'f'})+' '+soglasovat(kop,SUBJECTS.kopeck.slice(1)));
}
function uncommonOrdinal(n){
 if(n<1000000||n%1000!==0)return false;
 let groups=0;
 for(let x=n;x;x=Math.floor(x/1000))if(x%1000)groups++;
 return groups>1;
}
const ordinalWarning='Редкое составное порядковое числительное с нулевой младшей группой. Перед использованием в документе проверьте запись; предпочтительны цифры.';
export function numberResult(mode,input,{rod='m',subject='',forms=[]}={}){
 if(mode==='date')return {text:dateWords(input),note:'День и год – порядковые числительные в родительном падеже.'};
 if(mode==='money')return {text:moneyWords(input),note:'Копейки записаны словами; 125,4 – это 125 рублей 40 копеек.'};
 if(mode==='fraction'){
  const f=parseFraction(input);
  return {text:drobnoe(f.c,f.z,fracOpts(f,{padezh:'И'})),note:f.z===1?'Знаменатель 1: обычно дробь читают как целое число. Здесь дано буквальное чтение.': 'Числитель – количественное, знаменатель – порядковое. Разряды десятичной дроби сохранены.'};
 }
 const n=num(input);
 if(mode==='ordinal')return {text:poryadkovoe(n,{rod}),note:uncommonOrdinal(n)?ordinalWarning:'В составном порядковом числительном порядковым является последнее слово.'};
 if(mode!=='cardinal')throw new Error('Выберите режим записи.');
 let r=rod,fs=null;
 if(subject==='custom'){
  if(forms.length!==3||forms.some(v=>!clean(v)||clean(v).length>60))throw new Error('Укажите три формы своего слова (до 60 знаков каждая).');
  fs=forms.map(clean);
 }else if(subject){
  if(!Object.prototype.hasOwnProperty.call(SUBJECTS,subject))throw new Error('Выберите предмет.');
  [r,...fs]=SUBJECTS[subject];
 }
 const text=propisyu(n,{rod:r})+(fs?' '+soglasovat(n,fs):'');
 return {text,note:fs?'Форма предмета зависит от последних цифр числа. Для 11–14 используется форма после пяти.':'Число записано в именительном падеже.'};
}
export function declineResult(mode,input,{rod='m',animate=false}={}){
 let t,label,extra='';
 if(mode==='fraction'){
  const f=parseFraction(input);t=drobnoe(f.c,f.z,fracOpts(f));label='Количественное дробное';
  if(f.z===1)extra='Знаменатель 1 обычно читают как целое; здесь показано буквальное чтение.';
 }else{
  const n=num(input);
  if(mode==='cardinal'){
   t=sklonenie(n,{rod,odushevlennoe:animate});label='Количественное целое';
   if(n===0)extra='Ноль склоняется как существительное мужского рода: нуля, нулю, нулём.';
   else if(n===1)extra='Один согласуется с родом и падежом существительного.';
   else if(n>=2&&n<=4)extra='У два, три, четыре особые падежные формы: двух, трёх, четырёх; двум, трём, четырём.';
   else if((n>=5&&n<=20)||n===30)extra='Эти числительные склоняются по образцу слова ночь: пяти, пятью, о пяти.';
   else if([40,90,100].includes(n))extra='В именительном и винительном одна форма, в остальных падежах другая.';
   else if(n>=50&&n<=80&&n%10===0||n>=200&&n<=900&&n%100===0)extra='У этого сложного числительного склоняются обе части.';
   else if(n%1000===0)extra='Тысяча, миллион, миллиард склоняются как существительные.';
  }
  else if(mode==='ordinal'){t=poryadkovoeSklonenie(n,{rod,odushevlennoe:animate});label='Порядковое';if(uncommonOrdinal(n))extra=ordinalWarning;}
  else if(mode==='collective'){t=sobiratelnoe(n,{odushevlennoe:true});label='Количественное собирательное';extra='Таблица для одушевлённых, например учеников. С неодушевлёнными предметами (сани, ножницы) в косвенных падежах используйте количественные формы.';}
  else throw new Error('Выберите разряд числительного.');
 }
 const changes=t.stroki.map(r=>({...r,marked:changedParts(t.stroki[0].forma,r.forma)}));
 return {label,rule:t.pravilo,extra,rows:changes};
}
// Подчёркнуты отличия от И. п. Если буквы только удалены, выделено всё слово.
// Это наглядное сравнение, а не морфемный разбор.
export function changedParts(base,form){
 const a=base.split(' '),b=form.split(' '),out=[];
 if(a.length!==b.length)return [{text:form,changed:true}];
 for(let i=0;i<b.length;i++){
  if(i)out.push({text:' ',changed:false});
  const x=a[i],y=b[i];
  if(x===y){out.push({text:y,changed:false});continue;}
  let p=0,s=0;
  while(p<Math.min(x.length,y.length)&&x[p]===y[p])p++;
  while(s<Math.min(x.length-p,y.length-p)&&x[x.length-1-s]===y[y.length-1-s])s++;
  const mid=y.slice(p,y.length-s);
  if(!mid){out.push({text:y,changed:true});continue;}
  if(p)out.push({text:y.slice(0,p),changed:false});
  out.push({text:mid,changed:true});
  if(s)out.push({text:y.slice(y.length-s),changed:false});
 }
 return out;
}
export const SENTENCES=[
 {n:500,padezh:'Р',before:'Не хватает',after:'рублей.',reason:'Родительный падеж: не хватает чего?'},
 {n:42,padezh:'Д',before:'Подойдите к',after:'домам.',reason:'Дательный падеж: к скольким домам?'},
 {n:80,padezh:'Т',before:'Работайте с',after:'тетрадями.',reason:'Творительный падеж: со сколькими тетрадями? Обе части десятка изменяются.'},
 {n:200,padezh:'П',before:'Расскажите о',after:'книгах.',reason:'Предложный падеж: о скольких книгах?'},
 {n:2,padezh:'В',animate:true,before:'Вижу',after:'учеников.',reason:'Винительный падеж при одушевлённом существительном.'},
 {n:21,padezh:'Д',ordinal:true,before:'Подготовьтесь к',after:'мая.',reason:'У порядкового числительного меняется только последнее слово.'}
];
export function sentenceAnswers(s){
 if(s.ordinal)return [poryadkovoe(s.n,{padezh:s.padezh})];
 const t=sklonenie(s.n,{odushevlennoe:!!s.animate}).stroki.find(r=>r.padezh===s.padezh);
 return [t.forma,...t.varianty];
}
const Q=(q,a,b,c,d,why)=>({vopros:q,vernyy:a,nevernyye:[b,c,d],poyasnenie:why});
const BOTH=[
 Q('Выберите: … окна открыты.','оба','обе','обоих','обеих','Окно – средний род.'),
 Q('Выберите: … книги прочитаны.','обе','оба','обоим','обеим','Книга – женский род.'),
 Q('Выберите: … брата приехали.','оба','обе','обоих','обеих','Брат – мужской род.'),
 Q('Нет … карандашей.','обоих','обеих','оба','обоими','Родительный, карандаш – мужской род.'),
 Q('Нет … тетрадей.','обеих','обоих','обе','обеими','Родительный, тетрадь – женский род.'),
 Q('Подойдите к … столам.','обоим','обеим','обоих','оба','Дательный, стол – мужской род.'),
 Q('Подойдите к … скамейкам.','обеим','обоим','обеих','обе','Дательный, скамейка – женский род.'),
 Q('Пишите … руками.','обеими','обоими','обе','обеим','Творительный, рука – женский род.'),
 Q('С … друзьями.','обоими','обеими','обоим','оба','Творительный, друг – мужской род.'),
 Q('Говорить об … объявлениях.','обоих','обеих','обоим','оба','Предложный, объявление – средний род.')
];
const COLLECT=[
 Q('Выберите сочетание именно с собирательным числительным.','двое детей','два ребёнка','две тетради','два дома','Двое обозначает группу; с детьми это допустимо.'),
 Q('Выберите сочетание с собирательным числительным.','трое братьев','три брата','три реки','три окна','Собирательные употребляются с названиями лиц мужского рода.'),
 Q('Как сказать о двух девочках литературно?','две девочки','двое девочек','два девочки','двое девочки','Для названий лиц женского рода здесь нужно количественное.'),
 Q('Выберите собирательное числительное: … ребят.','пятеро','пять','пятый','пятерым','Пятеро – собирательное в именительном падеже.'),
 Q('Выберите собирательное в сочетании с предметом, у которого нет единственного числа.','двое саней','двое столов','двое окон','двое книг','Сани имеют только множественное число.'),
 Q('Выберите собирательное: вижу … учеников.','двоих','двое','двоим','двоими','Винительный при одушевлённом совпадает с родительным.'),
 Q('Выберите собирательное: помогаю … детям.','троим','трое','троих','троими','Дательный падеж.'),
 Q('Выберите собирательное: с … друзьями.','четверыми','четверо','четверым','четверых','Творительный падеж.'),
 Q('Выберите собирательное: говорю о … ребятах.','пятерых','пятеро','пятерым','пятерыми','Предложный падеж.'),
 Q('Как склонить «двое ножниц» в родительном падеже?','двух ножниц','двое ножниц','двоим ножницам','двумя ножницами','В косвенных падежах с такими предметами употребляют количественное.')
];
const SPELL=[
 Q('Как записать число 17?','семнадцать','семьнадцать','семнадцат','семьднадцать','Мягкий знак в конце, но не перед -надцать.'),
 Q('Как записать число 15?','пятнадцать','пятьнадцать','пятнадцат','пятнацать','Перед -надцать мягкого знака нет, в конце есть.'),
 Q('Как записать число 9?','девять','девят','девьять','деват','В конце слова пишется мягкий знак.'),
 Q('Как записать число 54?','пятьдесят четыре','пятьдесятчетыре','пятдесят четыре','пять десять четыре','Пятьдесят – одно слово, четыре – отдельное.'),
 ...ZADANIYA.filter(q=>[2,3,9,10,17,18,54,55].includes(q.nomer))
];
const FORMS=[
 Q('С 500 открытками: какая форма числа?','пятьюстами','пятистами','пятисот','пятьсот','В творительном изменяются обе части: пятью + стами.'),
 ...ZADANIYA.filter(q=>[25,28,33,37,38,40,41,42,43,44,45,46,47,48,50,51,52,53,57,58,59,60,76].includes(q.nomer))
];
export const QUIZ_MODES=[['forms','Выберите верную форму'],['spell','Как пишется'],['both','Оба или обе'],['collective','Собирательные – с чем сочетаются']];
function shuffle(a,rnd=Math.random){let b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
export function quizTasks(mode,rnd=Math.random){
 const bank={forms:FORMS,spell:SPELL,both:BOTH,collective:COLLECT}[mode];
 if(!bank)throw new Error('Неизвестный режим.');
 const chosen=mode==='forms'?shuffle([bank[0],...shuffle(bank.slice(1),rnd).slice(0,9)],rnd):
  mode==='spell'?shuffle([...bank.slice(0,4),...shuffle(bank.slice(4),rnd).slice(0,6)],rnd):shuffle(bank,rnd).slice(0,10);
 return chosen.map(q=>({...q,options:shuffle([q.vernyy,...q.nevernyye],rnd)}));
}

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const opts=a=>a.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('');
const button=(id,title,attr='')=>'<button type="button" class="btn" id="'+id+'" '+attr+'>'+esc(title)+'</button>';
const select=(id,label,options)=>'<label for="'+id+'">'+label+'</label><select id="'+id+'">'+opts(options)+'</select>';
const input=(id,label,placeholder,attrs='')=>'<label for="'+id+'">'+label+'</label><input type="text" id="'+id+'" placeholder="'+esc(placeholder)+'" autocomplete="off" '+attrs+'>';
const submit=s=>'<button type="submit" class="btn">'+s+'</button>';
const GENDERS=[['m','Мужской (один)'],['f','Женский (одна)'],['n','Средний (одно)']];
const MODES=[['cardinal','Число прописью'],['ordinal','Порядковое'],['money','Сумма в рублях и копейках прописью'],['fraction','Дробное'],['date','Дата словами']];
const DECL=[['cardinal','Количественное целое'],['ordinal','Порядковое'],['fraction','Дробное'],['collective','Собирательное (2–10)']];
const SUBJECT_LABELS=[['','Без предмета'],['rub','Рубли'],['day','Дни'],['meter','Метры'],['student','Ученики'],['pupil','Ученицы'],['book','Книги'],['apple','Яблоки'],['window','Окна'],['kopeck','Копейки'],['custom','Своё слово']];
export function pageMarkup(){
 return `<section class="sostav ch-box" aria-labelledby="ch-number-title">
 <h2 id="ch-number-title">Число прописью</h2>
 <form id="ch-number-form" novalidate>
 ${input('ch-number','Число (до 12 цифр)','1 234','maxlength="64" inputmode="numeric" aria-describedby="ch-num-help"')}
 ${select('ch-number-mode','Вид записи',MODES)}
 <p id="ch-num-help">Пробелы между группами из трёх цифр разрешены.</p>
 <div id="ch-subject-wrap">${select('ch-subject','Предмет',SUBJECT_LABELS)}</div>
 <div id="ch-gender-wrap">${select('ch-gender','Род',GENDERS)}</div>
 <div id="ch-custom" hidden>
 ${input('ch-custom-one','Форма после одного','яблоко','maxlength="60"')}
 ${input('ch-custom-two','Форма после двух','яблока','maxlength="60"')}
 ${input('ch-custom-five','Форма после пяти','яблок','maxlength="60"')}
 </div>
 <div class="sostav-knopki">${submit('Записать')}${button('ch-copy','Скопировать','disabled')}${button('ch-clear','Очистить')}</div>
 </form>
 <div class="sostav-otvet ch-result" aria-live="polite" aria-atomic="true"><strong id="ch-output" class="ch-value"></strong><p id="ch-number-note"></p></div><p id="ch-copy-status" role="status"></p>
 </section>
 <section class="sostav ch-box" aria-labelledby="ch-decline-title">
 <h2 id="ch-decline-title">Склонение числительных</h2>
 <form id="ch-decline-form" novalidate>
 ${select('ch-decline-mode','Разряд',DECL)}
 ${input('ch-decline-number','Число','235','maxlength="64" inputmode="numeric" aria-describedby="ch-decline-help"')}
 <p id="ch-decline-help">До 12 цифр.</p>
 <div id="ch-decline-options">${select('ch-decline-gender','Род',GENDERS)}
 <label class="ch-check"><input id="ch-animate" type="checkbox"> Одушевлённое существительное (для В. п.)</label></div>
 ${submit('Просклонять')}
 </form>
 <div id="ch-decline-result"><p id="ch-decline-status" role="status"></p><div id="ch-decline-table"></div></div>
 <form id="ch-sentence-form" novalidate>
 <h3>Вставьте числительное в предложение</h3>
 ${select('ch-sentence-select','Выберите предложение',SENTENCES.map((s,i)=>[String(i),s.before+' … '+s.after+' ('+s.n+(s.ordinal?'-й':'')+')']))}
 <p id="ch-sentence-prompt"></p>
 ${input('ch-sentence-answer','Напишите пропущенное числительное','Словами','maxlength="200" aria-describedby="ch-sentence-prompt ch-sentence-feedback"')}
 ${submit('Проверить')}<p id="ch-sentence-feedback" role="status"></p>
 </form></section>
 <section class="sostav ch-box" id="ch-trainer" aria-labelledby="tr-title">
 <h2 id="tr-title">Тренажёр</h2>${select('tr-mode','Режим',QUIZ_MODES)}
 <div class="sostav-knopki">${button('tr-start','Начать')}${button('tr-next','Следующий вопрос','disabled')}</div>
 <p id="tr-score" role="status"></p><p id="tr-question" tabindex="-1"></p>
 <div class="ch-options" id="tr-options" role="group" aria-label="Варианты ответа"></div><p id="tr-feedback" role="status"></p></section>`;
}
function bindForm(el,fn){el.addEventListener('submit',e=>{e.preventDefault();fn();});}
async function copyValue(value,root){
 if(navigator.clipboard&&navigator.clipboard.writeText)try{await navigator.clipboard.writeText(value);return true;}catch{}
 const a=document.createElement('textarea');a.value=value;a.readOnly=true;a.className='ch-copy-temp';root.append(a);
 a.focus();a.select();a.setSelectionRange(0,value.length);
 let ok=false;try{ok=document.execCommand('copy');}catch{}a.remove();return ok;
}
export function tableMarkup(r){
 const questions=r.label==='Порядковое'?['который?','которого?','которому?','который? которого?','которым?','о котором?']:
  ['сколько?','скольких?','скольким?','сколько? скольких?','сколькими?','о скольких?'];
 const cells=r.rows.map((s,i)=>{
  const marked=s.marked.map(p=>p.changed?'<u class="ch-change">'+esc(p.text)+'</u>':esc(p.text)).join('');
  const variants=(s.varianty||[]).filter(v=>v!==s.forma);
  return '<tr><th scope="row">'+esc(CASES[i][1])+'<span class="ch-question">'+esc(CASES[i][2])+'</span><span class="ch-question">'+esc(questions[i])+'</span></th><td>'+marked+(variants.length?'<small class="ch-variants">Также: '+esc(variants.join('; '))+'</small>':'')+'</td></tr>';
 }).join('');
 return '<p><strong>Разряд: '+esc(r.label)+'</strong></p><p>'+esc(r.rule)+'</p>'+(r.extra?'<p>'+esc(r.extra)+'</p>':'')+
 '<p id="ch-change-help">Подчёркнуто то, что отличается от именительного падежа.</p><table class="ch-case-table" aria-describedby="ch-change-help"><caption>Шесть падежей</caption><thead><tr><th scope="col">Падеж и вопросы</th><th scope="col">Форма</th></tr></thead><tbody>'+cells+'</tbody></table>';
}
function trainer(q){
 let tasks=[],i=0,correct=0,answered=false;
 const start=q('tr-start'),mode=q('tr-mode'),next=q('tr-next'),question=q('tr-question'),options=q('tr-options'),score=q('tr-score'),feedback=q('tr-feedback');
 function reset(){tasks=[];i=0;correct=0;answered=false;next.disabled=true;question.textContent='';options.replaceChildren();score.textContent='';feedback.textContent='';}
 function show(){
  answered=false;next.disabled=true;next.textContent='Следующий вопрос';options.replaceChildren();feedback.textContent='';
  if(i>=tasks.length){score.textContent='';question.textContent='Готово! Верных ответов: '+correct+' из '+tasks.length+'.';question.focus();return;}
  const t=tasks[i];question.textContent=t.vopros;score.textContent='Вопрос '+(i+1)+' из '+tasks.length+'. Верно: '+correct+'.';
  t.options.forEach(a=>{
   const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=a;
   b.addEventListener('click',()=>{
    if(answered)return;answered=true;const ok=a===t.vernyy;if(ok)correct++;
    Array.from(options.children).forEach(c=>{c.disabled=true;if(c.textContent===t.vernyy)c.classList.add('ch-correct');});
    if(!ok)b.classList.add('ch-wrong');
    score.textContent='Вопрос '+(i+1)+' из '+tasks.length+'. Верно: '+correct+'.';
    feedback.textContent=(ok?'Верно! ':'Верный ответ: '+t.vernyy+'. ')+t.poyasnenie;
    next.disabled=false;next.textContent=i===tasks.length-1?'Итог':'Следующий вопрос';next.focus();
   });options.append(b);
  });question.focus();
 }
 start.addEventListener('click',()=>{nachali('chislitelnye');reset();tasks=quizTasks(mode.value);show();});
 mode.addEventListener('change',reset);
 next.addEventListener('click',()=>{if(answered){i++;show();}});
}
export function initChislitelnye(root){
 if(!root||root.dataset.chReady)return;root.dataset.chReady='1';root.innerHTML=pageMarkup();
 const q=id=>root.querySelector('#'+id);
 const mode=q('ch-number-mode'),number=q('ch-number'),subject=q('ch-subject'),gender=q('ch-gender'),copy=q('ch-copy'),output=q('ch-output'),note=q('ch-number-note');
 let current='';
 function numberSettings(){
  const m=mode.value,cardinal=m==='cardinal',ordinal=m==='ordinal';
  q('ch-subject-wrap').hidden=!cardinal;q('ch-gender-wrap').hidden=!cardinal&&!ordinal;
  q('ch-custom').hidden=!cardinal||subject.value!=='custom';
  const preset=cardinal&&Object.prototype.hasOwnProperty.call(SUBJECTS,subject.value);
  if(preset)gender.value=SUBJECTS[subject.value][0];gender.disabled=preset;
  const hints={cardinal:['1 234','До 12 цифр. Пробелы между группами из трёх цифр разрешены.','numeric'],ordinal:['25','До 12 цифр. Выберите род.','numeric'],money:['125,40','До 12 цифр в рублях и до двух цифр после запятой или точки.','decimal'],fraction:['3/5 или 0,5','Дробь 3/5, десятичная 0,5 или смешанная 2 + 3/5.','text'],date:['09.05.2027','Формат ДД.ММ.ГГГГ.','text']};
  const h=hints[m];number.placeholder=h[0];number.setAttribute('inputmode',h[2]);q('ch-num-help').textContent=h[1];
  number.labels[0].textContent=m==='date'?'Дата':m==='fraction'?'Дробь':m==='money'?'Сумма':'Число (до 12 цифр)';
 }
 function convert(){
  current='';output.textContent='';note.textContent='';copy.disabled=true;q('ch-copy-status').textContent='';
  if(!number.value.trim()){note.textContent='Введите число или запись выбранного вида.';return;}
  nachali('chislitelnye');
  try{
   const r=numberResult(mode.value,number.value,{rod:gender.value,subject:subject.value,forms:['one','two','five'].map(k=>q('ch-custom-'+k).value)});
   current=r.text;output.textContent=r.text;note.textContent=r.note;copy.disabled=false;
  }catch(e){note.textContent=e.message;}
 }
 [mode,subject,gender].forEach(el=>el.addEventListener('change',()=>{numberSettings();convert();}));
 number.addEventListener('input',convert);['one','two','five'].forEach(k=>q('ch-custom-'+k).addEventListener('input',convert));
 bindForm(q('ch-number-form'),convert);q('ch-clear').addEventListener('click',()=>{number.value='';number.focus();convert();});
 copy.addEventListener('click',async()=>{if(!current)return;const v=current,ok=await copyValue(v,root);if(current===v){q('ch-copy-status').textContent=ok?'Скопировано.':'Не удалось скопировать. Выделите результат и скопируйте вручную.';copy.focus();}});
 const dm=q('ch-decline-mode'),dn=q('ch-decline-number'),dg=q('ch-decline-gender'),da=q('ch-animate');
 function declineSettings(){
  const frac=dm.value==='fraction',coll=dm.value==='collective';
  q('ch-decline-options').hidden=frac||coll;dn.placeholder=frac?'3/5':coll?'2':'235';
  dn.setAttribute('inputmode',frac?'text':'numeric');dn.labels[0].textContent=frac?'Дробь':'Число';
  q('ch-decline-help').textContent=frac?'Например 3/5, 0,5 или 2 + 3/5.':coll?'Число от 2 до 10.':'До 12 цифр.';
 }
 function decline(){
  const status=q('ch-decline-status'),table=q('ch-decline-table');table.replaceChildren();
  if(!dn.value.trim()){status.textContent='Введите число, которое хотите просклонять.';return;}
  try{const r=declineResult(dm.value,dn.value,{rod:dg.value,animate:da.checked});table.innerHTML=tableMarkup(r);status.textContent='Таблица готова: '+r.label.toLowerCase()+'.';}
  catch(e){status.textContent=e.message;}
 }
 bindForm(q('ch-decline-form'),decline);
 dm.addEventListener('change',()=>{declineSettings();decline();});dg.addEventListener('change',decline);da.addEventListener('change',decline);
 dn.addEventListener('input',decline);dn.addEventListener('focus',()=>dn.select());
 const ss=q('ch-sentence-select'),sa=q('ch-sentence-answer'),sf=q('ch-sentence-feedback');
 const prompt=()=>{const s=SENTENCES[Number(ss.value)];q('ch-sentence-prompt').textContent=s.before+' … '+s.after+' ('+s.n+(s.ordinal?'-й':'')+')';};
 ss.addEventListener('change',()=>{sa.value='';sf.textContent='';prompt();});sa.addEventListener('input',()=>{sf.textContent='';});prompt();
 bindForm(q('ch-sentence-form'),()=>{
  const s=SENTENCES[Number(ss.value)],answers=sentenceAnswers(s);
  if(!sa.value.trim()){sf.textContent='Введите пропущенное числительное.';return;}
  const normalize=t=>clean(t).toLowerCase().replace(/ё/g,'е');
  const ok=answers.some(a=>normalize(a)===normalize(sa.value));
  sf.textContent=(ok?'Верно! ':'Правильный вариант: ')+s.before+' '+(ok?answers.find(a=>normalize(a)===normalize(sa.value)):answers[0])+' '+s.after+' '+s.reason;
 });
 trainer(q);
 numberSettings();convert();declineSettings();dn.value='235';decline(); // пример, чтобы таблица была видна сразу
}
if(typeof document!=='undefined'){
 const start=()=>{const root=document.getElementById('chislitelnye');if(root)initChislitelnye(root);};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
}
