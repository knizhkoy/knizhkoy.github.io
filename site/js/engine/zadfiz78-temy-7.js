// 16 тем по физике для 7 класса (по 6 сюжетов на тему, уровни 1–3).
import { cel, fmt, G, IMENA, PLOTNOSTI_TVERD, PLOTNOSTI_ZHIDK, sobratZadachu, vybrat, znakRavno } from './zadfiz78-tablicy.js';
import { svgRychag, svgShkala, svgSosudy } from './zadfiz78-svg.js';

const imya = (r) => vybrat(r, IMENA);

const z = (meta) => sobratZadachu(7, meta);

export const TEMY_7_LIST = [
  ['cena-deleniya', 'Цена деления'],
  ['skorost-put-vremya', 'Скорость, путь, время'],
  ['massa-plotnost', 'Масса и плотность'],
  ['sila-tyazhesti-ves', 'Сила тяжести и вес'],
  ['zakon-guka', 'Закон Гука'],
  ['slozhenie-sil', 'Сложение сил'],
  ['trenie', 'Трение'],
  ['davlenie-tverdogo', 'Давление твёрдого тела'],
  ['davlenie-zhidkosti', 'Давление жидкости'],
  ['soobshchayushchiesya-sosudy', 'Сообщающиеся сосуды и пресс'],
  ['sila-arhimeda', 'Сила Архимеда'],
  ['plavanie-tel', 'Плавание тел'],
  ['rabota-moshchnost', 'Работа и мощность'],
  ['rychag', 'Рычаг'],
  ['kpd', 'КПД'],
  ['energiya', 'Энергия'],
];

const CENA_DEL = [
  (r, u) => {
    const step = vybrat(r, [10, 20, 50]);
    const n = vybrat(r, [2, 5, 10]);
    const c = step / n;
    return z({
      tema: 'cena-deleniya', temaNazv: 'Цена деления', syuzhetId: 'cd-1', uroven: 1,
      uslovie: `${imya(r)} держит термометр. Промежуток между соседними подписанными отметками 0 °C и ${step} °C разделён штрихами на ${n} ${n < 5 ? 'равные части' : 'равных частей'}. Найдите цену деления шкалы.`,
      dano: [`a = 0 °C`, `b = ${step} °C`, `n = ${n}`], nayti: 'C',
      formula: 'C = (b − a) : n', podstanovka: `C = (${step} − 0) : ${n} = ${fmt(c)} °C`,
      otvetChislo: c, otvetEd: '°C',
      podskazka: 'Вычтите меньшее число из соседнего большего и разделите на число промежутков между ними.',
      svg: svgShkala(0, step, n, '°C'),    });
  },
  (r) => {
    const a = vybrat(r, [10, 20, 30]);
    const step = vybrat(r, [10, 20]);
    const n = vybrat(r, [2, 4, 5, 10]);
    const c = step / n;
    return z({
      tema: 'cena-deleniya', temaNazv: 'Цена деления', syuzhetId: 'cd-2', uroven: 1,
      uslovie: `На большой демонстрационной линейке промежуток между подписями ${a} см и ${a + step} см разделён на ${n} ${n < 5 ? 'равные части' : 'равных частей'}. Определите цену деления линейки.`,
      dano: [`a = ${a} см`, `b = ${a + step} см`, `n = ${n}`], nayti: 'C',
      formula: 'C = (b − a) : n', podstanovka: `C = (${a + step} − ${a}) : ${n} = ${fmt(c)} см`,
      otvetChislo: c, otvetEd: 'см',
      podskazka: 'Цена деления равна разности двух соседних чисел, делённой на число делений.',
      svg: svgShkala(a, step, n, 'см'),    });
  },
  (r) => {
    const step = vybrat(r, [50, 100, 200]);
    const n = vybrat(r, [5, 10]);
    const c = step / n;
    return z({
      tema: 'cena-deleniya', temaNazv: 'Цена деления', syuzhetId: 'cd-3', uroven: 2,
      uslovie: `${imya(r)} смотрит на мензурку: промежуток между соседними подписями 100 мл и ${100 + step} мл разделён на ${n} ${n < 5 ? 'равные части' : 'равных частей'}. Чему равна цена деления?`,
      dano: [`a = 100 мл`, `b = ${100 + step} мл`, `n = ${n}`], nayti: 'C',
      formula: 'C = (b − a) : n', podstanovka: `C = (${100 + step} − 100) : ${n} = ${fmt(c)} мл`,
      otvetChislo: c, otvetEd: 'мл',
      podskazka: 'Посчитайте разность соседних числовых отметок и разделите на количество делений.',
      svg: svgShkala(100, step, n, 'мл'),    });
  },
  (r) => {
    const step = vybrat(r, [2, 5, 10]);
    const n = vybrat(r, [2, 5, 10]);
    const c = step / n;
    return z({
      tema: 'cena-deleniya', temaNazv: 'Цена деления', syuzhetId: 'cd-4', uroven: 2,
      uslovie: `На шкале динамометра промежуток между подписями 0 Н и ${step} Н разделён на ${n} ${n < 5 ? 'равные части' : 'равных частей'}. Найдите цену деления прибора.`,
      dano: [`a = 0 Н`, `b = ${step} Н`, `n = ${n}`], nayti: 'C',
      formula: 'C = (b − a) : n', podstanovka: `C = (${step} − 0) : ${n} = ${fmt(c)} Н`,
      otvetChislo: c, otvetEd: 'Н',
      podskazka: 'Примените правило нахождения цены деления шкалы: (b − a) : n.',
      svg: svgShkala(0, step, n, 'Н'),    });
  },
  (r) => {
    const step = vybrat(r, [20, 40, 60]);
    const n = vybrat(r, [2, 4, 5, 10]);
    const c = step / n;
    return z({
      tema: 'cena-deleniya', temaNazv: 'Цена деления', syuzhetId: 'cd-5', uroven: 3,
      uslovie: `На спидометре промежуток между подписями 20 км/ч и ${20 + step} км/ч разделён на ${n} ${n < 5 ? 'равные части' : 'равных частей'}. Определите цену деления спидометра.`,
      dano: [`a = 20 км/ч`, `b = ${20 + step} км/ч`, `n = ${n}`], nayti: 'C',
      formula: 'C = (b − a) : n', podstanovka: `C = (${20 + step} − 20) : ${n} = ${fmt(c)} км/ч`,
      otvetChislo: c, otvetEd: 'км/ч',
      podskazka: 'Найдите разность между двумя соседними подписанными значениями и разделите на число делений.',
      svg: svgShkala(20, step, n, 'км/ч'),    });
  },
  (r) => {
    const step = vybrat(r, [10, 20, 50]);
    const n = vybrat(r, [2, 5, 10]);
    const k = cel(r, 1, n - 1);
    const c = step / n;
    const ans = 50 + k * c;
    return z({
      tema: 'cena-deleniya', temaNazv: 'Цена деления', syuzhetId: 'cd-6', uroven: 3,
      uslovie: `На шкале весов промежуток между подписями 50 г и ${50 + step} г разделён на ${n} ${n < 5 ? 'равные части' : 'равных частей'}. Стрелка стоит на ${k}-м штрихе после отметки 50 г. Какую массу показывают весы?`,
      dano: [`a = 50 г`, `b = ${50 + step} г`, `n = ${n}`, `k = ${k}`], nayti: 'm',
      formula: 'C = (b − a) : n; m = a + k · C',
      podstanovka: `C = ${step} : ${n} = ${fmt(c)} г; m = 50 + ${k} · ${fmt(c)} = ${fmt(ans)} г`,
      otvetChislo: ans, otvetEd: 'г',
      podskazka: 'Сначала найдите цену одного деления, затем умножьте её на число делений после отметки 50 г и прибавьте 50 г.',
      svg: svgShkala(50, step, n, 'г'),    });
  },
];

const SKOROST = [
  (r) => {
    const v = cel(r, 2, 12);
    const t = cel(r, 10, 50);
    const s = v * t;
    return z({
      tema: 'skorost-put-vremya', temaNazv: 'Скорость, путь, время', syuzhetId: 'sk-1', uroven: 1,
      uslovie: `${imya(r)} едет на велосипеде равномерно со скоростью ${v} м/с. Какой путь проедет велосипедист за ${t} с?`,
      dano: [`v = ${v} м/с`, `t = ${t} с`], nayti: 's',
      formula: 's = v · t', podstanovka: `s = ${v} · ${t} = ${fmt(s)} м`,
      otvetChislo: s, otvetEd: 'м',
      podskazka: 'При равномерном движении путь равен произведению скорости на время.',
         });
  },
  (r) => {
    const t = cel(r, 2, 5);
    const v = vybrat(r, [40, 50, 60, 70, 72, 80, 90]);
    const s = v * t;
    return z({
      tema: 'skorost-put-vremya', temaNazv: 'Скорость, путь, время', syuzhetId: 'sk-2', uroven: 1,
      uslovie: `Автомобиль проехал ${s} км за ${t} ч. Найдите скорость автомобиля.`,
      dano: [`s = ${s} км`, `t = ${t} ч`], nayti: 'v',
      formula: 'v = s : t', podstanovka: `v = ${s} : ${t} = ${fmt(v)} км/ч`,
      otvetChislo: v, otvetEd: 'км/ч',
      podskazka: 'Разделите пройденный путь на затраченное время.',
    });
  },
  (r) => {
    const v = vybrat(r, [36, 54, 72, 90, 108]);
    const vMs = v / 3.6;
    return z({
      tema: 'skorost-put-vremya', temaNazv: 'Скорость, путь, время', syuzhetId: 'sk-3', uroven: 2,
      uslovie: `Поезд движется со скоростью ${v} км/ч. Выразите эту скорость в м/с.`,
      dano: [`v = ${v} км/ч`], nayti: 'v (м/с)', si: `1 км/ч = 1 : 3,6 м/с`,
      formula: 'v = v₁ : 3,6', podstanovka: `v = ${v} : 3,6 = ${fmt(vMs)} м/с`,
      otvetChislo: vMs, otvetEd: 'м/с',
      podskazka: 'Чтобы перевести скорость из км/ч в м/с, разделите её на 3,6.',
    });
  },
  (r) => {
    const s1 = cel(r, 10, 20) * 10;
    const t1 = cel(r, 30, 50);
    const s2 = cel(r, 8, 18) * 10;
    const t2 = cel(r, 30, 50);
    const vSr = (s1 + s2) / (t1 + t2);
    return z({
      tema: 'skorost-put-vremya', temaNazv: 'Скорость, путь, время', syuzhetId: 'sk-4', uroven: 2,
      uslovie: `Спортсмен пробежал ${s1} м за ${t1} с, а затем ещё ${s2} м за ${t2} с. Найдите среднюю скорость на всём пути.`,
      dano: [`s₁ = ${s1} м`, `t₁ = ${t1} с`, `s₂ = ${s2} м`, `t₂ = ${t2} с`], nayti: 'v_ср',
      formula: 'v_ср = (s₁ + s₂) : (t₁ + t₂)',
      podstanovka: `v_ср = (${s1} + ${s2}) : (${t1} + ${t2}) = ${s1 + s2} : ${t1 + t2} ${znakRavno(vSr)} ${fmt(vSr)} м/с`,
      otvetChislo: vSr, otvetEd: 'м/с',
      podskazka: 'Сложите весь путь и разделите на всё затраченное время.',
    });
  },
  (r) => {
    const t1 = cel(r, 1, 3);
    const v1 = vybrat(r, [40, 50, 60]);
    const t2 = cel(r, 1, 3);
    const v2 = vybrat(r, [70, 80, 90]);
    const vSr = (v1 * t1 + v2 * t2) / (t1 + t2);
    return z({
      tema: 'skorost-put-vremya', temaNazv: 'Скорость, путь, время', syuzhetId: 'sk-5', uroven: 3,
      uslovie: `Автобус ехал ${t1} ч со скоростью ${v1} км/ч и ещё ${t2} ч со скоростью ${v2} км/ч. Найдите среднюю скорость автобуса.`,
      dano: [`t₁ = ${t1} ч`, `v₁ = ${v1} км/ч`, `t₂ = ${t2} ч`, `v₂ = ${v2} км/ч`], nayti: 'v_ср',
      formula: 'v_ср = (v₁·t₁ + v₂·t₂) : (t₁ + t₂)',
      podstanovka: `v_ср = (${v1}·${t1} + ${v2}·${t2}) : (${t1} + ${t2}) = ${v1 * t1 + v2 * t2} : ${t1 + t2} ${znakRavno(vSr)} ${fmt(vSr)} км/ч`,
      otvetChislo: vSr, otvetEd: 'км/ч',
      podskazka: 'Найдите длину каждого участка, сложите их и разделите на общее время.',
    });
  },
  (r) => {
    const v = vybrat(r, [4, 5, 6, 8, 10]);
    const s = v * cel(r, 30, 120);
    const t = s / v;
    return z({
      tema: 'skorost-put-vremya', temaNazv: 'Скорость, путь, время', syuzhetId: 'sk-6', uroven: 2,
      uslovie: `Лыжник проходит ${s} м со скоростью ${v} м/с. Сколько времени займёт этот участок пути?`,
      dano: [`s = ${s} м`, `v = ${v} м/с`], nayti: 't',
      formula: 't = s : v', podstanovka: `t = ${s} : ${v} = ${fmt(t)} с`,
      otvetChislo: t, otvetEd: 'с',
      podskazka: 'Разделите путь на скорость.',
    });
  },
];

const MASSA_PLOTN = [
  (r) => {
    const nazvy = ['свинец', 'медь', 'латунь', 'сталь', 'чугун', 'алюминий', 'стекло'];
    const vesh = vybrat(r, PLOTNOSTI_TVERD.filter((x) => nazvy.includes(x.name)));
    const v = vybrat(r, [0.001, 0.002, 0.004, 0.005, 0.01]);
    const m = vesh.ro * v;
    return z({
      tema: 'massa-plotnost', temaNazv: 'Масса и плотность', syuzhetId: 'mp-1', uroven: 1,
      uslovie: `Найдите массу сплошной детали объёмом ${fmt(v, 3)} м³. Материал детали – ${vesh.name}, плотность ${fmt(vesh.ro, 0)} кг/м³.`,
      dano: [`V = ${fmt(v, 3)} м³`, `ρ = ${fmt(vesh.ro, 0)} кг/м³`], nayti: 'm',
      formula: 'm = ρ · V', podstanovka: `m = ${fmt(vesh.ro, 0)} · ${fmt(v, 3)} = ${fmt(m)} кг`,
      otvetChislo: m, otvetEd: 'кг',
      podskazka: 'Умножьте плотность вещества на объём детали.',
    });
  },
  (r) => {
    const vesh = vybrat(r, PLOTNOSTI_ZHIDK.slice(3));
    const vL = vybrat(r, [2, 5, 10, 20, 50]);
    const v = vL / 1000;
    const m = vesh.ro * v;
    return z({
      tema: 'massa-plotnost', temaNazv: 'Масса и плотность', syuzhetId: 'mp-2', uroven: 1,
      uslovie: `В бак налили ${vL} л жидкости (${vesh.name}, ρ = ${fmt(vesh.ro, 0)} кг/м³). Какова масса этой жидкости?`,
      dano: [`V = ${vL} л`, `ρ = ${fmt(vesh.ro, 0)} кг/м³`], nayti: 'm', si: `${vL} л = ${fmt(v, 3)} м³`,
      formula: 'm = ρ · V', podstanovka: `m = ${fmt(vesh.ro, 0)} · ${fmt(v, 3)} = ${fmt(m)} кг`,
      otvetChislo: m, otvetEd: 'кг',
      podskazka: 'Переведите литры в кубические метры (1 л = 0,001 м³) и умножьте на плотность.',
    });
  },
  (r) => {
    const vesh = vybrat(r, PLOTNOSTI_TVERD.slice(3, 11));
    const vCm = vybrat(r, [50, 100, 200, 250, 500]);
    const mG = (vesh.ro / 1000) * vCm;
    const roKg = (mG / 1000) / (vCm / 1e6);
    return z({
      tema: 'massa-plotnost', temaNazv: 'Масса и плотность', syuzhetId: 'mp-3', uroven: 2,
      uslovie: `Брусок объёмом ${vCm} см³ имеет массу ${fmt(mG, 0)} г. Определите плотность вещества в кг/м³.`,
      dano: [`V = ${vCm} см³`, `m = ${fmt(mG, 0)} г`], nayti: 'ρ',
      si: `m = ${fmt(mG / 1000, 3)} кг; V = ${fmt(vCm / 1e6, 6)} м³`,
      formula: 'ρ = m : V', podstanovka: `ρ = ${fmt(mG / 1000, 3)} : ${fmt(vCm / 1e6, 6)} = ${fmt(roKg, 0)} кг/м³`,
      otvetChislo: roKg, otvetEd: 'кг/м³',
      podskazka: 'Переведите граммы в килограммы, а кубические сантиметры в кубические метры, затем разделите массу на объём.',
    });
  },
  (r) => {
    const vesh = vybrat(r, PLOTNOSTI_ZHIDK.slice(4));
    const m = vybrat(r, [4, 5, 8, 10, 16]);
    const v = m / vesh.ro;
    const vL = v * 1000;
    return z({
      tema: 'massa-plotnost', temaNazv: 'Масса и плотность', syuzhetId: 'mp-4', uroven: 2,
      uslovie: `Какой объём в литрах займёт ${m} кг жидкости (${vesh.name}, ρ = ${fmt(vesh.ro, 0)} кг/м³)?`,
      dano: [`m = ${m} кг`, `ρ = ${fmt(vesh.ro, 0)} кг/м³`], nayti: 'V (л)',
      formula: 'V = m : ρ', si: '1 м³ = 1 000 л', podstanovka: `V = ${m} : ${fmt(vesh.ro, 0)} м³ = (${m} : ${fmt(vesh.ro, 0)}) · 1 000 л ${znakRavno(vL)} ${fmt(vL)} л`,
      otvetChislo: vL, otvetEd: 'л',
      podskazka: 'Найдите объём в м³ делением массы на плотность, затем умножьте на 1 000, чтобы получить литры.',
    });
  },
  (r) => {
    const a = vybrat(r, [10, 20, 40]);
    const b = vybrat(r, [10, 20]);
    const c = vybrat(r, [5, 10]);
    const v = (a * b * c) / 1e6;
    const ro = vybrat(r, [2700, 7800, 2500]);
    const m = ro * v;
    return z({
      tema: 'massa-plotnost', temaNazv: 'Масса и плотность', syuzhetId: 'mp-5', uroven: 3,
      uslovie: `Прямоугольный брусок размерами ${a} см × ${b} см × ${c} см имеет плотность ${fmt(ro, 0)} кг/м³. Найдите его массу.`,
      dano: [`a = ${a} см`, `b = ${b} см`, `c = ${c} см`, `ρ = ${fmt(ro, 0)} кг/м³`], nayti: 'm',
      si: `V = ${fmt(a / 100, 2)} · ${fmt(b / 100, 2)} · ${fmt(c / 100, 2)} = ${fmt(v, 4)} м³`,
      formula: 'm = ρ · V', podstanovka: `m = ${fmt(ro, 0)} · ${fmt(v, 4)} = ${fmt(m)} кг`,
      otvetChislo: m, otvetEd: 'кг',
      podskazka: 'Сначала переведите размеры в метры и вычислите объём параллелепипеда.',
    });
  },
  (r) => {
    const ro = vybrat(r, [800, 1000, 2700, 7800]);
    const gcm = ro / 1000;
    return z({
      tema: 'massa-plotnost', temaNazv: 'Масса и плотность', syuzhetId: 'mp-6', uroven: 1,
      uslovie: `Плотность вещества равна ${fmt(gcm)} г/см³. Выразите её в кг/м³.`,
      dano: [`ρ = ${fmt(gcm)} г/см³`], nayti: 'ρ (кг/м³)', si: '1 г/см³ = 1 000 кг/м³',
      formula: 'ρ = ρ₁ · 1 000', podstanovka: `ρ = ${fmt(gcm)} · 1 000 = ${fmt(ro, 0)} кг/м³`,
      otvetChislo: ro, otvetEd: 'кг/м³',
      podskazka: 'Чтобы перевести плотность из г/см³ в кг/м³, умножьте число на 1 000.',
    });
  },
];

const SILA_TYAZH = [
  (r) => {
    const m = cel(r, 2, 15);
    const f = m * G;
    return z({
      tema: 'sila-tyazhesti-ves', temaNazv: 'Сила тяжести и вес', syuzhetId: 'st-1', uroven: 1,
      uslovie: `Какая сила тяжести действует на рюкзак массой ${m} кг? Примите g = 10 Н/кг.`,
      dano: [`m = ${m} кг`, 'g = 10 Н/кг'], nayti: 'F_тяж',
      formula: 'F_тяж = m · g', podstanovka: `F_тяж = ${m} · 10 = ${fmt(f, 0)} Н`,
      otvetChislo: f, otvetEd: 'Н',
      podskazka: 'Умножьте массу тела на ускорение свободного падения g = 10 Н/кг.',
    });
  },
  (r) => {
    const f = cel(r, 3, 12) * 10;
    const m = f / G;
    return z({
      tema: 'sila-tyazhesti-ves', temaNazv: 'Сила тяжести и вес', syuzhetId: 'st-2', uroven: 1,
      uslovie: `Вес неподвижного ящика на полу равен ${f} Н. Найдите массу ящика (g = 10 Н/кг).`,
      dano: [`P = ${f} Н`, 'g = 10 Н/кг'], nayti: 'm',
      formula: 'm = P : g', podstanovka: `m = ${f} : 10 = ${fmt(m, 0)} кг`,
      otvetChislo: m, otvetEd: 'кг',
      podskazka: 'Для неподвижного тела на горизонтальной опоре P = m · g.',
    });
  },
  (r) => {
    const mG = vybrat(r, [200, 400, 500, 800, 1500]);
    const f = (mG / 1000) * G;
    return z({
      tema: 'sila-tyazhesti-ves', temaNazv: 'Сила тяжести и вес', syuzhetId: 'st-3', uroven: 2,
      uslovie: `${imya(r)} держит пакет с крупой массой ${mG} г. Чему равна сила тяжести, действующая на пакет?`,
      dano: [`m = ${mG} г`, 'g = 10 Н/кг'], nayti: 'F_тяж', si: `m = ${fmt(mG / 1000, 2)} кг`,
      formula: 'F_тяж = m · g', podstanovka: `F_тяж = ${fmt(mG / 1000, 2)} · 10 = ${fmt(f)} Н`,
      otvetChislo: f, otvetEd: 'Н',
      podskazka: 'Сначала переведите массу из граммов в килограммы.',
    });
  },
  (r) => {
    const vL = vybrat(r, [5, 10, 15, 20]);
    const p = (vL / 1000) * 1000 * G;
    return z({
      tema: 'sila-tyazhesti-ves', temaNazv: 'Сила тяжести и вес', syuzhetId: 'st-4', uroven: 2,
      uslovie: `Найдите вес воды объёмом ${vL} л, налитой в ведро (ρ = 1 000 кг/м³, g = 10 Н/кг). Ведро стоит неподвижно.`,
      dano: [`V = ${vL} л`, 'ρ = 1 000 кг/м³', 'g = 10 Н/кг'], nayti: 'P',
      si: `V = ${fmt(vL / 1000, 3)} м³`, formula: 'P = ρ · V · g',
      podstanovka: `P = 1 000 · ${fmt(vL / 1000, 3)} · 10 = ${fmt(p, 0)} Н`,
      otvetChislo: p, otvetEd: 'Н',
      podskazka: 'Найдите массу воды через плотность и объём, затем умножьте на g.',
    });
  },
  (r) => {
    const m = cel(r, 40, 80);
    const f = m * G;
    return z({
      tema: 'sila-tyazhesti-ves', temaNazv: 'Сила тяжести и вес', syuzhetId: 'st-5', uroven: 1,
      uslovie: `Масса ученика ${m} кг. Чему равен вес ученика, спокойно стоящего на полу (g = 10 Н/кг)?`,
      dano: [`m = ${m} кг`, 'g = 10 Н/кг'], nayti: 'P',
      formula: 'P = m · g', podstanovka: `P = ${m} · 10 = ${fmt(f, 0)} Н`,
      otvetChislo: f, otvetEd: 'Н',
      podskazka: 'Вес покоящегося человека численно равен силе тяжести.',
    });
  },
  (r) => {
    const v = vybrat(r, [0.002, 0.005, 0.01]);
    const ro = vybrat(r, [2700, 7800, 8900]);
    const f = ro * v * G;
    return z({
      tema: 'sila-tyazhesti-ves', temaNazv: 'Сила тяжести и вес', syuzhetId: 'st-6', uroven: 3,
      uslovie: `Какая сила тяжести действует на металлический блок объёмом ${fmt(v, 3)} м³ и плотностью ${fmt(ro, 0)} кг/м³?`,
      dano: [`V = ${fmt(v, 3)} м³`, `ρ = ${fmt(ro, 0)} кг/м³`, 'g = 10 Н/кг'], nayti: 'F_тяж',
      formula: 'F_тяж = ρ · V · g', podstanovka: `F_тяж = ${fmt(ro, 0)} · ${fmt(v, 3)} · 10 = ${fmt(f, 0)} Н`,
      otvetChislo: f, otvetEd: 'Н',
      podskazka: 'Замените массу m произведением ρ · V в формуле силы тяжести.',
    });
  },
];

const ZAKON_GUKA = [
  (r) => {
    const k = vybrat(r, [100, 200, 400, 500]);
    const xCm = vybrat(r, [2, 4, 5, 10]);
    const x = xCm / 100;
    const f = k * x;
    return z({
      tema: 'zakon-guka', temaNazv: 'Закон Гука', syuzhetId: 'zg-1', uroven: 1,
      uslovie: `Пружину жёсткостью ${k} Н/м растянули на ${xCm} см. Найдите силу упругости.`,
      dano: [`k = ${k} Н/м`, `x = ${xCm} см`], nayti: 'F_упр', si: `x = ${fmt(x, 2)} м`,
      formula: 'F_упр = k · x', podstanovka: `F_упр = ${k} · ${fmt(x, 2)} = ${fmt(f)} Н`,
      otvetChislo: f, otvetEd: 'Н',
      podskazka: 'Переведите удлинение из сантиметров в метры и умножьте на жёсткость.',
    });
  },
  (r) => {
    const f = vybrat(r, [10, 20, 40, 60]);
    const xCm = vybrat(r, [2, 4, 5, 10]);
    const x = xCm / 100;
    const k = f / x;
    return z({
      tema: 'zakon-guka', temaNazv: 'Закон Гука', syuzhetId: 'zg-2', uroven: 1,
      uslovie: `Под действием силы ${f} Н пружина удлинилась на ${xCm} см. Найдите жёсткость пружины.`,
      dano: [`F_упр = ${f} Н`, `x = ${xCm} см`], nayti: 'k', si: `x = ${fmt(x, 2)} м`,
      formula: 'k = F_упр : x', podstanovka: `k = ${f} : ${fmt(x, 2)} = ${fmt(k, 0)} Н/м`,
      otvetChislo: k, otvetEd: 'Н/м',
      podskazka: 'Выразите жёсткость из закона Гука, не забудьте перевести сантиметры в метры.',
    });
  },
  (r) => {
    const k = vybrat(r, [200, 400, 500]);
    const f = vybrat(r, [10, 20, 40, 50]);
    const xCm = (f / k) * 100;
    return z({
      tema: 'zakon-guka', temaNazv: 'Закон Гука', syuzhetId: 'zg-3', uroven: 2,
      uslovie: `На сколько сантиметров растянется пружина жёсткостью ${k} Н/м под действием силы ${f} Н?`,
      dano: [`k = ${k} Н/м`, `F_упр = ${f} Н`], nayti: 'x (см)',
      formula: 'x = F_упр : k', podstanovka: `x = ${f} : ${k} = ${fmt(f / k, 3)} м = ${fmt(xCm)} см`,
      otvetChislo: xCm, otvetEd: 'см',
      podskazka: 'Найдите удлинение в метрах, затем умножьте на 100 для перевода в сантиметры.',
    });
  },
  (r) => {
    const m = vybrat(r, [1, 2, 4, 5]);
    const k = vybrat(r, [200, 400, 500]);
    const xCm = ((m * G) / k) * 100;
    return z({
      tema: 'zakon-guka', temaNazv: 'Закон Гука', syuzhetId: 'zg-4', uroven: 2,
      uslovie: `К пружине жёсткостью ${k} Н/м подвесили груз массой ${m} кг. Найдите удлинение пружины в сантиметрах (g = 10 Н/кг).`,
      dano: [`k = ${k} Н/м`, `m = ${m} кг`, 'g = 10 Н/кг'], nayti: 'x (см)',
      formula: 'x = (m · g) : k', podstanovka: `x = (${m} · 10) : ${k} = ${fmt(xCm / 100, 3)} м = ${fmt(xCm)} см`,
      otvetChislo: xCm, otvetEd: 'см',
      podskazka: 'Сила упругости уравновешивает силу тяжести груза.',
    });
  },
  (r) => {
    const l0 = vybrat(r, [10, 15, 20]);
    const x = vybrat(r, [2, 4, 5]);
    const k = vybrat(r, [200, 300, 500]);
    const f = k * (x / 100);
    return z({
      tema: 'zakon-guka', temaNazv: 'Закон Гука', syuzhetId: 'zg-5', uroven: 3,
      uslovie: `Пружина длиной ${l0} см растянулась до ${l0 + x} см. Жёсткость пружины ${k} Н/м. Какую силу приложили?`,
      dano: [`l₀ = ${l0} см`, `l = ${l0 + x} см`, `k = ${k} Н/м`], nayti: 'F_упр',
      si: `x = ${l0 + x} − ${l0} = ${x} см = ${fmt(x / 100, 2)} м`,
      formula: 'F_упр = k · (l − l₀)', podstanovka: `F_упр = ${k} · ${fmt(x / 100, 2)} = ${fmt(f)} Н`,
      otvetChislo: f, otvetEd: 'Н',
      podskazka: 'Сначала найдите удлинение пружины как разность конечной и начальной длины.',
    });
  },
  (r) => {
    const k = vybrat(r, [100, 250, 500]);
    const xCm = vybrat(r, [4, 6, 8]);
    const m = (k * (xCm / 100)) / G;
    return z({
      tema: 'zakon-guka', temaNazv: 'Закон Гука', syuzhetId: 'zg-6', uroven: 3,
      uslovie: `Груз какой массы надо подвесить к пружине жёсткостью ${k} Н/м, чтобы она растянулась на ${xCm} см?`,
      dano: [`k = ${k} Н/м`, `x = ${xCm} см`, 'g = 10 Н/кг'], nayti: 'm',
      si: `x = ${fmt(xCm / 100, 2)} м`, formula: 'm = (k · x) : g',
      podstanovka: `m = (${k} · ${fmt(xCm / 100, 2)}) : 10 = ${fmt(m)} кг`,
      otvetChislo: m, otvetEd: 'кг',
      podskazka: 'Найдите силу упругости по закону Гука и разделите на g.',
    });
  },
];

const SLOZHENIE_SIL = [
  (r) => {
    const f1 = cel(r, 10, 40);
    const f2 = cel(r, 10, 40);
    return z({
      tema: 'slozhenie-sil', temaNazv: 'Сложение сил', syuzhetId: 'ss-1', uroven: 1,
      uslovie: `Двое ребят тянут санки в одну сторону с силами ${f1} Н и ${f2} Н. Найдите равнодействующую силу.`,
      dano: [`F₁ = ${f1} Н`, `F₂ = ${f2} Н`], nayti: 'R',
      formula: 'R = F₁ + F₂', podstanovka: `R = ${f1} + ${f2} = ${f1 + f2} Н`,
      otvetChislo: f1 + f2, otvetEd: 'Н',
      podskazka: 'Когда силы направлены в одну сторону вдоль одной прямой, их модули складывают.',
    });
  },
  (r) => {
    const f1 = cel(r, 30, 80);
    const f2 = cel(r, 10, f1 - 5);
    return z({
      tema: 'slozhenie-sil', temaNazv: 'Сложение сил', syuzhetId: 'ss-2', uroven: 1,
      uslovie: `Две силы ${f1} Н и ${f2} Н действуют вдоль одной прямой в противоположные стороны. Найдите модуль равнодействующей.`,
      dano: [`F₁ = ${f1} Н`, `F₂ = ${f2} Н`], nayti: 'R',
      formula: 'R = F₁ − F₂', podstanovka: `R = ${f1} − ${f2} = ${f1 - f2} Н`,
      otvetChislo: f1 - f2, otvetEd: 'Н',
      podskazka: 'Из большей силы вычтите меньшую.',
    });
  },
  (r) => {
    const f1 = cel(r, 15, 35);
    const f2 = cel(r, 10, 25);
    const f3 = cel(r, 5, 20);
    const rVal = Math.abs(f1 + f2 - f3);
    return z({
      tema: 'slozhenie-sil', temaNazv: 'Сложение сил', syuzhetId: 'ss-3', uroven: 2,
      uslovie: `Вправо на тележку действуют силы ${f1} Н и ${f2} Н, а влево – сила ${f3} Н. Найдите модуль равнодействующей.`,
      dano: [`F₁ = ${f1} Н`, `F₂ = ${f2} Н`, `F₃ = ${f3} Н`], nayti: 'R',
      formula: 'R = |F₁ + F₂ − F₃|', podstanovka: `R = |${f1} + ${f2} − ${f3}| = ${rVal} Н`,
      otvetChislo: rVal, otvetEd: 'Н',
      podskazka: 'Сначала сложите силы, направленные в одну сторону, затем вычтите встречную.',
    });
  },
  (r) => {
    const f1 = cel(r, 20, 50);
    const rVal = cel(r, 60, 90);
    const f2 = rVal - f1;
    return z({
      tema: 'slozhenie-sil', temaNazv: 'Сложение сил', syuzhetId: 'ss-4', uroven: 2,
      uslovie: `Две сонаправленные силы дают равнодействующую ${rVal} Н. Одна из сил равна ${f1} Н. Найдите вторую силу.`,
      dano: [`R = ${rVal} Н`, `F₁ = ${f1} Н`], nayti: 'F₂',
      formula: 'F₂ = R − F₁', podstanovka: `F₂ = ${rVal} − ${f1} = ${f2} Н`,
      otvetChislo: f2, otvetEd: 'Н',
      podskazka: 'Вычтите известную силу из равнодействующей.',
    });
  },
  (r) => {
    const m = cel(r, 2, 6);
    const fV = m * G + cel(r, 5, 20);
    const res = fV - m * G;
    return z({
      tema: 'slozhenie-sil', temaNazv: 'Сложение сил', syuzhetId: 'ss-5', uroven: 3,
      uslovie: `Груз массой ${m} кг поднимают вертикально вверх силой ${fV} Н. Найдите модуль равнодействующей (g = 10 Н/кг).`,
      dano: [`m = ${m} кг`, `F = ${fV} Н`, 'g = 10 Н/кг'], nayti: 'R',
      formula: 'R = F − m · g', podstanovka: `R = ${fV} − ${m} · 10 = ${res} Н`,
      otvetChislo: res, otvetEd: 'Н',
      podskazka: 'Найдите силу тяжести, направленную вниз, и вычтите её из силы, направленной вверх.',
    });
  },
  (r) => {
    const f1 = cel(r, 10, 30);
    const f2 = cel(r, 10, 30);
    const sum = f1 + f2;
    return z({
      tema: 'slozhenie-sil', temaNazv: 'Сложение сил', syuzhetId: 'ss-6', uroven: 2,
      uslovie: `На канат вправо действуют двое ребят с силами ${f1} Н и ${f2} Н. Какую силу нужно приложить влево, чтобы канат остался в равновесии?`,
      dano: [`F₁ = ${f1} Н`, `F₂ = ${f2} Н`], nayti: 'F₃',
      formula: 'F₃ = F₁ + F₂', podstanovka: `F₃ = ${f1} + ${f2} = ${sum} Н`,
      otvetChislo: sum, otvetEd: 'Н',
      podskazka: 'Для равновесия встречная сила равна сумме двух сил справа.',
    });
  },
];

const TRENIE = [
  (r) => {
    const mu = vybrat(r, [0.1, 0.2, 0.3, 0.4, 0.5]);
    const n = vybrat(r, [20, 40, 50, 100]);
    const f = mu * n;
    return z({
      tema: 'trenie', temaNazv: 'Трение', syuzhetId: 'tr-1', uroven: 1,
      uslovie: `Брусок равномерно тянут по горизонтальному столу. Брусок давит на стол с силой ${n} Н, коэффициент трения скольжения равен ${fmt(mu, 1)}. Найдите силу трения.`,
      dano: [`N = ${n} Н`, `μ = ${fmt(mu, 1)}`], nayti: 'F_тр',
      formula: 'F_тр = μ · N', podstanovka: `F_тр = ${fmt(mu, 1)} · ${n} = ${fmt(f)} Н`,
      otvetChislo: f, otvetEd: 'Н',
      podskazka: 'Сила трения скольжения равна произведению коэффициента трения на силу реакции опоры.',
    });
  },
  (r) => {
    const m = vybrat(r, [2, 4, 5, 10, 20]);
    const mu = vybrat(r, [0.1, 0.2, 0.3, 0.4]);
    const f = mu * m * G;
    return z({
      tema: 'trenie', temaNazv: 'Трение', syuzhetId: 'tr-2', uroven: 1,
      uslovie: `Ящик массой ${m} кг тянут равномерно по полу (μ = ${fmt(mu, 1)}, g = 10 Н/кг). Найдите силу трения.`,
      dano: [`m = ${m} кг`, `μ = ${fmt(mu, 1)}`, 'g = 10 Н/кг'], nayti: 'F_тр',
      formula: 'F_тр = μ · m · g', podstanovka: `F_тр = ${fmt(mu, 1)} · ${m} · 10 = ${fmt(f)} Н`,
      otvetChislo: f, otvetEd: 'Н',
      podskazka: 'На горизонтальной поверхности N = m · g.',
    });
  },
  (r) => {
    const mu = vybrat(r, [0.2, 0.25, 0.4, 0.5]);
    const m = vybrat(r, [4, 5, 10, 20]);
    const f = mu * m * G;
    return z({
      tema: 'trenie', temaNazv: 'Трение', syuzhetId: 'tr-3', uroven: 2,
      uslovie: `Чтобы равномерно двигать по столу брусок массой ${m} кг, ${imya(r)} прикладывает горизонтальную силу ${fmt(f)} Н. Найдите коэффициент трения.`,
      dano: [`m = ${m} кг`, `F = ${fmt(f)} Н`, 'g = 10 Н/кг'], nayti: 'μ',
      formula: 'μ = F : (m · g)', podstanovka: `μ = ${fmt(f)} : (${m} · 10) = ${fmt(mu, 2)}`,
      otvetChislo: mu, otvetEd: '',
      podskazka: 'При равномерном движении сила тяги равна силе трения. Разделите её на вес бруска.',
    });
  },
  (r) => {
    const mu = vybrat(r, [0.2, 0.3, 0.5]);
    const f = vybrat(r, [12, 18, 24, 30]);
    const m = f / (mu * G);
    return z({
      tema: 'trenie', temaNazv: 'Трение', syuzhetId: 'tr-4', uroven: 2,
      uslovie: `При равномерном перемещении груза по полу (μ = ${fmt(mu, 1)}) сила трения равна ${f} Н. Найдите массу груза.`,
      dano: [`μ = ${fmt(mu, 1)}`, `F_тр = ${f} Н`, 'g = 10 Н/кг'], nayti: 'm',
      formula: 'm = F_тр : (μ · g)', podstanovka: `m = ${f} : (${fmt(mu, 1)} · 10) = ${fmt(m)} кг`,
      otvetChislo: m, otvetEd: 'кг',
      podskazka: 'Выразите массу из формулы F_тр = μ · m · g.',
    });
  },
  (r) => {
    const m = vybrat(r, [5, 10, 15]);
    const mu = vybrat(r, [0.1, 0.2]);
    const f = mu * m * G;
    return z({
      tema: 'trenie', temaNazv: 'Трение', syuzhetId: 'tr-5', uroven: 3,
      uslovie: `Санки с грузом общей массой ${m} кг везут равномерно по снегу (μ = ${fmt(mu, 1)}). Какая сила тяги нужна в горизонтальном направлении?`,
      dano: [`m = ${m} кг`, `μ = ${fmt(mu, 1)}`, 'g = 10 Н/кг'], nayti: 'F',
      formula: 'F = F_тр = μ · m · g', podstanovka: `F = ${fmt(mu, 1)} · ${m} · 10 = ${fmt(f)} Н`,
      otvetChislo: f, otvetEd: 'Н',
      podskazka: 'При постоянной скорости сила тяги уравновешивает силу трения.',
    });
  },
  (r) => {
    const m = vybrat(r, [2, 4, 5]);
    const mu = 0.2;
    const fT = mu * m * G;
    const fApp = fT + cel(r, 2, 10);
    const rez = fApp - fT;
    return z({
      tema: 'trenie', temaNazv: 'Трение', syuzhetId: 'tr-6', uroven: 3,
      uslovie: `Брусок массой ${m} кг тянут по полу с силой ${fmt(fApp)} Н (μ = 0,2). Найдите равнодействующую силу в горизонтальном направлении.`,
      dano: [`m = ${m} кг`, `F = ${fmt(fApp)} Н`, 'μ = 0,2', 'g = 10 Н/кг'], nayti: 'R',
      formula: 'F_тр = μ · m · g; R = F − F_тр',
      podstanovka: `F_тр = 0,2 · ${m} · 10 = ${fmt(fT)} Н; R = ${fmt(fApp)} − ${fmt(fT)} = ${fmt(rez)} Н`,
      otvetChislo: rez, otvetEd: 'Н',
      podskazka: 'Сначала вычислите силу трения, затем вычтите её из силы тяги.',
    });
  },
];

const DAVL_TV = [
  (r) => {
    const f = vybrat(r, [200, 400, 600, 800, 1000]);
    const s = vybrat(r, [0.2, 0.4, 0.5, 2, 4]);
    const p = f / s;
    return z({
      tema: 'davlenie-tverdogo', temaNazv: 'Давление твёрдого тела', syuzhetId: 'dt-1', uroven: 1,
      uslovie: `Сила ${f} Н действует перпендикулярно на поверхность площадью ${fmt(s, 1)} м². Найдите давление.`,
      dano: [`F = ${f} Н`, `S = ${fmt(s, 1)} м²`], nayti: 'p',
      formula: 'p = F : S', podstanovka: `p = ${f} : ${fmt(s, 1)} = ${fmt(p, 0)} Па`,
      otvetChislo: p, otvetEd: 'Па',
      podskazka: 'Давление равно отношению силы к площади опоры.',
    });
  },
  (r) => {
    const m = vybrat(r, [40, 50, 60, 70]);
    const s = vybrat(r, [0.02, 0.04, 0.05]);
    const p = (m * G) / s;
    return z({
      tema: 'davlenie-tverdogo', temaNazv: 'Давление твёрдого тела', syuzhetId: 'dt-2', uroven: 2,
      uslovie: `${imya(r)} массой ${m} кг стоит на полу. Общая площадь подошв ${fmt(s, 2)} м². Найдите давление на пол (в кПа).`,
      dano: [`m = ${m} кг`, `S = ${fmt(s, 2)} м²`, 'g = 10 Н/кг'], nayti: 'p (кПа)',
      formula: 'p = (m · g) : S', podstanovka: `p = (${m} · 10) : ${fmt(s, 2)} = ${fmt(p, 0)} Па = ${fmt(p / 1000)} кПа`,
      otvetChislo: p / 1000, otvetEd: 'кПа',
      podskazka: 'Найдите вес человека F = m · g, разделите на площадь и переведите Па в кПа (разделите на 1 000).',
    });
  },
  (r) => {
    const p = vybrat(r, [2000, 4000, 5000]);
    const s = vybrat(r, [0.5, 1.5, 2, 4]);
    const f = p * s;
    return z({
      tema: 'davlenie-tverdogo', temaNazv: 'Давление твёрдого тела', syuzhetId: 'dt-3', uroven: 1,
      uslovie: `Какая сила действует на плиту площадью ${fmt(s, 1)} м², если давление на неё равно ${fmt(p, 0)} Па?`,
      dano: [`p = ${fmt(p, 0)} Па`, `S = ${fmt(s, 1)} м²`], nayti: 'F',
      formula: 'F = p · S', podstanovka: `F = ${fmt(p, 0)} · ${fmt(s, 1)} = ${fmt(f, 0)} Н`,
      otvetChislo: f, otvetEd: 'Н',
      podskazka: 'Умножьте давление на площадь поверхности.',
    });
  },
  (r) => {
    const f = vybrat(r, [100, 200, 500]);
    const sCm = vybrat(r, [20, 50, 100, 250]);
    const p = f / (sCm / 10000);
    return z({
      tema: 'davlenie-tverdogo', temaNazv: 'Давление твёрдого тела', syuzhetId: 'dt-4', uroven: 2,
      uslovie: `Груз весом ${f} Н опирается на площадку площадью ${sCm} см². Найдите давление в кПа.`,
      dano: [`F = ${f} Н`, `S = ${sCm} см²`], nayti: 'p (кПа)',
      si: `S = ${fmt(sCm / 10000, 4)} м²`, formula: 'p = F : S',
      podstanovka: `p = ${f} : ${fmt(sCm / 10000, 4)} = ${fmt(p, 0)} Па = ${fmt(p / 1000)} кПа`,
      otvetChislo: p / 1000, otvetEd: 'кПа',
      podskazka: 'Переведите см² в м² (1 см² = 0,0001 м²), затем найдите давление.',
    });
  },
  (r) => {
    const f = vybrat(r, [600, 800, 1200]);
    const p = vybrat(r, [2000, 4000, 6000]);
    const s = f / p;
    return z({
      tema: 'davlenie-tverdogo', temaNazv: 'Давление твёрдого тела', syuzhetId: 'dt-5', uroven: 2,
      uslovie: `Найдите площадь опоры, если сила ${f} Н создаёт на неё давление ${fmt(p, 0)} Па.`,
      dano: [`F = ${f} Н`, `p = ${fmt(p, 0)} Па`], nayti: 'S',
      formula: 'S = F : p', podstanovka: `S = ${f} : ${fmt(p, 0)} ${znakRavno(s)} ${fmt(s)} м²`,
      otvetChislo: s, otvetEd: 'м²',
      podskazka: 'Разделите силу на давление.',
    });
  },
  (r) => {
    const m = vybrat(r, [50, 60, 80]);
    const sOne = vybrat(r, [0.1, 0.15, 0.2]);
    const p = (m * G) / (2 * sOne);
    return z({
      tema: 'davlenie-tverdogo', temaNazv: 'Давление твёрдого тела', syuzhetId: 'dt-6', uroven: 3,
      uslovie: `Лыжник массой ${m} кг стоит на двух лыжах. Площадь одной лыжи ${fmt(sOne, 2)} м². Найдите давление на снег.`,
      dano: [`m = ${m} кг`, `S₁ = ${fmt(sOne, 2)} м²`, 'g = 10 Н/кг'], nayti: 'p',
      si: `S = 2 · ${fmt(sOne, 2)} = ${fmt(2 * sOne, 2)} м²`,
      formula: 'p = (m · g) : (2 · S₁)', podstanovka: `p = ${m * G} : ${fmt(2 * sOne, 2)} ${znakRavno(p)} ${fmt(p, 0)} Па`,
      otvetChislo: p, otvetEd: 'Па', dec: 0,
      podskazka: 'Не забудьте учесть площадь двух лыж.',
    });
  },
];

const DAVL_ZH = [
  (r) => {
    const h = vybrat(r, [0.5, 1, 1.5, 2, 3, 5]);
    const p = 1000 * G * h;
    return z({
      tema: 'davlenie-zhidkosti', temaNazv: 'Давление жидкости', syuzhetId: 'dz-1', uroven: 1,
      uslovie: `Найдите гидростатическое давление воды на глубине ${fmt(h, 1)} м (ρ = 1 000 кг/м³, g = 10 Н/кг).`,
      dano: [`h = ${fmt(h, 1)} м`, 'ρ = 1 000 кг/м³', 'g = 10 Н/кг'], nayti: 'p',
      formula: 'p = ρ · g · h', podstanovka: `p = 1 000 · 10 · ${fmt(h, 1)} = ${fmt(p, 0)} Па`,
      otvetChislo: p, otvetEd: 'Па',
      podskazka: 'Давление столба жидкости вычисляется по формуле p = ρ · g · h.',
    });
  },
  (r) => {
    const pKpa = vybrat(r, [20, 40, 50, 80, 100]);
    const h = (pKpa * 1000) / (1000 * G);
    return z({
      tema: 'davlenie-zhidkosti', temaNazv: 'Давление жидкости', syuzhetId: 'dz-2', uroven: 1,
      uslovie: `На какой глубине в озере давление воды равно ${pKpa} кПа (без учёта атмосферного, ρ = 1 000 кг/м³)?`,
      dano: [`p = ${pKpa} кПа`, 'ρ = 1 000 кг/м³', 'g = 10 Н/кг'], nayti: 'h',
      si: `p = ${fmt(pKpa * 1000, 0)} Па`, formula: 'h = p : (ρ · g)',
      podstanovka: `h = ${fmt(pKpa * 1000, 0)} : (1 000 · 10) = ${fmt(h)} м`,
      otvetChislo: h, otvetEd: 'м',
      podskazka: 'Переведите кПа в Па и разделите на произведение ρ · g.',
    });
  },
  (r) => {
    const hCm = vybrat(r, [20, 40, 50, 80]);
    const vesh = vybrat(r, PLOTNOSTI_ZHIDK.slice(4));
    const p = vesh.ro * G * (hCm / 100);
    return z({
      tema: 'davlenie-zhidkosti', temaNazv: 'Давление жидкости', syuzhetId: 'dz-3', uroven: 2,
      uslovie: `В сосуд налита жидкость (${vesh.name}, ρ = ${fmt(vesh.ro, 0)} кг/м³), высота её столба ${hCm} см. Найдите давление на дно.`,
      dano: [`h = ${hCm} см`, `ρ = ${fmt(vesh.ro, 0)} кг/м³`, 'g = 10 Н/кг'], nayti: 'p',
      si: `h = ${fmt(hCm / 100, 2)} м`, formula: 'p = ρ · g · h',
      podstanovka: `p = ${fmt(vesh.ro, 0)} · 10 · ${fmt(hCm / 100, 2)} = ${fmt(p, 0)} Па`,
      otvetChislo: p, otvetEd: 'Па',
      podskazka: 'Переведите высоту столба из сантиметров в метры.',
    });
  },
  (r) => {
    const h = vybrat(r, [0.5, 1, 2]);
    const ro = vybrat(r, [800, 930, 1030, 1260]);
    const p = ro * G * h;
    return z({
      tema: 'davlenie-zhidkosti', temaNazv: 'Давление жидкости', syuzhetId: 'dz-4', uroven: 2,
      uslovie: `На глубине ${fmt(h, 1)} м давление жидкости (без учёта атмосферного) равно ${fmt(p, 0)} Па. Найдите плотность жидкости.`,
      dano: [`h = ${fmt(h, 1)} м`, `p = ${fmt(p, 0)} Па`, 'g = 10 Н/кг'], nayti: 'ρ',
      formula: 'ρ = p : (g · h)', podstanovka: `ρ = ${fmt(p, 0)} : (10 · ${fmt(h, 1)}) = ${fmt(ro, 0)} кг/м³`,
      otvetChislo: ro, otvetEd: 'кг/м³',
      podskazka: 'Выразите плотность из формулы гидростатического давления.',
    });
  },
  (r) => {
    const h = vybrat(r, [0.5, 1, 1.5]);
    const s = vybrat(r, [0.5, 1, 2]);
    const f = 1000 * G * h * s;
    return z({
      tema: 'davlenie-zhidkosti', temaNazv: 'Давление жидкости', syuzhetId: 'dz-5', uroven: 3,
      uslovie: `В бак с площадью дна ${fmt(s, 1)} м² налита вода (ρ = 1 000 кг/м³) высотой ${fmt(h)} м. С какой силой вода давит на дно?`,
      dano: [`S = ${fmt(s, 1)} м²`, `h = ${fmt(h)} м`, 'ρ = 1 000 кг/м³', 'g = 10 Н/кг'], nayti: 'F',
      formula: 'p = ρ · g · h; F = p · S',
      podstanovka: `p = 1 000 · 10 · ${fmt(h)} = ${fmt(10000 * h, 0)} Па; F = ${fmt(10000 * h, 0)} · ${fmt(s, 1)} = ${fmt(f, 0)} Н`,
      otvetChislo: f, otvetEd: 'Н',
      podskazka: 'Сначала найдите давление на дно, затем умножьте его на площадь дна.',
    });
  },
  (r) => {
    const h1 = vybrat(r, [5, 10, 15, 20]);
    const d = vybrat(r, [5, 10, 15, 20, 25]);
    const h2 = h1 + d;
    const p = 1000 * G * (d / 100);
    return z({
      tema: 'davlenie-zhidkosti', temaNazv: 'Давление жидкости', syuzhetId: 'dz-6', uroven: 3,
      uslovie: `В аквариуме вода (ρ = 1 000 кг/м³). Насколько давление воды на глубине ${h2} см больше, чем на глубине ${h1} см?`,
      dano: [`h₁ = ${h1} см`, `h₂ = ${h2} см`, 'ρ = 1 000 кг/м³', 'g = 10 Н/кг'], nayti: 'Δp',
      si: `Δh = ${h2} − ${h1} = ${d} см = ${fmt(d / 100)} м`, formula: 'Δp = ρ · g · (h₂ − h₁)',
      podstanovka: `Δp = 1 000 · 10 · ${fmt(d / 100)} = ${fmt(p, 0)} Па`,
      otvetChislo: p, otvetEd: 'Па',
      podskazka: 'Найдите разность глубин в метрах и подставьте в формулу давления жидкости.',
    });
  },
];

const SOSUDY_PRESS = [
  (r) => {
    const f1 = vybrat(r, [20, 40, 50, 100]);
    const k = vybrat(r, [4, 5, 10, 20]);
    const f2 = f1 * k;
    return z({
      tema: 'soobshchayushchiesya-sosudy', temaNazv: 'Сообщающиеся сосуды и пресс', syuzhetId: 'sp-1', uroven: 1,
      uslovie: `Площадь большого поршня гидравлического пресса в ${k} раз больше площади малого. На малый поршень действует сила ${f1} Н. Какая сила получится на большом поршне?`,
      dano: [`S₂ : S₁ = ${k}`, `F₁ = ${f1} Н`], nayti: 'F₂',
      formula: 'F₂ : F₁ = S₂ : S₁', podstanovka: `F₂ = ${f1} · ${k} = ${fmt(f2, 0)} Н`,
      otvetChislo: f2, otvetEd: 'Н',
      podskazka: 'Гидравлический пресс даёт выигрыш в силе во столько раз, во сколько раз площадь большего поршня больше меньшего.',
    });
  },
  (r) => {
    const s1 = vybrat(r, [10, 20, 25]);
    const s2 = s1 * vybrat(r, [4, 5, 8, 10]);
    const f1 = vybrat(r, [50, 100, 150]);
    const f2 = f1 * (s2 / s1);
    return z({
      tema: 'soobshchayushchiesya-sosudy', temaNazv: 'Сообщающиеся сосуды и пресс', syuzhetId: 'sp-2', uroven: 2,
      uslovie: `Поршни гидравлической машины имеют площади ${s1} см² и ${s2} см². На малый поршень давят силой ${f1} Н. Найдите силу на большом поршне.`,
      dano: [`S₁ = ${s1} см²`, `S₂ = ${s2} см²`, `F₁ = ${f1} Н`], nayti: 'F₂',
      formula: 'F₂ = F₁ · (S₂ : S₁)', podstanovka: `F₂ = ${f1} · (${s2} : ${s1}) = ${fmt(f2, 0)} Н`,
      otvetChislo: f2, otvetEd: 'Н',
      podskazka: 'В отношении площадей единицы сокращаются, поэтому можно делить см² на см².',
    });
  },
  (r) => {
    const hV = vybrat(r, [16, 20, 24, 32]);
    const hK = hV * (1000 / 800);
    return z({
      tema: 'soobshchayushchiesya-sosudy', temaNazv: 'Сообщающиеся сосуды и пресс', syuzhetId: 'sp-3', uroven: 2,
      uslovie: `В сообщающихся сосудах находятся вода (1 000 кг/м³) и керосин (800 кг/м³). Высота столба воды над уровнем границы раздела ${hV} см. Найдите высоту столба керосина над этой границей.`,
      dano: [`h₁ = ${hV} см`, 'ρ₁ = 1 000 кг/м³', 'ρ₂ = 800 кг/м³'], nayti: 'h₂',
      formula: 'ρ₁ · h₁ = ρ₂ · h₂', podstanovka: `h₂ = (1 000 · ${hV}) : 800 = ${fmt(hK)} см`,
      otvetChislo: hK, otvetEd: 'см',
      podskazka: 'Высоты разнородных жидкостей обратно пропорциональны их плотностям.',
      svg: svgSosudy('керосин', 'вода'),    });
  },
  (r) => {
    const f2 = vybrat(r, [1000, 2000, 4000]);
    const k = vybrat(r, [10, 20, 25]);
    const f1 = f2 / k;
    return z({
      tema: 'soobshchayushchiesya-sosudy', temaNazv: 'Сообщающиеся сосуды и пресс', syuzhetId: 'sp-4', uroven: 2,
      uslovie: `Площадь большого поршня в ${k} раз больше малого. Какую силу надо приложить к малому поршню, чтобы получить силу ${fmt(f2, 0)} Н?`,
      dano: [`S₂ : S₁ = ${k}`, `F₂ = ${fmt(f2, 0)} Н`], nayti: 'F₁',
      formula: 'F₁ = F₂ : (S₂ : S₁)', podstanovka: `F₁ = ${fmt(f2, 0)} : ${k} = ${fmt(f1, 0)} Н`,
      otvetChislo: f1, otvetEd: 'Н',
      podskazka: 'Разделите силу на большом поршне на отношение площадей.',
    });
  },
  (r) => {
    const s1 = vybrat(r, [10, 20]);
    const f1 = vybrat(r, [100, 200]);
    const f2 = vybrat(r, [1000, 2000]);
    const s2 = s1 * (f2 / f1);
    return z({
      tema: 'soobshchayushchiesya-sosudy', temaNazv: 'Сообщающиеся сосуды и пресс', syuzhetId: 'sp-5', uroven: 3,
      uslovie: `Малый поршень площадью ${s1} см² давит силой ${f1} Н. Какой должна быть площадь большого поршня (в см²), чтобы получить силу ${fmt(f2, 0)} Н?`,
      dano: [`S₁ = ${s1} см²`, `F₁ = ${f1} Н`, `F₂ = ${fmt(f2, 0)} Н`], nayti: 'S₂',
      formula: 'S₂ = S₁ · (F₂ : F₁)', podstanovka: `S₂ = ${s1} · (${fmt(f2, 0)} : ${f1}) = ${fmt(s2, 0)} см²`,
      otvetChislo: s2, otvetEd: 'см²',
      podskazka: 'Во сколько раз больше нужна сила, во столько раз больше должна быть площадь поршня.',
    });
  },
  (r) => {
    const hK = vybrat(r, [10, 20, 25, 30]);
    const hV = hK * (800 / 1000);
    return z({
      tema: 'soobshchayushchiesya-sosudy', temaNazv: 'Сообщающиеся сосуды и пресс', syuzhetId: 'sp-6', uroven: 3,
      uslovie: `В одном колене сообщающихся сосудов над границей раздела находится столб керосина (800 кг/м³) высотой ${hK} см. Какой высоты столб воды (1 000 кг/м³) в другом колене над этим уровнем уравновесит его?`,
      dano: [`h₁ = ${hK} см`, 'ρ₁ = 800 кг/м³', 'ρ₂ = 1 000 кг/м³'], nayti: 'h₂',
      formula: 'ρ₁ · h₁ = ρ₂ · h₂', podstanovka: `h₂ = (800 · ${hK}) : 1 000 = ${fmt(hV)} см`,
      otvetChislo: hV, otvetEd: 'см',
      podskazka: 'Приравняйте гидростатические давления двух столбов жидкости.',
      svg: svgSosudy('керосин', 'вода'),    });
  },
];

const ARHIMED = [
  (r) => {
    const v = vybrat(r, [0.002, 0.005, 0.01, 0.02, 0.05]);
    const f = 1000 * G * v;
    return z({
      tema: 'sila-arhimeda', temaNazv: 'Сила Архимеда', syuzhetId: 'sa-1', uroven: 1,
      uslovie: `Какая выталкивающая сила действует на камень объёмом ${fmt(v, 3)} м³, полностью погружённый в воду (ρ = 1 000 кг/м³)?`,
      dano: [`V = ${fmt(v, 3)} м³`, 'ρ_ж = 1 000 кг/м³', 'g = 10 Н/кг'], nayti: 'F_А',
      formula: 'F_А = ρ_ж · g · V', podstanovka: `F_А = 1 000 · 10 · ${fmt(v, 3)} = ${fmt(f, 0)} Н`,
      otvetChislo: f, otvetEd: 'Н',
      podskazka: 'Умножьте плотность жидкости на g и на объём погружённой части тела.',
    });
  },
  (r) => {
    const v = vybrat(r, [0.004, 0.01, 0.02]);
    const vesh = vybrat(r, PLOTNOSTI_ZHIDK.slice(4));
    const f = vesh.ro * G * v;
    return z({
      tema: 'sila-arhimeda', temaNazv: 'Сила Архимеда', syuzhetId: 'sa-2', uroven: 2,
      uslovie: `Деталь объёмом ${fmt(v, 3)} м³ полностью погружена в жидкость (${vesh.name}, ρ = ${fmt(vesh.ro, 0)} кг/м³). Найдите силу Архимеда.`,
      dano: [`V = ${fmt(v, 3)} м³`, `ρ_ж = ${fmt(vesh.ro, 0)} кг/м³`, 'g = 10 Н/кг'], nayti: 'F_А',
      formula: 'F_А = ρ_ж · g · V', podstanovka: `F_А = ${fmt(vesh.ro, 0)} · 10 · ${fmt(v, 3)} = ${fmt(f, 0)} Н`,
      otvetChislo: f, otvetEd: 'Н',
      podskazka: 'Подставьте плотность именно той жидкости, в которую погружено тело.',
    });
  },
  (r) => {
    const pVozd = cel(r, 20, 60);
    const pVod = pVozd - cel(r, 5, 18);
    const fa = pVozd - pVod;
    return z({
      tema: 'sila-arhimeda', temaNazv: 'Сила Архимеда', syuzhetId: 'sa-3', uroven: 1,
      uslovie: `Вес груза в воздухе ${pVozd} Н, а в воде – ${pVod} Н. Найдите силу Архимеда.`,
      dano: [`P₁ = ${pVozd} Н`, `P₂ = ${pVod} Н`], nayti: 'F_А',
      formula: 'F_А = P₁ − P₂', podstanovka: `F_А = ${pVozd} − ${pVod} = ${fa} Н`,
      otvetChislo: fa, otvetEd: 'Н',
      podskazka: 'Выталкивающая сила равна разности веса тела в воздухе и в жидкости.',
    });
  },
  (r) => {
    const f = vybrat(r, [20, 40, 50, 80, 100]);
    const vL = (f / (1000 * G)) * 1000;
    return z({
      tema: 'sila-arhimeda', temaNazv: 'Сила Архимеда', syuzhetId: 'sa-4', uroven: 2,
      uslovie: `В воде (ρ = 1 000 кг/м³) на полностью погружённый шар действует сила Архимеда ${f} Н. Найдите объём шара в литрах.`,
      dano: [`F_А = ${f} Н`, 'ρ_ж = 1 000 кг/м³', 'g = 10 Н/кг'], nayti: 'V (л)',
      formula: 'V = F_А : (ρ_ж · g)', podstanovka: `V = ${f} : 10 000 = ${fmt(vL / 1000, 3)} м³ = ${fmt(vL)} л`,
      otvetChislo: vL, otvetEd: 'л',
      podskazka: 'Найдите объём в м³ и умножьте на 1 000, чтобы получить литры.',
    });
  },
  (r) => {
    const vL = vybrat(r, [2, 5, 10]);
    const f = 1000 * G * (vL / 1000) * 0.5;
    return z({
      tema: 'sila-arhimeda', temaNazv: 'Сила Архимеда', syuzhetId: 'sa-5', uroven: 3,
      uslovie: `Тело объёмом ${vL} л погружено в воду (ρ = 1 000 кг/м³) ровно наполовину. Найдите выталкивающую силу.`,
      dano: [`V = ${vL} л`, 'V_погр = 0,5 · V', 'ρ_ж = 1 000 кг/м³', 'g = 10 Н/кг'], nayti: 'F_А',
      si: `V_погр = ${fmt(vL / 2000, 4)} м³`, formula: 'F_А = ρ_ж · g · V_погр',
      podstanovka: `F_А = 1 000 · 10 · ${fmt(vL / 2000, 4)} = ${fmt(f, 0)} Н`,
      otvetChislo: f, otvetEd: 'Н',
      podskazka: 'Сила Архимеда зависит только от объёма погружённой части тела.',
    });
  },
  (r) => {
    const fa = vybrat(r, [16, 20, 25.2, 27]);
    const v = 0.002;
    const ro = fa / (G * v);
    return z({
      tema: 'sila-arhimeda', temaNazv: 'Сила Архимеда', syuzhetId: 'sa-6', uroven: 3,
      uslovie: `На тело объёмом 0,002 м³ в жидкости действует сила Архимеда ${fmt(fa)} Н. Найдите плотность жидкости.`,
      dano: [`V = 0,002 м³`, `F_А = ${fmt(fa)} Н`, 'g = 10 Н/кг'], nayti: 'ρ_ж',
      formula: 'ρ_ж = F_А : (g · V)', podstanovka: `ρ_ж = ${fmt(fa)} : (10 · 0,002) = ${fmt(ro, 0)} кг/м³`,
      otvetChislo: ro, otvetEd: 'кг/м³',
      podskazka: 'Разделите силу Архимеда на произведение g и объёма.',
    });
  },
];

const PLAVANIE = [
  (r) => {
    const m = cel(r, 2, 12);
    const f = m * G;
    return z({
      tema: 'plavanie-tel', temaNazv: 'Плавание тел', syuzhetId: 'pl-1', uroven: 1,
      uslovie: `Деревянный брус массой ${m} кг плавает на воде. Чему равна сила Архимеда, действующая на брус?`,
      dano: [`m = ${m} кг`, 'g = 10 Н/кг'], nayti: 'F_А',
      formula: 'F_А = m · g', podstanovka: `F_А = ${m} · 10 = ${fmt(f, 0)} Н`,
      otvetChislo: f, otvetEd: 'Н',
      podskazka: 'Если тело плавает, выталкивающая сила уравновешивает силу тяжести.',
    });
  },
  (r) => {
    const roT = vybrat(r, [400, 600, 700, 800, 900]);
    const frac = (roT / 1000) * 100;
    return z({
      tema: 'plavanie-tel', temaNazv: 'Плавание тел', syuzhetId: 'pl-2', uroven: 2,
      uslovie: `Брусок плотностью ${roT} кг/м³ плавает в воде (ρ = 1 000 кг/м³). Сколько процентов объёма бруска находится под водой?`,
      dano: [`ρ_т = ${roT} кг/м³`, 'ρ_ж = 1 000 кг/м³'], nayti: 'долю V_погр : V (%)',
      formula: 'V_погр : V = ρ_т : ρ_ж', podstanovka: `${roT} : 1 000 · 100% = ${fmt(frac, 0)}%`,
      otvetChislo: frac, otvetEd: '%',
      podskazka: 'Доля погружённой части равна отношению плотности тела к плотности жидкости.',
    });
  },
  (r) => {
    const roT = vybrat(r, [200, 400, 700, 900]);
    const nad = ((1000 - roT) / 1000) * 100;
    return z({
      tema: 'plavanie-tel', temaNazv: 'Плавание тел', syuzhetId: 'pl-3', uroven: 2,
      uslovie: `Сплошное тело плотностью ${roT} кг/м³ плавает в пресной воде (1 000 кг/м³). Какая часть объёма (в %) выступает над водой?`,
      dano: [`ρ_т = ${roT} кг/м³`, 'ρ_ж = 1 000 кг/м³'], nayti: 'V_над (%)',
      formula: 'V_над : V = (ρ_ж − ρ_т) : ρ_ж', podstanovka: `(1 000 − ${roT}) : 1 000 · 100% = ${fmt(nad, 0)}%`,
      otvetChislo: nad, otvetEd: '%',
      podskazka: 'Найдите долю под водой и вычтите её из 100%.',
    });
  },
  (r) => {
    const v = vybrat(r, [0.02, 0.05, 0.1]);
    const roT = 600;
    const vPog = v * (roT / 1000);
    const vL = vPog * 1000;
    return z({
      tema: 'plavanie-tel', temaNazv: 'Плавание тел', syuzhetId: 'pl-4', uroven: 3,
      uslovie: `Бревно объёмом ${fmt(v, 2)} м³ и плотностью 600 кг/м³ плавает в воде (1 000 кг/м³). Найдите объём погружённой части в литрах.`,
      dano: [`V = ${fmt(v, 2)} м³`, 'ρ_т = 600 кг/м³', 'ρ_ж = 1 000 кг/м³'], nayti: 'V_погр (л)',
      formula: 'V_погр = V · (ρ_т : ρ_ж)', podstanovka: `V_погр = ${fmt(v, 2)} · 0,6 = ${fmt(vPog, 3)} м³ = ${fmt(vL)} л`,
      otvetChislo: vL, otvetEd: 'л',
      podskazka: 'Умножьте полный объём на отношение плотностей, затем переведите в литры.',
    });
  },
  (r) => {
    const fA = vybrat(r, [30, 40, 50, 60, 80, 120]);
    const m = fA / G;
    return z({
      tema: 'plavanie-tel', temaNazv: 'Плавание тел', syuzhetId: 'pl-5', uroven: 1,
      uslovie: `На плавающий в озере буй действует выталкивающая сила ${fA} Н. Найдите массу буя (g = 10 Н/кг).`,
      dano: [`F_А = ${fA} Н`, 'g = 10 Н/кг'], nayti: 'm',
      formula: 'm = F_А : g', podstanovka: `m = ${fA} : 10 = ${fmt(m, 0)} кг`,
      otvetChislo: m, otvetEd: 'кг',
      podskazka: 'При плавании F_А = m · g.',
    });
  },
  (r) => {
    const v = vybrat(r, [0.5, 0.8, 1]);
    const roT = vybrat(r, [400, 600, 700]);
    const gruz = (1000 - roT) * v;
    return z({
      tema: 'plavanie-tel', temaNazv: 'Плавание тел', syuzhetId: 'pl-6', uroven: 3,
      uslovie: `Плот объёмом ${fmt(v)} м³ и плотностью ${roT} кг/м³ плавает в воде (1 000 кг/м³). Груз какой наибольшей массы можно положить на плот, чтобы он ещё держался на воде?`,
      dano: [`V = ${fmt(v)} м³`, `ρ_т = ${roT} кг/м³`, 'ρ_ж = 1 000 кг/м³'], nayti: 'm_гр',
      formula: 'm_гр = (ρ_ж − ρ_т) · V', podstanovka: `m_гр = (1 000 − ${roT}) · ${fmt(v)} = ${fmt(gruz, 0)} кг`,
      otvetChislo: gruz, otvetEd: 'кг',
      podskazka: 'При наибольшем грузе плот погружён целиком: сила Архимеда равна весу плота вместе с грузом.',
    });
  },
];

const RABOTA_MOSH = [
  (r) => {
    const f = cel(r, 10, 60);
    const s = cel(r, 2, 10);
    const a = f * s;
    return z({
      tema: 'rabota-moshchnost', temaNazv: 'Работа и мощность', syuzhetId: 'rm-1', uroven: 1,
      uslovie: `${imya(r)} перемещает коробку на ${s} м, прикладывая постоянную силу ${f} Н вдоль движения. Найдите работу.`,
      dano: [`F = ${f} Н`, `s = ${s} м`], nayti: 'A',
      formula: 'A = F · s', podstanovka: `A = ${f} · ${s} = ${fmt(a, 0)} Дж`,
      otvetChislo: a, otvetEd: 'Дж',
      podskazka: 'Механическая работа равна произведению силы на путь.',
    });
  },
  (r) => {
    const a = vybrat(r, [200, 400, 600, 900, 1200]);
    const t = vybrat(r, [4, 5, 10, 20]);
    const n = a / t;
    return z({
      tema: 'rabota-moshchnost', temaNazv: 'Работа и мощность', syuzhetId: 'rm-2', uroven: 1,
      uslovie: `Двигатель совершил работу ${fmt(a, 0)} Дж за ${t} с. Найдите мощность двигателя.`,
      dano: [`A = ${fmt(a, 0)} Дж`, `t = ${t} с`], nayti: 'N',
      formula: 'N = A : t', podstanovka: `N = ${fmt(a, 0)} : ${t} = ${fmt(n, 0)} Вт`,
      otvetChislo: n, otvetEd: 'Вт',
      podskazka: 'Разделите работу на время её выполнения.',
    });
  },
  (r) => {
    const m = cel(r, 2, 10);
    const h = cel(r, 2, 8);
    const a = m * G * h;
    return z({
      tema: 'rabota-moshchnost', temaNazv: 'Работа и мощность', syuzhetId: 'rm-3', uroven: 2,
      uslovie: `Какую работу нужно совершить, чтобы поднять груз массой ${m} кг на высоту ${h} м (g = 10 Н/кг)?`,
      dano: [`m = ${m} кг`, `h = ${h} м`, 'g = 10 Н/кг'], nayti: 'A',
      formula: 'A = m · g · h', podstanovka: `A = ${m} · 10 · ${h} = ${fmt(a, 0)} Дж`,
      otvetChislo: a, otvetEd: 'Дж',
      podskazka: 'Сила подъёма равна силе тяжести m · g.',
    });
  },
  (r) => {
    const n = vybrat(r, [50, 100, 200, 400]);
    const t = vybrat(r, [10, 20, 30, 60]);
    const a = n * t;
    return z({
      tema: 'rabota-moshchnost', temaNazv: 'Работа и мощность', syuzhetId: 'rm-4', uroven: 2,
      uslovie: `Мотор мощностью ${n} Вт работает ${t} с. Какую работу он совершит?`,
      dano: [`N = ${n} Вт`, `t = ${t} с`], nayti: 'A',
      formula: 'A = N · t', podstanovka: `A = ${n} · ${t} = ${fmt(a, 0)} Дж`,
      otvetChislo: a, otvetEd: 'Дж',
      podskazka: 'Умножьте мощность на время работы.',
    });
  },
  (r) => {
    const f = vybrat(r, [20, 30, 40, 50]);
    const v = vybrat(r, [3, 4, 5, 6]);
    const n = f * v;
    return z({
      tema: 'rabota-moshchnost', temaNazv: 'Работа и мощность', syuzhetId: 'rm-5', uroven: 3,
      uslovie: `Велосипедист движется равномерно со скоростью ${v} м/с, преодолевая силу сопротивления ${f} Н. Найдите его мощность.`,
      dano: [`F = ${f} Н`, `v = ${v} м/с`], nayti: 'N',
      formula: 'N = F · v', podstanovka: `N = ${f} · ${v} = ${fmt(n, 0)} Вт`,
      otvetChislo: n, otvetEd: 'Вт',
      podskazka: 'При равномерном движении мощность равна произведению силы на скорость.',
    });
  },
  (r) => {
    const m = cel(r, 40, 70);
    const h = cel(r, 3, 6);
    const t = vybrat(r, [10, 15, 20]);
    const n = (m * G * h) / t;
    return z({
      tema: 'rabota-moshchnost', temaNazv: 'Работа и мощность', syuzhetId: 'rm-6', uroven: 3,
      uslovie: `Спортсмен массой ${m} кг поднимается по канату на высоту ${h} м за ${t} с. Найдите развиваемую мощность.`,
      dano: [`m = ${m} кг`, `h = ${h} м`, `t = ${t} с`, 'g = 10 Н/кг'], nayti: 'N',
      formula: 'N = (m · g · h) : t', podstanovka: `N = (${m} · 10 · ${h}) : ${t} = ${fmt(n)} Вт`,
      otvetChislo: n, otvetEd: 'Вт',
      podskazka: 'Сначала найдите работу против силы тяжести, потом разделите на время.',
    });
  },
];

const RYCHAG = [
  (r) => {
    const f1 = vybrat(r, [20, 40, 50, 60]);
    const l1 = vybrat(r, [0.2, 0.4, 0.5]);
    const l2 = vybrat(r, [0.1, 0.25]);
    const f2 = (f1 * l1) / l2;
    return z({
      tema: 'rychag', temaNazv: 'Рычаг', syuzhetId: 'ry-1', uroven: 1,
      uslovie: `На рычаг действует сила ${f1} Н с плечом ${fmt(l1, 2)} м. Какая сила с плечом ${fmt(l2, 2)} м по другую сторону от опоры уравновесит рычаг?`,
      dano: [`F₁ = ${f1} Н`, `l₁ = ${fmt(l1, 2)} м`, `l₂ = ${fmt(l2, 2)} м`], nayti: 'F₂',
      formula: 'F₁ · l₁ = F₂ · l₂', podstanovka: `F₂ = (${f1} · ${fmt(l1, 2)}) : ${fmt(l2, 2)} = ${fmt(f2)} Н`,
      otvetChislo: f2, otvetEd: 'Н',
      podskazka: 'Приравняйте моменты сил относительно оси вращения.',
      svg: svgRychag(`${fmt(l1, 2)} м`, `${fmt(l2, 2)} м`, `${f1} Н`, 'F₂ = ?', l1 / (l1 + l2)),
    });
  },
  (r) => {
    const f = vybrat(r, [20, 30, 50, 80]);
    const lCm = vybrat(r, [20, 40, 50, 80]);
    const m = f * (lCm / 100);
    return z({
      tema: 'rychag', temaNazv: 'Рычаг', syuzhetId: 'ry-2', uroven: 1,
      uslovie: `Найдите момент силы ${f} Н, если плечо этой силы равно ${lCm} см.`,
      dano: [`F = ${f} Н`, `l = ${lCm} см`], nayti: 'M', si: `l = ${fmt(lCm / 100, 2)} м`,
      formula: 'M = F · l', podstanovka: `M = ${f} · ${fmt(lCm / 100, 2)} = ${fmt(m)} Н·м`,
      otvetChislo: m, otvetEd: 'Н·м',
      podskazka: 'Переведите плечо силы из сантиметров в метры и умножьте на силу.',
    });
  },
  (r) => {
    const f1 = vybrat(r, [40, 60, 80]);
    const f2 = vybrat(r, [20, 30, 50]);
    const l1 = vybrat(r, [10, 20, 30]);
    const l2 = (f1 * l1) / f2;
    return z({
      tema: 'rychag', temaNazv: 'Рычаг', syuzhetId: 'ry-3', uroven: 2,
      uslovie: `На рычаг действуют силы ${f1} Н и ${f2} Н. Плечо первой силы ${l1} см. Найдите плечо второй силы (в см) при равновесии.`,
      dano: [`F₁ = ${f1} Н`, `F₂ = ${f2} Н`, `l₁ = ${l1} см`], nayti: 'l₂ (см)',
      formula: 'l₂ = (F₁ · l₁) : F₂', podstanovka: `l₂ = (${f1} · ${l1}) : ${f2} = ${fmt(l2)} см`,
      otvetChislo: l2, otvetEd: 'см',
      podskazka: 'Примените правило моментов: во сколько раз меньше сила, во столько раз больше её плечо.',
      svg: svgRychag(`${l1} см`, 'l₂ = ?', `${f1} Н`, `${f2} Н`, l1 / (l1 + l2)),
    });
  },
  (r) => {
    const m1 = cel(r, 2, 6);
    const l1 = vybrat(r, [20, 30, 40]);
    const l2 = vybrat(r, [10, 20]);
    const m2 = (m1 * l1) / l2;
    return z({
      tema: 'rychag', temaNazv: 'Рычаг', syuzhetId: 'ry-4', uroven: 2,
      uslovie: `На левом плече рычага (${l1} см) висит груз ${m1} кг. Груз какой массы надо повесить на правом плече (${l2} см)?`,
      dano: [`m₁ = ${m1} кг`, `l₁ = ${l1} см`, `l₂ = ${l2} см`], nayti: 'm₂',
      formula: 'm₁ · l₁ = m₂ · l₂', podstanovka: `m₂ = (${m1} · ${l1}) : ${l2} = ${fmt(m2)} кг`,
      otvetChislo: m2, otvetEd: 'кг',
      podskazka: 'Ускорение g сокращается с обеих сторон уравнения равновесия.',
      svg: svgRychag(`${l1} см`, `${l2} см`, `${m1} кг`, 'm₂ = ?', l1 / (l1 + l2)),
    });
  },
  (r) => {
    const k = vybrat(r, [2, 3, 4, 5]);
    const f = vybrat(r, [10, 20, 25, 30]);
    const gr = f * k;
    return z({
      tema: 'rychag', temaNazv: 'Рычаг', syuzhetId: 'ry-5', uroven: 3,
      uslovie: `Длинное плечо рычага в ${k} ${k < 5 ? 'раза' : 'раз'} больше короткого. К длинному плечу приложена сила ${f} Н. Груз какого веса на коротком плече она уравновесит?`,
      dano: [`l₂ : l₁ = ${k}`, `F₂ = ${f} Н`], nayti: 'F₁',
      formula: 'F₁ = F₂ · (l₂ : l₁)', podstanovka: `F₁ = ${f} · ${k} = ${fmt(gr, 0)} Н`,
      otvetChislo: gr, otvetEd: 'Н',
      podskazka: 'Рычаг даёт выигрыш в силе, равный отношению длинного плеча к короткому.',
    });
  },
  (r) => {
    const lTot = 100;
    const l1 = vybrat(r, [20, 25, 40]);
    const l2 = lTot - l1;
    const f2 = vybrat(r, [20, 40]);
    const f1 = (f2 * l2) / l1;
    return z({
      tema: 'rychag', temaNazv: 'Рычаг', syuzhetId: 'ry-6', uroven: 3,
      uslovie: `Длина невесомого рычага 100 см. Точка опоры находится на расстоянии ${l1} см от левого конца. На правый конец действует сила ${f2} Н, направленная вниз. Какая сила, приложенная к левому концу вниз, уравновесит рычаг?`,
      dano: [`l = 100 см`, `l₁ = ${l1} см`, `F₂ = ${f2} Н`], nayti: 'F₁',
      si: `l₂ = 100 − ${l1} = ${l2} см`, formula: 'F₁ · l₁ = F₂ · l₂',
      podstanovka: `F₁ = (${f2} · ${l2}) : ${l1} = ${fmt(f1)} Н`,
      otvetChislo: f1, otvetEd: 'Н',
      podskazka: 'Сначала найдите длину второго плеча, вычтя l₁ из общей длины рычага.',
      svg: svgRychag(`${l1} см`, `${l2} см`, 'F₁ = ?', `${f2} Н`, l1 / (l1 + l2)),
    });
  },
];

const KPD_7 = [
  (r) => {
    const eta = vybrat(r, [60, 75, 80, 90]);
    const aZat = vybrat(r, [200, 400, 500, 800]);
    const aPol = (aZat * eta) / 100;
    return z({
      tema: 'kpd', temaNazv: 'КПД', syuzhetId: 'kpd-1', uroven: 1,
      uslovie: `Полезная работа при подъёме груза равна ${aPol} Дж, а затраченная – ${aZat} Дж. Найдите КПД механизма (в %).`,
      dano: [`A_п = ${aPol} Дж`, `A_з = ${aZat} Дж`], nayti: 'η',
      formula: 'η = (A_п : A_з) · 100%', podstanovka: `η = (${aPol} : ${aZat}) · 100% = ${eta}%`,
      otvetChislo: eta, otvetEd: '%',
      podskazka: 'Разделите полезную работу на затраченную и умножьте на 100%.',
    });
  },
  (r) => {
    const eta = vybrat(r, [50, 60, 75, 80]);
    const aZat = vybrat(r, [200, 400, 500, 1000]);
    const aPol = (aZat * eta) / 100;
    return z({
      tema: 'kpd', temaNazv: 'КПД', syuzhetId: 'kpd-2', uroven: 1,
      uslovie: `КПД механизма равен ${eta}%. Затраченная работа составляет ${aZat} Дж. Найдите полезную работу.`,
      dano: [`η = ${eta}%`, `A_з = ${aZat} Дж`], nayti: 'A_п',
      formula: 'A_п = A_з · η : 100%', podstanovka: `A_п = ${aZat} · ${eta} : 100 = ${fmt(aPol, 0)} Дж`,
      otvetChislo: aPol, otvetEd: 'Дж',
      podskazka: 'Найдите часть от затраченной работы, соответствующую проценту КПД.',
    });
  },
  (r) => {
    const m = vybrat(r, [4, 5, 6, 8]);
    const h = vybrat(r, [2, 3, 5]);
    const aPol = m * G * h;
    const aZat = aPol + vybrat(r, [40, 50, 100]);
    const eta = (aPol / aZat) * 100;
    return z({
      tema: 'kpd', temaNazv: 'КПД', syuzhetId: 'kpd-3', uroven: 2,
      uslovie: `Груз массой ${m} кг подняли на высоту ${h} м, затратив работу ${aZat} Дж. Найдите КПД подъёмного устройства.`,
      dano: [`m = ${m} кг`, `h = ${h} м`, `A_з = ${aZat} Дж`], nayti: 'η',
      formula: 'A_п = m · g · h; η = (A_п : A_з) · 100%',
      podstanovka: `A_п = ${m} · 10 · ${h} = ${aPol} Дж; η = (${aPol} : ${aZat}) · 100% ${znakRavno(eta, 1)} ${fmt(eta, 1)}%`,
      otvetChislo: eta, otvetEd: '%', dec: 1,
      podskazka: 'Полезная работа равна m · g · h.',
    });
  },
  (r) => {
    const aPol = vybrat(r, [120, 180, 240, 300]);
    const eta = vybrat(r, [60, 75, 80]);
    const aZat = (aPol * 100) / eta;
    return z({
      tema: 'kpd', temaNazv: 'КПД', syuzhetId: 'kpd-4', uroven: 2,
      uslovie: `Какую полную работу нужно затратить при КПД ${eta}%, чтобы полезная работа составила ${aPol} Дж?`,
      dano: [`A_п = ${aPol} Дж`, `η = ${eta}%`], nayti: 'A_з',
      formula: 'A_з = A_п · 100% : η', podstanovka: `A_з = ${aPol} · 100 : ${eta} = ${fmt(aZat)} Дж`,
      otvetChislo: aZat, otvetEd: 'Дж',
      podskazka: 'Разделите полезную работу на КПД, выраженный в долях единицы.',
    });
  },
  (r) => {
    const [len, m, f] = vybrat(r, [[2, 6, 40], [3, 9, 40], [4, 12, 40], [2, 8, 50], [3, 9, 50], [4, 12, 50], [5, 15, 40]]);
    const aPol = m * G;
    const aZat = f * len;
    const eta = (aPol / aZat) * 100;
    return z({
      tema: 'kpd', temaNazv: 'КПД', syuzhetId: 'kpd-5', uroven: 3,
      uslovie: `По наклонной плоскости длиной ${len} м и высотой 1 м равномерно втаскивают ящик массой ${m} кг, прикладывая вдоль плоскости силу ${f} Н. Найдите КПД плоскости.`,
      dano: [`s = ${len} м`, 'h = 1 м', `m = ${m} кг`, `F = ${f} Н`, 'g = 10 Н/кг'], nayti: 'η',
      formula: 'η = (m · g · h) : (F · s) · 100%',
      podstanovka: `η = (${m} · 10 · 1) : (${f} · ${len}) · 100% = (${aPol} : ${aZat}) · 100% ${znakRavno(eta, 1)} ${fmt(eta, 1)}%`,
      otvetChislo: eta, otvetEd: '%', dec: 1,
      podskazka: 'Сравните работу против силы тяжести с работой силы тяги вдоль плоскости.',
    });
  },
  (r) => {
    const aZat = vybrat(r, [400, 500, 1000]);
    const aPot = vybrat(r, [80, 100, 150]);
    const eta = ((aZat - aPot) / aZat) * 100;
    return z({
      tema: 'kpd', temaNazv: 'КПД', syuzhetId: 'kpd-6', uroven: 3,
      uslovie: `При затраченной работе ${aZat} Дж потери на трение составили ${aPot} Дж. Найдите КПД.`,
      dano: [`A_з = ${aZat} Дж`, `A_пот = ${aPot} Дж`], nayti: 'η',
      formula: 'η = ((A_з − A_пот) : A_з) · 100%',
      podstanovka: `η = ((${aZat} − ${aPot}) : ${aZat}) · 100% = ${fmt(eta, 1)}%`,
      otvetChislo: eta, otvetEd: '%', dec: 1,
      podskazka: 'Полезная работа равна затраченной минус потери.',
    });
  },
];

const ENERGIYA = [
  (r) => {
    const m = cel(r, 2, 10);
    const v = vybrat(r, [2, 4, 6, 8, 10]);
    const ek = (m * v * v) / 2;
    return z({
      tema: 'energiya', temaNazv: 'Энергия', syuzhetId: 'en-1', uroven: 1,
      uslovie: `Тело массой ${m} кг движется со скоростью ${v} м/с. Найдите его кинетическую энергию.`,
      dano: [`m = ${m} кг`, `v = ${v} м/с`], nayti: 'E_к',
      formula: 'E_к = m · v² : 2', podstanovka: `E_к = (${m} · ${v}²) : 2 = ${fmt(ek, 0)} Дж`,
      otvetChislo: ek, otvetEd: 'Дж',
      podskazka: 'Возведите скорость в квадрат, умножьте на массу и разделите пополам.',
    });
  },
  (r) => {
    const m = cel(r, 2, 12);
    const h = cel(r, 2, 15);
    const ep = m * G * h;
    return z({
      tema: 'energiya', temaNazv: 'Энергия', syuzhetId: 'en-2', uroven: 1,
      uslovie: `Найдите потенциальную энергию груза массой ${m} кг, поднятого на высоту ${h} м над землёй (g = 10 Н/кг).`,
      dano: [`m = ${m} кг`, `h = ${h} м`, 'g = 10 Н/кг'], nayti: 'E_п',
      formula: 'E_п = m · g · h', podstanovka: `E_п = ${m} · 10 · ${h} = ${fmt(ep, 0)} Дж`,
      otvetChislo: ep, otvetEd: 'Дж',
      podskazka: 'Умножьте массу, g = 10 Н/кг и высоту.',
    });
  },
  (r) => {
    const m = vybrat(r, [100, 120, 160, 200]);
    const kmch = vybrat(r, [18, 36, 54, 72]);
    const v = kmch / 3.6;
    const ek = (m * v * v) / 2 / 1000;
    return z({
      tema: 'energiya', temaNazv: 'Энергия', syuzhetId: 'en-3', uroven: 2,
      uslovie: `Мотороллер вместе с водителем массой ${m} кг движется со скоростью ${kmch} км/ч. Найдите кинетическую энергию в кДж.`,
      dano: [`m = ${m} кг`, `v = ${kmch} км/ч`], nayti: 'E_к (кДж)', si: `v = ${kmch} : 3,6 = ${fmt(v)} м/с`,
      formula: 'E_к = m · v² : 2', podstanovka: `E_к = (${m} · ${fmt(v)}²) : 2 = ${fmt(ek * 1000, 0)} Дж = ${fmt(ek)} кДж`,
      otvetChislo: ek, otvetEd: 'кДж',
      podskazka: 'Переведите км/ч в м/с, найдите энергию в джоулях и разделите на 1 000.',
    });
  },
  (r) => {
    const m = vybrat(r, [2, 4, 5]);
    const h = vybrat(r, [5, 10, 20]);
    const ek = m * G * h;
    return z({
      tema: 'energiya', temaNazv: 'Энергия', syuzhetId: 'en-4', uroven: 2,
      uslovie: `Мяч массой ${m} кг свободно падает с высоты ${h} м. Какой будет его кинетическая энергия у самой земли (без сопротивления воздуха)?`,
      dano: [`m = ${m} кг`, `h = ${h} м`, 'g = 10 Н/кг'], nayti: 'E_к',
      formula: 'E_к = E_п = m · g · h', podstanovka: `E_к = ${m} · 10 · ${h} = ${fmt(ek, 0)} Дж`,
      otvetChislo: ek, otvetEd: 'Дж',
      podskazka: 'По закону сохранения энергии вся потенциальная энергия переходит в кинетическую.',
    });
  },
  (r) => {
    const m = vybrat(r, [2, 4, 6, 8]);
    const v = vybrat(r, [2, 3, 4, 5]);
    const ek = (m * v * v) / 2;
    return z({
      tema: 'energiya', temaNazv: 'Энергия', syuzhetId: 'en-5', uroven: 3,
      uslovie: `Кинетическая энергия тележки массой ${m} кг равна ${ek} Дж. Найдите её скорость.`,
      dano: [`m = ${m} кг`, `E_к = ${ek} Дж`], nayti: 'v',
      formula: 'v = √(2 · E_к : m)', podstanovka: `v = √(2 · ${ek} : ${m}) = √${v * v} = ${v} м/с`,
      otvetChislo: v, otvetEd: 'м/с',
      podskazka: 'Удвойте кинетическую энергию, разделите на массу и извлеките квадратный корень.',
    });
  },
  (r) => {
    const ep = vybrat(r, [120, 200, 300, 400]);
    const m = vybrat(r, [2, 4, 5]);
    const h = ep / (m * G);
    return z({
      tema: 'energiya', temaNazv: 'Энергия', syuzhetId: 'en-6', uroven: 2,
      uslovie: `На какой высоте потенциальная энергия камня массой ${m} кг равна ${ep} Дж?`,
      dano: [`m = ${m} кг`, `E_п = ${ep} Дж`, 'g = 10 Н/кг'], nayti: 'h',
      formula: 'h = E_п : (m · g)', podstanovka: `h = ${ep} : (${m} · 10) = ${fmt(h)} м`,
      otvetChislo: h, otvetEd: 'м',
      podskazka: 'Разделите потенциальную энергию на произведение m · g.',
    });
  },
];

export const SYUZHETY_7 = {
  'cena-deleniya': CENA_DEL,
  'skorost-put-vremya': SKOROST,
  'massa-plotnost': MASSA_PLOTN,
  'sila-tyazhesti-ves': SILA_TYAZH,
  'zakon-guka': ZAKON_GUKA,
  'slozhenie-sil': SLOZHENIE_SIL,
  'trenie': TRENIE,
  'davlenie-tverdogo': DAVL_TV,
  'davlenie-zhidkosti': DAVL_ZH,
  'soobshchayushchiesya-sosudy': SOSUDY_PRESS,
  'sila-arhimeda': ARHIMED,
  'plavanie-tel': PLAVANIE,
  'rabota-moshchnost': RABOTA_MOSH,
  'rychag': RYCHAG,
  'kpd': KPD_7,
  'energiya': ENERGIYA,
};
