import {temy,sobrat,layoutList,plan,layoutPlan,ochistitImya,ochistitKlass,PREDMETY} from './engine/rablist.js';
import {vSvg} from './engine/list.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id);
const root=$('rablist'),g=Number(root.dataset.klass);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let sheet=null,seed=1;
const theme=$('rl-tema');
const options=(subject,old='')=>{const ts=temy(g,subject);theme.innerHTML=ts.map(t=>'<option value="'+esc(t.id)+'">'+esc(t.title)+'</option>').join('');if(ts.some(t=>t.id===old))theme.value=old;};
function svg(pages,label){
 return pages.map((q,i)=>'<div class="rlist-preview"><svg viewBox="0 0 210 297" role="img" aria-label="'+esc(label)+', лист '+(i+1)+'"><path d="M0 0H210V297H0Z" fill="white"/>'+vSvg(q)+'</svg></div>').join('');
}
function render(){
 const status=$('rl-status'),answer=$('rl-answers');
 if(!sheet?.ok){status.textContent=sheet?.error||'Выберите тему.';$('rl-preview').innerHTML='';$('rl-answer-preview').innerHTML='';$('rl-pdf').disabled=true;$('rl-key-pdf').disabled=true;answer.hidden=true;return;}
 const pages=layoutList(sheet);$('rl-preview').innerHTML=svg(pages,'Рабочий лист');
 $('rl-answer-preview').innerHTML=svg(layoutList(sheet,true),'Ответы');answer.hidden=false;answer.open=false;
 status.textContent='Готово: '+sheet.cards.length+' '+(sheet.cards.length===4?'задания':'заданий')+'. '+pages.length+' '+(pages.length===1?'лист А4':'листа А4')+'. Номер листа: '+sheet.seed+'.';
 $('rl-pdf').disabled=false;$('rl-key-pdf').disabled=false;
}
function generate(){
 sheet=sobrat(g,$('rl-subject').value,theme.value,$('rl-difficulty').value,$('rl-count').value,seed,$('rl-name').value,$('rl-class').value);
 render();
}
$('rl-subject').onchange=()=>{schitaem('rablist');options($('rl-subject').value);seed++;generate();};
for(const id of ['rl-tema','rl-difficulty','rl-count'])$(id).onchange=()=>{schitaem('rablist');seed++;generate();};
for(const id of ['rl-name','rl-class'])$(id).oninput=()=>{schitaem('rablist');if(sheet?.ok){sheet={...sheet,name:ochistitImya($('rl-name').value),klassText:ochistitKlass($('rl-class').value)};render();}};
$('rl-new').onclick=()=>{schitaem('rablist');seed=seed===4294967295?1:seed+1;generate();};
const getPlan=()=>plan(g,$('rl-weeks').value,Object.keys(PREDMETY).filter(s=>$('rl-plan-'+s).checked));
function renderPlan(){
 const p=getPlan();const node=$('rl-plan-preview');if(!p.ok){node.textContent=p.error;$('rl-plan-pdf').disabled=true;return;}
 node.innerHTML=Array.from({length:p.weeks},(_,i)=>'<details '+(i===0?'open':'')+'><summary>Неделя '+(i+1)+'</summary><table class="rlist-plan-table"><tbody>'+p.rows.slice(i*7,i*7+7).map((r,j)=>'<tr><th scope="row">'+r.day+'</th><td><label class="rlist-check rlist-day"><input type="checkbox" id="rl-day-'+(i*7+j)+'"><span><b>'+esc(r.subject)+'</b><br>'+esc(r.title)+'</span></label></td></tr>').join('')+'</tbody></table></details>').join('');
 $('rl-plan-pdf').disabled=false;
}
for(const id of ['rl-weeks','rl-plan-mat','rl-plan-rus','rl-plan-mir'])$(id).onchange=()=>{schitaem('rablist');renderPlan();};
export async function pdfList(pages,title){
 try{
 const [{listyPdf},{shrift}]=await Promise.all([import('./engine/list-pdf.js'),import('./engine/holst.js')]);const fonts=await Promise.all(['Regular','Bold'].map(async s=>new Uint8Array(await shrift(s))));return await listyPdf(pages,fonts,title);
 }catch(first){
 const [{PDFDocument},{holst}]=await Promise.all([import('pdf-lib'),import('./engine/holst.js')]);
 const doc=await PDFDocument.create(),k=72/25.4;doc.setTitle(title);
 for(const page of pages){const canvas=await holst(page,{okno:[0,0,210,297],k:200/25.4,vid:q=>({vnutri:q.c||'#222222'}),fon:'#fff'});try{const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PDF')),'image/png'));const image=await doc.embedPng(await blob.arrayBuffer());doc.addPage([210*k,297*k]).drawImage(image,{x:0,y:0,width:210*k,height:297*k});}finally{canvas.width=canvas.height=1;}}
 return doc.save();
 }
}
async function save(button,pages,title,filename,msg){
 button.disabled=true;$(msg).textContent='Собираем PDF…';
 try{const {savePdf}=await import('./save-pdf.js');const bytes=await pdfList(pages,title);await savePdf(bytes,filename,button);$(msg).textContent='PDF собран.';}
 catch{$(msg).textContent='Не получилось собрать PDF. Попробуйте ещё раз.';}
 finally{button.disabled=false;}
}
$('rl-pdf').onclick=()=>{if(sheet?.ok){schitaem('rablist');return save($('rl-pdf'),layoutList(sheet),'Рабочий лист · '+g+' класс','rabochiy-list-'+g+'-klass.pdf','rl-pdf-msg');}};
$('rl-key-pdf').onclick=()=>{if(sheet?.ok){schitaem('rablist');return save($('rl-key-pdf'),layoutList(sheet,true),'Ответы · '+g+' класс','otvety-'+g+'-klass.pdf','rl-pdf-msg');}};
$('rl-plan-pdf').onclick=()=>{const p=getPlan();if(p.ok){schitaem('rablist');return save($('rl-plan-pdf'),layoutPlan({...p,rows:p.rows.map((r,i)=>({...r,done:!!$('rl-day-'+i)?.checked}))}),'Лист в день · '+g+' класс','plan-rabochih-listov-'+g+'-klass.pdf','rl-plan-msg');}};
options($('rl-subject').value);generate();renderPlan();gotovo('rablist');
