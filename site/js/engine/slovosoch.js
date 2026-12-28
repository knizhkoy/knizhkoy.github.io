import { slovar, isklyucheniya, vidy } from './slovosoch-slova.js';

const klyuch = t => t.toLowerCase().replace(/ё/g,'е');
const gotovye = new Map(slovar.map(q=>[klyuch(q.t),q]));
const net = new Map(isklyucheniya.flatMap(([a,h])=>a.map(t=>[klyuch(t),h])));
const predlogi = new Set('в во на к ко из из-за из-под от о об обо под подо по у с со за над перед для до без при про через между около вокруг после по-за ради вместо'.split(' '));
const nePara = h => ({zag:'Не словосочетание',h});
const podskazka = h => ({zag:'Введите два или три слова',h});

export function razbor(input) {
  const t = String(input ?? '').trim().toLowerCase().replace(/[.!?]+$/,'').replace(/\s+/g,' ');
  if (!t) return podskazka('Например, «деревянный стол».');
  if (t.length>60 || !/^[а-яё]+(?:[- ][а-яё]+)*$/.test(t))
    return podskazka('Напишите слова русскими буквами через пробел, без цифр и знаков препинания.');
  const a=t.split(' '), k=klyuch(t);
  if (a.length<2 || a.length>3) return podskazka('Выделите одну пару. Предлог можно оставить при зависимом слове.');
  if (gotovye.has(k)) return {q:gotovye.get(k)};
  if (net.has(k)) return nePara(net.get(k));
  if (predlogi.has(a[0]) && a.length===2) return nePara('Предлог со словом образует одну форму. Добавьте главное слово, например «подойти к окну».');
  if (a.length===3 && ['и','или','либо'].includes(a[1])) return nePara('Если союз соединяет равноправные слова, у них нет главного и зависимого.');
  if (predlogi.has(a[a.length-1])) return podskazka('После предлога нужно слово. Допишите его.');
  return {a};
}

// Ответы хранятся только на время текущего разбора. При возврате проходим ту же ветвь.
export function put(a,otvety=[]) {
  let i=0;
  const est = () => i<otvety.length;
  const da = () => otvety[i++];
  const sprosit = (v,h) => ({v,h});
  if (!est()) return sprosit('Есть ли здесь два самостоятельных слова, одно из которых поясняет другое?',
    'Исключите основу предложения, равноправные слова, части одной формы и устойчивые выражения.');
  if (!da()) return nePara('Для разбора нужна подчинительная связь. Выберите слова, между которыми можно задать вопрос от главного к зависимому.');
  let para=a;
  if(a.length===3) {
    if(predlogi.has(a[1])) para=[a[0],a.slice(1).join(' ')];
    else if(predlogi.has(a[0])) {
      if(!est()) return sprosit('Предлог относится к последнему слову?',
        'В группе «на дальнем берегу» предлог относится к слову «берегу». Для разбора признака оставьте «дальнем берегу». В группе «к окну подойти» предлог относится к слову «окну».');
      para=da()?a.slice(1):[a.slice(0,2).join(' '),a[2]];
    }
    else {
      if (!est()) return sprosit('Первые два слова связаны напрямую?', 'В группе из трёх самостоятельных слов разберите одну пару за раз.');
      if(da()) para=a.slice(0,2);
      else {
        if (!est()) return sprosit('Связаны первое и последнее слова?', 'Если нет, оставим второе и третье.');
        para=da()?[a[0],a[2]]:a.slice(1);
      }
    }
  }
  if (!est()) return sprosit('Вопрос идёт от «'+para[0]+'» к «'+para[1]+'»?', 'Например, от предмета к его признаку или от действия к предмету. Если вопрос идёт в обратную сторону, выберите «Нет».');
  const [gl,zav]=da()?para:[para[1],para[0]];
  const itog=(tip,vopros,h)=>({gl,zav,zag:vidy[tip],vopros,h});
  const proverka=(v,h)=>({...sprosit(v,h),gl,zav});
  if(!est()) return proverka('Если изменить «'+gl+'» по падежам или числам, «'+zav+'» повторяет эту форму?',
    'Проверьте на двух формах. Например, «синий плащ» и «синего плаща».');
  let tip;
  if(da()) tip=0;
  else {
    if(!est()) return proverka('Зависимое слово стоит в косвенном падеже и называет предмет или указывает на него?',
      'Подставьте вопрос «кого?», «чему?», «с кем?» или другой падежный вопрос. Слова «его», «её», «их» со значением принадлежности сюда не входят.');
    if(da()) tip=1;
    else {
      if(!est()) return proverka('Зависимое слово неизменяемое или стоит в неизменяемой форме?',
        'Так ведут себя наречия, инфинитивы, деепричастия и притяжательные «его», «её», «их».');
      if(!da()) return {gl,zav,zag:'Проверьте пару в предложении',h:'Признаки не совпали. Вернитесь к выбору главного слова или уточните, какой частью речи выражено зависимое.'};
      tip=2;
    }
  }
  const pred = zav.includes(' ')?zav.split(' ')[0]:'';
  const gruppy = [
    ['какой','какая','какое','какие','чей','чья','чьё','чьи','какого','какую','каким','каких','какими','какому','каком'],
    ['кого','чего','кому','чему','что','кем','чем','ком'],
    ['как','где','когда','куда','откуда','насколько','зачем','что делать','что сделать','чей','чья','чьё','чьи']
  ];
  const formy = {из:['кого','чего'],к:['кому','чему'],с:['кем','чем','кого','чего'],о:['ком','чём'],в:['кого','что','ком','чём'],на:['кого','что','ком','чём'],
    от:['кого','чего'],до:['кого','чего'],без:['кого','чего'],для:['кого','чего'],у:['кого','чего'],
    над:['кем','чем'],перед:['кем','чем'],под:['кого','что','кем','чем'],за:['кого','что','кем','чем']};
  let variants = gruppy[tip];
  // Подсказка влияет лишь на порядок вопросов. Окончание не определяет связь.
  if(tip===0) {
    const pervyy=/ая$|яя$/.test(zav)?'какая':/ое$|ее$/.test(zav)?'какое':/ые$|ие$/.test(zav)?'какие':'какой';
    variants=[pervyy,...variants.filter(x=>x!==pervyy)];
  }
  if(tip===1 && pred) variants=(formy[pred]||[...variants,'чём']).map(x=>pred+' '+x);
  if(tip===1 && !pred) variants=variants.filter(x=>x!=='ком');
  if(tip===2 && ['его','её','их'].includes(zav)) variants=variants.slice(-4);
  else if(tip===2 && /ть(ся)?$/.test(zav)) variants=[...variants.slice(7,9),...variants.slice(0,7)];
  const why=['Формы слов согласуются.','Главное слово требует определённого падежа.','Зависимое слово присоединяется по смыслу.'][tip];
  for(const v of variants) {
    if(!est()) return {...proverka('Подходит вопрос «'+gl+' ('+v+'?) '+zav+'»?', 'По вашим ответам получается '+vidy[tip].toLowerCase()+'. Переберите вопросы или оставьте свой.'),svoi:true,tip};
    if(da()) return itog(tip,v+'?',why);
  }
  return {...itog(tip,'…?',why),dop:true};
}

export function peremeshat(a) {
  const b=a.slice();
  for(let i=b.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [b[i],b[j]]=[b[j],b[i]];
  }
  return b;
}
export function zadanie({q,k}) {
  if(k) return null;
  return {pole:'<b class="sk-itogo">'+q.t+'</b>',vopros:'Как связаны слова?',
    v:peremeshat(vidy.map((t,i)=>({t,verno:q.tip===i,h:q.pochemu})))};
}
