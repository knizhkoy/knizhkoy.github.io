import test from 'node:test';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {ALL_PARTS,NABORY} from '../scripts/lib/ogeang-nabor.mjs';
import {shirina} from '../site/js/engine/shirina.js';
import assert from 'node:assert/strict';
import {BANK,BLOCKS,TASKS,MAKS,WRITTEN,SHORT,MINUTY,USTMIN,POINTS,gotovyyVariant,sobratVariant,proverit,scoreOpen,countWords,first120,ocenka,planPodgotovki,listPlana,uslovieHtml} from '../site/js/engine/ogeang.js';
const expected={"oa-1-1": "2", "oa-1-2": "3", "oa-1-3": "2", "oa-1-4": "3", "oa-1-5": "1", "oa-1-6": "2", "oa-1-7": "1", "oa-1-8": "2", "oa-1-9": "1", "oa-1-10": "3", "oa-1-11": "2", "oa-1-12": "1", "oa-1-13": "3", "oa-1-14": "2", "oa-2-1": "3", "oa-2-2": "2", "oa-2-3": "1", "oa-2-4": "3", "oa-2-5": "2", "oa-2-6": "1", "oa-2-7": "2", "oa-2-8": "1", "oa-2-9": "3", "oa-2-10": "1", "oa-2-11": "3", "oa-2-12": "1", "oa-2-13": "3", "oa-2-14": "1", "oa-3-1": "1", "oa-3-2": "3", "oa-3-3": "2", "oa-3-4": "1", "oa-3-5": "3", "oa-3-6": "1", "oa-3-7": "3", "oa-3-8": "1", "oa-3-9": "2", "oa-3-10": "1", "oa-3-11": "3", "oa-3-12": "2", "oa-3-13": "1", "oa-3-14": "3", "oa-4-1": "2", "oa-4-2": "3", "oa-4-3": "2", "oa-4-4": "1", "oa-4-5": "3", "oa-4-6": "1", "oa-4-7": "2", "oa-4-8": "3", "oa-4-9": "1", "oa-4-10": "3", "oa-4-11": "1", "oa-4-12": "2", "oa-4-13": "1", "oa-4-14": "2", "oa-5-1": "41352", "oa-5-2": "13526", "oa-5-3": "25631", "oa-5-4": "63412", "oa-5-5": "21654", "oa-5-6": "12456", "oa-5-7": "63245", "oa-5-8": "52136", "oa-5-9": "16253", "oa-5-10": "45162", "oa-5-11": "26431", "oa-5-12": "21436", "oa-5-13": "16532", "oa-5-14": "64123", "oa-6-1": "Thursday", "oa-6-2": "seven", "oa-6-3": "comedy", "oa-6-4": "sixteen", "oa-6-5": "April", "oa-6-6": "violin", "oa-6-7": "candles", "oa-6-8": "three", "oa-6-9": "phone", "oa-6-10": "coach", "oa-6-11": "Sunday", "oa-6-12": "Spanish", "oa-6-13": "clay", "oa-6-14": "Wednesday", "oa-7-1": "twelve", "oa-7-2": "Sunday", "oa-7-3": "eight", "oa-7-4": "adventure", "oa-7-5": "carrots", "oa-7-6": "four", "oa-7-7": "three", "oa-7-8": "backstroke", "oa-7-9": "birds", "oa-7-10": "two", "oa-7-11": "rabbits", "oa-7-12": "two", "oa-7-13": "bowl", "oa-7-14": "four", "oa-8-1": "physics", "oa-8-2": "park", "oa-8-3": "Tuesday", "oa-8-4": "Saturday", "oa-8-5": "six", "oa-8-6": "Monday", "oa-8-7": "Sunday", "oa-8-8": "Saturday", "oa-8-9": "nine", "oa-8-10": "museum", "oa-8-11": "five", "oa-8-12": "Friday", "oa-8-13": "six", "oa-8-14": "science", "oa-9-1": "bridge", "oa-9-2": "helmet", "oa-9-3": "hall", "oa-9-4": "shelving", "oa-9-5": "Wednesday", "oa-9-6": "orchestra", "oa-9-7": "garage", "oa-9-8": "goggles", "oa-9-9": "May", "oa-9-10": "rainy", "oa-9-11": "cleaning", "oa-9-12": "stories", "oa-9-13": "Thursday", "oa-9-14": "studio", "oa-10-1": "laboratory", "oa-10-2": "swimming", "oa-10-3": "costume", "oa-10-4": "French", "oa-10-5": "gloves", "oa-10-6": "theatre", "oa-10-7": "wax", "oa-10-8": "teacher", "oa-10-9": "library", "oa-10-10": "hat", "oa-10-11": "biology", "oa-10-12": "listening", "oa-10-13": "school", "oa-10-14": "microphone", "oa-11-1": "teacher", "oa-11-2": "father", "oa-11-3": "photography", "oa-11-4": "teacher", "oa-11-5": "painting", "oa-11-6": "drawing", "oa-11-7": "photography", "oa-11-8": "banana", "oa-11-9": "mother", "oa-11-10": "soup", "oa-11-11": "vet", "oa-11-12": "cousin", "oa-11-13": "knitting", "oa-11-14": "journalist", "oa-12-1": "752643", "oa-12-2": "723645", "oa-12-3": "341725", "oa-12-4": "563742", "oa-12-5": "145732", "oa-12-6": "527136", "oa-12-7": "236745", "oa-12-8": "645731", "oa-12-9": "651423", "oa-12-10": "421637", "oa-12-11": "652374", "oa-12-12": "241765", "oa-12-13": "653274", "oa-12-14": "365127", "oa-13-1": "1", "oa-13-2": "3", "oa-13-3": "1", "oa-13-4": "2", "oa-13-5": "3", "oa-13-6": "2", "oa-13-7": "1", "oa-13-8": "2", "oa-13-9": "1", "oa-13-10": "3", "oa-13-11": "2", "oa-13-12": "1", "oa-13-13": "2", "oa-13-14": "1", "oa-14-1": "2", "oa-14-2": "3", "oa-14-3": "1", "oa-14-4": "2", "oa-14-5": "1", "oa-14-6": "3", "oa-14-7": "2", "oa-14-8": "1", "oa-14-9": "3", "oa-14-10": "2", "oa-14-11": "1", "oa-14-12": "3", "oa-14-13": "1", "oa-14-14": "2", "oa-15-1": "2", "oa-15-2": "1", "oa-15-3": "3", "oa-15-4": "1", "oa-15-5": "2", "oa-15-6": "1", "oa-15-7": "3", "oa-15-8": "2", "oa-15-9": "1", "oa-15-10": "2", "oa-15-11": "3", "oa-15-12": "2", "oa-15-13": "1", "oa-15-14": "3", "oa-16-1": "3", "oa-16-2": "1", "oa-16-3": "2", "oa-16-4": "3", "oa-16-5": "1", "oa-16-6": "2", "oa-16-7": "1", "oa-16-8": "3", "oa-16-9": "2", "oa-16-10": "1", "oa-16-11": "2", "oa-16-12": "3", "oa-16-13": "1", "oa-16-14": "2", "oa-17-1": "1", "oa-17-2": "2", "oa-17-3": "1", "oa-17-4": "3", "oa-17-5": "2", "oa-17-6": "1", "oa-17-7": "3", "oa-17-8": "1", "oa-17-9": "2", "oa-17-10": "3", "oa-17-11": "2", "oa-17-12": "1", "oa-17-13": "2", "oa-17-14": "3", "oa-18-1": "1", "oa-18-2": "2", "oa-18-3": "3", "oa-18-4": "2", "oa-18-5": "3", "oa-18-6": "1", "oa-18-7": "2", "oa-18-8": "1", "oa-18-9": "2", "oa-18-10": "1", "oa-18-11": "3", "oa-18-12": "1", "oa-18-13": "2", "oa-18-14": "1", "oa-19-1": "3", "oa-19-2": "1", "oa-19-3": "2", "oa-19-4": "1", "oa-19-5": "2", "oa-19-6": "3", "oa-19-7": "1", "oa-19-8": "3", "oa-19-9": "1", "oa-19-10": "2", "oa-19-11": "1", "oa-19-12": "2", "oa-19-13": "3", "oa-19-14": "1", "oa-20-1": "held", "oa-20-2": "opens", "oa-20-3": "us", "oa-20-4": "are sold", "oa-20-5": "showed", "oa-20-6": "were", "oa-20-7": "helps", "oa-20-8": "was written", "oa-20-9": "went", "oa-20-10": "takes", "oa-20-11": "met", "oa-20-12": "chose", "oa-20-13": "told", "oa-20-14": "were", "oa-21-1": "brought", "oa-21-2": "are arranged", "oa-21-3": "dug", "oa-21-4": "have never travelled", "oa-21-5": "better", "oa-21-6": "him", "oa-21-7": "are sorted", "oa-21-8": "characters", "oa-21-9": "people", "oa-21-10": "have been washed", "oa-21-11": "were used", "oa-21-12": "were arranged", "oa-21-13": "were kept", "oa-21-14": "was given", "oa-22-1": "children", "oa-22-2": "have visited", "oa-22-3": "were marked", "oa-22-4": "friends", "oa-22-5": "were taken", "oa-22-6": "had checked", "oa-22-7": "first", "oa-22-8": "made", "oa-22-9": "her", "oa-22-10": "knives", "oa-22-11": "sheep", "oa-22-12": "bigger", "oa-22-13": "was looking", "oa-22-14": "girls", "oa-23-1": "had put", "oa-23-2": "boxes", "oa-23-3": "leaves", "oa-23-4": "will walk", "oa-23-5": "was trying", "oa-23-6": "longer", "oa-23-7": "has labelled", "oa-23-8": "wider", "oa-23-9": "were walking", "oa-23-10": "is explaining", "oa-23-11": "was talking", "oa-23-12": "people", "oa-23-13": "causes", "oa-23-14": "were discussing", "oa-24-1": "higher", "oa-24-2": "smaller", "oa-24-3": "tallest", "oa-24-4": "farther", "oa-24-5": "objects", "oa-24-6": "were getting", "oa-24-7": "shelves", "oa-24-8": "was testing", "oa-24-9": "were placed", "oa-24-10": "larger", "oa-24-11": "warmer", "oa-24-12": "were checking", "oa-24-13": "smaller", "oa-24-14": "easier", "oa-25-1": "were looking", "oa-25-2": "is showing", "oa-25-3": "were measuring", "oa-25-4": "is checking", "oa-25-5": "chose", "oa-25-6": "swam", "oa-25-7": "are waiting", "oa-25-8": "had moved", "oa-25-9": "louder", "oa-25-10": "will write", "oa-25-11": "had finished", "oa-25-12": "had tested", "oa-25-13": "had checked", "oa-25-14": "had written", "oa-26-1": "was given", "oa-26-2": "will need", "oa-26-3": "had learnt", "oa-26-4": "told", "oa-26-5": "best", "oa-26-6": "were read", "oa-26-7": "will ask", "oa-26-8": "forgot", "oa-26-9": "had started", "oa-26-10": "does not eat", "oa-26-11": "us", "oa-26-12": "did not understand", "oa-26-13": "rode", "oa-26-14": "took", "oa-27-1": "had not seen", "oa-27-2": "does not like", "oa-27-3": "did not need", "oa-27-4": "us", "oa-27-5": "had made", "oa-27-6": "third", "oa-27-7": "busier", "oa-27-8": "her", "oa-27-9": "stood", "oa-27-10": "its", "oa-27-11": "wrote", "oa-27-12": "her", "oa-27-13": "him", "oa-27-14": "her", "oa-28-1": "her", "oa-28-2": "her", "oa-28-3": "tomatoes", "oa-28-4": "leaves", "oa-28-5": "them", "oa-28-6": "friends", "oa-28-7": "her", "oa-28-8": "second", "oa-28-9": "best", "oa-28-10": "second", "oa-28-11": "most interesting", "oa-28-12": "funniest", "oa-28-13": "first", "oa-28-14": "best", "oa-29-1": "useful", "oa-29-2": "enjoyable", "oa-29-3": "pleasant", "oa-29-4": "educational", "oa-29-5": "successful", "oa-29-6": "patience", "oa-29-7": "practical", "oa-29-8": "variety", "oa-29-9": "accessible", "oa-29-10": "fascinating", "oa-29-11": "responsibility", "oa-29-12": "valuable", "oa-29-13": "confident", "oa-29-14": "relaxing", "oa-30-1": "comfortable", "oa-30-2": "explanation", "oa-30-3": "safety", "oa-30-4": "visitor", "oa-30-5": "natural", "oa-30-6": "difficult", "oa-30-7": "sensible", "oa-30-8": "traditional", "oa-30-9": "safely", "oa-30-10": "writer", "oa-30-11": "reliable", "oa-30-12": "practical", "oa-30-13": "repetition", "oa-30-14": "useful", "oa-31-1": "different", "oa-31-2": "closely", "oa-31-3": "dangerous", "oa-31-4": "information", "oa-31-5": "observation", "oa-31-6": "musical", "oa-31-7": "tiring", "oa-31-8": "description", "oa-31-9": "choice", "oa-31-10": "readable", "oa-31-11": "unsuitable", "oa-31-12": "openly", "oa-31-13": "attentively", "oa-31-14": "unwise", "oa-32-1": "discussion", "oa-32-2": "unusual", "oa-32-3": "helpful", "oa-32-4": "patiently", "oa-32-5": "impossible", "oa-32-6": "clearly", "oa-32-7": "effective", "oa-32-8": "particularly", "oa-32-9": "instructor", "oa-32-10": "inaccurate", "oa-32-11": "carefully", "oa-32-12": "different", "oa-32-13": "confusing", "oa-32-14": "availability", "oa-33-1": "carefully", "oa-33-2": "presentation", "oa-33-3": "responsibly", "oa-33-4": "colourful", "oa-33-5": "carefully", "oa-33-6": "performance", "oa-33-7": "realistically", "oa-33-8": "creative", "oa-33-9": "fitness", "oa-33-10": "clearly", "oa-33-11": "comfortable", "oa-33-12": "achievement", "oa-33-13": "explanation", "oa-33-14": "sensibly", "oa-34-1": "friendly", "oa-34-2": "creative", "oa-34-3": "attractive", "oa-34-4": "interesting", "oa-34-5": "achievement", "oa-34-6": "enjoyable", "oa-34-7": "organisation", "oa-34-8": "imagination", "oa-34-9": "enjoyable", "oa-34-10": "cooperation", "oa-34-11": "happiness", "oa-34-12": "kindness", "oa-34-13": "effectively", "oa-34-14": "memorable"};
test('структура 2027: 35 письменных + 3 устных, 53 + 15 = 68',()=>{
 assert.equal(MINUTY,120);assert.equal(USTMIN,15);assert.equal(WRITTEN,53);assert.equal(SHORT,43);assert.equal(MAKS,68);
 const expectedPoints=[...Array.from({length:34},(_,i)=>i===4?5:i===11?6:1),10,2,6,7];
 assert.deepEqual(POINTS.slice(1),expectedPoints);
 assert.equal(expectedPoints.slice(0,34).reduce((s,n)=>s+n,0),43);
 assert.equal(expectedPoints.slice(0,35).reduce((s,n)=>s+n,0),53);
 assert.equal(expectedPoints.slice(35).reduce((s,n)=>s+n,0),15);
 for(let n=1;n<=38;n++){assert.equal(BANK[n].length,n<=34?14:8);assert(BANK[n].every(t=>t.maxPoints===expectedPoints[n-1]));}
});
test('508 уникальных задач; проверка ключа, полей и нормализации каждого краткого ответа',()=>{
 assert.equal(TASKS.length,508);assert.equal(new Set(TASKS.map(t=>t.id)).size,508);
 for(const t of TASKS){assert(t.fakt&&t.source&&t.checked==='31.12.2026'&&t.prompt&&t.hint&&t.steps.length&&t.answer,t.id);
  if(t.group)assert(BLOCKS[t.group],t.id);
  if(t.part===1){assert.equal(t.answer,expected[t.id],t.id);assert.equal(proverit(t,t.answer),t.maxPoints,t.id);assert.equal(proverit(t,' '+t.answer.toUpperCase()+' '),t.maxPoints,t.id);assert.equal(proverit(t,''),0);assert.equal(proverit(t,'???'),0);for(const a of t.accepted||[])assert.equal(proverit(t,a),1,t.id+' '+a);}
  else assert(t.criteria?.length);
  if(t.kind==='choice')assert(t.options.length===3&&new Set(t.options).size===3&&Number(t.answer)>=1&&Number(t.answer)<=3);
 }
});
test('аудирование: ответ на каждый вопрос имеет отдельный текст и доказательство; интервью содержит одно слово',()=>{
 for(let n=1;n<=4;n++)for(const t of BANK[n]){assert(BLOCKS[t.group].kind==='listen'&&t.proof,t.id);assert(BLOCKS[t.group].content.length>120);}
 for(let n=6;n<=11;n++)for(const t of BANK[n]){assert(/^[A-Za-z-]+$/.test(t.answer),t.id);assert(BLOCKS[t.group].content.toLowerCase().includes(t.answer.toLowerCase()),t.id);assert.equal(proverit(t,t.answer+'z'),0);}
 assert.equal(proverit(BANK[7][0],'12'),0);
});
test('соответствия 5 и 12: один лишний вариант, правильная позиция даёт балл',()=>{
 for(const n of [5,12])for(const t of BANK[n]){
  const a=t.answer;assert.equal(a.length,t.maxPoints);assert.equal(new Set(a).size,t.maxPoints);assert.equal(t.options.length,t.maxPoints+1);
  const wrong=Array.from({length:t.options.length},(_,i)=>String(i+1)).find(s=>!a.includes(s));
  assert.equal(proverit(t,wrong+a.slice(1)),t.maxPoints-1);assert.equal(proverit(t,a.slice(0,-1)),t.maxPoints-1);assert.equal(proverit(t,a+wrong),0);assert.equal(proverit(t,a.split('').join(', ')),t.maxPoints);
  assert(BLOCKS[t.group].content.includes(n===5?'Speaker E':'F.'));
 }
});
test('разнообразие выбора и чтение: в каждой позиции нет одинаковых цифр подряд, к каждому утверждению есть обоснование',()=>{
 for(const n of [1,2,3,4,13,14,15,16,17,18,19]){const a=BANK[n];assert(new Set(a.map(t=>t.answer)).size===3);for(let i=1;i<a.length;i++)assert.notEqual(a[i].answer,a[i-1].answer,a[i].id);}
 for(let n=13;n<=19;n++)for(const t of BANK[n]){assert(t.proof&&BLOCKS[t.group].content.length>650,t.id);assert.equal(t.options[Number(t.answer)-1].toLowerCase(),t.steps[1].replace('.','').toLowerCase());}
});
test('грамматика и словообразование: пропуски в общем тексте соответствуют номеру и основе, допустимые формы принимаются',()=>{
 for(let n=20;n<=34;n++)for(const t of BANK[n]){
  const c=BLOCKS[t.group];assert(c.content.includes('['+n+'] __________ ('+t.base+')'),t.id);
  assert(t.accepted.includes(t.answer));assert(t.steps[0].length>5);assert.equal(proverit(t,t.answer+'zz'),0);
  assert(!t.hint.includes('Ответ:'),t.id);
 }
 assert.equal(countWords("I've got a well-known friend in the UK."),8);
 assert.equal(countWords("I saw 123 204 stars."),4);
});
test('письма и говорение: объём, 6 вопросов, 4 аспекта, критерии и нулевые условия',()=>{
 for(const t of BANK[35]){const wc=countWords(t.answer);assert(wc>=100&&wc<=120,t.id+' '+wc);assert.equal(wc,t.wordCount);assert.equal(scoreOpen(t,[3,2,3,2],t.answer).total,10);assert.equal(scoreOpen(t,[0,2,3,2],t.answer).total,0);assert.equal(scoreOpen(t,[3,2,3,2],'word '.repeat(89)).total,0);assert.equal(scoreOpen(t,[3,2,3,2],'word '.repeat(90)).total,10);assert(scoreOpen(t,[3,2,3,2],'word '.repeat(133)).truncated);assert.equal(countWords(first120('word '.repeat(133))),120);}
 for(const t of BANK[36]){assert(countWords(t.answer)>=80);assert.equal(scoreOpen(t,[2]).total,2);}
 for(const t of BANK[37]){assert.equal(t.questions.length,6);assert.equal(t.responses.length,6);assert.equal(scoreOpen(t,[1,1,1,1,1,1]).total,6);assert.equal(scoreOpen(t,[1,1,0,1,1,1]).total,5);}
 for(const t of BANK[38]){assert.equal(t.aspects.length,4);const n=(t.answer.match(/[.!?](?:\s|$)/g)||[]).length;assert(n>=10&&n<=12);assert.equal(scoreOpen(t,[3,2,2]).total,7);assert.equal(scoreOpen(t,[0,2,2]).total,0);}
});
test('восемь готовых вариантов без повторов, 300 случайных, связанные блоки',()=>{
 const used=new Set();function check(v){assert.equal(v.tasks.length,38);assert.deepEqual(v.tasks.map(t=>t.n),Array.from({length:38},(_,i)=>i+1));assert.equal(v.tasks.reduce((s,t)=>s+t.maxPoints,0),68);
 for(const [from,to] of [[6,11],[13,19],[20,28],[29,34]])assert(v.tasks.slice(from-1,to).every(t=>t.group===v.tasks[from-1].group));
 }
 for(let i=0;i<8;i++){let v=gotovyyVariant(i);check(v);for(const t of v.tasks){assert(!used.has(t.id));used.add(t.id);}}
 for(let i=0;i<300;i++){const v=sobratVariant(i);check(v);assert.deepEqual(v,sobratVariant(i));}
});
test('шкала Рособрнадзора 2026 и план подготовки',()=>{
 for(const [p,m] of [[0,2],[28,2],[29,3],[45,3],[46,4],[57,4],[58,5],[68,5]])assert.equal(ocenka(p),m);
 for(const v of [-1,69,1.5,'','x'])assert.equal(ocenka(v),null);
 const a=planPodgotovki(4,[1,2,3,4,5],8);assert(a.ok);assert.equal(a.base,9);assert.equal(a.goalPoints,46);assert.equal(a.need,37);assert.equal(a.calendar.length,8);assert(a.focus.reduce((n,t)=>n+t.gain,0)>=37);assert(listPlana(a).length);assert(!planPodgotovki(6,[],8).ok);
});
test('на странице текст аудирования скрыт; контекст чтения и грамматики виден',()=>{
 for(let n=1;n<=38;n++){const t=BANK[n][0],h=uslovieHtml(t);assert(!h.includes('undefined'));if(n<=11||n===37)assert(h.includes('<details'));else if(n===12||n===13||n===20||n===29)assert(h.includes('ogang-context')&&!h.includes('<details'));}
});

const papka=new URL('../site/js/engine/',import.meta.url);
const faily=[new URL('../scripts/lib/ogeang-nabor.mjs',import.meta.url),new URL('../site/js/ogeang-stranica.js',import.meta.url),...readdirSync(papka).filter(f=>/^ogeang.*[.]js$/.test(f)).map(f=>new URL(f,papka))];
test('в файлах нет внешних ссылок, города владельца, почты, личных путей и длинного тире; каждый файл до 300 КБ',()=>{
 const gorod=String.fromCharCode(1050,1088,1072,1089,1085,1086,1076,1072,1088);
 for(const f of faily){const s=readFileSync(f,'utf8');assert(statSync(f).size<300000,f.pathname);
  for(const re of [/https?:/,new RegExp(gorod),/[\w.]+@[\w-]+[.]\w+/,new RegExp('Users'+'.{1,2}'+'krit'),/\u2014/])assert(!re.test(s),f.pathname+' '+re);}
});
test('в подсказках и разборе обращение на «вы»',()=>{
 const ty=/(^|[^а-яё])(вслушайся|выдели|найди|сопоставь|выбери|определи|проверь|разбери|выпиши|прочитай|отметь|отвечай|назови|подготовь|запиши|укажи|реши|повтори)([^а-яё]|$)/i;
 for(const t of TASKS)for(const x of [t.hint,...t.steps])assert(!ty.test(x),t.id+' '+x);
});
test('аудирование 1–4: верный вариант редко самый длинный; доказательства 6–11 и разбор 12 взяты из текста',()=>{
 let dlin=0;for(let n=1;n<=4;n++)for(const t of BANK[n]){const L=t.options.map(o=>o.length),a=Number(t.answer)-1;if(L.every((x,i)=>i===a||x<L[a]))dlin++;assert(t.steps.at(-1).includes(t.options[a]),t.id);}
 assert(dlin<=56/3,String(dlin));
 for(let n=6;n<=11;n++)for(const t of BANK[n])assert(BLOCKS[t.group].content.includes(t.proof),t.id);
 for(const t of BANK[12]){const abz=BLOCKS[t.group].content.split('\n').filter(Boolean);t.steps.forEach((x,i)=>assert(abz[i].includes(x.split('Текст сообщает: ')[1]),t.id));}
});
test('допустимые формы принимаются',()=>{
 const est=(base,forma)=>assert(TASKS.some(t=>t.base===base&&t.accepted?.includes(forma)&&proverit(t,forma)===1),base+' '+forma);
 est('PLEASURE','pleasurable');est('ORGANISE','organization');est('RELAX','relaxed');est('WRITE','had been written');est('NEVER TRAVEL','have never traveled');est('FAR','further');
});
test('листы: кегль от 4,6, низ не ниже 282 мм, поля, имя и дата, нет почти пустых листов ответов',()=>{
 for(const [i,p] of ALL_PARTS.entries()){let body=0;
  for(const c of p){if(c.t===undefined)continue;assert(c.size>=4.6,i+' '+c.t);assert(c.y+c.size*.25<=282,i+' '+c.t);const w=shirina(c.t,c.size,c.zhirno),x=c.sleva?c.x:c.x-w/2;assert(x>=8&&x+w<=202,i+' '+c.t);if(c.y<280)body=Math.max(body,c.y);}
  assert(body>=190,'почти пустой лист '+i+' '+body);}
 assert.equal(NABORY.ogeang.LISTY.length,5);
 for(const t of ['Имя','Дата'])assert(ALL_PARTS.some(p=>p.some(c=>c.t===t)));
});
