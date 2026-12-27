export const PAGES={'izlozheniya':'Изложения','kontrolnoe-spisyvanie':'Контрольное списывание','sochineniya':'Сочинения'};
export async function zagruzit(id){if(!PAGES[id])throw Error('Неизвестная тема');return (await import('./teksty-temy/'+id+'.js')).default;}
