// Восточный календарь: полные названия годов («Красная Огненная Коза») и задания на порядок животных.
import { ANIMALS, cycleForYear } from './vostochnyy.js';

/** Имена картинок по порядку животных. */
export const KART = ['krysa', 'byk', 'tigr', 'krolik', 'drakon', 'zmeya', 'loshad', 'koza', 'obezyana', 'petuh', 'sobaka', 'svinya'];
const MUZH = ['Бык', 'Тигр', 'Кролик', 'Дракон', 'Петух'];
// Стихия: мужской род и женский, именительный и родительный падеж.
const FORMY = {
  Дерево: [['Зелёный Деревянный', 'Зелёного Деревянного'], ['Зелёная Деревянная', 'Зелёной Деревянной']],
  Огонь: [['Красный Огненный', 'Красного Огненного'], ['Красная Огненная', 'Красной Огненной']],
  Земля: [['Жёлтый Земляной', 'Жёлтого Земляного'], ['Жёлтая Земляная', 'Жёлтой Земляной']],
  Металл: [['Белый Металлический', 'Белого Металлического'], ['Белая Металлическая', 'Белой Металлической']],
  Вода: [['Чёрный Водяной', 'Чёрного Водяного'], ['Чёрная Водяная', 'Чёрной Водяной']],
};
/** 2027 → { kto: 'Красная Огненная Коза', chey: 'Красной Огненной Козы' } */
export function polnoe(god) {
  const { animal, element } = cycleForYear(god); const [kto, chey] = FORMY[element.name][MUZH.includes(animal.name) ? 0 : 1];
  return { kto: `${kto} ${animal.name}`, chey: `${chey} ${animal.genitive}` };
}

const m12 = (n) => ((n % 12) + 12) % 12;
const peremeshat = (a, rnd) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** Задания: ряд из четырёх знаков с пропуском или год рядом с известным. { ryad, vopros, verno, v: [номера], itog } */
export function zadaniya(skolko = 8, rnd = Math.random) {
  const nachala = peremeshat(ANIMALS.map((_, i) => i), rnd);
  return Array.from({ length: skolko }, (_, k) => {
    const a = nachala[k % 12]; const god = k % 3 === 2;
    const mesto = god ? 0 : [3, 1, 2][Math.floor(rnd() * 3)]; const shag = [1, 2, 3][Math.floor(rnd() * 3)];
    const verno = god ? m12(7 + shag * (k % 2 ? -1 : 1)) : m12(a + mesto);
    const v = peremeshat([verno, ...peremeshat(ANIMALS.map((_, i) => i).filter((i) => i !== verno && (god || i < a || i > a + 3) && !(god && i === 7)), rnd).filter((i) => god || ![a, m12(a + 1), m12(a + 2), m12(a + 3)].includes(i)).slice(0, 2)], rnd);
    const g = 2027 + shag * (k % 2 ? -1 : 1);
    return god
      ? { ryad: null, vopros: `2027 год – год Козы. А чей год ${g}?`, verno, v, itog: `${g} – год ${ANIMALS[verno].genitive}` }
      : { ryad: [0, 1, 2, 3].map((i) => (i === mesto ? null : m12(a + i))), vopros: mesto === 3 ? 'Кто следующий?' : 'Кого не хватает?', verno, v, itog: [0, 1, 2, 3].map((i) => ANIMALS[m12(a + i)].name).join(' – ') };
  });
}
