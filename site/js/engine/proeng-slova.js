// Словари, фразы для выступления, таблица частых ошибок и банк вопросов для страницы проектов по английскому языку.

export const KLASSY = [
  { id: 2, nazv: '2 класс', predl: '5–6 предложений', uroven: 'Present Simple, короткие слова' },
  { id: 3, nazv: '3 класс', predl: '7–8 предложений', uroven: 'Present Simple, have got, can' },
  { id: 4, nazv: '4 класс', predl: '7–8 предложений', uroven: 'Present Simple, Past Simple (was/were)' },
  { id: 5, nazv: '5 класс', predl: '9–10 предложений', uroven: 'Present Simple и Continuous, there is/are' },
  { id: 6, nazv: '6 класс', predl: '9–10 предложений', uroven: 'Past Simple, сравнения, going to' },
  { id: 7, nazv: '7 класс', predl: '11–14 предложений', uroven: 'Present Perfect, модальные глаголы' },
  { id: 8, nazv: '8 класс', predl: '11–14 предложений', uroven: 'Passive Voice, союзы, факты' },
  { id: 9, nazv: '9 класс', predl: '11–14 предложений', uroven: 'Сложные предложения, аргументы, вывод' },
];

export const INTERESY = [
  ['vse', 'Любой интерес'],
  ['semya', 'Семья и дом'],
  ['zhivotnye', 'Животные'],
  ['shkola', 'Школа и учёба'],
  ['eda', 'Еда и здоровье'],
  ['priroda', 'Природа и экология'],
  ['gorod', 'Город и путешествия'],
  ['kultura', 'Культура и праздники'],
  ['nauka', 'Наука и изобретения'],
  ['sport', 'Спорт и хобби'],
];

/** 30 полезных фраз для выступления (британский английский). */
export const FRAZY_VYSTUPLENIYA = [
  ['Hello, everyone!', 'Всем привет!', 'Хэлоу, эвриуан'],
  ['Good morning, dear classmates.', 'Доброе утро, дорогие одноклассники.', 'Гуд монинг, диэ классмейтс'],
  ['My name is Kate.', 'Меня зовут Катя.', 'Май нейм из Кейт'],
  ['Today I would like to present my project.', 'Сегодня я хочу представить свой проект.', 'Тудэй ай уд лайк ту призент май проджект'],
  ['The title of my project is «My Town».', 'Название моего проекта – «Мой город».', 'Зэ тайтл оф май проджект из «Май таун»'],
  ['I chose this topic because it is very interesting.', 'Я выбрал(а) эту тему, потому что она очень интересная.', 'Ай чоуз зис топик бикоз ит из вери интрестин'],
  ['This topic is important for me.', 'Эта тема важна для меня.', 'Зис топик из импотант фо ми'],
  ['In my project, I want to answer one question.', 'В своём проекте я хочу ответить на один вопрос.', 'Ин май проджект ай уонт ту ансэ уан куэсчен'],
  ['First, let me tell you about the plan.', 'Сначала расскажу о плане.', 'Фёст, лет ми тел ю эбаут зэ плэн'],
  ['Look at this picture, please.', 'Посмотрите, пожалуйста, на эту картинку.', 'Лук эт зис пикчэ, плиз'],
  ['Here you can see my drawing.', 'Здесь вы видите мой рисунок.', 'Хиэ ю кэн си май дроин'],
  ['On the left, there is a small map.', 'Слева находится небольшая карта.', 'Он зэ лефт, зэр из э смол мэп'],
  ['On the right, you can read the new words.', 'Справа можно прочитать новые слова.', 'Он зэ райт, ю кэн рид зэ нью уёдз'],
  ['Now let us move to the main part.', 'Теперь перейдём к основной части.', 'Нау лет ас мув ту зэ мейн пат'],
  ['First of all, I read short texts.', 'Прежде всего я прочитал(а) короткие тексты.', 'Фёст оф ол, ай ред шот текстс'],
  ['Then I made a list of useful words.', 'Затем я составил(а) список полезных слов.', 'Зэн ай мейд э лист оф юсфул уёдз'],
  ['After that, I drew a colourful poster.', 'После этого я нарисовал(а) яркий плакат.', 'Афтэ зэт, ай дру э калафул поустэ'],
  ['It is interesting to know that...', 'Интересно знать, что...', 'Ит из интрестин ту ноу зэт'],
  ['For example, look at this fact.', 'Например, посмотрите на этот факт.', 'Фор игзампл, лук эт зис фэкт'],
  ['I also asked my classmates a question.', 'Я также задал(а) вопрос одноклассникам.', 'Ай олсоу аскт май классмейтс э куэсчен'],
  ['Most of them chose the first answer.', 'Большинство выбрало первый ответ.', 'Моуст оф зэм чоуз зэ фёст ансэ'],
  ['I think this is a great idea.', 'Я думаю, это отличная идея.', 'Ай синк зис из э грейт айдиа'],
  ['In my opinion, we should care for nature.', 'По моему мнению, нужно беречь природу.', 'Ин май опиниэн, уи шуд кеэ фо нейчэ'],
  ['However, it is not always easy.', 'Однако это не всегда просто.', 'Хауэвэ, ит из нот олуэйз изи'],
  ['To sum up, I learnt many new things.', 'Итак, я узнал(а) много нового.', 'Ту сам ап, ай лёнт мени нью синз'],
  ['This project helped me practise English.', 'Этот проект помог мне попрактиковать английский.', 'Зис проджект хелпт ми прэктис инглиш'],
  ['Now I know eight new English words.', 'Теперь я знаю восемь новых английских слов.', 'Нау ай ноу эйт нью инглиш уёдз'],
  ['Thank you for your attention!', 'Спасибо за внимание!', 'Сэнк ю фо ёр этеншен'],
  ['I am ready to answer your questions.', 'Я готов ответить на ваши вопросы.', 'Ай эм реди ту ансэ ёр куэсченз'],
  ['That is a good question. Let me think.', 'Это хороший вопрос. Дайте подумать.', 'Зэт из э гуд куэсчен. Лет ми синк'],
];

/** 12 частых ошибок в школьных проектах по английскому. */
export const OSHIBKI = [
  ['My pet is a orange cat.', 'My pet is an orange cat.', 'Перед гласным звуком ставим an'],
  ['She like reading books.', 'She likes reading books.', 'После he/she/it добавляем -s'],
  ['I have two dog.', 'I have two dogs.', 'Во множественном числе нужно -s'],
  ['I am go to school every day.', 'I go to school every day.', 'В Present Simple am не нужно'],
  ['My favourite colour are blue.', 'My favourite colour is blue.', 'Единственное число: is'],
  ['He don’t play football.', 'He doesn’t play football.', 'С he/she/it нужно doesn’t'],
  ['Yesterday I go to the park.', 'Yesterday I went to the park.', 'Прошедшее время: went'],
  ['There are a book on the desk.', 'There is a book on the desk.', 'Один предмет: there is'],
  ['I like play tennis.', 'I like playing tennis.', 'После like часто ставят -ing'],
  ['I live in small town.', 'I live in a small town.', 'Перед исчисляемым словом нужен артикль a'],
  ['He have a big bike.', 'He has a big bike.', 'С he/she/it используем has'],
  ['It is the most big city.', 'It is the biggest city.', 'Короткие слова: -est, не most'],
];

/** Банк вопросов для «Проверьте себя» (британский английский). */
export const QUIZ_BANK = [
  {
    q: 'Как правильно сказать «у меня есть яблоко»?',
    opts: ['I have a apple.', 'I have an apple.', 'I have apples.', 'I has an apple.'],
    ans: 1,
    exp: 'Слово apple начинается с гласного звука, поэтому нужен артикль an.',
  },
  {
    q: 'Какой глагол нужен в предложении: «She ___ football on Saturdays.»?',
    opts: ['play', 'plays', 'playing', 'are play'],
    ans: 1,
    exp: 'В Present Simple после she к глаголу добавляем окончание -s.',
  },
  {
    q: 'Выберите верный вариант множественного числа для слова box:',
    opts: ['boxs', 'boxes', 'boxies', 'box'],
    ans: 1,
    exp: 'После -x во множественном числе добавляем окончание -es: boxes.',
  },
  {
    q: 'Какое слово начинается с согласного звука, поэтому требует артикль a?',
    opts: ['hour', 'orange', 'university', 'umbrella'],
    ans: 2,
    exp: 'Слово university читается со звука [j] («ю»), поэтому ставим a university.',
  },
  {
    q: 'Как сказать правильно: «Коля не любит дождь»?',
    opts: ['Nick don’t like rain.', 'Nick doesn’t like rain.', 'Nick not likes rain.', 'Nick doesn’t likes rain.'],
    ans: 1,
    exp: 'С именем Nick (он) отрицание в Present Simple строится через doesn’t + начальная форма глагола.',
  },
  {
    q: 'Выберите верную фразу для начала выступления:',
    opts: ['I am finish my project.', 'Today I would like to present my project.', 'Thank you for my project.', 'Yesterday is my project.'],
    ans: 1,
    exp: 'Фраза «Today I would like to present my project» вежливо и грамотно открывает выступление.',
  },
  {
    q: 'Как правильно написать британский вариант слова «цвет»?',
    opts: ['color', 'colour', 'colur', 'coulor'],
    ans: 1,
    exp: 'В британском английском пишется colour и favourite.',
  },
  {
    q: 'Выберите верное множественное число для слова child:',
    opts: ['childs', 'childes', 'children', 'childrens'],
    ans: 2,
    exp: 'Child – исключение: во множественном числе будет children.',
  },
  {
    q: 'Какой предлог нужен: «I go to the library ___ Mondays.»?',
    opts: ['in', 'on', 'at', 'to'],
    ans: 1,
    exp: 'С днями недели в английском используется предлог on: on Mondays.',
  },
  {
    q: 'Выберите правильное предложение о погоде:',
    opts: ['It sunny today.', 'It is sunny today.', 'It are sunny today.', 'There sunny today.'],
    ans: 1,
    exp: 'В английском предложении обязательно нужен глагол: It is sunny today.',
  },
  {
    q: 'Как правильно сказать «на столе есть две книги»?',
    opts: ['There is two books on the desk.', 'There are two books on the desk.', 'There have two books on the desk.', 'There am two books on the desk.'],
    ans: 1,
    exp: 'Для множественного числа используем оборот There are.',
  },
  {
    q: 'Какой вариант верный для слова hour (час)?',
    opts: ['a hour', 'an hour', 'one hours', 'a hours'],
    ans: 1,
    exp: 'Буква h в слове hour не произносится, слово начинается с гласного звука, поэтому an hour.',
  },
  {
    q: 'Выберите прошедшую форму глагола go:',
    opts: ['goed', 'went', 'goes', 'gone'],
    ans: 1,
    exp: 'Go – неправильный глагол, его форма Past Simple – went.',
  },
  {
    q: 'Как правильно образовать превосходную степень от слова big?',
    opts: ['the most big', 'the bigest', 'the biggest', 'more big'],
    ans: 2,
    exp: 'В коротком слове big удваивается согласная g и добавляется -est: the biggest.',
  },
  {
    q: 'Какой фразой принято завершать выступление с проектом?',
    opts: ['Hello, everyone!', 'First of all, look here.', 'Thank you for your attention!', 'Good morning!'],
    ans: 2,
    exp: 'В конце выступления благодарят слушателей: Thank you for your attention!',
  },
  {
    q: 'Выберите верное множественное число для слова story:',
    opts: ['storys', 'stories', 'stores', 'storis'],
    ans: 1,
    exp: 'Если перед y стоит согласная, y меняется на ies: stories.',
  },
];

export const NEPRAV_MNOZH = {
  child: 'children',
  man: 'men',
  woman: 'women',
  tooth: 'teeth',
  foot: 'feet',
  mouse: 'mice',
  goose: 'geese',
  fish: 'fish',
  sheep: 'sheep',
  deer: 'deer',
  person: 'people',
  leaf: 'leaves',
  wolf: 'wolves',
  knife: 'knives',
  life: 'lives',
  box: 'boxes',
  bus: 'buses',
  tomato: 'tomatoes',
  potato: 'potatoes',
};

export const NEISCHISL = new Set([
  'water', 'milk', 'tea', 'coffee', 'juice', 'bread', 'cheese', 'rice', 'sugar', 'salt',
  'music', 'art', 'weather', 'money', 'homework', 'advice', 'information', 'nature', 'snow', 'rain',
  'football', 'tennis', 'swimming', 'chess', 'reading', 'drawing', 'cycling', 'running', 'dancing', 'singing',
]);
