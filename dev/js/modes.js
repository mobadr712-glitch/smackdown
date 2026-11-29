// ===== Phase C: save system + game modes (career, tournament, survival, practice)
const SAVE_KEY='sd_save',GMN=['مسيرة','بطولة','صمود','تدريب','بطولة الحزام','هاردكور','قفص'];
let SV={v:1,lvl:0,w:0,l:0,tw:0,best:0,gm:0,belt:0};
function svClamp(x,lo,hi,d){x=+x;return Number.isFinite(x)&&x>=lo&&x<=hi?Math.floor(x):d}
function svLoad(){try{const o=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(o&&typeof o==='object'&&o.v===1){SV={v:1,lvl:svClamp(o.lvl,0,LEVELS.length-1,0),w:svClamp(o.w,0,99999,0),l:svClamp(o.l,0,99999,0),tw:svClamp(o.tw,0,99999,0),best:svClamp(o.best,0,99999,0),gm:svClamp(o.gm,0,6,0),belt:svClamp(o.belt,0,99999,0)}}}catch(e){}}
function svSave(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(SV))}catch(e){}}
svLoad();let gm=SV.gm;lvl=SV.lvl;
const TRN=['ربع النهائي','نصف النهائي','النهائي'],TRL=[1,2,4];
let CH={w:0,l:0,g:0};window.__cage=false;let modeCont=false,TR={r:0},SU={w:0,hp:0},prac=false,modeOn=false;
function modeAct(){return !pvp&&!tagSel&&!rumSel&&!net&&gm>0}
function togGm(){gm=(gm+1)%GMN.length;SV.gm=gm;svSave()}
function hudRound(){if(modeOn&&gm===1)return TRN[TR.r];if(modeOn&&gm===2)return 'موجة '+(SU.w+1);if(modeOn&&gm===3)return 'تدريب';if(modeOn&&gm===4)return 'الحزام: '+CH.w+'-'+CH.l;if(modeOn&&gm===5)return 'هاردكور';if(modeOn&&gm===6)return 'قفص';return 'الجولة '+(lvl+1)+' / '+LEVELS.length}
function startLabel(){if(pvp)return 'يلا! لاعب 1 ضد لاعب 2 ▶';if(rumSel||tagSel)return 'ابدأ المرحلة '+(Math.min(lvl,LEVELS.length-1)+1)+'  ▶';return gm===0?'كمّل المسيرة: المرحلة '+(Math.min(lvl,LEVELS.length-1)+1)+'  ▶':'ابدأ '+GMN[gm]+'  ▶'}
function svLine(){return 'سجل: فوز '+SV.w+' / خسارة '+SV.l+'   بطولات: '+SV.tw+'   أفضل صمود: '+SV.best+'   أحزمة: '+SV.belt}
const _start=start;
start=function(l){modeOn=false;prac=false;window.__cage=false;
 if(!modeAct()){_start(l);if(!pvp&&!tagSel&&!rumSel&&!net)lvlSaveHook();return}
 if(!modeCont){TR.r=0;SU.w=0;SU.hp=0;CH.w=0;CH.l=0;CH.g=0}modeCont=false;modeOn=true;
 const keepHp=SU.hp;
 if(gm===1)l=TRL[TR.r];else if(gm===2)l=Math.min(4,Math.floor(SU.w/2));else if(gm===4)l=3;else if(gm>=5)l=2;else l=1;
 _start(l);
 const others=CHARS.filter(c=>c!==P.ch);
 if(gm===1){E.ch=others[(TR.r*2+(sel%3))%others.length];E.hp=E.max=Math.round(LEVELS[l].hp*(TR.r===2?1.1:1));banner=TRN[TR.r]+': '+E.ch.name;bt=2}
 else if(gm===2){E.ch=others[Math.floor(Math.random()*others.length)];E.hp=E.max=Math.round(LEVELS[l].hp*(1+.06*SU.w));if(SU.w>0)P.hp=Math.min(P.max,Math.max(P.max*.4,keepHp+P.max*.3));banner='موجة '+(SU.w+1)+': '+E.ch.name;bt=2}
 else if(gm===4){E.ch=others[(sel+3)%others.length];E.hp=E.max=Math.round(LEVELS[l].hp*1.15);banner='الحزام: أفضل من 3';bt=2}
 else if(gm===5){E.ch=others[(sel+1)%others.length];E.hp=E.max=Math.round(LEVELS[l].hp*1.1);MATCH=240;items=[{t:'chair',x:200},{t:'chair',x:330},{t:'belt',x:480},{t:'chair',x:630},{t:'belt',x:760}];banner='هاردكور!';bt=2}
 else if(gm===6){E.ch=others[(sel+2)%others.length];E.hp=E.max=Math.round(LEVELS[l].hp*1.1);window.__cage=true;banner='القفص!';bt=2}
 else{prac=true;E.hp=E.max=999;MATCH=5999;banner='تدريب: جرّب كل حركاتك';bt=2}
 arena=arenaSel>=0?arenaSel:(arena||0)};
function lvlSaveHook(){}
const _fin=finish;
finish=function(){
 if(!(modeOn&&modeAct())){_fin();if(!pvp&&!rumOn&&!net&&!tagOn&&res&&res.win!==undefined){if(res.win){SV.w++;if(lvl<LEVELS.length-1)SV.lvl=Math.max(SV.lvl,lvl+1)}else SV.l++;svSave()}return}
 const win=E.hp<=0&&P.hp>0;
 const go=(fn)=>()=>{modeCont=true;fn()};
 if(gm===4){
  if(win){CH.w++;if(CH.w>=2){SV.belt++;SV.w++;svSave();res={gmx:1,win:true,title:'خدت الحزام! 🏆',sub:'أحزمة: '+SV.belt+'  ('+CH.w+'-'+CH.l+')',btn:'اضغط للقائمة',next:()=>{scene='menu'}}}
   else res={gmx:1,win:true,title:'كسبت الماتش! 👏',sub:'النتيجة '+CH.w+'-'+CH.l+' | كمّل',btn:'اضغط للماتش الجاي ▶',next:go(()=>start(lvl))}}
  else{CH.l++;if(CH.l>=2){SV.l++;svSave();res={gmx:1,win:false,title:'الحزام ضاع 😅',sub:'النتيجة '+CH.w+'-'+CH.l,btn:'اضغط عشان تعيد ↻',next:()=>start(lvl)}}
   else res={gmx:1,win:false,title:'خسرت الماتش',sub:'النتيجة '+CH.w+'-'+CH.l+' | لسه فيه فرصة',btn:'اضغط للماتش الجاي ▶',next:go(()=>start(lvl))}}
  scene='result';return}
 if(gm===5||gm===6){const nm=gm===5?'الهاردكور':'القفص';
  if(win){SV.w++;svSave();res={gmx:1,win:true,title:'فزت في '+nm+'! 💪',sub:'فوز: '+SV.w,btn:'اضغط للقائمة',next:()=>{scene='menu'}}}
  else{SV.l++;svSave();res={gmx:1,win:false,title:'خسرت في '+nm+' 😅',sub:'خسارة: '+SV.l,btn:'اضغط عشان تعيد ↻',next:()=>start(lvl)}}
  scene='result';return}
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
const _pk=pickAt;pickAt=function(f){const r=_pk(f);if(r&&modeOn&&gm===5&&f.wp&&!f.wp.hc){f.wp.hc=1;f.wp.dmg=Math.round(f.wp.dmg*1.5)}return r};
document.addEventListener('DOMContentLoaded',()=>{const _sg=stepG;stepG=function(dt){_sg(dt);if(modeOn&&window.__cage&&scene==='fight'){[P,E].forEach(f=>{if(f._cw>0)f._cw-=dt;else if(f.hp>1&&(f.st==='down'||f.st==='held'||f.toss)&&(f.x<=92||f.x>=W-92)){f.hp=Math.max(1,f.hp-7);f._cw=1.2;addText({x:f.x,y:GROUND-200,t:0,s:'رزعة في القفص!',c:'#ef476f'});sfx('kick')}})}};});
const _ai=aiThink;
aiThink=function(dt){if(prac&&!pvp&&!rumOn&&E.ai){E.hp=Math.max(E.hp,500);if(P.hp<P.max*.5)P.hp=P.max;return}_ai(dt)};

// ---- fullscreen button
(function(){const b=document.getElementById('t_fs'),de=document.documentElement;if(!b)return;const can=de.requestFullscreen||de.webkitRequestFullscreen;if(!can)return;b.classList.add('ok');
 const isFs=()=>document.fullscreenElement||document.webkitFullscreenElement;
 b.onclick=()=>{try{if(isFs()){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{(de.requestFullscreen||de.webkitRequestFullscreen).call(de)}}catch(e){}};
 const up=()=>{b.textContent=isFs()?'خروج من الشاشة الكاملة':'ملء الشاشة';setTimeout(()=>window.dispatchEvent(new Event('resize')),150)};
 document.addEventListener('fullscreenchange',up);document.addEventListener('webkitfullscreenchange',up)})();

/* ---- breakable table + live star rating (offline only) ---- */
document.addEventListener('DOMContentLoaded',()=>{
 const st=document.createElement('div');st.id='stars';st.style.cssText='position:fixed;top:52px;left:8px;z-index:3;font:800 13px system-ui;color:#ffd166;text-shadow:0 1px 4px #000;pointer-events:none;direction:ltr;display:none';document.body.appendChild(st);
 const _sg=stepG,_ah=applyHit;let lastStars='';
 window.__sc=0;
 applyHit=function(a,d,type){const h0=d.hp;_ah(a,d,type);const loss=Math.max(0,h0-d.hp);if(scene==='fight'){window.__sc+=loss*.5+(type==='slam'?6:type==='wpn'?5:type==='upper'?3:1);
  const T=window.__tbl;if(!net&&T&&T.alive&&(type==='slam'||type==='wpn'||type==='upper')&&Math.abs(d.x-T.x)<185)brkT(d)}};
 function brkT(d){const T=window.__tbl;T.alive=false;T.brk=0;T.bx=d.x;window.__sc+=14;d.hp=Math.max(1,d.hp-16);sfx('kick');sfx('slam');addFx(T.x,GROUND-30,'#c68642',22);addText({x:T.x,y:GROUND-220,t:0,s:'الترابيزة اتكسرت!',c:'#ffd166'})}
 stepG=function(dt){if(fightT<dt*2+.02||!window.__tbl){window.__tbl=net?null:{x:480,alive:true,brk:0};window.__sc=0}_sg(dt);
  if(scene!=='fight'){st.style.display='none';return}
  const T=window.__tbl;[P,E].forEach(f=>{if(T&&T.alive&&!net&&f.st==='down'&&f._ps!=='down'&&Math.abs(f.x-T.x)<150)brkT(f);f._ps=f.st});
  if(T&&!T.alive)T.brk+=dt;
  const s=Math.max(1,Math.min(5,1+window.__sc/70));window.__hype=Math.min(1,window.__sc/300);const full=Math.floor(s),half=s-full>=.5;const t='★'.repeat(full)+(half?'½':'')+'☆'.repeat(5-full-(half?1:0));
  if(t!==lastStars){lastStars=t;st.textContent=t}st.style.display='block'};
});
