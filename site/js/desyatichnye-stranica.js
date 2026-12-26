// site/js/desyatichnye-stranica.js. Оболочка: <div id="desyatichnye"></div>.
// Подключить css/desyatichnye.css, локальные engine/desyatichnye.js,
// engine/desyatichnye-list.js, engine/trenazher.js, engine/list.js и PDF-слой.
// Вычисления точные, введённые числа не передаются в аналитику.
export const VIDY={
 slozhenie:'Сложение',vychitanie:'Вычитание',umnozhenie:'Умножение',delenie:'Деление',sravnenie:'Сравнение',okruglenie:'Округление','v-ob':'В обыкновенную дробь','iz-ob':'В десятичную дробь',na10:'Умножение и деление на 10, 100, 1000',smeshannye:'Все темы'
};
const escape=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opt=(a,b=a)=>a.map((v,i)=>'<option value="'+escape(v)+'">'+escape(b[i])+'</option>').join('');
const select=(id,label,opts)=>'<label>'+label+' <select id="de-'+id+'">'+opts+'</select></label>';
const button=(id,t,p=false)=>'<button type="button" class="btn'+(p?' primary':'')+'" id="de-'+id+'">'+t+'</button>';
const seed=()=>Math.floor(Math.random()*4294967296);
const normalizeText=s=>String(s).replace(new RegExp(String.fromCharCode(0x2014),'g'),'–').replace(/(^|[\s(])-(?=\d)/g,'$1−').replace(/[×*]/g,'·');
const polite=t=>normalizeText(t).replace(/(Введи|введи|Запиши|запиши|Сравни|сравни|Переведи|переведи|Вычисли|вычисли|Выполни|выполни|Уравняй|уравняй|Расположи|расположи|Начни|начни|Учитывай|учитывай|Займи|займи|Убери|убери|Сохрани|сохрани|Отсчитай|отсчитай|Сделай|сделай|Передвинь|передвинь|Смотри|смотри|Проверь|проверь|Увеличь|увеличь|Оставь|оставь|Верни|верни|Отбрось|отбрось|Замени|замени|Выдели|выдели|Используй|используй|Умножь|умножь|Раздели|раздели|Вычти|вычти|Прибавь|прибавь|Сложи|сложи|Найди|найди|Поставь|поставь|Перенеси|перенеси|Округли|округли|Укажи|укажи|Выбери|выбери|Посчитай|посчитай|Сократи|сократи|Отдели|отдели|Допиши|допиши|Выровняй|выровняй)(?=[\s,.!?;:]|$)/g,v=>v+'те');
const abs=n=>n<0n?-n:n;
const gcd=(a,b)=>{a=abs(a);b=abs(b);while(b){const r=a%b;a=b;b=r;}return a||1n;};
export function rationalKey(raw){
 let t=String(raw).trim().replace(/−/g,'-').replace('.',','),s=1n;if(t.startsWith('-')){s=-1n;t=t.slice(1);}
 let m=t.match(/^(?:(\d+) )?(\d+)\/(\d+)$/),a,b;
 if(m){b=BigInt(m[3]);if(!b)return null;a=BigInt(m[2])+BigInt(m[1]||0)*b;}
 else{m=t.match(/^(\d+)(?:,(\d*)(?:\((\d+)\))?)?$/);if(!m)return null;const f=m[2]||'',p=m[3]||'';b=10n**BigInt(f.length);a=BigInt(m[1])*b+BigInt(f||0);if(p){const q=10n**BigInt(p.length)-1n;a=a*q+BigInt(p);b*=q;}}
 a*=s;const d=gcd(a,b);return (a/d)+'/'+(b/d);
}
const equalAnswer=(a,b)=>{const x=rationalKey(a),y=rationalKey(b);return x&&y?x===y:String(a).trim()===String(b).trim();};
export function variants(q,rnd=Math.random){
 const ans=String(q.otvet),raw=ans.trim(),out=[];
 const push=v=>{v=String(v);if(!equalAnswer(v,raw)&&!out.some(x=>equalAnswer(v,x)))out.push(v);};
 if(['<','>','='].includes(raw)){['<','>','='].forEach(push);}
 else{
   const relation=raw.match(/^(.+?)\s*([<>=])\s*(.+)$/);if(relation&&rationalKey(relation[1])&&rationalKey(relation[3]))for(const sign of ['<','>','='])push(relation[1].trim()+' '+sign+' '+relation[3].trim());
   const m=raw.replace(/−/g,'-').match(/^(-?)(\d+)(?:,(\d+))?$/);
   if(m){const sign=m[1],whole=m[2],frac=m[3]||'';
     // Сдвиг запятой и изменение последней цифры – распространённые ошибки.
     const digits=whole+frac,scale=frac.length;
     const display=(x,s)=>{const d=x.padStart(s+1,'0');return sign+(s?d.slice(0,-s)+','+d.slice(-s):d);};
     push(display(digits,Math.max(0,scale-1)));push(display(digits,scale+1));
     push(display(String(BigInt(digits)+1n),scale));
   }
   const f=raw.match(/^([−-]?)(\d+)\/(\d+)$/);
   if(f){push(f[1]+f[3]+'/'+f[2]);push(f[1]+f[2]+'/'+String(BigInt(f[3])+1n));}
   const p=raw.match(/^([−-]?\d+),(\d*)\((\d+)\)$/);
   if(p){push(p[1]+','+p[2]+p[3]);push(p[1]+','+p[2]+'('+String(BigInt(p[3])+1n)+')');}
   for(const v of ['0','1','0,1','2','10','1/2','1/3'])if(out.length<2)push(v);
 }
 const a=[{t:raw,verno:true},...out.slice(0,2).map(t=>({t,verno:false}))];
 for(let i=a.length-1;i>0;i--){const j=Math.min(i,Math.floor(rnd()*(i+1)));[a[i],a[j]]=[a[j],a[i]];}return a;
}
export function displayAnswer(raw){
 const a=normalizeText(raw),m=a.match(/^([−-]?)(?:(\d+) )?(\d+)\/(\d+)$/);
 return m?'<span class="des-drob">'+escape(m[1]||'')+(m[2]?escape(m[2])+' ':'')+'<span class="des-fraction"><span>'+escape(m[3])+'</span><span class="des-sr">/</span><span>'+escape(m[4])+'</span></span></span>':escape(a);
}
export function razmerPole(r){
 if(!r)return {width:0,height:0};
 return {width:Math.max(1,...r.kletki.map(k=>k.x+1),...r.linii.flatMap(l=>[l.x1,l.x2])),height:Math.max(1,...r.kletki.map(k=>k.y+1),...r.linii.flatMap(l=>[l.y1,l.y2]))};
}
export function stolbikMarkup(r){
 const {width,height}=razmerPole(r);
 return '<div class="des-scroll"><div class="des-board" role="img" aria-label="Запись вычисления в клетках" style="--w:'+width+';--h:'+height+'">'+r.kletki.map(q=>'<span class="des-cell '+escape(q.vid)+'" style="grid-column:'+(q.x+1)+';grid-row:'+(q.y+1)+'">'+escape(q.t)+'</span>').join('')+r.linii.map(l=>{
   const horizontal=l.y1===l.y2,left=Math.min(l.x1,l.x2),top=Math.min(l.y1,l.y2),w=Math.abs(l.x2-l.x1),h=Math.abs(l.y2-l.y1);
   return '<span aria-hidden="true" class="des-line '+(horizontal?'horizontal':'vertical')+'" style="left:calc('+left+' * var(--cell));top:calc('+top+' * var(--cell));'+(horizontal?'width:calc('+w+' * var(--cell))':'height:calc('+h+' * var(--cell))')+'"></span>';
 }).join('')+'</div></div>';
}
const line=t=>'<p class="des-line-text">'+escape(polite(t))+'</p>';
export function renderResult(r,{board=true}={}){
 const steps=(r.shagi||[]).map(s=>'<li><b>'+escape(polite(s.chto||''))+'</b>'+((s.stroki||[]).map(line).join(''))+(s.poyasnenie?'<p class="hint">'+escape(polite(s.poyasnenie))+'</p>':'')+'</li>').join('');
 return '<p class="des-result">Ответ: '+displayAnswer(r.otvet)+'</p><ol class="des-shagi">'+steps+'</ol>'+(r.zapis?.length?'<p><b>Запись в тетрадь</b></p><div class="des-tetrad">'+r.zapis.map(line).join('')+'</div>':'')+(board&&r.stolbik?'<p><b>Запись столбиком</b></p>'+stolbikMarkup(r.stolbik)+'<details><summary>Пояснения к столбику</summary><ol class="des-shagi">'+r.stolbik.shagi.map(s=>'<li>'+escape(polite(s.poyasnenie))+'</li>').join('')+'</ol></details>':'')+(board&&r.stolbikPoyasnenie?'<p class="hint">'+escape(polite(r.stolbikPoyasnenie))+'</p>':'');
}
export function reshenieText(r){return (r.shagi||[]).map((s,i)=>(i+1)+'. '+polite(s.chto||'')+'\n'+(s.stroki||[]).map(polite).join('\n')+'\n'+polite(s.poyasnenie||'')).join('\n')+'\n'+(r.zapis||[]).map(polite).join('\n')+(r.stolbik?'\nЗапись столбиком:\n'+r.stolbik.shagi.map((s,i)=>(i+1)+'. '+polite(s.poyasnenie)).join('\n'):'')+(r.stolbikPoyasnenie?'\n'+polite(r.stolbikPoyasnenie):'')+'\nОтвет: '+normalizeText(r.otvet);}
function markup(){
 const topics=opt(Object.keys(VIDY),Object.values(VIDY)),level=opt([1,2,3],['Начальный','Средний','Посложнее']);
 const op=opt(['+','−','·',':','sravnit','okruglit','v-ob','iz-ob'],['Сложение +','Вычитание −','Умножение ·','Деление :','Сравнение','Округление','В обыкновенную дробь','В десятичную дробь']);
 const positions=[-3,-2,-1,0,1,2,3,4,5,6];
 return '<section class="sostav des-panel" aria-labelledby="de-title"><h2 id="de-title">Вычисление с объяснением</h2><form id="de-form" autocomplete="off"><div class="sostav-vybor des-vybor">'+select('op','Действие',op)+'<label>Первое число <input id="de-a" type="text" inputmode="decimal" maxlength="4300" value="3,45" required></label><label id="de-b-label">Второе число <input id="de-b" type="text" inputmode="decimal" maxlength="4300" value="1,8"></label>'+select('razryad','Округлить до разряда',opt(positions,['Тысячи','Сотни','Десятки','Единицы','Десятые','Сотые','Тысячные','Десятитысячные','Стотысячные','Миллионные']))+'<label id="de-precision-label">Знаков после запятой в столбике <input id="de-precision" type="number" min="0" max="20" value="8"></label></div></form><div id="de-result" class="sostav-otvet" aria-live="polite"><p>Считаем…</p></div><details class="des-input-help"><summary>Как вводить числа</summary><p>Запятая или точка допустимы. Период: 0,(3) или 1,2(45). Обыкновенную дробь вводите так: 3/4, смешанное число: 2 1/3. Минус: −2,5. Знаки в столбике не меняют точный ответ.</p></details><div class="sostav-knopki des-actions">'+button('copy','Скопировать решение')+'</div><p id="de-status" role="status" class="des-status"></p><textarea id="de-fallback" hidden readonly aria-label="Текст решения для копирования"></textarea></section>'
 +'<section class="sostav des-panel" aria-labelledby="de-tr-title"><h2 id="de-tr-title">Тренажёр</h2><div class="sostav-vybor des-vybor">'+select('tr-topic','Тема',topics)+select('tr-level','Сложность',level)+select('tr-count','Заданий',opt([5,10,15,20]))+'</div><p class="hint">Выберите ответ. После ошибки появится подсказка, после задания – разбор.</p><p id="tr-schet" role="status"></p><div id="tr-pole" class="des-tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty" class="sostav-knopki des-actions"></div><p id="tr-otvet" role="status"></p><div id="tr-itog" hidden></div><div id="tr-knopki" class="sostav-knopki des-actions"></div></section>'
 +'<section class="sostav des-panel" aria-labelledby="de-print-title"><h2 id="de-print-title">Соберите лист с примерами</h2><form id="de-print-form"><div class="sostav-vybor des-vybor">'+select('print-topic','Тема',topics)+select('print-level','Сложность',level)+select('print-count','Примеров',opt([6,9,12,16,20]))+'</div><div class="sostav-knopki des-actions">'+button('renew','Другие примеры')+'<button type="submit" class="btn primary">Скачать PDF</button></div></form><p id="de-print-status" role="status" class="des-status"></p><div id="de-preview" class="des-preview"></div></section>';
}
export async function pdfDesyatichnye(listy,title,deps={}){
 try{const [{listyPdf},{shrift}]=await Promise.all([deps.pdf||import('./engine/list-pdf.js'),deps.font||import('./engine/holst.js')]);return await listyPdf(listy,await Promise.all([shrift('Regular'),shrift('Bold')]),title);}
 catch(first){try{const [{PDFDocument},{holst}]=await Promise.all([deps.pdfLib||import('../vendor/pdf-lib.esm.min.js'),deps.canvas||deps.font||import('./engine/holst.js')]);const doc=await PDFDocument.create(),k=72/25.4;doc.setTitle(title);for(const list of listy){const canvas=await holst(list,{okno:[0,0,210,297],k:200/25.4,vid:q=>({vnutri:q.c||'#222222'}),fon:'#fff'});try{const png=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Не удалось сохранить изображение.')),'image/png'));const image=await doc.embedPng(await png.arrayBuffer());doc.addPage([210*k,297*k]).drawImage(image,{x:0,y:0,width:210*k,height:297*k});}finally{canvas.width=canvas.height=1;}}return doc.save();}catch(e){throw new Error('Не удалось собрать PDF. '+(e.message||first.message));}}
}
export async function initDesyatichnye(root,deps={}){
 if(!root||root.dataset.desInit)return;root.dataset.desInit='1';root.classList.add('ym-hide-content','ym-disable-keys');root.innerHTML=markup();
 let started=false;const nachali=()=>{if(started)return;started=true;if(deps.goal){deps.goal('play',{igra:'desyatichnye'});return;}import('./stats.js').then(({goal})=>goal('play',{igra:'desyatichnye'})).catch(()=>{});};
 root.addEventListener('input',nachali);root.addEventListener('change',nachali);root.addEventListener('click',e=>{if(e.target.closest('button'))nachali();});
 const $=id=>root.querySelector('#de-'+id),status=t=>{$('status').textContent=t;},printStatus=t=>{$('print-status').textContent=t;};
 let engine,listEngine,vSvg,calc=null,copyText='',printSeed=seed(),printed=null,printRun=0,errorsToPrint=null;
 const getList=async()=>listEngine||(listEngine=deps.listEngine||await import('./engine/desyatichnye-list.js'));
 const configure=()=>{const op=$('op').value;$('b-label').hidden=!['+','−','·',':','sravnit'].includes(op);$('b').required=!$('b-label').hidden;
   $('razryad').parentElement.hidden=op!=='okruglit';$('precision-label').hidden=op!==':';$('a').inputMode=op==='iz-ob'?'text':'decimal';$('a').parentElement.firstChild.nodeValue=op==='iz-ob'?'Обыкновенная дробь ':'Первое число ';};
 function calculate(){
   try{const a=$('a').value,b=$('b').value,op=$('op').value,znakov=Number($('precision').value);
     if(op===':'&&(!Number.isInteger(znakov)||znakov<0||znakov>20||$('precision').value===''))throw Error('Укажите целое число знаков от 0 до 20.');
     let r;if(op==='okruglit')r=engine.okruglit(a,Number($('razryad').value));else if(op==='v-ob')r=engine.vObyknovennuyu(a);else if(op==='iz-ob')r=engine.izObyknovennoy(a);else if(op==='sravnit')r=engine.sravnit(a,b);else r=engine.reshit(a,op,b,{znakov:op===':'?znakov:12});
     calc=r;copyText=reshenieText(r);let extra='';
     if(r.stolbik&&op===':'&&r.stolbik.ostatok!=='0')extra='<p class="hint">В столбике показано ограниченное число знаков без округления. Точный ответ записан отдельно, с периодом, если он есть.</p>';
     else if(!r.stolbik&&!r.stolbikPoyasnenie&&['+','−','·',':'].includes(op))extra='<p class="hint">Для этой записи столбик не показан: отрицательные или периодические числа требуют другого способа. Выше приведено точное решение.</p>';
     $('result').innerHTML=renderResult(r)+extra;$('copy').disabled=false;$('fallback').hidden=true;status('');
   }catch(e){calc=null;status('');$('result').textContent=polite(e.message);$('copy').disabled=true;}
 }
 try{engine=deps.engine||await import('./engine/desyatichnye.js');}catch{$('result').textContent='Не удалось загрузить вычисления. Обновите страницу.';root.dataset.gotovo='1';return;}
 $('razryad').value='2';configure();calculate();$('form').addEventListener('input',()=>{configure();calculate();});$('form').addEventListener('change',()=>{configure();calculate();});$('form').addEventListener('submit',e=>e.preventDefault());
 $('copy').onclick=async()=>{if(!calc)return;try{await navigator.clipboard.writeText(copyText);status('Решение скопировано.');}catch{const t=$('fallback');t.hidden=false;t.value=copyText;t.focus();t.select();status('Выделен текст решения. Скопируйте его.');}};
 const config=(p,skolko,posev)=>({vid:$(p+'-topic').value,uroven:Number($(p+'-level').value),skolko,posev});
 $('tr-topic').value='smeshannye';$('tr-level').value='1';$('tr-count').value='10';
 $('print-topic').value='smeshannye';$('print-level').value='1';$('print-count').value='12';
 async function preview(){
   const id=++printRun;printed=null;printStatus('Готовим листы…');
   try{
     const l=await getList();vSvg=vSvg||deps.vSvg||(await import('./engine/list.js')).vSvg;
     let pages,title;
     if(errorsToPrint){pages=l.listyDesyatichnye(errorsToPrint);title='Мои ошибки';}
     else{pages=l.listyDesyatichnye(config('print',Number($('print-count').value),printSeed));title='Десятичные дроби';}
     if(id!==printRun)return;pages=pages.map(p=>[...p,{t:'книжкой.рф',x:190,y:289.6,size:3.4,c:'#777777'}]);printed={pages,title};$('preview').innerHTML=pages.slice(0,2).map((a,i)=>'<svg viewBox="0 0 210 297" role="img" aria-label="Лист '+(i+1)+'">'+vSvg(a)+'</svg>').join('');printStatus(title+'. Листов: '+pages.length+(pages.length>2?'. Здесь первые два.':'.'));
   }catch(e){if(id===printRun)printStatus('Не удалось собрать листы. '+polite(e.message));}
 }
 $('print-form').addEventListener('change',()=>{errorsToPrint=null;preview();});$('renew').onclick=()=>{errorsToPrint=null;printSeed=seed();preview();};
 $('print-form').addEventListener('submit',async e=>{e.preventDefault();if(!printed){printStatus('Дождитесь предпросмотра.');return;}const btn=$('print-form').querySelector('[type=submit]'),q=printed;btn.disabled=true;try{const {savePdf}=await(deps.save||import('./save-pdf.js'));await savePdf(await pdfDesyatichnye(q.pages,q.title,deps),q.title+'.pdf',$('print-form'));printStatus('PDF подготовлен.');}catch{printStatus('Не получилось собрать PDF. Попробуйте ещё раз.');}finally{btn.disabled=false;}});
 preview();
 try{
   const [l,{trenazher}]=await Promise.all([getList(),deps.trainer||import('./engine/trenazher.js')]);
   const taskText=q=>polite(q.uslovie||[q.a,q.znak,q.b].filter(Boolean).join(' '));
   const makeHint=q=>{const t=q.reshenie?.shagi?.[0]?.poyasnenie||q.reshenie?.shagi?.[0]?.chto||'Проверьте разряды и положение запятой.';return polite(t);};
   const next=trenazher({vzyat:()=>(l.primeryDesyatichnye||engine.primeryDesyatichnye)(config('tr',Number($('tr-count').value),seed())),shag:({q,k})=>k?null:{pole:'<p class="des-task">'+escape(taskText(q))+'</p>',vopros:'Выберите верный ответ.',v:variants(q).map(a=>({t:displayAnswer(a.t),verno:a.verno,h:makeHint(q)}))},karta:q=>renderResult(q.reshenie),imya:q=>escape(taskText(q))+' = '+displayAnswer(q.otvet),list:q=>{errorsToPrint=q;preview();$('print-form').scrollIntoView({block:'start'});}});
   for(const id of ['tr-topic','tr-level','tr-count'])$(id).onchange=()=>{try{next();}catch(e){root.querySelector('#tr-otvet').textContent=polite(e.message);}};
 }catch(e){root.querySelector('#tr-otvet').textContent='Не удалось загрузить тренажёр. '+polite(e.message);}
 root.dataset.gotovo='1';
}
if(typeof document!=='undefined'){const mount=()=>{const root=document.getElementById('desyatichnye');if(root)initDesyatichnye(root);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();}

