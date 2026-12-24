// Игра «Сложится ли куб?»: десять фигур из шести клеток. Ответил — и фигура складывается прямо на экране.
import { izKletok, nalozhilis, nomerRazvertki, povernut, shestyorki, slozhit, vid } from './engine/razvertki.js';
import { skladyvanie } from './skladyvanie.js';

const VSEGO = 10;
const [figura, slovo, schyot, knopki, dalshe] = ['figura', 'slovo', 'schyot', 'otvety', 'dalshe'].map((id) => document.getElementById(`kub-${id}`));
const smeshat = (l) => l.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
const vse = shestyorki();
let ochered = [];
let nomer = 0;
let verno = 0;
let plohie = [];
let G;
const s = skladyvanie(figura, () => {
  // Пока ответа нет, развёртка лежит ровно, как в тетради
  const o = s.t < 0.001 ? { t: 0, yaw: 0, pitch: 0 } : { t: s.t, yaw: s.yaw * s.t, pitch: s.pitch * s.t };
  figura.innerHTML = vid({ G }, { ...o, cvet: '#ffd95a', cveta: s.t > 0.6 ? Object.fromEntries(plohie.map((i) => [i, '#ff7d8c'])) : {} });
});

/** Поворот, при котором совмещённые грани смотрят на зрителя. */
function rakursNa(grani, t) {
  const rad = Math.PI / 180;
  const N = slozhit(G, t).filter((_, i) => grani.includes(i)).map(([a, b, c]) => {
    const [u, v] = [b, c].map((q, i) => q.map((w, k) => w - (i ? b : a)[k]));
    // Клетка обходится против часовой стрелки, а ось y смотрит вниз: лицо грани — это минус векторное произведение
    return [u[2] * v[1] - u[1] * v[2], u[0] * v[2] - u[2] * v[0], u[1] * v[0] - u[0] * v[1]].map((q) => q / 900);
  });
  const k = [-32, 32, -58, 58, -122, 122, -148, 148].flatMap((yaw) => [24, -24].map((pitch) => {
    const [ca, sa, cb, sb] = [Math.cos(yaw * rad), Math.sin(yaw * rad), Math.cos(pitch * rad), Math.sin(pitch * rad)];
    return { yaw, pitch, vidno: Math.max(...N.map(([x, y, q]) => (q * ca - x * sa) * cb - y * sb)) };
  }));
  const best = Math.max(...k.map((q) => q.vidno));
  const { yaw, pitch } = k.find((q) => q.vidno > best - 0.05);
  return { yaw, pitch };
}
function nachat() {
  const da = vse.filter((k) => !nalozhilis(k).length);
  const net = vse.filter((k) => nalozhilis(k).length);
  // Верных бывает от четырёх до шести: последнюю фигуру не угадать счётом
  const skolko = 4 + Math.floor(Math.random() * 3);
  ochered = smeshat([...smeshat(da).slice(0, skolko), ...smeshat(net).slice(0, VSEGO - skolko)]).map((k) => povernut(k, Math.floor(Math.random() * 4), Math.random() > 0.5));
  [nomer, verno] = [0, 0];
  pokazat();
}
function pokazat() {
  s.stoy();
  G = izKletok(ochered[nomer], 30);
  plohie = [];
  Object.assign(s, { t: 0, yaw: -32, pitch: 24 });
  figura.innerHTML = vid({ G }, { t: 0, yaw: 0, pitch: 0, cvet: '#ffd95a' });
  schyot.textContent = `Фигура ${nomer + 1} из ${VSEGO}, верно ${verno}`;
  slovo.textContent = 'Сложится ли из неё куб?';
  knopki.hidden = false;
  dalshe.hidden = true;
}
function otvetit(otvet) {
  const k = ochered[nomer];
  plohie = nalozhilis(k);
  const da = !plohie.length;
  if (otvet === da) verno++;
  slovo.textContent = `${otvet === da ? 'Верно!' : 'Ошибка.'} ${da ? `Куб сложился, это развёртка №\u00a0${nomerRazvertki(k)}.` : 'Красные грани легли друг на друга, а в кубе осталась дыра.'}`;
  nomer++;
  const konec = nomer === VSEGO;
  schyot.textContent = konec ? `Готово: верно ${verno} из ${VSEGO}` : `Фигура ${nomer} из ${VSEGO}, верно ${verno}`;
  knopki.hidden = true;
  dalshe.hidden = false;
  dalshe.textContent = konec ? 'Сыграть ещё раз' : 'Дальше';
  dalshe.focus({ preventScroll: true });
  if (!da) Object.assign(s, rakursNa(plohie, 0.9));
  s.dvigat(da ? 1 : 0.9);
}
knopki.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) otvetit(b.value === 'da'); });
dalshe.addEventListener('click', () => (nomer === VSEGO ? nachat() : pokazat()));
nachat();