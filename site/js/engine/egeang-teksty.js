// Грамматика и лексика, связные тексты для вариантов: № 19–24, 25–29, 30–36.
// Пропуск грамматики и словообразования: {ОПОРНОЕ СЛОВО|ответ/другой ответ|пояснение}
// Пропуск лексики: {верное|неверное|неверное|неверное|место верного|пояснение}

const GRAMMAR = [
  ['A lesson from the kitchen', `Last Sunday my little brother decided to make breakfast for the whole family. He {BE|was|Past Simple: was.} only eight, so nobody expected much. When I came downstairs, he {ALREADY / BREAK|had already broken|Past Perfect: действие раньше другого в прошлом.} three eggs on the floor. "Don't worry," he said. "These are the {BAD|worst|Превосходная степень: bad – worst.} ones." Our dog looked very pleased with {IT|itself|Возвратное местоимение от it.}. In the end the pancakes {SERVE|were served|Пассив в Past Simple для множественного числа.} at noon. They were delicious, and my mother says that next week he {COOK|will cook/is going to cook/will be cooking|Будущее время: next week.} lunch.`],
  ['The oldest tree', `There is an oak in our park which people say is the {OLD|oldest|Превосходная степень.} tree in the county. It {PLANT|was planted|Пассив в прошлом: дерево посадили.} more than four hundred years ago. Since then it {SEE|has seen|Present Perfect с since then.} wars, storms and generations of children. Its lower branches are so heavy that metal poles have to support {THEY|them|Объектный падеж после глагола support.}. Last autumn, while some volunteers {COLLECT|were collecting|Past Continuous: длительное действие.} acorns, they found an old coin among the {ROOT|roots|Множественное число после among the.}.`],
  ['Moving house', `When we moved to our new flat, I {NOT / WANT|did not want/didn't want|Past Simple, отрицание.} to leave my old street. I thought I {NEVER / FIND|would never find|Будущее в прошлом: would + инфинитив.} friends like my old ones. The flat was {SMALL|smaller|Сравнительная степень с than.} than our house, and my room was on the {FIVE|fifth|Порядковое числительное.} floor. But a girl next door invited me to join {SHE|her|Притяжательное местоимение перед существительным.} volleyball team. Now two years have passed, and I {LIVE|have lived/have been living|Present Perfect: два года и до сих пор.} here happily.`],
  ['A lost notebook', `Yesterday I left my notebook on the bus. It {CONTAIN|contained|Past Simple: факт в прошлом.} all my history notes. I was very upset because the test {HOLD|was going to be held/would be held/was to be held/was being held|Будущее в прошлом в пассиве.} the next morning. My friends offered to lend me {THEY|theirs|Абсолютная притяжательная форма.}, but their handwriting is hard to read. In the evening the phone rang. A woman {FIND|had found|Past Perfect: нашла до звонка.} the notebook and saw my number inside the cover. If she {NOT / CALL|had not called/hadn't called|Третий тип условного предложения.}, I would have had to copy everything again. I thanked her {TWO|twice/two times|Дважды: twice.}.`],
  ['The weekend market', `Every Saturday the square {TURN|turns|Present Simple: регулярное действие.} into a market. Farmers arrive before dawn, and by seven the stalls {COVER|are covered|Пассив в настоящем.} with vegetables. My favourite stall belongs to two {WOMAN|women|Неправильное множественное число.} who make cheese. They never mind people {TASTE|tasting|После mind – герундий.} a piece before buying. I wish the market {BE|was/were|После I wish о настоящем – прошедшее время.} open on Sundays too, but the sellers say that they need one day for {THEY|themselves|Возвратное местоимение: for themselves.}.`],
  ['Learning to swim at forty', `My father could not swim until last year. As a child he {FRIGHTEN|was frightened/had been frightened/got frightened|Пассивная форма: был напуган.} by a big wave, and he stayed away from water for decades. Then my sister started lessons, and he watched {SHE|her|Объектное местоимение после watch.} every week. One day he asked if adults {CAN|could|Согласование времён: can – could.} join too. The first lesson was {DIFFICULT|more difficult|Сравнительная степень с than.} than he had imagined. Now he {SWIM|swims|Present Simple: twice a week.} twice a week and talks about {GO|going|После talk about – герундий.} to the sea.`],
  ['The school newspaper', `Our school newspaper {START|was started|Газету основали в прошлом.} by three students in 2015. At first it had only four {PAGE|pages|Множественное число после числительного.}. Today it is read by parents as well as pupils. I {WRITE|have been writing/have written|Действие началось в прошлом и продолжается: since September.} for it since September. My first article was about the canteen, and I rewrote it until it was {GOOD|better|Сравнительная степень: стала лучше.} than the first draft. The editor told me that it {PRINT|would be printed/would get printed/was going to be printed|Будущее в прошлом, пассив.} in the next issue. I was so happy that I {SHOW|showed|Past Simple от show.} it to the whole family.`],
  ['A night in the mountains', `We {WALK|had been walking/had walked|Длительное действие в прошлом до другого момента.} for six hours when the fog came down. Our guide said it was too dangerous {CONTINUE|to continue|too + прилагательное + инфинитив.}. Luckily, there was a small hut nearby. Inside we found two wooden {SHELF|shelves|shelf – shelves.} with blankets on them. It was the {COLD|coldest|Превосходная степень.} night I can remember. In the morning the sun was shining as if nothing {HAPPEN|had happened|После as if о прошлом – Past Perfect.}. "Next time," said the guide, "we {CHECK|will check/shall check/are going to check/will be checking|Будущее время: next time.} the forecast twice."`],
];

const WORDS = [
  ['A new library', `The new town library opened in spring and has already become very {POPULARITY|popular|Прилагательное после very.}. The staff are {FRIEND|friendly|friend + -ly: прилагательное.}, and they are always ready to help. There is a large {COLLECT|collection|Существительное: -ion.} of books in foreign languages. Visitors can also work {COMFORT|comfortably|Наречие: comfortable – comfortably.} at long tables by the windows. The only {ADVANTAGE|disadvantage|Отрицательная приставка dis-.} is that there is nowhere to leave bicycles.`],
  ['Healthy sleep', `Many teenagers do not get enough sleep, and the results can be {HARM|harmful|Суффикс -ful.}. Tired students find it hard to {CONCENTRATION|concentrate|Глагол от concentration.}. Doctors say that a regular bedtime is more {IMPORTANCE|important|Прилагательное от importance.} than a long lie-in at the weekend. It is {USE|useless|Суффикс -less: бесполезно.} to go to bed early if you then stare at a phone for two hours. A short walk and a quiet room are {SURPRISE|surprisingly|Наречие от surprise.} effective.`],
  ['A famous bridge', `The bridge in our city was designed by a young {ENGINE|engineer|Название профессии: -eer.}. At the time, many people thought the project was {POSSIBLE|impossible|Отрицательная приставка im-.}. The river is deep, and the {STRONG|strength|Существительное от strong.} of the current surprised the builders. Work went on for six years. Today the bridge is a symbol of the city and a major tourist {ATTRACT|attraction|Существительное: -ion.}, especially when it is {BEAUTY|beautifully|Наречие: beautiful – beautifully.} lit at night.`],
  ['Team sports', `Playing in a team teaches young people a lot. They learn that every {PLAY|player|Суффикс -er: игрок.} has a role. They also get used to taking {RESPONSIBLE|responsibility|Существительное: -ity.} for their mistakes. Losing is never {PLEASE|pleasant|Прилагательное от please.}, but it can be useful. A good coach will {COURAGE|encourage|Приставка en-.} the team instead of shouting. In the end, {FRIEND|friendship|Суффикс -ship.} often matters more than medals.`],
  ['Protecting wildlife', `The {GOVERN|government|Суффикс -ment.} has announced a new plan to protect rare birds. Some species are {SERIOUS|seriously|Наречие перед причастием.} threatened by the loss of their homes. Scientists say the {SITUATE|situation|Существительное: -ation.} can still be improved. Farmers will receive money if they leave wet fields {TOUCH|untouched|Приставка un- и форма на -ed.}. Local people have welcomed the news and are {HOPE|hopeful|Суффикс -ful: полны надежды.} that the birds will return.`],
  ['An unusual museum', `Our class visited a museum of everyday objects. I expected it to be {BORE|boring|Прилагательное на -ing: скучный.}, but I was wrong. The guide told us about the {INVENT|invention|Существительное: -ion.} of the zip and the safety pin. She explained everything so {CLEAR|clearly|Наречие от clear.} that even the youngest visitors listened. Some exhibits are over a century old but look {REMARK|remarkably|Наречие от remarkable.} modern. The entrance is free, which makes the museum {ACCESS|accessible|Суффикс -ible.} to everyone.`],
  ['Working from home', `My aunt is a {TRANSLATE|translator|Название профессии: -or.} and works from home. She says that the greatest {FREE|freedom|Суффикс -dom.} is choosing her own hours. However, she sometimes feels {LONE|lonely|Прилагательное: lonely.} without colleagues. She has to be very {CARE|careful|Суффикс -ful.} not to work late into the night. Once a week she works in a café, where the noise does not {ANNOYANCE|annoy|Глагол от annoyance.} her at all.`],
  ['A charity run', `Last month our school held a charity run. The {ORGANISE|organisation|Существительное: -ation (британское написание).} took almost two months. {FORTUNE|Fortunately|Вводное наречие «к счастью».}, the weather stayed dry. More than two hundred people took part, including several {MUSIC|musicians|Название профессии: -ian, во множественном числе.} who played along the route. The money will help to {MODERN|modernise/modernize|Глагол: -ise / -ize.} the children's ward at the hospital. The head teacher called the day a great {SUCCEED|success|Существительное от succeed.}.`],
];

const LEXIS = [
  ['First day at the pool', `I had promised myself that I would {make|do|take|get|3|Устойчиво: make an effort.} an effort to get fit, so I joined the local pool. The woman at the desk {handed|gave up|held|carried|1|hand somebody something – вручить.} me a locker key and explained the rules. The water was colder than I had {waited|expected|attended|looked|2|expect – ожидать, предполагать.}. After two lengths I was completely out of {blow|voice|sigh|breath|4|out of breath – запыхавшийся.}. An elderly man swimming {beside|except|along|among|1|beside – рядом.} me kept going without any trouble. Later he told me that he had {taken|got|set|made|1|take up – начать заниматься.} up swimming at seventy. I decided that I had no excuse to give {away|off|up|out|3|give up – бросить.}.`],
  ['A letter to the past', `Our history teacher asked us to imagine that we were {living|staying|existing|passing|2|live – жить в то или иное время.} a hundred years ago. At first the task seemed easy, but it {turned|got|made|went|4|turn out to be – оказаться.} out to be surprisingly hard. I wanted to {describe|inform|say|tell|3|describe a day – описать день.} an ordinary day, yet I did not know how people washed their clothes. I spent an evening {doing|making|taking|having|1|do research – искать сведения.} research. An old diary in the library was a great {help|assist|profit|favour|4|be a great help – очень помочь.}. Its author often {mentioned|reminded|remarked|referred|2|mention something – упомянуть (refer требует to).} prices, weather and neighbours. In the end I was quite {proud|pleased|delighted|satisfied|3|proud of – гордиться.} of my letter.`],
];
LEXIS.push(
  ['The broken bicycle', `On the way to school my chain broke, and I had no {idea|thought|mind|opinion|2|have no idea – понятия не иметь.} what to do. It was too far to walk, and the next bus was not {due|owed|timed|waited|1|be due – ожидаться по расписанию.} for half an hour. A man who was painting his fence {offered|suggested|insisted|advised|4|offer to do something – предложить помочь.} to help. He {fetched|called|wore|reached|3|fetch – сходить и принести.} a small box of tools from his garage. Ten minutes later the chain was as good as {new|fresh|young|first|1|as good as new – как новый.}. He refused to {accept|agree|consent|admit|4|accept money – принять деньги.} any money. I still arrived late, but my teacher {believed|convinced|relied|persuaded|2|believe somebody – поверить кому-то.} my story.`],
  ['A concert in the park', `Every summer our town {holds|makes|does|leads|3|hold a concert – проводить концерт.} free concerts in the park. People bring blankets and sit wherever they can {find|search|look|discover|1|find a place – найти место.} a space. This year the crowd was much larger than {usual|common|general|habit|2|than usual – чем обычно.}. Just as the band started, it began to {pour|flow|drop|fall|4|it pours – льёт как из ведра.}. Nobody seemed to {mind|matter|care of|trouble about|1|nobody seemed to mind – никто не возражал.}. The musicians {carried|made|took|brought|3|carry on – продолжать.} on under a plastic roof, and the audience sang along. It was an evening that I will never {forget|leave|lose|miss|2|never forget – никогда не забыть.}.`],
  ['Choosing a course', `When I had to choose my school subjects, I asked several people for {advice|advise|an advice|opinion about|1|advice – неисчисляемое существительное «совет».}. My parents thought I should {consider|regard|think|wonder|4|consider something – рассмотреть вариант.} economics. My friends were sure that art would {suit|agree|belong|apply|3|suit somebody – подходить человеку.} me. In the end I made a {list|row|line|queue|2|make a list – составить список.} of everything I enjoyed. It {appeared|looked|seen|considered|1|it appeared that – оказалось, что.} that I spent most of my free time drawing maps. That is why I {chose|voted|decided|opted|4|choose a subject – выбрать предмет.} geography, and I have not {regretted|sorry|complained|apologised|2|regret – жалеть.} it for a moment.`],
  ['The neighbours\' garden', `Our neighbours are going away for a month, and they have asked us to look {after|for|at|into|1|look after – присматривать.} their garden. It is not a {demanding|requiring|asking|claiming|3|a demanding job – трудоёмкое дело.} job, but it has to be done regularly. The tomatoes need water every day, {especially|specially for|particular|mostly of|2|especially – особенно.} in hot weather. We are also supposed to keep an {eye|look|view|sight|4|keep an eye on – присматривать.} on the cat. In {return|reply|answer|exchange of|1|in return – взамен.}, we can pick as much fruit as we like. My mother says that is a very {fair|equal|right|true|3|a fair deal – честные условия.} deal. I only hope that nothing will go {wrong|mistaken|badly|false|2|go wrong – пойти не так.}.`],
  ['A film club', `Last autumn a few of us {decided|made up|solved|thought|4|decide to do – решить.} to start a film club. We meet on Fridays in a classroom which the school lets us use free of {charge|price|cost|pay|1|free of charge – бесплатно.}. Each week one member is {responsible|guilty|engaged|busy|3|responsible for – отвечать за.} for choosing the film. Afterwards we discuss it, and people do not always {agree|accept|consent|approve|2|agree with – соглашаться.} with one another. Some arguments have {lasted|kept|taken up|stayed|4|last – длиться.} longer than the film itself. I used to be too shy to {express|tell|speak|say|1|express an opinion – выразить мнение.} my opinion. Now it is hard to {stop|finish|end|quit|3|stop somebody talking – остановить говорящего.} me talking.`],
  ['An early start', `My uncle is a baker, so he is used to {getting|waking to|standing|rising from|2|get up – вставать.} up at three in the morning. Once he invited me to {join|unite|connect|enter|4|join somebody – присоединиться.} him for a shift. The streets were empty, and only one window was {lit|fired|burnt|shone by|1|a lit window – освещённое окно.}. Inside, he showed me how to {weigh|scale|balance|count|3|weigh flour – взвешивать муку.} the flour. I soon {realised|informed|acquainted|reminded|2|realise that – понять, что.} that the work was harder than it looked. By six o'clock the first customers were {queuing|rowing|lining|waiting in|4|queue – стоять в очереди.} outside. I have had great {respect|value|admire|honour|1|respect for – уважение к.} for bakers ever since.`],
);

const MARK = /\{([^{}]+)\}/g;

function build(list, block, first, count, meta) {
  return list.flatMap(([title, text], k) => {
    const gaps = [...text.matchAll(MARK)].map((m) => m[1].split('|'));
    if (gaps.length !== count) throw new Error(`${block}-${k + 1}: пропусков ${gaps.length}`);
    let num = first;
    const whole = text.replace(MARK, (_, body) => {
      const part = body.split('|');
      const mark = num === undefined ? '' : `${num++} ______`;
      return block === 'lex' ? mark : `${mark} (${part[0]})`;
    });
    const sentences = whole.replace(/([.!?]"?)\s+/g, '$1\u0000').split('\u0000');
    return gaps.map((part, i) => {
      const n = first + i;
      const sentence = sentences.find((s) => s.includes(`${n} ______`));
      const extra = block === 'lex'
        ? (() => {
          const options = part.slice(1, 4);
          options.splice(Number(part[4]) - 1, 0, part[0]);
          return { kind: 'choice', options, answer: part[4], steps: [part[5], `Верный вариант: ${part[4]}) ${part[0]}`] };
        })()
        : (() => {
          const [answer, ...accept] = part[1].split('/');
          return { kind: 'word', answer, accept: [...accept, ...(answer.includes(' ') ? [answer.replace(/ /g, '')] : [])], steps: [part[2], `Правильный ответ: ${answer}.`] };
        })();
      return {
        id: `ea-${n}-t${k + 1}`,
        type: String(n),
        part: 1,
        level: meta.level,
        maxPoints: 1,
        group: `${block}-${k + 1}`,
        title: `${meta.title} (${title})`,
        prompt: `${title}\n${whole}\n\nGap ${n}.`,
        vv: { prompt: i === 0 ? `${meta.intro}\n\n${title}\n${whole}` : `${n}. ${sentence}` },
        hint: meta.hint,
        fakt: meta.fakt,
        ...extra,
      };
    });
  });
}

export const TEXT_TASKS = [
  ...build(GRAMMAR, 'gr', 19, 6, {
    level: 'Б',
    title: 'Грамматика: связный текст',
    intro: 'Read the text. Use the words in brackets to fill gaps 19–24 with the correct grammatical forms.',
    hint: 'Прочитайте всё предложение и соседние: определите время, залог, число и степень сравнения.',
    fakt: 'ЕГЭ: задания 19–24 – грамматические формы в связном тексте, по 1 баллу.',
  }),
  ...build(WORDS, 'wf', 25, 5, {
    level: 'Б',
    title: 'Словообразование: связный текст',
    intro: 'Read the text. Form words from the words in brackets to fill gaps 25–29.',
    hint: 'Определите, какая часть речи нужна в пропуске, и проверьте, не нужна ли отрицательная приставка.',
    fakt: 'ЕГЭ: задания 25–29 – однокоренные слова в связном тексте, по 1 баллу.',
  }),
  ...build(LEXIS, 'lex', 30, 7, {
    level: 'В',
    title: 'Лексика: связный текст',
    intro: 'Read the text with gaps 30–36. For each gap choose 1, 2, 3 or 4.',
    hint: 'Смотрите на соседние слова: предлог, устойчивое сочетание, управление глагола.',
    fakt: 'ЕГЭ: задания 30–36 – выбор слова в связном тексте, по 1 баллу.',
  }),
];
