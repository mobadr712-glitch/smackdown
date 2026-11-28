// ---- fighter
const ATK={punch:{d:.3,hit:.12,reach:78,dmg:6,m:8,kb:90},kick:{d:.42,hit:.18,reach:98,dmg:9,m:12,kb:140},slam:{d:.7,hit:.4,reach:80,dmg:20,m:0,kb:260},upper:{d:.5,hit:.2,reach:72,dmg:12,m:10,kb:130},hb:{d:.42,hit:.16,reach:66,dmg:9,m:14,kb:110},fly:{d:.75,hit:.3,reach:105,dmg:15,m:12,kb:210},grab:{d:.65,hit:.22,reach:64,dmg:17,m:14,kb:230},cline:{d:.6,hit:.3,reach:105,dmg:17,m:14,kb:300},wpn:{d:.45,hit:.2,reach:88,dmg:18,m:12,kb:200}};
function mk(ch,x,face,hp,isAI){return{ch,x,face,hp,max:hp,meter:0,vx:0,st:'idle',t:0,did:0,ai:isAI,pose:null,rot:0,cd:0,hitsTaken:0,tw:0,talk:0,air:0,g:null,oy:0,rt:0,fd:0,wp:null,run:0,goal:null,ko:0}}
let maxCombo=0,P,E,lvl=0,scene='menu',sel=0,time=0,fx=[],texts=[],shake=0,say='',sayT=0,fightT=0,combo=0,slams=0,res=null,flash=0;
let runId=0;
function start(l){runId++;maxCombo=0;lvl=l;const L=LEVELS[l];const oi=(sel+1+L.opp)%CHARS.length;
 P=mk(CHARS[sel],300,1,100,false);E=mk(CHARS[oi===sel?(oi+1)%CHARS.length:oi],660,-1,L.hp,true);
 fx=[];texts=[];fightT=0;combo=0;slams=0;res=null;scene='intro';arena=arenaSel>=0?arenaSel:[0,1,2,0,1][l%5];time=0;resetC();banner='المرحلة '+(l+1)+': '+L.name;bt=2}
let banner='',bt=0;
function setSt(f,s){if(f.st==='ko')return;f.st=s;f.t=0;f.did=0}
function free(f){return f.st==='idle'||f.st==='walk'}
function dist(){return Math.abs(P.x-E.x)}
function tryAtk(f,k){if(!free(f))return;if(k==='taunt'){setSt(f,'taunt');f.meter=Math.min(100,f.meter+25);f.talk=1;crowdEx=1;cheer(.6);if(!f.ai){say=pick(LINES.taunt);sayT=2}return}if(k==='slam'&&f.meter<50)return;if(k==='slam')f.meter-=50;setSt(f,k);sfx('whoosh')}
function applyHit(a,d,type){const A=ATK[type];if(d.st==='ko'||inGS(d))return;if(d.st==='down'){if(type==='kick'||type==='wpn'){const sd=type==='wpn'&&a.wp?a.wp.dmg*.6:4;d.hp-=sd;sfx('kick');addFx(d.x,GROUND-40,'#ffd166',6);if(d.hp<=0)d.hp=0}return}
 let dmg=(type==='wpn'&&a.wp?a.wp.dmg:A.dmg)*(.85+Math.random()*.3);
 if(d.st==='block'&&type!=='slam'&&type!=='grab'){dmg*=.15;d.vx=A.kb*.3*a.face;sfx('block');addFx(d.x,GROUND-110,'#8ecae6',6);if(!d.ai){}else{}
  if(!a.ai){say=pick(LINES.block);sayT=1.5}}
 else{if(d.st==='block'&&type==='slam')dmg*=.8;
  d.hp-=dmg;d.vx=A.kb*a.face;setSt(d,'hit');d.hitsTaken++;if(type==='wpn'&&a.wp){a.wp.h--;if(a.wp.h<=0){a.wp=null;addText({x:a.x,y:GROUND-200,t:0,s:'اتكسر!',c:'#fff'})}}if(type==='slam'||type==='grab'||type==='cline'||type==='fly'||(type==='wpn'&&Math.random()<.5)){d.st='down';d.t=0;d.fd=Math.random()<.35?1:0;d.air=0;d.ko=0}a.meter=Math.min(100,a.meter+A.m);d.meter=Math.min(100,d.meter+4);
  shake=type==='slam'?18:7;sfx(type==='slam'?'slam':type==='punch'?'punch':'kick');crowdEx=1;if(type==='slam'||type==='upper'||type==='grab'||Math.random()<.12)shout();a.talk=.7;d.talk=.9;if(type==='upper')d.air=.45;if(type==='grab'){d.air=.45;addText({x:d.x,y:GROUND-210,t:0,s:'رمية!',c:'#fff'})}addFx(d.x,GROUND-110,'#ffd166',type==='slam'?18:9);
  addText({x:d.x,y:GROUND-170,t:0,s:type==='slam'?'بوووم!':pick(['باخ!','آخ','تاخ!','طخ']),c:'#fff'});
  if(!a.ai){combo++;if(combo>maxCombo)maxCombo=combo;if(type==='slam')slams++}else{combo=0}
  if(a.ai===false&&Math.random()<.35){say=pick(LINES.hit);sayT=1.8}
  if(d.hp<=0){d.hp=0;d.st='ko';d.t=0;shake=24;say=pick(LINES.ko);sayT=3;sfx('ko');sfx('whistle');setTimeout(()=>shout(),500)}}}
function addFx(x,y,c,n){for(let i=0;i<n;i++)fx.push({x,y,vx:(Math.random()-.5)*400,vy:-Math.random()*320,t:0,c})}
function upd(f,o,dt){
 f.t+=dt;f.talk-=dt;f.air-=dt;if(f.st==='fly'&&f.t<.4)f.x+=f.face*320*dt;if(f.st==='cline'&&f.t<.36)f.x+=f.face*430*dt;f.x+=f.vx*dt;f.vx*=Math.pow(.02,dt);f.x=Math.max(70,Math.min(W-70,f.x));if(f.st==='ko'){if(f.face<0)f.x=Math.min(f.x,W-260);else f.x=Math.max(f.x,260)}
 if(f.st==='walk')f.st='idle';
 const A=ATK[f.st];
 if(A){if(!f.did&&f.t>=A.hit){f.did=1;const d=(o.x-f.x)*f.face;if(d>-10&&d<A.reach+20)applyHit(f,o,f.st)}if(f.t>=A.d){f.st='idle';f.t=0}}
 if(f.st==='hit'&&f.t>.3){f.st='idle'}if(f.st==='taunt'&&f.t>1){f.st='idle'}
 if(f.st==='block'&&!(f.ai?f.bl>0:(pvp&&f===E?nk.block:keys.block))){f.st='idle'}
 if(f.st==='idle'||f.st==='walk'){if(f.ai){}}
}
function playerInput(dt){inputFor(P,keys,press,dt);for(const k in press)press[k]=0;}
function inputFor(f,K,PR,dt){if(f.st==='ko'||scene!=='fight')return;const o=f===P?E:P;
 if(!free(f)){grapInput(f,o,K,PR);return}
 if(free(f)){let m=(K.right?1:0)-(K.left?1:0);if(m&&!f.ai&&(dbl.left||dbl.right))f.run=1;dbl.left=dbl.right=0;if(!m)f.run=0;if(m){f.x+=m*(f.run?400:230)*dt;f.st='walk'}
  if(K.block&&free(f))setSt(f,'block');
  if(PR.pin)tryPin(f,o);else if(PR.punch)tryAtk(f,f.wp?'wpn':(f.run?'cline':'punch'));else if(PR.kick)tryAtk(f,'kick');else if(PR.slam)tryAtk(f,'slam');else if(PR.upper)tryAtk(f,'upper');else if(PR.hb)tryAtk(f,'hb');else if(PR.fly)tryAtk(f,'fly');else if(PR.grab)tryGrab(f,o);else if(PR.taunt)tryAtk(f,'taunt')}}
function aiThink(dt){const f=E,L=LEVELS[lvl];if(f.st==='ko'||scene!=='fight')return;
 f.cd-=dt;f.bl=(f.bl||0)-dt;
 if(f.st==='idle'||f.st==='walk'){
  const d=dist(),want=70+Math.random()*10;
  if(!f.wp&&items.length&&f.goal==null&&Math.random()<.003)f.goal=items[Math.random()*items.length|0].x;
  if(f.goal!=null){if(Math.abs(f.x-f.goal)<40){pickAt(f);f.goal=null}else{f.x+=Math.sign(f.goal-f.x)*210*dt;f.st='walk';f.face=f.goal>f.x?1:-1;return}}
  if(f.cd<=0){
   if(d>110){f.x+=-f.face*(160+L.ai*140)*dt;f.st='walk';if(d>125&&d<215&&Math.random()<.004+L.ai*.004)tryAtk(f,'cline')}
   else{f.cd=(1.1-L.ai*.8)*(.6+Math.random()*.8);const r=Math.random();if(aiSpecial(f,d,r,L))return;
    if(P.st==='block'&&r<.4)tryAtk(f,'grab');else if(r<.15+L.ai*.1&&(P.st==='punch'||P.st==='kick'))setSt(f,'block'),f.bl=.5;
    else if(f.meter>=50&&r<.5)tryAtk(f,'slam');else if(r<.6)tryAtk(f,'punch');else if(r<.75)tryAtk(f,'kick');else if(r<.82)tryAtk(f,'upper');else if(r<.88)tryAtk(f,'hb');else if(r<.93&&d>80)tryAtk(f,'fly');else{f.x+=f.face*60}}
  } else if(d>140){f.x+=-f.face*100*dt;f.st='walk'}
  else if(d<60)f.x+=f.face*80*dt;
  if(P.st==='punch'||P.st==='kick'||P.st==='slam'){if(d<110&&f.st==='idle'&&Math.random()<L.ai*.04){setSt(f,'block');f.bl=.45}}
 }
 if(!inGS(f)&&f.st!=='down')f.face=P.x>f.x?1:-1}
