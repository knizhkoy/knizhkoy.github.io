import {shuffle,rndPosev} from './okr.js';
import {TESTY} from './testy-dannye.js';
export const ABC=['А','Б','В'];
export function getTest(id){const t=TESTY[id];if(!t)throw Error('Неизвестный тест');return t;}
export const topics=(id,grade)=>[...new Set(getTest(id).questions.filter(q=>q.grade===Number(grade)).map(q=>q.topic))];
// Порядок хранится в копии вопроса до конца попытки, в том числе после ошибки.
export function mixOptions(questions,rnd=Math.random){
 return questions.map(q=>({...q,options:shuffle(q.options,rnd)}));
}
export function selectQuestions(id,grade,topic='',rnd=Math.random){
 const a=getTest(id).questions.filter(q=>q.grade===Number(grade)&&(!topic||q.topic===topic));
 if(a.length<10)throw Error('Недостаточно вопросов');
 return mixOptions(shuffle(a,rnd).slice(0,10),rnd);
}
// С этими начальными значениями во всех 16 наборах встречаются А, Б и В.
const printSeeds={'testy-po-matematike':16551,'testy-po-russkomu-yazyku':41067};
export function readyTest(id,grade,variant=1){
 if(![1,2,3,4].includes(Number(grade))||![1,2].includes(Number(variant)))throw Error('Выберите класс и вариант');
 const rnd=rndPosev(7967+Number(grade)*31+Number(variant)*731),names=topics(id,grade);
 // Варианты используют разные половины каждой темы.
 const pools=names.map(t=>getTest(id).questions.filter(q=>q.grade===Number(grade)&&q.topic===t).slice((variant-1)*5,variant*5));
 // Если есть задание с рисунком, включаем его в лист.
 const list=[];for(const pool of pools){const im=pool.find(q=>q.img);const choice=im||shuffle(pool,rnd)[0];list.push(choice);}
 const remaining=shuffle(pools.flat().filter(q=>!list.some(x=>x.id===q.id)),rnd);
 list.push(...remaining.slice(0,10-list.length));
 // Для двух предметов перестановки зависят от предмета, класса и номера
 // варианта, но не от числа случайных выборов при отборе заданий.
 const seed=printSeeds[id];
 const optionsRnd=seed ? rndPosev(seed+Number(grade)*31+Number(variant)*731) : rnd;
 return mixOptions(shuffle(list,rnd),optionsRnd);
}
export function reviewPage(id,topic){
 let links={};
 if(id==='testy-po-matematike')links={'Счёт и состав чисел до 10':'primery-1-klass','Сложение и вычитание до 10':'primery-1-klass','Сложение и вычитание до 20':'primery-1-klass','Сложение и вычитание до 100 с переходом через десяток':'stolbik','Умножение и деление на 2, 3, 4, 5':'tablica-umnozheniya','Таблица умножения и деления':'tablica-umnozheniya','Внетабличное умножение и деление':'stolbik','Письменное умножение и деление':'stolbik','Деление с остатком':'stolbik','Площадь и периметр':'perimetr-i-ploshchad','Периметр':'perimetr-i-ploshchad'};
 if(id==='testy-po-russkomu-yazyku')links={'Звуки и буквы':'foneticheskiy-razbor-slova','Слоги и ударение':'foneticheskiy-razbor-slova','Безударные гласные':'proverochnoe-slovo','Парные согласные':'proverochnoe-slovo','Непроизносимые согласные':'proverochnoe-slovo','Корень и однокоренные слова':'razbor-slova-po-sostavu','Состав слова':'razbor-slova-po-sostavu','Падежи':'tablica-padezhey','Три склонения':'sklonenie-sushchestvitelnyh','Окончания существительных':'sklonenie-sushchestvitelnyh','Спряжение глаголов':'spryazhenie-glagolov','Части речи':'chasti-rechi','Члены предложения':'razbor-predlozheniya','Синонимы и антонимы':'sinonimy'};
 if(id==='testy-po-okruzhayushchemu-miru')links={'Растения':'stroenie-rasteniya','Живая и неживая природа, времена года':'vremena-goda','Животные':'zhivotnye-i-ih-detenyshi','Животные, цепи питания и сообщества':'cepi-pitaniya','Горные породы, полезные ископаемые и почва':'poleznye-iskopaemye','Воздух и вода':'krugovorot-vody','Организм человека и безопасность':'stroenie-cheloveka','Здоровье и безопасность':'pravila-bezopasnosti-dlya-detey','Природные зоны':'prirodnye-zony-rossii'};
 return links[topic]?'../'+links[topic]+'/':'';
}
