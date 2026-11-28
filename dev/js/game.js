function stepG(dt){if(scene!=='fight')return;
 if(tagOn){tagCd[0]=Math.max(0,tagCd[0]-dt);tagCd[1]=Math.max(0,tagCd[1]-dt);
  [benchP,benchE].forEach(b=>{if(b&&b.hp>0)b.hp=Math.min(b.max,b.hp+dt*3)});
  if(P.hp<=0&&benchP&&benchP.hp>0)swapTag(0,1);if(E.hp<=0&&benchE&&benchE.hp>0)swapTag(1,1);
  if(!pvp&&E.ai&&E.hp>0&&E.hp/E.max<.3&&benchE&&benchE.hp>benchE.max*.5&&free(E))swapTag(1)}
 if(free(P))P.face=E.x>P.x?1:-1;if(pvp&&free(E))E.face=P.x>E.x?1:-1;
 [[P,E],[E,P]].forEach(([f,o])=>{if(f.st==='lock')stLock(f,dt);else if(f.st==='gm')stMove(f,dt);else if(f.st==='pin')stPin(f,dt);else if(f.st==='gh')stHold(f,dt);else if(f.st==='down')stDown(f,dt)});
 if(fightT>=MATCH&&P.hp>0&&E.hp>0){const lo=P.hp/P.max<=E.hp/E.max?P:E;lo.hp=0;pinWin=1;say='الوقت خلص: قرار الحكام',sayT=3;sfx('whistle')}}
function drawItems(){items.forEach(it=>{const x=it.x,y=GROUND+2;g.fillStyle='#0006';g.beginPath();g.ellipse(x,y+4,22,5,0,0,7);g.fill();
 if(it.t==='chair'){g.fillStyle='#5a3a1a';g.fillRect(x-14,y-18,28,6);g.fillRect(x-14,y-40,6,24);g.fillRect(x-12,y-12,4,12);g.fillRect(x+8,y-12,4,12);g.fillStyle='#8b5a2b';g.fillRect(x-12,y-38,3,20)}
 else{g.fillStyle='#111';g.fillRect(x-24,y-12,48,10);g.fillStyle='#ffd166';g.fillRect(x-10,y-15,20,16);g.fillStyle='#fff6';g.fillRect(x-8,y-13,8,5)}})}
function drawWp(f,hx,hy){if(!f.wp)return;g.save();g.translate(hx,hy);g.rotate(-.5);if(f.wp.t==='chair'){g.fillStyle='#0b0b12';g.fillRect(-9,-64,44,12);g.fillRect(-9,-100,12,46);g.fillStyle='#8b5a2b';g.fillRect(-7,-62,40,8);g.fillRect(-7,-98,8,44);g.fillRect(-5,-54,7,26);g.fillRect(24,-54,7,26)}
 else{g.fillStyle='#0b0b12';g.fillRect(-9,-60,18,82);g.fillStyle='#3a2a18';g.fillRect(-6,-58,12,78);g.fillStyle='#ffd166';g.fillRect(-14,-30,28,26);g.fillStyle='#0b0b12';g.strokeStyle='#0b0b12';g.lineWidth=3;g.strokeRect(-14,-30,28,26);g.fillStyle='#fff8';g.fillRect(-10,-26,10,8)}g.restore()}
function mmss(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function hintTxt(){const o=E,dx=Math.abs(o.x-P.x);
 if(P.st==='lock')return 'بوكس: سوبليكس | رجل: DDT | سلام: باوربومب | مسك أو راس: رمية جنب'+(P.meter>=100?' | تريقة: القاضية!':'');
 if(P.st==='locked')return 'دفاع بسرعة = ريفيرسال!';
 if(P.st==='down'||P.st==='held'||P.st==='pinned')return 'اضغط أي زرار بسرعة عشان تقوم أو تفك التثبيت!';
 if(P.st==='gh')return 'تثبيت = ابدأ العد';
 if(o.st==='down'&&Math.abs(P.x-cxOf(o))<150)return 'مسك: قفل أرضي  |  تثبيت: العد';
 if(items.some(it=>Math.abs(it.x-P.x)<70)&&!P.wp)return 'مسك: التقط السلاح';
 if(free(o)&&dx<100&&free(P))return 'مسك: ابدأ قفل';return ''}

requestAnimationFrame(frame);
