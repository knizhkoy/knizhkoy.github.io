// Формы и предложения. Неправильные глаголы – из общего словаря.
import {VERBS} from './glagoly-dannye.js';
import {VERB_FORMS} from './gram-verbs-formy.js';
import {NOUN_FORMS} from './gram-nouns-formy.js';
const irregular=new Map(VERBS.map(v=>[v.base.toLowerCase(),v]));
export const SUBJECTS=['I','you','he','she','it','we','they','Kate','Nick','Ben','Lucy','Tom','Alice','Sam','Emma'];
export const TENSES=[
 ['present-simple','Present Simple','настоящее','simple'],['present-continuous','Present Continuous','сейчас','continuous'],['present-perfect','Present Perfect','прошлое связано с настоящим','perfect'],['present-perfect-continuous','Present Perfect Continuous','до настоящего','perfect-continuous'],
 ['past-simple','Past Simple','прошлое','simple'],['past-continuous','Past Continuous','в момент в прошлом','continuous'],['past-perfect','Past Perfect','до момента в прошлом','perfect'],['past-perfect-continuous','Past Perfect Continuous','продолжалось до момента в прошлом','perfect-continuous'],
 ['future-simple','Future Simple','будущее','simple'],['future-continuous','Future Continuous','в момент в будущем','continuous'],['future-perfect','Future Perfect','к моменту в будущем','perfect'],['future-perfect-continuous','Future Perfect Continuous','будет продолжаться до момента в будущем','perfect-continuous']
];
const modal=new Set(['can','could','may','might','must','shall','should','will','would','ought']);
const vowels='aeiou';
const cvc=s=>/[^aeiou][aeiou][^aeiouwxy]$/.test(s);
const word=s=>String(s??'').trim().toLowerCase();
function assertWord(s){const w=word(s);if(!/^[a-z]{1,30}(-[a-z]+)?$/.test(w))throw Error('Введите одно английское слово в начальной форме.');return w;}
export function formyGlagola(value,accent='uk'){
 const v=assertWord(String(value??'').trim().replace(/^to\s+/i,''));if(modal.has(v))throw Error('У модальных глаголов особые формы. Выберите обычный глагол.');
 const specialForms={quiz:{s:'quizzes',ing:'quizzing',ed:'quizzed'},program:{s:'programs',ing:'programming',ed:'programmed'}};
 const known=VERB_FORMS[v]||specialForms[v],iv=irregular.get(v),uk=accent!=='us',warning=[];
 if(!known&&!iv){const candidate=VERBS.find(x=>x.base!==v&&[...x.uk.flat(),...x.us.flat()].some(q=>q.word===v))?.base||Object.entries(VERB_FORMS).find(([b,f])=>b!==v&&[f.s,f.ing,f.ed].some(x=>x===v))?.[0];if(candidate)throw Error('Введите начальную форму: '+candidate+'.');}
 let s,ing,past,part;
 if(v==='be'){return {base:v,s:'is',ing:'being',past:'was / were',part:'been',known:true,warning:'',why:'У be особые формы am, is, are, was, were.'};}
 if(known?.s)s=known.s;else if(v==='have')s='has';else if(/[^aeiou]y$/.test(v))s=v.slice(0,-1)+'ies';else if(/(s|ss|sh|ch|x|z|o)$/.test(v))s=v+'es';else s=v+'s';
 if(known?.ing)ing=known.ing;else if(/ie$/.test(v))ing=v.slice(0,-2)+'ying';else if(/(ee|oe|ye)$/.test(v))ing=v+'ing';else if(/e$/.test(v))ing=v.slice(0,-1)+'ing';else if(/c$/.test(v))ing=v+'king';else if(cvc(v)&&v.length<=4)ing=v+v.slice(-1)+'ing';else ing=v+'ing';
 if(iv){const f=uk?iv.uk:iv.us;past=f[1][0].word;part=f[2][0].word;}
 else {if(known?.ed)past=String(known.ed).split('/')[0].trim();else if(/e$/.test(v))past=v+'d';else if(/[^aeiou]y$/.test(v))past=v.slice(0,-1)+'ied';else if(/c$/.test(v))past=v+'ked';else if(cvc(v)&&v.length<=4)past=v+v.slice(-1)+'ed';else past=v+'ed';part=past;}
 if(!uk){if(v==='travel'){ing='traveling';past=part='traveled';}if(v==='cancel'){ing='canceling';past=part='canceled';}if(v==='label'){ing='labeling';past=part='labeled';}}
 if(!known&&!iv)warning.push('Слова нет в проверенном списке. Формы построены по правилу, уточните ударение и исключения в словаре.');
 if(!known&&iv)warning.push('Прошедшие формы взяты из словаря неправильных глаголов; написание -ing проверьте, если глагол редкий.');
 return {base:v,s,ing,past,part,irregular:!!iv,known:!!(known||iv),warning:warning.join(' '),why:iv?'V2 и V3 – из словаря неправильных глаголов.':'Для правильного глагола V2 и V3 совпадают.'};
}
export const third=s=>['he','she','it'].includes(s.toLowerCase())||!['i','you','we','they'].includes(s.toLowerCase());
export function beForm(s,past=false){const x=s.toLowerCase();return past?(['you','we','they'].includes(x)?'were':'was'):x==='i'?'am':third(s)?'is':'are';}
const cap=s=>s.slice(0,1).toUpperCase()+s.slice(1);
const lowerSubject=s=>s==='I'||SUBJECTS.slice(7).includes(s)?s:s.toLowerCase();
const pronoun=s=>['I','you','he','she','it','we','they'].includes(s)?s:['Kate','Lucy','Alice','Emma'].includes(s)?'she':'he';
const RU={I:'я',you:'ты / вы',he:'он',she:'она',it:'оно / это',we:'мы',they:'они'};
const REG_RU={play:'играть',work:'работать',study:'учиться',walk:'гулять',talk:'разговаривать',visit:'посещать',travel:'путешествовать',paint:'рисовать красками',clean:'убирать',help:'помогать',watch:'смотреть',listen:'слушать',look:'смотреть',cook:'готовить',dance:'танцевать',stop:'останавливаться',open:'открывать',close:'закрывать',like:'любить',wait:'ждать',finish:'заканчивать'};
const NEG={am:'am not',is:'is not',are:'are not',was:'was not',were:'were not',do:'do not',does:'does not',did:'did not',have:'have not',has:'has not',had:'had not',will:'will not'};
const shortNeg={am:'am not',is:"isn't",are:"aren't",was:"wasn't",were:"weren't",do:"don't",does:"doesn't",did:"didn't",have:"haven't",has:"hasn't",had:"hadn't",will:"won't"};
export function predlozhenie({subject='I',verb='play',tense='present-simple',type='affirmative',tail='',accent='uk'}={}){
 if(!SUBJECTS.includes(subject))throw Error('Выберите подлежащее.');
 if(!TENSES.some(t=>t[0]===tense))throw Error('Выберите время.');
 const f=formyGlagola(verb,accent),[period,aspect,...rest]=tense.split('-'),a=rest.length?aspect+'-'+rest.join('-'):aspect,past=period==='past',future=period==='future',v=f.base;
 const be=beForm(subject,past),have=past?'had':third(subject)?'has':'have',doer=past?'did':third(subject)?'does':'do';
 let aux='',predicate='',positive='',rule='';
 if(a==='simple'&&!future&&v==='be'){aux=be;positive=be;rule='У to be свои формы. В вопросе переставляем глагол перед подлежащим; do и does не нужны.';}
 else if(a==='simple'&&!future){aux=doer;predicate=v;positive=past?f.past:third(subject)?f.s:v;rule=past?'В утверждении нужна V2; после did возвращаем начальную форму.':'В утверждении he, she, it требуют формы с -s/-es. После do/does – начальная форма.';}
 else if(a==='simple'){aux='will';predicate=v;positive=aux+' '+predicate;rule='После will всегда начальная форма глагола.';}
 else if(a==='continuous'){aux=future?'will':be;predicate=(future?'be ':'')+f.ing;positive=aux+' '+predicate;rule='В Continuous нужна форма be и глагол с -ing.';}
 else if(a==='perfect'){aux=future?'will':have;predicate=(future?'have ':'')+f.part;positive=aux+' '+predicate;rule='В Perfect нужна форма have и третья форма глагола.';}
 else {aux=future?'will':have;predicate=(future?'have ':'')+'been '+f.ing;positive=aux+' '+predicate;rule='В Perfect Continuous используется have + been + глагол с -ing.';}
 const tailText=String(tail??'').trim().replace(/[.?!]+$/,'').slice(0,80),end=tailText?' '+tailText:'';
 const sb=lowerSubject(subject),short=pronoun(subject),not=NEG[aux]||aux+' not';let sentence;
 if(type==='affirmative')sentence=cap(sb)+' '+positive+end+'.';
 else if(type==='negative')sentence=cap(sb)+' '+not+(predicate?' '+predicate:'')+end+'.';
 else if(type==='question')sentence=cap(aux)+' '+sb+(predicate?' '+predicate:'')+end+'?';
 else if(type==='short')sentence='Yes, '+short+' '+aux+'. / No, '+short+' '+shortNeg[aux]+'.';
 else throw Error('Выберите вид предложения.');
 // В ответе на You обычно меняется лицо, если вопрос обращён к собеседнику.
 if(type==='short'&&subject==='I'){const helper=aux==='am'?'are':aux==='was'?'were':aux;sentence='Yes, you '+helper+'. / No, you '+(shortNeg[helper]||helper+' not')+'.';}
 if(type==='short'&&subject==='you'){const helper=aux==='are'?'am':aux==='were'?'was':aux==='do'?'do':aux==='have'?'have':aux;sentence='Yes, I '+helper+'. / No, I '+(shortNeg[helper]||helper+' not')+'.';}
 let warning=f.warning;if(v==='be'&&a.includes('continuous'))warning+=' С be форма being обычно обозначает временное поведение, а не постоянное свойство.';
 if(a.includes('continuous')&&['know','believe','understand','own','want','need','like','love','hate','remember','belong','seem'].includes(v))warning+=' Этот глагол обычно описывает состояние и редко употребляется в Continuous; нужен подходящий контекст.';
 return {sentence,rule,warning:warning.trim(),forms:f,scheme:(RU[subject]||subject)+' · '+(irregular.get(v)?.translation||REG_RU[v]||'действие «'+v+'»')+' · '+TENSES.find(t=>t[0]===tense)[2]+' · '+({affirmative:'утверждение',negative:'отрицание',question:'вопрос',short:'краткий ответ'}[type]),aux};
}
export function vseVremena(o={}){return TENSES.map(t=>({id:t[0],name:t[1],period:t[2],...predlozhenie({...o,tense:t[0]})}));}
export const PRONOUNS=[
 ['I','me','my','mine','myself','я'],['you','you','your','yours','yourself / yourselves','ты / вы'],['he','him','his','his','himself','он'],['she','her','her','hers','herself','она'],['it','it','its','–','itself','это / оно'],['we','us','our','ours','ourselves','мы'],['they','them','their','theirs','themselves','они']];
export function mestoimenie(person='I',role='subject'){const row=PRONOUNS.find(r=>r[0]===person);if(!row)throw Error('Выберите лицо.');const roles=['subject','object','possessive','absolute','reflexive'],i=roles.indexOf(role);if(i<0)throw Error('Выберите вид местоимения.');const form=row[i], examples=[cap(form)+' can swim.','Kate can see '+form+'.','This is '+form+' bag.',form==='–'?'У its нет обычной самостоятельной формы.':'This bag is '+form+'.',cap(person)+' '+(person==='I'?'can': 'can')+' do it '+form+'.'];return {form,sentence:examples[i],rule:['Подлежащее отвечает на вопрос кто?','Объектная форма после глагола или предлога.','Перед существительным нужна притяжательная форма.','Самостоятельная притяжательная форма употребляется без существительного.','Возвратная форма указывает на того же участника.'][i]};}
export function mnozhestvennoe(value){const v=assertWord(value),specialNouns={quiz:{plural:'quizzes',rule:'Конечная z удваивается, прибавляется -es.'},stomach:{plural:'stomachs',rule:'В stomach сочетание ch произносится /k/, поэтому добавляется -s.'},monarch:{plural:'monarchs',rule:'Конечное ch произносится /k/, добавляется -s.'}};const n=NOUN_FORMS[v]||specialNouns[v];if(n)return {singular:v,plural:n.plural,variants:n.variants||[],rule:n.rule,known:true};
 if(['information','advice','furniture','equipment','homework','news','money','water','milk','rice','bread','luggage','traffic','knowledge','weather'].includes(v))return {singular:v,plural:'Нет обычной формы множественного числа',variants:[],rule:'В обычном значении это неисчисляемое существительное; для количества используйте единицу измерения или счётное слово.',known:true};
 if(['scissors','trousers','jeans','shorts','glasses','tights'].includes(v))return {singular:v,plural:v,variants:[],rule:'Для этого значения слово обычно имеет форму множественного числа. Одна пара – a pair of '+v+'.',known:true};
 let p;if(/[^aeiou]y$/.test(v))p=v.slice(0,-1)+'ies';else if(/(s|ss|sh|ch|x|z)$/.test(v))p=v+'es';else p=v+'s';
 return {singular:v,plural:p,variants:[],rule:'Предположительная форма по общему правилу. Слова нет в проверенном списке; проверьте исключения и исчисляемость.',known:false};
}
export function artikl(value,{kind='first',count='one'}={}){
 const raw=String(value??'').trim();if(!raw||raw.length>60||!/^[A-Za-z][A-Za-z '-]*$/.test(raw))throw Error('Введите английское слово или короткую фразу.');
 const v=raw.toLowerCase(),first=v.split(' ')[0];let art,why;
 if(kind==='proper'){art='';why='Перед большинством личных имён и названий городов артикль не нужен. Есть устойчивые исключения у географических названий.';}else if(kind==='known'||kind==='unique'){art='the';why='Предмет уже известен собеседнику или единственный в данной ситуации.';}
 else if(count==='many'||count==='mass'||kind==='general'&&count!=='one'){art='';why='Во множественном числе или с неисчисляемым существительным в общем значении артикль обычно не нужен.';}
 else if(count==='one'){
  const special=/^(honest|honesty|honour|honor|hour|heir)(?:s|ly|able)?$/.test(first);
  const consonant=/^(uni(vers|form|on|que|t|corn|later|fy|fic|ted)|use|usual|euro|ewe|eu(log|phem)|one|once|ufo)/.test(first);
  let vowel=special||(!consonant&&/^[aeiou]/.test(first));
  const token=raw.split(' ')[0];if(/^[A-Z]{2,}$/.test(token))vowel=!/^(NASA|NATO|UNESCO|UNICEF)$/.test(token)&&/^[AEFHILMNORSX]/.test(token);
  art=vowel?'an':'a';why='Один исчисляемый предмет впервые назван или один из многих. '+(vowel?'Первый звук гласный, нужен an.':'Первый звук согласный, нужен a.')+' Для незнакомых слов и сокращений проверьте произношение.';
 }else throw Error('Укажите тип существительного.');
 return {article:art||'без артикля',sentence:(art?art+' ':'')+raw,rule:why};
}
export function edZvuk(v){const f=formyGlagola(v);if(f.irregular)throw Error('Неправильный глагол: правило -ed не подходит.');if(/[td]$/.test(v))return '/ɪd/';return 'После глухого звука – /t/, после звонкого или гласного – /d/. Смотрите на звук, не на букву.';}
export function rndPosev(seed=1){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
export function shuffle(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function zadaniya(data,kind='all',n=10,rnd=Math.random){return shuffle(data.questions.filter(q=>kind==='all'||q.kind===kind),rnd).slice(0,n).map(q=>({...q,options:shuffle(q.options,rnd)}));}
