// Раскраски на весь лист А4 — site/shablony/raskraski/. Запуск: node scripts/make-raskraski-a4.mjs [имена раскрасок] (нужен Edge).
// Рисунки — scripts/risunki/raskraski и scripts/risunki/mesyacy: нарисованы Grok, Dot (ChatGPT) и Gemini 20.12.2026 по нашим описаниям, просмотрены и обведены в вектор.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { chromium } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';

const OUT = 'site/shablony/raskraski/';
const PDF = '../knizhkoy-pdf/raskraski/'; // PDF лежат во втором репозитории (knizhkoy/pdf), на сайте это /pdf/raskraski/: отправить его раньше сайта
const font = readFileSync('site/fonts/PTSans-Bold.ttf').toString('base64');
const plain = readFileSync('site/fonts/PTSans-Regular.ttf').toString('base64');

// Тема: [папка страницы или '', заголовок, список [файл, название]]
export const THEMES = {
  // Серии по теме недели: по 12 разных листов, часть рисунков есть и в других разделах
  kosmos: ['Космос', [['raketa', 'Ракета'], ['start-rakety', 'Старт ракеты'], ['kosmonavt', 'Космонавт'], ['na-lune', 'Космонавт на Луне'], ['lunohod', 'Луноход'], ['kosmicheskaya-stanciya', 'Космическая станция'], ['sobaki-kosmonavty', 'Собаки-космонавты'], ['nevesomost', 'Невесомость'], ['teleskop', 'Смотрим в телескоп'], ['planety', 'Солнце и планеты'], ['inoplanetyanin', 'Инопланетянин в тарелке'], ['inoplanetyane-druzya', 'Инопланетяне-друзья']]],
  podvodnyy: ['Море', [['delfin', 'Дельфин'], ['kit', 'Кит'], ['akula', 'Акула'], ['cherepaha', 'Черепаха'], ['osminog', 'Осьминог'], ['meduzy', 'Медузы'], ['krab', 'Краб на пляже'], ['skat', 'Скат'], ['morskoy-konek', 'Морской конёк'], ['nyryalshchik', 'Подводный мир'], ['podvodnaya-lodka', 'Подводная лодка'], ['rusalochka', 'Русалочка']]],
  piraty: ['Пираты', [['pirat', 'Пират и сундук'], ['kapitan', 'Капитан у штурвала'], ['piratka', 'Пиратка с подзорной трубой'], ['yunga', 'Юнга драит палубу'], ['popugay-pirat', 'Попугай-пират'], ['obezyana-pirat', 'Обезьянка-пират'], ['kot-pirat', 'Кот-пират'], ['osminog-pirat', 'Осьминог и сундук'], ['shlyupka', 'Пираты в шлюпке'], ['ostrov-sokrovishch', 'Остров сокровищ'], ['karta-sokrovishch', 'Карта сокровищ'], ['korabl', 'Корабль']]],
  sport: ['Спорт', [['futbolist', 'Футболист'], ['hokkeist', 'Хоккеист'], ['figuristka', 'Фигуристка'], ['gimnastka', 'Гимнастка с лентой'], ['basketbolist', 'Баскетболист'], ['voleybol', 'Волейбол'], ['tennisistka', 'Теннисистка'], ['dzyudo', 'Дзюдо'], ['beg', 'Бег'], ['skeytbord', 'На скейтборде'], ['velosipedist', 'На велосипеде с собакой'], ['naezdnica', 'Девочка на лошади']]],
  zima: ['Зима', [['snegovik', 'Снеговик'], ['snezhki', 'Играем в снежки'], ['na-katke', 'На катке'], ['lyzhnik', 'На лыжах с собакой'], ['m01', 'Лепим снеговика'], ['m02', 'На санках'], ['kormushka-dlya-ptic', 'Кормим птиц'], ['snegir', 'Снегирь'], ['zimniy-les', 'Зимний лес'], ['medved-v-berloge', 'Медведь в берлоге'], ['izbushka', 'Избушка в снегу'], ['kot-u-okna', 'Кот у окна']]],
  fev23: ['23 Февраля', [['letchik', 'Лётчик'], ['pogranichnik', 'Пограничник с овчаркой'], ['parashyutist', 'Парашютист'], ['korabl-s-moryakami', 'Корабль и моряки'], ['bogatyr', 'Богатырь на коне'], ['dedushka-i-vnuk', 'Подарок дедушке'], ['tank', 'Танк'], ['moryak', 'Моряк'], ['samolet', 'Самолёт'], ['vertolet', 'Вертолёт'], ['podvodnaya-lodka', 'Подводная лодка'], ['papa-i-syn', 'Папа и сын']]],
  mart8: ['8 Марта', [['mama-i-dochka', 'Мама и дочка'], ['buket-mame', 'Букет маме'], ['zavtrak-mame', 'Завтрак для мамы'], ['babushka-i-vnuchka', 'Печём с бабушкой'], ['vosmerka', 'Восьмёрка из цветов'], ['medvezhonok-s-tyulpanom', 'Медвежонок с тюльпаном'], ['kotik-s-buketom', 'Котик с букетом'], ['devochka-vesna', 'Девочка-весна'], ['mimoza', 'Мимоза'], ['buket', 'Букет'], ['tort', 'Торт со свечками'], ['m03', 'Подснежники']]],
  maslenica: ['Масленица', [['chuchelo', 'Кукла Масленица'], ['babushka-pechet-bliny', 'Бабушка печёт блины'], ['bliny', 'Блины и самовар'], ['troyka', 'Катание на санях'], ['gorka', 'Ледяная горка'], ['horovod-maslenica', 'Хоровод на Масленицу'], ['skomoroh', 'Скоморох с балалайкой'], ['yarmarka', 'Ярмарка'], ['medved-i-bliny', 'Медведь с блинами'], ['kot-i-bliny', 'Кот и блины'], ['solnyshko', 'Весеннее солнышко'], ['m02', 'На санках']]],
  kotiki: ['Котики', [['kot-malysham', 'Котёнок для малышей'], ['kotenok', 'Котёнок с клубком'], ['kotyata', 'Котята в корзине'], ['koshka-s-kotyatami', 'Кошка с котятами'], ['koshechka-s-bantom', 'Кошечка с бантом'], ['kotik-spit', 'Котик спит'], ['kotik-v-korobke', 'Котик в коробке'], ['kotik-na-dereve', 'Котик на дереве'], ['kotik-rybolov', 'Котик-рыболов'], ['kotik-i-akvarium', 'Котик и рыбки'], ['kot-u-okna', 'Кот у окна'], ['kotik-s-buketom', 'Котик с букетом'], ['kot-v-sapogah', 'Кот в сапогах'], ['kot-korzinka', 'Кошка в корзинке'], ['kot-sharf', 'Котёнок и снежинки'], ['kot-podushka', 'Кошка на подушке'], ['kot-v-uzorah', 'Кот в узорах']]],
  eda: ['Еда, овощи и фрукты', [['ovoshchi', 'Корзина овощей'], ['frukty', 'Ваза с фруктами'], ['sladosti', 'Весёлые сладости'], ['veselaya-eda', 'Весёлая еда'], ['yabloko', 'Яблоко'], ['morkovka', 'Морковка'], ['yagody', 'Ягоды'], ['griby', 'Корзинка грибов'], ['morozhenoe', 'Мороженое'], ['tort', 'Торт со свечками'], ['korzina-fruktov', 'Корзина фруктов'], ['bliny', 'Блины и самовар']]],
  loshadi: ['Лошади', [['loshad-skachet', 'Лошадь скачет'], ['loshad-i-zherebenok', 'Лошадь и жеребёнок'], ['zherebenok', 'Жеребёнок и бабочка'], ['loshad-s-kosami', 'Лошадь с косами'], ['loshad-v-konyushne', 'Лошадь в конюшне'], ['loshad-pryzhok', 'Прыжок через барьер'], ['loshad-i-telega', 'Лошадь везёт сено'], ['loshadka-kachalka', 'Лошадка-качалка'], ['loshad', 'Лошадь'], ['poni', 'Пони с бантом'], ['naezdnica', 'Девочка на лошади'], ['troyka', 'Катание на санях']]],
  rusalki: ['Русалочки', [['rusalochka-privet', 'Русалочка машет рукой'], ['rusalochka-i-delfin', 'Русалочка и дельфин'], ['rusalochka-poet', 'Русалочка поёт'], ['rusalochka-na-konke', 'На морском коньке'], ['rusalochka-i-zhemchug', 'Русалочка и жемчуг'], ['rusalochka-chitaet', 'Русалочка и черепаха читают'], ['rusalochka-noch', 'Русалочка ночью у моря'], ['podvodnyy-zamok', 'Подводный замок'], ['rusalochka', 'Русалочка']]],
  nasekomye: ['Насекомые', [['gusenichka', 'Гусеничка'], ['babochka', 'Бабочка'], ['bozhya-korovka', 'Божья коровка'], ['kuznechik', 'Кузнечик'], ['strekoza', 'Стрекоза'], ['muravi', 'Муравьи'], ['pchela', 'Пчела'], ['pchely-i-uley', 'Пчёлы и улей'], ['zhuk-olen', 'Жук-олень'], ['prevrashchenie-babochki', 'Как появляется бабочка'], ['pauchok', 'Паучок на паутине'], ['ulitka', 'Улитка под грибом']]],
  doma: ['Дома', [['dom-prostoy', 'Простой домик'], ['domik', 'Домик'], ['dom-derevenskiy', 'Деревенский дом'], ['dom-gorodskoy', 'Городской дом и площадка'], ['dom-vnutri', 'Дом внутри'], ['dom-na-dereve', 'Домик на дереве'], ['dom-zimoy', 'Дом зимой'], ['dom-mayak', 'Маяк на скале'], ['dom-terem', 'Сказочный терем'], ['teremok', 'Теремок'], ['izbushka', 'Избушка в снегу'], ['zamok', 'Замок на облаке']]],
  rossiya: ['Россия', [['rossiya-matryoshka', 'Матрёшка'], ['rossiya-flag', 'Дети с флагом России'], ['rossiya-troyka', 'Русская тройка'], ['rossiya-samovar', 'Самовар'], ['rossiya-izba', 'Деревенская изба'], ['rossiya-beryozy', 'Берёзы'], ['rossiya-medved', 'Медведь в лесу'], ['rossiya-baykal', 'Озеро Байкал'], ['rossiya-kamchatka', 'Вулканы Камчатки'], ['rossiya-horovod', 'Хоровод'], ['rossiya-igrushki', 'Народные игрушки'], ['rossiya-poezd', 'Поезд через всю страну']]],
  kukly: ['Куклы', [['kukla-tryapichnaya', 'Тряпичная кукла'], ['kukla-doktor', 'Кукла-доктор'], ['kukla-zimoy', 'Кукла с санками'], ['kukla-na-polke', 'Кукла на полке'], ['kukla-pups', 'Пупс в колыбели'], ['kukla-chaepitie', 'Куклы пьют чай'], ['kukla-letom', 'Кукла в саду'], ['kukla-princessa', 'Кукла-принцесса и пони'], ['kukla-balerina', 'Балерина на шкатулке'], ['kukla-v-sarafane', 'Кукла в сарафане'], ['kukla-dom-bolshoy', 'Кукольный дом'], ['kukla-dom', 'Кукольный дом с крыльцом']]],
  kapibara: ['Капибара', [['kapibara-prostaya', 'Капибара и цветок'], ['kapibara-vanna', 'Капибара в тёплом источнике'], ['kapibara-utyata', 'Капибара катает утят'], ['kapibara-semya', 'Семья капибар'], ['kapibara-den-rozhdeniya', 'День рождения капибары'], ['kapibara-zima', 'Капибара и снеговик'], ['kapibara-knizhka', 'Капибара читает книгу'], ['kapibara-piknik', 'Капибара на пикнике'], ['kapibara-kosmos', 'Капибара в космосе'], ['kapibara-povar', 'Капибара печёт блины'], ['kapibara-cvety', 'Капибара в венке'], ['kapibara-son', 'Капибара спит на облаке']]],
  skvishi: ['Сквиши', [['skvish-prostoy', 'Мишка-сквиш'], ['skvish-avokado', 'Авокадо-сквиш'], ['skvish-ponchik', 'Пончик-сквиш'], ['skvish-morozhenoe', 'Мороженое-сквиш'], ['skvish-kotik', 'Котик-сквиш'], ['skvish-arbuz', 'Арбуз-сквиш'], ['skvish-tost', 'Тост-сквиш с маслом'], ['skvish-grib', 'Грибок-сквиш'], ['skvish-oblako', 'Облачко-сквиш с радугой'], ['skvish-napitok', 'Молочный чай-сквиш'], ['skvish-zayka', 'Зайка-сквиш'], ['skvish-nabor', 'Полка со сквишами']]],
  mama: ['Мама', [['mama-prostaya', 'Мама улыбается'], ['mama-malysh', 'Мама и малыш'], ['mama-pechenye', 'Мама и дочка пекут печенье'], ['mama-velosiped', 'Мама и сын на велосипедах'], ['mama-skazka', 'Мама читает сказку'], ['mama-buket', 'Букет тюльпанов для мамы'], ['mama-obnimaet', 'Мама обнимает дочку'], ['mama-portret', 'Портрет мамы в цветах'], ['mama-sad', 'Мама и дети в саду'], ['mama-zima', 'Мама и дочка на санках'], ['mama-medvedica', 'Медведица и медвежонок'], ['mama-rabota', 'Мама работает дома']]],
  fei: ['Феи', [['feya-prostaya', 'Простая фея'], ['feya', 'Фея с палочкой'], ['feya-v-tyulpane', 'Фея спит в тюльпане'], ['feya-na-babochke', 'Фея на бабочке'], ['feya-s-fonarikom', 'Фея и светлячки'], ['feya-domik-grib', 'Домик феи'], ['feya-sredi-cvetov', 'Фея среди цветов'], ['feya-zimnyaya', 'Зимняя фея'], ['fei-pyut-chay', 'Феи пьют чай'], ['feya-i-edinorozhek', 'Фея и единорожек']]],
  derevya: ['Деревья', [['derevo-prostoe', 'Простое дерево'], ['yablonya', 'Яблоня'], ['dub', 'Дуб и кабанчик'], ['bereza', 'Берёза со скворечником'], ['ryabina', 'Рябина и снегири'], ['klen', 'Клён осенью'], ['el-v-lesu', 'Ель и белка'], ['iva', 'Ива у пруда'], ['dom-na-dereve', 'Дом на дереве'], ['zimniy-les', 'Зимний лес']]],
  poezda: ['Поезда', [['parovozik-so-zveryatami', 'Паровозик со зверятами'], ['poezd-na-mostu', 'Поезд на мосту'], ['parovoz', 'Паровоз'], ['skorostnoy-poezd', 'Скоростной поезд'], ['gruzovoy-poezd', 'Товарный поезд'], ['vokzal', 'На вокзале']]],
  samolety: ['Самолёты', [['samoletik-s-mishkoy', 'Мишка-лётчик'], ['samolet-nad-gorami', 'Самолёт над горами'], ['aeroport', 'В аэропорту'], ['gidrosamolet', 'Гидросамолёт на озере'], ['samolet', 'Самолёт'], ['samolety-parad', 'Самолёты на параде'], ['vertolet', 'Вертолёт'], ['letchik', 'Лётчик'], ['parashyutist', 'Парашютист']]],
  denrozhdeniya: ['День рождения', [['dr-tort', 'Праздничный торт'], ['dr-medvezhonok', 'Медвежонок с шарами'], ['dr-zaychik', 'Зайчик с кексом'], ['dr-prazdnik', 'Задуваем свечи'], ['dr-podarki', 'Гора подарков'], ['dr-kloun', 'Клоун жонглирует'], ['edinorog-den-rozhdeniya', 'День рождения единорога'], ['tort', 'Торт со свечками'], ['sladosti', 'Весёлые сладости'], ['morozhenoe', 'Мороженое']]],
  roboty: ['Роботы', [['robot-prostoy', 'Простой робот'], ['robot-s-cvetkom', 'Робот с цветком'], ['robot-sobaka', 'Робот-собака'], ['robot-kosmonavt', 'Робот на другой планете'], ['robot-povar', 'Робот-повар'], ['robot-v-masterskoy', 'Собираем робота'], ['robot-sadovnik', 'Робот-садовник'], ['robot-dinozavr', 'Робот-динозавр'], ['robot-futbol', 'Роботы играют в футбол'], ['robot-chitaet', 'Робот читает книгу'], ['robot', 'Робот']]],
  edinorogi: ['Единороги', [['edinorog-na-raduge', 'Единорог на радуге'], ['edinorog-v-venke', 'Единорог в венке'], ['edinorog-spit', 'Единорог спит на облаке'], ['edinorog-mama-i-malysh', 'Мама-единорог и малыш'], ['edinorog-den-rozhdeniya', 'День рождения единорога'], ['edinorog-nad-zamkom', 'Крылатый единорог'], ['devochka-i-edinorog', 'Девочка и единорог'], ['edinorog-i-morozhenoe', 'Единорог и мороженое'], ['edinorog-na-karuseli', 'Единорог на карусели'], ['edinorog-zimoy', 'Единорог зимой'], ['edinorog', 'Единорог'], ['princessa-i-edinorog', 'Принцесса и единорог']]],
  sobaki: ['Собаки', [['korgi', 'Корги'], ['shchenok', 'Щенок'], ['shchenki-v-korzine', 'Щенки в корзине'], ['sobaka-u-budki', 'Пёс у будки'], ['taksa', 'Такса в свитере'], ['haski', 'Хаски'], ['dalmatinec', 'Далматинец'], ['pudel', 'Пудель'], ['labrador-na-reke', 'Лабрадор у реки'], ['shchenok-s-myachikom', 'Щенок с мячиком'], ['velosipedist', 'На велосипеде с собакой'], ['sobaki-kosmonavty', 'Собаки-космонавты']]],
  princessy: ['Принцессы', [['princessa', 'Принцесса'], ['princessa-i-edinorog', 'Принцесса и единорог'], ['princessa-na-balu', 'На балу'], ['princessa-na-trone', 'Принцесса на троне'], ['kareta', 'Карета из тыквы'], ['princessa-v-sadu', 'Принцесса в саду'], ['princessa-s-kotenkom', 'Принцесса с котёнком'], ['princessa-i-drakon', 'Чай с дракончиком'], ['princessa-na-goroshine', 'Принцесса на горошине'], ['carevna-lyagushka', 'Царевна-лягушка'], ['carevna-i-lebed', 'Царевна и лебедь'], ['zamok', 'Замок на облаке']]],
  cvetochki: ['Цветы', [['romashki', 'Ромашки'], ['roza', 'Роза'], ['tyulpany', 'Тюльпаны'], ['podsolnuh', 'Подсолнух'], ['maki', 'Маки'], ['oduvanchiki', 'Одуванчики'], ['kolokolchiki', 'Колокольчики'], ['landyshi', 'Ландыши'], ['kuvshinka', 'Кувшинка'], ['mimoza', 'Мимоза'], ['m03', 'Подснежники'], ['buket', 'Букет']]],
  pasha: ['Пасха', [['kulich', 'Кулич и яйца'], ['pasha-korzinka', 'Корзинка с яйцами'], ['pasha-yayco', 'Яйцо с узором'], ['pasha-cyplenok', 'Цыплёнок'], ['pasha-zaychik', 'Зайчик с корзинкой'], ['pasha-kurochka', 'Курочка и яйца'], ['pasha-raspisyvaem', 'Расписываем яйца'], ['pasha-verba', 'Верба на окне'], ['pasha-babushka', 'С бабушкой и куличом'], ['pasha-hram', 'Храм весной'], ['pasha-katanie', 'Катаем яйца'], ['kurica', 'Курица и цыплята']]],
  may9: ['9 Мая', [['golub-i-salyut', 'Голубь и салют'], ['veteran-i-vnuchka', 'Цветы ветерану'], ['vechnyy-ogon', 'Вечный огонь'], ['parad', 'Парад'], ['samolety-parad', 'Самолёты на параде'], ['salyut-nad-gorodom', 'Салют над городом'], ['deti-s-sharikami', 'Дети на празднике'], ['tank-pamyatnik', 'Танк-памятник'], ['gvozdiki', 'Гвоздики и лента'], ['pismo-s-fronta', 'Письмо с фронта'], ['tank', 'Танк'], ['moryak', 'Моряк']]],
  vesna: ['Весна', [['m03', 'Подснежники'], ['korabliki-v-ruche', 'Кораблики в ручье'], ['medvezhonok-prosnulsya', 'Медвежонок проснулся'], ['ptency', 'Птенцы в гнезде'], ['m04', 'Скворцы'], ['sazhaem-cvety', 'Сажаем цветы'], ['pod-zontikom', 'Под зонтиком'], ['kotenok-i-cvety', 'Котёнок и первые цветы'], ['devochka-vesna', 'Девочка-весна'], ['solnyshko', 'Весеннее солнышко'], ['m05', 'Яблоня цветёт'], ['tyulpany', 'Тюльпаны']]],
  lesnye: ['Лесные звери', [['ezhik', 'Ёжик с яблоком'], ['lisa', 'Лиса спит'], ['medved', 'Медведь и мёд'], ['zayac', 'Заяц на грядке'], ['belka', 'Белка с желудями'], ['sova', 'Сова'], ['volk', 'Волк']]],
  ferma: ['На ферме', [['korova', 'Корова'], ['porosenok', 'Поросёнок'], ['kurica', 'Курица и цыплята'], ['petuh', 'Петух'], ['loshad', 'Лошадка'], ['koza', 'Коза']]],
  pitomcy: ['Домашние питомцы', [['kotenok', 'Котёнок с клубком'], ['kotyata', 'Котята в корзине'], ['homyak', 'Хомяк'], ['popugay', 'Попугай'], ['akvarium', 'Аквариум'], ['shchenok', 'Щенок с косточкой']]],
  dikie: ['Звери дальних стран', [['lev', 'Лев'], ['slon', 'Слон'], ['zhiraf', 'Жираф'], ['krokodil', 'Крокодил'], ['obezyana', 'Обезьянка'], ['zebra', 'Зебра'], ['tigr', 'Тигр'], ['tigrenok', 'Тигрёнок и бабочка'], ['panda', 'Панда'], ['begemot', 'Бегемот'], ['nosorog', 'Носорог'], ['kenguru', 'Кенгуру с малышом'], ['koala', 'Коала'], ['verblyud', 'Верблюд']]],
  more: ['Морские животные', [['delfin', 'Дельфин'], ['kit', 'Кит'], ['cherepaha', 'Черепаха'], ['morskoy-konek', 'Морской конёк'], ['osminog', 'Осьминог'], ['akula', 'Акула'], ['krab', 'Краб на пляже'], ['meduzy', 'Медузы'], ['skat', 'Скат']]],
  dinozavry: ['Динозавры', [['tirannozavr', 'Тираннозавр'], ['triceratops', 'Трицератопс'], ['brahiozavr', 'Брахиозавр'], ['stegozavr', 'Стегозавр и вулкан'], ['pterodaktil', 'Птеранодон'], ['dinozavrik', 'Динозаврик в яйце'], ['ankilozavr', 'Анкилозавр'], ['spinozavr', 'Спинозавр'], ['parazavrolof', 'Паразауролоф'], ['diplodok', 'Диплодок с малышом'], ['velociraptor', 'Велоцираптор'], ['pleziozavr', 'Плезиозавр']]],
  mashiny: ['Машины и техника', [['pozharnaya-mashina', 'Пожарная машина'], ['policeyskaya-mashina', 'Полицейская машина'], ['gonochnaya-mashina', 'Гоночная машина'], ['ekskavator', 'Экскаватор'], ['traktor', 'Трактор'], ['parovoz', 'Паровоз'], ['samolet', 'Самолёт'], ['vertolet', 'Вертолёт'], ['korabl', 'Корабль'], ['raketa', 'Ракета'], ['skorostnoy-poezd', 'Скоростной поезд'], ['samosval', 'Самосвал'], ['betonomeshalka', 'Бетономешалка'], ['musorovoz', 'Мусоровоз'], ['kran', 'Подъёмный кран'], ['motocikl', 'Мотоцикл'], ['podvodnaya-lodka', 'Подводная лодка'], ['tank', 'Танк'], ['robot', 'Робот']]],
  skazki: ['Сказки', [['kolobok', 'Колобок'], ['repka', 'Репка'], ['teremok', 'Теремок'], ['kurochka-ryaba', 'Курочка Ряба'], ['tri-medvedya', 'Три медведя'], ['volk-i-kozlyata', 'Волк и козлята'], ['skazka-tri-porosenka', 'Три поросёнка'], ['skazka-krasnaya-shapochka', 'Красная Шапочка'], ['skazka-gusi-lebedi', 'Гуси-лебеди'], ['skazka-baba-yaga', 'Баба-яга'], ['skazka-ivan-i-volk', 'Иван-царевич и серый волк'], ['skazka-zhar-ptica', 'Жар-птица'], ['carevna-lyagushka', 'Царевна-лягушка'], ['kot-v-sapogah', 'Кот в сапогах'], ['princessa-na-goroshine', 'Принцесса на горошине'], ['vorona-i-lisica', 'Ворона и лисица']]],
  pushkin: ['Сказки Пушкина', [['skazka-zolotaya-rybka', 'Старик и золотая рыбка'], ['pushkin-kot-uchenyy', 'Кот учёный'], ['skazka-belka-i-oreshki', 'Белка грызёт орешки'], ['pushkin-carevna-i-yabloko', 'Царевна и наливное яблочко'], ['pushkin-zolotoy-petushok', 'Золотой петушок'], ['pushkin-bogatyri', 'Тридцать три богатыря'], ['carevna-i-lebed', 'Царевна и лебедь']]],
  volshebstvo: ['Волшебство', [['princessa', 'Принцесса'], ['edinorog', 'Единорог'], ['drakon', 'Дракончик'], ['rycar', 'Рыцарь'], ['rusalochka', 'Русалочка'], ['feya', 'Фея'], ['feya-sredi-cvetov', 'Фея среди цветов'], ['gnomik', 'Гномик с фонариком'], ['drakon-i-knigi', 'Дракон стережёт книги'], ['zamok', 'Замок на облаке'], ['poni', 'Пони с бантом']]],
  professii: ['Профессии', [['prof-prodavec', 'Продавец'], ['prof-voditel', 'Водитель автобуса'], ['povar', 'Повар'], ['vrach', 'Врач и мишка'], ['pozharnyy', 'Пожарный'], ['prof-policeyskiy', 'Регулировщик'], ['prof-pochtalon', 'Почтальон'], ['prof-dvornik', 'Дворник'], ['prof-parikmaher', 'Парикмахер'], ['prof-vospitatel', 'Воспитатель'], ['prof-veterinar', 'Ветеринар'], ['uchitel', 'Учительница'], ['stroitel', 'Строитель'], ['prof-fermer', 'Фермер'], ['prof-shveya', 'Швея'], ['prof-letchik', 'Лётчик'], ['moryak', 'Моряк'], ['kosmonavt', 'Космонавт'], ['prof-hudozhnik', 'Художник'], ['balerina', 'Балерина'], ['futbolist', 'Футболист']]],
  lyudi: ['Человек: для малышей', [['lyudi-malchik', 'Мальчик'], ['lyudi-devochka', 'Девочка'], ['lyudi-lico', 'Лицо'], ['lyudi-zima', 'Ребёнок в куртке']]],
  semya: ['Семья', [['semya-papa-chitaet', 'Папа читает дочке'], ['semya-babushka', 'Бабушка и внук на прогулке'], ['semya-chay', 'Семья пьёт чай'], ['semya-brat-sestra', 'Брат и сестра'], ['mama-i-dochka', 'Мама и дочка'], ['papa-i-syn', 'Папа и сын'], ['babushka-i-vnuchka', 'Печём печенье с бабушкой'], ['dedushka-i-vnuk', 'Подарок дедушке']]],
  novyygod: ['Новый год', [['ng-ded-moroz', 'Дед Мороз в лесу'], ['ng-kozochka', 'Новогодняя козочка'], ['ng-naryazhaem-elku', 'Наряжаем ёлку'], ['ng-podarok', 'Подарок от Деда Мороза'], ['ng-kotenok-i-shchenok', 'Котёнок и щенок у ёлки'], ['ng-elochka-na-sankah', 'Ёлочка на санках'], ['ng-igrushki', 'Ёлочные игрушки'], ['ng-pryanichnyy-domik', 'Пряничный домик'], ['ded-moroz', 'Дед Мороз'], ['snegurochka', 'Снегурочка'], ['elka', 'Ёлка'], ['horovod', 'Хоровод']]],
  prazdniki: ['Праздники', [['buket-mame', 'Букет маме'], ['mimoza', 'Мимоза'], ['papa-i-syn', 'Папа и сын'], ['bliny', 'Блины и самовар'], ['kulich', 'Кулич и яйца'], ['golub-i-salyut', 'Голубь и салют'], ['pervoklassnica', 'Первоклассница'], ['tort', 'Торт со свечками']]],
  zimptitsy: ['Зимующие птицы', [['snegir', 'Снегирь'], ['sinica', 'Синица'], ['vorobey', 'Воробей'], ['vorona', 'Ворона'], ['soroka', 'Сорока'], ['golub', 'Голубь'], ['dyatel', 'Дятел'], ['klyost', 'Клёст'], ['sviristel', 'Свиристель'], ['sova', 'Сова'], ['kormushka-dlya-ptic', 'Кормим птиц']]],
  pticy: ['Птицы', [['lastochka', 'Ласточка у гнезда'], ['skvorets', 'Скворец у скворечника'], ['aist', 'Аист в гнезде'], ['lebed', 'Лебеди'], ['pavlin', 'Павлин'], ['popugay', 'Попугай'], ['ptency', 'Птенцы в гнезде'], ['petuh', 'Петушок'], ['kurica', 'Курица с цыплятами'], ['pingvin', 'Пингвин с птенцом']]],
  sever: ['Животные севера и юга', [['pingvin', 'Пингвин с птенцом'], ['belyy-medved', 'Белая медведица'], ['tyulen', 'Тюлень'], ['olen', 'Северный олень']]],
  malysham: ['Малышам 2–3 лет', [['myach', 'Мяч'], ['mishka', 'Мишка'], ['utenok', 'Утёнок'], ['domik', 'Домик'], ['mashinka', 'Машинка'], ['morozhenoe', 'Мороженое']]],
  starshim: ['Детям 5–7 лет', [['na-lune', 'Космонавт на Луне'], ['inoplanetyanin', 'Инопланетянин в тарелке'], ['pirat', 'Пират и сундук'], ['nyryalshchik', 'Подводный мир'], ['hokkeist', 'Хоккеист'], ['figuristka', 'Фигуристка'], ['gimnastka', 'Гимнастка с лентой'], ['naezdnica', 'Девочка на лошади'], ['velosipedist', 'На велосипеде с собакой'], ['chaepitie', 'Чаепитие с мишкой'], ['vorona-i-lisica', 'Ворона и лисица'], ['kot-v-sapogah', 'Кот в сапогах']]],
  cvety: ['Цветы и букашки', [['babochka', 'Бабочка'], ['buket', 'Букет'], ['bozhya-korovka', 'Божья коровка'], ['ulitka', 'Улитка под грибом'], ['pchela', 'Пчела'], ['korzina-fruktov', 'Корзина фруктов']]],
  goda: ['Времена года', [['m01', 'Январь: лепим снеговика'], ['m02', 'Февраль: на санках'], ['m03', 'Март: подснежники'], ['m04', 'Апрель: скворцы'], ['m05', 'Май: яблоня цветёт'], ['m06', 'Июнь: воздушный змей'], ['m07', 'Июль: на море'], ['m08', 'Август: урожай'], ['m09', 'Сентябрь: в школу'], ['m10', 'Октябрь: дождик'], ['m11', 'Ноябрь: кормушка'], ['m12', 'Декабрь: ёлка']]],
  dedmoroz: ['Дед Мороз и Снегурочка', [['ng-ded-prostoy', 'Дед Мороз для малышей'], ['ded-moroz', 'Дед Мороз'], ['ng-ded-moroz', 'Дед Мороз в лесу'], ['ng-ded-sani', 'Дед Мороз едет в санях'], ['ng-ded-pisma', 'Дед Мороз читает письма'], ['ng-ded-i-snegurochka', 'Дед Мороз и Снегурочка'], ['ng-podarok', 'Подарок от Деда Мороза'], ['snegurochka', 'Снегурочка'], ['snegurochka-lesnaya', 'Снегурочка в лесу'], ['snegurochka-elka', 'Снегурочка у ёлки'], ['snegurochka-sani', 'Снегурочка на санях'], ['snegurochka-zveri', 'Снегурочка и зверята']]],
  elka: ['Ёлка и ёлочные игрушки', [['elka', 'Ёлка'], ['ng-elka-pustaya', 'Наряди ёлку сам'], ['ng-naryazhaem-elku', 'Наряжаем ёлку'], ['ng-elka-i-zveri', 'Ёлка в лесу'], ['ng-belka-i-shar', 'Белочка вешает шарик'], ['ng-kotik-i-shar', 'Котик и ёлочный шар'], ['ng-elochka-na-sankah', 'Ёлочка на санках'], ['ng-kotenok-i-shchenok', 'Котёнок и щенок у ёлки'], ['horovod', 'Хоровод'], ['ng-igrushki', 'Ёлочные игрушки'], ['ng-shar-zvezdy', 'Шар со звёздами'], ['ng-shar-serdechki', 'Шар с сердечками'], ['ng-shar-snezhinki', 'Шар со снежинками'], ['ng-shar-elochki', 'Шар с ёлочками'], ['ng-shchenok-v-podarke', 'Щенок в подарке'], ['m12', 'Декабрь: ёлка']]],
  kozochki: ['Коза и овечка, символ 2027 года', [['koza-ognennaya', 'Огненная коза'], ['ng-koza-prostaya', 'Козочка для малышей'], ['kozlik-s-podarkom', 'Козлик в шапке'], ['ng-kozochka', 'Новогодняя козочка'], ['koza-s-kolokolchikom', 'Козочка с колокольчиком'], ['ng-koza-s-podarkom', 'Козочка несёт подарок'], ['ng-kozlyata-na-sankah', 'Козлята на санках'], ['ng-kozlyata-pyut-chay', 'Козье семейство у ёлки'], ['koza-mordochka', 'Мордочка козы'], ['koza', 'Коза'], ['koza-s-rogami', 'Коза с большими рогами'], ['ovechka', 'Овечка с бантом'], ['barashek', 'Барашек в шарфе'], ['ovechka-mordochka', 'Мордочка овечки'], ['volk-i-kozlyata', 'Волк и козлята']]],
  snegoviki: ['Снеговик', [['ng-snegovik-prostoy', 'Снеговик для малышей'], ['snegovik', 'Снеговик с метлой'], ['ng-snegovik-zaychiki', 'Снеговик и зайчики'], ['ng-snegovik-semya', 'Семья снеговиков'], ['ng-snegovik-lyzhi', 'Снеговик на лыжах'], ['m01', 'Лепим снеговика']]],
  igrushki: ['Игрушки', [['myach', 'Мяч'], ['mishka', 'Мишка'], ['mashinka', 'Машинка'], ['igr-mishka', 'Мишка, пирамидка и кубики'], ['igr-kukla', 'Кукла и коляска'], ['igr-polka', 'Полка с игрушками'], ['igr-yula', 'Юла, матрёшка и лошадка'], ['loshadka-kachalka', 'Лошадка-качалка'], ['yula', 'Юла'], ['robot-prostoy', 'Простой робот']]],
  sodezhdoy: ['С одеждой для вырезания', [['kukla-kot-1', 'Кошечка с одеждой'], ['kukla-kot-2', 'Котёнок с одеждой'], ['kukla-utenok', 'Утёнок с одеждой'], ['kukla-zayka', 'Зайка с одеждой'], ['kukla-mishka', 'Мишка с одеждой'], ['kukla-korgi', 'Корги с одеждой'], ['kukla-kapibara', 'Капибара с одеждой'], ['kukla-devochka', 'Девочка с одеждой']]],
  anime: ['Аниме', [['anime-shkolnica', 'Девочка с котёнком'], ['anime-dozhd', 'Под зонтиком'], ['anime-snezhinki', 'Ловит снежинки'], ['anime-volshebnica', 'Волшебница'], ['anime-portret', 'Портрет с цветами'], ['anime-krolik', 'Девочка и кролик'], ['anime-skeyt', 'Мальчик со скейтом'], ['anime-sobaka', 'Мальчик и собака'], ['anime-izobretatel', 'Изобретатель и робот'], ['anime-chibi-kot', 'Чиби: котик с бантиком'], ['anime-chibi-chay', 'Чиби: зверята пьют чай'], ['anime-chibi-povar', 'Чиби: котик-повар']]],
  odezhda: ['Одежда', [['odezhda-futbolka', 'Футболка и шорты'], ['odezhda-sarafan', 'Сарафан и панамка'], ['odezhda-kombinezon', 'Комбинезон и кепка'], ['odezhda-sapogi', 'Сапожки и зонтик'], ['odezhda-pizhama', 'Пижама и тапочки'], ['odezhda-kurtka', 'Куртка, шапка и варежки'], ['odezhda-plate', 'Нарядное платье'], ['odezhda-sviter', 'Свитер и шарф'], ['odezhda-devochka', 'Девочка в платье'], ['odezhda-malchik', 'Мальчик в костюме'], ['odezhda-progulka', 'Зимняя прогулка'], ['odezhda-shkaf', 'Шкаф с одеждой']]],
  traktory: ['Тракторы', [['traktor-prostoy', 'Трактор для малышей'], ['traktor', 'Трактор'], ['traktor-s-senom', 'Трактор везёт сено'], ['traktor-zimoy', 'Трактор чистит снег'], ['traktor-pashet', 'Трактор пашет поле'], ['traktor-na-ferme', 'Трактор на ферме'], ['kombayn', 'Комбайн'], ['ekskavator', 'Экскаватор']]],
  mandaly: ['Мандалы', [['mandala-romashka', 'Мандала-ромашка'], ['mandala-solnce', 'Мандала-солнце'], ['mandala-serdechki', 'Мандала с сердечками'], ['mandala-snezhnaya', 'Мандала-снежинка'], ['mandala-cvetok', 'Большой цветок'], ['mandala-pavlin', 'Павлиньи перья'], ['mandala-zvezda', 'Мандала-звезда'], ['mandala-kruzhevo', 'Кружево'], ['mandala-listya', 'Мандала из листьев'], ['mandala-georgin', 'Георгин'], ['mandala-vitrazh', 'Витраж'], ['mandala-vostochnaya', 'Восточный узор'], ['mandala', 'Мандала']]],
  uzory: ['Антистресс', [['antistress-lisa', 'Спящая лиса'], ['antistress-olen', 'Олень с цветущими рогами'], ['antistress-pavlin', 'Узорный павлин'], ['antistress-cherepaha', 'Морская черепаха'], ['antistress-chashka', 'Чашка чая'], ['antistress-piony', 'Пионы в вазе'], ['antistress-vozdushnyy-shar', 'Воздушный шар'], ['antistress-gorod', 'Старый город'], ['kot-v-uzorah', 'Кот в узорах'], ['sova-v-uzorah', 'Сова в узорах'], ['slon-v-uzorah', 'Слон в узорах'], ['rybka-v-uzorah', 'Рыбка в узорах'], ['mandala', 'Мандала'], ['zimnyaya-derevnya', 'Зимняя деревня']]],
};
// Подборки из рисунков выше: по возрасту и «для кого». Названия берутся из тем
const name = new Map(Object.values(THEMES).flatMap(([, list]) => list));
const pick = (s) => s.split(' ').map((n) => {
  if (!name.has(n)) throw new Error('нет рисунка: ' + n);
  return [n, name.get(n)];
});
THEMES.starshim[1].push(...pick('planety lunohod teleskop shlyupka kot-pirat snezhki na-katke lyzhnik meduzy akula skeytbord parazavrolof'));
THEMES.goda34 = ['Детям 3–4 лет', pick('kotenok shchenok homyak medved lev kit pingvin osminog snegir bozhya-korovka snegovik korzina-fruktov robot samosval musorovoz betonomeshalka podvodnaya-lodka zamok')];
THEMES.goda45 = ['Детям 4–5 лет', pick('lisa zayac belka sova petuh kurica korova porosenok slon zhiraf obezyana delfin cherepaha dinozavrik triceratops tirannozavr pozharnaya-mashina traktor parovoz raketa babochka edinorog kolobok teremok')];
THEMES.goda67 = ['Детям 6–7 лет', pick('robot-s-cvetkom robot-kosmonavt robot-sobaka robot-sadovnik dom-na-dereve dom-terem dom-mayak rusalochka-i-delfin loshad-pryzhok loshad-skachet dalmatinec haski dr-medvezhonok dr-podarki edinorog-na-raduge spinozavr brahiozavr poezd-na-mostu samolet-nad-gorami samoletik-s-mishkoy koshka-s-kotyatami princessa-s-kotenkom sobaki-kosmonavty skazka-tri-porosenka')];
THEMES.goda78 = ['Детям 7–8 лет', [['zimniy-gorodok', 'Зимний городок'], ['sobachya-upryazhka', 'Собачья упряжка'], ['zatonuvshiy-korabl', 'Затонувший корабль'], ['vozdushnyy-shar-i-zamok', 'Воздушный шар над замком'], ...pick('popugay-pirat kapitan yunga osminog-pirat karta-sokrovishch ostrov-sokrovishch kosmicheskaya-stanciya nevesomost start-rakety ankilozavr diplodok velociraptor medved-v-berloge izbushka kot-u-okna kormushka-dlya-ptic vorona-i-lisica kot-v-sapogah nyryalshchik velosipedist basketbolist tennisistka morskoy-konek zebra')]];
THEMES.goda89 = ['Детям 8–9 лет', [['park-attrakcionov', 'Парк аттракционов'], ['cherdak', 'Комната на чердаке'], ['dzhungli', 'Тигр в джунглях'], ['russkiy-gorod', 'Ярмарка в старинном городе'], ...THEMES.goda78[1].slice(0, 4), ...pick('kosmicheskaya-stanciya velociraptor zimnyaya-derevnya antistress-gorod antistress-vozdushnyy-shar antistress-cherepaha kot-v-uzorah sova-v-uzorah mandala-kruzhevo mandala-vitrazh')]];
THEMES.goda10d = ['Девочкам 10 лет', [['l10-devochka', 'Девочка в цветах'], ['l10-koshka', 'Кошка на подоконнике'], ['l10-loshad', 'Лошадь в венке'], ['l10-komnata', 'Уютная комната'], ['l10-skechbuk', 'Девочка рисует'], ['l10-roliki', 'На роликах в парке'], ...pick('kot-v-uzorah mandala-kruzhevo')]];
THEMES.goda10m = ['Мальчикам 10 лет', [['l10-gonka', 'Гоночная машина'], ['l10-robot', 'Робот-изобретатель'], ['l10-kosmos', 'Астронавт у планеты'], ['l10-skeyt', 'Скейт-парк'], ['l10-volk', 'Волк и луна'], ['l10-futbol', 'Футболист'], ...pick('kosmicheskaya-stanciya velociraptor')]];
THEMES.medvedi = ['Медведи', [['medv-malysham', 'Медвежонок для малышей'], ...pick('mishka igr-mishka dr-medvezhonok medvezhonok-s-tyulpanom medvezhonok-prosnulsya medved'), ['medv-sanki', 'Медвежонок на санках'], ['medv-medvedica', 'Медведица и медвежата'], ['medv-rybalka', 'Медведь ловит рыбу'], ...pick('medved-v-berloge medved-i-bliny belyy-medved panda'), ['koala', 'Коала — для сравнения, не медведь'], ...pick('tri-medvedya samoletik-s-mishkoy')]];
THEMES.lisy = ['Лисы', [['lisa-malysham', 'Лисёнок для малышей'], ...pick('lisa'), ['lisa-zima', 'Лиса в зимнем лесу'], ['lisa-myshkuet', 'Лиса мышкует'], ['lisa-lisyata', 'Лиса и лисята'], ['lisa-zayushkina', 'Заюшкина избушка'], ...pick('vorona-i-lisica'), ['antistress-lisa', 'Спящая лиса в узорах']]];
THEMES.volki = ['Волки', [['volk-malysham', 'Волчонок для малышей'], ...pick('volk'), ['volk-opushka', 'Волк на опушке'], ['volk-volchata', 'Волчица и волчата'], ['l10-volk', 'Волк и луна'], ...pick('volk-i-kozlyata skazka-ivan-i-volk')]];
THEMES.rozhdestvo = ['Рождество', [['rozh-angel', 'Ангел со звездой'], ['rozh-vertep', 'Рождественский вертеп'], ['rozh-kolyadki', 'Колядки'], ['rozh-svecha', 'Фонарик на окне'], ['rozh-pryaniki', 'Пряничный домик'], ['rozh-venok', 'Венок Адвента'], ['rozh-dikanka', 'Ночь перед Рождеством (по Гоголю)'], ['rozh-vakula', 'Сапожки в подарок']]];
THEMES.drakony = ['Драконы', [['drakon', 'Дракончик'], ['princessa-i-drakon', 'Чай с дракончиком'], ['drakon-yaico', 'Дракончик из яйца'], ['drakon-gory', 'Дракон над горами'], ['drakon-mama', 'Мама-дракониха'], ['drakon-i-knigi', 'Дракон стережёт книги'], ['drakon-vostochnyy', 'Восточный дракон']]];
THEMES.babochki = ['Бабочки', [['babochka', 'Бабочка'], ['babochka-malysham', 'Бабочка на ромашке'], ['babochki-sachok', 'Девочка с сачком'], ['babochki-klumba', 'Бабочки над клумбой'], ['prevrashchenie-babochki', 'Как появляется бабочка'], ['feya-na-babochke', 'Фея на бабочке'], ['babochka-mandala', 'Бабочка-мандала']]];
THEMES.zaycy = ['Зайцы', [['zayac-malysham', 'Зайчик с морковкой'], ['zayac', 'Заяц на грядке'], ['dr-zaychik', 'Зайчик с кексом'], ['pasha-zaychik', 'Зайчик с корзинкой'], ['zayac-lug', 'Заяц на лугу'], ['zayac-zima', 'Белый заяц зимой'], ['zayac-zayata', 'Зайчиха и зайчата'], ['ng-snegovik-zaychiki', 'Снеговик и зайчики'], ['lisa-zayushkina', 'Заюшкина избушка'], ['kukla-zayka', 'Зайка с одеждой']]];
THEMES.frukty = ['Фрукты и ягоды', [['frukt-grusha', 'Груша и яблоко'], ['frukt-banan', 'Бананы и ананас'], ['frukt-yagody', 'Клубника, вишня, малина'], ['frukt-arbuz', 'Арбуз и виноград'], ['yabloko', 'Яблоко'], ['frukty', 'Ваза с фруктами'], ['korzina-fruktov', 'Корзина фруктов']]];
THEMES.ovoshchi = ['Овощи', [['ovosh-tykva', 'Тыква и кабачок'], ['ovosh-pomidor', 'Помидор и огурец'], ['ovosh-kapusta', 'Капуста и морковка'], ['ovosh-perec', 'Перец, лук, картошка'], ['morkovka', 'Морковка'], ['ovoshchi', 'Корзина овощей'], ['repka', 'Репка']]];
THEMES.mashiny2 = ['Машины', [['mash-malysham', 'Машинка для малышей'], ['mash-taksi', 'Такси'], ['mash-skoraya', 'Скорая помощь'], ['mash-evakuator', 'Эвакуатор'], ['mash-vnedorozhnik', 'Внедорожник в лесу'], ['mash-snegouborochnaya', 'Снегоуборочная машина'], ['mash-monstr', 'Машина-монстр'], ['mash-retro', 'Ретро-автомобиль'], ['prof-voditel', 'Автобус у остановки'], ['l10-gonka', 'Гоночная машина будущего']]];
THEMES.serdechki = ['Сердечки', [['serdce-malysham', 'Сердце для малышей'], ['serdce-mishka', 'Мишка с сердцем'], ['serdce-kotyata', 'Котята и сердечко'], ['serdechki-uzory', 'Сердечки с узорами'], ['serdce-krylya', 'Сердечко с крылышками'], ['serdce-shary', 'Шары-сердечки'], ['serdce-cvety', 'Сердце из цветов'], ['serdce-mandala', 'Сердце-мандала']]];
THEMES.devochkam = ['Для девочек', pick('princessa feya rusalochka edinorog poni zamok balerina gimnastka figuristka chaepitie naezdnica kotenok kotyata shchenok babochka buket lebed pavlin piratka snegurochka pervoklassnica vrach morozhenoe tort')];
THEMES.malchikam = ['Для мальчиков', pick('pozharnaya-mashina policeyskaya-mashina gonochnaya-mashina motocikl traktor ekskavator samosval parovoz samolet vertolet tank robot raketa na-lune lunohod pirat kapitan rycar drakon tirannozavr spinozavr futbolist hokkeist skeytbord')];
// Отдельные страницы: папка, темы
export const PAGES = {
  zhivotnye: ['lesnye', 'pitomcy', 'ferma', 'dikie', 'more', 'zimptitsy', 'pticy', 'sever'],
  ptitsy: ['zimptitsy', 'pticy'],
  mashiny: ['mashiny2', 'mashiny'],
  dinozavry: ['dinozavry'],
  malysham: ['malysham'],
  '5-7-let': ['starshim'],
  kosmos: ['kosmos'],
  more: ['podvodnyy'],
  piraty: ['piraty'],
  sport: ['sport'],
  'novyy-god': ['novyygod'],
  zima: ['zima'],
  pasha: ['pasha'],
  '9-maya': ['may9'],
  vesna: ['vesna'],
  kotiki: ['kotiki'],
  skazki: ['skazki', 'pushkin'],
  eda: ['eda'],
  loshadi: ['loshadi'],
  rusalki: ['rusalki'],
  nasekomye: ['nasekomye'],
  antistress: ['uzory'],
  doma: ['doma'],
  'den-rozhdeniya': ['denrozhdeniya'],
  roboty: ['roboty'],
  edinorogi: ['edinorogi'],
  sobaki: ['sobaki'],
  princessy: ['princessy'],
  tsvety: ['cvetochki'],
  '23-fevralya': ['fev23'],
  '8-marta': ['mart8'],
  maslenitsa: ['maslenica'],
  '3-4-goda': ['goda34'],
  '4-5-let': ['goda45'],
  '6-7-let': ['goda67'],
  '7-8-let': ['goda78'],
  '8-9-let': ['goda89'],
  '10-let': ['goda10d', 'goda10m'],
  fei: ['fei'],
  mama: ['mama'],
  kapibara: ['kapibara'],
  skvishi: ['skvishi'],
  rossiya: ['rossiya'],
  kukly: ['kukly'],
  derevya: ['derevya'],
  mandaly: ['mandaly'],
  igrushki: ['igrushki'],
  traktor: ['traktory'],
  odezhda: ['odezhda'],
  medved: ['medvedi'],
  lisa: ['lisy'],
  serdechki: ['serdechki'],
  'frukty-ovoshchi': ['frukty', 'ovoshchi'],
  drakon: ['drakony'],
  babochka: ['babochki'],
  zayac: ['zaycy'],
  rozhdestvo: ['rozhdestvo'],
  volk: ['volki'],
  anime: ['anime'],
  's-odezhdoy': ['sodezhdoy'],
  professii: ['professii'],
  semya: ['semya'],
  lyudi: ['lyudi', 'semya', 'professii'],
  'ded-moroz': ['dedmoroz'],
  elka: ['elka'],
  snegovik: ['snegoviki'],
  koza: ['kozochki'],
  'dikie-zhivotnye': ['dikie', 'lesnye'],
  poezda: ['poezda'],
  samolety: ['samolety'],
  'dlya-devochek': ['devochkam'],
  'dlya-malchikov': ['malchikam'],
};
const pageOf = (theme) => Object.keys(PAGES).find((p) => PAGES[p].length === 1 && PAGES[p][0] === theme);
const src = (n) => (/^m\d\d$/.test(n) ? `scripts/risunki/mesyacy/${n.slice(1)}.svg` : `scripts/risunki/raskraski/${n}.svg`);
const label = (t) => t.replace(/^[А-Яа-я]+: /, '');

function sheet(name, title) {
  const svg = readFileSync(src(name), 'utf8');
  const [, , vw, vh] = svg.match(/viewBox="([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
  const wide = vw > vh * 1.1;
  const [w, h] = wide ? [297, 210] : [210, 297];
  const t = label(title).toUpperCase();
  const size = Math.min(11, (w - 60) / (0.66 * t.length));
  const m = 5; // рисунок почти до края: ближе многие домашние принтеры не печатают
  const boxH = h - m - 18;
  const inner = svg.replace(/<svg[^>]*>/, `<svg x="${m}" y="${m}" width="${w - 2 * m}" height="${boxH}" viewBox="0 0 ${vw} ${vh}" preserveAspectRatio="xMidYMid meet">`);
  return { w, h, html: `<svg class="sheet" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#fff"/>${inner}<text x="${w / 2}" y="${h - 7}" font-size="${size.toFixed(2)}" class="t">${t}</text><text x="${w - 8}" y="${h - 5.5}" font-size="3" class="s">книжкой.рф</text></svg>` };
}
const CSS = `@font-face{font-family:PT;font-weight:700;src:url(data:font/ttf;base64,${font})}@font-face{font-family:PT;font-weight:400;src:url(data:font/ttf;base64,${plain})}
body{margin:0;background:#fff}.sheet{display:block}.t{font-family:PT;font-weight:700;text-anchor:middle;fill:#fff;stroke:#222;stroke-width:.45;letter-spacing:.06em}.s{font-family:PT;text-anchor:end;fill:#888}`;

const only = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge' });
const pdfs = {};
let total = 0;
async function worker(queue) {
  const page = await browser.newPage({ viewport: { width: 420, height: 420 } });
  for (let job = queue.shift(); job; job = queue.shift()) {
    const [name, title] = job;
    const s = sheet(name, title);
    await page.setContent(`<style>${CSS}@page{size:${s.w}mm ${s.h}mm;margin:0}</style>${s.html}`);
    await page.evaluate(() => document.fonts.ready);
    const doc = await PDFDocument.load(await page.pdf({ preferCSSPageSize: true, printBackground: true }));
    doc.setTitle(`Раскраска: ${label(title)}`);
    pdfs[name] = await doc.save();
    writeFileSync(`${PDF}raskraska-${name}.pdf`, pdfs[name]);
    total += pdfs[name].length;
    // Картинка для страницы: сам рисунок на белом, 320 × 320
    const pic = readFileSync(src(name), 'utf8').replace(/<svg /, '<svg width="300" height="300" ');
    await page.setViewportSize({ width: 320, height: 320 });
    await page.setContent(`<style>body{margin:0;background:#fff;display:grid;place-items:center;height:320px}</style>${pic}`);
    const png = (await page.screenshot()).toString('base64');
    const data = await page.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
      c.getContext('2d').drawImage(img, 0, 0);
      return c.toDataURL('image/webp', 0.72).split(',')[1];
    }, png);
    writeFileSync(`${OUT}raskraska-${name}.webp`, Buffer.from(data, 'base64'));
  }
  await page.close();
}
const ALL = [...new Map(Object.values(THEMES).flatMap(([, list]) => list)).entries()];
const queue = ALL.filter(([n]) => !only.length || only.includes(n));
await Promise.all(Array.from({ length: 4 }, () => worker(queue)));
await browser.close();
execFileSync(process.execPath, ['scripts/vynesti-pdf.mjs']); // общий список листов второго репозитория
// Вся тема одним файлом складывается в браузере: site/js/sobrat.js
console.log('  листов по одному:', ALL.length, Math.round(total / 1024), 'КБ');

// Карточки на страницах: между метками <!-- raskraski:тема --> … <!-- /raskraski:тема -->
for (const file of ['index.html', ...Object.keys(PAGES).map((p) => `${p}/index.html`)]) {
  if (!existsSync(OUT + file)) continue;
  const up = file === 'index.html' ? '' : '../';
  const html = readFileSync(OUT + file, 'utf8').replace(/<!-- raskraski:(\w+)( \d+)? -->[\s\S]*?<!-- \/raskraski:\1 -->/g, (_, key, max = '') => {
    const [title, list] = THEMES[key];
    const items = (max ? list.slice(0, Number(max)) : list).map(([n, t]) => `    <li><a href="${up}../../pdf/raskraski/raskraska-${n}.pdf" download><img src="${up}raskraska-${n}.webp" width="320" height="320" alt="Раскраска ${label(t)}" loading="lazy"><span>${t}</span></a><label><input type="checkbox" value="${n}"> в альбом</label></li>`).join('\n');
    return `<!-- raskraski:${key}${max} -->\n  <ul class="pics">\n${items}\n  </ul>\n  <p><button type="button" class="btn" data-put="${up}../../pdf/raskraski/raskraska-" data-imya="raskraski-${key}" data-sobrat="${list.map(([n]) => n).join(' ')}">Скачать все ${list.length} одним файлом</button>${max && pageOf(key) ? ` <a class="btn" href="${up}${pageOf(key)}/">Посмотреть все ${list.length}</a>` : ''}</p>\n  <!-- /raskraski:${key} -->`;
  });
  writeFileSync(OUT + file, html);
  console.log('  страница', file);
}
