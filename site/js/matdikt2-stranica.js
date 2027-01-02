import { gotovo } from './engine/zadachka.js';
const root=document.getElementById('matdikt2');
if(root){
 const box=document.getElementById('matdikt2-controls');
 const adult=document.getElementById('matdikt2-adult');
 const pupil=document.getElementById('matdikt2-pupil');
 const fields=document.getElementById('matdikt2-fields');
 const select=document.createElement('select');select.id='matdikt2-choice';
 const label=document.createElement('label');label.htmlFor=select.id;label.textContent='Выберите диктант';
 const articles=[...adult.querySelectorAll('[data-series]')];
 for(const a of articles){const o=document.createElement('option');o.value=a.dataset.series;o.textContent=a.querySelector('h3').textContent;select.append(o);}
 const mode=document.createElement('button');mode.type='button';mode.textContent='Бланк ученика';mode.className='btn';
 const clear=document.createElement('button');clear.type='button';clear.textContent='Очистить бланк';clear.className='btn';
 const drafts=new Map();
 const vals=()=>[...fields.querySelectorAll('input')].map(x=>x.value);
 const fill=()=>{fields.replaceChildren();const draft=drafts.get(select.value)||[];
  for(let i=0;i<8;i++){const l=document.createElement('label');l.textContent=(i+1)+'. '; const input=document.createElement('input');input.type='text';input.inputMode='numeric';input.maxLength=3;input.autocomplete='off';input.value=draft[i]||'';l.append(input);fields.append(l);}
 };
 let selected=select.value;
 const change=()=>{drafts.set(selected,vals());selected=select.value;for(const a of articles){a.hidden=a.dataset.series!==selected;const d=a.querySelector('details');if(d)d.open=false;}fill();};
 select.addEventListener('change',change);mode.addEventListener('click',()=>{const isPupil=pupil.hidden;pupil.hidden=!isPupil;adult.hidden=isPupil;mode.textContent=isPupil?'Вопросы взрослому':'Бланк ученика';clear.hidden=!isPupil;});
 clear.hidden=true;clear.addEventListener('click',()=>{drafts.delete(selected);fill();});
 box.append(label,select,mode,clear);change();gotovo('matdikt2');
}
