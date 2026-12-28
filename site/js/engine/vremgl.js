import { analyze, byInfinitive, paradigms, strip, PRONOUNS } from './spryazhenie.js';

export const times = ['настоящее', 'прошедшее', 'будущее'];
const kinds = ['несовершенный', 'совершенный'];
const clean = s => [...new Set(strip(s).split('/'))].join(' / ') || '–';
const rows = group => group.rows.map(r => clean(r.form));
const auxiliary = byInfinitive('быть').forms.map(clean);

export function table(entry, groups = paradigms(entry)) {
  const perfect = entry.aspect === 'св';
  const be = entry.lemma === 'быть';
  const imp = entry.conj === 'impersonal';
  const main = rows(groups[0]);
  const past = rows(groups[groups.length - 1]);
  const present = perfect ? [] : be ? ['есть'] : main;
  const future = perfect || be ? main : imp
    ? auxiliary.map((s,i) => i === 2 ? s + ' ' + entry.lemma : '–')
    : rows(groups[1]);
  return { lemma: entry.lemma, sense: entry.sense, kind: kinds[+perfect], perfect, be, imp,
    present, past, future, type: perfect || be ? 'простое' : 'составное' };
}

export function lookup(value) {
  const raw = String(value).trim().toLowerCase().replace(/\s+/g, ' ');
  const a = analyze(raw === 'будет хотеться' ? 'хотеться' : raw);
  if (!a.results) return { message: a.kind === 'unknown' ? 'Слова нет в нашем словаре. Проверьте написание или введите начальную форму.' : a.message };
  return { results: a.results.map(({entry, tables, matches}) => {
    const t = table(entry, tables);
    const labels = matches.map(({slot}) => {
      if (raw === 'будет хотеться') return times[2];
      if (slot === 'inf') return 'начальная форма без времени';
      if (String(slot).startsWith('past')) return times[1];
      if (slot === 'present') return times[0];
      return typeof slot === 'number' && !t.perfect && !t.be ? times[0] : times[2];
    });
    return {...t, labels: [...new Set(labels)]};
  }) };
}

const person = ['он (м. р.)','она (ж. р.)','оно (ср. р.)','они (мн. ч.)'];
function section(title, forms, who, imp) {
  const body = forms.map((s,i) => imp && s === '–' ? '' :
    '<tr><td>' + (imp ? 'безличная форма' : who[i]) + '</td><td><b>' + s + '</b></td></tr>').join('');
  return '<tbody><tr><th colspan="2" scope="rowgroup">' + title + '</th></tr>' +
    (body || '<tr><td colspan="2">нет: глагол совершенного вида</td></tr>') + '</tbody>';
}
function card(t) {
  const name = t.lemma === 'есть' ? 'есть (принимать пищу)' : t.lemma + (t.sense ? ' (' + t.sense + ')' : '');
  return '<p><b>' + name + '</b> – ' + t.kind + ' вид. Ваш запрос – ' + t.labels.map(s => times.includes(s) ? s + ' время' : s).join(' или ') + '.</p>' +
    '<div class="vg-scroll"><table class="sheets kto-chto"><caption>Времена глагола «' + t.lemma + '»</caption>' +
    section('Настоящее',t.present,t.be ? ['все лица'] : PRONOUNS,t.imp) +
    section('Прошедшее',t.past,person,t.imp) +
    section('Будущее ' + t.type,t.future,PRONOUNS,t.imp) + '</table></div>' +
    (t.be ? '<p>В настоящем времени «есть» часто пропускают. Я дома. Вчера я был дома. Завтра я буду дома.</p>' : '') +
    (t.imp ? '<p>Это безличный глагол. В прошедшем времени у него форма среднего рода.</p>' : '') +
    (t.past.concat(t.present,t.future).includes('–') && !t.imp ? '<p>Прочерк означает, что словарь не даёт этой формы.</p>' : '');
}
export function answer(value) {
  const a = lookup(value);
  if (a.message) return '<p>' + a.message + '</p><p>Найдите, кто действует, и задайте вопрос от этого слова. «Кот мурлыкал» – кот что делал? Действие уже было. Если вопрос «что делать?» или «что сделать?», время определить нельзя.</p>';
  return (a.results.length > 1 ? '<p>Есть несколько разборов. Выберите по смыслу предложения.</p>' : '') + a.results.map(card).join('');
}

export const topics = ['Определи время','Поставь в нужное время','Определи вид','Найди глагол другого времени','Время в предложении'];
export function shuffle(items) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}
const words = 'писать бежать лететь петь смотреть рисовать играть спать строить ловить делать гулять мыть учить читать идти нести вести расти жить ждать сидеть улыбаться ехать'.split(' ').map(w => table(byInfinitive(w)));
const done = 'написать прибежать увидеть открыть закрыть взять найти принести купить сказать дать решить прочитать прийти лечь сесть съесть помочь выйти войти ответить упасть сделать'.split(' ').map(w => table(byInfinitive(w)));
const forms = (t,i=2,p=0) => [t.present[i], t.past[p], t.future[i]];
const clues = ['что делает?', 'что делал?', 'что будет делать?'];
const sentences = [
  ['Лена пишет открытку.',0,'что делает?'],['За окном шёл снег.',1,'что делал?'],['Петя закроет окно.',2,'что сделает?'],
  ['В саду будут петь птицы.',2,'что будут делать?'],['Солнце село за лесом.',1,'что сделало?'],['У ворот сидит щенок.',0,'что делает?'],
  ['Мы несём палатку.',0,'что делаем?'],['Вечером взошла луна.',1,'что сделала?'],['Вы будете лепить из глины.',2,'что будете делать?'],
  ['По тропинке бегут дети.',0,'что делают?'],['Я прочитаю эту книгу.',2,'что сделаю?'],['Вы видели радугу?',1,'что делали?'],
  ['Вера и Миша строили шалаш.',1,'что делали?'],['Ты рисуешь карту?',0,'что делаешь?'],['Оля принесёт мел.',2,'что сделает?'],
  ['На льду блестели снежинки.',1,'что делали?'],['Мы будем ждать у моста.',2,'что будем делать?'],['Катя часто ходит в музей.',0,'что делает?'],
  ['Ветер сорвал листок.',1,'что сделал?'],['Ты найдёшь дорогу?',2,'что сделаешь?'],['Я слышу шум моря.',0,'что делаю?'],
  ['Скоро зацветут яблони.',2,'что сделают?'],['Часы на стене спешат.',0,'что делают?'],['На столе лежало письмо.',1,'что делало?']
];
export function exercises() {
  const all = [];
  function add(topic,pole,vopros,options,right,hint,why) {
    all.push({topic,pole,vopros,why, v: shuffle(options).map(t => ({t,verno:t===right,h:hint}))});
  }
  words.forEach((w,i) => {
    const k = i%3, d = done[i%done.length], f = forms(w);
    const simple = k===2 && i%2===0;
    const target = simple ? d.future[2] : f[k];
    add(0,target,'Какое это время?',times,times[k],'Задай вопрос от слова «он».', 'Он ' + (simple?'что сделает?':clues[k]) + ' Это ' + times[k] + ' время.');
    const j = (i+1)%3, who = i%2 ? 5 : 2, past = who===5 ? 3 : 1;
    const perfect = j === 2 && i % 2 === 1;
    const verb = perfect ? d : w;
    const opts = perfect ? [verb.past[past],verb.future[2],verb.future[who]] : forms(verb,who,past);
    const pronoun = who===5 ? 'они' : 'она';
    add(1,verb.lemma + ' (' + pronoun + ')','Выбери ' + times[j] + ' время.',opts,opts[j],
      perfect ? 'Задай вопрос «они что сделают?». Проверь число.' : 'Подставь «сейчас», «вчера» или «завтра».', ['Сейчас','Вчера','Завтра'][j] + ' ' + pronoun + ' ' + opts[j] + '.');
    const item = i%2 ? d : w;
    add(2,item.lemma,'Какой вид у глагола?',kinds,item.kind,'Несовершенный вид отвечает на вопрос «что делать?», совершенный – «что сделать?».',
      (item.perfect?'Что сделать? Глагол «':'Что делать? Глагол «') + item.lemma + '» – ' + item.kind + ' вид.');
    const other = (k+1+i%2)%3;
    const pair = [1,5].map(n=>forms(words[(i+n)%words.length])[k]);
    add(3,pair.concat(f[other]).sort().join(', '),'Какая форма отличается по времени?',pair.concat(f[other]),f[other],
      'Задай вопрос к каждой форме.',f[other] + ' – ' + times[other] + ' время. ' + pair.join(' и ') + ' – ' + times[k] + '.');
    const [line,index,q] = sentences[i];
    add(4,line,'В каком времени стоит глагол?',times,times[index],'Найди действие и задай к нему вопрос.', 'Вопрос «' + q + '» указывает на ' + times[index] + ' время.');
  });
  return all;
}
