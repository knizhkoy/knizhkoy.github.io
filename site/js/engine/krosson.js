// Чистые функции: предсобранная сетка, нумерация, ввод, проверка и сохранение.
export const norm=s=>String(s).normalize('NFC').toUpperCase().replace(/Ё/g,'Е');
export const count=90;
export function number(v){const n=Number(v);if(!/^\d{1,2}$/.test(String(v).trim())||!Number.isInteger(n)||n<1||n>count)throw Error('Выберите номер от 1 до '+count+'.');return n;}
export const daily=(d=new Date())=>((Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)%count+count)%count)+1;
export function puzzle(id,defs,grids){
 id=number(id);const [size,placements]=grids[id-1],cells=Array(size*size).fill(null),words=[];
 for(const [i,r,c,d] of placements){const [answer,clue,level,topic]=defs[i],s=norm(answer),keys=[];
  for(let j=0;j<s.length;j++){const key=(r+(d?j:0))*size+c+(d?0:j);if(!cells[key])cells[key]={letter:s[j],words:[],num:null};if(cells[key].letter!==s[j])throw Error('Пересечение не совпадает.');cells[key].words.push(words.length);keys.push(key);}
  words.push({answer:s,clue,level,topic,d,keys,index:words.length,num:0});
 }
 let n=0;for(let k=0;k<cells.length;k++){const cell=cells[k];if(!cell)continue;const start=cell.words.filter(i=>words[i].keys[0]===k);if(start.length){cell.num=++n;start.forEach(i=>words[i].num=n);}}
 const ordered=words.map(w=>w.index).sort((a,b)=>words[a].d-words[b].d||words[a].num-words[b].num);
 return {id,size,cells,words,ordered};
}
export function initial(p){const active=p.ordered[0];return {id:p.id,letters:{},active,pos:p.words[active].keys[0],hints:0,revealed:false};}
export function restore(p,obj){const s=initial(p);if(!obj||Number(obj.id)!==p.id)return s;const letters={};
 if(obj.letters&&typeof obj.letters==='object')for(const [k,v] of Object.entries(obj.letters)){const i=Number(k),t=norm(v);if(Number.isInteger(i)&&p.cells[i]&&/^[А-Я]$/.test(t))letters[i]=t;}
 const tryActive=Number(obj.active),active=Number.isInteger(tryActive)&&p.words[tryActive]?tryActive:s.active,pos=Number(obj.pos);return {...s,letters,active,pos:p.words[active].keys.includes(pos)?pos:p.words[active].keys[0],hints:Number.isInteger(obj.hints)&&obj.hints>=0?obj.hints:0,revealed:obj.revealed===true};}
export function stats(p,s){const good=p.words.filter(w=>w.keys.every(k=>s.letters[k]===p.cells[k].letter)).length,filled=Object.keys(s.letters).length;return {good,total:p.words.length,filled,complete:good===p.words.length};}
const nextPos=(p,s,delta)=>{const w=p.words[s.active],i=w.keys.indexOf(s.pos),pos=w.keys[Math.min(w.keys.length-1,Math.max(0,i+delta))];return {...s,pos};};
export function action(p,s,a){s=restore(p,s);const letters={...s.letters};
 switch(a.type){
 case 'select':{const k=Number(a.key),c=p.cells[k];if(!c)return s;let i=c.words.includes(s.active)?s.active:c.words[0];if(s.pos===k&&c.words.length===2)i=c.words.find(n=>n!==i);return {...s,active:i,pos:k};}
 case 'word':{const i=Number(a.word);if(!p.words[i])return s;return {...s,active:i,pos:p.words[i].keys[0]};}
 case 'next':{const i=p.ordered.indexOf(s.active),k=p.ordered[(i+(a.delta<0?-1:1)+p.ordered.length)%p.ordered.length];return {...s,active:k,pos:p.words[k].keys[0]};}
 case 'letter':{const t=norm(a.letter);if(!/^[А-Я]$/.test(t))return s;letters[s.pos]=t;return nextPos(p,{...s,letters},1);}
 case 'backspace':{let q=s;if(!letters[s.pos])q=nextPos(p,s,-1);delete letters[q.pos];return {...q,letters};}
 case 'delete':delete letters[s.pos];return {...s,letters};
 case 'arrow':{const dr=a.dir==='up'?-1:a.dir==='down'?1:0,dc=a.dir==='left'?-1:a.dir==='right'?1:0;if(!dr&&!dc)return s;const r=Math.floor(s.pos/p.size)+dr,c=s.pos%p.size+dc;if(r<0||c<0||r>=p.size||c>=p.size)return s;const k=r*p.size+c,cell=p.cells[k];if(!cell)return s;const w=cell.words.find(i=>p.words[i].d===(dr?1:0));return {...s,active:w===undefined?cell.words[0]:w,pos:k};}
 case 'letterHint':letters[s.pos]=p.cells[s.pos].letter;return nextPos(p,{...s,letters,hints:s.hints+1},1);
 case 'wordHint':for(const k of p.words[s.active].keys)letters[k]=p.cells[k].letter;return {...s,letters,hints:s.hints+1};
 case 'reveal':p.cells.forEach((c,i)=>{if(c)letters[i]=c.letter;});return {...s,letters,revealed:true};
 case 'reset':return initial(p);
 default:return s;
 }}
export function validate(p){const errors=[],size=p.size,pairs=new Set(),wordSet=new Set(),connect=new Set([0]);for(const w of p.words){if(wordSet.has(w.answer))errors.push('повтор');wordSet.add(w.answer);if(w.keys.length!==w.answer.length)errors.push('длина');const delta=w.d?size:1;for(let j=1;j<w.keys.length;j++){if(w.keys[j]-w.keys[j-1]!==delta)errors.push('разрыв');pairs.add(w.keys[j-1]+':'+w.keys[j]);}
  for(const k of w.keys)if(!p.cells[k]||!p.cells[k].words.includes(w.index))errors.push('клетка');
  const a=w.keys[0],b=w.keys.at(-1);if(w.d?(a>=size&&p.cells[a-size]||b+size<p.cells.length&&p.cells[b+size]):(a%size!==0&&p.cells[a-1]||b%size!==size-1&&p.cells[b+1]))errors.push('продолжение');
 }
 for(let k=0;k<p.cells.length;k++){const c=p.cells[k];if(!c)continue;if(c.words.length>2||new Set(c.words.map(i=>p.words[i].d)).size!==c.words.length)errors.push('направление');if(k%size<size-1&&p.cells[k+1]&&!pairs.has(k+':'+(k+1)))errors.push('лишняя горизонталь');if(k+size<p.cells.length&&p.cells[k+size]&&!pairs.has(k+':'+(k+size)))errors.push('лишняя вертикаль');}
 let grew=true;while(grew){grew=false;for(const c of p.cells.filter(Boolean))if(c.words.some(i=>connect.has(i)))for(const i of c.words)if(!connect.has(i)){connect.add(i);grew=true;}}
 if(connect.size!==p.words.length)errors.push('несвязная сетка');let n=0;for(const c of p.cells.filter(Boolean)){const w=c.words.filter(i=>p.cells[p.words[i].keys[0]]===c);if(w.length){n++;if(c.num!==n||w.some(i=>p.words[i].num!==n))errors.push('номер');}else if(c.num!==null)errors.push('лишний номер');}
 return errors;}
