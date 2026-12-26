// site/js/stolbik-stranica.js. Оболочка: <div id="stolbik"></div>.
// Подключите css/stolbik.css, существующие локальные engine/stolbik.js,
// engine/list.js, engine/stolbik-list.js и PDF-слой. Вычисления локальные.
const escape=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opt=(a,b=a)=>a.map((v,i)=>'<option value="'+escape(v)+'">'+escape(b[i])+'</option>').join('');
const select=(id,label,opts)=>'<label>'+label+' <select id="st-'+id+'">'+opts+'</select></label>';
const button=(id,t,p=false)=>'<button type="button" class="btn'+(p?' primary':'')+'" id="st-'+id+'">'+t+'</button>';
const seed=()=>Math.floor(Math.random()*4294967296);
const toYou=t=>String(t).replace(new RegExp(String.fromCharCode(0x2014),'g'),'–').replace(/(введи|Введи|Выбери|выбери|Введи|Вычти|вычти|поставь|Поставь|Запиши|запиши|Выровняй|выровняй|Дополни|дополни|допиши|Допиши|Начни|начни|Перенеси|перенеси|Займи|займи|прибавь|Прибавь|Умножь|умножь|убери|Убери|Сложи|сложи|отдели|Отдели|Найди|найди|Продолжи|продолжи|Снеси|снеси|припиши|Припиши|раздели|Раздели)(?=[\s,.:!?;]|$)/g,v=>v+'те');
const fmt=(n,s,trim=true)=>{let d=String(n).padStart(s+1,'0');if(!s)return d;let f=d.slice(-s);if(trim)f=f.replace(/0+$/,'');return d.slice(0,-s)+(f?','+f:'');};
function parse(s){
 if(typeof s!=='string')throw Error('Введите число.');s=s.trim().replace('.',',');
 if(!/^(?:\d+(?:,\d+)?|,\d+)$/.test(s))throw Error('Введите неотрицательное число, например 12 или 3,5.');
 if(s.startsWith(','))s='0'+s;const [w,f='']=s.split(',');if(w.length+f.length>100)throw Error('Не больше 100 цифр в каждом числе.');
 return {n:BigInt(w+f),s:f.length,shown:String(BigInt(w))+(f?','+f:'')};
}
// Сложение 3–5 чисел: один общий столбик, не цепочка отдельных сложений.
// Числа выровнены по запятой, переносы до 4 отмечаются над следующим разрядом.
export function slozhitMnogie(values){
 if(!Array.isArray(values)||values.length<2||values.length>5)throw Error('Укажите от 2 до 5 слагаемых.');
 const nums=values.map(parse),s=Math.max(...nums.map(v=>v.s)),as=nums.map(v=>v.n*10n**BigInt(s-v.s)),sum=as.reduce((a,b)=>a+b,0n);
 const ss=as.map(v=>String(v).padStart(s+1,'0')),rs=String(sum).padStart(s+1,'0'),w=Math.max(rs.length,...ss.map(v=>v.length)),right=w+(s?1:0),x=i=>right-i-(s&&i>=s?1:0),cx=right-s;
 const kletki=[],linii=[],events=[];let current;
 const step=t=>{current={poyasnenie:t,ids:[],lines:[]};events.push(current);};
 const cell=(x,y,t,vid)=>{current.ids.push(kletki.length);kletki.push({x,y,t,vid});};
 const line=(x1,y1,x2,y2)=>{current.lines.push(linii.length);linii.push({x1,y1,x2,y2});};
 step('Запишите слагаемые одно под другим. '+(s?'Выровняйте запятые и допишите справа недостающие нули.':'Выровняйте единицы под единицами.')+' Начните сложение справа.');
 ss.forEach((v,j)=>{Array.from(v).reverse().forEach((t,i)=>cell(x(i),j+1,t,'cifra'));if(s)cell(cx,j+1,',','zapyataya');});
 cell(0,ss.length,'+','znak');line(0,ss.length+1,right+1,ss.length+1);
 let carry=0;
 for(let i=0;i<w;i++){
   const ds=ss.map(v=>Number(v[v.length-1-i]||'0')),n=ds.reduce((a,b)=>a+b,carry),d=n%10,next=Math.floor(n/10);
   step(ds.join(' + ')+(carry?' + '+carry:'')+' = '+n+'. '+(i<rs.length?'Запишите '+d+'.':'Ведущий ноль можно не записывать.')+(next?' Перенесите '+next+' в следующий разряд слева.':''));
   if(i<rs.length)cell(x(i),ss.length+1,String(d),'otvet');
   if(next)cell(x(i+1),0,String(next),'perenos');carry=next;
 }
 const answer=fmt(sum,s);
 if(s){step('Поставьте запятую в ответе под запятыми слагаемых. Ответ: '+answer+'.');cell(cx,ss.length+1,',','zapyataya');}
 else current.poyasnenie+=' Ответ: '+answer+'.';
 return {kletki,linii,shagi:events.map(e=>({poyasnenie:e.poyasnenie,poyavlyaetsya:[...e.ids,...e.lines.map(i=>kletki.length+i)]})),otvet:answer,ostatok:null};
}
export function idShaga(r,index){
 const visible=new Set();for(let i=0;i<=index&&i<r.shagi.length;i++)for(const id of r.shagi[i].poyavlyaetsya)visible.add(id);return visible;
}
export function blanks(r){
 const first=idShaga(r,0),a=[];
 for(const [i,k] of r.kletki.entries())if(!first.has(i)&&/^\d$/.test(k.t)&&['cifra','perenos','zaem','otvet'].includes(k.vid))a.push(i);
 const stepIndex=new Map();r.shagi.forEach((s,i)=>s.poyavlyaetsya.forEach(id=>stepIndex.set(id,i)));
 return a.sort((i,j)=>stepIndex.get(i)-stepIndex.get(j)||i-j);
}
export function proveritKletki(r,ids,values){
 const wrong=[],empty=[];for(const i of ids){const v=values[i];if(v===undefined||v==='')empty.push(i);else if(v!==r.kletki[i].t)wrong.push(i);}
 return {wrong,empty,ok:!wrong.length&&!empty.length};
}
export function razmerPole(r){
 const width=Math.max(1,...r.kletki.map(k=>k.x+1),...r.linii.flatMap(l=>[l.x1,l.x2]));
 const height=Math.max(1,...r.kletki.map(k=>k.y+1),...r.linii.flatMap(l=>[l.y1,l.y2]));
 return {width,height};
}
export function tekstTetradi(r){
 const {width,height}=razmerPole(r),rows=Array.from({length:height},()=>Array(width).fill(' '));
 for(const k of r.kletki)rows[k.y][k.x]=k.vid==='znak'&&k.t==='·'&&k.y!==0?'×':k.t;
 // Уголок отмечаем вертикальной чертой, горизонтальные линии – между строками.
 const hr=Array.from({length:height+1},()=>Array(width).fill(' '));
 for(const l of r.linii){if(l.x1===l.x2){for(let y=l.y1;y<l.y2&&y<height;y++)if(rows[y][l.x1]===' ')rows[y][l.x1]='│';}else if(l.y1===l.y2)for(let x=l.x1;x<l.x2&&x<width;x++)hr[l.y1][x]='─';}
 const out=[];for(let y=0;y<height;y++){if(hr[y].some(v=>v!==' '))out.push(hr[y].join('').trimEnd());out.push(rows[y].join('').trimEnd());}return out.join('\n');
}
function markup(){
 const ops=opt(['+','−','·',':'],['Сложение +','Вычитание −','Умножение ·','Деление :']);
 const ds=opt([1,2,3,4,5,6]),p=opt(['lyuboy','da','net'],['Любой','С переходом','Без перехода']),rest=opt(['lyuboy','da','net'],['Любой','С остатком','Без остатка']);
 const config=prefix=>'<div class="stolbik-vybor">'+select(prefix+'-op','Действие',ops)+select(prefix+'-a','Цифр в первом числе',ds)+select(prefix+'-b','Цифр во втором числе',ds)+select(prefix+'-carry','Переход через разряд',p)+select(prefix+'-rest','Остаток',rest)+'</div>';
 return '<section class="sostav stolbik-panel" aria-label="Вычисление столбиком"><form id="st-calc"><div class="stolbik-vybor">'+select('op','Действие',ops)+select('num','Число слагаемых',opt([2,3,4,5]))+'</div><div id="st-operands" class="stolbik-vybor"></div><div id="st-divsettings" class="stolbik-vybor" hidden>'+select('mode','Деление',opt(['exact','ostatok','desyatichnaya'],['Нацело','С остатком','До нужного числа знаков']))+'<label id="st-dec-label">Знаков после запятой <input id="st-dec" type="number" min="0" max="100" value="4"></label></div></form><p id="st-error" role="status" class="stolbik-status"></p><p id="st-result" class="stolbik-result"></p><div class="stolbik-scroll"><div id="st-board" role="img" aria-label="Вычисление в клетках" class="stolbik-board"></div></div><div class="stolbik-actions">'+button('stepmode','По шагам')+button('copy','Скопировать')+'</div><div id="st-stepcontrols" hidden><div class="stolbik-actions">'+button('prev','Назад')+button('next','Вперёд')+'</div><p id="st-current" role="status"></p></div><ol id="st-steps" class="stolbik-steps"></ol><textarea id="st-copyfallback" hidden readonly aria-label="Текст решения для копирования"></textarea></section>'
 +'<section class="sostav stolbik-panel" aria-labelledby="st-tr-title"><h2 id="st-tr-title">Тренажёр</h2>'+config('tr')+'<div class="stolbik-actions">'+button('tr-new','Новые примеры',true)+'</div><p class="hint">Выбери цифру, которая должна стоять в клетке со знаком вопроса.</p><p id="tr-schet"></p><div id="tr-pole" class="stolbik-scroll"></div><p id="tr-vopros"></p><div id="tr-varianty"></div><p id="tr-otvet" role="status"></p><div id="tr-itog" hidden></div><div id="tr-knopki"></div></section>'
 +'<section class="sostav stolbik-panel" aria-labelledby="st-print-title"><h2 id="st-print-title">Свои листы</h2><form id="st-print-form">'+config('print')+'<div class="stolbik-vybor">'+select('count','Примеров на листе',opt([6,9,12]))+'</div><div class="stolbik-actions">'+button('renew','Другие примеры')+'<button type="submit" class="btn primary">Скачать PDF</button></div></form><p id="st-print-status" role="status" class="stolbik-status"></p><div id="st-preview" class="stolbik-preview"></div></section>';
}
function formatBoard(root,r,visible=null,inputs=null,values={},wrong=new Set()){
 const {width,height}=razmerPole(r);root.style.setProperty('--w',String(width));root.style.setProperty('--h',String(height));
 root.innerHTML=r.kletki.map((q,i)=>{
   if(visible&&!visible.has(i))return '';
   const pos=' style="grid-column:'+(q.x+1)+';grid-row:'+(q.y+1)+'"';
   if(inputs?.has(i))return '<input class="stolbik-blank'+(wrong.has(i)?' wrong':'')+'" type="text" inputmode="numeric" pattern="[0-9]" autocomplete="off" maxlength="1" data-id="'+i+'" aria-label="Строка '+(q.y+1)+', столбец '+(q.x+1)+', '+(q.vid==='perenos'?'перенос':q.vid==='zaem'?'заём':q.vid==='otvet'?'цифра ответа':'цифра')+'" value="'+escape(values[i]||'')+'"'+(wrong.has(i)?' aria-invalid="true"':'')+pos+'>';
   return '<span class="stolbik-cell '+escape(q.vid)+'"'+pos+'>'+escape(q.vid==='znak'&&q.t==='·'&&q.y!==0?'×':q.t)+'</span>';
 }).join('')+r.linii.map((l,i)=>{
   if(visible&&!visible.has(r.kletki.length+i))return '';
   const horizontal=l.y1===l.y2,left=Math.min(l.x1,l.x2),top=Math.min(l.y1,l.y2),w=Math.abs(l.x2-l.x1),h=Math.abs(l.y2-l.y1);
   return '<span aria-hidden="true" class="stolbik-line '+(horizontal?'horizontal':'vertical')+'" style="left:calc('+left+' * var(--cell));top:calc('+top+' * var(--cell));'+(horizontal?'width:calc('+w+' * var(--cell))':'height:calc('+h+' * var(--cell))')+'"></span>';
 }).join('');
}
export async function pdfStolbik(listy,title,deps={}){
 try{const [{listyPdf},{shrift}]=await Promise.all([deps.pdf||import('./engine/list-pdf.js'),deps.font||import('./engine/holst.js')]);return await listyPdf(listy,await Promise.all([shrift('Regular'),shrift('Bold')]),title);}
 catch(first){try{const [{PDFDocument},{holst}]=await Promise.all([deps.pdfLib||import('../vendor/pdf-lib.esm.min.js'),deps.canvas||deps.font||import('./engine/holst.js')]);const doc=await PDFDocument.create(),k=72/25.4;doc.setTitle(title);for(const list of listy){const canvas=await holst(list,{okno:[0,0,210,297],k:200/25.4,vid:q=>({vnutri:q.c||'#222222'}),fon:'#fff'});try{const png=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Не удалось сохранить изображение.')),'image/png'));const image=await doc.embedPng(await png.arrayBuffer());doc.addPage([210*k,297*k]).drawImage(image,{x:0,y:0,width:210*k,height:297*k});}finally{canvas.width=canvas.height=1;}}return doc.save();}catch(e){throw new Error('Не удалось собрать PDF. '+(e.message||first.message));}}
}
export async function initStolbik(root,deps={}){
 if(!root||root.dataset.stolbikInit)return;root.dataset.stolbikInit='1';root.classList.add('ym-hide-content');root.innerHTML=markup();
 // Одна цель за первое действие; согласие проверяет общий stats.js. Ввод не передаётся.
 let started=false;
 const nachali=()=>{if(started)return;started=true;import('./stats.js').then(({goal})=>goal('play',{igra:'stolbik'})).catch(()=>{});};
 root.addEventListener('input',nachali);root.addEventListener('change',nachali);
 const $=id=>root.querySelector('#st-'+id),status=t=>{$('error').textContent=t;},printStatus=t=>{$('print-status').textContent=t;};
 let engine,listEngine,vSvg,calc=null,step=-1,expr='',copyText='',tr=null,trIds=[],values={},wrong=new Set(),selected=null,printSeed=seed(),printed=null,printRun=0;
 const getList=async()=>listEngine||(listEngine=deps.listEngine||await import('./engine/stolbik-list.js'));
 const op=()=>$('op').value,PRIMER={'+':['487','236'],'−':['532','178'],'·':['36','24'],':':['936','4']};let bylo=':';
 function fields(){
   let old=Array.from($('operands').querySelectorAll('input')).map(i=>i.value);if(old.every((v,i)=>v===(PRIMER[bylo][i]??'')))old=[];bylo=op();const n=op()==='+'?Number($('num').value):2;
   $('num').parentElement.hidden=op()!=='+';$('divsettings').hidden=op()!==':';$('dec-label').hidden=$('mode').value!=='desyatichnaya';
   $('operands').innerHTML=Array.from({length:n},(_,i)=>'<label>'+(op()==='+'?'Слагаемое '+(i+1):i===0?'Первое число':'Второе число')+' <input id="st-n'+i+'" type="text" inputmode="decimal" autocomplete="off" required maxlength="102" value="'+escape(old[i]??PRIMER[op()][i]??'')+'"></label>').join('');
 }
 function renderCalc(){
   if(!calc)return;const stepped=step>=0;formatBoard($('board'),calc,stepped?idShaga(calc,step):null);
   $('board').setAttribute('aria-label',stepped?'Запись в клетках, шаг '+(step+1):'Решение в клетках. Ответ: '+calc.otvet);
   $('stepcontrols').hidden=!stepped;$('steps').hidden=stepped;$('stepmode').textContent=stepped?'Показать всё':'Показать по шагам';
   $('steps').innerHTML=calc.shagi.map(s=>'<li>'+escape(toYou(s.poyasnenie))+'</li>').join('');
   $('current').textContent=stepped?'Шаг '+(step+1)+' из '+calc.shagi.length+'. '+toYou(calc.shagi[step].poyasnenie):'';
   $('prev').disabled=step<=0;$('next').disabled=step>=calc.shagi.length-1;
   $('result').hidden=stepped&&step<calc.shagi.length-1;$('result').textContent='Ответ: '+calc.otvet+(calc.ostatok!==null&&calc.ostatok!=='0'?'; остаток '+calc.ostatok:'');
   $('copy').disabled=false;$('stepmode').disabled=false;
 }
 function calculate(){
   try{
     const nums=Array.from($('operands').querySelectorAll('input')).map(i=>i.value),z=op(),mode=$('mode').value,d=Number($('dec').value);
     if(z===':'&&mode==='desyatichnaya'&&(!Number.isInteger(d)||d<0||d>100||$('dec').value===''))throw Error('Укажите целое число знаков от 0 до 100.');
     const settings={rezhim:mode==='desyatichnaya'?'desyatichnaya':'ostatok',znakov:mode==='desyatichnaya'?d:0};
     const r=z==='+'&&nums.length>2?slozhitMnogie(nums):engine.stolbik(nums[0],z,nums[1],z===':'?settings:{});
     calc=r;step=-1;expr=nums.join(' '+z+' ');copyText=expr+'\n'+tekstTetradi(r)+'\n'+r.shagi.map((s,i)=>(i+1)+'. '+toYou(s.poyasnenie)).join('\n')+'\nОтвет: '+r.otvet+(r.ostatok!==null&&r.ostatok!=='0'?'; остаток '+r.ostatok:'');
     status(z===':'&&mode==='exact'&&r.ostatok!=='0'?'Это деление не является делением нацело. Показаны целое частное и остаток.':z===':'&&mode==='desyatichnaya'&&r.ostatok!=='0'?'Частное усечено до выбранного числа знаков, без округления. Остаток указан в исходных единицах.':'');$('copyfallback').hidden=true;renderCalc();
   }catch(e){calc=null;status(toYou(e.message));$('board').innerHTML='';$('steps').innerHTML='';$('result').textContent='';$('stepcontrols').hidden=true;$('copy').disabled=true;$('stepmode').disabled=true;}
 }
 try{engine=deps.engine||await import('./engine/stolbik.js');}catch{status('Не удалось загрузить калькулятор. Обновите страницу.');return;}
 $('op').value=':';fields();calculate();$('op').onchange=()=>{fields();calculate();};$('num').onchange=()=>{fields();calculate();};$('mode').onchange=()=>{$('dec-label').hidden=$('mode').value!=='desyatichnaya';calculate();};$('calc').addEventListener('input',e=>{if(e.target.tagName==='INPUT')calculate();});
 $('calc').addEventListener('submit',e=>{e.preventDefault();calculate();});$('stepmode').onclick=()=>{if(calc){step=step<0?0:-1;renderCalc();}};$('prev').onclick=()=>{if(step>0){step--;renderCalc();}};$('next').onclick=()=>{if(step<calc.shagi.length-1){step++;renderCalc();}};
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(copyText);status('Решение скопировано.');}catch{const t=$('copyfallback');t.hidden=false;t.value=copyText;t.focus();t.select();status('Выделен текст решения. Скопируйте его.');}};
 function config(prefix,skolko,posev){const z=$(prefix+'-op').value;return {znak:z,znakov:Number($(prefix+'-a').value),znakovB:Number($(prefix+'-b').value),perehod:['+','−'].includes(z)?$(prefix+'-carry').value:'lyuboy',ostatok:z===':'?$(prefix+'-rest').value:'lyuboy',skolko,posev};}
 function configUI(prefix){
   const z=$(prefix+'-op').value,a=Number($(prefix+'-a').value),b=$(prefix+'-b');$(prefix+'-carry').parentElement.hidden=!['+','−'].includes(z);$(prefix+'-rest').parentElement.hidden=z!==':';
   for(const o of b.options)o.disabled=(z===':'&&(Number(o.value)>3||Number(o.value)>a));if(b.selectedOptions[0]?.disabled)b.value='1';if(['+','−'].includes(z)&&Number(b.value)<2)b.value='2';if(z==='·'&&Number(b.value)>3)b.value='1';
 }
 const {trenazher}=await(deps.trenazher||import('./engine/trenazher.js'));
 const l=await getList();
 let trError='';const getTasks=()=>{try{return l.primeryStolbik(config('tr',3,seed())).map(q=>{const g=engine.stolbik(q.a,q.znak,q.b,{rezhim:'ostatok'});return {...q,g,ids:blanks(g)};});}catch(e){trError=toYou(e.message);return [];}};
 const boardHTML=(g,visible=null)=>{const div=document.createElement('div');div.className='stolbik-board';formatBoard(div,g,visible);return div.outerHTML;};
 const restart=trenazher({vzyat:getTasks,shag:d=>{
  const q=d.q;if(d.k>=q.ids.length)return null;const id=q.ids[d.k],k=q.g.kletki[id],visible=idShaga(q.g,0);for(let i=0;i<d.k;i++)visible.add(q.ids[i]);
  // Набор линий по текущему шагу; новые цифры показываем только после ответа.
  const step=q.g.shagi.findIndex(s=>s.poyavlyaetsya.includes(id));const all=idShaga(q.g,step);for(const i of all)if(i>=q.g.kletki.length||!q.ids.includes(i))visible.add(i);visible.add(id);
  const g={...q.g,kletki:q.g.kletki.map((v,i)=>i===id?{...v,t:'?'}:v)};
  return {pole:boardHTML(g,visible),vopros:'Какую цифру вписать? '+(k.vid==='perenos'?'Перенос.':k.vid==='zaem'?'Заём.':k.vid==='otvet'?'Ответ.':'Промежуточная запись.'),v:Array.from({length:10},(_,i)=>({t:String(i),verno:String(i)===k.t,h:'Посмотри на разряд и предыдущее действие.'}))};
 },karta:q=>boardHTML(q.g)+'<p>'+q.g.shagi.map(s=>escape(toYou(s.poyasnenie))).join('<br>')+'</p>',imya:q=>escape(q.a+' '+q.znak+' '+q.b),nachali});
 function start(){trError='';restart();if(trError)root.querySelector('#tr-schet').textContent=trError;}
 $('tr-new').onclick=start;
 for(const p of ['tr','print']){ $(p+'-a').value='3';$(p+'-b').value='1';$(p+'-op').value=':';configUI(p);for(const field of ['op','a'])$(p+'-'+field).onchange=()=>{configUI(p);};}
 for(const field of ['op','a','b','carry','rest'])$('tr-'+field).addEventListener('change',start);
 start();
  $('count').value='9';
 async function preview(){
   const id=++printRun;printed=null;$('preview').innerHTML='';printStatus('Готовим листы…');
   try{const l=await getList();vSvg=vSvg||deps.vSvg||(await import('./engine/list.js')).vSvg;const q=l.listyStolbik(config('print',Number($('count').value),printSeed));if(id!==printRun)return;printed=q;
     $('preview').innerHTML=q.slice(0,2).map((a,i)=>'<svg viewBox="0 0 210 297" role="img" aria-label="Лист '+(i+1)+'">'+vSvg(a)+'</svg>').join('');printStatus('Листов с заданиями и ответами: '+q.length+'.');
   }catch(e){if(id===printRun)printStatus(toYou(e.message));}
 }
 $('print-form').addEventListener('change',preview);$('renew').onclick=()=>{printSeed=seed();preview();};
 $('print-form').addEventListener('submit',async e=>{e.preventDefault();if(!printed){printStatus('Дождитесь предпросмотра.');return;}const btn=$('print-form').querySelector('[type=submit]'),current=printed;btn.disabled=true;try{const {savePdf}=await(deps.save||import('./save-pdf.js'));await savePdf(await pdfStolbik(current,'Вычисления столбиком',deps),'Вычисления столбиком.pdf',$('print-form'));printStatus('PDF подготовлен.');}catch{printStatus('Не получилось собрать PDF. Попробуйте ещё раз.');}finally{btn.disabled=false;}});
 preview();root.dataset.gotovo='1';
}
if(typeof document!=='undefined'){const mount=()=>{const root=document.getElementById('stolbik');if(root)initStolbik(root);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();}

