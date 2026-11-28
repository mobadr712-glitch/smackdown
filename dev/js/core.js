// ======== CONFIG: drop photos in assets/ and edit here ========
// head: cutout PNG of the face (transparent bg is best). ring: assets/ring.jpg
const CHARS=[
 {id:'p1',name:'الاقرع الشرس',color:'#8d99a6',skin:'#e0a98a',head:DATA.f[0]},
 {id:'p2',name:'الجمجم الفحل',color:'#f1f1f1',skin:'#d9a07a',head:DATA.f[1]},
 {id:'p3',name:'الزمزوم المجنون',color:'#b03a78',skin:'#c8946c',head:DATA.f[2]},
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
const LINES={hit:['ده كل اللي عندك؟','حتى أمي بتضرب أقوى','أوب! حد حس بحاجة؟','دي كانت لمسة ولا ضربة؟','التأمين الصحي بتاعك شغال؟'],
 ko:['خلاص نام، الأحلام أحسن','كان فاضل حد يقولك إنك بتخسر','الحكم بيعدّ، وإنت بتفكر'],
 win:['طبعاً كسبت، متفاجئ؟','كان سهل، بس عادي'],lose:['تعالى نقول إنها كانت تسخين','أكيد الإيد اتزحلقت'],
 taunt:['شايفني؟ لسه هتشوف','متصور ده كله ببلاش؟','يا جماعة صوّروا ده'],block:['دفاع؟ جبان!','محترم... مش هنضحك عليك'],slam:['طيّااارة!','خد سلام من الدور الخامس']};
const pick=a=>a[Math.random()*a.length|0];
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
let stars={};try{stars=JSON.parse(lsGet('ss_stars')||'{}')||{}}catch(e){stars={}}
// ---- sharp canvas on high-DPI screens: backing store follows CSS size x devicePixelRatio (logical coords stay 960x540)
let CS=1,PT=false;const PA=1.2;
function fitCanvas(){const r=cv.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(window.devicePixelRatio||1,2.5);
 const w=Math.max(W,Math.min(1920,Math.round(r.width*dpr)));const h=PT?Math.round(w*PA):Math.round(w*H/W);
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}CS=cv.width/W}
window.addEventListener('resize',fitCanvas);window.addEventListener('orientationchange',()=>setTimeout(fitCanvas,200));fitCanvas();
