// Задания загружаются только для открытой темы.
export const PAGES={
 'vremena-v-angliyskom':'Времена в английском языке',
 'present-simple':'Present Simple',
 'present-continuous':'Present Continuous',
 'past-simple':'Past Simple',
 'present-perfect':'Present Perfect',
 'past-continuous':'Past Continuous',
 'past-perfect':'Past Perfect',
 'present-perfect-continuous':'Present Perfect Continuous',
 'future-continuous':'Future Continuous',
 'modalnye-glagoly-v-angliyskom':'Модальные глаголы в английском',
 'uslovnye-predlozheniya-v-angliyskom':'Условные предложения в английском',
 'stepeni-sravneniya-v-angliyskom':'Степени сравнения в английском',
 'there-is-there-are':'There is и there are',
 'predlogi-v-angliyskom':'Предлоги в английском',
 'gerundiy':'Герундий в английском',
 'passivnyy-zalog-v-angliyskom':'Пассивный залог в английском',
 'prityazhatelnyy-padezh-v-angliyskom':'Притяжательный падеж в английском',
 'kosvennaya-rech-v-angliyskom':'Косвенная речь в английском',
 'vremya-na-angliyskom':'Время на английском',
 'frazovye-glagoly':'Фразовые глаголы',
 'future-simple':'Future Simple',
 'glagol-to-be':'Глагол to be',
 'mestoimeniya-v-angliyskom':'Местоимения в английском',
 'mnozhestvennoe-chislo-v-angliyskom':'Множественное число',
 'artikli-v-angliyskom':'Артикли в английском'
};
export const FIRST=['vremena-v-angliyskom','present-simple','present-continuous','past-simple','glagol-to-be'];
export async function zagruzit(id){if(!Object.prototype.hasOwnProperty.call(PAGES,id))throw Error('Неизвестная тема.');return(await import('./gram-temy/'+id+'.js')).default;}
