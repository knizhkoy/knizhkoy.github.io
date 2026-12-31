// Движок страницы «Наклонение глагола»: словарь, таблица трёх наклонений, определение формы и вопросы тренажёра.
// Без DOM, без сети, совместимо со старыми телефонами (без lookbehind и без \b на кириллице).
import { GLAGOLY, PARY_I_E, PRIMERY_SPISKA, VOPROSY } from './nakl-slova.js';

export { GLAGOLY, PARY_I_E, PRIMERY_SPISKA, VOPROSY };

export const TEMY = {
  vse: 'Всё вперемешку',
  opr: 'Определи наклонение',
  obr: 'Образуй форму',
  mz: 'Мягкий знак (ь)',
  ie: 'И или Е (-ите / -ете)',
  dr: 'Найди другое наклонение',
  by: 'Частица «бы»',
};

/** Приведение строки к ключу поиска: строчные, один пробел, ё → е. */
export function norm(t) {
  return String(t ?? '')
    .trim()
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[«»"'.,!?;:()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const poKlyuchu = new Map();
const poForme = new Map();

function dobavitFormu(f, glagol, vidFormy) {
  const k = norm(f);
  if (!k || k.startsWith('не употребл')) return;
  if (!poForme.has(k)) poForme.set(k, { glagol, vidFormy, tekst: f.trim() });
}

for (const g of GLAGOLY) {
  poKlyuchu.set(norm(g.inf), g);
  dobavitFormu(g.inf, g, 'инфинитив');
  for (const w of g.izt.split(',')) dobavitFormu(w, g, g.vid === 'сов.' ? 'буд.' : 'наст.');
  for (const w of g.izp.split(',')) dobavitFormu(w, g, 'прош.');
  for (const w of g.usl.split(',')) dobavitFormu(w, g, 'усл.');
  for (const w of g.pov.split(',')) {
    const clean = w.trim();
    if (!clean.startsWith('не употребл')) {
      dobavitFormu(clean, g, 'повел.');
      if (clean.startsWith('пусть ')) dobavitFormu(clean.slice(6), g, 'изъяв.');
    }
  }
}


const DOP_FORMY = {
  вышлите: 'выслать', вышлете: 'выслать',
  пишите: 'писать', пишете: 'писать',
  крикните: 'крикнуть', крикнете: 'крикнуть',
  стукните: 'стукнуть', стукнете: 'стукнуть',
  махните: 'махнуть', махнете: 'махнуть',
  прыгните: 'прыгнуть', прыгнете: 'прыгнуть',
  хлопните: 'хлопнуть', хлопнете: 'хлопнуть',
  выберите: 'выбрать', выберете: 'выбрать',
  соберите: 'собрать', соберете: 'собрать',
  уберите: 'убрать', уберете: 'убрать',
  скажите: 'сказать', скажете: 'сказать',
  покажите: 'показать', покажете: 'показать',
};
for (const [f, inf] of Object.entries(DOP_FORMY)) {
  const g = poKlyuchu.get(norm(inf));
  if (g) dobavitFormu(f, g, /(ите)$/.test(f) ? 'повел.' : 'буд.');
}

/** Найти глагол в словаре по начальной форме или любой известной форме. */
export function naytiGlagol(t) {
  const k = norm(t);
  if (!k) return null;
  if (poKlyuchu.has(k)) return poKlyuchu.get(k);
  if (poForme.has(k)) return poForme.get(k).glagol;
  // Попробуем убрать частицу бы/б в начале или конце
  const bezBy = k.replace(/^бы |^б | бы$| б$/g, '').trim();
  if (bezBy && poForme.has(bezBy)) return poForme.get(bezBy).glagol;
  const bezPust = k.replace(/^пусть |^пускай |^давайте |^давай /g, '').trim();
  if (bezPust && poForme.has(bezPust)) return poForme.get(bezPust).glagol;
  return null;
}

/** Помощник 1: таблица трёх наклонений для введённого глагола (или подсказка, если слова нет в словаре). */
export function razborGlagola(t) {
  const raw = String(t ?? '').trim();
  const k = norm(raw);
  if (!k) {
    return { oshibka: 'Впишите глагол, например «читать», «выслать» или «лечь».' };
  }
  if (!/^[а-яё\s-]+$/i.test(raw)) {
    return { oshibka: 'Пишите русскими буквами, без цифр и лишних знаков.' };
  }
  const g = naytiGlagol(raw);
  if (g) {
    const vremyaNazv = g.vid === 'сов.' ? 'будущее' : 'настоящее';
    return {
      oshibka: '',
      nayden: true,
      slovo: g.inf,
      glagol: g,
      info: `${g.vid} вид, ${g.spr === 'разн.' ? 'разноспрягаемый' : `${g.spr} спряжение`}`,
      stroki: [
        ['Изъявительное', `${vremyaNazv}: ${g.izt}; прошедшее: ${g.izp}`],
        ['Условное', g.usl],
        ['Повелительное', g.pov],
      ],
    };
  }
  return {
    oshibka: '',
    nayden: false,
    slovo: raw,
    podskazka: [
      `Слова «${raw}» нет в нашем словаре (там ${GLAGOLY.length} частых глаголов). Проверьте его сами по трём шагам:`,
      '1. Изъявительное наклонение: задайте вопрос «что делает?», «что делал?» или «что сделает?». У этого наклонения есть время.',
      '2. Условное наклонение: возьмите форму прошедшего времени и добавьте частицу «бы» отдельно (например: «делал бы, делала бы, делали бы»).',
      '3. Повелительное наклонение: скажите просьбу или совет – добавьте -й, -и или нулевой суффикс (ед. ч.), -те (мн. ч.), либо «пусть / давайте».',
    ],
  };
}

/** Помощник 2: определить наклонение конкретной глагольной формы и назвать признак. */
export function opredelitFormu(t) {
  const raw = String(t ?? '').trim();
  const k = norm(raw);
  if (!k) {
    return { oshibka: 'Впишите форму глагола, например «читал бы», «напиши» или «режьте».' };
  }
  if (!/^[а-яё\s-]+$/i.test(raw)) {
    return { oshibka: 'Пишите русскими буквами, например «читает» или «вышлите».' };
  }

  // Сначала проверим особые пары -ите / -ете
  for (const [pi, pe, hi, he] of PARY_I_E) {
    if (k === norm(pi)) {
      return {
        oshibka: '',
        forma: raw,
        naklonenie: 'Повелительное',
        priznak: `Суффикс -и- и окончание -те (просьба, совет). ${hi}`,
        glagol: naytiGlagol(pi)?.inf ?? '',
      };
    }
    if (k === norm(pe)) {
      return {
        oshibka: '',
        forma: raw,
        naklonenie: 'Изъявительное',
        priznak: `Окончание -ете (-ёте) у глагола I спряжения (реальное действие). ${he}`,
        glagol: naytiGlagol(pe)?.inf ?? '',
      };
    }
  }

  // Проверка частицы «бы» / «б»
  if (/(^| )(бы|б)( |$)/.test(k)) {
    const g = naytiGlagol(raw);
    const estProsh = /(л|ла|ло|ли|г|гла|гли|к|кла|кли)(сь|ся)?$/.test(k.replace(/(^| )(бы|б)( |$)/g, ' ').trim());
    return {
      oshibka: '',
      forma: raw,
      naklonenie: 'Условное',
      priznak: estProsh
        ? 'Есть форма прошедшего времени и частица «бы» (пишется отдельно). Действие возможно при условии или желательно.'
        : 'Есть частица «бы» – она показывает желание или условие.',
      glagol: g?.inf ?? '',
    };
  }

  // Точное совпадение в словаре форм
  const hit = poForme.get(k);
  if (hit) {
    if (hit.vidFormy === 'инфинитив') {
      return {
        oshibka: '',
        forma: raw,
        naklonenie: 'Неопределённая форма',
        priznak: 'Инфинитив (отвечает на «что делать?», «что сделать?»). У него наклонение не определяется – поставьте глагол в личную форму или с «бы».',
        glagol: hit.glagol.inf,
      };
    }
    if (hit.vidFormy === 'повел.') {
      const sMz = /[а-яё]ь(те)?(сь|ся)?$/.test(k);
      const sLyag = k === 'ляг' || k === 'лягте';
      const note = sLyag
        ? ' Это слово-исключение: мягкий знак после «г» НЕ пишется.'
        : sMz
          ? ' На конце и перед «-те» пишется мягкий знак.'
          : '';
      return {
        oshibka: '',
        forma: raw,
        naklonenie: 'Повелительное',
        priznak: `Выражает просьбу, совет или приказ (формы ${hit.glagol.pov}).${note}`,
        glagol: hit.glagol.inf,
      };
    }
    if (hit.vidFormy === 'наст.' || hit.vidFormy === 'буд.' || hit.vidFormy === 'прош.') {
      const vr = hit.vidFormy === 'наст.' ? 'настоящее время' : hit.vidFormy === 'буд.' ? 'будущее время' : 'прошедшее время';
      return {
        oshibka: '',
        forma: raw,
        naklonenie: 'Изъявительное',
        priznak: `Называет реальное действие, есть ${vr}.`,
        glagol: hit.glagol.inf,
      };
    }
  }

  // Эвристика для незнакомых форм
  if (/^(пусть|пускай|давай|давайте) /.test(k)) {
    return {
      oshibka: '',
      forma: raw,
      naklonenie: 'Повелительное',
      priznak: 'Образовано с помощью частицы «пусть / пускай / давайте» – выражает побуждение.',
      glagol: '',
    };
  }
  if (/^(буду|будешь|будет|будем|будете|будут) /.test(k)) {
    return {
      oshibka: '',
      forma: raw,
      naklonenie: 'Изъявительное',
      priznak: 'Составное будущее время (глагол «быть» + инфинитив) – бывает только в изъявительном наклонении.',
      glagol: '',
    };
  }
  if (/(ть|ти|чь)(ся)?$/.test(k)) {
    return {
      oshibka: '',
      forma: raw,
      naklonenie: 'Неопределённая форма',
      priznak: 'Оканчивается на -ть, -ти или -чь (инфинитив). У начальной формы наклонения нет.',
      glagol: '',
    };
  }
  if (/(л|ла|ло|ли)(ся|сь)?$/.test(k) && k.length > 2) {
    return {
      oshibka: '',
      forma: raw,
      naklonenie: 'Изъявительное',
      priznak: 'Суффикс прошедшего времени -л- и нет частицы «бы» – значит, это реальное действие в прошлом.',
      glagol: '',
    };
  }
  if (/(й|йте|ь|ьте|ите)$/.test(k) && k.length > 2) {
    return {
      oshibka: '',
      forma: raw,
      naklonenie: 'Повелительное (вероятно)',
      priznak: 'Похоже на просьбу или совет (-й, -ь, -те, -ите). Убедитесь, что это не изъявительное II спряжения (например, «вы строите» – изъявительное).',
      glagol: '',
    };
  }
  if (/(ешь|еш|ет|ем|ете|ут|ют|ишь|ит|им|ат|ят)$/.test(k)) {
    return {
      oshibka: '',
      forma: raw,
      naklonenie: 'Изъявительное',
      priznak: 'Личное окончание настоящего или будущего времени – называет реальное действие.',
      glagol: '',
    };
  }
  return {
    oshibka: '',
    forma: raw,
    naklonenie: 'Не удалось точно определить',
    priznak: 'Попробуйте задать вопрос к слову в предложении: реальное действие (есть время) – изъявительное; с частицей «бы» – условное; просьба или приказ – повелительное.',
    glagol: '',
  };
}

/** Перемешать массив (Фишер–Йетс). */
export function peremeshat(arr, rand = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Взять вопросы для тренажёра (trenazher.js). Варианты ответа перемешиваются, верный – на разных местах. */
export function vzyatVoprosy(tema = 'vse', skolko = 10, rand = Math.random) {
  const pool = tema === 'vse' ? VOPROSY : VOPROSY.filter((q) => q[0] === tema);
  return peremeshat(pool, rand)
    .slice(0, Math.min(skolko, pool.length))
    .map(([t, tekst, varArr, vernIdx, poyasnenie]) => {
      const sInd = peremeshat(varArr.map((label, i) => ({ t: label, verno: i === vernIdx, h: poyasnenie })), rand);
      return {
        tema: t,
        tekst,
        v: sInd,
        otvet: varArr[vernIdx],
        poyasnenie,
      };
    });
}
