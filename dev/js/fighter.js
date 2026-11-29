// ---- fighter
function mk(ch,x,face,hp,isAI){return{ch,x,face,hp,max:hp,meter:0,sta:100,staT:0,gasp:0,vx:0,st:'idle',t:0,did:0,ai:isAI,pose:null,rot:0,cd:0,hitsTaken:0,tw:0,talk:0,air:0,g:null,oy:0,rt:0,fd:0,wp:null,run:0,goal:null,ko:0}}
let hitFl=0,lastLow=-99,maxCombo=0,P,E,lvl=0,scene='menu',sel=0,sel2=1,pickTurn=0,time=0,fx=[],texts=[],shake=0,say='',sayT=0,fightT=0,combo=0,slams=0,res=null,flash=0;
let runId=0,tagOn=false,tagSel=false,benchP=null,benchE=null,tagCd=[0,0];
function swapTag(side,auto){const act=side?E:P,b=side?benchE:benchP,o=side?P:E;if(!tagOn||!b||b.hp<=0||scene!=='fight')return false;
 if(!auto&&(!free(act)||tagCd[side]>0))return false;
 [o,act].forEach(f=>{if(['lock','locked','gm','gd','gh','held','pin','pinned'].includes(f.st)){f.st='idle';f.t=0}f.g=null});pg=null;pinWin=0;
 b.x=act.x;b.face=act.face;b.st='idle';b.t=0;b.vx=0;b.g=null;b.wp=act.wp;b.air=0;b.ko=0;b.did=0;b.cd=.6;act.wp=null;act.st='idle';act.t=0;
 if(side){E=b;benchE=act}else{P=b;benchP=act}
 tagCd[side]=3;addText({x:b.x,y:GROUND-210,t:0,s:'تاج! '+b.ch.name,c:'#ffd166'});sfx('bell');return true}
function start(l){rumOn=false;if(rumSel&&!pvp&&!tagSel)l=2;runId++;maxCombo=0;lvl=l;const L=pvp?PVL:LEVELS[l];const oi=(sel+1+(pvp?0:L.opp))%CHARS.length;
 P=mk(CHARS[sel],300,1,pvp?L.hp:100,false);E=mk(pvp?CHARS[sel2]:CHARS[oi===sel?(oi+1)%CHARS.length:oi],660,-1,L.hp,!pvp);
 if(!pvp&&!net){E.max=E.hp=Math.round(L.hp*[.85,1,1.1,1.25][diff])}
 tagOn=!!tagSel;benchP=benchE=null;tagCd=[0,0];MATCH=tagOn?300:180;
 if(tagOn){const used=new Set([P.ch,E.ch]),nx=c0=>{for(let k=1;k<=CHARS.length;k++){const c=CHARS[(CHARS.indexOf(c0)+k)%CHARS.length];if(!used.has(c)){used.add(c);return c}}};
  benchP=mk(nx(P.ch),300,1,P.max,false);benchE=mk(nx(E.ch),660,-1,E.max,!pvp)}
 document.body.classList.toggle('tag',tagOn);
 if(rumSel&&!pvp&&!tagSel)rumInit();
 fx=[];texts=[];fightT=0;combo=0;slams=0;res=null;scene='intro';arena=arenaSel>=0?arenaSel:[0,1,2,0,1][l%5];time=0;resetC();banner=pvp?'لاعب 1 × لاعب 2':'المرحلة '+(l+1)+': '+L.name;bt=2;document.body.classList.toggle('pvp',!!pvp)}
let banner='',bt=0;
function setSt(f,s){if(f.st==='ko')return;f.st=s;f.t=0;f.did=0}
function free(f){return f.st==='idle'||f.st==='walk'}
function dist(){return Math.abs(P.x-E.x)}
function tryAtk(f,k){if(!free(f))return;if(k==='taunt'){setSt(f,'taunt');const charisma=(f.ch.profileStats&&f.ch.profileStats.charisma)||75;f.meter=Math.min(100,f.meter+20+(charisma-50)*.1);f.talk=1;crowdEx=1;cheer(.6);if(!f.ai){say=pick(LINES.taunt);sayT=2}return}if(k==='slam'&&f.meter<50)return;const cs=ATK[k]?ATK[k].sc:0;if(!canSpend(f,cs)){if(f.gasp<=0){f.gasp=1;addText({x:f.x,y:GROUND-200,t:0,s:'تعبان!',c:'#f4a261'});if(f.ai)f.cd=Math.max(f.cd,.7)}return}if(k==='slam')f.meter-=50;spend(f,cs);setSt(f,k);sfx('whoosh')}
function applyHit(a,d,type){const A=ATK[type];if(d.st==='ko'||inGS(d))return;if(!net&&scene==='fight'&&d.st!=='down')window.__hs=Math.max(window.__hs||0,type==='slam'||type==='wpn'?.06:type==='upper'?.045:.028);if(d.st==='down'){if(type==='kick'||type==='wpn'){const sd=type==='wpn'&&a.wp?a.wp.dmg*.6:4;d.hp-=sd;sfx('kick');addFx(d.x,GROUND-40,'#ffd166',6);if(d.hp<=0)d.hp=0}return}
 let dmg=(type==='wpn'&&a.wp?a.wp.dmg:A.dmg)*(.85+Math.random()*.3)*staMul(a)*(a.ai&&!pvp&&!net?DM[diff]:1)*powMul(a)*defMul(d);
 if(d.st==='block'&&type!=='slam'&&type!=='grab'){dmg*=.15;d.vx=A.kb*.3*a.face;sfx('block');addFx(d.x,GROUND-110,'#8ecae6',6);if(!d.ai){}else{}
  if(!a.ai){say=pick(LINES.block);sayT=1.5}}
 else{if(d.st==='block'&&type==='slam')dmg*=.8;
  d.hp-=dmg;d.vx=A.kb*a.face;setSt(d,'hit');d.hitsTaken++;if(type==='wpn'&&a.wp){a.wp.h--;if(a.wp.h<=0){a.wp=null;addText({x:a.x,y:GROUND-200,t:0,s:'اتكسر!',c:'#fff'})}}if(type==='slam'||type==='grab'||type==='cline'||type==='fly'||(type==='wpn'&&Math.random()<.5)){d.st='down';d.t=0;d.fd=Math.random()<.35?1:0;d.air=0;d.ko=0}a.meter=Math.min(100,a.meter+A.m);d.meter=Math.min(100,d.meter+4);
  shake=type==='slam'?18:7;sfx(type==='slam'?'slam':type==='punch'?'punch':'kick');crowdEx=1;if(type==='slam'||type==='upper'||type==='grab'||Math.random()<.12)shout();a.talk=.7;d.talk=.9;if(type==='upper')d.air=.45;if(type==='grab'){d.air=.45;addText({x:d.x,y:GROUND-210,t:0,s:'رمية!',c:'#fff'})}addFx(d.x,GROUND-110,'#ffd166',type==='slam'?18:9);
  addText({x:d.x,y:GROUND-170,t:0,s:type==='slam'?'بوووم!':pick(['باخ!','آخ','تاخ!','طخ']),c:'#fff'});
  addText({x:d.x+(Math.random()-.5)*40,y:GROUND-235,t:0,s:'\u202D-'+Math.round(dmg)+'\u202C',col:dmg>=20?'#ff3b3b':'#ffb703',z:Math.min(60,26+dmg*1.2)});
  if(d===P){hitFl=.28}
  if(d===P&&P.hp>0&&P.hp/P.max<.25&&time-lastLow>9){lastLow=time;say=pick(LINES2.low);sayT=2.2}
  else if(d===P&&a.ai&&Math.random()<.05){say=pick(LINES2.rare);sayT=2.2}
  if(!a.ai){combo++;if(combo>maxCombo)maxCombo=combo;if(type==='slam')slams++}else{combo=0}
  if(a.ai===false&&Math.random()<.35){say=pick(LINES.hit);sayT=1.8}
  if(d.hp<=0){d.hp=0;d.st='ko';d.t=0;shake=24;say=pick(LINES.ko);sayT=3;sfx('ko');sfx('whistle');setTimeout(()=>shout(),500)}}}
function addFx(x,y,c,n){for(let i=0;i<n;i++)fx.push({x,y,vx:(Math.random()-.5)*400,vy:-Math.random()*320,t:0,c})}
function upd(f,o,dt){
 if(f.meter>=100&&!f.fr){f.fr=1;if(scene==='fight'&&!f.ai){addText({x:f.x,y:GROUND-230,t:0,s:'القاضية جاهزة!',c:'#ffd166'});sfx('bell');cheer(.7)}}else if(f.meter<100)f.fr=0;
 f.t+=dt*(ATK[f.st]?staMul(f):1);f.gasp-=dt;staTick(f,dt);f.talk-=dt;f.air-=dt;if(f.st==='fly'&&f.t<.29)f.x+=f.face*320*dt;if(f.st==='cline'&&f.t<.26)f.x+=f.face*430*dt;f.x+=f.vx*dt;f.vx*=Math.pow(.02,dt);if(!f.toss)f.x=Math.max(70,Math.min(W-70,f.x));if(f.st==='ko'&&!f.toss){if(f.face<0)f.x=Math.min(f.x,W-260);else f.x=Math.max(f.x,260)}
 if(f.st==='walk')f.st='idle';
 const A=ATK[f.st];
 if(A){if(!f.did&&f.t>=A.hit){f.did=1;const d=(o.x-f.x)*f.face;if(d>-10&&d<A.reach+20)applyHit(f,o,f.st)}if(f.t>=A.d){f.st='idle';f.t=0}}
 if(f.st==='hit'&&f.t>.22){f.st='idle'}if(f.st==='taunt'&&f.t>1){f.st='idle'}
 if(f.st==='block'&&!(f.ai?f.bl>0:KS(f).block)){f.st='idle'}
 if(f.st==='idle'||f.st==='walk'){if(f.ai){}}
}
function KS(f){return net?(f===P?(net.host?keys:rkeys):(net.host?rkeys:keys)):(pvp&&f===E?nk:keys)}
function playerInput(dt){if(net){netPre();const pk=net.host?keys:rkeys,pp=net.host?press:rpress,ek=net.host?rkeys:keys,ep=net.host?rpress:press;inputFor(P,pk,pp,dt);inputFor(E,ek,ep,dt);for(const k in press)press[k]=0;for(const k in rpress)rpress[k]=0;return}
 inputFor(P,keys,press,dt);for(const k in press)press[k]=0;
 if(pvp){inputFor(E,nk,np2,dt);for(const k in np2)np2[k]=0}}
function inputFor(f,K,PR,dt){if(f.st==='ko'||scene!=='fight')return;const o=f===P?E:P;
 if(PR.tag&&tagOn){swapTag(f===P?0:1);return}
 if(!free(f)){grapInput(f,o,K,PR);return}
 if(free(f)){let m=(K.right?1:0)-(K.left?1:0);if(m&&!f.ai&&(K===keys?(dbl.left||dbl.right):K.dbl))f.run=1;if(K===keys)dbl.left=dbl.right=0;else K.dbl=0;if(!m)f.run=0;if(m){f.x+=m*(f.run?400:230)*dt*staMul(f)*spdMul(f);f.st='walk'}
  if(K.block&&free(f))setSt(f,'block');
  if(PR.pin)tryPin(f,o);else if(PR.punch)tryAtk(f,f.wp?'wpn':(f.run?'cline':'punch'));else if(PR.kick)tryAtk(f,'kick');else if(PR.slam)tryAtk(f,'slam');else if(PR.upper)tryAtk(f,'upper');else if(PR.hb)tryAtk(f,'hb');else if(PR.fly)tryAtk(f,'fly');else if(PR.grab)tryGrab(f,o);else if(PR.taunt)tryAtk(f,'taunt')}}
const DIFFN=['سهل','عادي','صعب','أسطورة'],DM=[.7,1,1.15,1.3],DAI=[-.22,0,.12,.25];let diff=1;try{const v=localStorage.getItem('sdd');if(v!==null&&+v>=0&&+v<=3)diff=+v}catch(e){}
function togDiff(){diff=(diff+1)%4;try{localStorage.setItem('sdd',diff)}catch(e){}}
function rawStat(c){const p=c.perso||DEF_PER;return{pw:p.w.slam*1.2+p.w.upper+p.w.hb*.8+p.tw.pslam*.6,sp:p.agg+.6/p.cdMul+.1*p.circle,df:p.blk+.3*(1-p.retreatMul*.1)}}
function initStats(){const R=CHARS.map(rawStat);for(const k of['pw','sp','df']){const v=R.map(r=>r[k]),lo=Math.min(...v),hi=Math.max(...v);CHARS.forEach((c,i)=>{c.stat=c.stat||{};c.stat[k]=hi>lo?(v[i]-lo)/(hi-lo):.5})}}
const stOf=f=>(f&&f.ch&&f.ch.stat)||{pw:.5,sp:.5,df:.5};
const powMul=f=>.92+.16*stOf(f).pw,spdMul=f=>.94+.12*stOf(f).sp,defMul=f=>1.06-.12*stOf(f).df;
const DEF_PER={agg:1,cdMul:1,taunt:0,wpn:1,wpUse:1,retreatMul:1,rev:0,blk:1,circle:1,erratic:1,w:{punch:1,kick:1,upper:1,hb:1,fly:1,slam:1,grab:1},tw:{suplex:1,ddt:1,pslam:1,side:1}};
function wpick(w,ok){let s=0;for(const k in w){if(ok&&!ok(k))continue;s+=w[k]}if(s<=0)return'punch';let r=Math.random()*s;for(const k in w){if(ok&&!ok(k))continue;r-=w[k];if(r<=0)return k}return'punch'}
function aiThink(dt){const f=E,L0=LEVELS[lvl],L=Object.assign({},L0,{ai:Math.max(.08,Math.min(1.15,L0.ai+DAI[diff]))});if(f.st==='ko'||scene!=='fight')return;
 const per=f.ch.perso||DEF_PER;
 f.cd-=dt;f.bl=(f.bl||0)-dt;
 if(f.st==='idle'||f.st==='walk'){
  const d=dist(),want=70+Math.random()*10;
  if(!f.wp&&items.length&&f.goal==null&&Math.random()<.003*per.wpn)f.goal=items[Math.random()*items.length|0].x;
  if(f.goal!=null){if(Math.abs(f.x-f.goal)<40){pickAt(f);f.goal=null}else{f.x+=Math.sign(f.goal-f.x)*210*dt;f.st='walk';f.face=f.goal>f.x?1:-1;return}}
  // ---- AI state machine: approach -> (circle while on cooldown | attack when ready) -> retreat when tired or hurt
  const dir=P.x>f.x?1:-1;f.ait=(f.ait||0)-dt;if(!f.ais)f.ais='approach';
  if(f.ais!=='retreat'&&(f.sta<22||(f.hp<f.max*.2&&Math.random()<.004*per.retreatMul))){f.ais='retreat';f.ait=(1.1+Math.random()*.6)*per.retreatMul}
  if(f.ais==='retreat'){if(f.ait<=0||f.sta>65||f.x<95||f.x>W-95){f.ais='approach'}else{f.x-=dir*140*dt*staMul(f);f.st='walk';return}}
  if(d>115){f.ais='approach';f.x+=dir*(160+L.ai*140)*per.agg*dt*staMul(f);f.st='walk';if(f.cd<=0&&d>125&&d<215&&Math.random()<.004+L.ai*.004)tryAtk(f,'cline')}
  else if(f.cd>0){f.ais='circle';if(f.ait<=0){f.ait=(.5+Math.random()*.7)/per.erratic;f.cs=Math.random()<.5?1:-1}
   if(d<68)f.x-=dir*90*dt;else f.x+=(f.cs||1)*60*per.circle*dt*(Math.random()<.5?1:.4);f.st='walk'}
  else{f.ais='attack';f.cd=(1.1-L.ai*.8)*per.cdMul*(.6+Math.random()*.8);const r=Math.random();if(aiSpecial(f,d,r,L))return;
    if(P.st==='block'&&r<.4)tryAtk(f,'grab');else if(r<.15+L.ai*.1&&(P.st==='punch'||P.st==='kick'))setSt(f,'block'),f.bl=.5;
    else if(f.meter<100&&d>70&&Math.random()<per.taunt)tryAtk(f,'taunt');
    else tryAtk(f,wpick(per.w,k=>(k!=='slam'||f.meter>=50)&&(k!=='fly'||d>80)))}
  if(P.st==='punch'||P.st==='kick'||P.st==='slam'){if(d<110&&f.st==='idle'&&Math.random()<L.ai*.04*per.blk){setSt(f,'block');f.bl=.45}}
 }
 if(!inGS(f)&&f.st!=='down')f.face=P.x>f.x?1:-1}

const LINES2={low:['صحصح يا بطل، الجمهور بيتفرج!','دمك خف أوي، تعبان؟','ده انت قربت تنام!','الحكم بيجهز العد عليك'],rare:['ضربة تتحط في متحف الفشل','اللقطة دي هتتعمل ميم','حتى الحكم ضحك']};

initStats();
