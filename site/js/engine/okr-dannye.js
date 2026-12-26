export const PAGES={
 'vremena-goda':'Времена года',
 'poleznye-iskopaemye':'Полезные ископаемые',
 'stroenie-rasteniya':'Строение растения',
 'krugovorot-vody':'Круговорот воды',
 'pereletnye-pticy':'Перелётные птицы',
 'narodnye-promysly':'Народные промыслы',
 'professii-dlya-detey':'Профессии для детей',
 'zhivotnye-i-ih-detenyshi':'Животные и их детёныши'
};
export const FIRST=Object.keys(PAGES).slice(0,4);
export async function zagruzit(id){if(!Object.prototype.hasOwnProperty.call(PAGES,id))throw Error('Неизвестная тема.');return(await import('./okr-temy/'+id+'.js')).default;}
