import stroki from './odnokor-slova.js';

export const RECH = { 'сущ.': 'Существительные', 'прил.': 'Прилагательные', 'гл.': 'Глаголы', 'нареч.': 'Наречия' };
const unikalnye = a => [...new Set(a)];
const slova = s => unikalnye(s.split(',').map(x => x.trim()).filter(x => x && !/^[-–—]$/.test(x)));
const bukvy = s => s.trim().toLowerCase().replace(/\u0301/g, '');
const kluch = s => bukvy(s).replace(/ё/g, 'е');

export function razobrat(s) {
  const out = [];
  s.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const polya = line.split('|').map(x => x.trim());
    const oshibka = () => { throw new Error(`Гнёзда, строка ${i + 1}: проверьте формат`); };
    if (polya.length !== 5) oshibka();
    const [r, spisok, chuzhie, tekst, uroven] = polya;
    const korni = unikalnye(r.split('/').map(k => bukvy(k).replace(/^-|-$/g, '')));
    const chasti = {};
    for (const chast of spisok.split(';')) {
      if (!chast.trim()) continue;
      const m = chast.match(/^\s*(сущ\.|прил\.|гл\.|нареч\.)\s*:(.*)$/);
      if (!m) oshibka();
      chasti[m[1]] = slova(m[2]);
    }
    const vse = unikalnye(Object.values(chasti).flat());
    if (!vse.length || korni.some(k => !k)) oshibka();
    out.push({ korni, chasti, vse, chuzhie: slova(chuzhie), tekst: /^[-–—]$/.test(tekst) ? '' : tekst, uroven: Number(uroven) });
  });
  return out;
}

// Сначала буквальное написание. «Ёлочка» и «еловый» получают разные подписи.
export function koren(slovo, g) {
  for (const norm of [bukvy, kluch]) {
    const s = norm(slovo);
    let best = null;
    for (const k of g.korni) {
      const i = s.indexOf(norm(k));
      if (i >= 0 && (!best || k.length > best.k.length)) best = { i, k };
    }
    if (best) return best;
  }
  return null;
}

const imya = 'а я у ю е и ы о ом ем ой ою ей ею ам ям ами ями ах ях ов ев ь ью ья ьев ьям ьями ьях';
const priznak = 'ый ий ой ая яя ое ее ые ие ую юю ого его ой ей ому ему ым им ом ем ых их ыми ими ою ею';
const glagol = 'ть л ла ло ли ю ешь ет ем ете ют й йте';
const lichnoe = 'у ю ишь ит им ите ат ят и ешь ет ем ете ут ют';

// Для каждой словарной записи сохраняем основы и допустимые хвосты.
// Не ищем по вхождению корня: «дом» внутри «случайного» слова ничего не доказывает.
function osnovy(s, chast) {
  if (chast === 'нареч.') return [];
  if (chast === 'прил.' || (chast === 'сущ.' && /(?:ый|ий|ой)$/.test(s) && s.length > 4))
    return [[s.slice(0, -2), priznak]];
  if (chast === 'гл.') {
    const v = s.replace(/ся$/, '');
    if (!v.endsWith('ть')) return [];
    const a = v.slice(0, -2);
    const res = [[a, glagol]];
    // Зимовать – зимуют, рисовать – рисуешь.
    if (a.endsWith('ова')) res.push([a.slice(0, -3) + 'у', 'ю ешь ет ем ете ют й йте']);
    if (a.endsWith('бежа')) res.push([a.slice(0, -1), 'ишь ит им ите'], [a.slice(0, -2) + 'г', 'у ут']);
    if (/[ие]$/.test(a)) res.push([a.slice(0, -1), lichnoe]);
    if (/писа$/.test(a)) res.push([a.slice(0, -2) + 'ш', lichnoe]);
    return res;
  }
  const a = s.replace(/[аяоьеыйи]$/, '');
  const res = [[a, imya]];
  if (/(ок|ец)$/.test(s)) res.push([s.slice(0, -2) + s.slice(-1), imya]);
  // В родительном множественного числа перед к появляется гласная.
  if (/[^аеёиоуыэюя]ка$/.test(s)) {
    const stem = s.slice(0, -2).replace(/[ьй]$/, '');
    const tail = /[жчшщьй]ка$/.test(s) ? 'ек' : 'ок';
    res.push([stem + tail, '']);
  }
  if (s === 'письмо') res.push(['писем', '']);

  if (/енок$/.test(s)) res.push([s.slice(0, -4) + 'ят', 'а ам ами ах']);
  if (s.endsWith('ие') || s.endsWith('ия')) res.push([a, 'й']);
  if (s === 'цветок') res.push(['цвет', 'ы ов ам ами ах']);
  if (s === 'друг') res.push(['друз', 'ья ей ьям ьями ьях']);
  return res;
}

export function slovar(s) {
  const gnezda = razobrat(s);
  const tochno = new Map(), poOsnove = new Map(), koncy = new Set(['']);
  function dobavit(map, k, item) {
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(item);
  }
  for (const g of gnezda) {
    for (const slovo of g.vse) dobavit(tochno, kluch(slovo), { g, slovo, tochno: true });
    for (const [chast, spisok] of Object.entries(g.chasti)) {
      for (const slovo of spisok) {
        for (const [a, kon] of osnovy(kluch(slovo), chast)) {
          if (a.length < 2) continue;
          const konchaniya = new Set(kon.split(' ').map(kluch));
          if (chast === 'сущ.' && kon !== priznak) konchaniya.add('');
          if (chast === 'гл.' && /ся$/.test(slovo)) {
            for (const k of [...konchaniya]) {
              konchaniya.delete(k);
              konchaniya.add(k + (/[аеёиоуыэюя]$/.test(k) ? 'сь' : 'ся'));
            }
          }
          for (const k of konchaniya) koncy.add(k);
          dobavit(poOsnove, a, { g, slovo, konchaniya });
        }
      }
    }
  }
  return { gnezda, tochno, poOsnove, koncy };
}

export const BAZA = slovar(stroki);
export function poisk(s, baza = BAZA) {
  const t = kluch(s), otvet = new Map();
  if (!t) return [];
  for (const z of baza.tochno.get(t) || []) otvet.set(z.g, z);
  if (otvet.size) return [...otvet.values()];
  for (const k of baza.koncy) {
    if (!t.endsWith(k)) continue;
    for (const { g, slovo, konchaniya } of baza.poOsnove.get(t.slice(0, t.length - k.length)) || []) {
      if (otvet.has(g) || !konchaniya.has(k) || !koren(t, g)) continue;
      if (g.chuzhie.some(x => kluch(x) === t)) continue;
      otvet.set(g, { g, slovo, tochno: false });
    }
  }
  return [...otvet.values()];
}

// Для упражнений берём только проверенные формы, без догадок по окончаниям.
const FORMY = new Map(`вода водой
лес лесами
гора горы
снег снегом
школа школе
дом домами
мороз морозу
сад садами
рыба рыбой
гриб грибов
хлеб хлебом
зима зимы
лето лету
море морем
река реки
берег берегу
дорога дороги
рука руками
нога ногой
книга книгой
цветок цветком
дуб дубами
берёза берёзы
ель елью
лист листом
дождь дождём
звезда звёзды
свет светом
белизна белизны
синева синевы
зелень зеленью
соль солью
сахар сахара
молоко молоком
зуб зубы
глаз глазами
кот кота
лиса лисой
волк волки
медведь медведем
луковица луковицы
лучник лучнику
косичка косички
косарь косарём
полёт полёта
водитель водители
горение горения
смелость смелостью
доброта добротой
холод холода
тепло теплом
шум шумом
звон звона
игра игры
работа работой
ученик ученика
письмо письма
чтение чтением
друг друзья
бег беге`.split('\n').map(x => x.split(' ')));

export function peremeshat(a, rnd = Math.random) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export const TIPY = { lishnee: 'Найди лишнее слово', vybor: 'Выбери однокоренное', forma: 'Форма слова или однокоренное?' };
const FORMA = 'Форма слова', RODNYE = 'Однокоренное слово';
export function zadaniya(baza = BAZA) {
  const out = [], byli = new Set(), nomer = { lishnee: 0, vybor: 0, forma: 0 };
  function vopros(tip, pole, otvet, drugie, pochemu, g) {
    const key = tip + pole;
    if (byli.has(key)) return;
    byli.add(key);
    const varianty = [...drugie];
    varianty.splice(nomer[tip]++ % (drugie.length + 1), 0, otvet);
    out.push({ tip, pole, varianty, otvet, pochemu, g });
  }
  for (const g of baza.gnezda) {
    // Омонимы без контекста не годятся для условия.
    const odno = s => baza.tochno.get(kluch(s)).length === 1;
    const spisok = g.vse.filter(s => odno(s) && koren(s, g));
    const a = spisok.find(s => FORMY.has(s)) || spisok[0];
    if (!a) continue;
    // Для новых строк словаря используем также простые, однозначные модели.
    const noun = g.chasti['сущ.']?.includes(a);
    const forma = noun && /^[а-яё]{2,}[ая]$/.test(a)
      ? a.slice(0, -1) + (a.endsWith('а') ? 'у' : 'ю') : null;
    const f = FORMY.get(a) || (forma && !baza.tochno.has(kluch(forma)) ? forma : null);
    const rod = spisok.filter(x => x !== a && x !== f);
    if (!rod.length) continue;
    const b = rod.find(x => koren(x, g).k !== koren(a, g).k) || rod[0];
    const c = rod.find(x => x !== b);
    const mimo = g.chuzhie.filter(s => !g.vse.some(x => kluch(x) === kluch(s)) && s !== f);
    const obshee = `У слов «${a}» и «${b}» общий корень (${unikalnye([koren(a, g).k, koren(b, g).k]).join(', ')}).`;
    const smysl = g.tekst ? ' ' + g.tekst.replace(/([^.!?])$/, '$1.') : '';
    if (c && mimo.length) {
      const tri = [a, b, c];
      vopros('lishnee', [...tri, mimo[0]].sort().join(', '), mimo[0], tri,
        `Слова «${tri.join('», «')}» составляют семью. У слова «${mimo[0]}» другое значение корня.${smysl}`, g);
    }
    const drugie = unikalnye([f, mimo[1], mimo[0], mimo[2]].filter(Boolean)).slice(0, 2);
    if (new Set(drugie).size === 2) vopros('vybor', a, b, drugie, obshee + (f ? ` «${f}» – форма слова «${a}».` : '') + smysl, g);
    if (f) {
      vopros('forma', `${a} – ${f}`, FORMA, [RODNYE], `«${a}» и «${f}» – одно и то же слово. Изменился падеж или число, смысл остался прежним.`, g);
      vopros('forma', `${a} – ${b}`, RODNYE, [FORMA], obshee + ' Значения у них разные.' + smysl, g);
    }
  }
  return out;
}
