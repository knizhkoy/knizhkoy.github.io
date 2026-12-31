// Оригинальные контурные рисунки в системе координат 0–100.
const p=(d,c='#fff')=>({d,c});
const line=(d)=>p(d,'none');
const cir=(x,y,r,c)=>p(`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`,c);
const ell=(x,y,a,b,c)=>p(`M${x-a} ${y}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0Z`,c);
const r=(x,y,w,h,c)=>p(`M${x} ${y}h${w}v${h}h${-w}Z`,c);
const red='#f26666',green='#7bc67d',blue='#73b8ed',yellow='#ffcf59',orange='#ff9d50',brown='#bd8b63',gray='#bdc9d1',pink='#ef9cb8',purple='#ad90d6',white='#fff',ink='#20374c';
export const apple=()=>[p('M50 34C22 12 8 40 20 68Q34 93 50 82Q71 94 84 64C96 34 72 13 50 34Z',red),line('M50 34Q47 20 55 12'),p('M53 26Q64 8 83 16Q74 33 53 26Z',green)];
export const pear=()=>[p('M40 24Q50 14 60 24L69 49Q96 77 68 89Q50 97 31 88Q7 75 31 49Z',green),line('M50 21L56 9'),p('M53 17Q68 5 77 18Q68 26 53 17Z',green)];
export const banana=()=>[p('M17 14Q2 64 36 86Q70 106 91 66L84 56Q64 78 41 59Q21 42 28 17Z',yellow),line('M17 14L25 10L29 18M86 58L93 63')];
export const grapes=()=>[line('M50 22Q52 10 62 8'),p('M52 16Q28 7 24 24Q40 32 52 16Z',green),...[[34,36],[63,36],[23,55],[50,55],[76,55],[38,74],[63,74],[50,89]].map(([x,y])=>cir(x,y,13,purple))];
export const orangeFruit=()=>[cir(50,56,36,orange),p('M49 22Q62 7 80 16Q70 29 49 22Z',green),line('M49 22L48 14M29 54h1M67 63h1M44 79h1')];
export const cherry=()=>[line('M30 63Q45 16 54 10Q74 34 73 61'),cir(28,69,19,red),cir(72,69,19,red),p('M54 14Q70 5 86 20Q70 28 54 14Z',green)];
export const strawberry=()=>[p('M50 31Q19 14 12 41Q7 63 50 94Q91 63 88 41Q83 14 50 31Z',red),p('M29 28L35 12L50 24L66 12L72 31L50 38Z',green),...[[31,47],[55,46],[70,51],[42,65],[58,72],[49,82]].map(([x,y])=>ell(x,y,1.5,3,yellow))];
export const pineapple=()=>[p('M30 30L19 10L41 24L48 5L56 24L76 10L68 32Z',green),ell(50,61,31,31,yellow),line('M25 43L65 87M22 65L52 91M38 33L78 74M65 35L22 76M78 50L39 91M47 33L22 55')];
export const watermelon=()=>[p('M10 39H90Q85 81 50 90Q15 81 10 39Z',green),p('M17 39H83Q78 75 50 80Q22 75 17 39Z',red),...[[31,51],[52,55],[69,48],[42,65],[61,66]].map(([x,y])=>ell(x,y,1.8,3,ink))];
export const plum=()=>[ell(50,56,30,37,purple),line('M50 20Q61 51 50 91M50 20L46 10'),p('M51 18Q70 3 81 17Q69 27 51 18Z',green)];

export const boot=()=>[p('M32 11H66V63L84 69Q97 76 88 90H15V74L32 62Z',red),line('M32 26H66M15 81H88')];
export const shirt=()=>[p('M34 15Q50 29 66 15L92 36L79 56L67 48V90H33V48L21 56L8 36Z',blue),line('M34 15Q50 44 66 15')];
export const hat=()=>[p('M21 55Q18 19 50 16Q80 19 79 55L94 66Q90 77 50 77Q10 77 6 66Z',purple),p('M22 46H78V56H22Z',yellow)];
export const mitten=()=>[p('M25 82L15 54Q13 43 23 41Q31 41 35 52V25Q35 10 51 10Q75 10 77 32L72 82Z',pink),r(25,79,47,12,blue)];
export const scarf=()=>[p('M18 15H83V37H59V88H38V37H18Z',green),line('M18 21H83M39 68H58M42 88v7M50 88v7M57 88v7')];
export const trousers=()=>[p('M25 13H75L83 89H57L50 50L43 89H17Z',blue),line('M25 25H75M50 25V50')];
export const dress=()=>[p('M34 13L45 17L55 17L66 13L78 33L65 42L62 56L86 91H14L38 56L35 42L22 33Z',pink),line('M38 56H62M45 17Q50 32 55 17')];
export const sock=()=>[p('M42 10H73V60Q78 84 45 89H17Q9 72 30 65L42 51Z',orange),line('M42 23H73M28 65Q42 79 32 89')];
export const cap=()=>[p('M12 60Q10 23 49 18Q80 18 80 55L98 63Q96 77 56 72L25 69Z',blue),line('M49 18Q64 30 61 58M13 60L80 55')];
export const shorts=()=>[p('M24 18H76L83 81H55L50 52L45 81H17Z',orange),line('M24 29H76M50 29V52')];

export const car=()=>[p('M10 60L18 44L29 28H68L83 45L91 50V76H9Z',red),p('M30 33H65L75 46H22Z',blue),cir(27,76,10,ink),cir(74,76,10,ink)];
export const bus=()=>[r(8,22,84,60,yellow),r(14,28,72,26,blue),line('M35 28V54M57 28V54M74 55V79'),cir(26,81,10,ink),cir(74,81,10,ink)];
export const bicycle=()=>[cir(24,70,19,white),cir(77,70,19,white),p('M24 70L43 42L57 70H24L50 70L66 42L77 70','none'),line('M43 42L37 32H50M66 42L62 25H73'),cir(54,70,4,gray)];
export const plane=()=>[p('M47 8Q54 5 56 15L59 37L90 54V64L59 56L58 75L72 85V91L50 85L28 91V85L42 75L41 56L10 64V54L41 37L44 15Q45 10 47 8Z',blue)];
export const train=()=>[r(10,53,80,24,red),r(58,28,25,26,green),r(20,38,39,22,blue),r(18,23,10,16,gray),cir(23,79,10,ink),cir(50,79,10,ink),cir(78,79,10,ink)];
export const ship=()=>[p('M9 66H91L75 84H24Z',blue),r(34,39,42,27,white),r(47,19,18,20,red),line('M42 49h4M56 49h4M66 49h4M9 92Q20 87 31 92Q42 97 53 92Q64 87 75 92Q86 97 94 92')];
export const helicopter=()=>[ell(42,55,28,20,green),p('M65 46L92 31V60L66 57Z',green),line('M42 35V16M10 16H73M23 76V86H66M54 76V86'),ell(34,51,12,10,blue)];
export const scooter=()=>[line('M19 75H68L81 18L91 18M82 18V11H72M32 75H67'),cir(22,80,9,gray),cir(70,80,9,gray)];
export const truck=()=>[r(8,25,53,48,green),p('M61 42H78L92 57V73H61Z',yellow),p('M68 47H76L85 58H68Z',blue),cir(25,76,10,ink),cir(77,76,10,ink)];
export const tractor=()=>[r(22,31,33,34,green),r(59,50,30,17,orange),r(28,36,20,20,blue),line('M69 50V27'),cir(26,74,20,ink),cir(78,76,12,ink),cir(26,74,8,gray)];

export const cup=()=>[p('M22 20H68L65 79Q46 91 25 79Z',blue),p('M68 33Q95 25 94 49Q93 66 68 61L68 50Q83 54 82 43Q80 38 68 43Z',blue),line('M22 20Q46 10 68 20')];
export const spoon=()=>[ell(50,29,20,25,gray),p('M45 49H55L55 88Q50 99 45 88Z',gray)];
export const fork=()=>[p('M28 8V33Q28 47 45 51V90Q50 99 55 90V51Q72 47 72 33V8H63V32H55V8H45V32H37V8Z',gray)];
export const plate=()=>[cir(50,50,40,white),cir(50,50,30,yellow),cir(50,50,24,white)];
export const kettle=()=>[p('M28 35Q37 23 58 25Q73 30 78 52Q90 71 73 86H30Q12 73 22 51Z',red),p('M23 50L8 31V54L20 67Z',red),p('M77 38Q96 30 97 53Q96 70 80 70L79 60Q87 59 87 49Q86 43 77 49Z',gray),line('M36 25H62M48 25V16H57')];
export const bowl=()=>[p('M9 33H91Q86 78 50 85Q14 78 9 33Z',blue),ell(50,33,41,10,white),line('M34 83H66')];
export const pan=()=>[ell(41,59,33,23,gray),ell(41,55,28,16,white),p('M73 51L94 38L99 46L74 61Z',brown)];
export const jug=()=>[p('M33 15H62L61 38Q82 56 73 79Q50 92 27 79Q18 56 39 38Z',blue),p('M69 38Q92 32 93 53Q92 70 74 67V57Q82 57 83 50Q83 44 69 48Z',blue),line('M32 15Q48 7 62 15')];
export const pot=()=>[p('M22 36H78L73 83H27Z',green),p('M18 36Q19 24 43 24V17H57V24Q81 24 82 36Z',gray),p('M22 44H8V57H23M78 44H92V57H77',green)];
export const bottle=()=>[p('M39 9H61V30L72 46V89H28V46L39 30Z',blue),r(37,8,26,10,yellow),r(29,53,42,22,white)];

export const hammer=()=>[r(44,36,13,57,brown),p('M10 16H70L78 28L70 42H10Z',gray),p('M73 16L90 12L82 31L74 37Z',gray)];
export const saw=()=>[p('M9 24H73L85 73L75 66L65 78L55 69L45 80L35 71L25 82L15 73Z',gray),p('M67 27Q88 15 94 31L96 52Q92 67 82 56Z',brown),p('M79 30L85 28L89 48L84 49Z',white)];
export const shovel=()=>[p('M37 9H63V22H55V59H45V22H37Z',brown),p('M27 56H73V72Q50 98 27 72Z',gray)];
export const rake=()=>[r(45,34,10,60,brown),r(12,20,76,14,gray),...Array.from({length:7},(_,i)=>r(14+i*11,9,5,17,gray))];
export const brush=()=>[p('M40 4H60V55H40Z',brown),r(24,52,52,15,gray),p('M24 67H76L70 95H30Z',yellow),line('M39 68v25M51 68v25M62 68v25')];
export const scissors=()=>[p('M42 48L13 6Q45 9 55 44L61 57Z',gray),p('M56 48L86 6Q57 13 45 44L39 57Z',gray),ell(32,75,18,19,red),ell(68,75,18,19,red),ell(32,75,8,10,white),ell(68,75,8,10,white)];
export const screwdriver=()=>[r(45,8,10,58,gray),p('M34 58H66V88Q50 101 34 88Z',orange),line('M41 67v19M59 67v19')];
export const wrench=()=>[p('M36 9L30 26L42 39L52 35L57 19L70 27Q75 48 59 55L27 91Q16 98 13 84L45 48Q22 37 22 23Z',gray)];
export const watering=()=>[p('M27 40H70L78 84H18Z',green),p('M25 48L7 20L4 32L21 64Z',green),p('M70 45Q96 34 96 57Q96 75 76 72L74 60Q87 63 85 53Q82 48 70 56Z',green),line('M42 40V29H58V40')];
export const broom=()=>[r(45,5,10,56,brown),p('M36 52H64L80 94H20Z',yellow),line('M37 68L34 92M50 68V92M62 68L66 92')];

const eyes=(x,y)=>[cir(x-10,y,2.5,ink),cir(x+10,y,2.5,ink)];
export const rabbit=()=>[ell(34,25,10,22,gray),ell(65,25,10,22,gray),ell(50,57,31,33,gray),...eyes(50,53),cir(50,63,4,pink),line('M50 67L44 72M50 67L56 72')];
export const fox=()=>[p('M11 11L40 27H60L89 11L82 52Q75 80 50 93Q25 80 18 52Z',orange),p('M20 55L50 68L80 55Q74 80 50 93Q26 80 20 55Z',white),...eyes(50,49),cir(50,73,5,ink)];
export const bear=()=>[cir(19,25,14,brown),cir(81,25,14,brown),cir(50,54,38,brown),ell(50,69,19,14,yellow),...eyes(50,48),cir(50,65,5,ink)];
export const wolf=()=>[p('M17 10L39 31H61L83 10L86 46L72 75L50 93L28 75L14 46Z',gray),p('M31 58L50 67L69 58L62 80L50 93L38 80Z',white),...eyes(50,48),cir(50,75,5,ink)];
export const squirrel=()=>[p('M45 67Q5 68 7 41Q5 5 34 9Q62 13 40 43Q27 52 49 53Z',orange),ell(60,68,23,25,orange),cir(68,39,17,orange),p('M58 30L58 12L71 24Z',orange),cir(74,37,3,ink),p('M72 47L89 48L80 54Z',brown),line('M60 77L74 76')];
export const deer=()=>[line('M28 41L22 15L11 8M22 22L8 24M72 41L78 15L89 8M78 22L92 24'),p('M27 39L11 32L15 53L30 57Q30 91 50 92Q70 91 70 57L85 53L89 32L73 39Z',brown),...eyes(50,49),cir(50,77,5,ink)];
export const hedgehog=()=>[p('M10 71L7 53L16 56L17 31L29 39L39 17L46 30L62 20L65 36L78 35L77 50L95 64L79 80L24 85Z',brown),p('M63 51L95 64L80 80L55 75Z',yellow),cir(76,59,3,ink),cir(94,64,3,ink)];
export const owl=()=>[p('M22 11L39 22H61L78 11L86 52Q88 90 50 92Q12 90 14 52Z',brown),cir(35,43,17,white),cir(65,43,17,white),cir(35,43,5,ink),cir(65,43,5,ink),p('M43 56H57L50 68Z',yellow),line('M35 76l8 5M57 76l8 5')];
export const wildBoar=()=>[ell(43,56,35,27,brown),p('M51 34L57 13L68 37L86 47L93 62L69 70Z',brown),ell(87,61,9,8,pink),cir(68,48,3,ink),p('M77 70Q84 81 95 70L88 67Z',white),line('M26 76V91H36M54 76V91H64')];
export const elk=()=>[line('M25 38L19 14L6 7M19 19L7 19M19 25L10 31M75 38L81 14L94 7M81 19L93 19M81 25L90 31'),p('M30 34L14 37L27 54L32 80Q50 98 68 80L73 54L86 37L70 34Z',brown),...eyes(50,48),ell(50,80,14,9,gray)];

export const dog=()=>[ell(21,38,13,25,brown),ell(79,38,13,25,brown),cir(50,54,33,yellow),ell(50,71,18,13,white),...eyes(50,48),cir(50,66,5,ink)];
export const cat=()=>[p('M18 10L38 27H62L82 10L88 55Q87 89 50 92Q13 89 12 55Z',gray),...eyes(50,50),p('M45 62H55L50 68Z',pink),line('M33 64L7 59M33 71L7 76M67 64L93 59M67 71L93 76M50 68L44 74M50 68L56 74')];
export const cow=()=>[p('M25 29L12 12Q30 9 39 29M75 29L88 12Q70 9 61 29',gray),ell(14,39,11,9,brown),ell(86,39,11,9,brown),ell(50,54,34,34,white),p('M34 25Q55 23 48 48Q32 54 20 43Z',ink),ell(50,74,26,15,pink),...eyes(50,52),cir(39,74,2,ink),cir(61,74,2,ink)];
export const pig=()=>[p('M17 28L11 10L36 25M83 28L89 10L64 25',pink),cir(50,55,36,pink),ell(50,70,21,13,red),...eyes(50,49),cir(43,70,2.5,ink),cir(57,70,2.5,ink)];
export const sheep=()=>[...[[25,29],[50,23],[76,29],[18,54],[82,54],[24,77],[51,82],[76,77]].map(([x,y])=>cir(x,y,17,white)),ell(50,55,23,29,gray),...eyes(50,48),line('M45 65Q50 69 55 65')];
export const horse=()=>[p('M31 13L40 31H60L66 13L75 32L72 65L88 80Q87 94 61 91L44 76L20 72Z',brown),p('M31 14L22 31L20 72L29 73L35 35Z',ink),cir(50,47,3,ink),cir(75,79,3,ink)];
export const chicken=()=>[ell(42,62,31,24,white),cir(68,39,20,white),p('M57 21L61 9L70 18L80 9L83 24Z',red),p('M83 35L98 43L83 48Z',yellow),cir(73,36,3,ink),p('M74 55L82 62L77 70Z',red),line('M34 83V94H26M53 83V94H45M21 45L7 29L9 63')];
export const duck=()=>[ell(44,64,33,23,yellow),cir(68,35,20,yellow),p('M85 34L98 40L84 46Z',orange),cir(75,32,3,ink),line('M20 47L8 33L11 61M30 63Q43 73 57 63')];
export const goat=()=>[p('M31 28Q12 9 33 6L44 27M69 28Q88 9 67 6L56 27',gray),p('M24 37L10 30L15 51L29 52M76 37L90 30L85 51L71 52',white),ell(50,53,26,31,white),p('M40 75L50 97L60 75Z',gray),...eyes(50,46),line('M46 65H54')];
export const rooster=()=>[p('M28 69Q7 59 9 30L24 41L27 21L42 43Z',green),ell(48,62,27,23,orange),cir(72,38,17,orange),p('M61 23L64 7L73 15L83 8L87 24Z',red),p('M85 35L98 40L85 45Z',yellow),cir(76,34,3,ink),line('M43 85V94H36M58 85V94H51')];

export const shark=()=>[p('M7 53Q37 31 59 36L63 17L76 39L92 27L88 51L97 71L74 61Q32 82 7 53Z',gray),cir(23,52,3,ink),line('M12 61L35 60')];
export const whale=()=>[p('M9 50Q10 25 39 28Q69 28 78 56L94 39L93 65L79 74Q52 91 24 79Q9 71 9 50Z',blue),line('M13 64Q31 79 52 70M37 28V13M37 13L27 20M37 13L49 20'),cir(26,52,3,ink)];
export const octopus=()=>[p('M24 52Q12 9 50 9Q88 9 76 52L91 68Q96 84 83 88L71 65L69 86L60 93L53 67L47 93L38 86L36 65L22 88Q7 84 9 68Z',purple),...eyes(50,38),line('M45 49Q50 53 55 49')];
export const crab=()=>[ell(50,61,27,22,red),p('M26 49Q2 45 8 13L21 28L32 12Q47 43 26 49Z',red),p('M74 49Q98 45 92 13L79 28L68 12Q53 43 74 49Z',red),line('M22 61L8 67M23 72L12 83M78 61L92 67M77 72L88 83'),cir(39,51,3,ink),cir(61,51,3,ink)];
export const jellyfish=()=>[p('M12 48Q10 10 50 10Q90 10 88 48L75 59L62 48L50 59L38 48L25 59Z',pink),line('M25 59Q10 71 25 91M38 53Q53 70 38 91M50 59Q39 75 50 91M62 53Q78 67 62 91M75 59Q63 75 75 91')];
export const dolphin=()=>[p('M6 57L25 48Q49 20 69 32L83 14L82 36Q96 48 82 63L96 77L78 76L69 66Q53 81 32 70L20 65L6 65Z',blue),p('M42 35L50 10L66 32Z',blue),cir(24,54,3,ink)];
export const seahorse=()=>[p('M44 10Q68 5 79 28L64 39L49 33Q68 49 61 60Q47 73 57 82Q68 89 76 73Q85 92 66 94Q35 98 35 74Q36 60 47 50L23 31L41 27Z',orange),cir(57,22,3,ink),line('M37 54L26 61L38 67M48 44L58 49')];
export const starfish=()=>[p('M50 5L62 35L95 36L70 58L78 91L50 73L22 91L30 58L5 36L38 35Z',orange),cir(50,50,7,yellow)];
export const lobster=()=>[ell(50,63,15,29,red),p('M38 46L18 43Q8 23 19 10L29 26L39 10Q51 28 38 46Z',red),p('M62 46L82 43Q92 23 81 10L71 26L61 10Q49 28 62 46Z',red),line('M34 56L18 62M34 67L17 75M66 56L82 62M66 67L83 75M44 38L40 8M56 38L60 8M39 83H61')];
export const clownfish=()=>[p('M10 50Q35 12 73 45L93 25V75L73 55Q35 88 10 50Z',orange),p('M34 28Q27 50 34 72L46 74Q39 50 46 26Z',white),p('M62 34L58 50L62 66L73 55V45Z',white),cir(24,48,4,ink)];

export const forest=()=>[...[[24,19],[51,6],[77,28]].flatMap(([x,y])=>[r(x-4,y+48,8,27,brown),p(`M${x} ${y}l-17 30h9l-14 22h44l-14-22h9Z`,green)])];
export const barn=()=>[p('M8 42L50 10L92 42V91H8Z',red),r(36,52,28,39,brown),p('M6 43L50 8L94 43L87 48L50 20L13 48Z',brown),line('M36 52L64 91M64 52L36 91')];
export const sea=()=>[p('M8 42Q22 28 36 42Q50 56 64 42Q78 28 92 42V88H8Z',blue),line('M8 59Q22 45 36 59Q50 73 64 59Q78 45 92 59M8 75Q22 61 36 75Q50 89 64 75Q78 61 92 75'),cir(76,19,11,yellow)];

const rows=[
 ['frukt',[[apple,'Яблоко'],[pear,'Груша'],[banana,'Банан'],[grapes,'Виноград'],[orangeFruit,'Апельсин'],[cherry,'Вишни'],[strawberry,'Клубника'],[pineapple,'Ананас'],[watermelon,'Арбуз'],[plum,'Слива']]],
 ['odezhda',[[boot,'Сапог'],[shirt,'Футболка'],[hat,'Шляпа'],[mitten,'Варежка'],[scarf,'Шарф'],[trousers,'Брюки'],[dress,'Платье'],[sock,'Носок'],[cap,'Кепка'],[shorts,'Шорты']]],
 ['transport',[[car,'Машина'],[bus,'Автобус'],[bicycle,'Велосипед'],[plane,'Самолёт'],[train,'Поезд'],[ship,'Корабль'],[helicopter,'Вертолёт'],[scooter,'Самокат'],[truck,'Грузовик'],[tractor,'Трактор']]],
 ['posuda',[[cup,'Кружка'],[spoon,'Ложка'],[fork,'Вилка'],[plate,'Тарелка'],[kettle,'Чайник'],[bowl,'Миска'],[pan,'Сковорода'],[jug,'Кувшин'],[pot,'Кастрюля'],[bottle,'Бутылка']]],
 ['instrument',[[hammer,'Молоток'],[saw,'Пила'],[shovel,'Лопата'],[rake,'Грабли'],[brush,'Кисть'],[scissors,'Ножницы'],[screwdriver,'Отвёртка'],[wrench,'Гаечный ключ'],[watering,'Лейка'],[broom,'Метла']]],
 ['forest',[[rabbit,'Заяц'],[fox,'Лиса'],[bear,'Медведь'],[wolf,'Волк'],[squirrel,'Белка'],[deer,'Олень'],[hedgehog,'Ёж'],[owl,'Сова'],[wildBoar,'Кабан'],[elk,'Лось']]],
 ['barn',[[dog,'Собака'],[cat,'Кошка'],[cow,'Корова'],[pig,'Свинья'],[sheep,'Овца'],[horse,'Лошадь'],[chicken,'Курица'],[duck,'Домашняя утка'],[goat,'Коза'],[rooster,'Петух']]],
 ['sea',[[shark,'Акула'],[whale,'Кит'],[octopus,'Осьминог'],[crab,'Краб'],[jellyfish,'Медуза'],[dolphin,'Дельфин'],[seahorse,'Морской конёк'],[starfish,'Морская звезда'],[lobster,'Омар'],[clownfish,'Рыба-клоун']]],
 ['place',[[forest,'Лес'],[barn,'Ферма'],[sea,'Море']]]
];
export const SLOVAR=Object.freeze(rows.flatMap(([group,a])=>a.map(([fn,name])=>Object.freeze({id:fn.name,name,group,draw:fn}))));
export const BY_ID=Object.freeze(Object.fromEntries(SLOVAR.map(x=>[x.id,x])));
export const SHAPES=['krug','kvadrat','treugolnik','romb','pryamougolnik','oval'];
export const COLORS=[['красный',red],['зелёный',green],['синий',blue],['жёлтый',yellow],['фиолетовый',purple]];
export function shape(id,c=yellow){switch(id){
 case 'krug':return[cir(50,50,35,c)];case 'kvadrat':return[r(15,15,70,70,c)];
 case 'treugolnik':return[p('M50 10L90 85H10Z',c)];case 'romb':return[p('M50 8L90 50L50 92L10 50Z',c)];
 case 'pryamougolnik':return[r(8,25,84,50,c)];case 'oval':return[ell(50,50,42,28,c)];
 default:throw new Error('Нет такой фигуры.');
}}
export const SHAPE_NAMES={krug:'круг',kvadrat:'квадрат',treugolnik:'треугольник',romb:'ромб',pryamougolnik:'прямоугольник',oval:'овал'};
export const SILHOUETTE_IDS=['apple','banana','grapes','pineapple','watermelon','boot','shirt','hat','mitten','dress','bicycle','plane','train','ship','helicopter','cup','spoon','fork','plate','kettle','hammer','saw','shovel','rake','scissors','broom','rabbit','squirrel','owl','chicken','cow','shark','whale','octopus','crab','jellyfish','seahorse','starfish'];
export function paths(item,mode='color'){
 const a=item.shape?shape(item.shape,COLORS[item.color][1]): BY_ID[item.id].draw();
 return a.map(({d,c})=>({d,fill:mode==='shadow'?c==='none'?'none':'#202a33':mode==='bw'?c==='none'?'none':'#fff':c,stroke:mode==='shadow'?'#202a33':'#20374c'}));
}
