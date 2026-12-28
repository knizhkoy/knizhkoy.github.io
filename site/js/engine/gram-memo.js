// Памятки по английской грамматике: таблицы «+ / − / ?» по лицам. Отсюда же их берёт страница. Лист – список частей из list.js.
import { shirina } from './shirina.js';
import { PRONOUNS } from './gram.js';

const T = '#222222'; const G = '#666666'; const R = '#c2185b';
const FON = { '+': '#e3f4df', '−': '#fde4e4', '?': '#e2eefc', z: '#ffe48a', s: '#fff8df' };
const r1 = (n) => Math.round(n * 100) / 100;

/** kogda – подзаголовок; bloki – таблицы [заголовок, столбцы, строки + − ? и ответ]; pravila – [что, примеры]; slova – подсказки. */
export const MEMO = {
  'present-simple': {
    kogda: 'Привычки, расписание и то, что верно всегда',
    bloki: [['', ['I, you, we, they', 'he, she, it'], [['I play chess.', 'She plays chess.'], ["I don't play chess.", "She doesn't play chess."], ['Do you play chess?', 'Does she play chess?'], ["Yes, I do. No, I don't.", "Yes, she does. No, she doesn't."]]]],
    zag: 'Как прибавить -s', pravila: [['почти всегда -s', 'read – reads, help – helps'], ['после -s, -sh, -ch, -x', 'wash – washes, fix – fixes'], ['согласная + y', 'try – tries, study – studies'], ['гласная + y', 'play – plays, stay – stays'], ['запомнить', 'go – goes, do – does, have – has']],
    slova: ['always – всегда', 'usually – обычно', 'often – часто', 'sometimes – иногда', 'never – никогда', 'every day – каждый день'],
  },
  'present-continuous': {
    kogda: 'Действие идёт прямо сейчас или в эти дни',
    bloki: [['', ['I', 'he, she, it', 'you, we, they'], [['I am reading.', 'He is reading.', 'They are reading.'], ["I'm not reading.", "He isn't reading.", "They aren't reading."], ['Am I reading?', 'Is he reading?', 'Are they reading?'], ["Yes, I am. No, I'm not.", "Yes, he is. No, he isn't.", "Yes, they are. No, they aren't."]]]],
    zag: 'Как прибавить -ing', pravila: [['почти всегда -ing', 'work – working, play – playing'], ['немая e выпадает', 'make – making, write – writing'], ['согласная удваивается', 'run – running, swim – swimming'], ['ie меняется на y', 'lie – lying, tie – tying'], ['две e остаются', 'see – seeing, agree – agreeing']],
    slova: ['now – сейчас', 'right now – прямо сейчас', 'at the moment – в этот момент', 'Look! – Смотри!', 'Listen! – Послушай!', 'this week – на этой неделе'],
  },
  'past-simple': {
    kogda: 'Было и закончилось: вчера, в прошлом году',
    bloki: [['', ['правильный глагол: -ed', 'неправильный: 2-я форма'], [['We played chess.', 'We went home.'], ["We didn't play chess.", "We didn't go home."], ['Did you play chess?', 'Did you go home?'], ["Yes, we did. No, we didn't.", "Yes, we did. No, we didn't."]]]],
    zag: 'Как прибавить -ed', pravila: [['почти всегда -ed', 'help – helped, wash – washed'], ['на конце e', 'bake – baked, like – liked'], ['согласная + y', 'carry – carried, study – studied'], ['согласная удваивается', 'stop – stopped, plan – planned'], ['после did', 'начальная форма: did go, did play']],
    slova: ['yesterday – вчера', 'last week – на прошлой неделе', 'two days ago – два дня назад', 'in 2020 – в 2020 году', 'last summer – прошлым летом', 'when I was five – когда мне было пять'],
  },
  'present-perfect': {
    kogda: 'Сделано к этому моменту, виден результат или опыт',
    bloki: [['', ['I, you, we, they', 'he, she, it'], [['I have finished.', 'She has finished.'], ["I haven't finished.", "She hasn't finished."], ['Have you finished?', 'Has she finished?'], ["Yes, I have. No, I haven't.", "Yes, she has. No, she hasn't."]]]],
    zag: 'Третья форма глагола', pravila: [['правильные: -ed', 'play – played, wash – washed'], ['неправильные', 'see – seen, write – written, do – done'], ['for – сколько', 'for two years, for a week'], ['since – с какого времени', 'since Monday, since 2020'], ['с yesterday нельзя', 'I saw it yesterday. – Past Simple']],
    slova: ['already – уже', 'just – только что', 'yet – ещё не, уже?', 'ever – когда-нибудь', 'never – никогда', 'so far – до сих пор'],
  },
  'past-continuous': {
    kogda: "Действие было в процессе в момент или период прошлого",
    bloki: [["",["I, he, she, it","you, we, they"],[["I was reading.","They were reading."],["I wasn't reading.","They weren't reading."],["Was he reading?","Were they reading?"],["Yes, he was. No, he wasn't.","Yes, they were. No, they weren't."]]]],
    zag: "Как писать форму с -ing", pravila: [["Обычно добавляем -ing","help – helping, cook – cooking"],["Немая e выпадает","ride – riding, close – closing"],["Краткий гласный + 1 согл.","hop – hopping, cut – cutting"],["-ie меняется на y","untie – untying, lie – lying"],["Две e сохраняются","free – freeing, see – seeing"]],
    slova: ["at five yesterday – вчера в пять","at that moment – в тот момент","while – пока, в то время как","when – когда","all morning – всё утро","as – когда, пока"],
  },
  'past-perfect': {
    kogda: "Действие или состояние к моменту в прошлом",
    bloki: [["",["с правильным глаголом","с неправильным"],[["She had finished.","They had gone."],["She hadn't finished.","They hadn't gone."],["Had she finished?","Had they gone?"],["Yes, she had. No, she hadn't.","Yes, they had. No, they hadn't."]]]],
    zag: "Как образуется Past Perfect", pravila: [["Утверждение: had + V3","I had finished. She had gone."],["Отрицание: had not + V3","We hadn't eaten."],["Вопрос: Had + кто + V3?","Had they arrived?"],["Правильные глаголы: -ed","help – helped, try – tried"],["Неправильные: форма V3","see – seen, write – written"]],
    slova: ["by then – к тому времени","by the time – к моменту, когда","before – до того как","already – уже","just – только что","never before – никогда раньше"],
  },
  'present-perfect-continuous': {
    kogda: "Процесс начался раньше и связан с настоящим",
    bloki: [["",["I, you, we, they","he, she, it"],[["I have been reading.","She has been reading."],["I haven't been reading.","She hasn't been reading."],["Have you been reading?","Has she been reading?"],["Yes, I have. No, I haven't.","Yes, she has. No, she hasn't."]]]],
    zag: "Как построить предложение", pravila: [["I/you/we/they: have been","We have been climbing."],["He/she/it: has been","She has been baking."],["Not после have или has","I haven't been sleeping well."],["Вопрос: Have/Has в начале","Has Tom been practising?"],["For – срок, since – начало","for an hour, since Monday"]],
    slova: ["for an hour – уже час","since Monday – с понедельника","how long – сколько времени","all day – весь день","lately – в последнее время","recently – недавно, в последнее время"],
  },
  'future-continuous': {
    kogda: "Действие будет идти в момент или период будущего",
    bloki: [["",["для всех лиц","he, she, it – так же"],[["I will be reading.","She will be reading."],["I won't be reading.","She won't be reading."],["Will you be reading?","Will she be reading?"],["Yes, I will. No, I won't.","Yes, she will. No, she won't."]]]],
    zag: "Как построить Future Continuous", pravila: [["Утверждение: will be","I will be cooking."],["Отрицание: won't be","We won't be walking."],["Вопрос: Will в начале","Will he be skating?"],["Время после when","when you arrive"],["Глагол состояния: will","I will know the answer."]],
    slova: ["at noon tomorrow – завтра в полдень","this time tomorrow – в это время завтра","all day – весь день","from two to four – с двух до четырёх","when – когда","while – пока, в то время как"],
  },
  'modalnye-glagoly-v-angliyskom': {
    kogda: "Умение, разрешение, обязанность, совет, предположение",
    bloki: [["",["can – уметь, мочь","must – нужно","should – совет"],[["I can swim.","You must stop.","You should rest."],["I can't swim.","You mustn't run.","You shouldn't run."],["Can you swim?","Must I stop?","Should I rest?"],["Yes, I can. No, I can't.","Yes. No, you needn't.","Yes. No, you shouldn't."]]]],
    zag: "Модальные глаголы: формы и смысл", pravila: [["После can/must без to","I can swim. I must go."],["Can не получает -s","She can dance."],["Вопрос: модальный в начале","Could you help?"],["Запрет: mustn't","You mustn't touch it."],["Не обязаны: don't have to","You don't have to wait."]],
    slova: ["can – могу, умею","could – мог, умел","must – обязательно нужно","have to – приходится","should – стоит, следует","may/might – возможно"],
  },
  'uslovnye-predlozheniya-v-angliyskom': {
    kogda: "Условие и результат: факт, возможность или воображение",
    tabl: {"kol":["тип","когда","после if","вторая часть"],"shir":[22,56,54,54],"ryady":[["0","так бывает всегда","Present Simple","Present Simple","If you heat ice, it melts."],["1","возможно в будущем","Present Simple","will + глагол","If it rains, we will stay at home."],["2","воображаем сейчас","Past Simple","would + глагол","If I had a boat, I would sail to the island."],["3","прошлое не изменить","had + 3-я форма","would have + 3-я форма","If Tom had hurried, he would have caught the bus."]]},
    zag: "Четыре основных типа", pravila: [["0: факт, закономерность","If + Present Simple, Present Simple"],["1: возможное будущее","If + Present Simple, will + V1"],["2: воображаемое условие","If + Past Simple, would + V1"],["3: другое прошлое","If + Past Perfect, would have + V3"],["Unless – если не","Unless it rains, we'll go."]],
    slova: ["if – если","unless – если не","every time – каждый раз","tomorrow – завтра","if I were you – на вашем месте","imagine – представьте себе"],
  },
  'stepeni-sravneniya-v-angliyskom': {
    kogda: "Сравниваем признаки или выделяем один предмет из группы",
    tabl: {"kol":["слово","сравнительная","превосходная"],"shir":[50,66,70],"ryady":[["tall","taller","the tallest"],["big","bigger","the biggest"],["happy","happier","the happiest"],["interesting","more interesting","the most interesting"],["good","better","the best"],["bad","worse","the worst"],["little","less","the least"],["far","farther","the farthest"]]},
    zag: "Как образовать степени сравнения", pravila: [["Короткие: -er, -est","long – longer – the longest"],["Немая e: -r, -st","large – larger – the largest"],["Удвоение согласной","big – bigger – the biggest"],["Согласная + y: y → i","happy – happier – the happiest"],["Длинные: more, most","useful – more useful – the most useful"]],
    slova: ["than – чем","the most – самый","as tall as – такой же высокий, как","much – намного","a bit – немного","less / the least – менее / наименее"],
  },
  'there-is-there-are': {
    kogda: "Сообщаем, что что-то есть, было или будет",
    tabl: {"kol":["вид","один или не считаем","несколько"],"shir":[26,80,80],"ryady":[["+","There is a book.","There are two books."],["−","There isn't a book.","There aren't any books."],["?","Is there a book?","Are there any books?"],["ответ","Yes, there is. No, there isn't.","Yes, there are. No, there aren't."],["вчера","There was a book.","There were two books."],["завтра","There will be a book.","There will be two books."]]},
    zag: "Формы оборота с there", pravila: [["Один предмет: there is","There is a book. There is milk."],["Два и больше: there are","There are two books."],["Вопрос: Is/Are перед there","Is there a book? Are there books?"],["Отрицание: isn't / aren't","There isn't any milk."],["Прошлое / будущее","There was / were; there will be"]],
    slova: ["a/an – один предмет","some – некоторое количество","any – в вопросах и отрицаниях","no – ни одного, совсем нет","yesterday – вчера","tomorrow – завтра"],
  },
  'predlogi-v-angliyskom': {
    kogda: "Показываем место, направление движения или время",
    tabl: {"kol":["предлог","время","место и движение"],"shir":[26,80,80],"ryady":[["at","at six o'clock, at night","at home, at the door"],["on","on Monday, on 5 May","on the table, on the wall"],["in","in June, in summer, in 2026","in the box, in the city"],["to","from nine to five","go to school"],["by","by Friday – к пятнице","by bus – на автобусе"],["for","for two hours – два часа","leave for Rome – уехать в Рим"]]},
    zag: "At, on, in и движение", pravila: [["At: точка, часы","at the door; at seven"],["On: поверхность, дата","on the desk; on Monday"],["In: внутри, период","in a box; in July"],["Движение к цели: to","go to school"],["Без предлога","go home; next week; last year"]],
    slova: ["under – под","behind – позади","next to – рядом","between – между","into – внутрь","across – с одной стороны на другую"],
  },
  'gerundiy': {
    kogda: "Называем действие как занятие, используем форму с -ing",
    tabl: {"kol":["после чего","форма","пример"],"shir":[66,40,80],"ryady":[["enjoy, finish, avoid, keep","-ing","I enjoy reading."],["mind, suggest","-ing","Tom suggested going home."],["good at, before, without","-ing","Kate is good at drawing."],["want, decide, hope, plan","to + глагол","We want to go."],["learn, promise, would like","to + глагол","I would like to sing."],["like, love, start, begin","обе формы","I like swimming / to swim."],["stop, remember, forget, try","разный смысл","stop reading / stop to read"]]},
    zag: "Герундий и инфинитив", pravila: [["Enjoy, finish, keep + -ing","enjoy reading; finish writing"],["После предлога: -ing","good at drawing; before going"],["Want, decide, plan + to","want to go; decide to stay"],["Stop: разные значения","stop reading / stop to read"],["Отрицание: not + -ing","sorry for not listening"]],
    slova: ["enjoy – с удовольствием делать","finish – закончить","avoid – избегать","keep – продолжать","suggest – предложить","mind – возражать"],
  },
  'passivnyy-zalog-v-angliyskom': {
    kogda: "Важен тот или то, на кого направлено действие",
    tabl: {"kol":["время","формула","пример"],"shir":[44,58,84],"ryady":[["Present Simple","am / is / are + V3","The room is cleaned every day."],["Past Simple","was / were + V3","The room was cleaned yesterday."],["Future Simple","will be + V3","The room will be cleaned tomorrow."],["Present Perfect","has / have been + V3","The room has been cleaned."],["Present Continuous","is / are being + V3","The room is being cleaned now."],["отрицание","not после первого слова","The room wasn't cleaned."],["вопрос","первое слово вперёд","Was the room cleaned?"]]},
    zag: "Формы пассивного залога", pravila: [["Present: am/is/are + V3","The room is cleaned."],["Past Simple: was/were + V3","The room was cleaned."],["Future Simple: will be + V3","The room will be cleaned."],["Perfect: have/has been + V3","The room has been cleaned."],["am/is/are being + V3","The room is being cleaned."]],
    slova: ["every day – каждый день","yesterday – вчера","tomorrow – завтра","already – уже","by – кем совершено действие","with – с помощью чего"],
  },
  'prityazhatelnyy-padezh-v-angliyskom': {
    kogda: "Показываем принадлежность: чей предмет или связь с кем",
    tabl: {"kol":["чей предмет","что ставим","пример"],"shir":[70,46,70],"ryady":[["один владелец","'s","the girl's book"],["несколько, слово на -s","только '","the girls' books"],["несколько, слово без -s","'s","the children's books"],["общая вещь двоих","одно 's в конце","Kate and Ben's kite"],["у каждого своя","'s у обоих","Kate's and Ben's kites"],["часть предмета","of","the door of the house"],["время","'s или '","today's lesson"]]},
    zag: "Где поставить апостроф", pravila: [["Один: 's","the girl's book"],["Множественное на -s: '","the girls' books"],["Множественное без -s: 's","the children's books"],["Общий предмет: одно 's","Kate and Ben's kite"],["Разные предметы: два 's","Kate's and Ben's kites"]],
    slova: ["whose – чей","one owner – один владелец","shared – общий","separate – отдельный","today's – сегодняшний","its – его, её (без апострофа)"],
  },
  'kosvennaya-rech-v-angliyskom': {
    kogda: "Передаём чужие слова без точного цитирования",
    tabl: {"kol":["прямая речь","косвенная речь","пример"],"shir":[48,48,90],"ryady":[["Present Simple","Past Simple","She said she lived there."],["Present Continuous","Past Continuous","He said he was reading."],["Present Perfect","Past Perfect","Tom said he had finished."],["Past Simple","Past Perfect","Kate said she had seen it."],["will","would","Ben said he would come."],["can","could","Lucy said she could swim."],["вопрос","if или whether","He asked if I was ready."],["просьба","to + глагол","She told me to wait."]]},
    zag: "Как построить косвенную речь", pravila: [["Сообщение: said (that)","He said that he was ready."],["tell + кому + (that)","She told me she was ready."],["Вопрос: if / whether","He asked if I was ready."],["Спецвопрос: прямой порядок","She asked where I lived."],["Просьба: кому + (not) to","He asked me to wait."]],
    slova: ["now – then (тогда)","today – that day (в тот день)","yesterday – the day before (накануне)","tomorrow – the next day (на другой день)","here – there (там)","will → would, can → could"],
  },
  'vremya-na-angliyskom': {
    kogda: "Спрашиваем время и называем часы и минуты",
    tabl: {"kol":["время","с past и to","час и минуты"],"shir":[30,82,74],"ryady":[["7:00","seven o'clock","seven o'clock"],["7:05","five past seven","seven oh five"],["7:15","a quarter past seven","seven fifteen"],["7:20","twenty past seven","seven twenty"],["7:30","half past seven","seven thirty"],["7:40","twenty to eight","seven forty"],["7:45","a quarter to eight","seven forty-five"],["7:55","five to eight","seven fifty-five"]]},
    zag: "Как сказать, который час", pravila: [["Ровно: час + o'clock","4:00 – four o'clock"],["Минуты после часа: past","4:10 – ten past four"],["Минуты до часа: to","4:50 – ten to five"],["Четверть и половина","a quarter past four; half past four"],["Цифры: час, затем минуты","4:09 – four oh nine"]],
    slova: ["past – после часа","to – до следующего часа","quarter – четверть, 15 минут","half – половина, 30 минут","a.m. – до полудня","p.m. – после полудня"],
  },
  'frazovye-glagoly': {
    kogda: "Глагол с частицей или предлогом имеет свой смысл",
    tabl: {"kol":["глагол","перевод","пример"],"shir":[44,56,86],"ryady":[["get up","вставать","I get up at seven."],["look for","искать","Ben is looking for his cap."],["look after","присматривать","Lucy looks after her cat."],["put on","надевать","Put on your hat."],["take off","снимать; взлетать","Take off your coat."],["turn on","включать","Turn on the lamp."],["turn off","выключать","Turn it off, please."],["give back","возвращать","Give back my pencil."]]},
    zag: "Порядок слов и формы", pravila: [["Разделяемый: два места","turn off the light / turn the light off"],["Разделяемый: it в середине","turn it off"],["Неделимые: вместе","look after her"],["Время меняет глагол","get up – got up; go back – went back"],["Пишем глагол раздельно","break down – a breakdown"]],
    slova: ["get up – вставать","look for – искать","look after – присматривать","put on – надевать","take off – снимать одежду, взлетать","give back – возвращать"],
  },
  'voprosy-v-angliyskom': {
    kogda: "Спрашиваем о факте, подробности, выборе или подтверждении",
    tabl: {"kol":["вид вопроса","схема","пример"],"shir":[42,70,74],"ryady":[["общий","Do / Does / Did + кто + глагол","Does Kate like maths?"],["общий с be, can","Is / Are / Can + кто","Are the pencils new?"],["специальный","Where + does + кто + глагол","Where does she live?"],["к подлежащему","Who + глагол, без do","Who opened the gate?"],["альтернативный","общий вопрос + or","Is the bag green or blue?"],["разделительный","фраза, + хвостик","Ben can skate, can't he?"]]},
    zag: "Пять видов вопросов", pravila: [["Общий: да или нет","Do you like tea?"],["Спец.: вопросительное слово","Where does she live?"],["К подлежащему: обычно без do","Who found the key?"],["Выбор: or","Is it red or blue?"],["Хвостик: смена полярности","It's cold, isn't it?"]],
    slova: ["what – что, какой","who / whose – кто / чей","where / when – где / когда","why / how – почему / как","how much / how many – сколько","which – какой из предложенных"],
  },
  'poryadok-slov-v-angliyskom': {
    kogda: "Строим предложения, вопросы и отрицания",
    tabl: {"kol":["что ставим","куда","пример"],"shir":[48,62,76],"ryady":[["кто, действие, что","в таком порядке","Kate plays tennis."],["где и когда","в конец: где, потом когда","We met at school at nine."],["always, often, never","перед обычным глаголом","Tom often reads."],["то же с be","после be","Tom is often late."],["то же с will, can","после will, can","Tom will never forget it."],["do, does, did в вопросе","перед подлежащим","Does Kate play tennis?"],["прилагательное","перед существительным","a big red apple"]]},
    zag: "Пять схем порядка слов", pravila: [["Кто + действие + предмет","Kate reads comics."],["Место, затем время","We play outside after school."],["Частота: перед глаголом","He often reads. He is often busy."],["Not после первого помощника","She does not swim. She is not cold."],["Вопрос: помощник в начале","Does she swim?"]],
    slova: ["always – всегда","often – часто","usually – обычно","never – никогда","where – где, куда","when – когда"],
  },
  'some-any': {
    kogda: "Говорим о неопределённом количестве или наличии",
    tabl: {"kol":["где","слово","пример"],"shir":[62,34,90],"ryady":[["утверждение","some","There is some milk."],["отрицание с not","any","There isn't any milk."],["отрицание без not","no","There is no milk."],["обычный вопрос","any","Is there any milk?"],["просьба, угощение","some","Would you like some milk?"],["«любой»","any","Take any book."]]},
    zag: "Some, any и no", pravila: [["Утверждение: some","I have some apples."],["Вопрос: обычно any","Is there any rice?"],["Отрицание: not any","There isn't any juice."],["Просьба, угощение: some","Can I have some bread?"],["Нет совсем: no","There are no eggs."]],
    slova: ["some – несколько, немного","any – какой-нибудь, любой","no – никакого, ни одного","somebody – кто-то","anything – что-нибудь, что угодно","nowhere – нигде"],
  },
  'much-many': {
    kogda: "Говорим о количестве предметов, вещества и времени",
    tabl: {"kol":["смысл","можно посчитать","нельзя посчитать"],"shir":[46,70,70],"ryady":[["сколько?","How many books?","How much milk?"],["много","a lot of books","a lot of milk"],["не так много","not many books","not much milk"],["слишком много","too many books","too much milk"],["есть немного","a few books","a little milk"],["мало","few books","little milk"]]},
    zag: "Слова для количества", pravila: [["Предметы: many","many pencils, many books"],["Неисчисляемое: much","much milk, much time"],["Оба типа: a lot of","a lot of toys, a lot of snow"],["Сколько: how many / much","How many cups? How much tea?"],["Мало: (a) few / (a) little","a few eggs, a little rice"]],
    slova: ["many – много предметов","much – много (количество)","a lot of – много","few – мало; a few – несколько","little – мало; a little – немного","too much / too many – слишком много"],
  },
  'poryadkovye-chislitelnye-v-angliyskom': {
    kogda: "Называем место по порядку, число месяца или этаж",
    tabl: {"kol":["число","коротко","словом"],"shir":[40,50,96],"ryady":[["1, 2, 3","1st, 2nd, 3rd","first, second, third"],["4, 6, 7","4th, 6th, 7th","fourth, sixth, seventh"],["5, 8, 9, 12","5th, 8th, 9th, 12th","fifth, eighth, ninth, twelfth"],["20, 30","20th, 30th","twentieth, thirtieth"],["21, 32, 43","21st, 32nd, 43rd","twenty-first, thirty-second, forty-third"],["100","100th","one hundredth"]]},
    zag: "Как образовать порядковое число", pravila: [["Особые 1, 2, 3","first, second, third"],["Обычно + -th","fourth, sixth, tenth"],["Изменяем написание","fifth, eighth, ninth, twelfth"],["Десятки: -y → -ieth","twentieth, fortieth"],["Меняем последнюю часть","twenty-first, thirty-second"]],
    slova: ["1st – first","2nd – second","3rd – third","11th, 12th, 13th – всегда th","21st, 22nd, 23rd – по последней цифре","the first of May – первое мая"],
  },
  'complex-object': {
    kogda: "Передаём желание или восприятие чужого действия",
    tabl: {"kol":["глагол","форма","пример"],"shir":[62,44,80],"ryady":[["want, would like, expect","to + глагол","I want him to come."],["ask, tell, teach, allow","to + глагол","She asked me to wait."],["help","с to и без to","Help me (to) carry it."],["make, let","глагол без to","Let me try."],["see, hear: целиком","глагол без to","I saw her jump."],["see, hear: в процессе","глагол + -ing","I saw her jumping."]]},
    zag: "Как выбрать форму глагола", pravila: [["want / expect + кого + to","I want him to come."],["ask / tell + кого + to","She asked me to wait."],["make / let: без to","Let me try."],["see / hear: событие целиком","I saw her jump."],["see / hear: процесс (-ing)","I saw her jumping."]],
    slova: ["want – хотеть","expect – ожидать","ask – попросить","tell – сказать, велеть","make – заставить","let – позволить"],
  },
  'to-be-going-to': {
    kogda: "Заранее решили или предвидим событие по признакам",
    tabl: {"kol":["вид","формула","пример"],"shir":[40,74,72],"ryady":[["+","am / is / are + going to + глагол","She is going to cook."],["−","am / is / are + not + going to","She isn't going to cook."],["?","Am / Is / Are + кто + going to","Is she going to cook?"],["ответ","be без going to","Yes, she is. No, she isn't."],["раньше","was / were + going to","She was going to cook."],["решили сейчас","will + глагол","I'll cook today."]]},
    zag: "Как построить going to", pravila: [["I am going to + глагол","I am going to read."],["He/she/it is going to","She is going to cook."],["You/we/they are going to","We are going to cycle."],["Отрицание: not после be","He isn't going to play."],["Вопрос: be перед кем/чем","Are you going to swim?"]],
    slova: ["tomorrow – завтра","next week – на следующей неделе","next month – в следующем месяце","soon – скоро","this evening – сегодня вечером","Look! – посмотрите!"],
  },
  'used-to': {
    kogda: "О прежней привычке или о том, к чему привыкли",
    tabl: {"kol":["смысл","формула","пример"],"shir":[48,66,72],"ryady":[["раньше делал","used to + глагол","I used to run."],["раньше не делал","didn't use to + глагол","I didn't use to run."],["вопрос","Did + кто + use to","Did you use to run?"],["уже привык","be used to + -ing","I am used to running."],["привыкаю","be getting used to + -ing","I am getting used to running."],["раньше, много раз","would + глагол","I would run every day."]]},
    zag: "Три значения used to", pravila: [["Раньше: used to + глагол","I used to run."],["Отрицание: didn't use to","I didn't use to run."],["Вопрос: Did + кто + use to","Did you use to run?"],["Привык: be used to + -ing","I am used to running."],["Привыкать: get used to","I am getting used to running."]],
    slova: ["in the past – в прошлом","but now – но теперь","usually – обычно","not any more – больше не","already – уже","gradually – постепенно"],
  },
  'have-got': {
    kogda: "Есть что-либо в настоящем, внешность, семья",
    tabl: {"kol":["вид","I, you, we, they","he, she, it"],"shir":[30,78,78],"ryady":[["+","I have got a cat.","She has got a cat."],["−","I haven't got a cat.","She hasn't got a cat."],["?","Have you got a cat?","Has she got a cat?"],["ответ","Yes, I have. No, I haven't.","Yes, she has. No, she hasn't."],["раньше","I had a cat.","She had a cat."],["потом","I will have a cat.","She will have a cat."]]},
    zag: "Формы have got", pravila: [["I, you, we, they","I have got a drum."],["he, she, it","He has got a kite."],["Отрицание","We haven't got a tent."],["Вопрос","Has she got a hat?"],["Краткий ответ","Yes, she has. No, she hasn't."]],
    slova: ["have got – есть, имеется","'ve got – have got","'s got – has got","haven't got – have not got","hasn't got – has not got","had – было, имелось"],
  },
  'infinitiv-v-angliyskom': {
    kogda: "Называем действие, указываем цель, намерение или совет",
    tabl: {"kol":["когда","форма","пример"],"shir":[66,44,76],"ryady":[["want, decide, hope, plan","to + глагол","I want to skate."],["зачем? цель","to + глагол","He came to help."],["easy, happy, ready","to + глагол","It is easy to learn."],["can, must, should, will","глагол без to","I can skate."],["make, let + кто","глагол без to","Let me try."],["не делать","not to + глагол","Try not to laugh."]]},
    zag: "Где нужен инфинитив", pravila: [["После want, decide, hope","want to read"],["Цель действия","come to help"],["После прилагательного","easy to learn"],["После can, must, should","can swim, must go"],["После make и let","make me laugh, let us play"]],
    slova: ["want to – хотеть сделать","hope to – надеяться сделать","decide to – решить сделать","promise to – обещать сделать","had better – лучше бы","not to – не делать"],
  },
  'narechiya-v-angliyskom': {
    kogda: "Уточняем, как, когда, где и как часто что-то происходит",
    tabl: {"kol":["прилагательное","что меняется","наречие"],"shir":[56,60,70],"ryady":[["quick","+ ly","quickly"],["happy","y → i + ly","happily"],["gentle","e → y","gently"],["fantastic","+ ally","fantastically"],["fast, hard, late","не меняется","fast, hard, late"],["good","другое слово","well"]]},
    zag: "Как употреблять наречия", pravila: [["Обычно + -ly","calm – calmly"],["y меняется на i","happy – happily"],["Особые формы","good – well, fast – fast"],["Частота: перед глаголом","I often read."],["Частота: после be","She is always kind."]],
    slova: ["always – всегда","usually – обычно","often – часто","sometimes – иногда","rarely – редко","never – никогда"],
  },
  'povelitelnoe-naklonenie-v-angliyskom': {
    kogda: "Команда, просьба, запрет или предложение сделать вместе",
    tabl: {"kol":["смысл","формула","пример"],"shir":[48,62,76],"ryady":[["сделай","глагол без to","Open the door."],["не делай","don't + глагол","Don't run here."],["вежливо","please","Sit down, please."],["давай вместе","let's + глагол","Let's play."],["давай не будем","let's not + глагол","Let's not argue."],["пусть он","let him + глагол","Let him try."]]},
    zag: "Как построить imperative", pravila: [["Команда: глагол без to","Open your book."],["Запрет: don't + глагол","Don't shout."],["Вежливо: please","Please wait here."],["Вместе: let's + глагол","Let's play chess."],["Разрешение: let + лицо + V","Let me help."]],
    slova: ["please – пожалуйста","don't – не делайте","let's – давайте","let me – позвольте мне","always – всегда","never – никогда"],
  },
  'prichastie-v-angliyskom': {
    kogda: "Описываем действие, признак или результат действия",
    tabl: {"kol":["форма","как образуем","пример"],"shir":[44,62,80],"ryady":[["Participle I","глагол + -ing","a sleeping cat"],["Participle II","глагол + -ed","a painted fence"],["Participle II","третья форма","a broken cup"],["оборот с -ing","кто + V-ing + …","the boy reading a book"],["оборот с V3","что + V3 + by кто","a book written by a poet"],["чувства","-ing: причина, -ed: чувство","boring film, bored boy"]]},
    zag: "Две формы причастия", pravila: [["Participle I: + -ing","help – helping"],["Конечная немая e выпадает","make – making"],["Participle II: + -ed","wash – washed"],["Неправильный глагол: V3","break – broken"],["Чувство или его причина","bored – boring"]],
    slova: ["running – бегущий","written – написанный","fallen – опавший","broken – разбитый","bored – скучающий","boring – скучный"],
  },
  'future-simple': {
    kogda: 'Решил прямо сейчас, обещаю или думаю, что так будет',
    bloki: [['', ['решение, обещание', 'предсказание'], [['I will help you.', 'It will rain soon.'], ["I won't be late.", "It won't rain today."], ['Will you help me?', 'Will it rain today?'], ["Yes, I will. No, I won't.", "Yes, it will. No, it won't."]]]],
    zag: 'Что запомнить', pravila: [['форма одна для всех', 'I will go, he will go, they will go'], ['сокращения', "I will = I'll, will not = won't"], ['после if и when', 'I will call you when I arrive.'], ['план, намерение', 'I am going to visit Lucy.'], ['уже договорились', 'I am meeting Ben at five.']],
    slova: ['tomorrow – завтра', 'next week – на следующей неделе', 'soon – скоро', 'in two days – через два дня', 'I think – я думаю', 'probably – наверное'],
  },
  'glagol-to-be': {
    kogda: 'Быть, находиться, являться',
    bloki: [['Сейчас', ['I', 'he, she, it', 'you, we, they'], [['I am ready.', 'She is ready.', 'We are ready.'], ["I'm not ready.", "She isn't ready.", "We aren't ready."], ['Am I ready?', 'Is she ready?', 'Are you ready?'], ["Yes, I am. No, I'm not.", "Yes, she is. No, she isn't.", "Yes, we are. No, we aren't."]]],
      ['В прошлом', ['I, he, she, it', 'you, we, they'], [['I was at home.', 'They were at home.'], ["I wasn't at home.", "They weren't at home."], ['Was he at home?', 'Were they at home?'], ["Yes, he was. No, he wasn't.", "Yes, they were. No, they weren't."]]]],
    zag: 'Коротко', pravila: [["I'm = I am", "you're = you are, it's = it is"], ['мне восемь лет', 'I am eight.'], ['do и does не нужны', 'Are you ready? – а не «Do you are ready?»']], slova: [],
  },
};
/** Таблица 12 времён: строки – вид, столбцы – прошлое, настоящее, будущее. */
export const VREMENA = [
  ['Simple', 'факт, привычка', ['Past Simple', 'I played.', "I didn't play.", 'Did you play?', 'yesterday, last week'], ['Present Simple', 'I play.', "I don't play.", 'Do you play?', 'every day, often'], ['Future Simple', 'I will play.', "I won't play.", 'Will you play?', 'tomorrow, soon']],
  ['Continuous', 'в процессе', ['Past Continuous', 'I was playing.', "I wasn't playing.", 'Were you playing?', 'at five yesterday'], ['Present Continuous', 'I am playing.', "I'm not playing.", 'Are you playing?', 'now, at the moment'], ['Future Continuous', 'I will be playing.', "I won't be playing.", 'Will you be playing?', 'at five tomorrow']],
  ['Perfect', 'уже готово', ['Past Perfect', 'I had played.', "I hadn't played.", 'Had you played?', 'before he came'], ['Present Perfect', 'I have played.', "I haven't played.", 'Have you played?', 'already, just, yet'], ['Future Perfect', 'I will have played.', "I won't have played.", 'Will you have played?', 'by five tomorrow']],
  ['Perfect Continuous', 'сколько длится', ['Past Perfect Continuous', 'I had been playing.', "I hadn't been playing.", 'Had you been playing?', 'for an hour before that'], ['Present Perfect Continuous', 'I have been playing.', "I haven't been playing.", 'Have you been playing?', 'for an hour, since five'], ['Future Perfect Continuous', 'I will have been playing.', "I won't have been playing.", 'Will you have been playing?', 'for an hour by then']],
];
export const MNOZH = [
  ['+ s', 'почти все слова', 'a cat – cats, a book – books'],
  ['+ es', 'после -s, -sh, -ch, -x', 'a box – boxes, a dish – dishes'],
  ['y → ies', 'согласная + y', 'a baby – babies, a city – cities'],
  ['y + s', 'гласная + y', 'a toy – toys, a key – keys'],
  ['f → ves', 'многие слова на -f, -fe', 'a wolf – wolves, a knife – knives'],
  ['o + es', 'некоторые слова на -o', 'a tomato – tomatoes, a hero – heroes'],
];
export const ISKL = ['a man – men', 'a woman – women', 'a child – children', 'a person – people', 'a tooth – teeth', 'a foot – feet', 'a goose – geese', 'a mouse – mice', 'a sheep – sheep', 'a fish – fish'];
export const ARTIKLI = [
  ['a', 'один из многих, дальше согласный звук', ['a cat, a red apple', 'a university (звук «ю»)'], '+'],
  ['an', 'один из многих, дальше гласный звук', ['an apple, an old bag', 'an hour (h не читается)'], '?'],
  ['the', 'понятно, какой именно, или он один такой', ['Close the door. The sun is hot.', 'I saw a dog. The dog was big.'], 'z'],
  ['–', 'говорим вообще; имена и города; есть my, this', ['I like apples. I drink milk.', 'Kate lives in London. My cat.'], '−'],
];

const fit = (t, w, max, b = true) => Math.min(max, (w / shirina(t, 1, b)) * 0.98);
const box = (p, x, y, w, h, fill, stroke = '#999999', lw = 0.35) => p.push({ d: `M0 0H${r1(w)}V${r1(h)}H0Z`, m: [r1(x), r1(y), 1], fill, stroke, lw });
const mid = (p, t, x, y, size, c = T) => p.push({ t, x: r1(x), y: r1(y), size: r1(size), c });
const lev = (p, t, x, y, size, c = T, zhirno = false) => p.push({ t, x: r1(x), y: r1(y), size: r1(size), c, sleva: true, zhirno });
const shapka = (p, t, sub, W) => { mid(p, t, W / 2, 21, fit(t, W - 24, 10.5)); mid(p, sub, W / 2, 29.5, fit(sub, W - 24, 5.4), G); };
const novyy = (W, H) => Object.assign([], { width: W, height: H });

function blok(p, [zag, kol, ryady], y, hh, bw) {
  const X = 12; const Z = 14; const w = (186 - Z) / kol.length; const f = (k) => (bw ? '#ffffff' : FON[k]);
  if (zag) { lev(p, zag, X, y + 5.6, 6.6, T, true); y += 8.4; }
  box(p, X, y, 186, 10, bw ? '#e8e8e8' : FON.z);
  const zs = Math.min(...kol.map((t) => fit(t, w - 6, 6))); kol.forEach((t, i) => mid(p, t, X + Z + w * (i + 0.5), y + 7, zs)); y += 10;
  const razm = Math.min(...ryady.slice(0, 3).flat().map((t) => fit(t, w - 6, 8.6)));
  const mel = Math.min(...ryady[3].map((t) => fit(t, w - 5, 5.2, false)));
  ['+', '−', '?'].forEach((z, i) => {
    const h = hh + (i === 2 ? 7 : 0); box(p, X, y, 186, h, f(z)); box(p, X, y, Z, h, f(z)); mid(p, z, X + Z / 2, y + h / 2 + 4, 12);
    kol.forEach((_, k) => {
      if (k) p.push({ d: `M0 0V${r1(h)}`, m: [r1(X + Z + w * k), r1(y), 1], stroke: '#999999', lw: 0.35 });
      mid(p, ryady[i][k], X + Z + w * (k + 0.5), y + hh / 2 + razm * 0.34, razm);
      if (i === 2) { const m = ryady[3][k]; const s = shirina(m, mel); lev(p, m, X + Z + w * (k + 0.5) - s / 2, y + h - 3.4, mel, G); }
    });
    y += h;
  });
  return y;
}
/** Таблица памятки: kol – заголовки, shir – ширины, ryady – строки; последняя ячейка сверх столбцов – пример на всю ширину. */
function tablica(p, { kol, shir, ryady }, y, bw) {
  const pr = ryady[0].length > kol.length; const h = pr ? 23 : 13.6; const v = pr ? 11 : h;
  let x = 12; const cx = shir.map((w) => { const c = x + w / 2; x += w; return c; });
  shir.forEach((w, k) => box(p, cx[k] - w / 2, y, w, 9.5, bw ? '#e8e8e8' : FON.z)); const zs = Math.min(...kol.map((t, k) => fit(t, shir[k] - 4, 5.8))); kol.forEach((t, k) => mid(p, t, cx[k], y + 6.7, zs)); y += 9.5;
  const raz = shir.map((w, k) => Math.min(...ryady.map((r) => fit(r[k], w - 5, k || pr ? (pr ? 5.8 : 7.4) : 7.4)))); if (pr) raz.fill(Math.min(...raz.slice(1)), 1);
  const ps = pr && Math.min(...ryady.map((r) => fit(r[kol.length], 186 - shir[0] - 8, 7.6)));
  ryady.forEach((r, i) => {
    const f = bw ? '#ffffff' : pr ? FON[['+', '?', 's', '−'][i % 4]] : i % 2 ? '#ffffff' : FON.s; box(p, 12, y, 186, h, f); box(p, 12, y, shir[0], h, undefined);
    kol.forEach((_, k) => { if (k && !pr) p.push({ d: `M0 0V${r1(h)}`, m: [r1(cx[k] - shir[k] / 2), r1(y), 1], stroke: '#999999', lw: 0.35 }); mid(p, r[k], cx[k], y + (k ? v : h) / 2 + raz[k] * 0.36, raz[k], pr && k ? G : k && !bw && !pr ? R : T); });
    if (pr) lev(p, r[kol.length], 12 + shir[0] + 4, y + 18.2, ps, T, true); y += h;
  });
  return y;
}
function vremya(id, nazv, bw) {
  const d = MEMO[id]; const p = novyy(210, 297); shapka(p, nazv, d.kogda, 210);
  const dva = d.bloki?.length > 1; let y = d.tabl ? tablica(p, d.tabl, 36, bw) + 7 : 36;
  for (const b of d.bloki ?? []) y = blok(p, b, y, dva ? 19.5 : 26, bw) + (dva ? 7 : 8);
  lev(p, d.zag, 12, y + 5, 6.6, T, true); y += 9;
  const niz = 283 - (d.slova.length ? 40 : 0); const h = Math.min(14, (niz - y) / d.pravila.length);
  d.pravila.forEach(([a, b], i) => { box(p, 12, y, 186, h, bw || i % 2 ? '#ffffff' : FON.s); lev(p, a, 15, y + h / 2 + 1.9, fit(a, 60, 5.4, false)); lev(p, b, 80, y + h / 2 + 2, fit(b, 114, 5.9), T, true); y += h; });
  if (d.slova.length) {
    y += 8; lev(p, 'Слова-подсказки', 12, y + 1, 6.6, T, true); y += 9.5; const sh = (283 - y) / 3;
    d.slova.forEach((t, i) => { const [a, b] = t.split(' – '); const x = 12 + (i % 2) * 94; const yy = y + Math.floor(i / 2) * sh; const s = fit(`${a} – ${b}`, 90, 5.6); lev(p, a, x, yy, s, bw ? T : R, true); lev(p, `– ${b}`, x + shirina(a, s, true) + s * 0.3, yy, s); });
  }
  return p;
}
function vremena(bw) {
  const p = novyy(297, 210); mid(p, 'Времена в английском языке', 148.5, 18, 9.5);
  const X = 10; const Z = 37; const w = (277 - Z) / 3; let y = 24;
  box(p, X, y, 277, 9, bw ? '#e8e8e8' : FON.z); ['Past – прошлое', 'Present – настоящее', 'Future – будущее'].forEach((t, i) => mid(p, t, X + Z + w * (i + 0.5), y + 6.4, 6)); y += 9;
  const h = 39.7; const cv = ['+', '?', 's', '−'];
  VREMENA.forEach(([vid, chto, ...tri], i) => {
    box(p, X, y, 277, h, bw ? '#ffffff' : FON[cv[i]]); box(p, X, y, Z, h, bw ? '#f3f3f3' : FON[cv[i]]);
    const sl = vid.split(' '); sl.forEach((t, k) => mid(p, t, X + Z / 2, y + h / 2 - (sl.length > 1 ? 5 : 1) + k * 7, 6.2)); mid(p, chto, X + Z / 2, y + h / 2 + (sl.length > 1 ? 9.5 : 6.5), fit(chto, Z - 3, 4.4, false), G);
    tri.forEach(([n, a, b, c, s], k) => {
      const x = X + Z + w * k; if (k) p.push({ d: `M0 0V${h}`, m: [r1(x), r1(y), 1], stroke: '#999999', lw: 0.35 });
      lev(p, n, x + 4, y + 7, fit(n, w - 8, 5), bw ? T : R, true);
      [['+', a], ['−', b], ['?', c]].forEach(([z, t], j) => { const yy = y + 14.6 + j * 7.2; mid(p, z, x + 6, yy, 6); lev(p, t, x + 11, yy, fit(t, w - 14, 6), T, j === 0); });
      lev(p, s, x + 4, y + h - 3.2, fit(s, w - 8, 4.6, false), G);
    });
    y += h;
  });
  return p;
}
function mestoim(bw) {
  const p = novyy(297, 210); mid(p, 'Местоимения в английском', 148.5, 18, 9.5);
  const kol = [['кто?', 'I run.', 46], ['кого? кому?', 'Look at me.', 46], ['чей? + предмет', 'my bag', 46], ['чей? без предмета', 'It is mine.', 46], ['сам, себя', 'I did it myself.', 59], ['перевод', '', 34]];
  let x = 10; let y = 24; kol.forEach(([a, b, w]) => { box(p, x, y, w, 17, bw ? '#e8e8e8' : FON.z); mid(p, a, x + w / 2, y + (b ? 7 : 10.4), fit(a, w - 4, 5.6)); if (b) mid(p, b, x + w / 2, y + 13.6, 4.8, G); x += w; });
  y += 17; const h = 17.2;
  PRONOUNS.forEach((r, i) => { let xx = 10; r.forEach((t, k) => { const w = kol[k][2]; box(p, xx, y, w, h, bw || i % 2 ? '#ffffff' : FON.s); mid(p, t, xx + w / 2, y + h / 2 + 2.7, fit(t, w - 5, k === 5 ? 6 : 8), k === 5 ? G : T); xx += w; }); y += h; });
  y += 9; const uk = [['this', 'этот, рядом'], ['these', 'эти, рядом'], ['that', 'тот, дальше'], ['those', 'те, дальше']];
  uk.forEach(([a, b], i) => { const xx = 10 + i * 69.25; box(p, xx, y - 5, 69.25, 17, bw ? '#ffffff' : FON[i % 2 ? '?' : '+']); lev(p, a, xx + 5, y + 6.3, 8, T, true); lev(p, b, xx + 33, y + 6, fit(b, 33, 5), G); });
  mid(p, "it's = it is – это есть", 80, 197, 5.8); mid(p, 'its = его, её – чей?', 217, 197, 5.8);
  return p;
}
function mnozh(bw) {
  const p = novyy(210, 297); shapka(p, 'Множественное число', 'Один – несколько: как меняется английское слово', 210);
  let y = 36; const h = 19.5;
  MNOZH.forEach(([a, b, c], i) => { box(p, 12, y, 186, h, bw || i % 2 ? '#ffffff' : FON.s); mid(p, a, 31, y + h / 2 + 2.6, fit(a, 32, 8), bw ? T : R); box(p, 12, y, 38, h, undefined); lev(p, b, 54, y + 7.2, 5, G); lev(p, c, 54, y + 15.2, fit(c, 140, 7.2), T, true); y += h; });
  y += 9; lev(p, 'Запомнить', 12, y + 1, 7, T, true); y += 5.5; const hh = (283 - y) / 5;
  ISKL.forEach((t, i) => { const x = 12 + (i % 2) * 93; const yy = y + Math.floor(i / 2) * hh; box(p, x, yy, 93, hh, bw ? '#ffffff' : FON[Math.floor(i / 2) % 2 ? '?' : '+']); mid(p, t, x + 46.5, yy + hh / 2 + 2.6, fit(t, 84, 7.8)); });
  return p;
}
function artikli(bw) {
  const p = novyy(210, 297); shapka(p, 'Артикли: a, an, the', 'Смотри на смысл и на первый звук следующего слова', 210);
  let y = 36; const h = 45;
  ARTIKLI.forEach(([a, b, pr, c]) => { box(p, 12, y, 186, h, bw ? '#ffffff' : FON[c]); box(p, 12, y, 40, h, undefined); mid(p, a, 32, y + h / 2 + 5, 17); lev(p, b, 57, y + 11, fit(b, 137, 5.6), G, true); pr.forEach((t, i) => lev(p, t, 57, y + 23.5 + i * 12, fit(t, 137, 8), T, true)); y += h; });
  y += 9; lev(p, 'Как выбрать', 12, y, 7, T, true); y += 5;
  const hh = (283 - y) / 3;
  [['Уже стоит my, his, this, some?', 'артикль не нужен'], ['Понятно, какой именно предмет?', 'the'], ['Он один и любой из таких?', 'a или an']].forEach(([a, b], i) => { box(p, 12, y, 186, hh, bw || i % 2 ? '#ffffff' : FON.s); lev(p, a, 16, y + hh / 2 + 2, 6); mid(p, b, 163, y + hh / 2 + 2.2, 7, bw ? T : R); y += hh; });
  return p;
}
/** Памятка цветная или чёрно-белая: один лист. */
export const memo = (id, nazv, bw = false) => ({ 'vremena-v-angliyskom': vremena, 'mestoimeniya-v-angliyskom': mestoim, 'mnozhestvennoe-chislo-v-angliyskom': mnozh, 'artikli-v-angliyskom': artikli }[id]?.(bw) ?? vremya(id, nazv, bw));
