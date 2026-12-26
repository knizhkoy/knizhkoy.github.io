// Задания загружаются только для открытой темы.
export const PAGES={
 'vremena-v-angliyskom':'Времена в английском языке',
 'present-simple':'Present Simple',
 'present-continuous':'Present Continuous',
 'past-simple':'Past Simple',
 'present-perfect':'Present Perfect',
 'future-simple':'Future Simple',
 'glagol-to-be':'Глагол to be',
 'mestoimeniya-v-angliyskom':'Местоимения в английском',
 'mnozhestvennoe-chislo-v-angliyskom':'Множественное число',
 'artikli-v-angliyskom':'Артикли в английском'
};
export const FIRST=['vremena-v-angliyskom','present-simple','present-continuous','past-simple','glagol-to-be'];
export async function zagruzit(id){if(!Object.prototype.hasOwnProperty.call(PAGES,id))throw Error('Неизвестная тема.');return(await import('./gram-temy/'+id+'.js')).default;}
