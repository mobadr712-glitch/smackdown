// ======== CONFIG: drop photos in assets/ and edit here ========
// head: cutout PNG of the face (transparent bg is best). ring: assets/ring.jpg
// perso: per-character AI personality knobs (used by aiThink + AI throw picks)
// agg=approach speed, cdMul=attack cooldown (lower=attacks more), taunt=taunt chance, wpn=weapon-chase, wpUse=weapon-swing,
// retreatMul=retreat tendency, rev=reversal bonus, blk=block reflex, circle=circle speed, erratic=direction-change rate,
// w=strike weights (punch/kick/upper/hb/fly/slam/grab), tw=throw weights (suplex/ddt/pslam/side)
const CHARS=[
 {id:'p1',name:'الاقرع الشرس',color:'#8d99a6',skin:'#e0a98a',head:DATA.f[0],snd:'aqra3',
  perso:{agg:1.15,cdMul:.8,taunt:.03,wpn:.4,wpUse:.6,retreatMul:.4,rev:0,blk:.5,circle:.8,erratic:1,
   w:{punch:3,kick:1.2,upper:2.2,hb:2.4,fly:.3,slam:1.8,grab:.5},tw:{suplex:2,ddt:1,pslam:3,side:1}}},
 {id:'p2',name:'الجمجم الفحل',color:'#f1f1f1',skin:'#d9a07a',head:DATA.f[1],
  perso:{agg:1,cdMul:1,taunt:.2,wpn:.7,wpUse:.8,retreatMul:1.3,rev:.05,blk:1,circle:1,erratic:1,
   w:{punch:1.2,kick:1.6,upper:1,hb:.8,fly:2.2,slam:2.4,grab:.8},tw:{suplex:1,ddt:2,pslam:2,side:2}}},
 {id:'p3',name:'الزمزوم المجنون',color:'#b03a78',skin:'#c8946c',head:DATA.f[2],
  perso:{agg:1.05,cdMul:.9,taunt:.1,wpn:4,wpUse:1.4,retreatMul:1.6,rev:.1,blk:.8,circle:1.8,erratic:2,
   w:{punch:1,kick:1.4,upper:1,hb:1.6,fly:1.6,slam:1,grab:2},tw:{suplex:1,ddt:3,pslam:1,side:3}}},
 {id:'taza',name:'طازه',color:'#2b6cb0',skin:'#e0b090',head:DATA.f[3],
  perso:{agg:1.1,cdMul:.85,taunt:.05,wpn:.6,wpUse:.7,retreatMul:.6,rev:.05,blk:.7,circle:1,erratic:1.2,
   w:{punch:2.4,kick:1.6,upper:2,hb:1.2,fly:1,slam:1.6,grab:.8},tw:{suplex:2,ddt:2,pslam:2,side:1}}},
 {id:'trumba',name:'ترومبه',color:'#c1121f',skin:'#ecc19b',head:DATA.f[4],
  perso:{agg:.95,cdMul:1.05,taunt:.3,wpn:.8,wpUse:.9,retreatMul:1.5,rev:.05,blk:.9,circle:1,erratic:1,
   w:{punch:1.4,kick:1.2,upper:1,hb:.8,fly:1.4,slam:2.6,grab:1},tw:{suplex:1,ddt:1,pslam:3,side:2}}},
 {id:'ashma',name:'اشمع يبناال',color:'#9d4edd',skin:'#d9a07a',head:DATA.f[5],snd:'ashma',
  perso:{agg:1.05,cdMul:.9,taunt:.14,wpn:2.5,wpUse:1.2,retreatMul:1.2,rev:.12,blk:.8,circle:1.6,erratic:1.8,
   w:{punch:1.4,kick:1.6,upper:1.2,hb:1.4,fly:1.4,slam:1.2,grab:1.6},tw:{suplex:1,ddt:2,pslam:1,side:3}}},
 {id:'kahraman',name:'كهرمان مشاكل',color:'#22223b',skin:'#dfa878',head:DATA.f[6],
  perso:{agg:1.12,cdMul:.85,taunt:.06,wpn:.5,wpUse:.7,retreatMul:.5,rev:.08,blk:.6,circle:.9,erratic:1.1,
   w:{punch:2,kick:1.4,upper:1.6,hb:1.8,fly:.8,slam:2,grab:1.4},tw:{suplex:3,ddt:2,pslam:2,side:1}}},
 {id:'mshmsh',name:'مشمش',color:'#386641',skin:'#e0a080',head:DATA.f[7],snd:'quack',
  perso:{agg:1,cdMul:.95,taunt:.18,wpn:1.5,wpUse:1,retreatMul:1.1,rev:.1,blk:.9,circle:1.4,erratic:1.5,
   w:{punch:1.6,kick:1.6,upper:1.2,hb:2,fly:1.2,slam:1.4,grab:1.4},tw:{suplex:2,ddt:2,pslam:1,side:2}}},
];
const RING_SRC='assets/ring.jpg';
// ==============================================================
const cv=document.getElementById('c');let g=cv.getContext('2d');const MAIN=g,LO=document.createElement('canvas'),W=960,H=540,GROUND=478;
const imgs={};function loadImg(src){const i=new Image();i.onload=()=>i.ok=1;i.src=src;return i}
CHARS.forEach(c=>c.img=loadImg(c.head));const ARENAS=[loadImg(DATA.a[0]),loadImg(DATA.a[1]),loadImg(DATA.a[2])];let arena=2;
const LEVELS=[
 {name:'الإحماء',ai:.25,hp:70,ch:{t:'win',txt:'اكسب'},opp:1},
 {name:'الكبير اللي مش كبير',ai:.4,hp:90,ch:{t:'time',v:50,txt:'اكسب في أقل من 50 ثانية'},opp:2},
 {name:'المتحدث الرسمي',ai:.55,hp:100,ch:{t:'hits',v:4,txt:'اتضرب 4 مرات بس أو أقل'},opp:3},
 {name:'الدبّاية',ai:.7,hp:120,ch:{t:'combo',v:3,txt:'اضرب 3 ضربات ورا بعض من غير ما يرد'},opp:0},
 {name:'الزعيم',ai:.85,hp:150,ch:{t:'slams',v:2,txt:'نزّل ضربتين سلام (كاملة)'},opp:2},
];
const PVL={name:'معركة أخوية',ai:.5,hp:100,ch:{t:'win',txt:'اللي يكسب ياخد الحزام'},opp:0};
const LINES={hit:['ده كل اللي عندك؟','حتى أمي بتضرب أقوى','أوب! حد حس بحاجة؟','دي كانت لمسة ولا ضربة؟','التأمين الصحي بتاعك شغال؟'],
 ko:['خلاص نام، الأحلام أحسن','كان فاضل حد يقولك إنك بتخسر','الحكم بيعدّ، وإنت بتفكر'],
 win:['طبعاً كسبت، متفاجئ؟','كان سهل، بس عادي'],lose:['تعالى نقول إنها كانت تسخين','أكيد الإيد اتزحلقت'],
 taunt:['شايفني؟ لسه هتشوف','متصور ده كله ببلاش؟','يا جماعة صوّروا ده'],block:['دفاع؟ جبان!','محترم... مش هنضحك عليك'],slam:['طيّااارة!','خد سلام من الدور الخامس']};
const pick=a=>a[Math.random()*a.length|0];
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
let stars={};try{stars=JSON.parse(lsGet('ss_stars')||'{}')||{}}catch(e){stars={}}
// ---- sharp canvas on high-DPI screens: backing store follows CSS size x devicePixelRatio (logical coords stay 960x540)
let CS=1,PT=false,PA=1.1;
function fitCanvas(){const r=cv.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(window.devicePixelRatio||1,2.5);
 const w=Math.max(W,Math.min(1920,Math.round(r.width*dpr)));const h=PT?Math.round(w*PA):Math.round(w*H/W);
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}CS=cv.width/W}
window.addEventListener('resize',fitCanvas);window.addEventListener('orientationchange',()=>setTimeout(fitCanvas,200));fitCanvas();
