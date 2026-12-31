import {norm,find,mask,answers,check,newGame,restore,seedVal,shuffle,points,hint,WORDS} from './engine/slova.js';
const KEY='kn-slova-iz-slova-v1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const group=a=>{const m=new Map();for(const w of a){if(!m.has(w.length))m.set(w.length,[]);m.get(w.length).push(w);}return Array.from(m.entries()).sort((a,b)=>a[0]-b[0]).map(([n,words])=>'<p><b>'+n+(n<5?' буквы':' букв')+':</b> '+words.sort((a,b)=>a.localeCompare(b,'ru')).map(esc).join(', ')+'</p>').join('');};
export async function zapusk(){const root=document.getElementById('slova');if(!root||root.dataset.gotovo)return;const {gotovo,schitaem}=await import('./engine/zadachka.js');const f=k=>root.querySelector('#sl-'+k);
 let state=null;try{state=restore(localStorage.getItem(KEY));}catch{}if(!state)state=newGame(1);let possible=answers(state.word);
 function save(){try{localStorage.setItem(KEY,JSON.stringify({seed:state.seed,found:state.found,turn:state.turn,draft:state.draft}));}catch{}}
 function render(){f('word').textContent=state.word.toUpperCase();f('seed').value=String(state.seed);f('draft').value=state.draft;const tiles=shuffle(state.word,state.seed,state.turn),used=new Map();for(const c of norm(state.draft))used.set(c,(used.get(c)||0)+1);f('tiles').innerHTML=tiles.map((c,i)=>{const k=norm(c),q=used.get(k)||0;if(q)used.set(k,q-1);return '<button type="button" class="btn slova-tile" data-letter="'+esc(c)+'" '+(q?'disabled':'')+' aria-label="Буква '+esc(c.toUpperCase())+'">'+esc(c.toUpperCase())+'</button>';}).join('');f('count').textContent='Найдено '+state.found.length+' из '+possible.length+' · осталось '+(possible.length-state.found.length);f('score').textContent='Очки: '+points(state.found);f('found').innerHTML=state.found.length?group([...state.found]):'<p class="hint">Здесь появятся найденные слова.</p>';f('hint').disabled=state.found.length===possible.length;save();}
 function action(){schitaem('slova');}
 function input(){state.draft=f('draft').value.toLowerCase().normalize('NFC');if(state.draft.length>state.word.length)state.draft=state.draft.slice(0,state.word.length);const v=state.draft;render();f('draft').value=v;}
 function submit(){action();const q=check(state.word,state.draft,state.found);f('message').textContent=q.msg;if(q.ok){state.found.push(q.word);state.draft='';}render();}
 function next(seed){try{state=newGame(seed);possible=answers(state.word);f('message').textContent='Новая партия.';render();action();}catch(e){f('message').textContent=e.message;}}
 f('tiles').addEventListener('click',ev=>{const b=ev.target.closest('[data-letter]');if(!b||b.disabled)return;state.draft+=b.dataset.letter;f('message').textContent='';action();render();});
 f('draft').addEventListener('input',()=>{action();input();});f('form').addEventListener('submit',e=>{e.preventDefault();submit();});
 f('shuffle').addEventListener('click',()=>{state.turn=(state.turn+1)%100001;action();render();});
 f('clear').addEventListener('click',()=>{state.draft='';f('message').textContent='';action();render();});
 f('hint').addEventListener('click',()=>{const h=hint(state.word,state.found);f('message').textContent=h?'Подсказка: '+h.first.toUpperCase()+', '+h.length+' букв.':'Все слова найдены!';action();});
 f('new').addEventListener('click',()=>next(state.seed===4294967295?1:state.seed+1));f('repeat').addEventListener('click',()=>next(f('seed').value));
 const full=()=>{const a=f('game').classList.toggle('slova-full');f('full').textContent=a?'Выйти из полного экрана':'Во весь экран';f('full').setAttribute('aria-pressed',a?'true':'false');};f('full').addEventListener('click',full);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&f('game').classList.contains('slova-full'))full();});
 function search(){try{const a=find(f('letters').value);f('letters-result').innerHTML='<p>Найдено: '+a.length+'</p>'+group(a);}catch(e){f('letters-result').textContent=e.message;}}
 function masks(){try{const a=mask(f('mask').value,f('len').value);f('mask-result').innerHTML='<p>Найдено: '+a.length+'</p>'+group(a);}catch(e){f('mask-result').textContent=e.message;}}
 f('letters').addEventListener('input',()=>{action();search();});for(const k of ['mask','len'])f(k).addEventListener('input',()=>{action();masks();});render();search();masks();gotovo('slova');}
if(typeof document!=='undefined')zapusk();
