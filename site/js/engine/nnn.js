import { groups, special, verbsForAdverbs } from './nnn-slova.js';

const rules = {
  an: 'В суффиксе -ан- или -ян- обычно пишем одну Н.',
  in: 'В суффиксе -ин- пишем одну Н.',
  join: 'Основа оканчивается на Н. Прибавляем суффикс -н- и получаем НН.',
  enn: 'В суффиксе -енн- или -ственн- пишем НН.',
  onn: 'В суффиксе -онн- пишем две Н.',
  plain: 'Запомните одну Н в основе. Второго Н от суффикса здесь нет.',
  v: 'Признак без уточнения действия. От глагола несовершенного вида в этом случае пишем одну Н.',
  ne: 'Приставка не- сама по себе не даёт НН. Сохраняем одну Н.',
  dep: 'Зависимые слова уточняют действие. В полном страдательном причастии пишем НН.',
  pref: 'Глагол совершенного вида с приставкой. В полной форме здесь пишем НН.',
  perfect: 'Даже без приставки от этого глагола совершенного вида получаем полную форму с НН.',
  ova: 'В полной форме на -ованный, -ёванный или -еванный пишем НН.',
  short: 'Это результат действия. В кратком страдательном причастии пишем одну Н.',
  quality: 'Описано качество. Здесь краткое прилагательное сохраняет столько же Н, сколько в полной форме.',
  adv: 'Наречие отвечает на вопрос «как?» и сохраняет написание прилагательного.',
  ka: 'Перед -к- в этом сокращённом названии продукта пишем одну Н.',
  noun: 'Перед суффиксом -ость сохраняется столько Н, сколько в прилагательном.'
};
const verb = ['v','pair','ne','dep','pref','perfect','ova'];
const names = {short:'Краткое страдательное причастие', quality:'Краткое прилагательное', adv:'Наречие', ka:'Существительное', noun:'Существительное'};
const norm = s => s.toLowerCase().replace(/ё/g,'е').trim().replace(/\s+/g,' ');
const key = s => norm(s).replace(/нн|[_.…?]+/g,'н');
function entry(type, raw, base, note) {
  const parts = raw.split('_');
  const i = Math.max(0, parts.findIndex(x => x.startsWith('@')));
  const word = parts[i] = parts[i].replace('@','');
  const phrase = parts.join(' ');
  const letters = word.match(/нн?(?![^н]*н)/)[0];
  const mask = parts.map((x,j) => j === i ? x.replace(/нн?(?![^н]*н)/,'…') : x).join(' ');
  const from = base.replace('-','');
  const full = verb.includes(type);
  const part = ['раненый','жёваный','кованый','желанный','названый','посажёный','нежданный','негаданный','неожиданный','нечаянный','невиданный','неслыханный'].includes(word) ? 'Отглагольное прилагательное' : word==='ветрено' ? 'Предикативное наречие (слово категории состояния)' : names[type] || (['dep','pref','perfect'].includes(type) ? 'Полное страдательное причастие'
    : type === 'ova' ? 'Причастие или отглагольное прилагательное' : full ? 'Отглагольное прилагательное' : 'Полное прилагательное');
  const origin = type==='ex' && part==='Отглагольное прилагательное' ? 'Глагол для сравнения' : ['plain','ex'].includes(type) ? 'Для сравнения' : full ? 'Глагол' : ['noun','ka','adv'].includes(type) ? 'Образовано от слова' : names[type] ? 'Полная форма' : 'Исходное слово';
  const steps = [part + '.', origin + ' – «' + from + '».'];
  if (full) {
    const dep = type === 'dep' ? parts.slice(1,['раненный_в_руку','жаренная_в_масле','крашенный_кистью'].includes(raw) ? undefined : -1).join(' ') : '';
    const prefix = type === 'pref' ? base.split('-')[0]+'-' : type === 'ne' ? 'только не-' : 'нет';
    steps.push((prefix==='нет' ? 'Приставки нет. ' : 'Приставка – ' + prefix + '. ') + (dep ? 'Пояснение к действию – «'+dep+'».' : 'В этом примере зависимых слов нет.'));
    steps.push(type === 'ova' ? 'Есть суффикс -ова- или -ева-. Этого достаточно для выбора НН.' :
      'Суффиксов -ова- и -ева- нет. ' + (from === 'ранить' ? 'Глагол двувидовой.' :
      ['pref','perfect'].includes(type) ? 'Что сделать? Совершенный вид.' : 'Что делать? Несовершенный вид.'));
  }
  if (type === 'ex' && ['раненый','кованый','жёваный','желанный'].includes(word)) {
    steps[0]='Отглагольное прилагательное.';
    steps[1]='Глагол – «'+from+'».';
    steps.push('Нет приставки, зависимых слов и суффиксов -ова-, -ева-.');
    steps.push(from==='ранить'?'Глагол двувидовой.':'Несовершенный вид (что делать?).');
  }
  const rule = word==='огненный' ? 'В слове «огненный» пишем НН в суффиксе -енн-.' : word==='каменный' ? 'К основе камен- прибавляем суффикс -н-. На стыке пишем НН.' : word==='ветрено' ? 'В предложении «Сегодня ветрено» слово обозначает состояние погоды. От «ветреный» сохраняется одна Н.' : note || rules[type === 'pair' ? 'v' : type];
  return {type, phrase, word, mask, from, letters:letters.toUpperCase(), steps, rule};
}
export const dictionary = Object.entries(groups).flatMap(([type, data]) => data.split(' ').map(item => entry(type,...item.split(':'))))
  .concat(Object.entries(special).map(([raw,[base,note]])=>entry('ex',raw,base,note)));

const index = new Map(dictionary.map(q=>[key(q.phrase),q]));
const forms = new Map();
for (const q of dictionary.filter(q=>q.type==='adv')) {
  q.context=verbsForAdverbs[q.word];
  index.set(key(q.context+' '+q.word),q);
}
for (const q of dictionary) {
  if (q.type === 'dep' || q.type === 'ex' && q.word !== q.phrase) continue;
  const k = key(q.word);
  if (!forms.has(k)) forms.set(k,[]);
  if (!forms.get(k).some(x=>x.type===q.type)) forms.get(k).push(q);
}
export function lookup(input) {
  const s = norm(String(input)).replace(/[.!]+$/,'').replace(/^[«"]|[»"]$/g,'');
  if (!s || !/[а-я]/.test(s) || /[^а-я\s_.…?-]/.test(s) || s.length>90)
    return {error:'Введите русское слово или короткое сочетание. Место для Н или НН можно отметить знаком «_».'};
  const k = key(s);
  const match = index.get(k);
  const variants = forms.get(k) || [];
  if (variants.some(q=>q.type==='short') && variants.length>1) return {variants};
  if (match) return {match};
  if (['девочка воспитана','дети воспитаны','команда организована'].map(key).includes(k))
    return {variants:forms.get(k.split(' ')[1])};
  if (variants.length) return {match:variants[0]};
  // Для других родовых форм даём образец, не выдавая его за дословное совпадение.
  const sample = k.replace(/(н)(ая|ое|ые|ого|ой|ую|ых|ыми|ым|ом)$/, '$1ый');
  const model = index.get(sample);
  if (sample!==k && model && !names[model.type]) return {model};
  return {unknown:true};
}

export function guide(answers=[]) {
  let i=0;
  const ask=(title,yes,no)=> {
    if (i>=answers.length) return {question:title};
    return answers[i++] ? yes() : no();
  };
  const end=(letters,rule)=>()=>({letters,rule});
  const stop=end('', 'Для этого случая общего признака недостаточно. Проверьте форму в орфографическом словаре.');
  const keep=()=>ask('В исходном прилагательном или полной форме две Н?',end('НН','Сохраняем две Н.'),end('Н','Сохраняем одну Н.'));
  const verbs=()=>ask('Есть приставка, кроме не-?',()=>details(true),()=>details(false));
  const details=prefix=>ask('Есть слова, уточняющие действие (кем, когда, где)?',end('НН',rules.dep),
    ()=>ask('В глаголе есть суффикс -ова- или -ева- (кроме корней ков- и жев-)?',end('НН',rules.ova),
    ()=>ask('Глагол совершенного вида (что сделать)?',end('НН',prefix?rules.pref:rules.perfect),prefix?stop:end('Н',rules.v))));
  const nominal=()=>ask('Прилагательное образовано от существительного?',()=>
    ask('Есть суффикс -ан-, -ян- или -ин-?',end('Н',rules.an+' В -ин- тоже одна Н.'),
    ()=>ask('Есть -енн-, -ственн-, -онн- или к основе на Н добавлено -н-?',end('НН','Две Н даёт суффикс или стык основы и суффикса.'),stop)),stop);
  return ask('Это краткое страдательное причастие (что сделано)?',end('Н',rules.short),
    ()=>ask('Это краткое прилагательное женского, среднего рода или множественного числа?',keep,
    ()=>ask('Это наречие на -о, -е или существительное на -ость от прилагательного?',keep,
    ()=>ask('Это полное причастие или отглагольное прилагательное?',verbs,nominal))));
}

export function round(data=dictionary, count=10) {
  const pool=[...data];
  for(let i=pool.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [pool[i],pool[j]]=[pool[j],pool[i]];
  }
  return pool.slice(0,count);
}
export function task(q,flip=Math.random()<0.5) {
  return {pole:'<strong>'+(q.context?q.context+' ':'')+q.mask+'</strong>',vopros:'Что вставишь на месте пропуска?',
    v:(flip?['НН','Н']:['Н','НН']).map(t=>({t,verno:t===q.letters,h:q.steps.join(' ')+' '+q.rule}))};
}