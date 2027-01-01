import {NOUNS, MASS, ADJECTIVES} from './trangl-slova.js';

const names = ['Kate','Tom','Ann','Ben','Lucy','Sam'];
const levelNum = l => ({A1:1,A2:2,B1:3}[l] || 1);
const pick = (items,rng) => items[Math.floor(rng()*items.length)];
const choose = (items,rng,n=3) => {
  const a=[...new Set(items)], result=[];
  while(a.length&&result.length<n) result.push(a.splice(Math.floor(rng()*a.length),1)[0]);
  return result;
};
const make = (prompt,sentence,answer,distractors,rule,rng) => ({
  prompt,sentence,answer,options:[answer,...choose(distractors.filter(x=>x!==answer),rng)],rule
});
const nounPool = level => NOUNS.filter(n=>levelNum(n.level)<=levelNum(level));
const visual = n => ['food','animal','person','object','place'].includes(n.group);
const article = n => n.article;
const cap = s => s[0].toUpperCase()+s.slice(1);
const count = rng => pick([2,3,4,5,6,7,8,9,10,12],rng);
const singularPerson = name => ['Kate','Ann','Lucy'].includes(name) ? ['she','her','her','hers'] : ['he','him','his','his'];

function articles(level,rng) {
  const n=pick(nounPool(level).filter(n=>visual(n)||n.sing==='hour'),rng);
  const person=pick(names,rng);
  if(n.sing==='university') return make('Выбери a или an.',`${person} studies at ___ university.`,'a',['an'],'В слове university первый звук согласный. Поэтому ставим a.',rng);
  if(n.sing==='hour') return make('Выбери a или an.',`${person} waited for ___ hour.`,'an',['a'],'В слове hour буква h не произносится. Первый звук гласный, поэтому ставим an.',rng);
  if(rng()<0.45) {
    const templates=[
      `${person} can see ___ ${n.sing} in the picture.`,
      `There is ___ ${n.sing} in this picture.`,
      `Can you see ___ ${n.sing} in the picture?`,
      `The drawing shows ___ ${n.sing}.`,
      `I can see ___ ${n.sing} on the page.`
    ];
    return make('Выбери a или an.',pick(templates,rng),article(n),['a','an'],
      article(n)==='an'?'Перед гласным звуком ставим an. Считаем звуки, а не буквы.':'Перед согласным звуком ставим a. Считаем звуки, а не буквы.',rng);
  }
  const templates=[
    `The picture shows ${article(n)} ${n.sing}. Find ___ same ${n.sing} in the other picture.`,
    `${person} drew ${article(n)} ${n.sing}. Look at ___ ${n.sing} in this drawing.`
  ];
  return make('Укажи тот же предмет. Выбери артикль.',pick(templates,rng),'the',['a','an'],
    'Предмет уже назван или известен собеседнику. Ставим the.',rng);
}

function quantifiers(level,rng) {
  const isMass=rng()<0.5;
  const physical=['water','rice','bread','milk','sugar','salt','butter','flour','money','sand','snow','meat'];
  const other=['advice','homework','information','furniture','equipment','luggage','rubbish','gold','wool'];
  const massPool=MASS.filter(n=>physical.includes(n)||(levelNum(level)>1&&other.includes(n)));
  const countPool=nounPool(level).filter(visual);
  const n=isMass?pick(massPool,rng):pick(countPool,rng).plural;
  if(rng()<0.5) {
    const neg=rng()<0.5, ans=neg?'any':'some';
    const was=isMass?'was':'were';
    const templates=neg?[
      `There ${was}n't ___ ${n} at all.`,`There ${was}n't ___ ${n} left.`
    ]:[
      `There ${was} ___ ${n}.`,`There ${was} still ___ ${n} left.`
    ];
    return make('Выбери some или any.',pick(templates,rng),ans,['some','any'],
      neg?'В обычном отрицании ставим any. Здесь есть отрицание.':'В утверждении ставим some. Это неопределённое количество.',rng);
  }
  const ans=isMass?'much':'many';
  return make('Выбери much или many.',pick([`How ___ ${n} ${isMass?'was':'were'} there?`,`How ___ ${n} ${isMass?'is':'are'} left?`,`How ___ ${n} do we have?`],rng),ans,['much','many'],
    isMass?'Это неисчисляемое существительное. Для количества используем much.':'Это исчисляемое существительное во множественном числе. Для количества используем many.',rng);
}

function plural(level,rng) {
  const n=pick(nounPool(level),rng);
  const s=n.sing,p=n.plural;
  // Do not include variants that are permitted in restricted senses.
  const avoid={person:['persons'],fish:['fishes'],cactus:['cactuses','cacti'],index:['indices','indexes'],focus:['foci','focuses'],formula:['formulae','formulas'],medium:['media','mediums'],octopus:['octopi','octopuses'],hoof:['hoofs','hooves'],dwarf:['dwarfs','dwarves'],scarf:['scarfs','scarves'],wharf:['wharfs','wharves']};
  const wrong=[s,s+'s',s+'es',s+'ies',s.replace(/y$/,'ies'),s.replace(/fe?$/,'ves')]
    .filter(x=>x!==p&&!(avoid[s]||[]).includes(x));
  const regular=p===s?'У слова форма множественного числа совпадает с единственной.':p===s+'s'?'Чаще всего добавляем -s.':p===s+'es'?'В этом слове добавляем -es.':/[^aeiou]y$/.test(s)&&p===s.slice(0,-1)+'ies'?'После согласной меняем -y на -ies.':'Запомни форму '+p+'.';
  return make('Выбери множественное число слова '+s+'.',`There are ${count(rng)} ___.`,p,wrong,'После числа больше одного нужна форма множественного числа. '+regular,rng);
}

function pronouns(level,rng) {
  const who=pick(names.filter(x=>x!=='Sam'),rng), forms=singularPerson(who), mode=Math.floor(rng()*6);
  const n=pick(nounPool(level).filter(n=>n.group==='object'&&(forms[0]==='she'||n.sing!=='dress')),rng);
  const other=pick(names.filter(x=>x!==who),rng);
  if(mode===0) return make('Замени имя '+who+' личным местоимением.',`${who} is here. ___ is ready to start.`,cap(forms[0]),['He','She','Him','Her'], 'В роли подлежащего ставим he или she. Они заменяют имя человека.',rng);
  if(mode===1) return make('Замени имя '+who+' личным местоимением.',`${who} is at the door. Please let ___ in.`,forms[1],['he','she','him','her'], 'После глагола здесь нужно дополнение. Используем him или her.',rng);
  if(mode===2) return make('Вставь притяжательное местоимение.',`${who} has ${article(n)} ${n.sing}. This is ___ ${n.sing}.`,forms[2],['he','she','his','her','hers'], 'Перед существительным ставим притяжательную форму. Она показывает, кому принадлежит предмет.',rng);
  if(mode===3) return make('Вставь самостоятельное притяжательное местоимение.',`${who} owns this ${n.sing}. It is ___.`,forms[3],['he','she','him','her','his','hers'], 'После притяжательного местоимения здесь нет существительного. Нужна самостоятельная форма his или hers.',rng);
  if(mode===4) return make('Замени два имени одним местоимением.',`${who} and ${other} are waiting. ___ are outside.`,'They',['Them','We','He'], 'Два человека – это they. В роли подлежащего используем they.',rng);
  return make('Вставь притяжательное местоимение.',`This ${n.sing} belongs to me. It is ___.`,'mine',['my','me','I'], 'Предмет мой, а существительного после пропуска нет. Нужна форма mine.',rng);
}

function possessive(level,rng) {
  const item=pick(nounPool(level).filter(n=>n.group==='object'),rng);
  const person=pick(names,rng);
  if(levelNum(level)>1&&rng()<0.4) {
    const group=pick(['children','men','women','teachers','students','parents','girls','boys'],rng);
    const ans=group.endsWith('s')?group+"'":group+"'s";
    return make('Запиши притяжательную форму слова '+group+'.',`The ${item.sing} belongs to the ${group}. It is the ___ ${item.sing}.`,ans,[group,group+"'",group+"'s",group+"s'"], group.endsWith('s')?'Множественное число оканчивается на -s. После него ставим апостроф.':'У этой формы множественного числа нет окончания -s. Добавляем апостроф и s.',rng);
  }
  return make('Поставь имя '+person+' в притяжательный падеж.',`This ${item.sing} belongs to ${person}. It is ___ ${item.sing}.`,person+"'s",[person,person+"s",person+"s'",person+"'"], 'У одного обладателя к имени добавляем апостроф и s. Это притяжательный падеж.',rng);
}

function comparison(level,rng) {
  const pool=ADJECTIVES.filter(a=>levelNum(a.level)<=levelNum(level)&&a.nouns.some(n=>nounPool(level).some(v=>v.sing===n)));
  const a=pick(pool,rng);
  const compatible=a.nouns.filter(n=>nounPool(level).some(v=>v.sing===n));
  const n=pick(compatible,rng);
  const item=NOUNS.find(v=>v.sing===n);
  const superForm=a.super.replace(/^the /,'');
  const superlative=!!item&&rng()<0.5;
  const sentence=superlative?
    pick([`Of all three ${item.plural}, this one is the ___.`,`This is the ___ of the three ${item.plural}.`],rng):
    item?pick([`This ${n} is ___ than that one.`,`The first ${n} is ___ than the second.`,`That ${n} is ___ than this one.`],rng):`The ${n} here is ___ than the ${n} there.`;
  const answer=superlative?superForm:a.comp;
  // Only other degrees and ungrammatical double marking; no alternative comparatives.
  return make((superlative?'Выбери превосходную степень.':'Выбери сравнительную степень.')+' Прилагательное: '+a.base+'.',sentence,answer,
    [a.base,superlative?a.comp:superForm,superlative?'most '+superForm:'more '+a.comp],
    superlative?'Сравниваем три предмета. Используем превосходную степень с the.':'Сравниваем два предмета. Перед вторым предметом стоит than.',rng);
}

export function nounTask(topic,level,rng=Math.random) {
  const generator={articles,quantifiers,plural,pronouns,possessive,comparison}[topic];
  if(!generator) throw new Error('Неизвестная тема: '+topic);
  return generator(level,rng);
}
