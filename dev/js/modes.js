// ===== Phase C: save system + game modes (career, tournament, survival, practice)
const SAVE_KEY='sd_save',GMN=['مسيرة','بطولة','صمود','تدريب'];
let SV={v:1,lvl:0,w:0,l:0,tw:0,best:0,gm:0};
function svClamp(x,lo,hi,d){x=+x;return Number.isFinite(x)&&x>=lo&&x<=hi?Math.floor(x):d}
function svLoad(){try{const o=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(o&&typeof o==='object'&&o.v===1){SV={v:1,lvl:svClamp(o.lvl,0,LEVELS.length-1,0),w:svClamp(o.w,0,99999,0),l:svClamp(o.l,0,99999,0),tw:svClamp(o.tw,0,99999,0),best:svClamp(o.best,0,99999,0),gm:svClamp(o.gm,0,3,0)}}}catch(e){}}
function svSave(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(SV))}catch(e){}}
svLoad();let gm=SV.gm;lvl=SV.lvl;
const TRN=['ربع النهائي','نصف النهائي','النهائي'],TRL=[1,2,4];
let modeCont=false,TR={r:0},SU={w:0,hp:0},prac=false,modeOn=false;
function modeAct(){return !pvp&&!tagSel&&!rumSel&&!net&&gm>0}
function togGm(){gm=(gm+1)%4;SV.gm=gm;svSave()}
function hudRound(){if(modeOn&&gm===1)return TRN[TR.r];if(modeOn&&gm===2)return 'موجة '+(SU.w+1);if(modeOn&&gm===3)return 'تدريب';return 'الجولة '+(lvl+1)+' / '+LEVELS.length}
function startLabel(){if(pvp)return 'يلا! لاعب 1 ضد لاعب 2 ▶';if(rumSel||tagSel)return 'ابدأ المرحلة '+(Math.min(lvl,LEVELS.length-1)+1)+'  ▶';return gm===0?'كمّل المسيرة: المرحلة '+(Math.min(lvl,LEVELS.length-1)+1)+'  ▶':'ابدأ '+GMN[gm]+'  ▶'}
function svLine(){return 'سجل: فوز '+SV.w+' / خسارة '+SV.l+'   بطولات: '+SV.tw+'   أفضل صمود: '+SV.best}
const _start=start;
start=function(l){modeOn=false;prac=false;
 if(!modeAct()){_start(l);if(!pvp&&!tagSel&&!rumSel&&!net)lvlSaveHook();return}
 if(!modeCont){TR.r=0;SU.w=0;SU.hp=0}modeCont=false;modeOn=true;
 const keepHp=SU.hp;
 if(gm===1)l=TRL[TR.r];else if(gm===2)l=Math.min(4,Math.floor(SU.w/2));else l=1;
 _start(l);
 const others=CHARS.filter(c=>c!==P.ch);
 if(gm===1){E.ch=others[(TR.r*2+(sel%3))%others.length];E.hp=E.max=Math.round(LEVELS[l].hp*(TR.r===2?1.1:1));banner=TRN[TR.r]+': '+E.ch.name;bt=2}
 else if(gm===2){E.ch=others[Math.floor(Math.random()*others.length)];E.hp=E.max=Math.round(LEVELS[l].hp*(1+.06*SU.w));if(SU.w>0)P.hp=Math.min(P.max,Math.max(P.max*.4,keepHp+P.max*.3));banner='موجة '+(SU.w+1)+': '+E.ch.name;bt=2}
 else{prac=true;E.hp=E.max=999;MATCH=5999;banner='تدريب: جرّب كل حركاتك';bt=2}
 arena=arenaSel>=0?arenaSel:(arena||0)};
function lvlSaveHook(){}
const _fin=finish;
finish=function(){
 if(!(modeOn&&modeAct())){_fin();if(!pvp&&!rumOn&&!net&&!tagOn&&res&&res.win!==undefined){if(res.win){SV.w++;if(lvl<LEVELS.length-1)SV.lvl=Math.max(SV.lvl,lvl+1)}else SV.l++;svSave()}return}
 const win=E.hp<=0&&P.hp>0;
 const go=(fn)=>()=>{modeCont=true;fn()};
 if(gm===3){res={gmx:1,title:'التدريب',sub:'اتعاد التدريب',btn:'اضغط للتكملة ▶',win:true,next:go(()=>start(lvl))};scene='result';return}
 if(gm===1){
  if(win){if(TR.r<2){TR.r++;res={gmx:1,win:true,title:'عديت! 👏',sub:'الدور الجاي: '+TRN[TR.r],btn:'اضغط للدور الجاي ▶',next:go(()=>start(lvl))}}
   else{SV.tw++;SV.w++;svSave();res={gmx:1,win:true,title:'بطل البطولة! 🏆',sub:'بطولات: '+SV.tw,btn:'اضغط للقائمة',next:()=>{scene='menu'}}}}
  else{SV.l++;svSave();res={gmx:1,win:false,title:'خرجت من البطولة 😅',sub:'وصلت: '+TRN[TR.r],btn:'اضغط عشان تعيد ↻',next:()=>start(lvl)}}
  scene='result';return}
 if(gm===2){
  if(win){SU.w++;SU.hp=P.hp;if(SU.w>SV.best){SV.best=SU.w}SV.w++;svSave();res={gmx:1,win:true,title:'موجة '+SU.w+' خلصت! 💪',sub:'صحتك: '+Math.round(P.hp/P.max*100)+'%  |  أفضل رقم: '+SV.best,btn:'اضغط للموجة الجاية ▶',next:go(()=>start(lvl))}}
  else{SV.l++;svSave();res={gmx:1,win:false,title:'وقعت في الموجة '+(SU.w+1)+' 😅',sub:'عديت '+SU.w+' موجات  |  أفضل رقم: '+SV.best,btn:'اضغط عشان تعيد ↻',next:()=>start(lvl)}}
  scene='result';return}}
const _ai=aiThink;
aiThink=function(dt){if(prac&&!pvp&&!rumOn&&E.ai){E.hp=Math.max(E.hp,500);if(P.hp<P.max*.5)P.hp=P.max;return}_ai(dt)};

// ---- fullscreen button
(function(){const b=document.getElementById('t_fs'),de=document.documentElement;if(!b)return;const can=de.requestFullscreen||de.webkitRequestFullscreen;if(!can)return;b.classList.add('ok');
 const isFs=()=>document.fullscreenElement||document.webkitFullscreenElement;
 b.onclick=()=>{try{if(isFs()){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{(de.requestFullscreen||de.webkitRequestFullscreen).call(de)}}catch(e){}};
 const up=()=>{b.textContent=isFs()?'خروج من الشاشة الكاملة':'ملء الشاشة';setTimeout(()=>window.dispatchEvent(new Event('resize')),150)};
 document.addEventListener('fullscreenchange',up);document.addEventListener('webkitfullscreenchange',up)})();
