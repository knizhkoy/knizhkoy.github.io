// Задачи на движение. Страница с калькулятором, схемами, тренажёром и листами.
// Не хранит данные в браузере, не отправляет статистику.
import { solve } from './engine/dvizhenie.js';
import { taskList, listyDvizhenie } from './engine/dvizhenie-list.js';
import { trenazher } from './engine/trenazher.js';
import { html, kusochki } from './engine/drob-pokaz.js';
import { vSvg, cvetBukv } from './engine/list.js';
const savePdf = async (...args) => (await import('./save-pdf.js')).savePdf(...args);

const esc=x=>html([String(x)]).replace(/'/g, "&#39;");
const rich=x=>html(kusochki(String(x)));
const ops={
 single:{name:'Одно тело',targets:['distance','speed','time']},
 meeting:{name:'Навстречу друг другу',targets:['time','distance','v1','v2']},
 opposite:{name:'В противоположные стороны',targets:['distance','time','v1','v2']},
 catchup:{name:'Вдогонку',targets:['time','distance','v1','v2']},
 delay:{name:'С отставанием по времени',targets:['delayedCatchup','delayedMeeting']},
 river:{name:'По реке',targets:['distance','time','speed','current','groundSpeed','riverBoth','riverRound']}
};
const categories={vse:'Все виды',single:'Одно тело',meeting:'Навстречу',opposite:'В противоположные стороны',catchup:'Вдогонку',delay:'С отставанием',river:'По реке'};
const groups={distance:['км','м'],speed:['км/ч','м/мин','м/с'],time:['ч','мин','с']};
const fieldKind={distance:'distance',initial:'distance',v1:'speed',v2:'speed',time:'time',delay:'time',speed:'speed',current:'speed',groundSpeed:'speed',upstream:'speed',downstream:'speed'};
const label={
 distance:'Расстояние (s)',speed:'Скорость (v)',time:'Время (t)',v1:'Скорость первого (v₁)',v2:'Скорость второго (v₂)',
 delay:'Задержка старта второго',initial:'Начальное расстояние',current:'Скорость течения',groundSpeed:'Скорость лодки относительно берега',upstream:'Скорость против течения',downstream:'Скорость по течению'
};
const names={distance:'Расстояние',speed:'Скорость',time:'Время',v1:'Скорость первого',v2:'Скорость второго',
 delayedCatchup:'Время до встречи при запоздалом старте вдогонку',delayedMeeting:'Время до встречи при запоздалом старте навстречу',
 current:'Скорость течения',groundSpeed:'Скорость относительно берега',riverBoth:'Собственную скорость и скорость течения по двум скоростям',riverRound:'Общее время туда и обратно'};
const defaults={distance:'30',speed:'15',time:'2',v1:'12',v2:'18',delay:'1',initial:'0',current:'3',groundSpeed:'18',upstream:'15',downstream:'21'};
const unitsDefault={distance:'км',speed:'км/ч',time:'ч'};
export function formSpec(mode,target){
 if(!ops[mode]||!ops[mode].targets.includes(target))throw new Error('Выберите вид задачи и искомую величину.');
 let type=mode,keys=[],targetKey=target,desc='';
 if(mode==='single'){type=target;keys=['distance','speed','time'].filter(k=>k!==target);desc='Скорость считается постоянной. Можно найти одну величину, если известны две другие.';}
 if(mode==='meeting'){keys=['distance','time','v1','v2'].filter(k=>k!==target);desc='Оба участника начинают одновременно и идут по одной дороге навстречу друг другу.';}
 if(mode==='opposite'){keys=['initial',...['distance','time','v1','v2'].filter(k=>k!==target)];desc='Участники движутся по одной прямой в противоположных направлениях. Если стартуют из одной точки, введите 0 в начальное расстояние.';}
 if(mode==='catchup'){keys=['distance','time','v1','v2'].filter(k=>k!==target);desc='Оба движутся в одну сторону. Первый участник впереди, второй догоняет его.';}
 if(mode==='delay'){type=target;targetKey='time';keys=type==='delayedMeeting'?['distance','v1','v2','delay']:['v1','v2','delay'];desc=type==='delayedMeeting'?'Первый начинает движение раньше, второй идёт навстречу ему позже. Ищем время после старта второго.':'Оба начинают из одной точки, но второй выезжает позже и догоняет первого. Ищем время после старта второго.';}
 if(mode==='river'){
  keys=target==='groundSpeed'?['speed','current']:target==='time'?['speed','current','distance']:target==='distance'?['speed','current','time']:['distance','time',target==='speed'?'current':'speed'];
  desc='Скорость течения постоянна. Собственная скорость лодки – её скорость относительно воды.';
  if(target==='riverBoth'){type='riverBoth';targetKey='speed';keys=['downstream','upstream'];desc='По известным скоростям по течению и против течения найдём собственную скорость лодки и скорость течения.';}
  if(target==='riverRound'){type='riverRound';targetKey='time';keys=['speed','current','distance'];desc='Лодка проходит один и тот же путь туда и обратно, без остановок. Введите расстояние в одну сторону.';}
 }
 return {type,target:targetKey,keys,answerKind:fieldKind[targetKey],desc};
}
function fieldTitle(mode,target,key){
 if(mode==='meeting'&&key==='distance')return 'Начальное расстояние между участниками';
 if(mode==='opposite'&&key==='distance')return 'Расстояние между участниками в конце';
 if(mode==='catchup'&&key==='distance')return 'Начальный отрыв';
 if(mode==='delay'&&key==='distance')return 'Расстояние между точками старта';
 if((mode==='catchup'||mode==='delay'&&target==='delayedCatchup')&&key==='v1')return 'Скорость первого, который впереди (v₁)';
 if((mode==='catchup'||mode==='delay'&&target==='delayedCatchup')&&key==='v2')return 'Скорость второго, который догоняет (v₂)';
 if(mode==='river'&&key==='speed')return 'Собственная скорость лодки';
 return label[key];
}
const sel=(v,t,s=false)=>'<option value="'+esc(v)+'"'+(s?' selected':'')+'>'+esc(t)+'</option>';
const select=(id,title,ary)=>'<label>'+esc(title)+' <select id="'+id+'">'+ary.join('')+'</select></label>';
const unitSelect=(id,kind,selected,aria)=>'<select id="'+esc(id)+'" aria-label="'+esc(aria)+'">'+groups[kind].map(x=>sel(x,x,x===selected)).join('')+'</select>';
const targetTitle=(mode,k)=>k==='distance'&&mode==='opposite'?'Расстояние в конце':k==='distance'&&mode==='catchup'?'Начальный отрыв':k==='distance'&&mode==='meeting'?'Начальное расстояние':k==='time'&&mode==='catchup'?'Время до встречи':k==='time'&&mode==='meeting'?'Время до встречи':k==='speed'&&mode==='river'?'Собственную скорость лодки':names[k];
const trim=x=>String(x).trim();
function hintFor(mode){
 if(mode==='meeting')return 'Встречное движение: за каждый час промежуток сокращается на сумму скоростей.';
 if(mode==='catchup')return 'Движение вдогонку: вычтите скорость того, кто впереди, из скорости догоняющего.';
 if(mode==='opposite')return 'Расстояние увеличивается на сумму путей обоих участников. Учтите начальное расстояние.';
 if(mode==='delay')return 'Сначала найдите путь первого до старта второго; затем учитывайте сближение.';
 if(mode==='river')return 'По течению скорость увеличивается, против течения уменьшается. Не забудьте учесть время.';
 return 'Проверьте единицы. Путь равен скорости, умноженной на время; скорость и время находят делением.';
}
// У всех схем длины отрезков условны, а направление движения показано точно.
export function diagramHTML(mode,target,values={},units={},direction='downstream',r=null){
 const spec=formSpec(mode,target);
 const text=(key)=>spec.keys.includes(key)&&String(values[key]??'').trim()?trim(values[key])+' '+(units[key]||''): '?';
 const short=(name,key)=>name+' = '+text(key);
 const line=(x1,y1,x2,y2,color='#222',width=2,dashed=false)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-width="'+width+'"'+(dashed?' stroke-dasharray="5 4"':'')+'/>';
 const point=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#222"/>';
 const txt=(x,y,t,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="14" fill="#222">'+esc(t)+'</text>';
 const arrow=(x1,x2,y,color='#235986')=>{const d=x2>x1?1:-1;return line(x1,y,x2,y,color,3)+'<path d="M'+(x2-8*d)+' '+(y-5)+' L'+x2+' '+y+' L'+(x2-8*d)+' '+(y+5)+'" fill="none" stroke="'+color+'" stroke-width="3" stroke-linejoin="round"/>';};
 const bracket=(x1,x2,y)=>line(x1,y,x2,y,'#555',1)+line(x1,y-5,x1,y+5,'#555',1)+line(x2,y-5,x2,y+5,'#555',1);
 let s='',title='',legend=[];
 if(mode==='single'){
  title='Одно тело движется от точки A к точке B.';
  s=point(35,77)+point(285,77)+arrow(35,285,77)+txt(35,55,'A')+txt(285,55,'B')+txt(160,58,'v →')+bracket(35,285,102)+txt(160,124,'s');
  legend=[short('v','speed'),short('t','time'),short('s','distance')];
 }
 if(mode==='meeting'||mode==='delay'&&target==='delayedMeeting'){
  title='Два участника движутся навстречу друг другу.';
  s=point(36,78)+point(284,78)+line(36,78,284,78,'#aaa',1,true)+arrow(36,139,78)+arrow(284,181,78,'#a44126')+txt(36,55,'A')+txt(284,55,'B')+txt(93,55,'v₁ →')+txt(227,55,'← v₂')+bracket(36,284,108)+txt(160,130,'Начальное расстояние')+txt(160,34,'Область встречи');
  legend=[short('v₁','v1'),short('v₂','v2'),short('s','distance')];
  if(mode==='meeting')legend.push(short('t','time'));else legend.push(short('Задержка','delay'));
 }
 if(mode==='opposite'){
  title='Два участника движутся в противоположные стороны.';
  const same=Number(String(values.initial).replace(',','.'))===0;
  const p1=same?160:128,p2=same?160:192;
  s=point(p1,78)+(p1!==p2?point(p2,78):'')+arrow(p1,32,78)+arrow(p2,288,78,'#a44126')+txt(84,55,'← v₁')+txt(236,55,'v₂ →')+
   (same?txt(160,55,'Старт'):bracket(p1,p2,100)+txt(160,122,'Начальный отрыв'))+bracket(32,288,144)+txt(160,163,'Расстояние в конце');
  legend=[short('v₁','v1'),short('v₂','v2'),short('Начальное расстояние','initial'),short('Расстояние в конце','distance'),short('t','time')];
 }
 if(mode==='catchup'||mode==='delay'&&target==='delayedCatchup'){
  title='Второй участник движется вдогонку первому.';
  s=point(48,105)+point(164,65)+arrow(48,204,105,'#a44126')+arrow(164,290,65)+txt(92,95,'v₂ →')+txt(227,51,'v₁ →')+bracket(48,164,137)+txt(106,159,'Начальный отрыв');
  legend=[short('v₁','v1'),short('v₂','v2')];
  if(mode==='catchup')legend.push(short('Начальный отрыв','distance'),short('t','time'));else legend.push(short('Задержка','delay'));
 }
 if(mode==='river'){
  if(target==='riverBoth'||target==='riverRound'){title=target==='riverBoth'?'Измеряем скорость лодки по течению и против течения.':'Лодка проходит одинаковое расстояние по течению и против течения.';s='<rect x="20" y="35" width="280" height="122" rx="6" fill="#e5f2f9" stroke="#668da5"/>'+arrow(45,275,61,'#235986')+txt(160,51,'По течению →')+arrow(275,45,115,'#a44126')+txt(160,101,'← Против течения');legend=target==='riverBoth'?[short('По течению','downstream'),short('Против течения','upstream')]:[short('Собственная скорость','speed'),short('Течение','current'),short('Расстояние в одну сторону','distance')];}else{const up=direction==='upstream';title=up?'Лодка движется против течения.':'Лодка движется по течению.';
  s='<rect x="20" y="35" width="280" height="122" rx="6" fill="#e5f2f9" stroke="#668da5"/>'+arrow(45,275,63,'#235986')+txt(160,53,'Течение')+arrow(up?275:45,up?45:275,116,'#a44126')+txt(160,103,up?'Лодка ←':'Лодка →');
  legend=[short('Собственная скорость','speed'),short('Скорость течения','current')];
  if(spec.keys.includes('distance'))legend.push(short('s','distance'));
  if(spec.keys.includes('time'))legend.push(short('t','time'));}
 }
 return '<figure class="dv-scheme"><svg viewBox="0 0 320 180" width="320" height="180" role="img" aria-label="'+esc(title)+'">'+s+'</svg><figcaption>'+esc(title)+' Схема не в масштабе.'+(r?.answer?' Ответ: '+esc(r.answer)+'.':'')+'</figcaption><ul class="dv-legend">'+legend.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></figure>';
}
function resultHTML(r){
 if(!r.ok)return '<p class="dv-error">'+esc(r.error||'Проверьте введённые данные.')+'</p>';
 const a=Array.isArray(r.steps)?r.steps:[];
 return '<p class="dv-answer"><b>Ответ: '+rich(r.answer)+'</b></p><ol class="dv-steps">'+a.map(t=>'<li>'+rich(t)+'</li>').join('')+'</ol>';
}
const numeric=/^([+-]?\d+(?:[,.]\d+)?)(\s+.*)$/s;
function fmt(n){return n.toString().replace('.',',');}
export function taskOptions(q){
 const right=String(q.answer);
 const parsed=right.match(numeric);
 if(!parsed)return [];
 const num=Number(parsed[1].replace(',','.'));let tail=parsed[2];
 if(!Number.isFinite(num)||num<0)return [];
 // Убираем дублирующий перевод только у неправильного варианта, чтобы не сохранить верную величину в скобках.
 tail=tail.replace(/\s*\(\d+(?:[,.]\d+)?\s+(?:ч|мин|с|м|км)\)/g,'');
 const hint=hintFor(q.category==='single'?'single':q.category);
 const candidates=[num*2,num/2,num+1,num+2].filter(n=>n!==num&&n>=0&&Number.isFinite(n));
 const used=new Set([right]),a=[{t:esc(right),verno:true,h:''}];
 for(const n of candidates){if(a.length===3)break;const w=fmt(n)+tail;if(used.has(w))continue;used.add(w);a.push({t:esc(w),verno:false,h:hint});}
 return a;
}
function shuffle(a,rand=Math.random){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
const allTasks=()=>taskList;
export function filterTasks(category,grade){return allTasks().filter(q=>(category==='vse'||category===q.category)&&(grade==='vse'||Number(grade)===Number(q.grade)));}
export function questions(c,g,n,rand=Math.random){return shuffle(filterTasks(c,g).filter(q=>taskOptions(q).length===3),rand).slice(0,n);}
export async function pdfDvizhenie(pages,title,deps={}){
 try {const [{listyPdf},{shrift}]=await Promise.all([deps.pdf||import('./engine/list-pdf.js'),deps.holst||import('./engine/holst.js')]);return await listyPdf(pages,await Promise.all([shrift('Regular'),shrift('Bold')]),title);}
 catch(first){const [{PDFDocument},{holst}]=await Promise.all([deps.vendor||import('../vendor/pdf-lib.esm.min.js'),deps.holst||import('./engine/holst.js')]);const doc=await PDFDocument.create(),k=72/25.4;doc.setTitle(title);for(const page of pages){const canvas=await holst(page,{okno:[0,0,210,297],k:200/25.4,vid:cvetBukv,fon:'#fff'});try{const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Не получилось сохранить рисунок.')),'image/png'));const image=await doc.embedPng(await blob.arrayBuffer());doc.addPage([210*k,297*k]).drawImage(image,{x:0,y:0,width:210*k,height:297*k});}finally{canvas.width=canvas.height=1;}}return doc.save();}
}
function modeOptions(){return Object.entries(ops).map(([k,q])=>sel(k,q.name));}
function categoryOptions(){return Object.entries(categories).map(([k,q])=>sel(k,q));}
function gradeOptions(){return [sel('vse','4–6 классы'),...([4,5,6].map(g=>sel(g,g+' класс')))];}
function markup(){
 return '<section aria-label="Решение задачи"><div class="sostav"><form id="dv-form" autocomplete="off"><div class="sostav-vybor">'+select('dv-mode','Вид движения',modeOptions())+'<div id="dv-target-box"></div><div id="dv-direction-box" hidden></div></div><div class="dv-fields" id="dv-fields"></div><label>Единица измерения ответа <span id="dv-answer-unit"></span></label></form><div id="dv-result" class="sostav-otvet" role="status"></div><p id="dv-condition" class="hint"></p><div id="dv-diagram"></div><p class="hint">Можно вводить целые и десятичные числа. <span class="klav">Tab – перейти к следующему полю.</span></p><p class="sostav-knopki"><button type="button" class="btn" id="dv-copy">Скопировать решение</button></p><textarea id="dv-copytext" readonly hidden aria-label="Текст решения для копирования"></textarea><p id="dv-copy-note" role="status"></p></div></section>'+
 '<section aria-labelledby="trenazher"><h2 id="trenazher">Тренажёр по задачам на движение</h2><p>Выберите класс и вид задачи. После ошибки прочитайте подсказку, затем посмотрите решение. <span class="klav">С клавиатуры: Tab – выбрать кнопку, Enter – ответить.</span></p><div class="sostav"><div class="sostav-vybor">'+select('dv-tr-grade','Класс',gradeOptions())+select('dv-tr-type','Вид задачи',categoryOptions())+select('dv-tr-count','Количество заданий',[sel('5','5'),sel('10','10')])+'</div><p class="hint" id="dv-tr-note" role="status"></p><div id="dv-tr-content"><p id="tr-schet" role="status"></p><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty" role="group" aria-label="Варианты ответа"></div><p id="tr-otvet" role="status"></p><div id="tr-itog" class="sostav-otvet" hidden></div><p class="sostav-knopki" id="tr-knopki"></p></div></div></section>'+
 '<details class="bukva"><summary id="svoi-listy">Составить свой лист</summary><div class="sostav"><form id="dv-list"><div class="sostav-vybor"><label>Что печатаем <select name="vid">'+sel('pamyatka','Памятка с формулами')+sel('shemy','Схемы движения')+sel('zadachi','Задачи для решения',true)+'</select></label><label>Класс <select name="klass">'+gradeOptions().join('')+'</select></label><label>Вид задач <select name="tip">'+categoryOptions().join('')+'</select></label><label>Количество задач <select name="kolichestvo">'+[5,10,15,20,60].map(n=>sel(n,n,n===10)).join('')+'</select></label><label class="dv-check"><input name="otvety" type="checkbox" checked> С ответами и решениями</label></div><p class="sostav-knopki"><button type="button" class="btn" id="dv-next-list">Другие задачи</button><button type="submit" class="btn primary">Скачать PDF</button></p></form><ul id="dv-pages" class="sostav-listy"></ul><p id="dv-note" role="status"></p></div></details>';
}
export function initDvizhenie(root){
 if(!root||root.dataset.dvInit)return;root.dataset.dvInit='1';root.innerHTML=markup();
 const $=id=>root.querySelector('#'+id);let copy='',pages=[],start=0;
 const mode=()=>$('dv-mode').value,target=()=>$('dv-target').value;
 const dir=()=>$('dv-direction')?.value||'downstream';
 function read(){const spec=formSpec(mode(),target()),values={},units={};for(const k of spec.keys){values[k]=$('dv-'+k).value;units[k]=$('dv-u-'+k).value;}units.answer=$('dv-out').value;if(mode()==='river'&&!['riverBoth','riverRound'].includes(target()))values.direction=dir();return {type:spec.type,target:spec.target,find:spec.target,values,units};}
 function pending(){if(formSpec(mode(),target()).keys.some(k=>!$('dv-'+k)||!$('dv-u-'+k)))return;calculate();$('dv-copy-note').textContent='';}
 function fields(){const m=mode(),t=target(),spec=formSpec(m,t);$('dv-condition').textContent=spec.desc;
  $('dv-fields').innerHTML=spec.keys.map(k=>{const name=fieldTitle(m,t,k),kind=fieldKind[k];return '<div class="dv-field"><label for="dv-'+k+'">'+esc(name)+'</label><div><input id="dv-'+k+'" aria-label="'+esc(name)+'" type="text" inputmode="decimal" maxlength="40" autocomplete="off" autocapitalize="none" spellcheck="false" value="'+esc(m==='river'&&t==='current'&&k==='speed'?'12':(['meeting','opposite'].includes(m)&&['v1','v2'].includes(t)&&k==='distance'?'60':defaults[k]))+'" required>'+unitSelect('dv-u-'+k,kind,unitsDefault[kind],name+', единица')+'</div></div>';}).join('');
  $('dv-answer-unit').innerHTML=unitSelect('dv-out',spec.answerKind,unitsDefault[spec.answerKind],'Единица измерения ответа');
  const directionNeeded=m==='river'&&!['riverBoth','riverRound'].includes(t);$('dv-direction-box').hidden=!directionNeeded;$('dv-direction-box').innerHTML=directionNeeded?select('dv-direction','Направление',[sel('downstream','По течению'),sel('upstream','Против течения')]):'';
  pending();
 }
 function setMode(){const m=mode();$('dv-target-box').innerHTML=select('dv-target','Что нужно найти',ops[m].targets.map(k=>sel(k,targetTitle(m,k))));fields();}
 function calculate(){const o=read();try{const r=solve(o);$('dv-diagram').innerHTML=diagramHTML(mode(),target(),o.values,o.units,dir(),r.ok?r:null);$('dv-result').innerHTML=resultHTML(r);copy=r.ok?(r.steps||[]).join('\n')+'\nОтвет: '+r.answer:'';$('dv-copy').hidden=!r.ok;$('dv-copytext').hidden=true;}catch{$('dv-result').textContent='Проверьте числа и единицы измерения.';$('dv-copy').hidden=true;copy='';}}
 $('dv-mode').addEventListener('change',setMode);$('dv-target-box').addEventListener('change',fields);$('dv-direction-box').addEventListener('change',pending);$('dv-fields').addEventListener('input',pending);$('dv-fields').addEventListener('change',pending);$('dv-answer-unit').addEventListener('change',pending);
 $('dv-form').addEventListener('submit',e=>{e.preventDefault();calculate();});$('dv-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(copy);$('dv-copy-note').textContent='Скопировано.';}catch{const t=$('dv-copytext');t.value=copy;t.hidden=false;t.focus();t.select();$('dv-copy-note').textContent='Выделенный текст можно скопировать.';}});
 setMode();calculate();
 const trType=()=>$('dv-tr-type').value,trGrade=()=>$('dv-tr-grade').value,trCount=()=>Number($('dv-tr-count').value);
 const updateTrCount=()=>{const max=filterTasks(trType(),trGrade()).filter(q=>taskOptions(q).length===3).length;const old=trCount();const numbers=max<5?[max]:max<10?[5,max]:[5,10];$('dv-tr-count').innerHTML=[...new Set(numbers)].map(n=>sel(n,n,n===old)).join('');$('dv-tr-content').hidden=max===0;$('dv-tr-note').textContent=max?'Доступно заданий: '+max+'.':'Для этого класса и вида пока нет задач. Выберите другой вид или все классы.';return max;};
 updateTrCount();
 const tr=trenazher({vzyat:()=>questions(trType(),trGrade(),trCount()),shag:({q,k})=>k?null:{pole:'<p class="dv-question">'+esc(q.question)+'</p>',vopros:'Какой ответ верный?',v:shuffle(taskOptions(q))},karta:q=>'<p>'+esc(q.question)+'</p><p><b>Решение</b></p>'+String(q.solution).split(/;\s*/).map(s=>'<p class="mt-st">'+rich(s)+'</p>').join('')+'<p class="dv-answer">Ответ: '+rich(q.answer)+'</p>',imya:q=>esc(q.question)+' Ответ: '+esc(q.answer)});
 for(const id of ['dv-tr-type','dv-tr-grade'])$(id).addEventListener('change',()=>{if(updateTrCount())tr();});$('dv-tr-count').addEventListener('change',()=>{if(trCount())tr();});
 const listForm=$('dv-list'),el=listForm.elements;
 function renderLists(){
  const vid=el.vid.value,cat=el.tip.value,grade=el.klass.value,available=filterTasks(cat,grade).length;
  el.tip.disabled=el.klass.disabled=el.kolichestvo.disabled=el.otvety.disabled=vid!=='zadachi';
  const old=Number(el.kolichestvo.value);
  const options=[5,10,15,20,60].filter(n=>n<=available);if(available&&!options.includes(available))options.push(available);
  options.sort((a,b)=>a-b);el.kolichestvo.innerHTML=(options.length?options:[0]).map(n=>sel(n,n,n===old)).join('');
  const count=Number(el.kolichestvo.value);start=Math.min(start,Math.max(0,available-count));$('dv-next-list').disabled=vid!=='zadachi'||available<=count;
  if(vid==='zadachi'&&!available){pages=[];$('dv-pages').innerHTML='';$('dv-note').textContent='Для этого класса и вида пока нет задач. Выберите другой вид или все классы.';listForm.querySelector('[type="submit"]').disabled=true;return;}
  try {pages=listyDvizhenie({vid,tip:cat,klass:grade,kolichestvo:count,start,otvety:el.otvety.checked});$('dv-pages').innerHTML=pages.slice(0,2).map((p,i)=>'<li><svg viewBox="0 0 210 297" role="img" aria-label="Лист '+(i+1)+'">'+vSvg(p)+'</svg></li>').join('');$('dv-note').textContent='Листов: '+pages.length+'.'+(pages.length>2?' На экране первые два.':'');listForm.querySelector('[type="submit"]').disabled=!pages.length;}
  catch{$('dv-note').textContent='Не получилось собрать листы. Выберите другой вид.';$('dv-pages').innerHTML='';pages=[];listForm.querySelector('[type="submit"]').disabled=true;}
 }
 listForm.addEventListener('change',()=>{start=0;renderLists();});
 $('dv-next-list').addEventListener('click',()=>{const n=Number(el.kolichestvo.value),max=Math.max(0,filterTasks(el.tip.value,el.klass.value).length-n);start=start>=max?0:Math.min(max,start+n);renderLists();});
 listForm.addEventListener('submit',async e=>{e.preventDefault();if(!pages.length)return;const btn=listForm.querySelector('[type="submit"]'),snapshot=pages;btn.disabled=true;try{const title='Задачи на движение';await savePdf(await pdfDvizhenie(snapshot,title),title+'.pdf',listForm);$('dv-note').textContent='PDF подготовлен. Листов: '+snapshot.length+'.';}catch{$('dv-note').textContent='Не получилось собрать PDF. Попробуйте ещё раз.';}finally{btn.disabled=!pages.length;}});
 renderLists(); root.dataset.gotovo='1'; if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
if(typeof document!=='undefined'){const root=document.getElementById('dvizhenie');if(root)initDvizhenie(root);}

