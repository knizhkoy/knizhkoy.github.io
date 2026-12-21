// Содержание книжек-занималок и комплектов по возрасту.
// Занималка: maze — клеток вширь, ввысь и размер клетки; way — кто идёт и к чему; odd — три похожих, лишнее, как назвать в ответе.
export const ZANIMALKI = [
  { id: 'zveri', title: 'Звери', age: '4–5 лет', about: 'Лабиринт, лишний предмет, счёт до 4, дорожки, ряды и корова-раскраска.', cover: 'koshka', maze: [5, 5, 11], way: ['krolik', 'morkov'],
    odd: [['koshka sobaka korova', 'myach', 'мяч'], ['krolik svinya koshka', 'mashina', 'машина'], ['yabloko grusha limon', 'sobaka', 'собака']],
    count: [['koshka', 3], ['myach', 2], ['yabloko', 4]], lines: [['sobaka', 'domoy'], ['krolik', 'morkov'], ['pchela', 'zvezda']],
    rows: [['AB', 'koshka sobaka'], ['AB', 'myach yabloko'], ['AB', 'krolik korova']], color: ['korova', 'КОРОВА'] },
  { id: 'zima', title: 'Зима', age: '4–5 лет', about: 'Дед Мороз ищет ёлку, счёт до 4, дорожки, ряды и ёлка-раскраска.', cover: 'snegovik', maze: [5, 5, 11], way: ['dedmoroz', 'elka'],
    odd: [['snegovik elka podarok', 'babochka', 'бабочка'], ['shapka varezhka kurtka', 'limon', 'лимон'], ['shar elka podarok', 'pchela', 'пчела']],
    count: [['elka', 3], ['podarok', 4], ['shar', 2]], lines: [['dedmoroz', 'podarok'], ['snegovik', 'elka'], ['varezhka', 'shapka']],
    rows: [['AB', 'elka snegovik'], ['AB', 'shar podarok'], ['AB', 'shapka varezhka']], color: ['elka', 'ЁЛКА'] },
  { id: 'doroga', title: 'Дорога', age: '5–6 лет', about: 'Машина едет домой, счёт до 6, дорожки, ряды и автобус-раскраска.', cover: 'mashina', maze: [7, 7, 8.4], way: ['mashina', 'domoy'],
    odd: [['mashina avtobus velosiped', 'raketa', 'ракета'], ['shapka kurtka botinki', 'samovar', 'самовар'], ['morkov ogurec tykva', 'yabloko', 'яблоко']],
    count: [['mashina', 5], ['velosiped', 4], ['svetofor', 6]], lines: [['avtobus', 'svetofor'], ['velosiped', 'domoy'], ['raketa', 'luna']],
    rows: [['AAB', 'mashina avtobus'], ['ABC', 'svetofor mashina velosiped'], ['ABB', 'raketa korablik']], color: ['avtobus', 'АВТОБУС'] },
  { id: 'kosmos', title: 'Космос', age: '5–6 лет', about: 'Космонавт ищет ракету, счёт до 6, дорожки, ряды и космонавт-раскраска.', cover: 'raketa', maze: [7, 7, 8.4], way: ['kosmonavt', 'raketa'],
    odd: [['planeta luna sputnik', 'avtobus', 'автобус'], ['zvezda luna planeta', 'tykva', 'тыква'], ['f_krug f_oval f_treugolnik', 'raketa', 'ракета']],
    count: [['zvezda', 6], ['planeta', 4], ['sputnik', 5]], lines: [['raketa', 'luna'], ['sputnik', 'planeta'], ['kosmonavt', 'zvezda']],
    rows: [['ABC', 'zvezda luna planeta'], ['AAB', 'raketa sputnik'], ['ABB', 'luna zvezda']], color: ['kosmonavt', 'КОСМОНАВТ'] },
  { id: 'ogorod', title: 'Сад и огород', age: '6–7 лет', about: 'Лабиринт посложнее, сложение до 8, обвести и прочитать три слова, ряды и яблоко-раскраска.', cover: 'tykva', maze: [9, 9, 6.6], way: ['pchela', 'n6'],
    odd: [['morkov ogurec tykva', 'grusha', 'груша (фрукт)'], ['yabloko grusha limon', 'ogurec', 'огурец (овощ)'], ['pchela babochka filin', 'svinya', 'свинья (не летает)']],
    sums: [['yabloko', 3, 2], ['morkov', 4, 3], ['grusha', 2, 6]], words: [['ГРУША', 'grusha'], ['ЛИМОН', 'limon'], ['ТЫКВА', 'tykva']],
    rows: [['ABC', 'yabloko grusha limon'], ['AAB', 'morkov ogurec'], ['ABB', 'tykva morkov']], color: ['yabloko', 'ЯБЛОКО'] },
  { id: 'les', title: 'Дикие и домашние', age: '6–7 лет', about: 'Лабиринт посложнее, сложение до 8, обвести и прочитать названия трёх животных, ряды и тигр-раскраска.', cover: 'filin', maze: [9, 9, 6.6], way: ['sobaka', 'domoy'],
    odd: [['tigr medved zubr', 'korova', 'корова (домашняя)'], ['filin sterh kurica', 'krolik', 'кролик (не птица)'], ['svinya korova sobaka', 'tigr', 'тигр (дикий)']],
    sums: [['koshka', 2, 4], ['kurica', 5, 3], ['krolik', 3, 4]], words: [['ФИЛИН', 'filin'], ['ЗУБР', 'zubr'], ['МЕДВЕДЬ', 'medved']],
    rows: [['ABC', 'tigr medved filin'], ['AAB', 'zubr sterh'], ['ABB', 'krolik kurica']], color: ['tigr', 'ТИГР'] },
];

/** Комплект: [файл без .pdf, страницы с заданием, страницы с ответом]. Первые шесть с картинками идут на обложку карточки. */
export const KOMPLEKTY = [
  { id: 'zadaniya-4-5-let', age: '4–5 лет', about: 'Лабиринты, найди лишнее, продолжи ряд, соедини по точкам, рисунок по клеточкам и раскраски. Ребёнку читать не нужно: задание объясняет взрослый.', list: [
    ['labirinty/labirint-prostye-1', [1], [2]], ['naydi-lishnee/lishnee-1', [1], [2]], ['raskraski/raskraska-yabloko', [1]], ['naydi-lishnee/ryad-1', [1], [2]], ['risunki-po-kletochkam/kletochki-mini-domik', [1]], ['raskraski/raskraska-zherebenok', [1]],
    ['labirinty/labirint-prostye-4', [1], [2]], ['soedini-po-tochkam/tochki-mashinka', [1], [2]], ['labirinty/labirint-figura-serdechko', [1], [2]], ['raskraski/raskraska-shchenok-s-myachikom', [1]]] },
  { id: 'zadaniya-5-6-let', age: '5–6 лет', about: 'Лабиринты, логика, графический диктант, первые слоги, состав числа 5, рисунок по клеточкам и раскраски.', list: [
    ['labirinty/labirint-srednie-1', [1], [2]], ['naydi-lishnee/lishnee-2', [1], [2]], ['graficheskiy-diktant/diktant-kotik', [1], [2]], ['sostav-chisla/sostav-chisla-5', [1], [2]], ['slogi/slogi-chitaem', [1]], ['raskraski/raskraska-korgi', [1]],
    ['naydi-lishnee/ryad-2', [1], [2]], ['risunki-po-kletochkam/kletochki-gribok', [1]], ['slogi/slogi-soedini-1', [1], [2]], ['labirinty/labirint-srednie-4', [1], [2]], ['raskraski/raskraska-skazka-tri-porosenka', [1]]] },
  { id: 'zadaniya-6-7-let', age: '6–7 лет', about: 'Подготовка к школе: чтение по слогам, лишнее слово, примеры до 10, состав числа 8, диктант наискосок, лабиринты и логика.', list: [
    ['labirinty/labirint-slozhnye-1', [1], [2]], ['lishnee-slovo/slovo-1', [1], [2]], ['sostav-chisla/sostav-chisla-8', [1], [2]], ['graficheskiy-diktant/diktant-raketa', [1], [2]], ['slogi/slogi-soedini-2', [1], [2]], ['raskraski/raskraska-pushkin-kot-uchenyy', [1]],
    ['naydi-lishnee/lishnee-3', [1], [2]], ['primery-1-klass/list-primery-do-10', [1], [5]], ['naydi-lishnee/ryad-3', [1], [2]], ['slogi/slogi-chitaem', [3]], ['labirinty/labirint-slozhnye-4', [1], [2]], ['raskraski/raskraska-skazka-ivan-i-volk', [1]]] },
];
