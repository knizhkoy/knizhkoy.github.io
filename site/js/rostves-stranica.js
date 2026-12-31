import {assess,lms,valueAt,CENTILES,Z,NAMES,UNITS,MONTH,EXAMPLE,adultHeight} from './engine/rostves.js';
import {gotovo} from './engine/zadachka.js';
import {esc} from './engine/schet.js';
const $=id=>document.getElementById('rv-'+id),v=id=>$(id).value;
const fixed=x=>(Math.round((x+1e-10)*10)/10).toString().replace('.',',').replace('-','−'),displayDate=x=>x.split('-').reverse().join('.');
const warning='Это повод показать измерения педиатру, а не диагноз.';
const config=()=>Object.fromEntries(['sex','birth','week','extra'].map(k=>[k,v(k)]));
const input=()=>({...config(),...Object.fromEntries(['when','height','weight','head','posture'].map(k=>[k,v(k)]))});
function duration(days){const m=Math.floor(days/MONTH+.05);return Math.floor(m/12)+' г. '+(m%12)+' мес. ('+days+' дн.)';}
function update(){try{
 const a=assess(input());let h='<p><b>Возраст:</b> '+esc(duration(a.chronological))+'</p>';
 if(a.days!==a.chronological)h+='<p>С поправкой: '+esc(a.days<0?'до предполагаемого срока рождения':duration(a.days))+'</p>';
 if(a.notice)h+='<p>'+esc(a.notice)+'</p>';
 if(a.height!==undefined&&a.height!==null&&Math.abs(a.height-Number(v('height').replace(',','.')))>0.01)h+='<p>Для таблицы ВОЗ длина/рост ≈ '+esc(fixed(a.height))+' см после поправки 0,7 см.</p>';
 for(const r of a.results){let label=NAMES[r.ind];if(r.ind==='h')label=a.days<731?'Длина тела по возрасту':'Рост по возрасту';
 h+='<section class="rostves-result"><h3>'+esc(label)+'</h3><p><b>Значение:</b> '+(r.ind==='b'?'≈ ':'= ')+esc(r.ind==='b'?fixed(r.y):String(Number(r.y.toFixed(6))).replace('.',','))+' '+UNITS[r.ind]+'</p>';
 if(r.flag){h+='<p>Проверьте исходные измерения. '+warning+'</p></section>';continue;}
 const pos=r.percentile===null?(r.z<0?0:100):r.percentile,pc=r.percentile===null?null:Math.round(r.percentile);
 h+='<p>z ≈ '+esc((Math.round(r.z*10)/10||0).toFixed(1).replace('.',',').replace('-','−'))+'</p>';
 if(pc!==null)h+='<p>Примерно '+esc(String(pc))+' из 100 детей того же пола и возраста имеют '+(r.ind==='h'?'меньшую длину или рост':'меньшее значение этого показателя')+'.</p>';
 h+='<div class="rostves-scale" role="img" aria-label="'+esc('Положение: '+(pc===null?'за границами шкалы':pc+' из 100'))+'"><span class="rostves-mark" style="left:'+pos+'%"></span></div><div class="rostves-scale-label"><span>3</span><span>15</span><span>50</span><span>85</span><span>97</span></div>';
 h+='<p>'+(r.outside?warning:'Одна точка не показывает, как меняется рост. Записывайте измерения в дневник.')+'</p></section>';
 }
 if(a.days>=Math.ceil(121*MONTH))h+='<p>Вес по возрасту отдельно не оценивается после 120 полных месяцев: ВОЗ не публикует такие таблицы для старших детей.</p>';
 if(a.days>1856)h+='<p>Таблица окружности головы ВОЗ заканчивается на 60 полных месяцах.</p>';
 $('result').innerHTML=h;
 }catch(e){$('result').textContent=e.message;}
 try{const a=adultHeight(v('adult-sex'),v('mother'),v('father'));$('adult-result').textContent='Ориентир ≈ '+fixed(a.center)+' см. Примерный разброс: '+fixed(a.min)+'–'+fixed(a.max)+' см. Это грубая оценка, не предел роста и не медицинский прогноз.';}catch(e){$('adult-result').textContent=e.message;}}
const KEY='rostves-diary-v1';let rows=[{when:'2025-07-01',height:'67',weight:'7,9',head:'43',posture:'lie'},{when:'2025-10-01',height:'72',weight:'8,9',head:'45',posture:'lie'},{when:EXAMPLE.when,height:EXAMPLE.height,weight:EXAMPLE.weight,head:EXAMPLE.head,posture:EXAMPLE.posture}];
try{const data=JSON.parse(localStorage.getItem(KEY)||'null');if(data&&Array.isArray(data.rows)&&data.rows.length<=40&&data.config&&data.rows.every(r=>assess({...data.config,...r}))){for(const k of ['sex','birth','week','extra'])if(typeof data.config[k]==='string')$(k).value=data.config[k];rows=data.rows;}}catch{}
let validRows=null;
function drawRows(){$('diary-rows').replaceChildren();rows.forEach((r,i)=>{
 const box=document.createElement('fieldset');box.className='rostves-row';box.innerHTML='<legend>Измерение '+(i+1)+'</legend><div class="rostves-two"><label>Дата<input type="date" data-k="when"></label><label>Как измеряли<select data-k="posture"><option value="lie">Лёжа</option><option value="stand">Стоя</option></select></label><label>Рост, см<input data-k="height" inputmode="decimal" maxlength="20"></label><label>Вес, кг<input data-k="weight" inputmode="decimal" maxlength="20"></label><label>Окружность головы, см (необязательно)<input data-k="head" inputmode="decimal" maxlength="20"></label></div><button type="button" class="btn" data-remove="'+i+'">Удалить строку</button>';
 for(const elt of box.querySelectorAll('[data-k]')){const k=elt.dataset.k;elt.value=r[k]??'';elt.addEventListener('input',()=>{rows[i][k]=elt.value;renderDiary();});}$('diary-rows').append(box);
 });$('diary-add').disabled=rows.length>=40;renderDiary();}
function renderDiary(){try{
 const cfg=config(),rs=rows.map((r,i)=>{try{return {...assess({...cfg,...r}),when:r.when,raw:r};}catch(e){throw Error('Измерение '+(i+1)+': '+e.message);}});
 validRows=rs;const sorted=[...rs].sort((a,b)=>a.days-b.days);
 const ind=v('graph-ind'),points=sorted.flatMap(a=>a.results.filter(r=>r.ind===ind&&!r.flag).map(r=>[a.days/MONTH,r.y]));
 const cap=ind==='w'?121:ind==='c'?61:229;let high=points.length?Math.max(...points.map(p=>p[0])):12;high=Math.min(cap,high<=12?12:high<=24?24:high<=61?61:high<=121?121:229);
 const curves=Z.map(()=>[]),days=new Set([0,730,731,1856,1857]);for(let i=0;i<=high;i++)days.add(Math.round(i*MONTH));
 for(const d of [...days].sort((a,b)=>a-b)){if(d/MONTH>high+.025)continue;const l=lms(ind,cfg.sex,d);if(!l)continue;Z.forEach((z,i)=>curves[i].push([d/MONTH,valueAt(l,z)]));}
 const ys=[...curves.flat().map(p=>p[1]),...points.map(p=>p[1])],min=Math.max(0,Math.floor(Math.min(...ys)*.9)),max=Math.ceil(Math.max(...ys)*1.05);
 if(!Number.isFinite(min)||!Number.isFinite(max)||max<=min)throw Error('Нет данных для графика.');
 const X=x=>34+Math.min(x,high)/high*248,Y=y=>202-(y-min)/(max-min)*174,colors=['#999','#7c9bc0','#365c91','#7c9bc0','#999'];
 $('graph').innerHTML='<svg viewBox="0 0 330 230" role="img" aria-label="'+esc(NAMES[ind])+' по возрасту, пять центильных линий и точки дневника"><path d="M34 24V202H282" stroke="currentColor" fill="none"/>'+
 [0,.25,.5,.75,1].map(t=>{const y=202-t*174;return '<path d="M34 '+y+'H282" stroke="#ddd"/><text x="28" y="'+(y+3)+'" text-anchor="end" font-size="10">'+esc(fixed(min+t*(max-min)))+'</text>';}).join('')+
 [0,.25,.5,.75,1].map(t=>'<text x="'+X(high*t)+'" y="217" text-anchor="middle" font-size="10">'+esc(fixed(high*t))+'</text>').join('')+'<text x="34" y="14" font-size="10">'+esc(UNITS[ind])+'</text><text x="280" y="229" font-size="10">мес.</text>'+
 curves.map((pts,i)=>'<polyline fill="none" stroke="'+colors[i]+'" stroke-width="1.6" points="'+pts.map(([x,y])=>X(x)+','+Y(y)).join(' ')+'"/>').join('')+
 points.map(([x,y])=>'<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="3.5" stroke="#222" fill="#fff" stroke-width="2"/>').join('')+'</svg>';
 $('diary-result').innerHTML=sorted.map(a=>'<p><b>'+esc(displayDate(a.when))+'</b> '+esc(a.days<0?'До предполагаемого срока рождения':duration(a.days))+'; '+a.results.map(r=>esc(NAMES[r.ind]+': '+(r.flag?'проверьте измерение':'≈ '+fixed(r.y)+' '+UNITS[r.ind]+', z ≈ '+fixed(r.z)))).join('; ')+(a.results.some(r=>r.outside)?' '+warning:'')+'</p>').join('')||'<p>Добавьте измерения.</p>';
 $('diary-save').disabled=$('diary-pdf').disabled=false;
 }catch(e){validRows=null;$('diary-result').textContent=e.message;$('graph').textContent='';$('diary-save').disabled=$('diary-pdf').disabled=true;}}
$('diary-rows').onclick=e=>{const b=e.target.closest('[data-remove]');if(b){rows.splice(Number(b.dataset.remove),1);drawRows();}};
$('diary-add').onclick=()=>{if(rows.length<40){rows.push({when:v('when'),height:v('height'),weight:v('weight'),head:v('head'),posture:v('posture')});drawRows();}};
$('diary-new').onclick=()=>{rows=[];drawRows();$('diary-status').textContent='Дневник очищен на экране. Сохранённая копия не изменена.';};
$('diary-save').onclick=()=>{try{if(!validRows)throw Error();localStorage.setItem(KEY,JSON.stringify({config:config(),rows}));$('diary-status').textContent='Дневник сохранён на этом устройстве.';}catch{$('diary-status').textContent='Не удалось сохранить дневник.';}};
$('diary-clear').onclick=()=>{try{localStorage.removeItem(KEY);$('diary-status').textContent='Сохранённая копия удалена.';}catch{$('diary-status').textContent='Не удалось удалить сохранённую копию.';}};
$('diary-pdf').onclick=async()=>{if(!validRows)return;const cfg=config(),snapshot=validRows.map(a=>({when:a.when,age:a.days,lines:a.results.map(r=>NAMES[r.ind]+': '+(r.flag?'проверьте измерение':'≈ '+fixed(r.y)+' '+UNITS[r.ind]+', z ≈ '+fixed(r.z))+(r.outside?'. '+warning:''))})),btn=$('diary-pdf');btn.disabled=true;$('diary-status').textContent='Собираем PDF…';
 try{const [{listyPdf},{savePdf},{shirina}]=await Promise.all([import('./engine/list-pdf.js'),import('./save-pdf.js'),import('./engine/shirina.js')]);const fonts=await Promise.all(['PTSans-Regular.ttf','PTSans-Bold.ttf'].map(async n=>{const r=await fetch(new URL('../fonts/'+n,import.meta.url));if(!r.ok)throw Error();return new Uint8Array(await r.arrayBuffer());}));const title={t:'Дневник роста и веса',x:105,y:18,size:7,zhirno:true};let pages=[],list=[title],y=34;
 function append(s,bold=false){let line='';const flush=()=>{if(!line)return;if(y>274){pages.push(list);list=[title];y=34;}list.push({t:line,x:14,y,size:4.5,sleva:true,zhirno:bold});y+=7;line='';};for(const word of s.split(/\s+/)){if(line&&shirina(line+' '+word,4.5,bold)>168)flush();line=line?line+' '+word:word;}flush();}
 append('Дата рождения: '+displayDate(cfg.birth)+'; '+(cfg.sex==='m'?'мальчик':'девочка'));append('Расчёт по таблицам ВОЗ. Не заменяет врача.');
 for(const a of snapshot){append(displayDate(a.when)+'; '+(a.age<0?'до предполагаемого срока рождения':duration(a.age)),true);a.lines.forEach(x=>append(x));}
 pages.push(list);savePdf(await listyPdf(pages,fonts,'Дневник роста и веса'),'dnevnik-rosta-i-vesa.pdf',btn);$('diary-status').textContent='PDF готов.';
 }catch{$('diary-status').textContent='Не удалось собрать PDF.';}finally{btn.disabled=!validRows;}};
document.getElementById('rostves').addEventListener('input',e=>{if(e.target.id){update();renderDiary();}});
update();drawRows();gotovo('rostves');
