/**
 * Филворд и поиск слов. Самостоятельный ES-модуль без DOM, сети, eval,
 * lookbehind и внешних зависимостей (Safari 15, Node 20+).
 *
 * Оба метода возвращают {bukvy, slova}, bukvy[y][x] – одна русская буква,
 * slova – [{slovo,put:[[x,y],...]}], координаты с нуля, в порядке букв слова.
 * Вход: массив непустых русских слов (А–Я и Ё), пробелы по краям допустимы,
 * регистр не важен. Приводим к верхнему регистру, NFC, Ё не заменяем на Е;
 * одинаковые нормализованные слова объединяем. Слова от одной буквы.
 * Для пустого списка, неверного ввода или невозможной задачи кидаем Error.
 * Все случайные решения используют только переданный rnd(), 0 <= rnd() <= 1. Значение 1 приравнивается к последнему индексу.
 *
 * sozdat: ищет подмножество слов с суммарной длиной, равной площади поля.
 * Неиспользованные входные слова остаются за пределами поля, выбранные
 * перечислены в результате. Слова занимают непересекающиеся отрезки
 * непрерывного гамильтонова маршрута по четырём сторонам клеток,
 * весь прямоугольник заполнен без случайных букв-заглушек.
 * Маршрут строится змейкой с изменениями ориентации и концов пути;
 * допускаются прямые части, повороты и направление в любую сторону,
 * но не диагонали и не повторное посещение клетки.
 *
 * poisk: помещает ВСЕ уникальные слова (пересечения с одинаковой буквой
 * допустимы). По умолчанию разрешены вправо и вниз. Опции:
 * {napravleniya:{diagonali:true,obratnye:true}} – добавить обе диагонали
 * вниз и обратные к выбранным направлениям;
 * {napravleniya:[[1,0],[0,1],[1,1]]} – точный список разрешённых векторов;
 * вместо пары можно дать строку "вправо", "вниз", "влево", "вверх",
 * "вниз-вправо", "вниз-влево", "вверх-вправо", "вверх-влево" или стрелку.
 * Объект также принимает boolean вправо/вниз (vpravo/vniz) для выключения
 * базовых направлений. При проверке вхождений учитываются все восемь
 * прямых направлений, независимо от разрешённых для размещения.
 * У каждого входного слова ровно одно физическое вхождение: палиндромы
 * по тому же пути считаются один раз, слово из одной буквы – одна клетка.
 * Вложенное слово может использовать участок более длинного, если
 * вхождение единственное и его направление допустимо.
 *
 * Локальный консервативный список грубых сочетаний в poisk проверяется
 * во всех восьми направлениях, включая случайные буквы и пересечения.
 * Это фильтр основных выражений и частых форм, не обещание обнаружить
 * все существующие оскорбления. Совпадение внутри обычного слова также
 * запрещено, поэтому некоторые невинные слова придётся заменить.
 * sozdat не фильтрует случайные прямые сочетания: там другой вид задания.
 *
 * Лимиты: до 50 клеток по стороне, 2500 клеток для sozdat, 900 для poisk;
 * до 2000 слов для sozdat / 200 для poisk. Поиск слов использует
 * ограниченный детерминированный перебор, а не часы или Math.random:
 * при исчерпании бюджета честно сообщает, что решение не найдено.
 */
const MAX_SIDE=50, MAX_AREA=2500, MAX_SEARCH_AREA=900;
const MAX_WORDS=2000, MAX_SEARCH_WORDS=200;
const SEARCH_BUDGET=16000000;
const fail=msg=>{throw new Error(msg);};
const AXES=[[1,0],[0,1],[1,1],[-1,1]];
const reverse=s=>Array.from(s).reverse().join("");
const dirKey=(dx,dy)=>dx+","+dy;

// Минимальный локальный блок-лист распространённых грубых слов и форм.
// Блокируются прямые подстроки в обе стороны (Ё и Е перечислены отдельно).
const BLOCKED=Object.freeze([
  "ХУЙ","ХУЯ","ХУЮ","ХУЁ","ХУЕ","ХУИ","ХУЯР","ХУЙН","ХУЁВ","ХУЕВ",
  "ПИЗД","ПИЗЖ","ПИЗДА","ПИЗДЕЦ","ПИЗДЮК",
  "БЛЯ","БЛЯД","БЛЯТ","БЛЯХ",
  "ЕБАТЬ","ЁБАТЬ","ЕБАЛ","ЁБАЛ","ЕБАН","ЁБАН","ЕБАШ","ЁБАШ",
  "ЕБУЧ","ЁБУЧ","ЕБЛ","ЁБЛ","ЕБЕН","ЁБЕН","ЕБН","ЁБН","ЕБАС","ЁБАС",
  "ЕБУС","ЁБУС","ЕБИС","ЁБИС","ЕБЁМ","ЕБЕМ","ЕБЁТ","ЕБЕТ",
  "СУКА","СУКИ","СУКУ","СУКО","СУЧАР","СУЧКА","СУЧКИ","СУЧКУ",
  "МУДАК","МУДИЛ","МУДОП","ЗАЛУП","ПИДОР","ПИДАР","ПИДЕР",
  "ПЕДИК","ГАНДОН","ГОНДОН","ШЛЮХ","ШЛАВ","ЧМО","ЧМЫР",
  "ЖОП","ГОВН","ДЕРЬМ","СРАН","СРАК","СРУТ","СРАТЬ","НАСР",
  "ДЕБИЛ","УБЛЮД","УРОД","МРАЗ","СКОТИНА","ПАДЛА","ПАСКУД",
  "СВОЛОЧ","ШЛЮШ","ХЕР","ХРЕН","ТВАРЬ","ЗАСР","ОБОСР"
]);
const blockedPatterns=new Set(BLOCKED.flatMap(s=>[s,reverse(s)]));
const ALPHABET="АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ";
// Частоты – округлённые веса для выбора букв, а не статистическое обещание.
const WEIGHTS=[80,16,45,17,30,84,2,10,16,73,12,34,44,32,67,109,28,47,55,63,26,3,10,5,14,7,4,1,19,17,3,6,20];

function dims(w,h,maxArea) {
  if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>MAX_SIDE||h>MAX_SIDE)
    fail("Ширина и высота должны быть целыми числами от 1 до "+MAX_SIDE+".");
  if(w*h>maxArea)fail("Поле слишком большое: максимум "+maxArea+" клеток.");
  return w*h;
}
function validateWords(slova,maxWords,filterRude=false) {
  if(!Array.isArray(slova)||!slova.length)fail("Добавь хотя бы одно слово.");
  if(slova.length>maxWords)fail("Слишком много слов: максимум "+maxWords+".");
  const seen=new Set(),out=[];
  for(const raw of slova) {
    if(typeof raw!=="string")fail("Каждое слово должно быть строкой.");
    if(raw.length>10000)fail("Слишком длинное слово.");
    const s=raw.trim().normalize("NFC").toUpperCase();
    if(!/^[А-ЯЁ]+$/.test(s))fail("В словах допустимы только русские буквы А–Я и Ё, без пробелов, цифр и знаков.");
    if(filterRude)for(const b of blockedPatterns)
      if(s.includes(b))fail("Одно из слов содержит запрещённое грубое сочетание. Замени это слово.");
    if(!seen.has(s)){seen.add(s);out.push(s);}
  }
  return out;
}
function makeRandom(rnd) {
  if(typeof rnd!=="function")fail("Передай функцию rnd(), возвращающую число от 0 до 1.");
  function draw(){
    let v;
    try{v=rnd();}catch(e){fail("Функция rnd() завершилась ошибкой.");}
    if(typeof v!=="number"||!Number.isFinite(v)||v<0||v>1)
      fail("rnd() должна возвращать число от 0 до 1.");
    return v===1?1-Number.EPSILON:v;
  }
  const first=draw();let used=false;
  return ()=>{if(!used){used=true;return first;}return draw();};
}
const randomIndex=(n,r)=>Math.floor(r()*n);
function shuffle(a,r) {
  for(let i=a.length-1;i>0;i--){const j=randomIndex(i+1,r),v=a[i];a[i]=a[j];a[j]=v;}
  return a;
}
function coords(idx,w){return [idx%w,Math.floor(idx/w)];}
function boardRows(flat,w,h) {
  return Array.from({length:h},(_,y)=>flat.slice(y*w,(y+1)*w));
}
function subset(words,area,r) {
  const list=shuffle(words.filter(s=>s.length<=area),r);
  const prev=new Int32Array(area+1).fill(-1);prev[0]=-2;
  for(let i=0;i<list.length;i++){
    const len=list[i].length;
    for(let j=area;j>=len;j--)
      if(prev[j]===-1&&prev[j-len]!==-1)prev[j]=i;
    if(prev[area]!==-1)break;
  }
  if(prev[area]===-1)fail("Из этих слов нельзя заполнить поле полностью: не получается набрать ровно "+area+" букв. Измени размер поля или список слов.");
  const chosen=[];
  for(let total=area;total>0;){
    const v=list[prev[total]];chosen.push(v);total-=v.length;
  }
  return shuffle(chosen,r);
}
function snake(w,h,r) {
  const vertical=r()<0.5,flipA=r()<0.5,flipB=r()<0.5;
  const a=vertical?w:h,b=vertical?h:w,path=[];
  for(let i=0;i<a;i++){
    const ai=flipA?a-1-i:i;
    for(let j=0;j<b;j++){
      let bj=i%2?b-1-j:j;if(flipB)bj=b-1-bj;
      const x=vertical?ai:bj,y=vertical?bj:ai;
      path.push(y*w+x);
    }
  }
  if(r()<0.5)path.reverse();
  // Повороты конца гамильтонова пути: если последний элемент сосед
  // внутреннего, разворачиваем хвост после внутреннего элемента.
  // Не меняются ни покрытие клеток, ни ортогональная смежность.
  const pos=new Int32Array(path.length);
  const refresh=()=>{for(let i=0;i<path.length;i++)pos[path[i]]=i;};
  refresh();
  for(let attempt=0;attempt<Math.min(400,path.length*5);attempt++){
    if(r()<0.5){path.reverse();refresh();}
    const tail=path[path.length-1],x=tail%w,y=Math.floor(tail/w),cand=[];
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const xx=x+dx,yy=y+dy;
      if(xx>=0&&xx<w&&yy>=0&&yy<h){
        const place=pos[yy*w+xx];
        if(place<path.length-2)cand.push(place);
      }
    }
    if(!cand.length)continue;
    let i=cand[randomIndex(cand.length,r)]+1,j=path.length-1;
    while(i<j){const v=path[i];path[i]=path[j];path[j]=v;pos[path[i]]=i;pos[path[j]]=j;i++;j--;}
  }
  return path;
}
export function sozdat(slova,shirina,vysota,rnd) {
  const area=dims(shirina,vysota,MAX_AREA),words=validateWords(slova,MAX_WORDS),r=makeRandom(rnd);
  const chosen=subset(words,area,r),path=snake(shirina,vysota,r);
  const flat=new Array(area),result=[];
  let i=0;
  for(const slovo of chosen){
    const route=path.slice(i,i+slovo.length);i+=slovo.length;
    if(r()<0.5)route.reverse();
    for(let k=0;k<route.length;k++)flat[route[k]]=slovo[k];
    result.push({slovo,put:route.map(p=>coords(p,shirina))});
  }
  return {bukvy:boardRows(flat,shirina,vysota),slova:result};
}

const DIRECTION_NAMES={
  "вправо":[1,0],"→":[1,0],"vpravo":[1,0],"pravo":[1,0],"right":[1,0],
  "вниз":[0,1],"↓":[0,1],"vniz":[0,1],"down":[0,1],
  "влево":[-1,0],"←":[-1,0],"vlevo":[-1,0],"levo":[-1,0],"left":[-1,0],
  "вверх":[0,-1],"↑":[0,-1],"vverh":[0,-1],"up":[0,-1],
  "вниз-вправо":[1,1],"↘":[1,1],"vniz-vpravo":[1,1],
  "вниз-влево":[-1,1],"↙":[-1,1],"vniz-vlevo":[-1,1],
  "вверх-вправо":[1,-1],"↗":[1,-1],"vverh-vpravo":[1,-1],
  "вверх-влево":[-1,-1],"↖":[-1,-1],"vverh-vlevo":[-1,-1]
};
function directions(opts) {
  if(opts===undefined)opts={};
  if(!opts||typeof opts!=="object"||Array.isArray(opts))fail("Настройки направлений должны быть объектом.");
  for(const k of Object.keys(opts))if(k!=="napravleniya")fail("Неизвестная настройка: "+k+".");
  let value=opts.napravleniya, dirs=[];
  if(value===undefined)dirs=[[1,0],[0,1]];
  else if(Array.isArray(value)){
    for(const d of value){
      let pair=d;
      if(typeof d==="string")pair=DIRECTION_NAMES[d.trim().toLowerCase()];
      if(!Array.isArray(pair)||pair.length!==2||!pair.every(x=>Number.isInteger(x)&&Math.abs(x)<=1)||pair[0]===0&&pair[1]===0)
        fail("Неверное направление. Укажи стрелку, название или пару [dx,dy] с шагом 1.");
      dirs.push([pair[0],pair[1]]);
    }
  } else if(value&&typeof value==="object"){
    const keys={
      "vpravo":"right","вправо":"right","pravo":"right","right":"right",
      "vniz":"down","вниз":"down","down":"down",
      "diagonali":"diag","diagonalnye":"diag","diagonal":"diag","диагонали":"diag","диагональные":"diag",
      "obratnye":"reverse","obratno":"reverse","reverse":"reverse","обратные":"reverse"
    };
    const flags={right:true,down:true,diag:false,reverse:false},seen=new Set();
    for(const k of Object.keys(value)){
      const id=Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:undefined;
      if(!id||typeof value[k]!=="boolean"||seen.has(id))fail("Неизвестная или повторная настройка направления: "+k+".");
      seen.add(id);flags[id]=value[k];
    }
    if(flags.right)dirs.push([1,0]);if(flags.down)dirs.push([0,1]);
    if(flags.diag)dirs.push([1,1],[-1,1]);
    if(flags.reverse)dirs=dirs.concat(dirs.map(([dx,dy])=>[-dx,-dy]));
  } else fail("Укажи направления массивом или объектом настроек.");
  const seen=new Set();
  dirs=dirs.filter(([dx,dy])=>{const key=dirKey(dx,dy);if(seen.has(key))return false;seen.add(key);return true;});
  if(!dirs.length)fail("Разреши хотя бы одно направление.");
  return dirs;
}
function makeTrie(words) {
  const node=()=>({children:Object.create(null),ends:[]});
  const root=node();let longest=0;
  function insert(s,term){
    longest=Math.max(longest,s.length);
    let n=root;
    for(const c of s){if(!n.children[c])n.children[c]=node();n=n.children[c];}
    n.ends.push(term);
  }
  for(let id=0;id<words.length;id++){
    const w=words[id],back=reverse(w),pal=w===back;
    insert(w,{id,back:false,pal,len:w.length});
    if(!pal)insert(back,{id,back:true,pal,len:w.length});
  }
  for(const b of blockedPatterns)insert(b,{block:true,len:b.length});
  return {root,longest};
}
class SearchLimit extends Error {}
function weightedOrder(r) {
  const letters=Array.from(ALPHABET),weights=WEIGHTS.slice(),result=[];
  while(letters.length){
    let total=weights.reduce((a,b)=>a+b,0),pick=r()*total,j=0;
    while(j<weights.length-1&&pick>=weights[j]){pick-=weights[j];j++;}
    result.push(letters[j]);letters.splice(j,1);weights.splice(j,1);
  }
  return result;
}
export function poisk(slova,shirina,vysota,rnd,opts) {
  const w=shirina,h=vysota,area=dims(w,h,MAX_SEARCH_AREA);
  const words=validateWords(slova,MAX_SEARCH_WORDS,true),dirs=directions(opts),r=makeRandom(rnd);
  const allowed=new Set(dirs.map(([x,y])=>dirKey(x,y)));
  const possible=(len,dx,dy)=>(len-1)*Math.abs(dx)<w&&(len-1)*Math.abs(dy)<h;
  for(const s of words)if(!dirs.some(([dx,dy])=>possible(s.length,dx,dy)))
    fail("Слово «"+s+"» не помещается в заданных направлениях. Увеличь поле или измени настройки.");
  // Если два слова являются друг другу обратными, их единственные
  // физические вхождения должны быть тем же маршрутом. Без разрешения
  // хотя бы одной пары противоположных направлений это невозможно.
  const wordSet=new Set(words);
  if(words.some(s=>s!==reverse(s)&&wordSet.has(reverse(s)))&&
     !dirs.some(([dx,dy])=>allowed.has(dirKey(-dx,-dy))))
    fail("В списке есть два взаимно обратных слова. Для их единственных вхождений разреши противоположные направления.");
  const singles=words.filter(s=>s.length===1).length;
  if(singles===ALPHABET.length&&area>ALPHABET.length)
    fail("Все русские буквы уже являются отдельными словами. Дополнительные клетки неизбежно создадут повторные вхождения.");
  const board=new Array(area).fill(""),found=new Array(words.length).fill(null);
  const {root,longest}=makeTrie(words);
  const order=shuffle(words.map((_,i)=>i),r).sort((a,b)=>words[b].length-words[a].length);
  let budget=SEARCH_BUDGET;
  const spend=(n=1)=>{budget-=n;if(budget<0)throw new SearchLimit("Лимит поиска");};
  const inside=(x,y)=>x>=0&&x<w&&y>=0&&y<h;

  // Scan only matches touching at least one newly written cell. Because
  // placements never overwrite existing letters, all other matches persist.
  // Four fixed axes plus both directions in trie = all eight directions.
  function collect(changed) {
    const discovered=new Map();
    for(const idx of changed){
      const x=idx%w,y=Math.floor(idx/w);
      for(let axis=0;axis<AXES.length;axis++){
        const [dx,dy]=AXES[axis];
        for(let back=0;back<longest;back++){
          const sx=x-back*dx,sy=y-back*dy;
          if(!inside(sx,sy)||!board[sy*w+sx])break;
          let n=root;
          for(let k=0;k<longest;k++){
            spend();
            const xx=sx+k*dx,yy=sy+k*dy;
            if(!inside(xx,yy))break;
            const c=board[yy*w+xx];if(!c)break;
            n=n.children[c];if(!n)break;
            if(k<back||!n.ends.length)continue;
            for(const term of n.ends){
              if(term.block)return null;
              const id=term.id;
              const key=term.len===1?"cell:"+ (sy*w+sx):axis+":"+ (sy*w+sx)+":"+term.len;
              const old=found[id]||discovered.get(id);
              if(old){if(old.key!==key)return null;continue;}
              let rev=term.back;
              if(term.len>1){
                if(!allowed.has(dirKey(rev?-dx:dx,rev?-dy:dy))){
                  if(term.pal&&allowed.has(dirKey(-dx,-dy)))rev=true;
                  else return null;
                }
              }
              const put=[];
              for(let j=0;j<term.len;j++)put.push((sy+j*dy)*w+sx+j*dx);
              if(rev)put.reverse();
              discovered.set(id,{id,key,put});
            }
          }
        }
      }
    }
    return Array.from(discovered.values());
  }
  function apply(indices,letters) {
    // Validate first: no partial writes on a mismatch.
    for(let j=0;j<indices.length;j++){
      spend();const c=board[indices[j]];
      if(c&&c!==letters[j])return null;
    }
    const changed=[];
    for(let j=0;j<indices.length;j++){
      const idx=indices[j];if(!board[idx]){board[idx]=letters[j];changed.push(idx);}
    }
    const discovered=collect(changed);
    if(!discovered){for(const idx of changed)board[idx]="";return null;}
    for(const item of discovered)found[item.id]=item;
    return {changed,discovered};
  }
  function undo(tx) {
    for(const item of tx.discovered)found[item.id]=null;
    for(const idx of tx.changed)board[idx]="";
  }
  function placements(id) {
    const s=words[id],out=[],seen=new Set(),pal=s===reverse(s);
    for(const [dx,dy] of dirs){
      if(!possible(s.length,dx,dy))continue;
      if(s.length===1&&seen.size===area)break;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        spend();
        const xx=x+(s.length-1)*dx,yy=y+(s.length-1)*dy;
        if(!inside(xx,yy))continue;
        const start=y*w+x,end=yy*w+xx,key=Math.min(start,end)+":"+Math.max(start,end);
        if(pal&&seen.has(key))continue;
        if(pal)seen.add(key);
        const path=[];let overlap=0,ok=true;
        for(let k=0;k<s.length;k++){
          spend();const idx=(y+k*dy)*w+x+k*dx,c=board[idx];
          if(c&&c!==s[k]){ok=false;break;}
          if(c)overlap++;path.push(idx);
        }
        if(ok)out.push({path,overlap});
      }
    }
    return shuffle(out,r).sort((a,b)=>b.overlap-a.overlap);
  }
  function fill() {
    const blanks=shuffle(board.map((c,i)=>c?null:i).filter(i=>i!==null),r);
    const frames=new Array(blanks.length);
    let at=0;
    while(at<blanks.length){
      spend();
      let frame=frames[at];
      if(!frame){frame={letters:weightedOrder(r),next:0,tx:null};frames[at]=frame;}
      let ok=false;
      while(frame.next<frame.letters.length){
        const letter=frame.letters[frame.next++],tx=apply([blanks[at]],[letter]);
        if(!tx)continue;
        frame.tx=tx;ok=true;break;
      }
      if(ok){at++;if(at<frames.length)frames[at]=null;continue;}
      frames[at]=null;at--;
      if(at<0)return false;
      undo(frames[at].tx);frames[at].tx=null;
    }
    return true;
  }
  function solve() {
    spend();
    const id=order.find(i=>!found[i]);
    if(id===undefined)return fill();
    for(const candidate of placements(id)){
      const tx=apply(candidate.path,words[id]);
      if(!tx)continue;
      if(found[id]&&solve())return true;
      undo(tx);
    }
    return false;
  }
  try{
    if(!solve())fail("Не получается разместить все слова без повторов и запрещённых сочетаний. Измени размер поля, список слов или направления.");
  }catch(e){
    if(e instanceof SearchLimit)fail("Решение не найдено за допустимое число попыток. Увеличь поле, сократи список слов или разреши больше направлений.");
    throw e;
  }
  return {bukvy:boardRows(board,w,h),slova:words.map((slovo,id)=>({slovo,put:found[id].put.map(idx=>coords(idx,w))}))};
}

