import {TEMY,SHAGI,PROVERKA,geroi,KARTINKI,defaults,pageSvg,listSvg,spread,rasskaz,questions,plain,validate,esc} from './engine/malysh.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const root=document.getElementById('malysh');
if(root){
const el=id=>root.querySelector('#mk-'+id);
const initial=TEMY[root.dataset.tema]?root.dataset.tema:'zhivotnye';
const KEY='malysh-project-v1-'+initial;
let book=defaults(initial),selected=0,opening=0,step=0,photos={},revision=0,story=[],quiz=0,done=false;
const opts=(a,val)=>a.map(([k,t])=>`<option value="${esc(k)}"${String(k)===String(val)?' selected':''}>${esc(t)}</option>`).join('');
function fromSaved(){
 try {const st=JSON.parse(localStorage.getItem(KEY)||'null');if(st&&TEMY[st.tema]&&Array.isArray(st.pages)&&st.pages.length===8&&st.pages.every(p=>typeof p.h==='string'&&typeof p.body==='string'&&typeof p.icon==='string')){
   const base=defaults(st.tema,st.variant,st.hero,st.imya,st.klass,st.mesto,st.oblozhka);
   book={...base,...st,pages:st.pages.map(p=>({h:p.h,body:p.body,icon:p.icon}))};
   if(validate(book))book=defaults(initial);else el('saved').textContent='Загружен сохранённый проект.';
 }}catch{}
}
function controls(){
 el('tema').innerHTML=opts(Object.entries(TEMY).map(([k,t])=>[k,t.nazv]),book.tema);
 el('variant').value=String(book.variant);el('cover').value=book.oblozhka;el('imya').value=book.imya;el('klass').value=book.klass;el('mesto').value=book.mesto;
 const a=geroi(book.tema);el('hero-label').hidden=!a.length;el('hero').innerHTML=opts(a.map(g=>[g.id,g.nazv]),book.hero);
 el('font').value=book.large?'big':'normal';el('lines').checked=book.lines;el('color').checked=book.cvet;editor();
}
function editor(){
 el('page').innerHTML=opts(book.pages.map((x,i)=>[i,(i+1)+'. '+x.h]),selected);
 const p=book.pages[selected];el('title').value=p.h;el('text').value=p.body;el('icon').innerHTML=opts([['','Нарисуй сам'],...Object.entries(KARTINKI)],p.icon);el('photo').value='';
}
function checkText(){
 for(let i=0;i<book.pages.length;i++){const p=book.pages[i];if(!/^[а-яёА-ЯЁ0-9\s.,!?;:«»()–\-]+$/.test(p.h+' '+p.body))return 'На странице '+(i+1)+' используйте русские буквы, цифры и обычные знаки препинания.';}
 return validate(book,photos);
}
const urls=()=>Object.fromEntries(Object.entries(photos).map(([i,f])=>[i,f.url]));
function preview(){
 const e=checkText();el('error').textContent=e;el('pdf').disabled=!!e;el('txt').disabled=!!e;
 if(e){el('result').textContent='Проверьте текст';return;}
 el('result').textContent='8 страниц · 1 лист А4';
 el('book').innerHTML=spread(book,opening).map(i=>`<div>${pageSvg(book,i,photos[i]?.url||'')}</div>`).join('');
 el('sheet').innerHTML=listSvg(book,urls());
 el('spread').textContent=opening===0?'Обложка':opening===4?'Задняя обложка':(opening*2)+'–'+(opening*2+1);
 el('prev').disabled=opening===0;el('next').disabled=opening===4;
}
function talk(){
 story=rasskaz(book,Number(el('length').value));
 el('story').innerHTML=story.map((s,i)=>`<label>Предложение ${i+1}<textarea rows="2" data-s="${i}">${esc(s)}</textarea></label>`).join('');
 el('qa').innerHTML=questions(book).map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
}
function refresh(){preview();talk();}
function changed(){schitaem('malysh');}
function reset(kind){
 changed();revision++;photos={};selected=0;opening=0;
 const old=book;book=defaults(el('tema').value,Number(el('variant').value),el('hero').value,el('imya').value,el('klass').value,el('mesto').value,el('cover').value);
 book.lines=old.lines;book.large=old.large;book.cvet=old.cvet;controls();refresh();
}
for(const k of ['tema','variant','hero'])el(k).addEventListener('change',()=>reset(k));
for(const k of ['imya','klass','mesto']){
 el(k).addEventListener('input',()=>{changed();book[k]=el(k).value;book.pages[0].body=[book.imya,book.klass+' класс',book.mesto].filter(Boolean).join('. ')+'.';if(selected===0)el('text').value=book.pages[0].body;refresh();});
}
el('cover').addEventListener('change',()=>{changed();book.oblozhka=el('cover').value;preview();});
el('font').addEventListener('change',()=>{changed();book.large=el('font').value==='big';preview();});
el('lines').addEventListener('change',()=>{changed();book.lines=el('lines').checked;preview();});
el('color').addEventListener('change',()=>{changed();book.cvet=el('color').checked;preview();});
for(const [k,name,place] of [['kolya','Коля','Мой родной край'],['lena','Лена','Наш посёлок']])el(k).addEventListener('click',()=>{el('imya').value=name;el('mesto').value=place;reset('sample');});
el('page').addEventListener('change',()=>{selected=Number(el('page').value);opening=selected===0?0:selected===7?4:Math.ceil(selected/2);editor();preview();});
el('title').addEventListener('input',()=>{changed();book.pages[selected].h=el('title').value;el('page').innerHTML=opts(book.pages.map((x,i)=>[i,(i+1)+'. '+x.h]),selected);refresh();});
el('text').addEventListener('input',()=>{changed();book.pages[selected].body=el('text').value;refresh();});
el('icon').addEventListener('change',()=>{changed();delete photos[selected];book.pages[selected].icon=el('icon').value;preview();});
el('revert').addEventListener('click',()=>{changed();book.pages[selected]={...defaults(book.tema,book.variant,book.hero,book.imya,book.klass,book.mesto,book.oblozhka).pages[selected]};editor();refresh();});
el('no-photo').addEventListener('click',()=>{changed();delete photos[selected];el('photo').value='';preview();});
el('prev').addEventListener('click',()=>{opening=Math.max(0,opening-1);preview();});
el('next').addEventListener('click',()=>{opening=Math.min(4,opening+1);preview();});
async function imageFile(file){
 if(!file||!file.type.startsWith('image/'))throw Error('Выберите фотографию.');
 const url=URL.createObjectURL(file);
 try{const im=await new Promise((ok,bad)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=()=>bad(Error('Этот формат не открылся. Попробуйте JPEG или PNG.'));a.src=url;});
 const ss=Math.min(im.naturalWidth,im.naturalHeight);if(!ss)throw Error('Не удалось прочитать фотографию.');
 const cv=document.createElement('canvas');cv.width=cv.height=Math.min(1600,ss);
 const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(im,(im.naturalWidth-ss)/2,(im.naturalHeight-ss)/2,ss,ss,0,0,cv.width,cv.height);
 const data=cv.toDataURL('image/jpeg',.88);const bin=atob(data.split(',')[1]),bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));return {url:data,bytes};
 }finally{URL.revokeObjectURL(url);}
}
el('photo').addEventListener('change',async()=>{const ix=selected,v=revision;try{const f=await imageFile(el('photo').files[0]);if(v===revision){photos[ix]=f;changed();preview();}}catch(e){el('error').textContent=e.message;}});
function download(b,name,type){const u=URL.createObjectURL(new Blob([b],{type}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);}
el('pdf').addEventListener('click',async()=>{const e=checkText();if(e)return;el('pdf').disabled=true;el('error').textContent='Собираем PDF…';try{
 const [{malyshPdf},fonts]=await Promise.all([import('./engine/malysh-pdf.js'),Promise.all(['Regular','Bold'].map(async(s)=>{const r=await fetch(new URL('../fonts/PTSans-'+s+'.ttf',import.meta.url));if(!r.ok)throw Error('Не удалось открыть шрифт.');return new Uint8Array(await r.arrayBuffer());}))]);
 const b=book;const p=Object.fromEntries(Object.entries(photos).map(([i,f])=>[i,f.bytes]));download(await malyshPdf(b,fonts,p),'knizhka-malyshka.pdf','application/pdf');el('error').textContent='PDF готов.';
 }catch(e){el('error').textContent=e.message||'Не удалось собрать PDF.';}finally{el('pdf').disabled=!!checkText();}});
el('txt').addEventListener('click',()=>download(plain(book),'knizhka-malyshka.txt','text/plain;charset=utf-8'));
el('save').addEventListener('click',()=>{try{if(checkText())throw Error('Сначала исправьте текст.');localStorage.setItem(KEY,JSON.stringify(book));el('saved').textContent='Текст сохранён на этом устройстве. Фото не сохранялись.';}catch(e){el('saved').textContent=e.message||'Не удалось сохранить.';}});
el('clear').addEventListener('click',()=>{try{localStorage.removeItem(KEY);}catch{}revision++;photos={};book=defaults(initial);opening=selected=0;controls();refresh();el('saved').textContent='Сохранённые данные стёрты.';});
el('length').addEventListener('change',talk);
el('story').addEventListener('input',e=>{if(e.target.dataset.s!==undefined)story[Number(e.target.dataset.s)]=e.target.value;});
el('story-txt').addEventListener('click',()=>download(story.join(' '),'rasskaz.txt','text/plain;charset=utf-8'));
function diagram(i){
 const border='<rect x="12" y="10" width="136" height="96" rx="1" fill="#fff" stroke="#444"/>';
 const dash='<path d="M12 58H148M46 10V106M80 10V106M114 10V106" fill="none" stroke="#777" stroke-dasharray="4 3"/>';
 const slit='<path d="M46 58H114" stroke="#222" stroke-width="2"/>';
 let shape=border;
 if(i===1)shape=border+'<path d="M12 58H148" stroke="#777" stroke-dasharray="4 3"/><path d="M45 25q35 10 35 24l-5-7m5 7 5-6" fill="none" stroke="#44664b" stroke-width="2"/>';
 if(i===2)shape=border+dash;
 if(i===3)shape=border+dash+slit;
 if(i===4)shape='<rect x="12" y="32" width="136" height="48" fill="#fff" stroke="#444"/><path d="M46 32V80M80 32V80M114 32V80" stroke="#888" stroke-dasharray="4 3"/><path d="M46 32H114" stroke="#222" stroke-width="2"/>';
 if(i===5)shape='<path d="M12 58L80 58L80 10L87 58H148L87 64V106L80 64Z" stroke="#444" fill="#d3edc9"/><path d="M15 44l20 8-20 8M145 44l-20 8 20 8" stroke="#44664b" fill="none" stroke-width="2"/>';
 if(i===6)shape='<rect x="52" y="10" width="62" height="96" fill="#ddd" stroke="#444"/><rect x="44" y="6" width="62" height="96" fill="#d3edc9" stroke="#444"/><text x="75" y="58" text-anchor="middle" font-size="14" font-weight="bold">1</text>';
 return `<svg viewBox="0 0 160 116" role="img" aria-label="Шаг ${i+1}">${shape}</svg>`;
}
function fold(){const [t,d]=SHAGI[step];el('step').innerHTML=`<h3>Шаг ${step+1} из 7. ${esc(t)}</h3>${diagram(step)}<p>${esc(d)}</p>`;el('step-prev').disabled=step===0;el('step-next').disabled=step===6;}
el('step-prev').addEventListener('click',()=>{step=Math.max(0,step-1);fold();});el('step-next').addEventListener('click',()=>{step=Math.min(6,step+1);fold();});
function quizShow(){const [q,a]=PROVERKA[quiz];done=false;el('quiz').innerHTML='<p>'+esc(q)+'</p><div class="malysh-row">'+a.map((x,i)=>'<button type="button" class="btn" data-a="'+i+'">'+esc(x)+'</button>').join('')+'</div>';el('quiz-answer').textContent='';}
el('quiz').addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a||done)return;changed();done=true;const ok=Number(a.dataset.a)===PROVERKA[quiz][2];el('quiz-answer').textContent=(ok?'Верно! ':'Пока нет. ')+PROVERKA[quiz][3];});
el('quiz-next').addEventListener('click',()=>{quiz=(quiz+1)%PROVERKA.length;quizShow();});
fromSaved();controls();refresh();fold();quizShow();gotovo('malysh');
}
