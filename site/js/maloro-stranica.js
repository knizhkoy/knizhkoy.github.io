import {POLYA,OBRAZCY,KUSKI} from './engine/maloro-slova.js';
import {dannye,rasskaz,project,layout,voprosy,cropRect,FORMATS} from './engine/maloro.js';
import {vSvg} from './engine/list.js';
import {schitaem,gotovo} from './engine/zadachka.js';
const root=document.getElementById('maloro');
if(root){
const $=id=>root.querySelector('#mr-'+id), KEY='maloro-project-v1', pic=new Map(), edits={},sentenceEdits={},variants={};
let lastPages=[],lastStory=[],photoVersion=0;
const fieldKeys=['klass','kind','region',...POLYA.map(a=>a[0])];
const form=()=>Object.fromEntries(fieldKeys.map(k=>[k,$(k).value]));
function setFields(r){for(const k of fieldKeys)$(k).value=r[k]??'';}
function clearObject(o){for(const k of Object.keys(o))delete o[k];}
function msg(t){$('status').textContent=t;}
function make(tag,cls,t){const el=document.createElement(tag);if(cls)el.className=cls;if(t!==undefined)el.textContent=t;return el;}
function button(t,fn){const b=make('button','btn',t);b.type='button';b.addEventListener('click',fn);return b;}
function selectOpt(label,select){const l=make('label','mr-label',label);l.append(select);return l;}
function option(value,label,selected=false){const q=make('option','',label);q.value=String(value);q.selected=selected;return q;}
function renderQ(r){$('questions').replaceChildren(...voprosy(r).map(([q,a])=>{const d=make('details','mr-question');d.append(make('summary','',q),make('p','',a));return d;}));}
function renderStory(r,controls=true){
 const len=Number($('length').value);lastStory=rasskaz(r,len,variants,sentenceEdits);
 $('story').textContent=lastStory.map(a=>a.text).join(' ');
 if(controls){
   const frag=document.createDocumentFragment();
   lastStory.forEach((q,i)=>{
      const box=make('div','mr-sentence'),sel=make('select');sel.setAttribute('aria-label','Вариант предложения '+(i+1));
      q.options.forEach((s,j)=>sel.append(option(j,s,variants[q.i]===j||(j===0&&variants[q.i]===undefined))));
      if(sentenceEdits[q.i])sel.append(option('own','Мой текст',true));
      sel.addEventListener('change',()=>{if(sel.value!=='own'){delete sentenceEdits[q.i];variants[q.i]=Number(sel.value);renderStory(form());}});
      const ta=make('textarea','mr-input');ta.value=q.text;ta.maxLength=180;ta.rows=2;ta.setAttribute('aria-label','Предложение '+(i+1));ta.addEventListener('input',()=>{sentenceEdits[q.i]=ta.value;try{renderStory(form(),false);msg('');}catch(e){msg(e.message);}});
      box.append(selectOpt('Предложение '+(i+1),sel),ta,button('Вернуть фразу',()=>{delete sentenceEdits[q.i];delete variants[q.i];renderStory(form());}));frag.append(box);
   });$('sentence-edits').replaceChildren(frag);
 }
}
function jpegFor(img,frame){
 const a=cropRect(img.width,img.height,frame.w,frame.h),c=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(a.w,a.h));
 c.width=Math.max(1,Math.round(a.w*scale));c.height=Math.max(1,Math.round(a.h*scale));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,a.x,a.y,a.w,a.h,0,0,c.width,c.height);return c.toDataURL('image/jpeg',0.86);
}
function photo(id,file){
 if(!file)return;
 if((!file.type.startsWith('image/')&&!(!file.type&&/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name||'')))||file.size>20*1024*1024){msg('Выберите снимок размером до 20 МБ.');return;}
 const url=URL.createObjectURL(file),img=new Image(),version=photoVersion;
 img.onload=()=>{try{if(version!==photoVersion)return;const c=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));c.getContext('2d').drawImage(img,0,0,c.width,c.height);pic.set(id,c);renderPageViews(false);msg('Фото добавлено. Оно осталось на устройстве.');}catch(e){msg('Не удалось обработать снимок. Выберите другой.');}finally{URL.revokeObjectURL(url);}};
 img.onerror=()=>{URL.revokeObjectURL(url);msg('Не удалось открыть снимок. Попробуйте файл JPEG или PNG.');};img.src=url;
}
function svgMarkup(l,img){const f=l.frame;const content=img?'<image href="'+jpegFor(img,f)+'" x="'+f.x+'" y="'+f.y+'" width="'+f.w+'" height="'+f.h+'"/>':'';return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" role="img" aria-label="Предпросмотр листа А4">'+content+vSvg(l.list)+'</svg>';}
function renderPageViews(controls=true){
 const pages=project(form(),$('format').value,edits),layouts=pages.map((p,i)=>layout(p,i+1,pages.length,pic.has(p.id)));
 lastPages=pages.map((p,i)=>({...p,...layouts[i]}));const host=$('preview');
 if(controls){
   const frag=document.createDocumentFragment();
   lastPages.forEach((p,i)=>{
     const card=make('section','mr-sheet'),h=make('h3','',i+1+'. '+p.title),svg=make('div','mr-paper');svg.dataset.page=p.id;svg.innerHTML=svgMarkup(p,pic.get(p.id));
     const d=make('details','mr-edit');d.append(make('summary','','Редактировать страницу '+(i+1)));
     const title=make('input','mr-input');title.type='text';title.value=p.title;title.maxLength=60;title.setAttribute('aria-label','Заголовок страницы '+(i+1));
     const body=make('textarea','mr-input');body.value=p.lines.join('\n');body.rows=5;body.maxLength=480;body.setAttribute('aria-label','Текст страницы '+(i+1));
     const update=()=>{edits[p.id]={title:title.value,body:body.value};try{renderPageViews(false);msg('');}catch(e){msg(e.message);}};
     title.addEventListener('input',update);body.addEventListener('input',update);
     const photoInput=make('input','mr-input');photoInput.type='file';photoInput.accept='image/*';photoInput.setAttribute('aria-label','Фото для страницы '+(i+1));photoInput.addEventListener('change',()=>photo(p.id,photoInput.files[0]));
     d.append(selectOpt('Заголовок',title),selectOpt('Текст (до 480 знаков)',body),selectOpt('Выберите снимок',photoInput),button('Убрать фото',()=>{photoVersion++;pic.delete(p.id);photoInput.value='';renderPageViews(false);}),button('Вернуть исходный текст',()=>{delete edits[p.id];renderPageViews();}));
     card.append(h,svg,d);frag.append(card);
   });host.replaceChildren(frag);
 }else{
   for(const p of lastPages){const svg=Array.from(host.querySelectorAll('.mr-paper')).find(el=>el.dataset.page===p.id);if(svg)svg.innerHTML=svgMarkup(p,pic.get(p.id));}
 }
 $('ready').textContent='Готовый проект: '+pages.length+(pages.length===1?' лист':pages.length===2?' листа':' листов');
}
function render(){try{const r=form();dannye(r);renderPageViews();renderStory(r);renderQ(r);msg('');}catch(e){msg(e.message||'Проверьте заполненные поля.');}}
root.addEventListener('input',e=>{if(fieldKeys.includes(e.target.id.replace(/^mr-/,''))){schitaem('maloro');render();}});
for(const key of ['kind','klass','region'])$(key).addEventListener('change',()=>{schitaem('maloro');render();});
$('length').addEventListener('change',()=>{try{renderStory(form());msg('');}catch(e){msg(e.message);}});
$('format').addEventListener('change',()=>{try{renderPageViews();msg('');}catch(e){msg(e.message);}});
function usePreset(i){setFields(OBRAZCY[i]);clearObject(edits);clearObject(sentenceEdits);clearObject(variants);photoVersion++;pic.clear();render();}
$('example1').addEventListener('click',()=>{schitaem('maloro');usePreset(0);});
$('example2').addEventListener('click',()=>{schitaem('maloro');usePreset(1);});
for(const k of Object.keys(KUSKI))$('pick-'+k).addEventListener('change',e=>{if(e.target.value){$(k).value=e.target.value;e.target.value='';schitaem('maloro');render();}});
$('remember').addEventListener('click',()=>{try{dannye(form());localStorage.setItem(KEY,JSON.stringify({enabled:true,fields:form(),edits,variants,sentenceEdits,length:$('length').value,format:$('format').value}));msg('Текст запомнен на этом устройстве. Фото не сохраняются.');}catch(e){msg('Не удалось запомнить текст. Скачайте его вместо сохранения.');}});
$('forget').addEventListener('click',()=>{try{localStorage.removeItem(KEY);}catch(e){msg('Не удалось стереть сохранённое в браузере.');return;}usePreset(0);msg('Сохранённый текст и снимки удалены. Показан образец.');});
function restore(){try{const s=JSON.parse(localStorage.getItem(KEY));if(!s||s.enabled!==true)return;const r=dannye(s.fields);setFields(r);for(const id of ['cover','place','nature','favorite','fame','people','drawing','end','one','poster1','poster2'])if(s.edits?.[id]&&typeof s.edits[id]==='object'){const q=s.edits[id];if(typeof q.title==='string'&&typeof q.body==='string')edits[id]={title:q.title,body:q.body};}for(let i=0;i<12;i++){if(s.variants?.[i]===1)variants[i]=1;if(typeof s.sentenceEdits?.[i]==='string')sentenceEdits[i]=s.sentenceEdits[i];}if(['5','8','12'].includes(s.length))$('length').value=s.length;if(Object.prototype.hasOwnProperty.call(FORMATS,s.format))$('format').value=s.format;}catch(e){}}
function downloadText(){try{const text=rasskaz(form(),Number($('length').value),variants,sentenceEdits).map(q=>q.text).join('\n');const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='moya-malaya-rodina.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);}catch(e){msg(e.message);}}
$('download-text').addEventListener('click',downloadText);
$('download-pdf').addEventListener('click',async()=>{try{
 renderPageViews(false);$('download-pdf').disabled=true;msg('Готовим PDF…');
 const [{listyPdf},{savePdf}]=await Promise.all([import('./engine/list-pdf.js'),import('./save-pdf.js')]);
 const fonts=await Promise.all(['PTSans-Regular.ttf','PTSans-Bold.ttf'].map(async n=>{const r=await fetch('../../fonts/'+n);if(!r.ok)throw new Error('Шрифт не загрузился.');return new Uint8Array(await r.arrayBuffer());}));
 const photos={},pages=lastPages;
 for(let i=0;i<pages.length;i++){const p=pages[i],im=pic.get(p.id);if(im){const u=jpegFor(im,p.frame),bytes=Uint8Array.from(atob(u.split(',')[1]),x=>x.charCodeAt(0));photos[i]={jpg:bytes,...p.frame};}}
 const bytes=await listyPdf(pages.map(p=>p.list),fonts,'Моя малая родина',photos);savePdf(bytes,'moya-malaya-rodina.pdf',$('download-pdf'));msg('PDF готов.');
 }catch(e){msg(e.message||'Не удалось создать PDF.');}finally{$('download-pdf').disabled=false;}});
setFields(OBRAZCY[0]);restore();render();gotovo('maloro');
}
