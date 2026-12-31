import { SLOVA } from './parol-slova.js';

export const NABORY = Object.freeze({
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  digit: '0123456789',
  symbol: '!@#$%^&*()-_=+[]{}:;,.?/~'
});
const POHOZHIE = /[0Oo1lI]/g;
const SEPARATORS = ['-', '_', '.', ' '];
const TRANSLIT = Object.fromEntries([...('абвгдеёжзийклмнопрстуфхцчшщъыьэюя')].map((s,i) => [s, 'a b v g d e yo zh z i y k l m n o p r s t u f kh ts ch sh shch q y j eh yu ya'.split(' ')[i]]));
export const translit = (word) => [...word].map(x => TRANSLIT[x] ?? x).join('');
// Одинаковая ёмкость словаря в обоих режимах; исключаем совпадения в записи.
const latin = new Set(), ru = new Set();
export const DICT = Object.freeze(SLOVA.filter(word => {
  const a = word.replace(/ё/g,'е'), b = translit(word);
  if (ru.has(a) || latin.has(b)) return false;
  ru.add(a); latin.add(b); return true;
}));
export function browserRandom(a) {
  if (!globalThis.crypto || typeof globalThis.crypto.getRandomValues !== 'function') throw new Error('Для безопасной случайности нужен современный браузер и защищённое соединение.');
  return globalThis.crypto.getRandomValues(a);
}
// Отбрасываем неполный последний интервал: все остатки равновероятны.
export function randomIndex(n, source = browserRandom) {
  if (!Number.isInteger(n) || n < 1 || n > 2 ** 32) throw new RangeError('Неверный размер набора.');
  const max = 2 ** 32 - (2 ** 32 % n);
  const a = new Uint32Array(1);
  for (;;) { source(a); if (a[0] < max) return a[0] % n; }
}
const within = (n,min,max) => Number.isInteger(n) && n>=min && n<=max;
export function groups(settings = {}) {
  const keys = settings.sets ?? Object.keys(NABORY);
  return [...new Set(keys)].filter(k => Object.prototype.hasOwnProperty.call(NABORY,k)).map(k => settings.noSimilar ? NABORY[k].replace(POHOZHIE,'') : NABORY[k]);
}
// Включения-исключения: точное количество строк, в которых есть каждый выбранный набор.
export function combinations(length, sets) {
  if (!within(length,6,64) || !sets.length) return 0n;
  const size = sets.reduce((sum,s) => sum+s.length,0);
  let total = 0n;
  for (let mask=0; mask<1<<sets.length; mask++) {
    let available = size, parity = 0;
    sets.forEach((s,i) => { if (mask & (1<<i)) { available -= s.length; parity ^= 1; } });
    total += (parity ? -1n : 1n) * BigInt(available)**BigInt(length);
  }
  return total;
}
function strength(variants) {
  const bits = Math.log2(Number(variants));
  return { variants, bits, level: bits < 45 ? 'быстро' : bits < 80 ? 'долго' : 'нереально при обычных условиях' };
}
export function passwords(settings = {}, source = browserRandom) {
  const { length=16, count=1 } = settings;
  if (!within(length,6,64)) return {error:'Выберите длину от 6 до 64.'};
  if (!within(count,1,20)) return {error:'Выберите от 1 до 20 паролей.'};
  const sets = groups(settings);
  if (!sets.length) return {error:'Отметьте хотя бы один набор знаков.'};
  const alphabet = sets.join('');
  const values = [];
  // Равномерная выборка всех допустимых строк, без привилегированных позиций.
  while (values.length<count) {
    const value = Array.from({length}, () => alphabet[randomIndex(alphabet.length,source)]).join('');
    if (sets.every(s => [...value].some(c => s.includes(c)))) values.push(value);
  }
  return {values,...strength(combinations(length,sets))};
}
export function phrases(settings = {}, source = browserRandom) {
  const { words=5, count=1, separator='-', latin=false }=settings;
  if (!within(words,4,8)) return {error:'Выберите от 4 до 8 слов.'};
  if (!within(count,1,20)) return {error:'Выберите от 1 до 20 фраз.'};
  if (!SEPARATORS.includes(separator)) return {error:'Выберите разделитель.'};
  const values = Array.from({length:count},()=>Array.from({length:words},()=> {
    const w=DICT[randomIndex(DICT.length,source)];
    return latin ? translit(w) : w;
  }).join(separator));
  return {values,...strength(BigInt(DICT.length)**BigInt(words))};
}
const COMMON = new Set(['password','qwerty','qwerty123','123456','12345678','123456789','111111','admin','admin123','пароль','йцукен','любовь','iloveyou','letmein','000000','password123','123123','abc123']);
const SEQUENCES = ['0123456789','9876543210','abcdefghijklmnopqrstuvwxyz','zyxwvutsrqponmlkjihgfedcba','qwertyuiop','asdfghjkl','zxcvbnm','абвгдеёжзийклмнопрстуфхцчшщъыьэюя','йцукенгшщзхъ','фывапролджэ','ячсмитьбю'];
export function assess(value) {
  if (typeof value !== 'string' || !value.length) return {error:'Введите вымышленный образец, не настоящий пароль.'};
  if ([...value].length>128) return {error:'Для оценки достаточно образца до 128 знаков.'};
  const length = [...value].length, v=value.toLowerCase(), chars=[...v];
  const sets = [/\p{Lu}/u,/\p{Ll}/u,/\d/u,/[^\p{L}\d]/u].filter(re=>re.test(value)).length;
  const repeated = /(.)\1{2}/u.test(v) || /^(.{1,16})\1+$/u.test(v);
  const sequential = chars.some((_,i)=>i<=chars.length-4 && SEQUENCES.some(s=>s.includes(chars.slice(i,i+4).join(''))));
  const common=COMMON.has(v);
  const advice=[];
  if (length<15) advice.push('Сделайте длиннее: не меньше 15 знаков.');
  if (repeated) advice.push('Не повторяйте одни и те же знаки или части.');
  if (sequential) advice.push('Уберите буквы и цифры, идущие подряд.');
  if (common) advice.push('Такой пароль встречается часто. Придумайте другой.');
  if (!advice.length) advice.push('Заметных простых шаблонов нет. Лучше создать случайный пароль.');
  return {length,sets,repeated,sequential,common,advice,level:common || length<10 || repeated || sequential?'Есть слабые места':length<15?'Стоит удлинить':'По этим признакам неплохой'};
}
