import {translit,obratno,pasport,raskladka} from './engine/translit.js';
export async function zapusk(){
 const root=document.getElementById('translit');if(!root||root.dataset.gotovo)return;
 const {gotovo,schitaem}=await import('./engine/zadachka.js');const f=k=>root.querySelector('#tl-'+k);
 const update=()=>{const s=f('text').value,back=f('dir').value==='back',mode=f('mode').value;
  try{const out=back?obratno(s,mode):translit(s,mode);f('result').value=out;f('message').textContent=!s?'Введите текст.':!out?'Нет символов для результата.':back?'Обратный результат приблизителен: проверьте е, ё, й, ы, мягкий и твёрдый знаки.':'';f('copy').disabled=!out;f('swap').disabled=!out||out.length>20000;}
  catch(e){f('result').value='';f('message').textContent=e.message;f('copy').disabled=f('swap').disabled=true;}
 };
 function fio(){try{const t=pasport(f('fio').value);f('fio-result').textContent=t||'Введите ФИО.';f('fio-copy').disabled=!t;f('fio-copy').dataset.valid=t?'1':'';}catch(e){f('fio-result').textContent=e.message;f('fio-copy').disabled=true;f('fio-copy').dataset.valid='';}}
 function keyboard(){try{f('kb-result').value=raskladka(f('kb-text').value,f('kb-dir').value);f('kb-note').textContent=f('kb-text').value?'':'Введите текст.';}catch(e){f('kb-result').value='';f('kb-note').textContent=e.message;}}
 const changed=fn=>()=>{schitaem('translit');fn();};
 for(const id of ['text','dir','mode'])f(id).addEventListener(id==='text'?'input':'change',changed(update));
 f('fio').addEventListener('input',changed(fio));for(const id of ['kb-text','kb-dir'])f(id).addEventListener(id==='kb-text'?'input':'change',changed(keyboard));
 f('swap').addEventListener('click',()=>{f('text').value=f('result').value;f('dir').value=f('dir').value==='back'?'forward':'back';schitaem('translit');update();});
 async function copy(text,note,field){try{await navigator.clipboard.writeText(text);note.textContent='Скопировано.';}catch{if(field){field.focus();field.select();}note.textContent='Скопируйте выделенный результат вручную.';}}
 f('copy').addEventListener('click',()=>copy(f('result').value,f('message'),f('result')));
 f('fio-copy').addEventListener('click',()=>{if(f('fio-copy').dataset.valid)copy(f('fio-result').textContent,f('fio-note'));});
 f('kb-copy').addEventListener('click',()=>copy(f('kb-result').value,f('kb-note'),f('kb-result')));
 update();fio();keyboard();gotovo('translit');
}
if(typeof document!=='undefined')zapusk();
