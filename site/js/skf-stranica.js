import {adult,clearance,child,history,EXAMPLE,SAMPLE,CATEGORIES,A_CATS,RISKS,UNIT} from './engine/skf.js';
import {gotovo} from './engine/zadachka.js';
import {esc} from './engine/schet.js';
const $=id=>document.getElementById('sf-'+id),v=id=>$(id).value;
const opt=()=>Object.fromEntries(['sex','age','cr','unit','cys','acr','acrUnit'].map(k=>[k,v(k)]));
const fmt=(n,k=1)=>n.toLocaleString('ru-RU',{maximumFractionDigits:k,minimumFractionDigits:k}).replace(/-/g,'−');
const approx=(n,u=UNIT)=>'≈ '+fmt(n)+' '+u;
const dateText=s=>s.split('-').reverse().join('.');
const ageWord=n=>{n=Number(n);const m=n%100,k=n%10;return n+' '+(m>=11&&m<=14?'лет':k===1?'год':k>=2&&k<=4?'года':'лет');};
const conv=x=>'<p>Креатинин: '+esc(approx(x.mg,'мг/дл'))+'; '+esc(approx(x.umol,'мкмоль/л'))+'</p>';
const bad='При беременности, остром ухудшении функции почек, быстро меняющемся креатинине или диализе эти формулы не подходят. Обратитесь к врачу, при остром ухудшении – срочно.';
const line=(label,x)=>'<p><b>'+esc(label)+'</b> '+esc(x)+'</p>';
function update(){
 try{if(v('condition')!=='stable')throw Error(bad);const a=adult(opt());
 let h='<p class="sk-itogo">Расчётная СКФ '+esc(approx(a.gfr))+'</p>'+conv(a.cr)+line('Категория по результату:',CATEGORIES[a.g][0]+' – '+CATEGORIES[a.g][2]);
 h+=line('Формула 2009 года без прежнего расового множителя:',approx(a.old));
 if(a.combined!==null)h+=line('По креатинину и цистатину С, 2021:',approx(a.combined)+'; '+CATEGORIES[a.combinedCat][0]);
 if(a.a!==null){h+=line('Категория альбуминурии:',A_CATS[a.a][0]+' – '+A_CATS[a.a][3])+line('Клетка таблицы (креатинин, 2021):',CATEGORIES[a.g][0]+' / '+A_CATS[a.a][0]+'; '+a.risk.toLowerCase()+' риск при подтверждённой ХБП.');if(a.combined!==null)h+=line('Клетка по двум маркерам:',CATEGORIES[a.combinedCat][0]+' / '+A_CATS[a.a][0]+'; '+RISKS[a.combinedCat][a.a].toLowerCase()+' риск при подтверждённой ХБП.');}
 h+='<p>Это оценка, а не диагноз. Категорию определяем по неокруглённому числу.</p>';
 if(a.g===5||a.combinedCat===5)h+='<p>Если такой результат новый или неожиданно низкий, обратитесь за медицинской оценкой сегодня. Не откладывайте её на три месяца.</p>';
 else if(a.g>=2||a.combinedCat>=2||a.a>0)h+='<p>Покажите результат врачу. Не ждите три месяца, если состояние ухудшается.</p>';
 if(a.age<=25)h+='<p>В возрасте 18–25 лет врач может также использовать формулу для молодых пациентов.</p>';
 $('result').innerHTML=h;
 }catch(e){$('result').textContent=e.message;}
 try{if(v('condition')!=='stable')throw Error(bad);const a=clearance({...opt(),weight:v('weight')});
 $('cg-result').innerHTML='<p class="sk-itogo">Расчётный клиренс '+esc(approx(a.value,'мл/мин'))+'</p>'+pText('Использован введённый вес. Это не СКФ, приведённая к площади тела 1,73 м². Врач решает, подходит ли формула и какой вес использовать.')+(a.limited?pText('Возраст старше диапазона 18–92 лет исходного исследования; точность ограничена.'):'');
 }catch(e){$('cg-result').textContent=e.message;}
 try{if(v('child-condition')!=='stable')throw Error(bad);const a=child(Object.fromEntries(['age','height','cr','unit'].map(k=>[k,v('ch-'+k)])));$('child-result').innerHTML='<p class="sk-itogo">Расчётная СКФ '+esc(approx(a.value))+'</p>'+conv(a.cr)+pText('Формула Шварца 2009 года. Оценку ребёнка должен выполнить педиатр или детский нефролог; взрослую таблицу рисков не применяем.');}
 catch(e){$('child-result').textContent=e.message;}
}
const pText=t=>'<p>'+esc(t)+'</p>';
const KEY='skf-history-v1';let rows=SAMPLE.map(x=>({...x})),cached=null;
try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(x&&Array.isArray(x.rows)&&x.rows.length<=10){history(x.sex,x.rows);$('sex').value=x.sex;rows=x.rows;}}catch{}
function draw(){ $('rows').replaceChildren();
 rows.forEach((r,i)=>{const box=document.createElement('fieldset');box.className='skf-row';box.innerHTML='<legend>Анализ '+(i+1)+'</legend><div class="skf-two"><label>Дата<input data-k="date" type="date"></label><label>Возраст на дату анализа<input data-k="age" inputmode="numeric"></label><label>Креатинин<input data-k="cr" inputmode="decimal"></label><label>Единицы<select data-k="unit"><option value="umol">мкмоль/л</option><option value="mg">мг/дл</option></select></label></div><button class="btn" type="button" data-remove="'+i+'">Удалить анализ</button>';for(const el of box.querySelectorAll('[data-k]')){const k=el.dataset.k;el.value=r[k];el.addEventListener('input',()=>{rows[i][k]=el.value;renderHistory();});}$('rows').append(box);});$('add').disabled=rows.length>=10;renderHistory();}
function renderHistory(){try{if(v('condition')!=='stable')throw Error(bad);const h=history(v('sex'),rows);cached=h;
 $('history-result').innerHTML=h.sorted.map(r=>line(dateText(r.date)+':',approx(r.gfr)+'; '+CATEGORIES[r.g][0])).join('')+(h.change===null?pText('Добавьте минимум два анализа.'):line('Изменение за '+h.elapsed+' дн.:',approx(h.change))+(h.annual===null?pText('Период меньше 90 дней. Годовой темп не рассчитывается.'):line('Пересчёт изменения на год:',approx(h.annual)+' за год. Это не прогноз.')));
 const pts=h.sorted;if(pts.length){const min=Math.min(90,...pts.map(x=>x.gfr)),max=Math.max(90,...pts.map(x=>x.gfr)),lo=Math.max(0,Math.floor(min/10)*10-10),hi=Math.ceil(max/10)*10+10,from=pts[0].day,to=pts[pts.length-1].day,dx=to-from;
 const X=x=>38+(dx?(x-from)/dx*250:125),Y=y=>180-(y-lo)/(hi-lo)*150;
 $('graph').innerHTML='<svg viewBox="0 0 330 215" role="img" aria-label="Динамика расчётной СКФ"><path d="M38 20V180H288" fill="none" stroke="currentColor"/>'+[0,.25,.5,.75,1].map(t=>{const y=180-150*t;return '<path d="M38 '+y+'H288" stroke="#ddd"/><text x="32" y="'+(y+3)+'" font-size="10" text-anchor="end">'+esc(fmt(lo+(hi-lo)*t,0))+'</text>';}).join('')+'<polyline stroke="#316e99" stroke-width="2" fill="none" points="'+pts.map(x=>X(x.day)+','+Y(x.gfr)).join(' ')+'"/>'+pts.map(x=>'<circle cx="'+X(x.day)+'" cy="'+Y(x.gfr)+'" r="4" fill="#316e99"/>').join('')+'<text x="38" y="202" font-size="11">'+esc(dateText(pts[0].date))+'</text>'+(pts.length>1?'<text x="288" y="202" text-anchor="end" font-size="11">'+esc(dateText(pts[pts.length-1].date))+'</text>':'')+'</svg>';}else $('graph').textContent='';
 $('save').disabled=false;$('pdf').disabled=!h.sorted.length;
 }catch(e){cached=null;$('history-result').textContent=e.message;$('graph').textContent='';$('save').disabled=$('pdf').disabled=true;}}
$('rows').onclick=e=>{const b=e.target.closest('[data-remove]');if(b){rows.splice(Number(b.dataset.remove),1);draw();}};
$('add').onclick=()=>{if(rows.length<10){rows.push({date:'',age:v('age'),cr:v('cr'),unit:v('unit')});draw();}};
$('new').onclick=()=>{rows=[];draw();$('status').textContent='Экран очищен. Сохранённая копия не изменена.';};
$('save').onclick=()=>{try{if(!cached)throw Error();localStorage.setItem(KEY,JSON.stringify({sex:v('sex'),rows}));$('status').textContent='Записи сохранены в этом браузере.';}catch{$('status').textContent='Не удалось сохранить записи.';}};
$('clear').onclick=()=>{try{localStorage.removeItem(KEY);$('status').textContent='Сохранённая копия удалена.';}catch{$('status').textContent='Не удалось удалить копию.';}};
$('pdf').onclick=async()=>{if(!cached||!cached.sorted.length)return;const h=cached,sex=v('sex'),btn=$('pdf'),content=[sex==='f'?'Женщина':'Мужчина','Расчётная СКФ по формуле 2021 года, мл/мин/1,73 м².',...h.sorted.map(r=>dateText(r.date)+'; '+ageWord(r.age)+'; креатинин '+r.cr+' '+(r.unit==='mg'?'мг/дл':'мкмоль/л')+'; СКФ '+approx(r.gfr)+'; '+CATEGORIES[r.g][0]),...(h.change===null?[]:['Изменение за '+h.elapsed+' дн.: '+approx(h.change)]),...(h.annual===null?[]:['Пересчёт изменения на год: '+approx(h.annual)+'. Не прогноз.']),'Справочный расчёт. Покажите результаты врачу.'];btn.disabled=true;$('status').textContent='Собираем PDF…';
 try{const [{listyPdf},{savePdf},{shirina}]=await Promise.all([import('./engine/list-pdf.js'),import('./save-pdf.js'),import('./engine/shirina.js')]);const fonts=await Promise.all(['PTSans-Regular.ttf','PTSans-Bold.ttf'].map(async n=>{const r=await fetch(new URL('../fonts/'+n,import.meta.url));if(!r.ok)throw Error();return new Uint8Array(await r.arrayBuffer());}));const title={t:'Дневник анализов для врача',x:105,y:18,size:7,zhirno:true};let pages=[],list=[title],y=34;
 function append(s){let line='';const flush=()=>{if(!line)return;if(y>274){pages.push(list);list=[title];y=34;}list.push({t:line,x:14,y,size:4.6,sleva:true});y+=7;line='';};for(const word of s.split(/\s+/)){if(line&&shirina(line+' '+word,4.6,false)>168)flush();line=line?line+' '+word:word;}flush();}
 content.forEach(append);pages.push(list);savePdf(await listyPdf(pages,fonts,'Дневник анализов для врача'),'dnevnik-skf.pdf',btn);$('status').textContent='PDF готов.';
 }catch{$('status').textContent='Не удалось собрать PDF.';}finally{btn.disabled=!cached||!cached.sorted.length;}};
document.getElementById('skf').addEventListener('input',e=>{if(e.target.id){update();renderHistory();}});
update();draw();gotovo('skf');
