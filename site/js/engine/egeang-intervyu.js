// Аудирование, № 3–9: восемь интервью, в каждом семь вопросов по порядку беседы (три варианта ответа).

// [вопрос, верный ответ, неверный 1, неверный 2, место верного ответа, пояснение]
const INTERVIEWS = [
  {
    topic: 'A beekeeper in the city',
    script: `Interviewer: Today I'm talking to Helen Ward, who keeps bees on the roof of an office building. Helen, how did it all start?
Helen: People often assume that someone in my family kept bees, but we never did. It began when the company I worked for asked for a volunteer to look after two hives on the roof. Nobody else put their hand up, and I felt a bit sorry for the bees, so I said yes.
Interviewer: What did you find hardest in the first year?
Helen: I had expected to be afraid of getting stung, but you get used to that quite quickly. The real problem was that I wanted to open the hive every other day to check on them. Every time you do that, you cool it down and disturb their work. Leaving them alone was far more difficult than any practical task.
Interviewer: Do bees really do well in a city?
Helen: Often surprisingly well. People think of the countryside as full of flowers, but some farming areas have just one crop, and when it's over there's nothing left. In town you have gardens, parks and street trees that flower at different times, so there's food for much longer.
Interviewer: How do your neighbours in the building react?
Helen: At first a few were worried. I didn't give long talks about safety. Instead, I invited them up in small groups and gave them a spare jacket so they could look inside a hive. Once they'd seen how calm the bees were, most of them started asking when the honey would be ready.
Interviewer: And what happens to the honey?
Helen: We don't get much, perhaps forty jars in a good year. It isn't sold. Each jar goes to people in the building, and they give whatever they like to a local food bank.
Interviewer: Is there anything you'd change if you could start again?
Helen: I'd join a beekeepers' association from the very first week. I learnt from books and videos, which were useful, but a book can't look over your shoulder and tell you that what you're seeing is normal.
Interviewer: What advice would you give a listener who wants to help bees?
Helen: Please don't rush out and buy a hive. In some cities there are already more hives than the flowers can feed. Plant something that blooms in early spring or late autumn. That's when bees struggle most.`,
    qs: [
      ['Helen became a beekeeper because', 'nobody else at work was willing to do the job.', 'it was a tradition in her family.', 'her company paid her to study bees.', 2, 'Хелен говорит, что в семье пчёл не держали, а на просьбу компании больше никто не отозвался.'],
      ['What did Helen find most difficult in her first year?', 'Not disturbing the bees too often.', 'Getting over her fear of stings.', 'Carrying equipment up to the roof.', 3, 'Труднее всего было оставлять пчёл в покое и не открывать улей.'],
      ['According to Helen, city bees often do well because', 'plants there flower over a longer period.', 'city gardens are larger than farm fields.', 'there are fewer beekeepers in towns.', 1, 'В городе растения цветут в разное время, поэтому еда есть дольше.'],
      ['How did Helen deal with her worried neighbours?', 'She let them see the bees for themselves.', 'She explained the safety rules in detail.', 'She promised each of them some honey.', 3, 'Она пригласила соседей на крышу и дала заглянуть в улей.'],
      ['What happens to the honey?', 'People receive it and donate to charity.', 'It is sold in a shop near the building.', 'All of it is sent to a food bank.', 2, 'Мёд не продают: банки получают жильцы, а они жертвуют деньги продовольственному фонду.'],
      ['What would Helen do differently?', 'Look for experienced help from the start.', 'Read more books before getting the hives.', 'Begin with only one hive instead of two.', 1, 'Она сразу вступила бы в общество пчеловодов.'],
      ['Helen advises listeners who want to help bees to', 'grow plants that flower when food is scarce.', 'put a hive in their garden as soon as possible.', 'buy honey from local city beekeepers.', 2, 'Она советует сажать то, что цветёт ранней весной или поздней осенью.'],
    ],
  },
  {
    topic: 'Writing for young readers',
    script: `Interviewer: My guest is Daniel Price, whose adventure novels are popular with teenagers. Daniel, did you always plan to be a writer?
Daniel: Not at all. I trained as a map maker and spent nine years in an office drawing coastlines. I only started writing because my train journey was long and my phone battery was terrible. A notebook never ran out.
Interviewer: Where do your ideas come from?
Daniel: Readers expect me to say maps, and I do love them. But my last three books each began with something I overheard: half a sentence on a bus, for instance. You don't know the rest of the story, so you have to invent it.
Interviewer: What does your working day look like?
Daniel: I used to believe that real authors wrote all day. I tried it and produced rubbish after lunch. Now I write from seven until eleven, and the afternoon is for walking, answering letters and doing the shopping.
Interviewer: You test your books on young people before they're published. How useful is that?
Daniel: Very, though not in the way you'd think. Teenagers are too polite to say a chapter is dull. So I don't ask what they liked. I ask them to mark the place where they stopped to make a cup of tea or look at their messages. That tells me everything.
Interviewer: Your latest book has a rather sad ending. Was that a difficult decision?
Daniel: My publisher was nervous and asked me to think again. I did write a happier version, and I read both aloud to myself. The cheerful one sounded as if it belonged to a different book, so the original stayed.
Interviewer: How do you feel about bad reviews?
Daniel: When the first one appeared, I couldn't sleep. These days I read them a month late. By then I'm busy with something new, and I can judge calmly whether the person has a point. Quite often they do.
Interviewer: Finally, what are you working on now?
Daniel: Everyone is asking for a sequel, and one day there may be one. At the moment, though, I'm writing a play for a youth theatre. It's frightening, because actors notice every weak line immediately.`,
    qs: [
      ['Daniel started writing', 'to fill the time on long journeys.', 'because he was bored with drawing maps.', 'after studying literature for several years.', 1, 'Он начал писать из-за долгой дороги на поезде.'],
      ['His recent books were inspired by', 'bits of other people\'s conversations.', 'old maps of coastlines.', 'events from his own school years.', 3, 'Три последние книги начались с услышанных обрывков фраз.'],
      ['What does Daniel say about his working day?', 'He now limits writing to the morning.', 'He writes best in the afternoon.', 'He spends the whole day at his desk.', 2, 'Он пишет с семи до одиннадцати.'],
      ['How does Daniel find out if a chapter is boring?', 'He asks readers where they took a break.', 'He asks readers to name the dull parts.', 'He watches readers while they read.', 2, 'Он просит отметить место, где читатель отвлёкся.'],
      ['Daniel kept the sad ending because', 'the other one did not suit the book.', 'his publisher preferred it.', 'his young readers voted for it.', 1, 'Весёлый финал звучал как из другой книги.'],
      ['What is Daniel\'s attitude to bad reviews now?', 'He reads them later and considers them fairly.', 'He avoids reading them altogether.', 'He still finds them very upsetting.', 3, 'Он читает их через месяц и спокойно оценивает, прав ли автор.'],
      ['What is Daniel writing at the moment?', 'A work for the stage.', 'A sequel to his latest novel.', 'A book about actors.', 3, 'Сейчас он пишет пьесу для молодёжного театра.'],
    ],
  },
  {
    topic: 'A volunteer lifeboat crew member',
    script: `Interviewer: This week I'm in a small harbour town with Grace Morton, a volunteer on the local lifeboat. Grace, what made you join?
Grace: My father sailed, but he never pushed me towards it. What changed things was moving back here after university and feeling like a visitor. I wanted to be useful to the town, and the station was advertising for people.
Interviewer: What do you do during the rest of the week?
Grace: I'm a dentist. Patients are very understanding. If my pager goes off, a colleague takes over, and people usually ask me afterwards whether everyone is safe.
Interviewer: Was the training what you expected?
Grace: I'm a strong swimmer, so I wasn't worried about the water. What surprised me was how much time we spent indoors learning to talk on the radio. A short, clear message is a real skill, and mine were neither.
Interviewer: Can you remember your first call?
Grace: Clearly. It was nothing dramatic: a family in a small boat with an engine that wouldn't start. There was no storm. What I remember is how embarrassed the father was, and how our captain chatted to him about football until he relaxed.
Interviewer: Do you ever feel frightened?
Grace: Sometimes, and I don't think that's a bad thing. On the way out there's too much to check to think about it. It tends to arrive later, when I'm at home and everything's quiet.
Interviewer: What would you like visitors to your town to know?
Grace: Most of the people we help aren't doing anything wild. They're walking the dog or looking for shells and they haven't checked the time of high tide. It takes a minute to look it up.
Interviewer: Will you carry on for many years?
Grace: I'd like to. But we have to be able to reach the station in eight minutes, and the house prices near the harbour keep rising. If I ever have to move further out, that would be the end of it, and it worries me more than the sea does.`,
    qs: [
      ['Grace joined the lifeboat crew because', 'she wanted to feel part of the town again.', 'her father encouraged her to do it.', 'she had studied sailing at university.', 3, 'Вернувшись после университета, она хотела быть полезной городу.'],
      ['What happens at her job when her pager goes off?', 'Another dentist continues her work.', 'Her patients are asked to go home.', 'She finishes the treatment first.', 1, 'Коллега подменяет её.'],
      ['Which part of the training surprised Grace?', 'The amount of radio practice.', 'The long hours in cold water.', 'The number of written exams.', 2, 'Её удивило, сколько времени учат говорить по рации.'],
      ['What does Grace remember most about her first call?', 'How the captain made a man feel at ease.', 'How rough the sea was that day.', 'How long it took to repair the engine.', 1, 'Запомнилось, как капитан разговорил смущённого отца семейства.'],
      ['When does Grace usually feel afraid?', 'After the rescue is over.', 'While the boat is leaving the harbour.', 'As soon as she hears the pager.', 3, 'Страх приходит позже, дома в тишине.'],
      ['Grace wants visitors to', 'find out when the tide will be high.', 'keep their dogs away from the beach.', 'avoid going out in small boats.', 2, 'Она просит проверять время прилива.'],
      ['What might stop Grace from volunteering?', 'Having to live too far from the station.', 'Becoming too afraid of the sea.', 'Being too busy at work.', 1, 'Её беспокоят цены на жильё рядом с гаванью.'],
    ],
  },
  {
    topic: 'Restoring old furniture',
    script: `Interviewer: In the studio today is Owen Hart, who gives new life to old furniture. Owen, was this a childhood interest?
Owen: I wish I could say so. As a boy I broke more chairs than I mended. I got interested at twenty-five, when I rented an empty flat and couldn't afford anything new. A neighbour was throwing out a table, and I took it.
Interviewer: And how did you learn?
Owen: I signed up for an evening class, but it was cancelled after two weeks. What really taught me was an elderly carpenter who had a workshop at the end of my street. I swept his floor on Saturdays, and in return he let me watch and ask questions.
Interviewer: What's the first thing you do when a piece arrives?
Owen: Most people imagine me reaching for sandpaper. In fact, I leave it where it is and look at it, sometimes for a couple of days. Marks and repairs tell you how it was used. If you hurry, you can remove the very thing that makes it special.
Interviewer: Do customers agree?
Owen: Not always. One woman wanted every scratch taken off her grandfather's desk. I suggested leaving a small ink stain inside the drawer. She wasn't keen, but she rang a month later to say her children loved hearing how it got there.
Interviewer: Is it a good way to make a living?
Owen: It pays the bills, just. Restoring takes so many hours that few people would pay the true price. What keeps me afloat is teaching weekend courses. I didn't expect to enjoy them, but I do.
Interviewer: What mistake do beginners make most often?
Owen: They choose something far too ambitious, like a wardrobe. It sits half finished for a year. Start with a stool.
Interviewer: What are your plans?
Owen: People suggest I should open a shop in the city centre. I've thought about it, but I'd rather turn the room next to my workshop into a library of tools that my students can borrow.`,
    qs: [
      ['Owen became interested in furniture when he', 'had no money to furnish his home.', 'was a child who liked mending things.', 'found work in a carpenter\'s shop.', 2, 'В 25 лет он снял пустую квартиру и не мог купить мебель.'],
      ['How did Owen mainly learn his craft?', 'By helping a carpenter in exchange for advice.', 'By attending evening classes for a long time.', 'By watching videos on the internet.', 1, 'Главным учителем стал пожилой столяр.'],
      ['What does Owen do first with a new piece?', 'He studies it without touching it up.', 'He removes the old surface.', 'He asks the owner about its history.', 3, 'Сначала он рассматривает вещь, иногда пару дней.'],
      ['The story about the desk shows that', 'signs of use can be valuable to a family.', 'customers usually know best what they want.', 'ink stains are very hard to remove.', 2, 'Дети полюбили историю пятна, значит следы времени ценны.'],
      ['How does Owen manage financially?', 'He also earns money from teaching.', 'He charges high prices for restoring.', 'He has a second job in the city.', 3, 'Его выручают курсы по выходным.'],
      ['According to Owen, beginners often', 'take on a job that is too big.', 'buy expensive tools too early.', 'give up after spoiling a stool.', 1, 'Они берутся за слишком крупные вещи вроде шкафа.'],
      ['What does Owen want to do next?', 'Lend tools to the people he teaches.', 'Open a shop in the centre of the city.', 'Write a guide to restoring furniture.', 2, 'Он хочет сделать библиотеку инструментов для учеников.'],
    ],
  },
  {
    topic: 'Organising a film festival at school',
    script: `Interviewer: Seventeen-year-old Priya Shah helped to set up a short film festival at her school. Priya, whose idea was it?
Priya: A group of us had made films for a media project, and nobody saw them except our teacher. I complained about it at lunch, and my friend Leo said, "Then show them." I think he was joking.
Interviewer: What was the first obstacle?
Priya: We were sure it would be money. In fact the hall was free and a parent lent us a projector. The difficulty was dates. Between exams, concerts and sports day, there was one evening left in the whole summer term.
Interviewer: How did you choose which films to show?
Priya: We received thirty-two and had room for fifteen. We didn't want to vote for our own friends, so someone removed all the names before the panel watched them. Even then, you could sometimes guess.
Interviewer: Did you set any rules?
Priya: Only one that mattered: nothing longer than five minutes. People moaned, but the films got better. When you have to cut, you find out what your story is about.
Interviewer: How did the evening itself go?
Priya: The sound failed during the second film. I wanted to disappear. But the boy who'd made it stood up and did all the voices himself, and the audience loved it. It was the best moment of the night.
Interviewer: What did you learn about yourself?
Priya: I'd always thought I was a poor organiser because my room is a mess. It turns out I'm quite good at it. What I'm bad at is asking for help. I did three people's jobs in the final week and got ill.
Interviewer: Will there be a second festival?
Priya: Yes, though I'll have left by then. That's why we've written everything down, and two students from the year below are shadowing us. I don't want it to depend on particular people.`,
    qs: [
      ['The idea for the festival appeared after', 'Priya said that no one could see the films.', 'a teacher asked for a public event.', 'Leo made a film about his friends.', 1, 'Прия пожаловалась, что фильмы никто не видит, а Лео предложил показать их.'],
      ['What was the main problem at the beginning?', 'Finding a free evening.', 'Paying for the hall.', 'Getting a projector.', 2, 'Главной трудностью оказались даты.'],
      ['How did the organisers try to be fair?', 'The judges did not see the names of the film makers.', 'Teachers chose all the films.', 'Each film maker could show one film.', 3, 'Имена убрали до просмотра.'],
      ['Priya believes that the time limit', 'improved the quality of the films.', 'made some students refuse to take part.', 'was too strict for good stories.', 3, 'Фильмы стали лучше, потому что пришлось сокращать.'],
      ['What happened when the sound failed?', 'The film maker performed the voices.', 'Priya left the hall.', 'The second film was cancelled.', 1, 'Автор встал и сам озвучил все роли.'],
      ['Priya discovered that she', 'finds it hard to ask other people for help.', 'is a poor organiser.', 'enjoys doing everything herself.', 2, 'Она поняла, что организует неплохо, но не умеет просить о помощи.'],
      ['Why have the organisers written everything down?', 'So that the festival can continue without them.', 'So that they can get a better mark.', 'So that the school will pay for it.', 1, 'Она не хочет, чтобы фестиваль зависел от конкретных людей.'],
    ],
  },
  {
    topic: 'Walking across the country',
    script: `Interviewer: Martin Cole has just finished a walk from the south coast of England to the north of Scotland. Martin, why did you do it?
Martin: Friends assumed I was raising money, and I did collect some in the end. But the honest answer is that I'd changed jobs and had two empty months. I knew I might never have that again.
Interviewer: How did you prepare?
Martin: I read lists of equipment for weeks and bought far too much. What actually helped was wearing my boots to the supermarket, to work and round the house until they felt like slippers.
Interviewer: What was the toughest part?
Martin: Not the mountains. You expect them to be hard, and the views pay you back. It was a flat stretch of five days beside busy roads, where one hour looked exactly like the next.
Interviewer: Did you walk alone?
Martin: Mostly. I thought I'd be lonely, and I'd packed three audiobooks. I finished only one. People talk to you when you're carrying a big bag. Farmers, shop assistants, children. I've never had so many conversations.
Interviewer: Where did you sleep?
Martin: In a tent about half the time. I'd planned to use it every night, but after a week of rain I discovered how wonderful cheap hostels are. A dry pair of socks was pure luxury.
Interviewer: Has the walk changed you?
Martin: I'd love to say I'm a calmer person. My family aren't convinced. The clear difference is that I no longer drive short distances. Anything under two miles, I walk without even thinking about it.
Interviewer: Would you recommend it?
Martin: I would, but you don't need two months. Take a map of your own area and walk to the next village. Most of us have no idea what lies between home and there.`,
    qs: [
      ['Martin decided to do the walk mainly because he', 'had an unusual chance to take time off.', 'wanted to collect money for charity.', 'was advised to do so by friends.', 3, 'У него появились два свободных месяца при смене работы.'],
      ['Which preparation proved most useful?', 'Getting used to his boots.', 'Studying lists of equipment.', 'Buying a large amount of gear.', 2, 'Помогло то, что он разносил ботинки.'],
      ['What did Martin find hardest?', 'A dull route next to main roads.', 'Climbing the mountains.', 'Walking in heavy rain.', 1, 'Тяжелее всего был однообразный участок вдоль дорог.'],
      ['What does Martin say about being alone?', 'He was less lonely than he had expected.', 'He listened to all his audiobooks.', 'He avoided talking to strangers.', 3, 'Он думал, что будет одиноко, но с ним постоянно заговаривали.'],
      ['Why did Martin start using hostels?', 'He was tired of getting wet.', 'His tent was damaged.', 'He had planned it from the start.', 1, 'После недели дождя он оценил дешёвые хостелы.'],
      ['Since the walk Martin has', 'gone on foot for short journeys.', 'become a much calmer person.', 'sold his car.', 2, 'Он больше не ездит на машине на короткие расстояния.'],
      ['Martin advises listeners to', 'explore the area near their home on foot.', 'save up for a two-month walk.', 'travel to Scotland with a map.', 3, 'Он советует пройти пешком до соседней деревни.'],
    ],
  },
  {
    topic: 'A chef who runs a school kitchen',
    script: `Interviewer: I'm with Rosa Bennett, who left a well-known restaurant to run a school kitchen. Rosa, why the change?
Rosa: Everyone thinks I wanted shorter hours. They were certainly welcome, but the turning point was my own daughter describing her school lunch as "the beige one". I thought, somebody should be doing this properly.
Interviewer: What shocked you when you arrived?
Rosa: Not the budget, which I'd been warned about. It was the clock. Six hundred children have to eat in fifty minutes. You can cook the loveliest dish in the world, but if it takes too long to serve, it's useless.
Interviewer: How did the pupils react to your new menu?
Rosa: Badly. I changed almost everything in one week, and the plates came back full. That was my fault. Now a new dish appears beside a familiar one, and people can try a spoonful first.
Interviewer: Do pupils have a say?
Rosa: There's a food council. I was expecting requests for chips every day, but they're thoughtful. They were the ones who pointed out that the queue was put together in a way that made the salad easy to miss.
Interviewer: What about waste?
Rosa: We weigh it, and we put the figure on a board by the door. I don't tell anyone off. Some weeks the number goes up, but over the year it has fallen by about a third.
Interviewer: Do you miss restaurant life?
Rosa: I miss the team at eleven at night, when the last table had gone and we'd laugh about everything that had gone wrong. I don't miss the critics or working on New Year's Eve.
Interviewer: What would you like to do next?
Rosa: There are offers to advise other schools, and maybe later. First I want a small garden behind the kitchen. A child who has grown a bean is surprisingly willing to eat it.`,
    qs: [
      ['What made Rosa change her job?', 'Something her daughter said about school food.', 'A wish to work fewer hours.', 'An offer from her daughter\'s school.', 2, 'Переломным стало замечание дочери о школьном обеде.'],
      ['What surprised Rosa most at first?', 'How little time there was to serve everyone.', 'How small the budget was.', 'How badly equipped the kitchen was.', 3, 'Её поразило, что 600 детей надо накормить за 50 минут.'],
      ['Rosa thinks the first menu failed because she', 'introduced too many changes at once.', 'did not serve large enough portions.', 'cooked dishes that were too expensive.', 3, 'Она сменила почти всё за одну неделю.'],
      ['What did the food council do?', 'Noticed a problem with the way food was arranged.', 'Asked for chips to be served every day.', 'Cooked some of the salads.', 1, 'Ученики заметили, что салат легко пропустить в очереди.'],
      ['What does Rosa do about food waste?', 'She shows the pupils how much there is.', 'She speaks to pupils who leave food.', 'She gives smaller helpings.', 2, 'Отходы взвешивают и вывешивают цифру.'],
      ['What does Rosa miss about the restaurant?', 'The time spent with colleagues after work.', 'The attention of food critics.', 'The excitement of holiday evenings.', 3, 'Ей не хватает вечерних разговоров с командой.'],
      ['Rosa\'s next aim is to', 'grow some food at the school.', 'advise other school kitchens.', 'open a restaurant with a garden.', 1, 'Сначала она хочет огород за кухней.'],
    ],
  },
  {
    topic: 'An astronomer and dark skies',
    script: `Interviewer: Dr Neil Ashby studies the night sky and campaigns against light pollution. Neil, when did you first look through a telescope?
Neil: Later than you'd imagine, at eighteen. As a child I wanted to study dinosaurs. It was a power cut in my village that did it. I stepped outside, saw the Milky Way for the first time and simply stared.
Interviewer: What exactly is the problem with artificial light?
Neil: Losing the stars is sad, but it's the argument that persuades people least. Light at night confuses birds that are migrating, draws insects away from plants and disturbs our own sleep. Those are things a town council will listen to.
Interviewer: So should we switch off the street lights?
Neil: No, and I wish people would stop saying that's what we want. A good lamp points downwards, gives a warm colour and is no brighter than necessary. Often you see better with it, because there's less glare.
Interviewer: Have you had any success?
Neil: Our county has just replaced three thousand lamps. It wasn't my speeches that did it. A retired accountant in our group calculated how much money would be saved, and suddenly everyone was interested.
Interviewer: Can listeners do anything themselves?
Neil: Look at the lights around your own home. Many stay on all night for no reason. A lamp with a sensor costs very little. And talk to your neighbour politely; they usually have no idea their light is shining into your bedroom.
Interviewer: What do you enjoy most in your work?
Neil: Research is satisfying, but it's mainly me and a computer. The best evenings are when a school group visits and someone sees the rings of Saturn. There's always a child who accuses me of sticking a picture inside the telescope.
Interviewer: Are you hopeful?
Neil: More than I used to be. Unlike many kinds of pollution, this one disappears the moment you flick a switch. Nothing needs cleaning up afterwards.`,
    qs: [
      ['Neil became interested in the stars after', 'seeing them clearly when the electricity failed.', 'receiving a telescope as a child.', 'visiting a museum with dinosaurs.', 1, 'Во время отключения электричества он впервые увидел Млечный Путь.'],
      ['According to Neil, councils are more likely to listen to arguments about', 'the effects on wildlife and health.', 'the beauty of the starry sky.', 'the needs of astronomers.', 1, 'Муниципалитет слушает доводы о птицах, насекомых и сне.'],
      ['What is Neil\'s view of street lighting?', 'It should be better designed.', 'It should be turned off at night.', 'It should be brighter for safety.', 2, 'Нужны лампы, светящие вниз, тёплые и не слишком яркие.'],
      ['The county changed its lamps mainly because', 'it was shown that money would be saved.', 'Neil made convincing speeches.', 'residents complained about poor sleep.', 3, 'Убедил расчёт экономии.'],
      ['Neil suggests that listeners should', 'check whether their own lamps need to be on.', 'report their neighbours to the council.', 'keep their curtains closed at night.', 3, 'Он советует посмотреть на освещение вокруг своего дома.'],
      ['What does Neil like best about his job?', 'Showing the sky to young visitors.', 'Doing research on a computer.', 'Taking pictures of Saturn.', 1, 'Лучшие вечера, когда приходят школьники.'],
      ['Neil is hopeful because light pollution', 'can be stopped immediately.', 'is no longer increasing anywhere.', 'is easy to clean up.', 2, 'Оно исчезает, как только выключают свет.'],
    ],
  },
];

export const INTERVIEW_TASKS = INTERVIEWS.flatMap((it, k) => it.qs.map(([question, right, w1, w2, pos, why], i) => {
  const n = 3 + i;
  const options = [w1, w2];
  options.splice(pos - 1, 0, right);
  const script = it.script;
  return {
    id: `ea-${n}-${k + 1}`,
    type: String(n),
    part: 1,
    level: 'В',
    kind: 'choice',
    maxPoints: 1,
    group: `int-${k + 1}`,
    title: `Аудирование: интервью (${it.topic})`,
    prompt: `${question}`,
    audioScript: script,
    vv: i === 0
      ? { prompt: `You will hear an interview. For questions 3–9 choose 1, 2 or 3. You will hear the recording twice.\n\n${question}` }
      : { audioScript: undefined },
    options,
    answer: String(pos),
    hint: 'Вопросы идут в порядке беседы. Слушайте, что гость подтверждает, а что отвергает: неверные варианты часто повторяют слова из записи.',
    steps: [why, `Верный вариант: ${pos}) ${right}`],
    fakt: 'ЕГЭ: задания 3–9 – одно интервью, семь вопросов, по 1 баллу.',
  };
}));
