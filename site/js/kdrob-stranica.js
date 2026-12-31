import {solve,readNumber,fromFields,format,decimal,compare,portion,train} from './engine/kdrob.js';
import {html as frac} from './engine/drob-pokaz.js';
import {gotovo,schitaem} from './engine/zadachka.js';
import {trenazher} from './engine/trenazher.js';
const $=id=>document.getElementById(id), app=$('kd8-app'), id='kdrob';
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const inp=(name,label,value,digital=false)=>`<label for="kd8-${name}">${label}<input type="text" id="kd8-${name}" value="${esc(value)}" maxlength="${digital?13:700}" ${digital?'inputmode="numeric"':''} autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" class="ym-hide-content"></label>`;
const fields=(prefix,n,d)=>`<fieldset class="kdrob-fields"><legend>${prefix==='a'?'Первая дробь':'Вторая дробь'}</legend><div class="kdrob-two">${inp(prefix+'-whole','Целая часть','',true)}${inp(prefix+'-num','Числитель',n,true)}${inp(prefix+'-den','Знаменатель',d,true)}</div><label class="kdrob-check"><input type="checkbox" id="kd8-${prefix}-minus"> Отрицательное число</label></fieldset>`;
const out=name=>`<div id="kd8-${name}-out" class="sostav-otvet kdrob-output" role="status"></div><p><button type="button" class="btn" data-pdf="${name}" disabled>Скачать решение PDF</button><span id="kd8-${name}-pdf" role="status"></span></p>`;
const section=(anchor,title,body)=>`<section class="sostav kdrob-widget" id="${anchor}"><h2>${title}</h2>${body}</section>`;
app.innerHTML=[
 section('dve-drobi','Две дроби',fields('a','1','2')+`<label for="kd8-op">Действие<select id="kd8-op"><option value="+">+ Сложение</option><option value="−">− Вычитание</option><option value="·">· Умножение</option><option value=":">: Деление</option></select></label>`+fields('b','1','3')+'<p class="hint">Целую часть можно оставить пустой. Минус вводите перед целой частью или числителем.</p>'+out('two')),
 section('stroka','Пример строкой',inp('expr','Введите пример','2 1/3 + 0,5 · (3/4 − 1/6)')+'<p class="hint">До 12 действий. Смешанное число пишите через пробел: 2 1/3. Дробь: 3/4. Деление: двоеточие или косая черта с пробелами.</p>'+out('expr')),
 section('odna-drob','Одна дробь',inp('one','Введите число','12/18')+'<p class="hint">Например, 12/18, 2 1/3, 0,75 или 0,1(6). Сокращённая дробь, смешанное число, десятичная запись и проценты показаны сразу.</p>'+out('one')),
 section('sravnit','Сравнить дроби',`<label for="kd8-count">Сколько дробей<select id="kd8-count">${[2,3,4,5,6].map(i=>`<option${i===3?' selected':''}>${i}</option>`).join('')}</select></label><div class="kdrob-two">${['1/2','3/4','2/3','1/3','5/6','7/8'].map((v,i)=>`<div id="kd8-wrap-${i}"${i>=3?' hidden':''}>${inp('c'+i,'Дробь '+(i+1),v)}</div>`).join('')}</div>`+out('cmp')),
 section('drob-ot-chisla','Дробь от числа и число по дроби',`<label for="kd8-mode">Что найти<select id="kd8-mode"><option value="part">Дробь от числа</option><option value="all">Число по дроби</option></select></label><div class="kdrob-two">${inp('value','Число','24')}${inp('part','Дробь','3/8')}</div>`+out('portion'))
].join('');
const v=name=>$('kd8-'+name).value;
const optext={'+':'+','−':'−','·':'·',':':':'};
const stepsHT=steps=>`<ol class="sk-shagi kdrob-steps">${steps.map(s=>`<li><b>${esc(s.title)}</b>${s.lines.map(line=>`<div class="kdrob-formula">${frac(line)}</div>`).join('')}<p>${esc(s.note)}</p></li>`).join('')}</ol>`;
const resultRows=r=>[
  {label:'Обыкновенная дробь',line:['= ',...format(r.n,r.d)]},
  {label:'Смешанное число',line:['= ',...format(r.n,r.d,true)]},
  {label:'Десятичная запись',line:[r.decimal.exact?'= ':'≈ ',r.decimal.text]}
];
function resultHTML(rows,steps){
 return rows.map(row=>`<div class="kdrob-result"><b>${esc(row.label)}</b><div class="kdrob-formula">${frac(row.line)}</div></div>`).join('')+stepsHT(steps);
}
const reports=new Map();
function render(key,fn){
  const box=$('kd8-'+key+'-out'),button=app.querySelector('[data-pdf="'+key+'"]');
  try{
    const report=fn();
    box.innerHTML=report.html??resultHTML(report.rows,report.steps);
    reports.set(key,report);button.disabled=false;
  }catch(e){box.innerHTML='<p>'+esc(e.message)+'</p>';reports.delete(key);button.disabled=true;}
}
const full=(title,expr,r,extra=[])=>({title,expr,rows:[...resultRows(r),...extra],steps:[...r.steps,...(!r.decimal.exact?[{title:'Десятичная запись',lines:[],note:'Период длиннее 400 знаков. Показаны первые цифры; обыкновенная дробь точная.'}]:[])]});
function fieldsValue(p){const t=fromFields(v(p+'-whole'),v(p+'-num'),v(p+'-den'));return $('kd8-'+p+'-minus').checked&&!t.startsWith('-')?'-'+t.replace(/^\+/,''):t;}
const two=()=>render('two',()=>{const expr='('+fieldsValue('a')+') '+optext[v('op')]+' ('+fieldsValue('b')+')';return full('Две дроби',expr,solve(expr));});
const str=()=>render('expr',()=>full('Пример строкой',v('expr'),solve(v('expr'))));
const one=()=>render('one',()=>{
 readNumber(v('one'));
 const r=solve(v('one')),p=decimal(r.n*100n,r.d);
 return full('Одна дробь',v('one'),r,[{label:'Проценты',line:[p.exact?'= ':'≈ ',p.text,'\u00a0%']}]);
});
const cmp=()=>render('cmp',()=>{
 let count=Number(v('count'));
 for(let i=0;i<6;i++)$('kd8-wrap-'+i).hidden=i>=count;
 const arr=Array.from({length:count},(_,i)=>v('c'+i));
 const r=compare(arr),sorted=r.sorted;
 const rows=sorted.map((q,i)=>({label:(i+1)+'. '+q.input,line:['= ',...format(q.n,q.d)]}));
 let max={n:0n,d:1n};for(const q of sorted){const n=q.n<0n?-q.n:q.n;if(n*max.d>max.n*q.d)max={n,d:q.d};}
 const neg=sorted.some(q=>q.n<0n),pos=sorted.some(q=>q.n>0n);
 const axis=neg?(pos?50:100):0,scale=neg&&pos?50:100;
 const bars=sorted.map(q=>{
   const n=q.n<0n?-q.n:q.n, w=max.n?Number(n*max.d*10000n/(max.n*q.d))/10000*scale:0, l=q.n<0n?axis-w:axis;
   return `<div class="kdrob-barrow"><span class="kdrob-barlabel kdrob-formula">${frac(format(q.n,q.d))}</span><span class="kdrob-bar" role="img" aria-label="${esc(q.input)} на общей шкале"><span style="left:${l}%;width:${w}%" class="kdrob-fill"></span><i style="left:${axis}%"></i></span></div>`;
 }).join('');
 const ordered=sorted.flatMap((q,i)=>i?[sorted[i-1].n*q.d===q.n*sorted[i-1].d?' = ':' < ',...format(q.n,q.d)]:format(q.n,q.d));
 return {title:'Сравнение дробей',expr:arr.join('; '),rows:[{label:'От меньшей к большей',line:ordered},...rows],steps:r.steps,html:`<b>От меньшей к большей</b><div class="kdrob-formula">${frac(ordered)}</div><p>Полоски на общей шкале, вертикальная черта – ноль.</p>${bars}${stepsHT(r.steps)}`};
});
const part=()=>render('portion',()=>{
 const inverse=v('mode')==='all';
 const label=$('kd8-value').parentNode;label.firstChild.textContent=inverse?'Значение дроби':'Число';
 const expr=v('value')+(inverse?' : ':' · ')+v('part');
 const r=portion(v('value'),v('part'),inverse);
 return full(inverse?'Число по его дроби':'Дробь от числа',expr,r);
});
const all=()=>{two();str();one();cmp();part();};
app.addEventListener('input',e=>{
 if(e.target.tagName!=='INPUT')return;
 schitaem(id);const block=e.target.closest('section')?.id;
 ({'dve-drobi':two,'stroka':str,'odna-drob':one,'sravnit':cmp,'drob-ot-chisla':part})[block]?.();
});
app.addEventListener('change',e=>{
 if(e.target.tagName!=='SELECT')return;
 schitaem(id);const block=e.target.closest('section')?.id;
 ({'dve-drobi':two,'sravnit':cmp,'drob-ot-chisla':part})[block]?.();
});
app.addEventListener('click',async e=>{
 const button=e.target.closest('[data-pdf]');if(!button||button.disabled)return;
 const key=button.dataset.pdf,report=reports.get(key),message=$('kd8-'+key+'-pdf');
 if(!report)return;button.disabled=true;message.textContent=' Готовим PDF…';
 try{
   const [{documentPages},{listyPdf},{shrift},{savePdf}]=await Promise.all([import('./engine/kdrob-list.js'),import('./engine/list-pdf.js'),import('./engine/holst.js'),import('./save-pdf.js')]);
   const fonts=await Promise.all(['Regular','Bold'].map(shrift));
   const pdf=await listyPdf(documentPages(report),fonts,'Решение дробей');
   savePdf(pdf,'reshenie-drobey.pdf',button);message.textContent='';
 }catch(e){message.textContent=' Не удалось создать PDF. Повторите попытку.';}finally{button.disabled=!reports.has(key);}
});
const bank=train();
const tr=$('kd8-trainer');
tr.innerHTML='<p id="tr-schet"></p><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty"></div><p id="tr-otvet" role="status"></p><div id="tr-itog" hidden></div><div id="tr-knopki"></div>';
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const displayAnswer=t=>{const r=readNumber(t);return frac(format(r.n,r.d));};
trenazher({
 vzyat:()=>shuffle(bank).slice(0,10),
 shag:d=>d.k?null:{pole:`<p class="mr-fraza kdrob-formula">${esc(d.q.expr)}</p>`,vopros:'Найдите значение.',v:shuffle(d.q.choices).map(t=>({t:displayAnswer(t),verno:t===d.q.answer,h:'Проверьте действие с дробями.'}))},
 karta:q=>`<p>Ответ: ${displayAnswer(q.answer)}</p>${stepsHT(solve(q.expr).steps)}`,
 imya:q=>esc(q.expr),
 nachali:()=>schitaem(id)
});
all();gotovo(id);
