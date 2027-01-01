// Формы английских служебных и модальных глаголов. Словарь авторский.
const subjects = [
  ['I', 'i', 0], ['You', 'p', 0], ['He', 's', 0], ['She', 's', 0],
  ['We', 'p', 0], ['They', 'p', 0],
  ['Kate', 's', 0], ['Tom', 's', 0], ['Ann', 's', 0], ['Ben', 's', 0],
  ['Lucy', 's', 0], ['Sam', 's', 0],
  ['Kate and Tom', 'p', 0], ['Ann and Ben', 'p', 0], ['Lucy and Sam', 'p', 0],
  ['My friends', 'p', 1], ['My brother', 's', 1], ['My sister', 's', 1],
  ['Our neighbours', 'p', 1], ['The teacher', 's', 1], ['The pupils', 'p', 1],
  ['Kate and I', 'p', 2], ['Tom and Lucy', 'p', 2], ['The other pupils', 'p', 2]
];

const present = [
  [0, 'at home'], [0, 'at school'], [0, 'in the garden'], [0, 'in the classroom'],
  [0, 'happy'], [0, 'ready'], [0, 'busy'], [0, 'hungry'], [0, 'tired'], [0, 'cold'],
  [0, 'outside'], [0, 'in the kitchen'], [0, 'at the library'], [0, 'in the park'],
  [0, 'late for school'], [0, 'good at maths'], [0, 'near the door'],
  [1, 'ready for the trip'], [1, 'interested in music'], [1, 'at the sports centre'],
  [1, 'pleased with the result'], [1, 'free this afternoon'], [1, 'in a hurry'],
  [1, 'excited about the show'], [2, 'familiar with this place'], [2, 'keen on photography'],
  [2, 'responsible for the display'], [2, 'satisfied with the service']
];

const objects = [
  [0, 'a blue bag'], [0, 'a pencil'], [0, 'a ruler'], [0, 'a red bicycle'],
  [0, 'a little dog'], [0, 'a cat'], [0, 'a green notebook'], [0, 'a yellow umbrella'],
  [0, 'two pens'], [0, 'a map'], [0, 'three books'], [0, 'a new football'],
  [0, 'a camera'], [0, 'a small tent'], [0, 'a clock'], [0, 'a warm coat'],
  [1, 'a collection of old postcards'], [1, 'a pair of blue gloves'],
  [1, 'a dictionary of English words'], [1, 'a flat in the city centre'],
  [1, 'a set of coloured pencils'], [1, 'a spare key'],
  [2, 'a shelf full of reference books'], [2, 'a collection of photographs'],
  [2, 'a large suitcase with wheels'], [2, 'a pair of binoculars']
];

const past = [
  [0, 'at home yesterday'], [0, 'at school yesterday morning'],
  [0, 'in the park yesterday afternoon'], [0, 'tired yesterday evening'],
  [0, 'at the library last Monday'], [0, 'in the garden last Sunday'],
  [0, 'at the bus stop an hour ago'], [0, 'happy yesterday'],
  [0, 'busy last Friday'], [0, 'at the zoo last weekend'],
  [0, 'in the classroom yesterday'], [0, 'at a café last Saturday'],
  [0, 'near the window a minute ago'],
  [1, 'at the sports centre last Tuesday'], [1, 'ready for the show yesterday'],
  [1, 'on holiday last summer'], [1, 'in a hurry this time yesterday'],
  [1, 'pleased with the result last week'], [1, 'at the station two hours ago'],
  [1, 'outside during yesterday’s break'],
  [2, 'in the audience last Thursday'], [2, 'satisfied with yesterday’s service'],
  [2, 'responsible for the display last month'], [2, 'on a school trip two weeks ago']
];

const meanings = [
  {
    answer:'can',
    prompt:'Выберите форму. Значение: умеет, умеют.',
    rule:'Can означает «уметь» или «мочь». После can ставим глагол без to и без окончания -s.',
    actions:[
      [0, 'swim'], [0, 'ride a bicycle'], [0, 'draw a cat'], [0, 'read in English'],
      [0, 'play chess'], [0, 'play the piano'], [0, 'make a paper boat'], [0, 'count to one hundred'],
      [0, 'spell this word'], [0, 'use a map'], [0, 'skate'],
      [1, 'speak two languages'], [1, 'solve this puzzle'], [1, 'bake bread'],
      [1, 'read a street map'], [2, 'explain the rules of the game'],
      [2, 'take clear photographs'], [2, 'repair a bicycle wheel']
    ]
  },
  {
    answer:'must',
    prompt:'Выберите форму. Значение: обязан, обязаны по правилу.',
    rule:'Must выражает обязательность действия. После must ставим глагол без to и без окончания -s.',
    actions:[
      [0, 'follow the class rules'], [0, 'be quiet during the test'],
      [0, 'bring a pencil to the test'], [0, 'show a ticket at the entrance'],
      [0, 'keep the classroom clean'], [0, 'put all the balls back after the game'],
      [0, 'return the books on time'], [0, 'write a name on the worksheet'],
      [0, 'stay on the path in this park'], [0, 'listen to the teacher during the lesson'],
      [1, 'switch off mobile phones during the test'], [1, 'follow the safety rules in the workshop'],
      [1, 'leave bags in the cloakroom'], [1, 'complete the registration form'],
      [2, 'keep the fire exits clear'], [2, 'wear an identification badge at the event'],
      [2, 'hand in the completed form before the deadline']
    ]
  },
  {
    answer:'should',
    prompt:'Выберите форму. Значение: совет, рекомендация.',
    rule:'Should выражает совет или рекомендацию. После should ставим глагол без to и без окончания -s.',
    actions:[
      [0, 'take an umbrella today'], [0, 'try this book'], [0, 'look at the map first'],
      [0, 'write a shopping list'], [0, 'ask the teacher for help'], [0, 'practise English every day'],
      [0, 'pack a jumper for the trip'], [0, 'check the spelling'], [0, 'read the instructions first'],
      [0, 'visit the library'], [0, 'start with the easy puzzle'],
      [1, 'check the train times before leaving'], [1, 'make a short revision plan'],
      [1, 'take a notebook on the trip'], [1, 'compare the two pictures carefully'],
      [2, 'check the source of the information'], [2, 'plan the route in advance'],
      [2, 'keep a copy of the timetable']
    ]
  }
];

function pick(a,rng) { return a[Math.floor(rng()*a.length)]; }
function limit(level) { return level==='B1'?2:level==='A2'?1:0; }
function withLevel(a,n,rng) { return pick(a.filter(x=>x[0]<=n),rng)[1]; }
function subjectFor(n,rng) { return pick(subjects.filter(x=>x[2]<=n),rng); }
function shuffle(a,rng) {
  const b=a.slice();
  for(let i=b.length-1;i>0;i--) {
    const j=Math.floor(rng()*(i+1));
    [b[i],b[j]]=[b[j],b[i]];
  }
  return b;
}
function make(topic,level,rng,subject,answer,predicate,forms,prompt,rule) {
  return {topic,level,subject:subject[0],person:subject[1],prompt,
    sentence:subject[0]+' ___ '+predicate+'.',answer,options:shuffle(forms,rng),rule};
}

export function basicTask(topic,level='A1',rng=Math.random) {
  const n=limit(level), subj=subjectFor(n,rng), p=subj[1];
  if(topic==='be') {
    const answer=p==='i'?'am':p==='s'?'is':'are';
    return make(topic,level,rng,subj,answer,withLevel(present,n,rng),['am','is','are'],
      'Выберите форму to be.',
      'С I употребляем am, с he, she, it употребляем is. С you, we, they употребляем are.');
  }
  if(topic==='have') {
    const answer=p==='s'?'has':'have';
    return make(topic,level,rng,subj,answer,withLevel(objects,n,rng),['have','has'],
      'Выберите have или has.',
      'В настоящем времени с he, she, it употребляем has. С I, you, we, they употребляем have.');
  }
  if(topic==='wasWere') {
    const answer=p==='p'?'were':'was';
    return make(topic,level,rng,subj,answer,withLevel(past,n,rng),['was','were'],
      'Выберите форму to be в прошедшем времени.',
      'В прошедшем времени с I, he, she, it употребляем was. С you, we, they употребляем were.');
  }
  if(topic==='modal') {
    const m=pick(meanings,rng);
    return make(topic,level,rng,subj,m.answer,withLevel(m.actions,n,rng),['can','must','should'],
      m.prompt,m.rule);
  }
  throw new RangeError('Неизвестная тема: '+topic);
}
