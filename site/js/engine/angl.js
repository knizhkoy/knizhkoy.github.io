// Поиск, задания и чтение чисел; данные загружаются отдельно по теме.
export const normal=s=>String(s??'').trim().toLowerCase().replace(/ё/g,'е').replace(/[’‘]/g,"'").replace(/\s+/g,' ');
export function poisk(words,q){const s=normal(q);return words.filter(w=>!s||normal(w.en).includes(s)||normal(w.ru).includes(s)||(w.alt||[]).some(a=>normal(a).includes(s)));}
export function rndPosev(seed=1){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
export function shuffle(a,rnd=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const overlap=(a,b,mode)=>{const x=normal(a.en),y=normal(b.en);if(x===y)return true;const groups=[['mother','mum'],['father','dad'],['grandmother','grandma'],['grandfather','grandad'],['blue','light blue','navy','turquoise'],['green','dark green'],['head','face'],['arm','hand'],['foot','feet','leg'],['shoes','trainers','sandals','slippers','boots','wellingtons'],['hat','cap','sun hat'],['jacket','coat'],['car','taxi','police car'],['train','underground train'],['ship','sailing boat','rowing boat'],['kettle','electric kettle'],['jug','milk jug'],['baby','child'],['children','brother and sister'],['sad','upset'],['happy','calm']];return groups.some(g=>g.includes(x)&&g.includes(y))&&(mode==='img'||groups.slice(0,4).some(g=>g.includes(x)&&g.includes(y)));};
export function zadaniya(temy,mode='en-ru',count=10,rnd=Math.random){
 const out=[];
 for(const t of temy){const source=t.words.filter(w=>mode!=='img'||(w.img&&!['mesyacy','vremena'].includes(t.id)&&!w.noPictureQuiz));for(const w of source){
 const key=mode==='en-ru'?'ru':'en',correct=w[key],others=shuffle([...new Set(t.words.filter(s=>!overlap(w,s,mode)&&normal(s[key])!==normal(correct)&&!(mode==='ru-en'&&normal(s.ru)===normal(w.ru))).map(s=>s[key]))],rnd).slice(0,3);
 if(others.length<2)continue;
 // Не задаём вопрос при неоднозначном совпадении перевода.
 if(mode==='ru-en'&&t.words.filter(s=>normal(s.ru)===normal(w.ru)).length>1)continue;
 out.push({w,mode,correct,options:shuffle([correct,...others],rnd),tema:t.id});
 }}
 return shuffle(out,rnd).slice(0,count);
}
const small=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const ipas={zero:'ˈzɪərəʊ',one:'wʌn',two:'tuː',three:'θriː',four:'fɔː',five:'faɪv',six:'sɪks',seven:'ˈsevn',eight:'eɪt',nine:'naɪn',ten:'ten',eleven:'ɪˈlevn',twelve:'twelv',thirteen:'ˌθɜːˈtiːn',fourteen:'ˌfɔːˈtiːn',fifteen:'ˌfɪfˈtiːn',sixteen:'ˌsɪksˈtiːn',seventeen:'ˌsevnˈtiːn',eighteen:'ˌeɪˈtiːn',nineteen:'ˌnaɪnˈtiːn',twenty:'ˈtwenti',thirty:'ˈθɜːti',forty:'ˈfɔːti',fifty:'ˈfɪfti',sixty:'ˈsɪksti',seventy:'ˈsevnti',eighty:'ˈeɪti',ninety:'ˈnaɪnti',hundred:'ˈhʌndrəd',thousand:'ˈθaʊznd',million:'ˈmɪljən',and:'ənd'};
function words(n){if(n<20)return small[n];if(n<100)return tens[Math.floor(n/10)]+(n%10?'-'+small[n%10]:'');if(n<1000)return small[Math.floor(n/100)]+' hundred'+(n%100?' and '+words(n%100):'');if(n===1000000)return 'one million';const r=n%1000;return words(Math.floor(n/1000))+' thousand'+(r?(r<100?' and ':' ')+words(r):'');}
export function chislo(v){const s=String(v).trim().replace(/\s/g,'');if(!/^\d{1,7}$/.test(s)||Number(s)>1000000)throw Error('Введите целое число от 0 до 1 000 000.');const en=words(Number(s));return{en,ipa:en.split(/[ -]/).map(w=>ipas[w]).join(' ')};}
export function propuski(w){const en=w.en,letters=Array.from(en),positions=letters.map((c,i)=>/[a-z]/i.test(c)?i:-1).filter(i=>i>=0);if(!positions.length)return en;const i=positions[Math.floor(positions.length/2)];letters[i]='_';return letters.join('');}
const PLOHO='SEX,ASS,ARSE,ANUS,SHIT,CRAP,PISS,FUCK,FUK,DICK,COCK,CUNT,CUM,TIT,BOOB,BUM,POO,PEE,FAG,GAY,NIG,HOE,SLUT,RAPE,KILL,DIE,DEAD,HELL,DAMN,NAZI,GUN,DRUG,BEER,WINE'.split(',');
export function chisto(grid,words){const svoi=words.map(w=>w.en.toUpperCase().replace(/[^A-Z]/g,'')),stroki=[...grid.map(r=>r.join('')),...grid[0].map((_,x)=>grid.map(r=>r[x]).join(''))];return stroki.every(s=>PLOHO.every(p=>!s.includes(p)||svoi.some(w=>w.includes(p))));}
export function setkaSlov(words,rnd=rndPosev(8),n=14){
 const grid=Array.from({length:n},()=>Array(n).fill('')),paths=[];
 for(const w of words){const s=w.en.toUpperCase().replace(/[^A-Z]/g,'');if(!s||s.length>n)continue;let placed=false;
 for(const [dx,dy] of shuffle([[1,0],[0,1]],rnd)){if(placed)break;const candidates=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const p=Array.from(s,(_,i)=>[x+dx*i,y+dy*i]);if(p.every(([a,b],i)=>a<n&&b<n&&(!grid[b][a]||grid[b][a]===s[i])))candidates.push(p);}if(candidates.length){const p=candidates[Math.floor(rnd()*candidates.length)];p.forEach(([x,y],i)=>grid[y][x]=s[i]);paths.push({word:w,path:p});placed=true;}}
 }
 if(paths.length!==words.length)throw Error('Не все слова разместились.');
 // Заполняем и проверяем, что каждое слово имеет ровно одно вхождение.
 const alphabet='ABCDEFGHIJKLMNOPRSTUVWXYZ';
 for(let attempt=0;attempt<150;attempt++){const filled=grid.map(r=>r.map(c=>c||alphabet[Math.floor(rnd()*alphabet.length)]));let ok=true;for(const w of words){const s=w.en.toUpperCase().replace(/[^A-Z]/g,'');let found=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(const [dx,dy] of [[1,0],[0,1]]){if(Array.from(s,(c,i)=>filled[y+dy*i]?.[x+dx*i]===c).every(Boolean))found++;}if(found!==1){ok=false;break;}}if(ok&&chisto(filled,words))return{grid:filled,paths};}
 throw Error('Не удалось собрать однозначную сетку.');
}
