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
 'organizm-cheloveka-3-klass':'Организм человека'
};
export async function zagruzit(id){if(!Object.prototype.hasOwnProperty.call(PAGES,id))throw Error('Неизвестная тема');return (await import('./mir-temy/'+id+'.js')).default;}
