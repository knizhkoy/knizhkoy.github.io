// Все рисунки по шагам с разных страниц: ris('legkie:panda')
const MODULI = Object.fromEntries(await Promise.all(['legkie', 'zhivotnye', 'kot', 'sobaka', 'medved', 'zayac', 'lisa', 'volk', 'olen', 'skazka', 'krasnaya', 'chelovek', 'lico', 'rozhdenie', '8-marta', '23', 'maslenica', 'semya'].map(async (m) => [m, (await import(`./risuem-${m}.mjs`)).RISUNKI])));
export const ris = (adres) => { const [m, id] = adres.split(':'); if (!MODULI[m]?.[id]) throw new Error(`нет рисунка ${adres}`); return MODULI[m][id]; };
