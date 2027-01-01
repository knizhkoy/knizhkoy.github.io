// Авторские модели предлогов времени и места. British English.
const NAMES = ['Kate','Tom','Ann','Ben','Lucy','Sam'];
const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const TIMES = ['7 am','7.30 am','8 am','9.15 am','10 am','6 pm','7.45 pm'];
const DATES = ['5 January','14 February','20 March','12 April','7 May','18 June','23 July','9 August','15 September','4 October','11 November','19 December'];
const YEARS = ['2012','2014','2015','2016','2017','2018','2019','2020'];
const TIME = [
[0,'В точное время.','{N} gets up ___ {AM}.','at',['on','in'],'At – перед точным временем. Здесь назван час.'],
[0,'Во сколько закрывают библиотеку?','The library closes ___ {PM}.','at',['in','on'],'At ставим перед часом закрытия. Это точный момент.'],
[0,'В какой день недели?','{N} plays chess ___ {D}.','on',['at','in'],'On употребляем с днями недели. Здесь назван день.'],
[0,'Каждую неделю в названный день.','Our class has PE ___ {WD}s.','on',['in','at'],'On подходит для дней недели. Множественное число означает повторение.'],
[0,'В какой календарный день?','The school trip is ___ {DATE}.','on',['at','in'],'On – перед календарной датой. В дате указан день месяца.'],
[0,'В день рождения.','{N}’s birthday party is ___ {DATE}.','on',['in','at'],'On пишем с датой события. Назван конкретный день.'],
[0,'В каком месяце?','The concert is ___ {MONTH}.','in',['at','on'],'In ставим перед названием месяца. Конкретный день не указан.'],
[0,'В каком месяце?','{N} visits a cousin ___ {MONTH}.','in',['on','at'],'In употребляем с месяцем. Речь не об отдельном дне.'],
[0,'В какое время года?','It is often cold ___ winter.','in',['on','at'],'In ставим перед временем года. Здесь речь о зиме.'],
[0,'В какое время года?','The park is busy ___ summer.','in',['at','on'],'In сочетается с названиями времён года. Лето – целый период.'],
[0,'Обычно утром.','We have breakfast ___ the morning.','in',['at','on'],'In the morning означает «утром». Отдельный день не назван.'],
[0,'Обычно днём.','{N} does homework ___ the afternoon.','in',['on','at'],'In the afternoon означает «днём». Это часть дня без даты.'],
[0,'Обычно вечером.','The family eats together ___ the evening.','in',['at','on'],'In the evening означает «вечером». Это общее указание времени.'],
[0,'Обычно ночью.','Owls often hunt ___ night.','at',['in','on'],'At night – устойчивое сочетание. Здесь говорится об обычном времени.'],
[0,'Ровно в полдень.','The bell rings ___ noon.','at',['in','on'],'At noon означает «в полдень». Это точный момент.'],
[0,'В полночь.','The clock strikes twelve ___ midnight.','at',['on','in'],'At midnight означает «в полночь». Это точное время.'],
[0,'Утром в названный день.','We met ___ {D} morning.','on',['at','in'],'Если названы день и часть суток, нужен on. Это конкретное утро.'],
[0,'В первый день нового года.','The club is closed ___ New Year’s Day.','on',['in','at'],'On ставим перед названием конкретного дня. Здесь назван праздничный день.'],
[0,'В точное время в субботу.','The café opens ___ {AM} on Saturdays.','at',['on','in'],'Перед временем на часах нужен at. День недели уже указан.'],
[0,'В каком году родился человек?','{N} was born ___ {Y}.','in',['on','at'],'In ставим перед годом. День рождения здесь не назван.'],
[0,'Вечером в названный день.','The film starts ___ {D} evening.','on',['in','at'],'On употребляем с частью конкретного дня. Здесь назван день недели.'],
[1,'Начиная с указанного года, до сих пор.','{N} has lived here ___ {Y}.','since',['for','during','at'],'Since указывает начало периода. Назван год, с которого длится действие.'],
[1,'В течение трёх лет, до сих пор.','{N} has known {M} ___ three years.','for',['since','on','at'],'For ставим перед длительностью. Три года – это период, не дата начала.'],
[1,'В течение недели.','We stayed in a small town ___ a week.','for',['since','at','on'],'For показывает длительность пребывания. Неделя – это срок.'],
[1,'Оставайся до указанного часа.','Please stay here ___ {T}.','until',['by','since','in'],'Until означает продолжение до момента. Нужно оставаться здесь до этого часа.'],
[1,'Сделай не позднее названного дня.','Finish the task ___ {D}.','by',['until','for','since'],'By указывает крайний срок. Завершить можно раньше.'],
[1,'После ужина.','{N} washed the dishes ___ dinner.','after',['before','during','until'],'After означает «после». Действие происходит позже ужина.'],
[1,'До завтрака.','{N} fed the cat ___ breakfast.','before',['after','during','until'],'Before означает «до». Кота покормили раньше завтрака.'],
[1,'Во время урока.','Nobody spoke ___ the lesson.','during',['before','after','since'],'During употребляем для события, во время которого что-то происходит. Здесь назван урок.'],
[1,'От указанного часа до шести вечера.','The shop is open from {EARLY} ___ 6 pm.','to',['on','in','at'],'From и to обозначают начало и конец интервала. Здесь указан час окончания.'],
[1,'Через три дня.','We will meet ___ three days.','in',['on','at','for'],'In с периодом времени может означать «через». Встреча будет через три дня.'],
[1,'Два часа подряд.','We walked ___ two hours without stopping.','for',['since','at','on'],'For показывает продолжительность действия. Два часа – длительность прогулки.'],
[2,'Отправить не позднее конца недели.','Please send the report ___ the end of the week.','by',['until','during','since'],'By указывает срок завершения. Отправить можно раньше.'],
[2,'Библиотека останется закрытой до названного дня.','The library will stay closed ___ {D}.','until',['by','for','since'],'Until показывает момент окончания продолжающегося состояния. До этого дня библиотека не откроется.'],
[2,'С прошлого апреля, по настоящее время.','{N} has not been there ___ last April.','since',['for','during','at'],'Since ставим перед моментом начала периода. Last April обозначает начало отсчёта.'],
[2,'Через две недели.','The museum will reopen ___ a fortnight.','in',['on','at','for'],'In может означать «через». A fortnight – две недели.'],
[2,'Во время концерта.','The lights went out ___ the concert.','during',['before','after','since'],'During связывает событие с другим событием по времени. Свет погас во время концерта.'],
[2,'С рассвета, по настоящий момент.','We have been working ___ dawn.','since',['for','during','on'],'Since указывает начало продолжающегося действия. Dawn означает рассвет.'],
[2,'В течение всего июля.','The exhibition is open ___ July.','throughout',['before','after','since'],'Throughout означает «на протяжении всего». Выставка работает весь июль.'],
[2,'В пределах 48 часов с момента получения.','Reply ___ 48 hours of receiving the letter.','within',['at','since','on'],'Within показывает допустимый промежуток. Ответить нужно не позже его конца.'],
[2,'Между двумя указанными часами.','The museum is quiet ___ 9 am and 10 am.','between',['from','since','for'],'Between соединяем с двумя границами через and. Здесь даны два часа.']
];
const PLACE = [
[0,'Внутри корзины.','The apples are ___ the basket.','in',['on','under','at'],'In означает «внутри». Яблоки находятся в корзине.'],
[0,'Внутри холодильника.','The milk is ___ the fridge.','in',['on','at','behind'],'In ставим, когда предмет находится внутри. Молоко стоит в холодильнике.'],
[0,'В пределах города.','{N} lives ___ a large city.','in',['on','at','under'],'In употребляем, когда говорим о месте внутри города. Здесь сказано о месте проживания.'],
[0,'На поверхности стула.','The book is ___ the chair.','on',['in','under','behind'],'On означает контакт с поверхностью. Книга лежит на сиденье.'],
[0,'На поверхности стола.','The notebook is ___ the desk.','on',['in','at','under'],'On указывает положение на поверхности. Тетрадь лежит на столе.'],
[0,'На стене, прикреплена к ней.','There is a picture ___ the wall.','on',['in','at','under'],'On употребляем для предмета на вертикальной поверхности. Картина висит на стене.'],
[0,'Под столом.','The cat is asleep ___ the table.','under',['on','in','behind'],'Under означает «под». Кот находится ниже столешницы.'],
[0,'У остановки, в месте встречи.','{N} is waiting ___ the bus stop.','at',['on','under','in'],'At показывает место как точку. Остановка – место ожидания.'],
[0,'На столе, стоит на нём.','The lamp is ___ the desk.','on',['in','under','behind'],'On означает положение на поверхности. Лампа стоит на столе.'],
[0,'За диваном.','The ball is ___ the sofa.','behind',['on','under','in'],'Behind означает «позади». Диван скрывает мяч.'],
[0,'Внутри кармана.','The keys are ___ the pocket.','in',['on','under','at'],'In указывает на внутреннее пространство. Ключи лежат в кармане.'],
[0,'На полке.','The clock is ___ the shelf.','on',['in','under','behind'],'On означает положение на поверхности. Часы стоят на полке.'],
[0,'Рядом сбоку на фотографии.','{N} stands ___ {M} in the photo.','next to',['behind','under','opposite'],'Next to означает «рядом». Люди стоят бок о бок.'],
[0,'За дверью, с другой её стороны.','The dog is hiding ___ the door.','behind',['on','under','in'],'Behind означает «за». Дверь находится между собакой и наблюдателем.'],
[0,'Между двумя зданиями.','The shop is ___ the bank and the café.','between',['behind','opposite','under'],'Between означает «между». Магазин расположен между двумя объектами.'],
[0,'Под кроватью.','There is a rug ___ the bed.','under',['on','behind','in'],'Under означает «под». Ковёр расположен ниже кровати.'],
[0,'Внутри выдвижного ящика.','The toy is ___ the drawer.','in',['on','at','behind'],'In употребляется для положения внутри. Игрушка лежит в ящике.'],
[0,'Наклейка на поверхности окна.','The sticker is ___ the window.','on',['in','under','behind'],'On показывает контакт с поверхностью. Наклейка прикреплена к стеклу.'],
[0,'В пределах сада.','{N} is ___ the garden.','in',['on','under','behind'],'In обозначает нахождение внутри пространства. Человек находится в саду.'],
[0,'На двери, прикреплено к ней.','The notice is ___ the door.','on',['in','under','behind'],'On показывает контакт с поверхностью. Объявление прикреплено к двери.'],
[0,'По точному адресу.','{N} lives ___ 25 Green Street.','at',['in','on','under'],'At ставим перед точным адресом. Здесь указан номер дома и улица.'],
[1,'Выше раковины, не касаясь её.','The mirror hangs ___ the sink.','above',['below','under','in'],'Above означает «выше». Зеркало расположено над раковиной.'],
[1,'Ниже полки, не на ней.','The box is ___ the shelf.','below',['above','on','at'],'Below обозначает более низкое положение. Коробка находится ниже полки.'],
[1,'Напротив, на другой стороне дороги.','The café is ___ the library.','opposite',['next to','behind','in'],'Opposite означает «напротив». Здания находятся на разных сторонах дороги.'],
[1,'Перед фасадом музея.','The bus stop is ___ the museum.','in front of',['behind','above','in'],'In front of означает «перед». Остановка расположена со стороны фасада.'],
[1,'Между двумя названными зданиями.','The bank is ___ the post office and the chemist’s.','between',['behind','opposite','above'],'Between обозначает положение между объектами. Названы два здания.'],
[1,'За домом, у его задней стороны.','There is a small garden ___ the house.','behind',['in front of','inside','above'],'Behind обозначает положение позади. Сад расположен за домом.'],
[1,'У окна, непосредственно рядом сбоку.','The desk stands ___ the window.','next to',['above','under','opposite'],'Next to означает «непосредственно рядом». Стол стоит сбоку от окна.'],
[1,'На названном этаже.','{N} lives ___ the third floor.','on',['in','at','under'],'On употребляем с номером этажа. Здесь назван третий этаж.'],
[1,'В верхней части страницы.','The name is written ___ the top of the page.','at',['in','below','under'],'At the top of означает «вверху». Названо место строки на странице.'],
[1,'Под стопкой бумаг.','The key is ___ a pile of papers.','under',['on','above','behind'],'Under означает «под». Стопка бумаг лежит поверх ключа.'],
[2,'В окружении группы деревьев.','The cottage is ___ the trees.','among',['above','under','opposite'],'Among означает «среди». Дом окружён деревьями.'],
[2,'Прислонена к стене.','The ladder is leaning ___ the wall.','against',['above','under','inside'],'Against показывает соприкосновение с опорой. Лестница опирается на стену.'],
[2,'Дальше, за холмом.','The village is ___ the hill, out of sight.','beyond',['inside','beside','on'],'Beyond означает «за пределами». Деревня находится по другую сторону холма.'],
[2,'Вдоль дорожки.','The benches are placed ___ the path.','along',['across','beneath','above'],'Along означает «вдоль». Скамейки стоят вдоль дорожки.'],
[2,'Вдоль берега реки.','A line of trees grows ___ the riverbank.','along',['across','under','above'],'Along обозначает расположение по длине. Ряд деревьев тянется вдоль берега.'],
[2,'В пределах границы парка.','The campsite is ___ the park boundary.','within',['beyond','above','opposite'],'Within означает «в пределах». Лагерь находится внутри границы парка.'],
[2,'Над рекой, соединяя берега.','The bridge runs ___ the river.','over',['under','along','behind'],'Over означает положение над объектом. Мост находится над водой.'],
[2,'Между двумя фотографиями на стене.','The poster is ___ the two photographs.','between',['among','under','behind'],'Between употребляется для положения между отдельными объектами. Их два.'],
[2,'Под досками пола.','The old key was discovered ___ the floorboards.','beneath',['above','behind','across'],'Beneath означает «под». Ключ находился ниже досок пола.'],
[2,'По всему залу.','Small lights are placed ___ the hall.','throughout',['beyond','under','over'],'Throughout показывает распространение по всему пространству. Светильники находятся по всему залу.']
];
function pick(a,rng){const v=rng();return a[Math.min(a.length-1,Math.max(0,Math.floor(v*a.length)))];}
function limit(level){return level==='B1'?2:level==='A2'?1:0;}
export function prepTask(topic,level='A1',rng=Math.random){
  const data=topic==='prepTime'?TIME:topic==='prepPlace'?PLACE:null;
  if(!data)throw new Error('Неизвестная тема предлогов: '+topic);
  const row=pick(data.filter(x=>x[0]<=limit(level)),rng);
  const name=pick(NAMES,rng), other=pick(NAMES.filter(n=>n!==name),rng);
  const replace={N:name,M:other,D:pick(DAYS,rng),WD:pick(DAYS.slice(0,5),rng),T:pick(TIMES,rng),AM:pick(['6 am','6.30 am','7 am','7.30 am','8 am'],rng),PM:pick(['5 pm','5.30 pm','6 pm','7 pm','8 pm'],rng),MONTH:pick(MONTHS,rng),DATE:pick(DATES,rng),Y:pick(YEARS,rng),EARLY:pick(['8 am','9 am','10 am','11 am'],rng)};
  const sentence=row[2].replace(/\{(\w+)\}/g,(_,key)=>replace[key]);
  return {prompt:'Выберите предлог. '+row[1],sentence,answer:row[3],options:[row[3],...row[4]],rule:row[5]};
}
