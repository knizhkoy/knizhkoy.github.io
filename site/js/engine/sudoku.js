// sudoku.js – чистый ES-модуль (Safari 15 / Node 20). Все сетки – массивы
// строк-массивов целых цифр 0..размер, 0 означает пустую клетку.
// x – столбец, y – строка (оба с нуля). Для 6×6 блок = 2 строки × 3 столбца.
// reshit возвращает до двух различных решений; [] – решений нет.
// proverit возвращает координаты ВСЕХ повторов и, если передано zadanie,
// клеток, где изменена исходная ненулевая цифра; каждую клетку только раз.
// podskazka возвращает следующий доказуемый ход или null, если сетка
// заполнена, имеет противоречия или поддерживаемых логических приёмов недостаточно.
const fail=s=>{throw new Error(s);};
const boxes={4:[2,2],6:[2,3],9:[3,3]};
const levels=["лёгкий","средний","трудный","сложный"];
const pop=m=>{let n=0;while(m){m&=m-1;n++;}return n;};
const bit=d=>1<<(d-1);
const digit=m=>32-Math.clz32(m);
function geom(n){
  const shape=boxes[n];if(!shape)fail("Выберите размер 4, 6 или 9.");
  const [h,w]=shape,units=[],names=[],boxOf=i=>Math.floor(Math.floor(i/n)/h)*(n/w)+Math.floor((i%n)/w);
  for(let y=0;y<n;y++){units.push(Array.from({length:n},(_,x)=>y*n+x));names.push("строке "+(y+1));}
  for(let x=0;x<n;x++){units.push(Array.from({length:n},(_,y)=>y*n+x));names.push("столбце "+(x+1));}
  for(let b=0;b<n;b++){const unit=[];for(let i=0;i<n*n;i++)if(boxOf(i)===b)unit.push(i);units.push(unit);names.push("блоке "+(b+1));}
  const ids=Array.from({length:n*n},(_,i)=>[Math.floor(i/n),n+i%n,2*n+boxOf(i)]);
  const peers=ids.map(a=>[...new Set(a.flatMap(u=>units[u]))]);
  return {n,h,w,full:(1<<n)-1,units,names,ids,peers};
}
function read(setka){
  if(!Array.isArray(setka)||!boxes[setka.length])fail("Сетка должна быть квадратом 4×4, 6×6 или 9×9.");
  const n=setka.length,g=geom(n),a=[];
  for(const row of setka){
    if(!Array.isArray(row)||row.length!==n)fail("В каждой строке должно быть "+n+" клеток.");
    for(const x of row){if(!Number.isInteger(x)||x<0||x>n)fail("В клетке должна быть целая цифра от 0 до "+n+".");a.push(x);}
  }
  if(a.length!==n*n)fail("Неверная длина сетки.");
  return {a,g};
}
const matrix=(a,n)=>Array.from({length:n},(_,y)=>a.slice(y*n,y*n+n));
const coord=(i,n)=>({x:i%n,y:Math.floor(i/n)});
const loc=(i,n)=>"строка "+(Math.floor(i/n)+1)+", столбец "+(i%n+1);
function conflicts(a,g){
  const bad=new Set();
  for(const u of g.units){
    const by=Array.from({length:g.n+1},()=>[]);
    for(const i of u)if(a[i])by[a[i]].push(i);
    for(const group of by)if(group.length>1)for(const i of group)bad.add(i);
  }
  return bad;
}
export function proverit(setka,zadanie){
  const {a,g}=read(setka),bad=conflicts(a,g);
  if(zadanie!==undefined){
    const orig=read(zadanie);
    if(orig.g.n!==g.n)fail("Размер задания не совпадает с размером сетки.");
    for(let i=0;i<a.length;i++)if(orig.a[i]&&orig.a[i]!==a[i])bad.add(i);
  }
  return [...bad].sort((a,b)=>a-b).map(i=>coord(i,g.n));
}
function solveFlat(init,g){
  const a=init.slice(),used=Array(g.units.length).fill(0),out=[];
  for(let i=0;i<a.length;i++)if(a[i]){
    const m=bit(a[i]);if(g.ids[i].some(u=>used[u]&m))return [];
    for(const u of g.ids[i])used[u]|=m;
  }
  let visits=0;
  function search(){
    if(out.length>=2)return;
    if(++visits>2000000)fail("Проверка этой сетки требует слишком большого перебора.");
    let best=-1,bm=0,size=g.n+1;
    for(let i=0;i<a.length;i++)if(!a[i]){
      const m=g.full&~(used[g.ids[i][0]]|used[g.ids[i][1]]|used[g.ids[i][2]]);
      const p=pop(m);
      if(!p)return;
      if(p<size){best=i;bm=m;size=p;if(p===1)break;}
    }
    if(best<0){out.push(a.slice());return;}
    while(bm&&out.length<2){
      const m=bm&-bm;bm^=m;a[best]=digit(m);
      for(const u of g.ids[best])used[u]|=m;
      search();
      for(const u of g.ids[best])used[u]^=m;
      a[best]=0;
    }
  }
  search();return out;
}
export function reshit(setka){const {a,g}=read(setka);return solveFlat(a,g).map(x=>matrix(x,g.n));}
function state(a,g){
  const b=a.slice();
  if(conflicts(b,g).size)return null;
  const masks=b.map((d,i)=>{
    if(d)return 0;
    let blocked=0;for(const j of g.peers[i])if(b[j])blocked|=bit(b[j]);
    return g.full&~blocked;
  });
  return {b,masks,g};
}
function place(s,i,d){
  const m=bit(d);s.b[i]=d;s.masks[i]=0;
  for(const j of s.g.peers[i])if(!s.b[j])s.masks[j]&=~m;
}
function allowed(s,i){return !s.b[i]&&s.masks[i];}
function impossible(s){
  const {b,masks,g}=s;
  if(b.some((d,i)=>!d&&!masks[i]))return true;
  for(const u of g.units){
    let present=0;
    for(const i of u)present|=b[i]?bit(b[i]):masks[i];
    if(present!==g.full)return true;
  }
  return false;
}
function naked(s){
  const {b,masks,g}=s;
  const i=b.findIndex((d,k)=>!d&&pop(masks[k])===1);
  if(i<0)return null;
  const d=digit(masks[i]);
  return {kind:"naked",i,d,why:"В клетке ("+loc(i,g.n)+") остаётся только цифра "+d+". Вы можете поставить её: остальные исключены цифрами в строке, столбце и блоке."};
}
function hidden(s){
  const {b,masks,g}=s;
  for(let u=0;u<g.units.length;u++){
    const unit=g.units[u];
    for(let d=1;d<=g.n;d++){
      if(unit.some(i=>b[i]===d))continue;
      const m=bit(d),opts=unit.filter(i=>!b[i]&&(masks[i]&m));
      if(opts.length===1){const i=opts[0];return {kind:"hidden",i,d,why:"В "+g.names[u]+" цифра "+d+" возможна только в этой клетке ("+loc(i,g.n)+"). Вы можете поставить "+d+"."};}
    }
  }
  return null;
}
function locked(s){
  const {b,masks,g}=s;
  for(let u=0;u<g.units.length;u++)for(let d=1;d<=g.n;d++){
    const m=bit(d),opts=g.units[u].filter(i=>!b[i]&&(masks[i]&m));
    if(opts.length<2)continue;
    for(const v of g.ids[opts[0]]){
      if(v===u||!opts.every(i=>g.ids[i].includes(v)))continue;
      const removed=g.units[v].filter(i=>!g.ids[i].includes(u)&&!b[i]&&(masks[i]&m));
      if(!removed.length)continue;
      for(const i of removed)masks[i]&=~m;
      return {kind:"locked",why:"В "+g.names[u]+" все возможные места для "+d+" находятся в "+g.names[v]+". Поэтому вы можете исключить "+d+" из клеток второй области, не входящих в первую: "+removed.map(i=>"("+loc(i,g.n)+")").join(", ")+"."};
    }
  }
  return null;
}
function pair(s){
  const {b,masks,g}=s;
  for(let u=0;u<g.units.length;u++){
    const unit=g.units[u];
    for(const i of unit){
      if(b[i]||pop(masks[i])!==2)continue;
      const m=masks[i],opts=unit.filter(j=>!b[j]&&masks[j]===m);
      if(opts.length!==2)continue;
      const removed=unit.filter(j=>!b[j]&&!opts.includes(j)&&(masks[j]&m));
      if(!removed.length)continue;
      for(const j of removed)masks[j]&=~m;
      const ds=[];for(let d=1;d<=g.n;d++)if(m&bit(d))ds.push(d);
      return {kind:"pair",why:"В "+g.names[u]+" две клетки ("+loc(opts[0],g.n)+" и "+loc(opts[1],g.n)+") содержат только возможные цифры "+ds.join(" и ")+". Эти цифры займут обе клетки, поэтому вы можете исключить их из остальных клеток этой области."};
    }
  }
  return null;
}
function logical(a,g,level){
  const s=state(a,g),stats={solved:false,invalid:false,naked:0,hidden:0,locked:0,pair:0,thin:0,empty:a.filter(d=>!d).length};
  if(!s){stats.invalid=true;return stats;}
  for(let k=0;k<=g.n*g.n*(g.n+1);k++){
    if(!s.b.includes(0)){stats.solved=true;return stats;}
    if(impossible(s)){stats.invalid=true;return stats;}
    let move=naked(s);
    if(move){
      const count=s.b.reduce((r,d,i)=>r+(!d&&pop(s.masks[i])===1?1:0),0);
      if(count===1)stats.thin++;
    }else if(level>=1)move=hidden(s);
    if(move){stats[move.kind]++;place(s,move.i,move.d);continue;}
    if(level>=2){const e=locked(s)||(level===2?pair(s):null);if(e){stats[e.kind]++;continue;}}
    return stats;
  }
  fail("Слишком длинная цепочка логических ходов.");
}
export function podskazka(setka){
  const {a,g}=read(setka),s=state(a,g);
  if(!s||!a.includes(0))return null;
  // Если сетка противоречива вследствие ошибочного хода, подсказки не выдаём.
  if(!solveFlat(a,g).length)return null;
  const explains=[];
  for(let k=0;k<=g.n*g.n*(g.n+1);k++){
    if(impossible(s))return null;
    const move=naked(s)||hidden(s);
    if(move){
      const conclusion=explains.length&&move.kind==="naked"?"После описанных исключений в клетке ("+loc(move.i,g.n)+") осталась единственная возможная цифра "+move.d+". Вы можете поставить её.":move.why;
      const why=[...explains,conclusion].join(" ");
      // При наличии исключений одиночная цифра обусловлена ещё и этими приёмами.
      return {...coord(move.i,g.n),cifra:move.d,pochemu:why};
    }
    const x=locked(s)||pair(s);
    if(!x)return null;
    explains.push(x.why);
  }
  return null;
}

// Одновременные волны явных одиночных кандидатов. Число волн не зависит
// от порядка просмотра клеток. В маленьком 4×4 даже сложные уникальные
// задания обычно решаются явными одиночками, поэтому отличаем уровни
// по глубине зависимости: 1–2, 3, 4, 5 и более последовательных волн.
function nakedRounds(a,g){
  const s=state(a,g);if(!s)return null;
  let rounds=0;
  while(s.b.includes(0)){
    if(impossible(s))return null;
    const moves=[];
    for(let i=0;i<s.b.length;i++)if(!s.b[i]&&pop(s.masks[i])===1)moves.push([i,digit(s.masks[i])]);
    if(!moves.length)return null;
    rounds++;
    for(const [i,d] of moves)place(s,i,d);
  }
  return rounds;
}
function profile(a,g){
  const single=logical(a,g,0),allSingles=logical(a,g,1),advanced=logical(a,g,2);
  const rounds=g.n===4?nakedRounds(a,g):null;
  const lockedOnly=g.n===6?logical(a,g,3):null;
  let uroven=null;
  if(!advanced.invalid){
    if(g.n===4){
      if(rounds!==null)uroven=rounds<=2?"лёгкий":rounds===3?"средний":rounds===4?"трудный":"сложный";
    }else if(single.solved)uroven="лёгкий";
    else if(allSingles.solved)uroven="средний";
    else if(advanced.solved)uroven=g.n===6&&!lockedOnly.solved?"сложный":"трудный";
    else if(g.n===9)uroven="сложный";
  }
  return {uroven,n:g.n,nakedOnly:single.solved,singles:allSingles.solved,advanced:advanced.solved,
    naked:advanced.naked,hidden:advanced.hidden,locked:advanced.locked,pair:advanced.pair,
    thin:single.thin,empty:single.empty,rounds,lockedOnly:lockedOnly===null?null:lockedOnly.solved,invalid:advanced.invalid};
}
// Необязательная диагностическая функция: проверка уникальности и логического уровня.
// Для 6×6 или 4×4 задания вне описанной шкалы получают uroven: null.
export function ocenit(setka){
  const {a,g}=read(setka),unique=solveFlat(a,g).length===1,p=profile(a,g);
  return {...p,uroven:unique?p.uroven:null,edinstvennoe:unique};
}
// Собственные шаблоны созданы в процессе разработки: полная сетка,
// перемешивание допустимых перестановок, удаление по одному условию
// с контролем уникальности и логического профиля. В банке нет заимствованных задач.
// При каждом вызове выбирается один из заранее проверенных шаблонов,
// случайно переименовываются цифры, строки/столбцы внутри блоков,
// переставляются группы строк/столбцов; квадратные блоки допускают транспонирование.
// Это быстрый воспроизводимый генератор, а не равномерная выборка всех возможных судоку.
// После преобразования решение и логическая категория проверяются повторно.
// 6×6: лёгкий – явные одиночки; средний – нужны скрытые одиночки;
// трудный – нужны блокировки; сложный – нужны ещё и пары кандидатов.
// 9×9: лёгкий/средний как 6×6, трудный – нужны блокировки и/или пары;
// сложный – для полного решения указанных приёмов недостаточно.
// Уникальность подтверждается ограниченным точным поиском, но подсказки только логические.
const bank={
  "4": {
    "лёгкий": [
      "1030040223410000",
      "1234040223410000",
      "1034001023000000",
      "1234301023000000",
      "1000000203400000"
    ],
    "средний": [
      "1204000023000000",
      "0034000023000000",
      "1234000023000000",
      "1234300023000000",
      "1234340023000000",
      "1234340023400000"
    ],
    "сложный": [
      "0030040023000000",
      "0030340023000000",
      "0234300003400000",
      "0004341003404000"
    ],
    "трудный": [
      "1230000023000000",
      "1004000023000000",
      "1230300023000000",
      "1234300003400000"
    ]
  },
  "6": {
    "лёгкий": [
      "045001361200104006530124450612602000",
      "501002006054465001210546152000634015",
      "206000315604060245052306020450504100",
      "400020621000002103043502014300306210",
      "064020005014000243000006600530000002",
      "000003400012142000603024064350300240",
      "250300300056000620604000463002002460",
      "100603000120200406050231060500004000"
    ],
    "средний": [
      "000400023000300040006002630001000600",
      "041000200005050000024001000030400200",
      "000060210000030005004000050624000000",
      "300000000206040020005000400501000000",
      "000030004065400350100000010000605003",
      "003000064050040002000010350000000006",
      "200000005040100500030006603052000000",
      "045000300200000000500024050612002000"
    ],
    "сложный": [
      "500040004003000054000600020005100030",
      "003046000001000000350100000000125000",
      "004030056000000210000004405000030000",
      "316000000000000006400205034060000000",
      "560000002000000005003020600004001002"
    ],
    "трудный": [
      "030506400000304100000030103000020000",
      "030506400000004100000030103000020000",
      "004000500401040030060500600000053000",
      "000050040200004000000026030000005010",
      "600000003010400100050000200600100040",
      "600000020100400006000300300000015000",
      "000600400020000052000100010300500010",
      "620000043000400000000510000040000103",
      "100004020000001520000000030050000006",
      "100005003000062010000400000341000000"
    ]
  },
  "9": {
    "лёгкий": [
      "070014020000007416000920700010700064000060000450001230000500001100200340004086970",
      "017000050003200000000071908086510000001094863709300005078623001032100089050000000",
      "370014020000007416040920750010700564003060090450001237200540001100200340034186970",
      "017000050003200000000071908086510000001094803709300005078623001032100089050000000",
      "008107000000960105107340000070600000500003002020001030230095700710000009095010060",
      "780009064020060005104500920200906050050702040000008207402600300008094510006003492",
      "017000050003200000000071908086510090001094863709300005078623001032140789050000000",
      "780009064020060005104500920200906050050702040000008207002600300008094510000003090"
    ],
    "средний": [
      "060000095301098000000060320470900080000070009039605002057300908243000000010050000",
      "010000000050020980003700140020043050900086007008000090009000400205310809000608000",
      "000201000350040000000060040000000010030407050070050600060120538000900100040030000",
      "200009087090040600800060010902000004000300090040006100000500700000000952029070068",
      "008001000600040002000700904004007050060090701000068049001084093086000507230000408",
      "010000000005278000700460000501007000009006501408000070000000007923004106040005903",
      "040000375290000000007100200700900000005003108000000003008000030900000007060040020",
      "103000609080900300000005000000079006610000004000050803502094007060000000800716000",
      "080204130000800740007010900050460090000380200900007000003950007005006000670000520",
      "700000064020060005104500900000906050050702040000000207000600300008094010000000090"
    ],
    "сложный": [
      "730906050009040072001000000000071020000800500060000013000700030006098000007020900",
      "400000050086000000000003900003000000090607004070500189050001806009870240007000001",
      "030004760900006050006800200008749603000050000000001002500002000402007100090010004",
      "060000095301008000000000320470900080000070009030605002007300908243000000010050000",
      "070010020000000416000900700010700064000060000450001030000000001100200340004086970",
      "408006000306000489050000000000405003609072004000060000500000030000700010003800906",
      "500000700000135000049000510400000100000970005025081000080700200200003906070010300",
      "000950000000406000304002010000500280080709005005020100051680002070005000800000401"
    ],
    "трудный": [
      "100072058007000009080169000000007000000200380070054020609021000000080000430000070",
      "500280000009301082020009000090000020005070000300405809060000008900607305450892010",
      "000028000052060703010000520060080041090040000000007900000012070000400000600009812",
      "000540010080609500000000093005000060176095000240000300090000006600054000007163900",
      "032000010000000700095080003004037900050100600910060070009010000146700500000000164",
      "090020034100060200008304000007400502060002070000080000701000008980000005000290003",
      "700000030203100846000002100900321570000570000000000001300200084470000210001080000",
      "900620000003040001020000009850004000201000004009130000008000073600000000000890410",
      "408006070306000489050000060000405003609172004000360000500000030000700010003800906",
      "300000050020010000000000809060780210010500708000040000002100087007004135030008942"
    ]
  }
};
function draw(rnd,n){
  const v=rnd();
  if(typeof v!=="number"||!Number.isFinite(v)||v<0||v>1)fail("Функция rnd должна возвращать число от 0 до 1.");
  // При точном значении 1 выбираем последний индекс, а не выходим за массив.
  return Math.min(n-1,Math.floor(v*n));
}
function shuffled(a,rnd){
  a=a.slice();
  for(let i=a.length-1;i>0;i--){const j=draw(rnd,i+1);[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
const seq=n=>Array.from({length:n},(_,i)=>i);
function transform(a,g,rnd){
  const {n,h,w}=g;
  const digits=shuffled(seq(n).map(i=>i+1),rnd);
  const rows=shuffled(seq(n/h),rnd).flatMap(group=>shuffled(seq(h).map(i=>group*h+i),rnd));
  const cols=shuffled(seq(n/w),rnd).flatMap(group=>shuffled(seq(w).map(i=>group*w+i),rnd));
  const t=h===w&&draw(rnd,2)===1;
  return rows.flatMap(r=>cols.map(c=>{
    const v=a[t?c*n+r:r*n+c];return v?digits[v-1]:0;
  }));
}
export function sozdat(razmer,uroven,rnd){
  if(typeof razmer!=="number"||!Number.isInteger(razmer)||!boxes[razmer])fail("Выберите размер 4, 6 или 9.");
  if(typeof uroven!=="string")fail("Выберите уровень сложности.");
  const wanted=levels.find(x=>x.replace("ё","е")===uroven.trim().toLowerCase().replace("ё","е"));
  if(!wanted||!bank[razmer][wanted])fail("Выберите лёгкий, средний, трудный или сложный уровень.");
  if(typeof rnd!=="function")fail("Передайте функцию случайных чисел rnd.");
  const g=geom(razmer),list=bank[razmer][wanted];
  let fallback=null;
  for(let tries=0;tries<8;tries++){
    const original=Array.from(list[draw(rnd,list.length)],Number);
    if(fallback===null)fallback=original;
    const a=transform(original,g,rnd),solutions=solveFlat(a,g);
    if(solutions.length===1&&profile(a,g).uroven===wanted){
      return {zadanie:matrix(a,g.n),otvet:matrix(solutions[0],g.n),uroven:wanted,podskazok:a.filter(Boolean).length};
    }
  }
  // При редком непродуктивном наборе перестановок (включая постоянный
  // rnd) можно вернуть исходный проверенный шаблон, но не чужой уровень.
  const solutions=solveFlat(fallback,g);
  if(solutions.length!==1||profile(fallback,g).uroven!==wanted)fail("Не удалось создать судоку заданной сложности.");
  return {zadanie:matrix(fallback,g.n),otvet:matrix(solutions[0],g.n),uroven:wanted,podskazok:fallback.filter(Boolean).length};
}

