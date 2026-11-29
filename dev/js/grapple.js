// ===== Phase C: grapple -> throw -> ground -> pin -> kick-out flow
const GS=['lock','locked','gm','gd','pin','pinned','gh','held'];
let items=[],pg=null,pinWin=0,MATCH=180;const dbl={left:0,right:0};
function inGS(f){return GS.indexOf(f.st)>=0}
function lying(f){return f.st==='down'||f.st==='pinned'||f.st==='held'||f.st==='ko'}
function dbTap(k){if(k==='left'||k==='right'){const n=performance.now();if(dbl['t'+k]&&n-dbl['t'+k]<300){dbl[k]=1;setTimeout(()=>{dbl[k]=0},180)}dbl['t'+k]=n}}
function resetC(){items=[{t:'chair',x:210},{t:'belt',x:750}];pg=null;pinWin=0;[P,E].forEach(f=>{f.g=null;f.wp=null;f.goal=null})}
const L2={thr:['دي رمية ولا نقل عفش؟','الأرض حبّته أوي','ده مش مصارعة ده نقل مفروشات','شيل بقى شيل!'],
 pin:['واحد... اتنين...','الحكم دايخ من العدّ','استسلم يا باشا!','العد شغّال، يا رب ما يقوم'],
 ko:['لأ لسه فيه نفس!','عنيد زي الحمار!','قوم يا بطل مش وقته','فك التثبيت بسحر!'],
 rev:['رد عليه الصاع صاعين!','قلبتها عليه!','جيت للي أشطر منك','الحركة اتعكست!'],
 wp:['الحكم: ممنوع السلاح! (وبيبص في الناحية التانية)','سلاح؟ ده مش شرف المهنة','كرسي؟ ده مقعد الحكم يا جدع','الحكم مشغول بالموبايل'],
 fin:['القاضية!','رمية العمر دي','يا دين أمي...'],gr:['قفل أرضي، بالراحة عليه','ده مش يوغا يا جدع','ريّح شوية بس']};
function sayL(a){say=pick(a);sayT=2}
function sm(x){return x<=0?0:x>=1?1:x*x*(3-2*x)}function seg(u,a,b){return sm((u-a)/(b-a))}
const MOVES={
 suplex:{dur:.95,dmg:15,imp:.7,fd:0,fn:u=>({dx:36-125*seg(u,.1,.72),lift:95*Math.sin(Math.PI*seg(u,.1,.72)),rt:-1.55*seg(u,.1,.72)})},
 ddt:{dur:.85,dmg:13,imp:.6,fd:1,fn:u=>({dx:30+10*seg(u,.4,.6),lift:16*Math.sin(Math.PI*seg(u,.2,.6)),rt:1.3*seg(u,.1,.55)})},
 pslam:{dur:1.05,dmg:21,imp:.72,fd:0,fn:u=>({dx:24+40*seg(u,.55,.72),lift:150*seg(u,0,.4)*(1-seg(u,.55,.72)),rt:-.3*seg(u,0,.4)-1.25*seg(u,.55,.72)})},
 side:{dur:.9,dmg:16,imp:.62,fd:0,fn:u=>({dx:8+52*seg(u,.55,.7),lift:85*seg(u,0,.35)*(1-seg(u,.55,.7)),rt:-1.55*seg(u,0,.3)})},
 bomb:{dur:1.5,dmg:34,imp:.82,fd:0,fn:u=>({dx:20+46*seg(u,.72,.86),lift:190*seg(u,0,.5)*(1-seg(u,.72,.86)),rt:-.3*seg(u,0,.5)-1.25*seg(u,.72,.86)})}};
const MNAME={suplex:'سوبليكس!',ddt:'دي دي تي!',pslam:'باوربومب!',side:'رمية جنب!',bomb:'القاضية!!'};
function startLock(a,d){if(rumBot)return false;if(!free(a)||!(free(d)||d.st==='block')||inGS(a)||inGS(d))return false;
 a.face=d.x>a.x?1:-1;d.face=-a.face;const mid=(a.x+d.x)/2;a.x=mid-a.face*24;d.x=mid+a.face*24;a.vx=d.vx=0;
 a.st='lock';a.t=0;a.g={d:d,k:'lock',t:0,pick:.4+Math.random()*.35};d.st='locked';d.t=0;d.g=null;
 d.rev=d.ai?(Math.random()<.1+Math.max(.08,Math.min(1.15,LEVELS[lvl].ai+DAI[diff]))*.3+((d.ch.perso||DEF_PER).rev||0)?.15+Math.random()*.35:-1):-1;
 sfx('grab');addText({x:mid,y:GROUND-200,t:0,s:'قفل!',c:'#fff'});if(!d.ai)addText({x:d.x,y:GROUND-250,t:0,s:'دافع بسرعة = ريفيرسال!',c:'#8ecae6'});return true}
function reverse(a,d){a.st='locked';a.t=0;a.g=null;d.st='lock';d.t=0;d.g={d:a,k:'lock',t:0,pick:.4+Math.random()*.35};a.rev=-1;
 a.face=d.x>a.x?1:-1;d.face=-a.face;sfx('block');shake=8;addFx((a.x+d.x)/2,GROUND-110,'#8ecae6',10);addText({x:(a.x+d.x)/2,y:GROUND-200,t:0,s:'ريفيرسال!',c:'#fff'});sayL(L2.rev);cheer(.6);crowdEx=1}
function tossOK(a){return rumOn&&((a.face>0&&a.x>=W-240)||(a.face<0&&a.x<=240))}
function startMove(a,k){const g=a.g,d=g.d,D=MOVES[k];a.st='gm';a.t=0;a.g={d:d,k:k,t:0,D:D,hit:0};if(k==='side'&&tossOK(a)){a.g.toss=1;d.toss=1}d.st='gd';d.t=0;if(k==='bomb')a.meter=0;
 spend(a,THROW_SC[k]||0);sfx('whoosh');addText({x:a.x,y:GROUND-230,t:0,s:a.g.toss?'فوق الحبل!!':MNAME[k],c:a.g.toss?'#ffd166':'#fff'});if(k==='bomb'){sayL(L2.fin)}else if(Math.random()<.5)sayL(L2.thr)}
function stLock(a,dt){const g=a.g,d=g.d;g.t+=dt;if(!g||d.st!=='locked'){a.st='idle';return}a.vx=d.vx=0;
 if(d.ai&&d.rev>=0&&g.t>d.rev){reverse(a,d);return}
 if(a.ai&&g.t>g.pick){const tw=(a.ch.perso||DEF_PER).tw;let k;if(a.meter>=100)k='bomb';else k=(tossOK(a)&&Math.random()<.75)?'side':wpick(tw);startMove(a,k);return}
 if(g.t>1.1){d.vx=260*a.face;d.hp-=3;d.st='hit';d.t=0;a.st='idle';a.t=0;sfx('punch');addText({x:d.x,y:GROUND-170,t:0,s:'زقّة',c:'#fff'})}}
function stMove(a,dt){const g=a.g,d=g.d;if(!g.D||d.st!=='gd'){a.st='idle';return}g.t+=dt;const u=Math.min(1,g.t/g.D.dur),m=g.D.fn(u);a.vx=0;d.vx=0;
 d.face=-a.face;d.x=g.toss?Math.max(-60,Math.min(W+60,a.x+a.face*m.dx*(1+2.6*u))):Math.max(70,Math.min(W-70,a.x+a.face*m.dx));d.oy=-m.lift;d.rt=m.rt;
 if(!g.hit&&u>=g.D.imp){g.hit=1;const big=g.k==='bomb'||g.k==='pslam';d.hp-=g.D.dmg*(.9+Math.random()*.2)*staMul(a)*(a.ai&&!pvp&&!net?DM[diff]:1)*powMul(a)*defMul(d);a.meter=Math.min(100,a.meter+16);d.meter=Math.min(100,d.meter+6);
  shake=big?22:14;sfx('slam');crowdEx=1;addFx(d.x,GROUND-20,'#ffd166',big?22:14);addText({x:d.x,y:GROUND-170,t:0,s:big?'بوووم!':'طخ!',c:'#fff'});shout();if(!a.ai)slams++;if(!a.ai){combo+=2;if(combo>maxCombo)maxCombo=combo}else combo=0;d.hitsTaken++;if(d.hp<=0)d.hp=0}
 if(u>=1){if(g.toss){d.hp=0;addText({x:Math.max(90,Math.min(W-90,d.x)),y:GROUND-200,t:0,s:'برّا الحلبة!',c:'#ffd166'})}d.st='down';d.t=0;d.oy=g.toss?-30:0;d.rt=0;d.fd=g.D.fd;d.rot=.9;d.mash=0;a.st='idle';a.t=0;a.vx=-a.face*90;a.g=null;
  if(!a.ai&&d.hp>0)say='تثبيت؟ دوس تثبيت وهيبدأ العد',sayT=2.5}}
function stDown(f,dt){const hpk=1-f.hp/f.max;const need=(f.ai?2.0:2.3)+hpk*1.4;if(f.t>=need){f.st='idle';f.t=0;f.fd=0;f.cd=.5}}
function cxOf(d){return d.x+(d.fd?1:-1)*d.face*55}
function startGround(a,d){if(rumBot)return false;if(!free(a)||d.st!=='down'||Math.abs(a.x-cxOf(d))>150)return false;
 a.face=cxOf(d)>a.x?1:-1;a.st='gh';a.t=0;a.g={d:d,k:d.fd?'armbar':'head',t:0,tick:0};d.st='held';d.t=0;sfx('grab');sayL(L2.gr);
 addText({x:a.x,y:GROUND-200,t:0,s:d.fd?'قفل دراع!':'قفل راس!',c:'#fff'});return true}
function stHold(a,dt){const g=a.g,d=g.d;if(d.st!=='held'){a.st='idle';a.g=null;return}g.t+=dt;g.tick+=dt;a.vx=d.vx=0;
 a.x+=(cxOf(d)-a.face*58-a.x)*Math.min(1,dt*8);
 if(g.tick>=.5){g.tick=0;d.hp-=(g.k==='armbar'?4:2.5)*powMul(a)*defMul(d);a.meter=Math.min(100,a.meter+4);sfx('punch');addFx(d.x,GROUND-30,'#ffd166',3);if(d.hp<=0)d.hp=0}
 if(g.k==='armbar'&&g.t>1.5&&d.hp>0&&d.hp<d.max*.3){a.st='idle';a.t=0;a.g=null;d.st='down';d.t=1;d.hp=0;pinWin=1;shake=14;sfx('whistle');addText({x:d.x,y:GROUND-200,t:0,s:'استسلم!',c:'#ffd166'});say='استسلم! الحكم وقف المباراة',sayT=3;shout();return}
 if(a.ai&&g.t>.9&&g.t<.95&&d.hp<d.max*.8&&Math.random()<.6){tryPin(a,d);return}
 if(d.ai)g.t+=dt*.25;
 if(g.t>=2.3||d.hp<=0){a.st='idle';a.t=0;a.g=null;d.st='down';d.t=.9;a.cd=.4}}
function tryPin(a,d){if(rumBot)return false;if(!(a.st==='gh'||free(a))||!(d.st==='down'||d.st==='held')||Math.abs(a.x-cxOf(d))>160)return false;
 a.face=cxOf(d)>a.x?1:-1;a.st='pin';a.t=0;a.g=null;d.st='pinned';d.t=0;d.ko=0;pg={a:a,d:d,t:0,cnt:0,ri:0};sfx('grab');sayL(L2.pin);return true}
function stPin(a,dt){const p=pg;if(!p||p.a!==a)return;const d=p.d;if(d.st!=='pinned'){pg=null;a.st='idle';return}p.t+=dt;a.vx=d.vx=0;
 a.x+=(cxOf(d)-a.face*12-a.x)*Math.min(1,dt*10);
 const TH=[.7,1.6,2.5],RA=[.6,1.5,2.35];
 if(p.cnt<3&&p.t>=TH[p.cnt]){p.cnt++;sfx('count');REF.slap=.35;crowdEx=1;if(p.cnt===3&&false){}}
 let out=false;
 if(!d.ai){const tech=(d.ch.profileStats&&d.ch.profileStats.technical)||75;const need=Math.max(1,2+Math.round((1-d.hp/d.max)*4)-Math.round((tech-75)/25));if(d.ko>=need)out=true}
 else if(p.ri<3&&p.t>=RA[p.ri]){p.ri++;const q=.2+.7*(d.hp/d.max),r=1-Math.pow(1-q,1/3);if(Math.random()<r)out=true}
 if(out){pg=null;a.st='hit';a.t=0;a.vx=-a.face*190;d.st='down';d.t=1.2;d.ko=0;shake=10;sfx('block');cheer(.9);addFx(d.x,GROUND-60,'#8ecae6',12);addText({x:d.x,y:GROUND-190,t:0,s:'خرج!',c:'#fff'});sayL(L2.ko);return}
 if(p.cnt>=3){pg=null;a.st='idle';d.hp=0;pinWin=1;shake=16;sfx('whistle');say='ثلاثة! التثبيت اتحسب',sayT=3;shout()}}
function grapInput(f,o,K,PR){const any=PR.punch||PR.kick||PR.slam||PR.upper||PR.hb||PR.fly||PR.grab||PR.taunt||PR.pin;
 if(f.st==='lock'){const g=f.g;if(g.t<.12)return;let k=null;
  if(PR.taunt&&f.meter>=100)k='bomb';else if(PR.punch)k='suplex';else if(PR.kick)k='ddt';else if(PR.slam)k='pslam';else if(PR.upper||PR.hb||PR.grab||PR.fly)k='side';
  if(k)startMove(f,k);return}
 if(f.st==='locked'){if(PR.block&&o.st==='lock'&&o.g&&o.g.t<.7)reverse(o,f);return}
 if(f.st==='down'){if(any)f.t+=.28;return}
 if(f.st==='held'){if(any&&o.g)o.g.t+=.4;return}
 if(f.st==='pinned'){if(any&&pg)f.ko=(f.ko||0)+1;return}
 if(f.st==='gh'){if(PR.pin)tryPin(f,o);return}}
function tryGrab(f,o){if(rumBot)return false;const dx=Math.abs(o.x-f.x);
 if(o.st==='down'&&Math.abs(f.x-cxOf(o))<150)return startGround(f,o);
 if((free(o)||o.st==='block')&&dx<100)return startLock(f,o);
 if(pickAt(f))return true;
 tryAtk(f,'grab')}
function pickAt(f){if(f.wp)return false;for(let i=0;i<items.length;i++){if(Math.abs(items[i].x-f.x)<70){const it=items.splice(i,1)[0];f.wp={t:it.t,h:it.t==='chair'?2:3,dmg:it.t==='chair'?24:15};sfx('whoosh');sayL(L2.wp);addText({x:f.x,y:GROUND-200,t:0,s:it.t==='chair'?'كرسي!':'حزام!',c:'#fff'});return true}}return false}
function aiSpecial(f,d,r,L){if(P.st==='down'&&Math.abs(f.x-cxOf(P))<150){if(P.hp<P.max*.75&&r<.55)return tryPin(f,P);if(r<.85)return startGround(f,P);return false}
 if(f.wp&&r<.45*((f.ch.perso||DEF_PER).wpUse||1)){tryAtk(f,'wpn');return true}
 if((free(P)||P.st==='block')&&d<95&&r<.18+L.ai*.12)return startLock(f,P);return false}
