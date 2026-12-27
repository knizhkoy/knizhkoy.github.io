export const PAGES={
 'stroenie-cheloveka':'Строение человека',
 'griby-siedobnye-i-yadovitye':'Съедобные и ядовитые грибы',
 'dinozavry-dlya-detey':'Динозавры для детей',
 'opyty-dlya-detey':'Опыты для детей дома',
 'podvizhnye-igry':'Подвижные игры для детей',
 'kartoteka-progulok':'Картотека прогулок',
 'pravila-bezopasnosti-dlya-detey':'Правила безопасности для детей',
 'harakteristika-na-rebenka':'Характеристика на ребёнка',
 'organy-chuvstv':'Органы чувств',
 'organizm-cheloveka-3-klass':'Организм человека',
 'nashe-pitanie':'Наше питание',
 'opora-tela-i-dvizhenie':'Опора тела и движение',
 'ogon-voda-i-gaz':'Огонь, вода и газ',
 'shkola-kulinarov':'Школа кулинаров',
 'kto-nas-zashchishchaet':'Кто нас защищает',
 'mir-drevnosti-4-klass':'Мир древности',
 'srednie-veka-4-klass':'Средние века',
 'esli-hochesh-byt-zdorov-2-klass':'Если хочешь быть здоров',
 'beregis-avtomobilya-2-klass':'Берегись автомобиля',
 'dorozhnye-znaki-3-klass':'Дорожные знаки, 3 класс'
};
export async function zagruzit(id){if(!Object.prototype.hasOwnProperty.call(PAGES,id))throw Error('Неизвестная тема');return (await import('./mir-temy/'+id+'.js')).default;}
