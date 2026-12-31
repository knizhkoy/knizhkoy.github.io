export const TOPICS=[
 [0,'Измерения и вещество',7],[1,'Движение',7],[2,'Силы',7],[3,'Давление и Архимедова сила',7],[4,'Работа и энергия',7],[5,'Тепло',8],[6,'Электрический ток',8],[7,'Магнитное поле',8],[8,'Свет',9],[9,'Колебания и волны',9],[10,'Законы Ньютона и импульс',9],[11,'Строение атома',9]
];
export const FORMULAS=[
 ['Измерения','ρ = m : V','ρ – кг/м³, m – кг, V – м³'],
 ['Движение','v = s : t; a = (v − v₀) : t','v – м/с, s – м, t – с, a – м/с²'],
 ['Силы','Fт = mg; F = kx; Fтр = μN','F и N (реакция опоры) – Н, m – кг, g = 9,8 Н/кг, k – Н/м, x – м, μ – коэффициент трения'],
 ['Давление','p = F : S; p = ρgh; Fа = ρgV','p – Па, F и Fа – Н, S – м², ρ – плотность жидкости, кг/м³, h – м, V – м³'],
 ['Работа и энергия','A = Fs (по направлению силы); P = A : t; Eк = mv² : 2; Eп = mgh','A, Eк, Eп – Дж, F – Н, s и h – м, P – Вт, t – с, m – кг, v – м/с'],
 ['Тепло','Q = cmΔt; Q = λm; Q = Lm; Q = qm','Q – Дж, m – кг, Δt – °С, c – Дж/(кг·°С), λ (плавление), L (парообразование), q (сгорание) – Дж/кг'],
 ['Ток','I = q : t; U = IR; P = UI; A = UIt; Q = I²Rt','I – А, q – Кл, t – с, U – В, R – Ом, P – Вт, A и Q – Дж'],
 ['Магнитное поле','Fа = BIl sin α; Fл = |q|vB sin α; Φ = BS cos α','B – Тл, I – А, l – м, q – Кл, v – м/с, F – Н, Φ – Вб, S – м², α – угол'],
 ['Свет','β = α; D = 1 : F; n = c : v','α и β – углы падения и отражения, D – дптр, F – фокусное расстояние, м, n – показатель преломления, c – скорость света в вакууме'],
 ['Колебания и волны','T = t : N; ν = 1 : T; v = λν','T – период, с, N – число колебаний, ν – частота, Гц, λ – длина волны, м, v – м/с'],
 ['Законы Ньютона','F = ma; p = mv; Δp = FΔt','F – Н, m – кг, a – м/с², p – импульс, кг·м/с, t – с'],
 ['Строение атома','Nн = A − Z; E = hν; N = N₀ : 2ⁿ','Nн – число нейтронов, A – массовое число, Z – число протонов, E – Дж, h – постоянная Планка, N – сколько ядер осталось, n – число периодов полураспада']
];
export function fmt(n){if(!Number.isFinite(n))throw Error('Нет конечного числа.');if(Math.abs(n)>0&&Math.abs(n)<0.000001){const e=Math.floor(Math.log10(Math.abs(n))+1e-12);const superN=String(e).replace(/-/g,'⁻').replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]);return fmt(n/10**e)+'·10'+superN;}return razryady(new Intl.NumberFormat('ru-RU',{maximumFractionDigits:8,useGrouping:false}).format(Math.round(n*1e9)/1e9).replace(/-/g,'−'));}
// Числа от пяти цифр делим на разряды: 40 000, но 4000.
const razryady=s=>s.replace(/(^|[^\d,])(\d{5,})/g,(_,a,b)=>a+b.replace(/\B(?=(\d{3})+$)/g,'\u00a0'));
// Число не отрывается от единицы, «м/с» и «°С» остаются на одной строке с ним.
const EDINICY=/(\d) (?=(?:мм|см|дм|км|мл|кг|кПа|Па|кДж|МДж|Дж|кВт|Вт|Ом|Кл|Тл|Вб|Гц|дптр|тыс|моль|м|л|г|с|т|ч|Н|В|А|°С|°C|%)(?![а-яёА-ЯЁ]))/g;
export const nb=s=>razryady(String(s)).replace(/ –/g,'\u00a0–').replace(EDINICY,'$1\u00a0').replace(/([ \u00a0][=≈]) (?=−?\d)/g,'$1\u00a0').replace(/тыс\. км/g,'тыс.\u00a0км');
export function random(seed){let x=(Number(seed)>>>0)||314159;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
export function shuffle(a,seed){const out=[...a],r=typeof seed==='function'?seed:random(seed);for(let i=out.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
export function grade(correct,n){if(!Number.isInteger(correct)||!Number.isInteger(n)||n<=0||correct<0||correct>n)throw Error('Проверьте число ответов.');return correct*10>=n*9?5:correct*10>=n*7?4:correct*2>=n?3:2;}
