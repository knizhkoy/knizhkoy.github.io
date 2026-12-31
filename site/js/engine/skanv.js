// Сканворд: вопросы находятся внутри сетки. Стрелка задаёт соседнюю
// первую клетку и направление чтения дальнейших букв.
export const DIRECTIONS={r:{sx:1,sy:0,dx:1,dy:0},d:{sx:0,sy:1,dx:0,dy:1},rd:{sx:1,sy:0,dx:0,dy:1},dr:{sx:0,sy:1,dx:1,dy:0}};
export const LETTERS='АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
export const normalize=v=>String(v??'').toUpperCase().replace(/Ё/g,'Е');
export function wordCells(w,h,q,d,n){
 const v=DIRECTIONS[d];if(!v||!Number.isInteger(q)||q<0||q>=w*h||!Number.isInteger(n)||n<2)return null;
 const {sx,sy,dx,dy}=v,x=q%w+sx,y=Math.floor(q/w)+sy,out=[];
 for(let i=0;i<n;i++){const a=x+dx*i,b=y+dy*i;if(a<0||a>=w||b<0||b>=h)return null;out.push(b*w+a);}return out;
}
export function inspect(data){
 const {w,h,words,letters,art}=data;const errors=[],owners=Array.from({length:w*h},()=>[]),questions=new Map(),answers=new Set();
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<3||h<3||letters.length!==w*h||!Array.isArray(words))return {errors:['Размер сетки'],owners,questions};
 for(let i=0;i<words.length;i++){
  const a=words[i],s=normalize(a.answer);if(answers.has(s))errors.push('Повтор: '+s);answers.add(s);
  if(!/^[А-ЯЁ]{2,16}$/.test(a.answer)||!a.short||a.short.length>26||!a.full||a.full.length>60)errors.push('Неверный вопрос: '+a.answer);
  if(questions.has(a.q)||letters[a.q]!=='.')errors.push('Занята клетка вопроса: '+a.q);questions.set(a.q,i);
  const cells=wordCells(w,h,a.q,a.dir,a.answer.length);if(!cells){errors.push('Стрелка за краем: '+a.answer);continue;}
  const d=DIRECTIONS[a.dir];
  cells.forEach((c,j)=>{if(normalize(letters[c])!==normalize(a.answer[j]))errors.push('Пересечение: '+a.answer);if(owners[c].some(k=>DIRECTIONS[words[k].dir].dx===d.dx))errors.push('Два слова в одном направлении');owners[c].push(i);});
  const first=cells[0],last=cells.at(-1),firstX=first%w,firstY=Math.floor(first/w),lastX=last%w,lastY=Math.floor(last/w);
  for(const [x,y] of [[firstX-d.dx,firstY-d.dy],[lastX+d.dx,lastY+d.dy]])if(x>=0&&x<w&&y>=0&&y<h&&letters[y*w+x]!=='.')errors.push('Нет границы слова: '+a.answer);
 }
 if(!Array.isArray(art)||new Set(art).size!==art.length)errors.push('Рисунки повторены');
 const artwork=new Set(art);
 for(let i=0;i<w*h;i++){if(letters[i]==='.') {if(questions.has(i)===artwork.has(i))errors.push('Незанятая клетка '+i);}else{if(!owners[i].length||questions.has(i)||artwork.has(i)||!/^[А-ЯЁ]$/.test(letters[i]))errors.push('Неверная белая клетка '+i);}}
 return {errors,owners,questions};
}
export function fresh(data){return {id:data.id,entries:Array(data.w*data.h).fill(''),revealed:[],selected:data.words[0]?.q??0,word:0,active:0,zoom:1};}
const isLetter=(data,i)=>Number.isInteger(i)&&i>=0&&i<data.letters.length&&data.letters[i]!=='.';
export function loadProgress(data,raw){
 if(!raw||raw.id!==data.id||!Array.isArray(raw.entries)||raw.entries.length!==data.letters.length||!Array.isArray(raw.revealed))return null;
 if(raw.entries.some((c,i)=>typeof c!=='string'||(c!==''&&(!isLetter(data,i)||!/^[А-ЯЁ]$/.test(c))))||raw.revealed.some(i=>!isLetter(data,i)||normalize(raw.entries[i])!==normalize(data.letters[i])))return null;
 const word=Number.isInteger(raw.word)&&raw.word>=0&&raw.word<data.words.length?raw.word:0;
 const cells=wordCells(data.w,data.h,data.words[word].q,data.words[word].dir,data.words[word].answer.length);
 const active=cells.includes(raw.active)?raw.active:cells[0];
 return {...raw,word,active,selected:data.words[word].q,zoom:[1,1.25,1.5,2].includes(raw.zoom)?raw.zoom:1,revealed:[...new Set(raw.revealed)]};
}
export function selectWord(data,p,i,active=null){
 if(!Number.isInteger(i)||i<0||i>=data.words.length)return p;
 const w=data.words[i],cells=wordCells(data.w,data.h,w.q,w.dir,w.answer.length);
 return {...p,word:i,selected:w.q,active:cells.includes(active)?active:cells.find(c=>!p.entries[c])??cells[0]};
}
export function selectCell(data,p,i){
 const g=inspect(data);if(g.questions.has(i))return selectWord(data,p,g.questions.get(i));
 const a=g.owners[i]??[];if(!a.length)return p;
 let k=a.includes(p.word)?p.word:a[0];if(p.active===i&&a.length>1)k=a.find(x=>x!==p.word)??k;
 return selectWord(data,p,k,i);
}
export function putLetter(data,p,letter){
 const c=String(letter).toUpperCase();if(!/^[А-ЯЁ]$/.test(c)||!isLetter(data,p.active))return p;
 const w=data.words[p.word],cells=wordCells(data.w,data.h,w.q,w.dir,w.answer.length),i=cells.indexOf(p.active);if(i<0)return p;
 const a=p.entries.slice();if(!p.revealed.includes(p.active))a[p.active]=c;
 return {...p,entries:a,active:cells[Math.min(i+1,cells.length-1)]};
}
export function erase(data,p){
 const w=data.words[p.word],cells=wordCells(data.w,data.h,w.q,w.dir,w.answer.length),i=cells.indexOf(p.active);if(i<0)return p;
 const a=p.entries.slice(),active=a[p.active]&&!p.revealed.includes(p.active)?p.active:cells[Math.max(0,i-1)];
 if(!p.revealed.includes(active))a[active]='';return {...p,entries:a,active};
}
export function reveal(data,p,all=false,whole=false){
 const w=data.words[p.word],cells=wordCells(data.w,data.h,w.q,w.dir,w.answer.length);
 const open=all?Array.from({length:data.letters.length},(_,i)=>i).filter(i=>isLetter(data,i)):whole?cells:[p.active];
 const a=p.entries.slice(),r=new Set(p.revealed);for(const i of open){if(!isLetter(data,i))continue;a[i]=data.letters[i];r.add(i);}return {...p,entries:a,revealed:[...r]};
}
export function result(data,p){
 let total=0,filled=0,correct=0;const wrong=[];
 for(let i=0;i<data.letters.length;i++)if(isLetter(data,i)){total++;const v=p.entries[i];if(v){filled++;if(normalize(v)===normalize(data.letters[i]))correct++;else wrong.push(i);}}
 return {total,filled,correct,wrong,won:correct===total};
}
export function lookup(dictionary,pattern,n=0){
 const s=normalize(pattern).replace(/\s+/g,'');if(!s&&!n)return [];
 if(!/^[А-Я?]*$/.test(s)||!Number.isInteger(n)||n<0||n>16||n&&s.length&&s.length!==n)return null;
 const len=n||s.length;return dictionary.filter(e=>normalize(e[0]).length===len&&(!s||[...s].every((c,i)=>c==='?'||c===normalize(e[0])[i])));
}
export function seeded(seed){let x=seed>>>0||1;return n=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)%n;};}
