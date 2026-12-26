// site/js/sklonenie-stranica.js. Оболочка: <div id="sklonenie"></div>.
// Подключить css/sklonenie.css и локальные движки engine/sklonenie-sush.js,
// engine/sklonenie-list.js, engine/list.js, engine/trenazher.js и PDF-слой.
// Не записывает ничего в localStorage, не передаёт введённые слова в аналитику.
const escape=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opt=(a,b=a)=>a.map((v,i)=>'<option value="'+escape(v)+'">'+escape(b[i])+'</option>').join('');
const select=(id,label,opts)=>'<label>'+label+' <select id="sk-'+id+'">'+opts+'</select></label>';
const button=(id,t,p=false)=>'<button type="button" class="btn'+(p?' primary':'')+'" id="sk-'+id+'">'+t+'</button>';
const seed=()=>Math.floor(Math.random()*1000000000);
const polite=t=>String(t??'').replace(new RegExp(String.fromCharCode(0x2014),'g'),'–').replace(/(Определи|определи|Проверь|проверь|Подставь|подставь|Поставь|поставь|Найди|найди|Вставь|вставь|Запиши|запиши|Выбери|выбери|Укажи|укажи|Введи|введи|Просклоняй|просклоняй|Вспомни|вспомни|Сравни|сравни)(?=[\s,.!?;:]|$)/g,v=>v+'те');
const asText=v=>Array.isArray(v)?v.join(', '):String(v??'');
const sklLabel=v=>['1','2','3'].includes(String(v))?String(v)+'-е склонение':String(v??'');
export function formMarkup(form,ending){
 if(form===null||form===undefined||form==='')return '<span class="skl-muted">нет формы</span>';
 const f=String(form);
 if(ending===null||ending===undefined)return escape(f);
 if(typeof ending==='object'&&!Array.isArray(ending)){
   if(ending.otsutstvuet||ending.net)return escape(f)+' <span class="skl-muted">(нет окончания)</span>';
   ending=ending.okonchanie??ending.t??ending.ending;
 }
 if(ending==='нет'||ending===String.fromCharCode(0x2014)||ending==='–')return escape(f)+' <span class="skl-muted">(нет окончания)</span>';
 if(ending===0||ending===''||ending==='0'||ending==='∅')return escape(f)+'<span class="skl-ok zero" aria-label="нулевое окончание">□</span>';
 if(typeof ending==='string'&&f.endsWith(ending))return escape(f.slice(0,-ending.length))+'<span class="skl-ok" aria-label="окончание '+escape(ending)+'">'+escape(ending)+'</span>';
 // Не угадываем окончание, если словарь его не разметил.
 return escape(f);
}
function forms(record,number,i){
 const base=record[number]?.[i],alt=record[number==='ed'?'variantyEd':'variantyMn']?.[i];
 const words=Array.isArray(alt)&&alt.length?[base,...alt]:[base];
 const endings=record[number==='ed'?'okonchaniyaEd':'okonchaniyaMn']?.[i];
 return [...new Set(words.filter(v=>v!==null&&v!==undefined&&v!==''))].map((w,j)=>{
   let e=Array.isArray(endings)?endings[j]:w===base?endings:undefined;
   if(record.sklonenie==='несклоняемое')e='нет';
   // Две равноправные формы творительного ед. ч. на -ой/-ою, -ей/-ею, -ёй/-ёю.
   if(e===undefined&&number==='ed'&&i===4&&typeof endings==='string'&&/^[оеё]й$/.test(endings)&&typeof base==='string'&&base.endsWith(endings)&&w===base.slice(0,-1)+'ю')e=endings[0]+'ю';
   if(e===undefined&&typeof endings==='string'&&endings&&w.endsWith(endings))e=endings;
   if(e===undefined&&number==='mn'&&!record.predpolozhenie&&record.sklonenie!=='особое'){
     const nom=record.variantyMn?.[0]||[],gen=record.variantyMn?.[1]||[];
     const suffixes=[['ы','и','а','я','е'],['ов','ев','ёв','ей'],['ам','ям'],record.odush?['ов','ев','ёв','ей']:['ы','и','а','я','е'],['ами','ями','ми'],['ах','ях']][i];
     const candidate=suffixes.find(x=>w.endsWith(x));
     // Родительный мн. числа: у альтернативы может быть нулевое окончание.
     e=(i===1||i===3&&record.odush)&&!candidate?'':candidate;
     if(i===1&&candidate&&endings===''&&nom.some(n=>n.slice(0,-1).endsWith(candidate)))e='';
   }
   return formMarkup(w,e);
 }).join(' / ')||(record.predpolozhenie?'<span class="skl-muted">проверьте по словарю</span>':formMarkup(null));
}
export function renderSklonenie(record,padezhi,pomoshchniki){
 const info=[record.rod?record.rod+' род':null,typeof record.odush==='boolean'?(record.odush?'одушевлённое':'неодушевлённое'):null,sklLabel(record.sklonenie)].filter(Boolean).join(', ');
 const rows=padezhi.map((p,i)=>'<tr><th scope="row">'+escape(p.nazvanie)+'<span class="skl-muted">'+escape(asText(p.voprosy))+'</span></th><td>'+forms(record,'ed',i)+'</td><td>'+forms(record,'mn',i)+'</td></tr>').join('');
 const steps=Array.isArray(record.shagi)&&record.shagi.length?'<ol class="skl-steps">'+record.shagi.map(s=>'<li>'+(typeof s==='object'&&s.chto?'<b>'+escape(polite(s.chto))+': </b>':'')+escape(polite(typeof s==='string'?s:s.poyasnenie??s.tekst??''))+'</li>').join('')+'</ol>':'';
 return '<div class="skl-record"><p class="skl-name">Начальная форма: <b>'+escape(record.nachalnaya)+'</b></p><p>'+escape(info)+'</p><div class="skl-table-wrap"><table class="skl-table sheets kto-chto"><thead><tr><th scope="col">Падеж</th><th scope="col">Ед. число</th><th scope="col">Мн. число</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+(record.primechanie?'<p class="hint">'+escape(polite(record.primechanie))+'</p>':'')+steps+helperMarkup(record,pomoshchniki)+'</div>';
}
export function helperMarkup(record,pomoshchniki){
 if(!['1','2','3'].includes(String(record.sklonenie)))return '<p class="hint">Это не одно из трёх обычных склонений. Подбирайте форму по словарю, а не по таблице окончаний.</p>';
 if(record.predpolozhenie)return '<p class="hint">Сначала проверьте начальную форму и склонение по словарю.</p>';
 if(Object.prototype.hasOwnProperty.call(record,'pomoshchnik')&&record.pomoshchnik===null)return '<p class="hint">У слова особые окончания. Обычный способ проверки словом-помощником здесь не подходит.</p>';
 const q=record.pomoshchnik??pomoshchniki?.[record.sklonenie]??(Array.isArray(pomoshchniki)?pomoshchniki[Number(record.sklonenie)-1]:null);
 let name;if(typeof q==='string')name=q;else if(q){name=q.slovo??q.nachalnaya??q.nazvanie??q.imya;}
 return '<p class="hint">Слово-помощник: <b>'+escape(name||({'1':'земля','2':'стол','3':'степь'}[record.sklonenie]))+'</b>. Для проверки безударного Е или И в единственном числе поставьте слово-помощник в тот же падеж. Учитывайте исключения.</p>'+(Array.isArray(q?.ed)?'<p class="hint">Формы помощника (И., Р., Д., В., Т., П.): '+escape(q.ed.join(', '))+'.</p>':'')+'';
}
const typeLabels={sklonenie:'Определите склонение',okonchanie:'Вставьте Е или И',prosklonyay:'Просклоняйте слово'};
function markup(){
 return '<section class="sostav skl-panel" aria-label="Просклонять слово"><form id="sk-form" autocomplete="off"><label>Имя существительное <input id="sk-word" class="ym-hide-content" type="text" maxlength="80" autocomplete="off" autocapitalize="none" value="книга" required></label></form><p class="hint">Можно ввести слово в любом падеже.</p><p id="sk-status" role="status" class="skl-status"></p><div id="sk-result" class="sostav-otvet" aria-live="polite"></div></section>'
 +'<section class="sostav skl-panel" aria-labelledby="sk-tr-title"><h2 id="sk-tr-title">Тренажёр</h2><div class="skl-vybor">'+select('tr-type','Что тренируем',opt(['sklonenie','okonchanie'],[typeLabels.sklonenie,typeLabels.okonchanie]))+select('tr-count','Заданий',opt([5,10,15,20]))+'</div><p id="tr-schet" role="status"></p><div id="tr-pole" class="skl-tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty" class="skl-actions"></div><p id="tr-otvet" role="status"></p><div id="tr-itog" hidden></div><div id="tr-knopki" class="skl-actions"></div><p class="hint"><span class="klav">Выбирайте ответ клавишами Tab и Enter.</span></p></section>'
 +'<section class="sostav skl-panel" aria-labelledby="sk-print-title"><h2 id="sk-print-title">Свои листы</h2><form id="sk-print-form"><div class="skl-vybor">'+select('print-kind','Что напечатать',opt(['okonchaniya','pamyatka','padezhi','pomoshchniki','uprazhneniya'],['Таблица окончаний','Памятка: как определить склонение','Таблица падежей','Слова-помощники','Упражнения']))+select('print-type','Вид упражнения',opt(Object.keys(typeLabels),Object.values(typeLabels)))+select('print-count','Заданий',opt([6,9,12,18]))+'</div><div class="skl-actions">'+button('renew','Другие задания')+'<button type="submit" class="btn primary">Скачать PDF</button></div></form><p id="sk-print-status" role="status" class="skl-status"></p><div id="sk-preview" class="skl-preview"></div></section>';
}
export async function pdfSklonenie(listy,title,deps={}){
 try{const [{listyPdf},{shrift}]=await Promise.all([deps.pdf||import('./engine/list-pdf.js'),deps.font||import('./engine/holst.js')]);return await listyPdf(listy,await Promise.all([shrift('Regular'),shrift('Bold')]),title);}
 catch(first){try{const [{PDFDocument},{holst}]=await Promise.all([deps.pdfLib||import('../vendor/pdf-lib.esm.min.js'),deps.canvas||deps.font||import('./engine/holst.js')]);const doc=await PDFDocument.create(),k=72/25.4;doc.setTitle(title);for(const list of listy){const canvas=await holst(list,{okno:[0,0,210,297],k:200/25.4,vid:q=>({vnutri:q.c||'#222222'}),fon:'#fff'});try{const png=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Не удалось сохранить изображение.')),'image/png'));const image=await doc.embedPng(await png.arrayBuffer());doc.addPage([210*k,297*k]).drawImage(image,{x:0,y:0,width:210*k,height:297*k});}finally{canvas.width=canvas.height=1;}}return doc.save();}catch(e){throw new Error('Не удалось собрать PDF. '+(e.message||first.message));}}
}
export async function initSklonenie(root,deps={}){
 if(!root||root.dataset.sklInit)return;root.dataset.sklInit='1';root.classList.add('ym-hide-content');root.innerHTML=markup();
 const $=id=>root.querySelector('#sk-'+id),status=t=>{$('status').textContent=t;},printStatus=t=>{$('print-status').textContent=t;};
 let engine,listEngine,vSvg,printSeed=seed(),printed=null,printRun=0;
 const getList=async()=>listEngine||(listEngine=deps.listEngine||await import('./engine/sklonenie-list.js'));
 // Пример хранится отдельно. Полный словарь не загружается при открытии страницы.
 const example={nachalnaya:'книга',rod:'женский',odush:false,sklonenie:'1',ed:['книга','книги','книге','книгу','книгой','книге'],mn:['книги','книг','книгам','книги','книгами','книгах'],variantyEd:[['книга'],['книги'],['книге'],['книгу'],['книгой','книгою'],['книге']],variantyMn:[['книги'],['книг'],['книгам'],['книги'],['книгами'],['книгах']],okonchaniyaEd:['а','и','е','у','ой','е'],okonchaniyaMn:['и','','ам','и','ами','ах'],pomoshchnik:{slovo:'стена',ed:['стена','стены','стене','стену','стеной','стене']},shagi:[{chto:'Начальная форма',tekst:'Книга.'},{chto:'Род',tekst:'Женский: она, моя.'},{chto:'Окончание',tekst:'-а.'},{chto:'Склонение',tekst:'Первое.'}]};
 const sampleCases=[['Именительный','кто? что?'],['Родительный','кого? чего?'],['Дательный','кому? чему?'],['Винительный','кого? что?'],['Творительный','кем? чем?'],['Предложный','о ком? о чём?']].map(([nazvanie,voprosy])=>({nazvanie,voprosy}));
 $('result').innerHTML=renderSklonenie(example,sampleCases);
 let pending=null,version=0;
 function load(){if(engine)return Promise.resolve(engine);if(!pending)pending=Promise.resolve(deps.engine||import('./engine/sklonenie-sush.js')).then(x=>engine=x).catch(e=>{pending=null;throw e;});return pending;}
 async function calculate(){const current=++version;try{
   const word=$('word').value.trim();if(!word){status('Введите имя существительное.');$('result').innerHTML='';return;}
   if(!engine){status('Загружаем словарь…');await load();if(current!==version)return;}
   const q=engine.sklonit(word);
   if(!q.varianty?.length){status(polite(q.preduprezhdenie??q.primechanie??q.soobshchenie??'Слово не найдено в словарике. Проверьте написание или попробуйте начальную форму.'));$('result').innerHTML='';return;}
   status(q.status==='ambiguous'?'Возможны разные разборы. Выберите нужное слово по смыслу.':q.status==='unknown'||q.status==='predpolozhenie'?polite(q.preduprezhdenie??q.soobshchenie??q.primechanie):polite(q.soobshchenie??q.preduprezhdenie??''));
   $('result').innerHTML=q.varianty.map(r=>renderSklonenie(r,engine.PADEZHI,engine.POMOSHCHNIKI)).join('');
 }catch(e){if(current===version){status(polite(e.message));$('result').innerHTML='';}}}
 $('word').addEventListener('focus',()=>{load().catch(()=>{});},{passive:true});$('word').addEventListener('input',calculate);$('form').addEventListener('submit',e=>{e.preventDefault();calculate();});
  $('tr-count').value='10';$('print-count').value='12';$('print-kind').value='uprazhneniya';
 root.dataset.gotovo='1';
 const printTitles={okonchaniya:'Таблица окончаний',pamyatka:'Как определить склонение',padezhi:'Таблица падежей',pomoshchniki:'Слова-помощники',uprazhneniya:'Упражнения на склонение'};
 async function preview(){
   const id=++printRun;printed=null;$('preview').innerHTML='';printStatus('Готовим листы…');
   const kind=$('print-kind').value,ex=kind==='uprazhneniya';$('print-type').parentElement.hidden=!ex;$('print-count').parentElement.hidden=!ex;$('renew').hidden=!ex;
   try{const l=await getList();vSvg=vSvg||deps.vSvg||(await import('./engine/list.js')).vSvg;
     const qr=ex?l.listySklonenie({vid:kind,tip:$('print-type').value,kolichestvo:Number($('print-count').value),nomer:printSeed+1,otvety:true}):l.listySklonenie(kind);
     const q=qr.map(parts=>[...parts,{t:'книжкой.рф',x:189,y:290,size:3.5,c:'#555555'}]);
     if(id!==printRun)return;printed={pages:q,title:printTitles[kind]};$('preview').innerHTML=q.slice(0,2).map((a,i)=>'<svg viewBox="0 0 210 297" role="img" aria-label="Лист '+(i+1)+'">'+vSvg(a)+'</svg>').join('');printStatus('Листов: '+q.length+(q.length>2?'. Здесь первые два.':'.'));
   }catch(e){if(id===printRun)printStatus('Не удалось собрать листы. '+polite(e.message));}
 }
 $('print-form').addEventListener('change',preview);$('renew').onclick=()=>{printSeed=seed();preview();};
 $('print-form').addEventListener('submit',async e=>{e.preventDefault();if(!printed){printStatus('Дождитесь предпросмотра.');return;}const btn=$('print-form').querySelector('[type=submit]'),q=printed;btn.disabled=true;try{const {savePdf}=await(deps.save||import('./save-pdf.js'));await savePdf(await pdfSklonenie(q.pages,q.title,deps),q.title+'.pdf',$('print-form'));printStatus('PDF подготовлен.');}catch{printStatus('Не получилось собрать PDF. Попробуйте ещё раз.');}finally{btn.disabled=false;}});
 preview();
 try{
   const [l,{trenazher}]=await Promise.all([getList(),deps.trainer||import('./engine/trenazher.js')]);
   const vzyat=()=>{const tip=$('tr-type').value,n=Number($('tr-count').value),bank=l.ZADACHI_SKLONENIE?.[tip];if(Array.isArray(bank)&&bank.length>=n){const a=bank.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,n);}const start=seed()+1;return Array.from({length:n},(_,i)=>l.zadachaSklonenie({tip,nomer:start+i}));};
   const taskText=q=>polite(q.uslovie??q.zadanie??q.slovo);
   const answer=q=>String(q.otvet);
   const newRound=trenazher({vzyat,shag:({q,k})=>k?null:{pole:'<p class="skl-task">'+escape(taskText(q))+'</p>',vopros:q.tip==='okonchanie'?'Какая буква пропущена?':'Какое склонение?',v:(q.varianty||(q.tip==='okonchanie'?['е','и']:['1','2','3'])).map(v=>({t:q.tip==='okonchanie'?v.toUpperCase():v+'-е',verno:v.toLowerCase()===answer(q).toLowerCase(),h:polite(q.poyasnenie??q.podskazka??'Поставьте существительное в начальную форму и определите его род.')}))},karta:q=>'<p><b>Ответ:</b> '+escape(answer(q))+'</p><p>'+escape(polite(q.poyasnenie??q.podskazka))+'</p>',imya:q=>escape(taskText(q))+' – '+escape(answer(q))});
   for(const id of ['tr-type','tr-count'])$(id).onchange=()=>{try{newRound();}catch(e){root.querySelector('#tr-otvet').textContent=polite(e.message);}};
 }catch(e){root.querySelector('#tr-otvet').textContent='Не удалось загрузить тренажёр. '+polite(e.message);}
}
if(typeof document!=='undefined'){const mount=()=>{const root=document.getElementById('sklonenie');if(root)initSklonenie(root);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();}

