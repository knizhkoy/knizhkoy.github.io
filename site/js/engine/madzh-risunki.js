// Авторские рисунки в координатах 0–100. Те же примитивы используются на листах.
const ink='#243441', green='#207645', red='#b72e36', gold='#e9a92d', blue='#287bb6', purple='#8653aa', orange='#dc742b', pale='#fff7e6';
const P=(d,fill='none',stroke=ink,lw=3)=>({d,fill,stroke,lw});
const E=(x,y,rx,ry,fill,stroke=ink,lw=3)=>P(`M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${2*rx} 0a${rx} ${ry} 0 1 0 ${-2*rx} 0Z`,fill,stroke,lw);
const C=(x,y,r,fill,stroke=ink,lw=3)=>E(x,y,r,r,fill,stroke,lw);
const R=(x,y,w,h,fill,stroke=ink,lw=3)=>P(`M${x} ${y}h${w}v${h}h${-w}Z`,fill,stroke,lw);
const L=(d,stroke=ink,lw=3)=>P(d,'none',stroke,lw);
const TXT=(t,x,y,size,c=ink)=>({t,x,y,size,c});
const petal=(x,y,rx,ry,fill)=>E(x,y,rx,ry,fill);
function flower(color=red){return [petal(50,25,12,19,color),petal(25,50,19,12,color),petal(75,50,19,12,color),petal(50,75,12,19,color),C(50,50,16,gold)];}
function star(){const points=Array.from({length:10},(_,i)=>{const a=(i*36-90)*Math.PI/180,r=i%2?17:40;return `${50+r*Math.cos(a)} ${50+r*Math.sin(a)}`;});return P('M'+points.join('L')+'Z',gold);}
const smile=(x=50,y=65)=>L(`M${x-10} ${y}Q${x} ${y+9} ${x+10} ${y}`,ink,3);
const eyes=(y=47,x1=36,x2=64)=>[C(x1,y,4,ink,ink,1),C(x2,y,4,ink,ink,1)];
const fruit=[
 [P('M50 34C21 9 9 49 17 72C23 93 42 95 50 85C58 95 77 93 83 72C91 49 79 9 50 34Z',red),L('M50 32Q50 15 58 8',ink,5),P('M55 18Q75 3 85 18Q67 31 55 18Z',green)],
 [P('M50 19C38 19 37 38 25 49C1 72 20 94 50 94C80 94 99 72 75 49C63 38 62 19 50 19Z',gold),L('M50 22L56 7',ink,5),P('M54 12Q74 2 80 15Q65 24 54 12Z',green)],
 [L('M31 60Q35 15 59 10Q67 38 72 57',green,5),C(29,75,19,red),C(73,73,19,red),P('M58 12Q80 6 88 22Q67 28 58 12Z',green)],
 [P('M13 28Q50 8 87 28C90 54 67 88 50 94C33 88 10 54 13 28Z',red),P('M18 23L40 30L50 9L60 30L82 23L65 42L50 31L35 42Z',green),...[[31,48],[50,50],[67,48],[41,66],[57,70],[50,82]].map(([x,y])=>C(x,y,2.6,pale,ink,1))],
 [P('M12 35Q43 84 81 16L91 23Q93 83 47 91Q19 88 12 35Z',gold),L('M26 54Q54 85 84 36',orange,4),P('M12 35L8 24L18 20L24 43Z',green)],
 [C(50,55,37,orange),L('M50 20L55 7',ink,4),P('M55 12Q77 4 84 17Q69 29 55 12Z',green),...[[29,43],[53,34],[70,55],[37,71]].map(([x,y])=>C(x,y,2,ink,ink,1))],
 [P('M10 42Q50 110 90 42Z',green),P('M17 42Q50 96 83 42Z',red),...[[32,51],[48,63],[65,51],[50,49]].map(([x,y])=>E(x,y,2,4,ink,ink,1))],
 [L('M50 23L52 8',ink,4),P('M52 16Q72 2 84 14Q70 31 52 16Z',green),...[[34,33],[52,31],[70,35],[42,52],[61,54],[49,73]].map(([x,y])=>C(x,y,13,purple))],
 [E(50,61,28,34,gold),P('M37 31L24 9L45 18L50 1L60 18L80 7L64 32Z',green),...['M31 40L70 79','M26 56L56 88','M44 30L77 63','M70 40L31 79','M74 56L44 88','M56 30L23 63'].map(d=>L(d,orange,2.5))],
 [P('M10 50L18 40Q30 12 50 16Q72 12 82 40L90 50L82 60Q72 88 50 84Q30 88 18 60Z',gold),L('M32 42Q44 30 59 34',pale,4)],
 [E(50,55,33,38,purple),L('M50 21L57 8',ink,4),L('M40 32Q25 55 42 78',pale,4)],
 [E(50,50,39,33,'#98663c'),E(50,50,32,26,'#8ac749'),E(50,50,10,8,pale),...Array.from({length:10},(_,i)=>{const a=i*Math.PI/5;return C(50+20*Math.cos(a),50+17*Math.sin(a),2.3,ink,ink,1);})]
];
const figures=[
 [C(50,50,37,blue)],[R(16,16,68,68,green)],[P('M50 9L93 87H7Z',red)],[P('M50 7L93 50L50 93L7 50Z',purple)],
 [star()],[P('M50 87L13 47C-1 13 32 4 50 27C68 4 101 13 87 47Z',red)],
 [P('M28 11H72L94 50L72 89H28L6 50Z',green)],[E(50,50,42,26,orange)],
 [P('M63 9C12 0 1 80 48 91C72 98 90 76 94 60C70 77 37 50 63 9Z',gold)],
 [P('M37 10H63V37H90V63H63V90H37V63H10V37H37Z',blue)],
 [L('M50 50C50 37 68 41 69 53C70 74 40 83 28 61C6 24 53 4 79 29C100 50 84 93 46 95',purple,9)],
 [L('M8 37Q28 12 50 37T92 37M8 65Q28 40 50 65T92 65',blue,9)]
];
const animals=[
 [P('M15 36L16 10L38 28Q50 22 62 28L84 10L85 36Q99 87 50 91Q1 87 15 36Z',orange),...eyes(48),P('M45 59H55L50 65Z',red),L('M50 65V72M50 72L40 76M50 72L60 76M26 62L8 58M26 69L8 72M74 62L92 58M74 69L92 72',ink,2.5)],
 [E(22,38,16,28,'#805a3b'),E(78,38,16,28,'#805a3b'),E(50,52,36,37,gold),...eyes(44),E(50,67,18,14,pale),C(50,60,6,ink),smile(50,71)],
 [P('M7 12L39 31L50 28L61 31L93 12L83 65L50 92L17 65Z',orange),P('M17 60L44 48L50 73L56 48L83 60L50 92Z',pale),...eyes(48),C(50,77,5,ink)],
 [P('M18 30L15 9L39 23Q50 18 61 23L85 9L82 30Q92 88 50 93Q8 88 18 30Z','#98663c'),C(35,45,16,pale),C(65,45,16,pale),...eyes(45),P('M45 58H55L50 68Z',gold),...[[35,77],[50,78],[65,77]].map(([x,y])=>L(`M${x-5} ${y-5}L${x} ${y}L${x+5} ${y-5}`,ink,2))],
 [P('M17 50Q38 17 74 39L94 20V80L74 61Q38 83 17 50Z',blue),C(31,47,4,pale),L('M44 31Q59 51 44 69',ink,3)],
 [E(36,26,11,24,pale),E(64,26,11,24,pale),E(50,59,36,30,pale),...eyes(54),P('M45 66H55L50 72Z',red),smile(50,76)],
 [C(22,25,15,'#9b693e'),C(78,25,15,'#9b693e'),C(50,55,37,'#9b693e'),...eyes(45),E(50,68,20,15,pale),C(50,62,5,ink),smile(50,72)],
 [E(48,52,35,25,green),C(88,54,10,'#8bc74d'),...[[24,26],[24,77],[63,26],[63,77]].map(([x,y])=>E(x,y,9,7,'#8bc74d')),P('M48 31L65 43L61 64H35L31 43Z',gold),L('M48 31V68M13 52H83',ink,2)],
 [P('M12 61Q37 30 65 22Q91 11 92 36L84 54Q77 78 53 83L37 91L34 76L9 90Z',blue),P('M48 58Q37 32 70 39Q76 66 48 58Z',pale),C(78,30,4,ink),P('M90 35L99 43L88 45Z',gold)],
 [C(23,25,16,'#bbb9bd'),C(77,25,16,'#bbb9bd'),E(50,54,35,35,'#bbb9bd'),...eyes(47),P('M43 68H57L50 74Z',red),L('M29 64L9 60M30 71L9 76M71 64L91 60M70 71L91 76',ink,2.5)],
 [P('M47 50C12 1 0 26 15 59C2 90 30 99 47 64Z',purple),P('M53 50C88 1 100 26 85 59C98 90 70 99 53 64Z',orange),E(50,56,7,29,ink),L('M47 32L37 15M53 32L63 15',ink,3),C(37,15,3,ink),C(63,15,3,ink)],
 [E(34,27,17,23,pale),E(66,27,17,23,pale),E(50,57,29,35,gold),L('M24 45H76M21 59H79M28 73H72',ink,8),C(50,26,15,gold),...eyes(25,43,57),L('M43 13L34 5M57 13L66 5',ink,3)]
];
export const SIMPLE_NAMES=['Яблоко','Груша','Вишни','Клубника','Банан','Апельсин','Арбуз','Виноград','Ананас','Лимон','Слива','Киви','Круг','Квадрат','Треугольник','Ромб','Звезда','Сердце','Шестиугольник','Овал','Месяц','Крест','Спираль','Волны','Кот','Собака','Лиса','Сова','Рыба','Кролик','Медведь','Черепаха','Птица','Мышь','Бабочка','Пчела'];
const simple=[...fruit,...figures,...animals];
export const simpleIcon=id=>simple[id]??[];
export const classicName=t=>t<9?'Круги '+(t+1):t<18?'Палочки '+(t-8):t<27?'Числа '+(t-17):['Север','Юг','Запад','Восток','Красный дракон','Зелёный дракон','Белый дракон','Цветок 1','Цветок 2','Цветок 3','Цветок 4','Весна','Лето','Осень','Зима'][t-27];
function smallPos(n){
 if(n===1)return [[50,50]];
 const r=Math.ceil(n/3),count=Array.from({length:r},(_,i)=>Math.min(3,n-3*i));
 return count.flatMap((k,i)=>Array.from({length:k},(_,j)=>[50+(j-(k-1)/2)*25,50+(i-(r-1)/2)*27]));
}
export function classicIcon(t){
 if(t<9){const n=t+1;return smallPos(n).flatMap(([x,y],i)=>[C(x,y,n===1?28:10,[blue,red,green][i%3]),C(x,y,n===1?13:4,pale,ink,1.5)]);}
 if(t<18){const n=t-8;return smallPos(n).flatMap(([x,y],i)=>{const h=n===1?39:19;return [R(x-4,y-h/2,8,h,[green,blue,red][i%3]),L(`M${x-7} ${y}H${x+7}`,ink,2)];});}
 if(t<27)return [TXT(String(t-17),50,57,54),L('M25 76H75M35 85H65',red,5)];
 if(t<31)return [TXT(['С','Ю','З','В'][t-27],50,64,58,blue),L('M20 78H80',ink,4)];
 if(t===31)return [P('M50 8L91 50L50 92L9 50Z',red),C(50,50,17,pale)];
 if(t===32)return [P('M50 8L91 80H9Z',green),L('M37 61H63',pale,6)];
 if(t===33)return [R(12,12,76,76,pale,blue,7),R(27,27,46,46,'none',blue,3)];
 if(t<38)return [...flower([red,purple,orange,blue][t-34]),TXT(String(t-33),87,94,19)];
 if(t===38)return [P('M50 89V35M50 55Q20 18 9 46Q15 73 50 65M50 55Q80 18 91 46Q85 73 50 65',green),C(50,21,12,red)];
 if(t===39)return [C(50,50,22,gold),...Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return L(`M${50+31*Math.cos(a)} ${50+31*Math.sin(a)}L${50+43*Math.cos(a)} ${50+43*Math.sin(a)}`,orange,6);})];
 if(t===40)return [P('M50 7L58 30L83 18L72 46L94 54L66 68L50 91L34 68L6 54L28 46L17 18L42 30Z',orange),L('M50 20V91',ink,3)];
 return [L('M50 5V95M11 27L89 73M11 73L89 27M41 14L50 25L59 14M41 86L50 75L59 86M14 37L27 36L22 24M78 76L73 64L86 63M14 63L27 64L22 76M78 24L73 36L86 37',blue,4)];
}
export function iconSvg(parts){
 return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+parts.map(p=>p.t?'<text x="'+p.x+'" y="'+p.y+'" font-size="'+p.size+'" font-family="sans-serif" font-weight="700" text-anchor="middle" fill="'+p.c+'">'+p.t+'</text>':'<path d="'+p.d+'" fill="'+p.fill+'" stroke="'+p.stroke+'" stroke-width="'+p.lw+'" stroke-linejoin="round" stroke-linecap="round"/>').join('')+'</svg>';
}
