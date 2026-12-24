// Маленький калькулятор конуса: по тому, что известно, находит ширину и высоту и передаёт их в чертёж на этой же странице.
const form = document.getElementById('konus-raschyot');
const kit = document.getElementById('razvertka');
const itog = document.getElementById('konus-itog');
const pole = (n) => form.elements.namedItem(n);
const { PI, sqrt } = Math;
/** Что известно: подписи двух полей, числа для начала и расчёт ширины d и высоты h в сантиметрах. */
const ZADACHI = {
  golova: { polya: [['Обхват головы, см', '52'], ['Высота колпака, см', '25']], schitat: (a, b) => ({ d: a / PI, h: b }) },
  bok: { polya: [['Ширина внизу, см', '10'], ['Длина по боку, см', '20']], schitat: (d, l) => ({ d, h: sqrt(l * l - (d * d) / 4) }), net: 'Длина по боку должна быть больше половины ширины.' },
  sektor: { polya: [['Радиус круга, см', '21'], ['Угол сектора, градусов', '90']], schitat: (R, u) => ({ d: (R * u) / 180, h: R * sqrt(1 - (u / 360) ** 2) }), net: 'Угол должен быть меньше 360 градусов.' },
};
const chislo = (t) => Number(String(t).trim().replace(',', '.'));
const okr = (v, znakov = 1) => String(Number(v.toFixed(znakov))).replace('.', ',');
let konus;

function schitat() {
  const z = ZADACHI[pole('izvestno').value];
  const [a, b] = ['a', 'b'].map((n) => chislo(pole(n).value));
  konus = a > 0 && b > 0 ? z.schitat(a, b) : null;
  if (konus && !(konus.h > 0)) konus = null;
  form.querySelector('[type="submit"]').disabled = !konus;
  if (!konus) { itog.textContent = a > 0 && b > 0 ? z.net : 'Впишите два числа, например 52 и 25,5.'; return; }
  const l = sqrt(konus.h ** 2 + (konus.d / 2) ** 2);
  itog.textContent = `Ширина ${okr(konus.d)} см, высота ${okr(konus.h)} см, длина по боку ${okr(l)} см, угол сектора ${okr((180 * konus.d) / l)}°.`;
}
function smenit() {
  ZADACHI[pole('izvestno').value].polya.forEach(([slova, znach], i) => {
    const p = pole('ab'[i]);
    p.previousElementSibling.textContent = slova;
    p.value = znach;
  });
  schitat();
}
form.addEventListener('input', (e) => (e.target.name === 'izvestno' ? smenit() : schitat()));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const vybor = kit.querySelector('input[value="konus"]');
  vybor.checked = true;
  vybor.dispatchEvent(new Event('input', { bubbles: true }));
  for (const [n, v] of Object.entries(konus)) kit.elements.namedItem(n).value = okr(v, 2);
  kit.elements.namedItem('d').dispatchEvent(new Event('input', { bubbles: true }));
  kit.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});
schitat();
