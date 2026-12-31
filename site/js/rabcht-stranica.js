import {proizvedeniya,sdelat,know,think,answers,universal,blankBook,proverit,letters} from './engine/rabcht.js';
import {vSvg} from './engine/list.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id),root=$('rabcht'),g=Number(root.dataset.klass);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const options=(id,values,indices=false)=>'<select id="'+id+'"><option value="">Выберите</option>'+values.map((t,i)=>'<option value="'+esc(indices?i:t)+'">'+esc(t)+'</option>').join('')+'</select>';
const point=x=>/[.!?]$/u.test(String(x).trim())?String(x).trim():String(x).trim()+'.';
const chooser=(id,items,title,indices=true)=>'<label>'+esc(title)+options(id,items,indices)+'</label>';
const body=pages=>pages.map((p,i)=>'<div class="rcht-preview"><svg viewBox="0 0 210 297" role="img" aria-label="Лист '+(i+1)+'"><path d="M0 0H210V297H0Z" fill="#fff"/>'+vSvg(p)+'</svg></div>').join('');
let s=sdelat(g,$('rc-book').value),quizOpen=false;
function show(){
 if(!s.ok){$('rc-status').textContent=s.error;return;}
 $('rc-status').textContent='«'+s.book.title+'»: 2 листа А4.';
 $('rc-preview').innerHTML=body([know(s),think(s)]);
 $('rc-answer-preview').innerHTML=body(answers(s));$('rc-answers').open=false;
 quizOpen=false;$('rc-quiz').hidden=true;$('rc-quiz').innerHTML='';$('rc-play').textContent='Пройти на экране';$('rc-pdf-msg').textContent='';
}
function selectBook(){schitaem('rabcht');s=sdelat(g,$('rc-book').value);show();}
$('rc-book').onchange=selectBook;
for(const b of root.querySelectorAll('[data-rc-book]'))b.onclick=()=>{$('rc-book').value=b.dataset.rcBook;selectBook();$('vybor').scrollIntoView?.({block:'start'});};
const unique=arr=>[...new Set(arr)].sort((a,b)=>a.localeCompare(b,'ru'));
function quiz(){
 const b=s.book,authors=unique(proizvedeniya(g).map(x=>x.author));let genres=unique(proizvedeniya(g).map(x=>x.genre));
 const v=s.genre.toLowerCase();if(v==='быль'||b.id==='staryy-ded')genres=genres.filter(x=>x.toLowerCase()!=='рассказ');if(v==='рассказ')genres=genres.filter(x=>x.toLowerCase()!=='быль');if(v.includes('в стихах'))genres=genres.filter(x=>x.toLowerCase()!=='литературная сказка');
 const eventHtml=s.events.map((e,i)=>'<li><b>'+letters[i]+'.</b> '+esc(e.text)+'</li>').join('');
 const parts=[
 '<h3>Знаю содержание</h3>'+chooser('rc-author',authors,'Автор',false)+chooser('rc-genre',genres,'Жанр',false),
 ...s.questions.map((q,i)=>chooser('rc-q-'+i,q.options,(i+1)+'. '+q.q)),
 '<h4>6. Восстанови порядок событий</h4><ul class="rcht-events">'+eventHtml+'</ul><label>Буквы в правильном порядке<input type="text" id="rc-order" autocomplete="off" spellcheck="false" maxlength="24" placeholder="Буквы без пробелов"></label>',
 '<h4>7. Герой и поступок</h4>'+s.pairs.map((p,i)=>chooser('rc-pair-'+i,s.acts,p.hero)).join(''),
 '<h3>Думаю и пишу</h3><h4>1. Словарик</h4>'+s.words.map((w,i)=>chooser('rc-word-'+i,s.meanings,w.word)).join(''),
 '<h4>2. Выбери две подходящие черты: '+esc(b.hero.name)+'</h4>'+s.traits.map((t,i)=>'<label class="rcht-check"><input type="checkbox" id="rc-trait-'+i+'"><span>'+esc(t)+'</span></label>').join('')+'<label>Подтверди выбор поступком<textarea id="rc-evidence" rows="3" maxlength="500"></textarea></label>',
 chooser('rc-proverb',s.proverb.options,'3. Выбери пословицу, которая лучше всего выражает главную мысль')+'<label>Почему эта пословица подходит?<textarea rows="2" maxlength="300" id="rc-proverb-reason"></textarea></label>',
 '<label>4. '+esc(b.write.prompt)+'<textarea id="rc-write" rows="4" maxlength="1000"></textarea></label><p>Рисунок: '+esc(b.drawing)+' Его можно выполнить на бумаге.</p>',
 '<button type="button" id="rc-check" class="btn primary">Проверить ответы</button><div id="rc-result" role="status"></div>'
 ];$('rc-quiz').innerHTML=parts.join('');$('rc-check').onclick=check;
}
function check(){
 schitaem('rabcht');const r=proverit(s,{
 author:$('rc-author').value,genre:$('rc-genre').value,
 questions:s.questions.map((_,i)=>$('rc-q-'+i).value),order:$('rc-order').value,
 pairs:s.pairs.map((_,i)=>$('rc-pair-'+i).value),words:s.words.map((_,i)=>$('rc-word-'+i).value),
 traits:s.traits.map((_,i)=>$('rc-trait-'+i).checked?i:-1).filter(x=>x>=0),proverb:$('rc-proverb').value
 });
 const row=(ok,what,answer)=>'<p class="'+(ok?'rcht-ok':'rcht-error')+'">'+(ok?'Верно. ':'Повтори. ')+esc(what)+': '+esc(answer)+'</p>';
 const result=row(r.author,'Автор',s.author)+row(r.genre,'Жанр',s.genre)+s.questions.map((q,i)=>row(r.qs[i],q.q,point(q.options[q.answer])+' '+q.fakt)).join('')+
 row(r.order,'Порядок',s.eventAnswer.split('').join(', '))+s.pairs.map((p,i)=>row(r.pairs[i],p.hero,p.action)).join('')+
 s.words.map((w,i)=>row(r.words[i],w.word,w.meaning)).join('')+row(r.hero,'Черты',s.book.hero.traits.join(', '))+row(r.proverb,'Пословица',point(s.proverb.options[s.proverb.answer])+' '+s.proverb.why);
 $('rc-result').innerHTML='<p class="sk-itogo">Верно '+r.correct+' из '+r.total+'</p>'+result+'<h4>Развёрнутые ответы: сравни с образцом</h4><p>'+esc(s.book.hero.model)+'</p><p>'+esc(s.book.write.model)+'</p><p>Твой ответ может быть другим, если он подтверждается текстом.</p>';
}
$('rc-quiz').addEventListener('input',()=>{const r=$('rc-result');if(r)r.innerHTML='';});
$('rc-play').onclick=()=>{schitaem('rabcht');if(quizOpen){$('rc-quiz').hidden=true;quizOpen=false;$('rc-play').textContent='Пройти на экране';}else{$('rc-quiz').hidden=false;quizOpen=true;if(!$('rc-quiz').innerHTML)quiz();$('rc-play').textContent='Скрыть задания';$('rc-quiz').scrollIntoView?.({block:'start'});}};
let blank;
function blankRender(){
 blank=blankBook($('rc-title').value,$('rc-writer').value,$('rc-heroes').value);
 try{$('rc-blank-preview').innerHTML=body(universal(blank,g));$('rc-blank-status').textContent='Готов лист по любой книге.';$('rc-blank-pdf').disabled=false;}catch{$('rc-blank-status').textContent='Сократите название или список героев.';$('rc-blank-pdf').disabled=true;}
}
for(const id of ['rc-title','rc-writer','rc-heroes'])$(id).oninput=()=>{schitaem('rabcht');blankRender();};
export async function pdfList(pages,title){
 try{
  const [{listyPdf},{shrift}]=await Promise.all([import('./engine/list-pdf.js'),import('./engine/holst.js')]);const fonts=await Promise.all(['Regular','Bold'].map(async n=>new Uint8Array(await shrift(n))));return await listyPdf(pages,fonts,title);
 }catch(first){
  const [{PDFDocument},{holst}]=await Promise.all([import('pdf-lib'),import('./engine/holst.js')]);const doc=await PDFDocument.create(),k=72/25.4;doc.setTitle(title);
  for(const page of pages){const canvas=await holst(page,{okno:[0,0,210,297],k:200/25.4,vid:q=>({vnutri:q.c||'#222222'}),fon:'#fff'});try{const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PDF')),'image/png'));const im=await doc.embedPng(await blob.arrayBuffer());doc.addPage([210*k,297*k]).drawImage(im,{x:0,y:0,width:210*k,height:297*k});}finally{canvas.width=canvas.height=1;}}
  return doc.save();
 }
}
async function save(button,pages,title,name,msg){button.disabled=true;$(msg).textContent='Собираем PDF…';try{const {savePdf}=await import('./save-pdf.js');await savePdf(await pdfList(pages,title),name,button);$(msg).textContent='PDF собран.';}catch{$(msg).textContent='Не удалось собрать PDF. Попробуйте ещё раз.';}finally{button.disabled=false;}}
$('rc-pdf').onclick=()=>{if(s.ok){schitaem('rabcht');return save($('rc-pdf'),[know(s),think(s)],s.book.title,'rabochiy-list-'+s.book.id+'.pdf','rc-pdf-msg');}};
$('rc-key-pdf').onclick=()=>{if(s.ok){schitaem('rabcht');return save($('rc-key-pdf'),answers(s),'Ответы: '+s.book.title,'otvety-'+s.book.id+'.pdf','rc-pdf-msg');}};
$('rc-blank-pdf').onclick=()=>{schitaem('rabcht');return save($('rc-blank-pdf'),universal(blank,g),'Лист по любой книге','list-po-knige-'+g+'-klass.pdf','rc-blank-msg');};
show();blankRender();gotovo('rabcht');
