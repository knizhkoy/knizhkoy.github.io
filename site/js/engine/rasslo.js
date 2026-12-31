import {SLOVA} from './rasslo-slova.js';
import {shirina} from './shirina.js';
export {SLOVA};
const vowels='аеёиоуыэюя',iot='еёюя',signs='ьъ';
export const SECTIONS=[
['meaning','Значение'],['origin','Происхождение'],['phonetics','Слоги, буквы, звуки'],['grammar','Род и склонение'],['morph','Состав слова'],['roots','Однокоренные слова'],['synonyms','Синонимы и близкие слова'],['antonyms','Антонимы'],['phrases','Сочетания'],['proverbs','Народные пословицы'],['riddles','Загадки'],['idioms','Устойчивые выражения'],['sentences','Предложения']];
const FIELD=Object.fromEntries(SECTIONS);
const NO='Не подобрано. Проверь по словарю.';
export const normalize=x=>String(x??'').normalize('NFC').replace(/\u0301/g,'').trim().toLowerCase();
const byWord=new Map(SLOVA.map(x=>[x.word,x]));
export function countSounds(word){
 const w=normalize(word);if(!/^[а-яё]{1,30}$/.test(w)||![...w].some(c=>vowels.includes(c)))throw Error('Введите одно русское слово с гласной, до 30 букв.');
 let sounds=0;
 for(let i=0;i<w.length;i++){const c=w[i],prev=w[i-1];if(signs.includes(c))continue;if(iot.includes(c)&&(i===0||vowels.includes(prev)||signs.includes(prev)))sounds+=2;else if(i>0&&c===prev&&!vowels.includes(c))continue;else sounds++;}
 if(w==='солнце'||w==='праздник')sounds--;
 return {letters:w.length,sounds,syllableCount:[...w].filter(c=>vowels.includes(c)).length};
}
export function splitSyllables(word){
 const w=normalize(word);const known=byWord.get(w);if(known)return known.syllables;
 const vi=[...w].map((c,i)=>vowels.includes(c)?i:-1).filter(i=>i>=0);let start=0;const a=[];
 for(let i=0;i<vi.length-1;i++){let b=vi[i]+1;const next=vi[i+1];if(next-b>1){if(signs.includes(w[b+1]))b+=2;else if(w[b]==='й'||'рлмн'.includes(w[b])&& !'рлмн'.includes(w[b+1]))b++;}a.push(w.slice(start,b));start=b;}
 a.push(w.slice(start));return a.join('-');
}
const grammars={м:'мужской род',ж:'женский род',с:'средний род'};
export function grammar(row){const [r,d]=row.grammar.split(',');return grammars[r]+', '+(d==='разноскл.'?'разносклоняемое существительное':d+'-е склонение')+'.';}
const ending=(n,a,b,c)=>n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c;
export function dictionary(word){
 const w=normalize(word),counts=countSounds(w),r=byWord.get(w);
 const phon=splitSyllables(w)+'. '+counts.syllableCount+' '+ending(counts.syllableCount,'слог','слога','слогов')+', '+counts.letters+' '+ending(counts.letters,'буква','буквы','букв')+', '+counts.sounds+' '+ending(counts.sounds,'звук','звука','звуков')+'.'+(r?' Ударение: '+r.stress+'.':' Ударение и число звуков сверьте по словарю.')+(w==='дождь'?' При произношении [дошт’]; в варианте [дощ’] 3 звука.':'');
 if(!r)return {word:w,known:false,phonetics:phon,...Object.fromEntries(SECTIONS.filter(([k])=>k!=='phonetics').map(([k])=>[k,'']))};
 const out={word:w,known:true,phonetics:phon,grammar:grammar(r)};
 for(const [k] of SECTIONS){if(k in out)continue;const x=r[k];out[k]=Array.isArray(x)?(x.length?x.join(k==='roots'||k==='synonyms'||k==='antonyms'?', ':'\n'):(k==='antonyms'?'Нет обычного антонима для этого значения.':NO)):x;}
 return out;
}
function limited(x,n){const s=String(x??'').trim();if(s.length>n)throw Error('Сократите запись: не более '+n+' знаков.');return s;}
export function settings(form={}){const base=dictionary(form.word??'снег');const fields={};for(const [k] of SECTIONS)fields[k]=limited(form.fields?.[k]??base[k]??'',640);
 const checked=Array.isArray(form.checked)?SECTIONS.filter(([k])=>form.checked.includes(k)).map(([k])=>k):SECTIONS.map(x=>x[0]);
 return {word:base.word,name:limited(form.name??'Коля',50),klass:limited(form.klass??'3',20),place:limited(form.place??'Мой родной край',60),known:base.known,fields,checked};}
const finish=t=>{t=String(t).replace(/\s+/g,' ').trim().replace(/\.+$/,'');return t?t+(/[!?]$/.test(t)?'':'.'):'';};
export function speech(form,len=8,variants={},edits={}){
 const r=settings(form),f=r.fields,w='«'+r.word+'»';
 const mal=t=>t&&/^[А-ЯЁ][а-яё]/.test(t)?t[0].toLowerCase()+t.slice(1):t;
 const schet=/(\d+ слог[а-я]*), (\d+ бук[а-я]*), (\d+ звук[а-я]*)/.exec(f.phonetics||'');
 const razbor=schet?'В нём '+schet[1]+', '+schet[2]+' и '+schet[3]:f.phonetics?'Мой разбор: '+f.phonetics:'';
 const a=[
 ['Сегодня я расскажу о слове '+w+'.','Мой проект посвящён слову '+w+'.'],
 [f.meaning?'Оно означает: '+mal(f.meaning):'Его значение можно узнать по толковому словарю.','Значение этого слова такое: '+(mal(f.meaning)||'его нужно найти в словаре.')],
 [razbor||'Я проверю слоги, буквы и звуки.','Я разобрал слово по звукам. '+(razbor||'Проверю разбор по словарю.')],
 [f.origin||'Историю слова я поищу в этимологическом словаре.','Чтобы узнать историю слова, я использую словарь. '+(f.origin||'')],
 [f.grammar?'Это имя существительное, '+f.grammar:'Род и склонение я хочу определить по словарю.','Род и склонение: '+(f.grammar||'нужно найти в словаре.')],
 [f.morph?'Части слова: '+f.morph:'Я выделю части слова.','Состав слова: '+(f.morph||'нужно проверить по словарю.')],
 [f.roots?'У него есть слова-родственники: '+f.roots+'.':'Нужно подобрать родственные слова.','Однокоренные слова: '+(f.roots||'пока не подобраны.')],
 [f.synonyms&&!f.synonyms.includes(NO)?'Близкие слова: '+f.synonyms+'.':'Не для каждого значения легко подобрать синоним.','Синонимы и близкие слова я проверил по словарю.'],
 [f.phrases?'Слово можно употребить так: '+f.phrases.split('\n')[0]+'.':'Я составлю с ним сочетание.','Я могу придумать сочетания с этим словом.'],
 [f.proverbs&&!f.proverbs.includes(NO)?'В народе говорят: «'+f.proverbs.split('\n')[0].replace(/[.!?]$/,'')+'».':'Я поищу пословицу с этим словом.','Не к каждому слову легко найти народную пословицу.'],
 [f.sentences?f.sentences.split('\n')[0]:'Я придумаю своё предложение.','Мой пример: '+(f.sentences?.split('\n')[1]||f.sentences||'предложение нужно составить самостоятельно.')],
 ['Вот как много можно узнать об одном слове!','Теперь я лучше понимаю значение слова '+w+'.']
 ];
 const selected={5:[0,1,2,6,11],8:[0,1,2,3,5,6,10,11],12:a.map((_,i)=>i)}[len];if(!selected)throw Error('Выберите 5, 8 или 12 предложений.');
 return selected.map(i=>({i,options:a[i].map(finish),text:finish(edits[i]??a[i][variants[i]===1?1:0])}));
}
export function questions(form){
 const r=settings(form),f=r.fields;return [['Какое слово ты выбрал?',r.word],['Что означает слово?',f.meaning],['Откуда оно пришло?',f.origin],['Как оно делится на слоги?',f.phonetics],['Какой род и склонение?',f.grammar],['Каков состав слова?',f.morph],['Какие есть однокоренные слова?',f.roots],['Какие существуют синонимы?',f.synonyms],['Есть ли антоним?',f.antonyms],['Составь сочетание.',f.phrases.split('\n')[0]],['Назови пословицу.',f.proverbs.split('\n')[0]],['Составь предложение.',f.sentences.split('\n')[0]]].map(([q,a])=>[q,a||'Поищи в словаре и заполни это поле.']);
}
export function cropRect(w,h,fw,fh){if(![w,h,fw,fh].every(n=>Number.isFinite(n)&&n>0))throw Error('Некорректный размер.');const ww=Math.min(w,h*fw/fh),hh=Math.min(h,w*fh/fw);return {x:(w-ww)/2,y:(h-hh)/2,w:ww,h:hh};}
const txt=(t,x,y,size=4.6,opts={})=>({t,x,y,size,sleva:true,...opts});
const centered=(t,y,size=6,opts={})=>({t,x:105,y,size,zhirno:true,...opts});
const rect=(x,y,w,h,fill='none')=>({d:'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',m:[0,0,1],fill,stroke:'#55748c',lw:.45});
function printable(s){return s.replace(/([аеёиоуыэюя])\u0301/g,(_,v)=>v.toUpperCase()).replace(/[—]/g,'–').replace(/[^а-яёА-ЯЁ0-9\s.,:;!?()«»–\-+№'’\[\]]/g,' ');}
function wrap(s,w=170,size=4.6){const a=[];for(const line of printable(String(s)).split('\n')){let cur='';for(const word of line.trim().split(/\s+/)){if(!word)continue;if(shirina(word,size)*1.08>w)throw Error('Очень длинное слово. Добавьте пробел или сократите запись.');const cand=cur?cur+' '+word:word;if(cur&&shirina(cand,size)*1.08>w){a.push(cur);cur=word;}else cur=cand;}if(cur)a.push(cur);}return a;}
export function project(form,hasPhoto=false){
 const r=settings(form),pages=[];const cover=[rect(8,8,194,272),centered('Рассказ о слове',34,11),centered('«'+r.word+'»',56,r.word.length>14?12:17,{c:'#28617d'})];
 const frame={x:25,y:72,w:160,h:120};if(!hasPhoto)cover.push(rect(frame.x,frame.y,frame.w,frame.h,'#f8fcff'),centered('Наклей фото или нарисуй',134,5.4,{c:'#777777'}));
 const meta=[r.name?'Подготовил(а): '+r.name:'Имя: __________________',r.klass?'Класс: '+r.klass:'Класс: __________',r.place?'Место: '+r.place:'Место: __________'];
 let my=211;for(const line of meta)for(const l of wrap(line,158,6.4)){cover.push(txt(l,26,my,6.4));my+=11;}
 cover.push(centered('Проект по русскому языку',268,5.6));pages.push({id:'cover',list:cover,frame});
 // Крупнее, если рассказ помещается на два листа; длинный – мельче.
 const podobrat=size=>{const shag=size*1.5,out=[];let page,y;
  const start=()=>{page=[centered('Рассказ о слове «'+r.word+'»',21,8)];y=37;out.push({id:'body'+(out.length+1),list:page});};
  start();
  for(const [k,label] of SECTIONS){if(!r.checked.includes(k)||r.fields[k]===NO)continue;const lines=r.fields[k]?wrap(r.fields[k],176,size):Array(2).fill('_'.repeat(Math.floor(405/size)));if(y+shag+Math.min(3,lines.length)*shag>272)start();page.push(txt(label,14,y,size+.5,{zhirno:true,c:'#28617d'}));y+=shag;
  for(const l of lines){if(y>272){start();page.push(txt(label+' (продолжение)',14,y,size+.5,{zhirno:true,c:'#28617d'}));y+=shag;}page.push(txt(l,16,y,size));y+=shag;}y+=size*.75;
  }
  if(page.length===1)page.push(txt('Выберите части рассказа и заполните поля.',16,45,5));
  return out;};
 let telo;for(const size of [6.6,6.3,6,5.7,5.4,5.1,4.8,4.6]){telo=podobrat(size);if(telo.length<=2)break;}
 pages.push(...telo);
 for(let i=1;i<pages.length;i++)pages[i].list.push(centered(String(i+1),279,4.6,{c:'#777777'}));
 return pages;
}
export const TROIKI=[
['мороз','морозный','морось'],['снег','снежинка','снегирь'],['зима','зимний','земля'],['берёза','берёзовый','берег'],['дерево','деревянный','дверь'],['лес','лесник','лестница'],['вода','водный','водитель'],['земля','земляной','змея'],['солнце','солнечный','соль'],['дом','домик','домино'],['хлеб','хлебный','хлев'],['школа','школьник','шкала'],['книга','книжка','князь'],['друг','дружеский','дробь'],['семья','семейный','семь'],['мама','мамин','мамонт'],['рука','ручной','ручей'],['голова','головной','голос'],['день','дневной','деньги'],['ночь','ночной','ноготь'],['время','временный','темя'],['дорога','дорожный','дородный'],['город','городской','горох'],['цветок','цветочный','светлый'],['трава','травяной','травма'],['птица','птичий','пятница'],['кот','котик','котёл'],['собака','собачий','соболь'],['медведь','медвежий','мёд'],['лиса','лисий','лист'],['рыба','рыбный','рыть'],['море','морской','мороз'],['река','речной','речь'],['гора','горный','гореть'],['небо','небесный','небыль'],['звезда','звёздный','зверь'],['ветер','ветреный','ветка'],['дождь','дождливый','дрожь'],['огонь','огонёк','огород'],['золото','золотой','зола']
].map(([a,b,c],i)=>({words:[[a,b,c],[c,a,b],[b,c,a]][i%3],correct:[2,0,1][i%3],explain:'Слова «'+a+'» и «'+b+'» имеют общий корень и близки по смыслу.'}));
