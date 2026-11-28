let rumSel=false,rumOn=false,RUM=[],rumQ=[],rumT=0,rumBot=false,rumOut=0,rumN=0;
const GRP=['lock','locked','gm','gd','gh','held','pin','pinned'];
function rumAlive(){return RUM.filter(f=>!f.out&&f.hp>0)}
function rumInit(){rumOn=true;tagOn=false;benchP=benchE=null;document.body.classList.remove('tag');
 const N=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)?4:6;
 const pool=CHARS.filter(c=>c!==P.ch&&c!==E.ch).sort(()=>Math.random()-.5);
 rumQ=pool.slice(0,N-2);rumN=N;RUM=[P,E];rumT=9;rumOut=0;MATCH=480;banner='رويال رامبل: '+N+' مصارعين'}
function rumEnd(){return P.hp<=0||(rumQ.length===0&&rumAlive().filter(f=>f!==P).length===0)}
function rumStep(dt){if(!rumOn||scene!=='fight')return;
 rumT-=dt;if(rumT<=0&&rumQ.length){rumT=12;const c=rumQ.shift(),L=Math.random()<.5,nf=mk(c,L?80:W-80,L?1:-1,E.max,true);RUM.push(nf);addText({x:nf.x,y:GROUND-210,t:0,s:'دخل '+c.name+'!',c:'#ffd166'});sfx('bell')}
 RUM.forEach(f=>{if(f.out)return;
  if(f.hp>0&&f.st==='down'&&f.t<.3&&(f.x<=76||f.x>=W-76)){f.hp=0;f.st='ko';f.t=0}
  if(f.hp<=0){f.hp=0;f.out=time;if(f!==P)rumOut++;if(f.st!=='ko'){f.st='ko';f.t=0}addText({x:f.x,y:GROUND-190,t:0,s:'خرج من الرامبل!',c:'#ef476f'});sfx('whistle')}});
 RUM=RUM.filter(f=>f===P||!f.out||time-f.out<1.3);
 const al=rumAlive().filter(f=>f!==P),busy=f=>GRP.includes(f.st);
 if(al.length&&!P.g&&!pg&&!busy(P)&&!busy(E)){let best=(E.out||E.hp<=0)?null:E,bd=best?Math.abs(best.x-P.x)-40:1e9;al.forEach(f=>{const d=Math.abs(f.x-P.x);if(!busy(f)&&d<bd){best=f;bd=d}});if(best&&best!==E)E=best}
 {const st=RUM.filter(f=>!f.out&&f.hp>0&&!f.toss&&!busy(f)&&f.st!=='down'&&f.st!=='ko');
  for(let i=0;i<st.length;i++)for(let j=i+1;j<st.length;j++){const a=st[i],b=st[j],dx=b.x-a.x,ov=46-Math.abs(dx);if(ov>0){const s=(dx>=0?1:-1)*Math.min(ov/2+1,160*dt);b.x+=s;a.x-=s}}}
 const sp=P,se=E;rumBot=true;
 al.forEach(b=>{if(b===se)return;let t=null,td=1e9;RUM.forEach(o=>{if(o===b||o.out||o.hp<=0)return;const d=Math.abs(o.x-b.x);if(d<td){td=d;t=o}});if(!t)return;
  P=t;E=b;aiThink(dt);if(b.st==='down')stDown(b,dt);upd(b,t,dt)});
 P=sp;E=se;rumBot=false}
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
 if(P.st==='lock')return 'بوكس: سوبليكس | رجل: DDT | سلام: باوربومب | '+(tossOK(P)?'مسك أو راس: ارمي بره الحلبة! 🔥':'مسك أو راس: رمية جنب')+''+(P.meter>=100?' | تريقة: القاضية!':'');
 if(P.st==='locked')return 'دفاع بسرعة = ريفيرسال!';
 if(P.st==='down'||P.st==='held'||P.st==='pinned')return 'اضغط أي زرار بسرعة عشان تقوم أو تفك التثبيت!';
 if(P.st==='gh')return 'تثبيت = ابدأ العد';
 if(o.st==='down'&&Math.abs(P.x-cxOf(o))<150)return 'مسك: قفل أرضي  |  تثبيت: العد';
 if(items.some(it=>Math.abs(it.x-P.x)<70)&&!P.wp)return 'مسك: التقط السلاح';
 if(free(o)&&dx<100&&free(P))return 'مسك: ابدأ قفل';return ''}

requestAnimationFrame(frame);
