// Короткая запись вопросов: one – первый вариант верный; multi – [верные], [неверные]; order – пункты в верном порядке;
// tf – верно ли утверждение. Порядок вариантов на экране и на листах перемешивает движок geok89.js.
export const zapis = (t) => ({
  one: (q, o, h, e, shema) => ({ t, typ: 'one', q, o, v: 0, h, e, ...(shema ? { shema } : {}) }),
  multi: (q, da, net, h, e) => ({ t, typ: 'multi', q, o: [...da, ...net], v: da.map((_, i) => i), h, e }),
  order: (q, items, h, e) => ({ t, typ: 'order', q, items, v: items.map((_, i) => i), h, e }),
  tf: (q, v, h, e) => ({ t, typ: 'tf', q, o: ['Верно', 'Неверно'], v, h, e }),
});
