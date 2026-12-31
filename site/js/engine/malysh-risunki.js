import {NASHI} from './malysh-nashi.js';
// Original vector artwork, local 100×100 coordinates, strokes suit print and colouring.
const P=(d,fill='#ffffff')=>({d,fill});
const C=(x,y,r,fill)=>P(`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`,fill);
const leaf=(x,y)=>P(`M${x} ${y}q-22 -24 -40 -7q4 22 40 7M${x} ${y}q25 -24 40 -7q-4 22 -40 7`,'#b8dfb5');
const stem=P('M50 91V37','none');
const petals=(color='#f4b9cb')=>[C(50,18,13,color),C(30,31,13,color),C(69,31,13,color),C(40,49,13,color),C(61,49,13,color),C(50,34,11,'#ffe294')];
const flower=(color)=>[stem,leaf(50,69),...petals(color)];
const cat=(col,marks=[])=>[P('M17 52Q6 62 8 76Q11 83 21 77Q29 62 35 63M23 52Q36 37 63 50L77 46Q92 48 92 63L84 69L69 66L65 86H56L54 67H42L35 86H25L28 64Q18 63 17 52Z',col),P('M73 48L71 34L80 40L85 32L90 46Z',col),C(84,50,1.8,'#222222'),P('M87 59l7 2','none'),...marks];
const spots=(a)=>a.map(([x,y])=>C(x,y,2.5,'#594a42'));
const bird=(col,beak='#f2bd55',extra=[])=>[P('M18 56Q25 34 54 43Q59 33 65 23Q81 17 85 33Q89 42 75 49Q72 65 52 72L22 74L9 67Z',col),P('M29 48Q60 42 61 61Q48 69 34 62Z','#e8e4df'),P('M85 34l12 7-13 3Z',beak),C(77,33,2,'#222222'),P('M45 72v16h-12M57 70v18h12','none'),...extra];
const longbird=(col,c='#efad71')=>[P('M17 56Q23 36 52 44Q65 42 66 17Q66 8 78 10Q89 15 80 25L73 45Q78 55 64 68L23 73Z',col),P('M29 50Q48 38 61 55Q50 66 32 62Z','#e1edf1'),P('M82 15l17 6-17 4Z',c),C(77,16,2,'#222222'),P('M40 71L34 93H23M54 71L59 93H69','none')];
const flowerStem=(d,col,le)=>[P('M50 91V38','none'),le||leaf(50,74),P(d,col)];
export const RISUNKI={
paw:[C(50,66,21,'#f3cd9e'),C(21,36,11,'#f3cd9e'),C(42,24,11,'#f3cd9e'),C(65,25,11,'#f3cd9e'),C(83,40,11,'#f3cd9e')],
forest:[P('M5 83H95','none'),P('M23 83v-38M50 83V26M77 83V46','none'),P('M5 65L23 20L41 65ZM25 55L50 7L75 55ZM58 67L77 24L96 67Z','#b8dfb5')],
tree:[P('M44 90h13V53H44Z','#e7c4a2'),C(50,37,28,'#b8dfb5'),C(27,42,18,'#b8dfb5'),C(73,44,18,'#b8dfb5')],
leaf:[P('M18 82Q16 23 84 10Q89 73 18 82Z','#b8dfb5'),P('M14 87L75 23M38 62l-3-22M52 48l21 1','none')],
trash:[P('M16 90V52Q16 44 22 40V24H34V40Q40 44 40 52V90Z','#a8d9ed'),P('M20 14H36V24H20Z','#f0a1a1'),P('M16 58H40V74H16Z','#ffffff'),P('M56 48L62 90H86L92 48Z','#ffe294'),P('M53 40H95V48H53Z','#e1edf1'),P('M80 40L86 14L94 10M60 62H88','none'),P('M4 90H98','none')],
bin:[P('M22 30h56l-8 58H30Z','#b8dfb5'),P('M17 25H83V32H17Z','#b8dfb5'),P('M37 24V15H63V24M41 42v34M59 42v34','none')],
sign:[C(50,50,42,'#ffffff'),P('M50 74V44M50 62Q38 60 36 50Q48 50 50 62M50 58Q62 56 64 46Q52 46 50 58','#b8dfb5'),C(50,34,10,'#f4b9cb'),C(50,34,4,'#ffe294'),{d:'M8 50a42 42 0 1 0 84 0a42 42 0 1 0 -84 0M20 20L80 80',fill:'none',s:'#d8263f',w:6}],
watering:[P('M26 45h44v39H26Z','#a8d9ed'),P('M26 49Q7 35 9 59Q8 72 26 67M70 53L87 28L96 31L74 70Z','#a8d9ed'),P('M89 18l5-7M80 20l2-10','none')],
seed:[P('M12 81H88M50 82V38','none'),P('M50 54Q16 57 17 29Q42 24 50 54Z','#b8dfb5'),P('M50 45Q54 13 83 17Q88 42 50 45Z','#b8dfb5')],
earth:[C(50,50,41,'#a8d9ed'),P('M18 27L28 14L45 18L40 35L54 45L41 61L30 54L25 39ZM68 12L87 29L82 47L60 57L62 78L80 83L91 61L92 35Z','#b8dfb5')],
river:[P('M5 13H95V88H5Z','#b8dfb5'),P('M35 13Q80 38 35 52Q2 71 50 88H76Q29 65 66 51Q95 33 59 13Z','#a8d9ed')],
heart:[P('M50 85L12 48Q-1 23 20 14Q39 8 50 31Q61 8 80 14Q101 23 88 48Z','#f4b9cb')],
nest:[P('M9 70Q50 97 91 70L82 51H18Z','#e7c4a2'),C(36,45,13,'#ffffff'),C(63,45,13,'#ffffff'),P('M12 68L85 80M17 59L78 76','none')],
feeder:[P('M21 43h58v41H21ZM8 43L50 12L92 43Z','#e7c4a2'),P('M36 55h28v29H36Z','#ffffff'),P('M50 12V3','none')],
drop:[P('M50 8Q15 50 15 65A35 35 0 1 0 85 65Q85 50 50 8Z','#a8d9ed')],
tap:[P('M14 24H42V12H56V24H80V38H56Q56 59 69 59H87V74H65Q41 73 41 38H14Z','#e1edf1'),P('M27 12H71M81 80q-9 12-9 15h18q0-3-9-15Z','#a8d9ed')],
snow:[P('M50 8V92M8 50H92M21 21L79 79M21 79L79 21M40 18l10 10 10-10M40 82l10-10 10 10M18 40l10 10-10 10M82 40l-10 10 10 10','none')],
bowl:[P('M12 50Q18 87 50 87Q82 87 88 50Z','#a8d9ed'),P('M12 50Q50 32 88 50Q50 65 12 50Z','#e1edf1')],
brush:[P('M34 57L59 88L69 78L45 50Z','#e7c4a2'),P('M12 16L60 12L67 45L20 56Z','#a8d9ed'),P('M22 24l5 21M32 22l5 21M42 20l5 21M52 18l5 21','none')],
road:[P('M31 4L10 96H90L69 4Z','#e1edf1'),P('M50 8v17M50 35v16M50 61v16M50 87v9','none')],
traffic:[P('M34 8H66V75H34Z','#e1edf1'),C(50,21,9,'#f0a1a1'),C(50,41,9,'#ffe294'),C(50,61,9,'#b8dfb5'),P('M50 75V94','none')],
crosswalk:[P('M8 23H92V78H8Z','#e1edf1'),...Array.from({length:6},(_,i)=>P(`M${12+i*14} 29h7v43h-7Z`,'#ffffff'))],
bus:[P('M10 35Q10 20 23 20H84Q91 20 91 34V71H10Z','#ffe294'),P('M20 31H40V50H20ZM46 31H66V50H46ZM71 31H84V64H71Z','#a8d9ed'),C(27,74,10,'#e1edf1'),C(76,74,10,'#e1edf1')],
apple:[P('M50 31Q20 8 13 44Q7 73 36 90Q50 96 60 89Q94 84 87 48Q80 16 50 31Z','#f0a1a1'),P('M50 31Q47 11 63 6M50 21Q72 5 82 16Q72 30 50 21Z','#b8dfb5')],
yew:[P('M46 15h8v76h-8Z','#e7c4a2'),...Array.from({length:5},(_,i)=>P(`M50 ${20+i*12}l-25 15 25-6 25 6Z`,'#b8dfb5')),C(27,62,5,'#f0a1a1'),C(73,55,5,'#f0a1a1')],
iris:flowerStem('M50 47Q18 43 15 20Q36 12 50 38Q43 9 50 5Q57 9 50 38Q64 12 85 20Q82 43 50 47Q80 49 72 68Q50 57 28 68Q20 49 50 47Z','#c4b7e6'),
crocus:flowerStem('M50 56Q17 46 18 13Q42 6 50 38Q58 6 82 13Q83 46 50 56Z','#c4b7e6'),
...Object.fromEntries(Object.entries(NASHI).map(([k,v])=>[k,v.map(([d,f,s,w,kf])=>({d,fill:f??'none',s,w,kf}))]))
};
