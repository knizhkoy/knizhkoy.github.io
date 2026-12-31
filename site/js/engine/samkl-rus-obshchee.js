// Общая сборка банков по русскому языку.
// Тема состоит из пяти групп по нарастанию трудности; в каждый вариант идёт по одному заданию из группы.

/** Группа: вид задания, подсказка, шаблон вопроса («@» – место слова) и строки «что|ответ|разбор|а/б/в». */
export const G = (tip, podskazka, shablon, stroki, obshchieVarianty) => ({ tip, podskazka, shablon, stroki, obshchieVarianty });

const hesh = (s) => [...s].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7);

/** Ответ стоит на разных местах среди вариантов, порядок всегда один и тот же. */
function peremeshat(a, klyuch) {
  const out = [...a];
  let h = hesh(klyuch);
  for (let i = out.length - 1; i > 0; i -= 1) {
    h = (Math.imul(h ^ (h >>> 13), 1540483477) + i) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function sobratBank(temy) {
  const bank = {};
  for (const [kod, gruppy] of Object.entries(temy)) {
    let n = 0;
    bank[kod] = gruppy.flatMap((g, u) => g.stroki.map((s) => {
      n += 1;
      const [chto, otvet, razbor, svoi] = s.split('|');
      const varianty = svoi ? svoi.split(' / ') : g.obshchieVarianty;
      // «первый набор» – только метка строки, в вопрос не идёт; перечень слов не повторяем, он уже в вариантах.
      // Так же и у вопросов «…: @?» со своими вариантами: «про кота», «на букву у» – это метки строк.
      const metka = /^(первый|второй|третий|четвёртый|пятый) (набор|ряд)$/.test(chto) || Boolean(svoi && /: @[?.]$/.test(g.shablon));
      let vopros = metka
        ? g.shablon.replace(/:? @/, '')
        : g.shablon.replace('@', () => chto);
      const dvoetochie = vopros.lastIndexOf(': ');
      if (g.shablon === '@?' && dvoetochie > 0 && varianty?.every((v) => vopros.slice(dvoetochie).includes(v))) {
        vopros = `${vopros.slice(0, dvoetochie)}?`;
      }
      // Точка внутри кавычек перед знаком конца вопроса не нужна.
      vopros = vopros.replace(/\.»\?/g, '»?').replace(/\.»\./g, '.»');
      return {
        id: `${kod}-${n}`,
        u,
        tip: g.tip,
        vopros,
        otvet,
        podskazka: g.podskazka,
        razbor,
        ...(varianty ? { varianty: peremeshat(varianty, `${vopros}|${chto}`) } : {}),
      };
    }));
  }
  return bank;
}
