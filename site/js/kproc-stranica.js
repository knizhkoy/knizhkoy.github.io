import {calc,discount,compound,shares,parse,show,train} from './engine/kproc.js';
import {gotovo,schitaem} from './engine/zadachka.js';
import {trenazher} from './engine/trenazher.js';
const $=id=>document.getElementById(id),app=$('kp5-app'),esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const inp=(id,label,value,digital=true)=>`<label for="kp5-${id}">${label}<input type="text" id="kp5-${id}" value="${esc(value)}" maxlength="${digital?80:32}" ${digital?'inputmode="decimal"':''} autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"></label>`;
const select=(id,label,options,value)=>`<label for="kp5-${id}">${label}<select id="kp5-${id}">${options.map(([v,t])=>`<option value="${v}"${String(v)===String(value)?' selected':''}>${t}</option>`).join('')}</select></label>`;
const btn=(id,t)=>`<button type="button" class="btn" id="kp5-${id}">${t}</button>`;
const modes=[
 ['of','Процент от числа','Процент, %','Число','15','200'],
 ['how','Какой процент составляет число','Часть','Целое','30','200'],
 ['add','Прибавить процент к числу','Процент, %','Число','15','200'],
 ['sub','Вычесть процент из числа','Процент, %','Число','15','200'],
 ['change','На сколько процентов изменилось число','Было','Стало','200','150'],
 ['whole','Найти целое по проценту','Часть','Процент, %','30','15']
];
const section=(id,title,body)=>`<section class="sostav kproc-widget" id="kp5-${id}"><h2>${title}</h2>${body}</section>`;
const result=id=>`<div id="kp5-${id}-out" class="kproc-result" role="status"></div><p class="kproc-actions">${btn(id+'-copy','Скопировать ответ')} <span id="kp5-${id}-msg" role="status"></span></p>`;
app.innerHTML=[
 section('six','Шесть быстрых расчётов',modes.map(([id,title,a,b,va,vb])=>`<div class="kproc-line" data-mode="${id}"><h3>${title}</h3><div class="kproc-two">${inp(id+'-a',a,va)}${inp(id+'-b',b,vb)}</div>${result(id)}</div>`).join('')),
 `<nav class="kproc-jump">Сразу к нужному: <a href="#kp5-discount">скидка</a> · <a href="#kp5-compound">сложный процент</a> · <a href="#kp5-shares">доли</a> · <a href="#proverte-sebya">проверьте себя</a> · <a href="#listy">листы</a>.</nav>`,
 section('discount','Скидка и наценка',`<div class="kproc-two">${inp('price','Цена','1000')}${select('direction','Что известно',[['forward','Цена до скидки'],['reverse','Цена после скидки']],'forward')}</div>
 <div class="kproc-two">${inp('discount1','Первая скидка, %','20')}${inp('discount2','Вторая скидка, %','10')}${inp('discount3','Третья скидка, %','')}</div><p class="hint">Необязательные поля оставьте пустыми. Для наценки введите процент с минусом: −10 означает наценку 10 %.</p>${result('disc')}`),
 section('compound','Сложный процент',`<div class="kproc-two">${inp('principal','Первоначальная сумма','100000')}${inp('rate','Годовая ставка, %','10')}${inp('months','Срок, месяцев','24')}${inp('monthly','Пополнение в месяц','1000')}${select('periods','Капитализация',[['1','Раз в год'],['2','Раз в полгода'],['4','Раз в квартал'],['12','Раз в месяц']],'12')}</div><p class="hint">Проценты на остаток в начале каждого месяца, пополнение в конце месяца. Накопленные проценты прибавляются к сумме с выбранной частотой и в конце срока. Без налогов и банковских комиссий.</p>${result('comp')}`),
 section('shares','Доли в процентах',`<div class="kproc-two">${select('count','Количество долей',Array.from({length:12},(_,i)=>[i+1,i+1]),3)}${select('decimals','Знаков после запятой',[[0,'0'],[1,'1'],[2,'2']],0)}</div><div id="kp5-share-fields"></div><p class="hint">Округление методом наибольшего остатка: сумма выведенных процентов ровно 100 %.</p>${result('share')}<p>${btn('share-pdf','Скачать PDF')} <span id="kp5-pdf-msg" role="status"></span></p>`),
 `<p class="kproc-actions">${btn('link','Скопировать ссылку с числами')} <span id="kp5-link-msg" role="status"></span></p><p class="hint">В ссылке будут введённые числа, но не названия долей.</p>`
].join('');
const val=id=>$('kp5-'+id).value;
const defaults=[['Первая часть','30'],['Вторая часть','50'],['Третья часть','20']];
const colors=['#23663c','#a24900','#325bba','#9a1961','#66459c','#446567','#926500','#b23b36','#39748c','#6c8928','#855539','#5063a4'];
const shareField=i=>`<div id="kp5-share-row-${i}" class="kproc-two"${i>=3?' hidden':''}>${inp('name-'+i,'Название '+(i+1),defaults[i]?.[0]||'Доля '+(i+1),false)}${inp('value-'+i,'Число '+(i+1),defaults[i]?.[1]||'0')}</div>`;
$('kp5-share-fields').innerHTML=Array.from({length:3},(_,i)=>shareField(i)).join('')+'<details id="kp5-extra-shares" hidden open><summary>Остальные доли</summary>'+Array.from({length:9},(_,i)=>shareField(i+3)).join('')+'</details>';
const inputs=[...app.querySelectorAll('input,select')].filter(x=>!x.id.startsWith('kp5-name-'));
try{
 const fragment=window.__kprocNumbers||location.hash;delete window.__kprocNumbers;
 if(fragment.startsWith('#kproc=')){
  const data=JSON.parse(decodeURIComponent(fragment.substring(7)));
  if(data&&typeof data==='object')for(const x of inputs){const s=data[x.id];if(typeof s==='string'&&s.length<=80&&(x.tagName!=='SELECT'||Array.from(x.options,o=>o.value).includes(s)))x.value=s;}
 }
}catch(e){}
const reports=new Map();
const grouped=n=>n.toString().replace('-', '−').replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0');
const exactDisplay=t=>{const q=parse(t),v=show(q,15);return v.exact?v.text:grouped(q[0])+'/'+grouped(q[1]);};
const answer=(q,n=8,unit='')=>{const v=show(q,n);return (v.exact?'= ':'≈ ')+v.text+unit;};
const stepsHTML=steps=>`<details><summary>Как посчитали</summary><ol class="sk-shagi">${steps.map(t=>`<li>${esc(t)}</li>`).join('')}</ol></details>`;
function setResult(id,fn){
 const el=$('kp5-'+id+'-out'),copy=$('kp5-'+id+'-copy');try{const r=fn();reports.set(id,r);el.innerHTML=r.html;copy.disabled=false;}catch(e){reports.delete(id);el.innerHTML='<p>'+esc(e.message)+'</p>';copy.disabled=true;}
 $('kp5-'+id+'-msg').textContent='';
}
function renderMode(id){
 setResult(id,()=>{const r=calc(id,val(id+'-a'),val(id+'-b')),s=answer(r.value,8,id==='how'||id==='change'?' %':'');
  const A=exactDisplay(val(id+'-a')),B=exactDisplay(val(id+'-b')),phrase={of:A+' % от '+B,how:A+' – сколько процентов от '+B+'?',add:'Прибавить '+A+' % к '+B,sub:'Вычесть '+A+' % из '+B,change:'Изменилось с '+A+' до '+B,whole:A+' – это '+B+' %, чему равно целое?'}[id];
  const exact=show(r.value,8).exact,more=!exact?`<p>Точно: ${esc(grouped(r.value[0]))}/${esc(grouped(r.value[1]))}${id==='how'||id==='change'?' %':''}</p>`:'';
  return {html:`<p>${esc(phrase)}</p><p class="sk-itogo">${esc(s)}</p>${more}${stepsHTML(r.steps)}`,text:s};
 });
}
function renderDiscount(){
 setResult('disc',()=>{
  const rates=['discount1','discount2','discount3'].map(val).filter(x=>x.trim()),r=discount(val('price'),rates,val('direction')==='reverse'),s=answer(r.value,2,' руб.'),E=r.effective[0]<0n?[-r.effective[0],r.effective[1]]:r.effective,kind=r.effective[0]<0n?'Общая наценка':'Общая скидка',p=answer(E,8,' %'),txt=(val('direction')==='reverse'?'Цена до скидок ':'Цена после скидок ')+s;
  return {html:`<p class="sk-itogo">${esc(txt)}</p><p>${esc(kind+' '+p)}</p>${stepsHTML(r.steps)}`,text:txt+'\n'+kind+' '+p};
 });
}
const ratio=(a,b)=>b[0]===0n?0:Number(a[0]*b[1]*1000000n/(a[1]*b[0]))/1000000;
function graph(rows,principal,months){
 if(!months)return '<p>Срок равен нулю.</p>';
 const points=[{month:0,total:principal},...rows],max=points.reduce((a,b)=>a[0]*b.total[1]>=b.total[0]*a[1]?a:b.total,[0n,1n]);
 const coords=points.map(q=>[16+268*q.month/months,135-112*ratio(q.total,max)]);
 return `<svg viewBox="0 0 300 165" class="kproc-chart" role="img" aria-label="График роста суммы по годам"><path d="M16 12V135H284" fill="none" stroke="#536174"/><polyline points="${coords.map(a=>a.map(n=>n.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="#23663c" stroke-width="3"/>${coords.filter((_,i)=>i===0||i===coords.length-1).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#23663c"/>`).join('')}<text x="16" y="153" font-size="11">Начало</text><text x="284" y="153" text-anchor="end" font-size="11">Конец</text></svg>`;
}
function intField(id){const s=val(id).trim();return /^\d{1,3}$/.test(s)?Number(s):NaN;}
function renderCompound(){
 setResult('comp',()=>{
  const p=parse(val('principal')),months=intField('months'),r=compound(p,val('rate'),months,val('monthly'),Number(val('periods'))),a=answer(r.total,2,' руб.'),b=answer(r.income,2,' руб.'),c=answer(r.contributions,2,' руб.');
  const rows=r.years.map(x=>`<tr><td>${x.month} мес.</td><td><b>Итог ${esc(answer(x.total,2,' руб.'))}</b><small>Доход ${esc(answer(x.income,2,' руб.'))}</small></td></tr>`).join('');
  return {html:`<p class="sk-itogo">Итог ${esc(a)}</p><p>Доход ${esc(b)}</p><p>Собственные средства ${esc(c)}</p>${graph(r.years,p,months)}<details><summary>Таблица по годам</summary><table class="kproc-table"><thead><tr><th>Срок</th><th>Сумма и доход</th></tr></thead><tbody>${rows||'<tr><td>0 мес.</td><td>'+esc(a)+'</td></tr>'}</tbody></table></details>`,text:'Итог '+a+'\nДоход '+b+'\nСобственные средства '+c};
 });
}
const allocated=(u,d)=>show([BigInt(u),10n**BigInt(d)],d).text;
function pie(r){
 let a=-Math.PI/2;let sectors='';
 for(let i=0;i<r.units.length;i++){
  const u=r.units[i],color=colors[i];if(!u)continue;
  if(u===r.totalUnits){sectors+=`<circle cx="100" cy="100" r="88" fill="${color}"/>`;continue;}
  const b=a+2*Math.PI*u/r.totalUnits,x=100+88*Math.cos(a),y=100+88*Math.sin(a),X=100+88*Math.cos(b),Y=100+88*Math.sin(b);
  sectors+=`<path d="M100 100 L${x.toFixed(4)} ${y.toFixed(4)} A88 88 0 ${u*2>r.totalUnits?1:0} 1 ${X.toFixed(4)} ${Y.toFixed(4)} Z" fill="${color}" stroke="#fff" stroke-width="1"/>`;a=b;
 }
 return `<svg viewBox="0 0 200 200" class="kproc-pie" role="img" aria-label="Круговая диаграмма долей">${sectors}</svg>`;
}
function renderShares(){
 const count=Number(val('count')),d=Number(val('decimals'));
 $('kp5-extra-shares').hidden=count<=3;
 for(let i=0;i<12;i++)$('kp5-share-row-'+i).hidden=i>=count;
 setResult('share',()=>{
  const names=Array.from({length:count},(_,i)=>val('name-'+i).trim()||'Доля '+(i+1)),values=Array.from({length:count},(_,i)=>val('value-'+i)),r=shares(values,d),den=10n**BigInt(d);
  const rows=r.units.map((u,i)=>{const ex=r.exact[i],prec=ex[0]*den===BigInt(u)*ex[1],pct=(prec?'= ':'≈ ')+allocated(u,d)+' %';return [names[i],exactDisplay(values[i]),pct];});
  const t=rows.map((q,i)=>`<tr><td><span class="kproc-swatch" style="background:${colors[i]}"></span>${esc(q[0])}<small>${esc(q[1])}</small></td><td>${esc(q[2])}</td></tr>`).join('');
  return {html:`<p class="sk-itogo">Сумма долей = 100 %</p>${pie(r)}<table class="kproc-table"><thead><tr><th>Название и число</th><th>Доля</th></tr></thead><tbody>${t}</tbody></table>`,text:rows.map(q=>q.join(' – ')).join('\n')+'\nСумма долей = 100 %',rows};
 });
 $('kp5-share-pdf').disabled=!reports.has('share');
}
async function copyText(text,msg){
 try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(text);else{const field=document.createElement('textarea');field.value=text;field.className='kproc-visually-hidden';app.append(field);field.select();const ok=document.execCommand('copy');field.remove();if(!ok)throw Error();}msg.textContent='Скопировано.';}catch(e){msg.textContent='Не удалось скопировать. Выделите ответ вручную.';}
}
for(const id of [...modes.map(x=>x[0]),'disc','comp','share'])$('kp5-'+id+'-copy').addEventListener('click',()=>{const r=reports.get(id);if(r)copyText(r.text,$('kp5-'+id+'-msg'));});
$('kp5-link').addEventListener('click',()=>{
 const obj={};for(const x of inputs){if(x.tagName==='SELECT'||!x.value.trim())obj[x.id]=x.value;else try{parse(x.value);obj[x.id]=x.value;}catch(e){}}
 const u=new URL(location.href);u.hash='kproc='+encodeURIComponent(JSON.stringify(obj));copyText(u.href,$('kp5-link-msg'));
});
let compTimer=null;
function handleInput(e){
 if(!e.target.matches('input,select'))return;schitaem('kproc');
 const sec=e.target.closest('section')?.id;
 if(sec==='kp5-six')renderMode(e.target.closest('[data-mode]').dataset.mode);
 else if(sec==='kp5-discount')renderDiscount();
 else if(sec==='kp5-compound'){if(compTimer)clearTimeout(compTimer);compTimer=setTimeout(renderCompound,70);}
 else if(sec==='kp5-shares')renderShares();
}
app.addEventListener('input',handleInput);app.addEventListener('change',e=>{if(e.target.tagName==='SELECT')handleInput(e);});
$('kp5-share-pdf').addEventListener('click',async()=>{
 const r=reports.get('share'),b=$('kp5-share-pdf'),m=$('kp5-pdf-msg');if(!r)return;
 b.disabled=true;m.textContent='Готовим PDF…';
 try{
 const [{sharePages},{listyPdf},{shrift},{savePdf}]=await Promise.all([import('./engine/kproc-list.js'),import('./engine/list-pdf.js'),import('./engine/holst.js'),import('./save-pdf.js')]);
 const fonts=await Promise.all(['Regular','Bold'].map(async x=>new Uint8Array(await shrift(x))));
 if(r.rows.some(q=>!/^[-−–\p{Script=Cyrillic}\p{Script=Latin}0-9 .,;:!?()«»'’"+/%]+$/u.test(q[0])))throw Error('Имя не поддерживается шрифтом.');
 const pages=sharePages(r.rows);const bytes=await listyPdf(pages,fonts,'Доли в процентах');savePdf(bytes,'doli-v-procentah.pdf',b);m.textContent='';
 }catch(e){m.textContent='Не удалось создать PDF. Проверьте названия долей и повторите.';}finally{b.disabled=!reports.has('share');}
});
const bank=train(),tr=$('kp5-trainer');
tr.innerHTML='<p id="tr-schet"></p><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty"></div><p id="tr-otvet" role="status"></p><div id="tr-itog" hidden></div><div id="tr-knopki"></div>';
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
trenazher({vzyat:()=>shuffle(bank).slice(0,10),shag:d=>d.k?null:{pole:'<p class="mr-fraza">'+esc(d.q.question)+'</p>',vopros:'Выберите ответ.',v:shuffle(d.q.choices).map(t=>({t:esc(t),verno:t===d.q.answer,h:'Проверьте, от какого числа считаете процент.'}))},karta:q=>'<p>Ответ: '+esc(q.answer)+'</p><p>'+esc(q.note)+'</p>',imya:q=>esc(q.question),nachali:()=>schitaem('kproc')});
modes.forEach(x=>renderMode(x[0]));renderDiscount();renderCompound();renderShares();try{gotovo('kproc');}catch(e){$('kproc').dataset.gotovo='1';}
