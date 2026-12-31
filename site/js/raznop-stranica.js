import { REGIONY,region,TEMY,NAZVANIYA,GRUPPY,obrazec,normalize,zagotovki,project,parts,speech,questions,textProject } from './engine/raznop.js';
import { vSvg } from './engine/list.js';
const KEY='raznop-proekt-v1', ROOT='raznop';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=blob=>URL.createObjectURL(blob);
function download(blob,name){const a=document.createElement('a');a.href=url(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);}
export async function cropImage(file){
 if(!file||!/^image\/(jpeg|png|webp|gif|bmp|heic|heif|avif)$/i.test(file.type)||file.size>30*1024*1024)throw Error('Файл не подходит. Выберите снимок до 30 МБ.');
 const objectURL=url(file);
 try{
  const img=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Этот снимок не открылся. Выберите другой.'));im.src=objectURL;});
  const ratio=170/95,w=img.naturalWidth,h=img.naturalHeight,sw=Math.min(w,h*ratio),sh=sw/ratio;
  const c=document.createElement('canvas');c.width=Math.min(1600,Math.max(1,Math.floor(sw)));c.height=Math.max(1,Math.round(c.width/ratio));
  const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,(w-sw)/2,(h-sh)/2,sw,sh,0,0,c.width,c.height);
  const blob=await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Не получилось уменьшить снимок.')), 'image/jpeg', .86));
  return {blob,jpg:new Uint8Array(await blob.arrayBuffer()),src:url(blob),x:20,y:158,w:170,h:95};
 }finally{URL.revokeObjectURL(objectURL);}
}
export function init(root){
 let a=normalize(obrazec), photos={}, count=8, sentences=[], selected=0, goal=()=>{}, counted=false, saving=false;
 // Read only a record previously saved by an explicit action.
 try {const saved=localStorage.getItem(KEY);if(saved)a=normalize(JSON.parse(saved));}catch{}
 const notify=t=>$('rp-status').textContent=t;
 import('./stats.js').then(m=>{goal=m.goal||(()=>{});}).catch(()=>{});
 function schitaem(){if(!counted){counted=true;goal('start',{mode:ROOT});}}
 const field=(id,val)=>$(id).value=val;
 const sync=()=>{field('rp-imya',a.imya);field('rp-klass',a.klass);field('rp-region',a.region);};
 function getInput(){a={...a,imya:$('rp-imya').value,klass:$('rp-klass').value,region:Number($('rp-region').value)};}
 function observe(){
   const r=region(a.region);
   $('rp-observations').innerHTML=GRUPPY.map(k=>'<fieldset><legend>'+NAZVANIYA[k]+'</legend>'+r[k].map((s,i)=>'<label class="raznop-check"><input type="checkbox" id="rp-ob-'+k+'-'+i+'" data-ob="'+esc(s)+'" '+(a.videl.includes(s)?'checked':'')+'><span>'+esc(s)+'</span></label>').join('')+'</fieldset>').join('');
 }
 function editor(){
  const p=project(a);
  $('rp-page-select').innerHTML=TEMY.map((t,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+(i+1)+'. '+esc(t)+'</option>').join('');
  $('rp-page-text').value=p[selected].text;
  $('rp-photo').value='';
  $('rp-remove-photo').disabled=!photos[selected];
 }
 function preview(){
   const pp=parts(a,photos,$('rp-placeholder').value);
   $('rp-preview').innerHTML=pp.map((p,i)=>'<figure><svg viewBox="0 0 210 297" role="img" aria-label="'+esc(TEMY[i])+'">'+(photos[i]?'<image href="'+esc(photos[i].src)+'" x="20" y="158" width="170" height="95" preserveAspectRatio="none"/>':'')+vSvg(p)+'</svg><figcaption>'+ (i+1)+'. '+esc(TEMY[i])+'</figcaption></figure>').join('');
   $('rp-region-display').textContent=region(a.region).nazv+' · '+region(a.region).zona;
 }
 function renderSpeech(reset=true){
   const opts=speech(a,count);
   if(reset)sentences=opts.map(x=>x[0]);
   $('rp-speech').innerHTML=sentences.map((s,i)=>'<label>Предложение '+(i+1)+'<textarea maxlength="460" data-s="'+i+'">'+esc(s)+'</textarea></label><button type="button" class="btn" data-alt="'+i+'">Другой вариант</button>').join('');
   $('rp-speech-text').textContent=sentences.join(' ');
 }
 function renderQuestions(){ $('rp-questions').innerHTML=questions(a).map(([q,o])=>'<details><summary>'+esc(q)+'</summary><p>'+esc(o)+'</p></details>').join(''); }
 function drawAll(){sync();observe();editor();preview();renderSpeech();renderQuestions();}
 $('rp-region').innerHTML=REGIONY.map(r=>'<option value="'+r.id+'">'+esc(r.nazv)+'</option>').join('');
 $('rp-imya').addEventListener('input',()=>{getInput();schitaem();editor();preview();renderSpeech();renderQuestions();});
 $('rp-klass').addEventListener('input',()=>{getInput();schitaem();editor();preview();});
 $('rp-region').addEventListener('change',()=>{getInput();schitaem();a.videl=[];a.teksty={};for(const p of Object.values(photos))URL.revokeObjectURL(p.src);photos={};selected=0;drawAll();notify('Регион изменён. Отметьте собственные наблюдения.');});
 $('rp-observations').addEventListener('change',()=>{schitaem();a.videl=[...$('rp-observations').querySelectorAll('input:checked')].map(x=>x.dataset.ob);delete a.teksty[8];editor();preview();renderSpeech();renderQuestions();});
 $('rp-page-select').addEventListener('change',()=>{selected=Number($('rp-page-select').value);editor();});
 $('rp-page-text').addEventListener('input',()=>{schitaem();a.teksty[selected]=$('rp-page-text').value;preview();renderSpeech();});
 $('rp-chunk').addEventListener('click',()=>{schitaem();const z=zagotovki(a)[selected];a.teksty[selected]=$('rp-page-text').value===z[0]?z[1]:z[0];editor();preview();});
 $('rp-placeholder').addEventListener('change',preview);
 $('rp-photo').addEventListener('change',async()=>{const file=$('rp-photo').files?.[0],idx=selected;if(!file)return;try{const r=await cropImage(file);if(photos[idx])URL.revokeObjectURL(photos[idx].src);photos[idx]=r;schitaem();editor();preview();notify('Снимок добавлен.');}catch(e){notify(e.message);}});
 $('rp-remove-photo').addEventListener('click',()=>{if(photos[selected]){URL.revokeObjectURL(photos[selected].src);delete photos[selected];}editor();preview();});
 $('rp-demo-k').addEventListener('click',()=>{for(const p of Object.values(photos))URL.revokeObjectURL(p.src);photos={};a=normalize({...obrazec,imya:'Коля'});selected=0;drawAll();});
 $('rp-demo-l').addEventListener('click',()=>{for(const p of Object.values(photos))URL.revokeObjectURL(p.src);photos={};a=normalize({...obrazec,imya:'Лена',region:74,videl:[],variant:1});selected=0;drawAll();});
 $('rp-save').addEventListener('click',()=>{try{getInput();localStorage.setItem(KEY,JSON.stringify(normalize(a)));notify('Текст сохранён на этом устройстве. Снимки не сохраняются.');}catch{notify('Браузер не разрешил сохранить текст.');}});
 $('rp-erase').addEventListener('click',()=>{try{localStorage.removeItem(KEY);}catch{}for(const p of Object.values(photos))URL.revokeObjectURL(p.src);photos={};a=normalize({...obrazec,imya:'',videl:[],teksty:{}});selected=0;drawAll();notify('Сохранённые данные стёрты.');});
 $('rp-text').addEventListener('click',()=>{getInput();download(new Blob([textProject(a)],{type:'text/plain;charset=utf-8'}),'Проект о природе.txt');schitaem();});
 $('rp-count').addEventListener('change',()=>{count=Number($('rp-count').value);renderSpeech();});
 $('rp-speech').addEventListener('input',e=>{if(e.target.matches('[data-s]')){sentences[Number(e.target.dataset.s)]=e.target.value;$('rp-speech-text').textContent=sentences.join(' ');}});
 $('rp-speech').addEventListener('click',e=>{if(e.target.matches('[data-alt]')){const i=Number(e.target.dataset.alt),opt=speech(a,count)[i];sentences[i]=sentences[i]===opt[0]?opt[1]:opt[0];renderSpeech(false);}});
 $('rp-speech-download').addEventListener('click',()=>download(new Blob([sentences.join(' ')],{type:'text/plain;charset=utf-8'}),'Рассказ о природе.txt'));
 $('rp-pdf').addEventListener('click',async()=>{if(saving)return;saving=true;const b=$('rp-pdf');b.disabled=true;notify('Собираем PDF…');try{getInput();const snapshot=parts(a,photos,$('rp-placeholder').value),fon=Object.fromEntries(Object.entries(photos).map(([i,p])=>[i,{jpg:p.jpg,x:p.x,y:p.y,w:p.w,h:p.h}]));const {listyPdf}=await import('./engine/list-pdf.js');const {shrift}=await import('./engine/holst.js');const fonts=await Promise.all(['Regular','Bold'].map(async n=>new Uint8Array(await shrift(n))));const bytes=await listyPdf(snapshot,fonts,'Разнообразие природы родного края',fon);const {savePdf}=await import('./save-pdf.js');await savePdf(bytes,'Разнообразие природы родного края.pdf',root);notify('PDF готов.');schitaem();}catch(e){notify('Не получилось собрать PDF. Попробуйте ещё раз.');console.error(e);}finally{b.disabled=false;saving=false;}});
 drawAll();root.dataset.gotovo='1';
}
if(typeof document!=='undefined'&&document.getElementById(ROOT))init(document.getElementById(ROOT));
