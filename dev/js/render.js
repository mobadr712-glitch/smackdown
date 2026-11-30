// ---- draw scene
const NAMES=CHARS.map(c=>c.name),SIGNC=['#ffd166','#06d6a0','#ef476f'];
const STAND=[];(function(){let sd=11;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const cols=['#2b2d42','#8d99ae','#ef233c','#ffb703','#219ebc','#6a994e','#f4a261','#e5e5e5','#7b2cbf','#fff'],sks=['#e0ac8a','#c68642','#8d5524','#f1c27d'];
 for(let row=0;row<6;row++){const n=22+row*2;for(let i=0;i<n;i++)STAND.push({row,x:(i+.5)*W/n+(r()-.5)*10,y:178+row*43,sc:.72+row*.09,ph:r()*6.28,col:cols[r()*10|0],sk:sks[r()*4|0],hair:r()<.8?'#1b1b1b':'#6b4a2b',arms:r()<.35,sign:-1})}
 const at=(row,k)=>{const L=STAND.filter(p=>p.row===row);return L[k%L.length]};
 [[1,13,1],[2,7,2],[3,20,0],[4,5,2],[5,15,1]].forEach(([row,k,sg])=>{at(row,k).sign=sg})})();
let crowdEx=0,vig,VB=[],voT=6,voLast=0;
const VOT=['يا دين أمي!','ده فشخه!','فحل وقدوه، أقسم بالله!'];let voTxt='',voTxtT=0;
function loadVO(){try{AC();DATA.v.forEach((u,i)=>{fetch(u).then(r=>r.arrayBuffer()).then(ab=>ac.decodeAudioData(ab,b=>{VB[i]=b},()=>{})).catch(()=>{})})}catch(e){}}
function shout(i){try{if(!ac||!VB.length)return;if(i==null){const L=VB.map((b,k)=>b?k:-1).filter(k=>k>=0);if(!L.length)return;i=L[Math.random()*L.length|0]}if(!VB[i]||time-voLast<3.5)return;voLast=time;const src=ac.createBufferSource();src.buffer=VB[i];const gn=ac.createGain();gn.gain.value=1;src.connect(gn).connect(ac.destination);src.start();voTxt=VOT[i];voTxtT=1.8;cheer(.5);duck()}catch(e){}}

function mkVig(){vig=document.createElement('canvas');vig.width=W;vig.height=H;const x=vig.getContext('2d');const r=x.createRadialGradient(W/2,H*.5,H*.35,W/2,H*.5,H*.95);r.addColorStop(0,'#0000');r.addColorStop(1,'#000b');x.fillStyle=r;x.fillRect(0,0,W,H)}
function person(p){const ex=crowdEx,s=p.sc,bob=Math.sin(time*(5+ex*5)+p.ph)*(1.5+ex*6),x=p.x,y=p.y+bob;
 g.fillStyle=p.col;g.fillRect(x-14*s,y+11*s,28*s,60);g.fillStyle='#0003';g.fillRect(x-14*s,y+11*s,5*s,60);
 g.fillStyle=p.sk;g.fillRect(x-10*s,y-10*s,20*s,21*s);g.fillStyle=p.hair;g.fillRect(x-11*s,y-12*s,22*s,8*s);
 g.fillStyle='#111';g.fillRect(x-5*s,y-2*s,3*s,3*s);g.fillRect(x+3*s,y-2*s,3*s,3*s);
 if(p.arms||p.sign>=0){const up=-30*s-ex*14-(p.sign>=0?22:0);g.strokeStyle=p.sk;g.lineWidth=8*s;g.lineCap='butt';g.beginPath();g.moveTo(x+15*s,y+22*s);g.lineTo(x+22*s,y+up);g.stroke();
  if(p.sign>=0){g.save();g.translate(x+22*s,y+up);g.rotate(Math.sin(time*3+p.ph)*.07);g.fillStyle='#8a5a2b';g.fillRect(-2,0,5,36);g.fillStyle=SIGNC[p.sign];g.fillRect(-48,-44,96,44);g.fillStyle='#000';g.fillRect(-48,-44,96,4);g.fillRect(-48,-4,96,4);g.fillRect(-48,-44,4,44);g.fillRect(44,-44,4,44);g.font='800 24px system-ui,Tahoma,sans-serif';g.textAlign='center';g.fillStyle='#111';g.fillText(NAMES[p.sign],0,-14,88);g.restore()}}}
function drawBG(){
 const im=ARENAS[arena];
 if(im&&im.complete&&im.naturalWidth)g.drawImage(im,0,0,W,H);else{g.fillStyle='#16204a';g.fillRect(0,0,W,H)}
 g.fillStyle='#0a0e2acc';g.fillRect(0,0,W,H);
 // stands
 g.fillStyle='#0e1238';g.fillRect(0,150,W,290);
 crowdEx=Math.max(0,crowdEx-.012);
 for(let row=0;row<6;row++){g.fillStyle=row%2?'#171d55':'#1e266a';g.fillRect(0,166+row*43,W,43);STAND.forEach(p=>{if(p.row===row)person(p)});g.fillStyle='#0b0f30';g.globalAlpha=.18;g.fillRect(0,166+row*43,W,43);g.globalAlpha=1}
 g.fillStyle='#fff6c01a';[[220,0],[740,0]].forEach(([x])=>{g.beginPath();g.moveTo(x-18,0);g.lineTo(x+18,0);g.lineTo(x+170,470);g.lineTo(x-170,470);g.fill()});
 // blue mat in perspective + apron
 let gr=g.createLinearGradient(0,425,0,530);gr.addColorStop(0,'#173a9e');gr.addColorStop(1,'#3a7bff');g.fillStyle=gr;g.beginPath();g.moveTo(90,425);g.lineTo(870,425);g.lineTo(945,528);g.lineTo(15,528);g.fill();
 g.fillStyle='#0c1d57';g.beginPath();g.moveTo(15,528);g.lineTo(945,528);g.lineTo(960,540);g.lineTo(0,540);g.fill();g.fillStyle='#ffffff55';g.fillRect(8,531,944,3);
 g.strokeStyle='#ffffff24';g.lineWidth=2;for(let i=1;i<6;i++){g.beginPath();g.moveTo(90+i*130,425);g.lineTo(15+i*155,528);g.stroke()}
 g.fillStyle='#ffffff16';g.beginPath();g.ellipse(480,478,150,32,0,0,7);g.fill();
 const rc=['#f8f8f8','#e63946','#f8f8f8'],bh=[62,108,154],fh=[78,138,198];
 for(let i=0;i<3;i++){g.strokeStyle='#0008';g.lineWidth=9;g.beginPath();g.moveTo(90,425-bh[i]);g.lineTo(870,425-bh[i]);g.stroke();
  g.strokeStyle=rc[i];g.lineWidth=6;g.beginPath();g.moveTo(90,425-bh[i]);g.lineTo(870,425-bh[i]);g.moveTo(90,425-bh[i]);g.lineTo(15,528-fh[i]);g.moveTo(870,425-bh[i]);g.lineTo(945,528-fh[i]);g.stroke()}
 g.fillStyle='#9aa0a6';g.fillRect(84,425-172,12,174);g.fillRect(864,425-172,12,174);
 g.fillStyle='#2a63e8';g.strokeStyle='#fff';g.lineWidth=3;[0,1,2].forEach(i=>{[[78,22],[860,22]].forEach(([x,w])=>{g.beginPath();g.roundRect(x,425-bh[i]-12,w+4,24,5);g.fill();g.stroke()})})}
function drawFront(){
 g.fillStyle='#8f969c';g.fillRect(8,528-215,16,218);g.fillRect(W-24,528-215,16,218);
 g.fillStyle='#2a63e8';g.strokeStyle='#fff';g.lineWidth=3;[78,138,198].forEach(h=>{g.beginPath();g.roundRect(0,528-h-14,38,28,6);g.fill();g.stroke();g.beginPath();g.roundRect(W-38,528-h-14,38,28,6);g.fill();g.stroke()});
 g.fillStyle='#06040a';for(let i=0;i<16;i++){const x=i*62+20,y=540+Math.sin(time*5+i)*3*(1+crowdEx*2);g.fillRect(x-24,y-8,48,40);g.beginPath();g.arc(x,y,24,0,7);g.fill()}}
let REF={x:480,face:1,cnt:0,slap:0};
function drawRef(dt){const r=REF;let tx=(P.x+E.x)/2+Math.sin(time*.6)*35;
 if(scene==='end'){const ko=P.st==='ko'?P:E;tx=ko.x+(ko.face>0?-80:80)}
 if(pg&&pg.a.st==='pin'){tx=cxOf(pg.d)+pg.a.face*95}
 r.x+=(tx-r.x)*Math.min(1,dt*2.5);r.face=Math.abs(tx-r.x)>3?(tx>r.x?1:-1):r.face;
 const T=time,ko=scene==='end'&&(P.st==='ko'||E.st==='ko'),yy=GROUND-30,sk='#e8b894';
 g.save();g.translate(r.x,yy);g.scale(r.face*.85,.85);
 g.fillStyle='#0006';g.beginPath();g.ellipse(0,4,38,8,0,0,7);g.fill();
 limb2(0,-78,.2,.15,36,36,17,'#15151c');limb2(0,-78,-.2,-.1,36,36,17,'#15151c');
 g.save();g.translate(0,-78);g.rotate(ko?.35:.05);
 g.fillStyle='#0b0b12';g.fillRect(-24,-64,48,70);g.fillStyle='#f4f4f4';g.fillRect(-20,-60,40,62);g.fillStyle='#111';for(let i=-20;i<20;i+=10)g.fillRect(i,-60,5,62);
 let a1=.5+Math.sin(T*2)*.1;if(scene==='intro')a1=2.6+Math.sin(T*8)*.4;if(ko)a1=2.4+Math.sin(T*12)*.7;if(scene==='end'&&!ko)a1=2.8;if(pg&&pg.a.st==='pin')a1=1.0+Math.abs(Math.sin(T*9))*1.6;
 limb2(0,-50,.3,.2,28,26,14,sk);const[ex,ey]=limb2(0,-50,a1,a1,30,26,14,sk);g.fillStyle=sk;g.beginPath();g.arc(ex,ey,8,0,7);g.fill();
 g.translate(2,-76);g.fillStyle='#0b0b12';g.fillRect(-24,-24,48,48);g.fillStyle=sk;g.fillRect(-21,-21,42,42);g.fillStyle='#111';g.fillRect(-23,-26,46,13);
 g.fillRect(5,-4,6,6);g.fillRect(-7,-4,6,6);g.fillStyle='#ccc';g.fillRect(10,8,8,8);g.fillStyle='#222';g.fillRect(-9,10,14,3);
 g.restore();g.restore()}
function bar(x,y,w,v,c,right){g.fillStyle='#000a';g.fillRect(x-3,y-3,w+6,20);g.fillStyle='#444';g.fillRect(x,y,w,14);g.fillStyle=c;const ww=w*Math.max(0,v);g.fillRect(right?x+w-ww:x,y,ww,14)}
function txt(s,x,y,sz,c,al){g.font='800 '+sz+'px system-ui,Tahoma,sans-serif';g.textAlign=al||'center';g.lineWidth=sz/6;g.strokeStyle='#000';g.strokeText(s,x,y);g.fillStyle=c||'#fff';g.fillText(s,x,y)}
function drawHUD(){
 bar(30,26,340,P.hp/P.max,'#06d6a0',false);bar(W-370,26,340,E.hp/E.max,'#ef476f',true);
 bar(30,48,150,P.meter/100,P.meter>=50?'#ffd166':'#118ab2',false);
 if(pvp)bar(W-370,48,150,E.meter/100,E.meter>=50?'#ffd166':'#118ab2',true);
 bar(30,70,150,P.sta/100,P.sta<STA.lo?'#ef476f':'#f4a261',false);bar(W-370,70,150,E.sta/100,E.sta<STA.lo?'#ef476f':'#f4a261',true);txt('نفس',190,81,12,'#f4a261','left');
 txt(P.ch.name,30,20,16,'#fff','left');txt(E.ch.name,W-30,20,16,'#fff','right');
 txt(mmss(MATCH-fightT),W/2,44,24,fightT>MATCH-20?'#ef476f':'#fff');{const h=hintTxt();if(h&&scene==='fight')txt(h,W/2,140,17,'#06d6a0')}
 txt(pvp?'لاعبين اثنين':rumOn?'رويال رامبل':LEVELS[lvl].ch.txt,W/2,70,14,'#ffd166');
 if(rumOn)txt('الرامبل: '+rumAlive().length+' جوّه | خرج '+rumOut+' | '+(rumQ.length?'الجاي بعد '+Math.max(0,Math.ceil(rumT))+'ث':'الكل دخل'),W/2,98,15,'#ffd166');
 if(tagOn){if(benchP)txt('شريكك: '+benchP.ch.name+' '+Math.round(Math.max(0,benchP.hp)/benchP.max*100)+'%',30,98,13,benchP.hp>0?'#8ecae6':'#888','left');if(benchE)txt('شريكه: '+benchE.ch.name+' '+Math.round(Math.max(0,benchE.hp)/benchE.max*100)+'%',W-250,98,13,benchE.hp>0?'#f4a6a6':'#888','right')}
 if(!pvp&&!rumOn)txt(hudRound(),W/2,18,15,'#8ecae6');
 if(sayT>0){const a=Math.min(1,sayT*2);g.globalAlpha=a;const w=g.measureText(say).width;txt(say,W/2,110,24,'#fff');g.globalAlpha=1}
}
function menuLo(){arena=arenaSel>=0?arenaSel:2;drawBG();g.fillStyle='#000a';g.fillRect(0,0,W,H);
 CHARS.forEach((c,i)=>{const pos=window.rosterGridPosition?window.rosterGridPosition(i):{x:120+(i%4)*240,y:185+Math.floor(i/4)*95},gx=pos.x,gy=pos.y;
  const hh=pos.compact?30:38,rad=pos.compact?19:25,sz=rad*2;
  g.fillStyle=i===sel?'#ffd16644':'#ffffff14';g.fillRect(gx-110,gy-hh,220,hh*2);
  if(i===sel){g.strokeStyle='#ffd166';g.lineWidth=3;g.strokeRect(gx-110,gy-hh,220,hh*2)}
  if(pvp&&i===sel2){g.strokeStyle='#06d6a0';g.lineWidth=3;g.strokeRect(gx-105,gy-hh+5,210,hh*2-10)}
  g.save();g.beginPath();g.arc(gx-76,gy,rad,0,Math.PI*2);g.clip();
  if(c.img&&c.img.complete&&c.img.naturalWidth)g.drawImage(c.img,gx-76-rad,gy-rad,sz,sz);else{g.fillStyle=c.color||'#64748b';g.fillRect(gx-76-rad,gy-rad,sz,sz)}
  g.restore();
  g.fillStyle=c.color||'#64748b';g.fillRect(gx-38,gy+hh-6,142,3);
  txt(c.name,gx+30,gy+4,pos.compact?12:14,i===sel?'#ffd166':(pvp&&i===sel2)?'#06d6a0':'#fff');
  if(!pos.compact)txt(c.nickname||'WRESTLER',gx+30,gy+22,10,'#cbd5e1');
 })}
function menuTop(){
 txt('العتاولة البرجاوية',W/2,64,46,'#ffd166');txt(pvp?(pickTurn?'دور لاعب 2 يختار (أخضر)':'دور لاعب 1 يختار (دهبي)'):'اختار مصارعك (اضغط عليه)',W/2,100,18,'#fff');
 g.fillStyle=!pvp?'#ffd16644':'#ffffff14';g.fillRect(W/2-220,112,210,30);g.fillStyle=pvp?'#ffd16644':'#ffffff14';g.fillRect(W/2+10,112,210,30);
 g.strokeStyle=!pvp?'#ffd166':'#fff5';g.lineWidth=!pvp?3:1.5;g.strokeRect(W/2-220,112,210,30);
 g.strokeStyle=pvp?'#ffd166':'#fff5';g.lineWidth=pvp?3:1.5;g.strokeRect(W/2+10,112,210,30);
 g.fillStyle=rumSel?'#ffd16644':'#ffffff14';g.fillRect(W/2-380,112,150,30);g.strokeStyle=rumSel?'#ffd166':'#fff5';g.lineWidth=rumSel?3:1.5;g.strokeRect(W/2-380,112,150,30);txt('رويال رامبل: '+(rumSel?'شغال':'مقفول'),W/2-305,133,14,rumSel?'#ffd166':'#ddd');
 g.fillStyle=tagSel?'#ffd16644':'#ffffff14';g.fillRect(W/2+230,112,150,30);g.strokeStyle=tagSel?'#ffd166':'#fff5';g.lineWidth=tagSel?3:1.5;g.strokeRect(W/2+230,112,150,30);txt('تاج 2×2: '+(tagSel?'شغال':'مقفول'),W/2+305,133,15,tagSel?'#ffd166':'#ddd');
 txt('ضد الكمبيوتر',W/2-115,133,16,!pvp?'#ffd166':'#ddd');txt('لاعبين اثنين',W/2+115,133,16,pvp?'#ffd166':'#ddd');
 function statBars(x,y,c){const s=c.stat||{pw:.5,sp:.5,df:.5};[['قوة','pw','#ff6b6b'],['سرعة','sp','#ffd166'],['دفاع','df','#8ecae6']].forEach(([n,k,col],j)=>{const yy=y+j*9;g.fillStyle='#ffffff22';g.fillRect(x-45,yy,70,5);g.fillStyle=col;g.fillRect(x-45,yy,70*(.15+.85*s[k]),5);txt(n,x+50,yy+6,9,'#ddd','right')})}
CHARS.forEach((c,i)=>{const pos=window.rosterGridPosition?window.rosterGridPosition(i):{x:120+(i%4)*240,y:185+Math.floor(i/4)*95},gx=pos.x,gy=pos.y;if(!pos.compact&&(i===sel||(pvp&&i===sel2)))statBars(gx+20,gy+28,c)});
 const AN=['الدوّار','العمارات','رويال روك جيم','تلقائي (عشوائي)'];txt('اختار الحلبة:',240,488,13,'#fff','right');
 for(let i=0;i<4;i++){const x0=250+i*110,on=(i<3?arenaSel===i:arenaSel===-1);if(i<3){const im=ARENAS[i];if(im&&im.complete&&im.naturalWidth)g.drawImage(im,x0,462,100,34)}else{g.fillStyle='#222';g.fillRect(x0,462,100,34);txt('تلقائي',x0+50,484,14,'#fff')}
  g.strokeStyle=on?'#ffd166':'#fff5';g.lineWidth=on?4:1.5;g.strokeRect(x0,462,100,34);if(i<3)txt(AN[i],x0+50,512,on?12:11,on?'#ffd166':'#ddd')}
 g.fillStyle=mode3?'#ffd16644':'#ffffff14';g.fillRect(10,462,60,28);g.strokeStyle=mode3?'#ffd166':'#fff5';g.lineWidth=mode3?3:1.5;g.strokeRect(10,462,60,28);txt(R3D.err?'3D ✖':'3D',40,482,15,mode3?'#ffd166':'#ddd');g.fillStyle='#ffffff14';g.fillRect(10,40,150,26);g.strokeStyle='#fff5';g.lineWidth=1.5;g.strokeRect(10,40,150,26);txt('النمط: '+GMN[gm],85,59,13,'#06d6a0');if(!pvp)txt(svLine(),10,84,11,'#cfd8e3','left');
 g.fillStyle='#ffffff14';g.fillRect(10,10,150,26);g.strokeStyle='#fff5';g.lineWidth=1.5;g.strokeRect(10,10,150,26);txt('الصعوبة: '+DIFFN[diff],85,29,13,'#ffd166');
 if(mode3&&R3D.qlab){g.fillStyle='#ffffff14';g.fillRect(10,493,105,22);g.strokeStyle='#fff5';g.lineWidth=1.5;g.strokeRect(10,493,105,22);txt(R3D.qlab(),62,508,11,'#ddd')}
 txt(startLabel(),W/2,536,22,'#06d6a0');
 let s=0;for(const k in stars)s+=stars[k];if(!pvp)txt('نجوم: '+s+' / '+LEVELS.length,W-16,22,14,'#ffd166','right')}
function drawRes(){g.fillStyle='#000b';g.fillRect(0,0,W,H);
 if(res.gmx){txt(res.title,W/2,170,52,res.win?'#ffd166':'#ef476f');txt(res.sub,W/2,250,26,'#fff');txt(res.btn,W/2,420,28,'#fff');return}
 if(res.rum){txt(res.win?'كسبت الرويال رامبل! 🏆':'اتخرجت من الرامبل 😅',W/2,170,50,res.win?'#ffd166':'#ef476f');txt('طلّعت '+res.out+' من '+res.n,W/2,235,26,'#fff');txt(res.line,W/2,285,22,'#fff');txt('اضغط عشان تعيد ↻',W/2,420,28,'#fff');return}
 if(res.pv){const nm=(res.w===0?P:E).ch.name;txt(nm+' كسب! 🏆',W/2,200,54,'#ffd166');txt(res.line,W/2,260,24,'#fff');txt('جولة جديدة كمان ثواني...',W/2,400,26,'#fff');return}
 txt(res.win?'كسبت!':'خسرت 😅',W/2,150,60,res.win?'#06d6a0':'#ef476f');
 txt(res.line,W/2,200,24,'#fff');
 if(res.win){txt('التحدي: '+LEVELS[lvl].ch.txt,W/2,260,22,'#ffd166');txt(res.ch?'⭐ اتحقق':'مش اتحقق (جرّب تاني)',W/2,300,26,res.ch?'#ffd166':'#aaa')}
 txt(res.win?(lvl<LEVELS.length-1?'اضغط للمرحلة الجاية ▶':'خلصت اللعبة! اضغط للقائمة'):'اضغط عشان تعيد ↻',W/2,420,28,'#fff')}
let banner2=0,endT=0,lastCnt=0;
let mode3=false,u3=false;try{mode3=localStorage.getItem('sd3')!=='0'}catch(e){mode3=true}
const c3=document.getElementById('c3');
function tog3(){mode3=!mode3;try{localStorage.setItem('sd3',mode3?'1':'0')}catch(e){}if(mode3)init3()}
function init3(){if(init3.d||!window.R3D)return;init3.d=1;if(!R3D.ready&&!R3D._initRequested){R3D._initRequested=true;R3D.init(c3)}}
if(mode3)setTimeout(init3,300);
function frame(ts){const dt0=Math.max(0,Math.min(.05,(ts-(frame.l||ts))/1000));let dt=dt0;if(window.__hs>0&&!net){window.__hs-=dt0;dt=dt0*.06}frame.l=ts;time+=dt;if(net)netTick(dt);
 if(!LO.width||LO.width!==480){LO.width=480;LO.height=270}
 const lg=LO.getContext('2d');g=lg;lg.setTransform(.5,0,0,.5,0,0);lg.clearRect(0,0,W,H);HS=[];
 if(scene==='menu'){if(u3){u3=false;document.body.classList.remove('d3')}menuLo();if(window.R3D&&R3D.ready&&R3D.renderRosterPreview)R3D.renderRosterPreview(dt)}
 else{
  {
  if(scene==='intro'){bt-=dt;if(bt<=0){scene='fight';banner='ابدأ!';bt=.8;say='يلا نشوف همة الشباب';sayT=2;sfx('bell')}}
  if(scene==='fight'||scene==='intro'||scene==='end'){
   if(scene==='fight'){fightT+=dt;playerInput(dt);if(!pvp)aiThink(dt);ashmaLoop(dt);stepG(dt);rumStep(dt)}
   upd(P,E,dt);upd(E,P,dt);
   if(scene==='fight'&&(rumOn?rumEnd():((P.hp<=0&&!(tagOn&&benchP&&benchP.hp>0))||(E.hp<=0&&!(tagOn&&benchE&&benchE.hp>0))))){const rid=runId;scene='end';res=null;P.st=P.hp<=0?'ko':'win';E.st=E.hp<=0?'ko':'win';P.t=E.t=0;endT=0;lastCnt=0;sfx('whistle');setTimeout(()=>{if(rid===runId&&scene==='end')finish()},3300)}
  }
  }
  updPose(P,dt);updPose(E,dt);if(rumOn)RUM.forEach(f=>{if(f!==P&&f!==E)updPose(f,dt)});sayT-=dt;
  const use3=mode3&&R3D.ready;if(use3!==u3){u3=use3;document.body.classList.toggle('d3',u3)}
  if(use3){const L3=rumOn?[...new Set([...RUM,E,P])]:[P,E];let cx=0,cy=2.08,vh=5.4;if(PT){const cw=camW,x0=Math.max(-40,Math.min(W+40-cw,camX-cw/2)),y0=560-cw*PA;cx=(x0+cw/2-480)/100;cy=(478-(y0+cw*PA/2))/100;vh=cw*PA/100}
   c3.style.aspectRatio=cv.style.aspectRatio;R3D.draw(L3,dt,arena,shake,time,cx,cy,vh,PT)}
  else{drawBG();drawRef(dt);drawItems();
  if(rumOn){[...new Set([...RUM,E,P])].sort((a,b)=>(lying(b)?1:0)-(lying(a)?1:0)||a.x-b.x).forEach(drawF)}else{let a=P.x<E.x?[E,P]:[P,E];if(lying(a[1])&&!lying(a[0]))a=[a[1],a[0]];drawF(a[0]);drawF(a[1])}}}
 drawFront();
 g=MAIN;g.save();g.setTransform(CS,0,0,CS,0,0);if(PT)ptBegin(dt);
 if(shake>0){g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.85;if(shake<.5)shake=0}
 if(u3&&scene!=='menu'){g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.restore()}else{g.imageSmoothingEnabled=false;g.drawImage(LO,0,0,W,H);g.imageSmoothingEnabled=true;
 HS.forEach(drawHead);
 if(!vig)mkVig();g.drawImage(vig,0,0)}
 if(scene==='menu')menuTop();
 else{
  if(scene==='end'){endT+=dt;const k=P.st==='ko'?P:E,c=Math.min(10,Math.floor(endT*3.4)+1);if(!pinWin){if(c!==lastCnt){lastCnt=c;sfx('count')}txt(c,k.x,GROUND-200,56,'#ffd166')}else txt('انتهت!',k.x,GROUND-200,48,'#ffd166')}
  if(pg&&pg.a.st==='pin'){const c=pg.cnt;if(c>0)txt(c,cxOf(pg.d),GROUND-190,64+(REF.slap>0?18:0),'#ffd166')}if(REF.slap>0)REF.slap-=dt;
  if(scene==='fight'){voT-=dt;if(voT<=0){voT=9+Math.random()*7;shout()}}
  if(voTxtT>0){voTxtT-=dt;g.globalAlpha=Math.min(1,voTxtT*2);txt('📣 الجمهور: '+voTxt,W/2,508,24,'#ffd166');g.globalAlpha=1}
  fx=fx.filter(p=>(p.t+=dt)<.5);fx.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=900*dt;g.globalAlpha=1-p.t*2;g.fillStyle=p.c;g.fillRect(p.x,p.y,7,7)});g.globalAlpha=1;
  texts=texts.filter(t=>(t.t+=dt)<.7);texts.forEach(t=>{g.globalAlpha=1-t.t/.7;txt(t.s,t.x,t.y-t.t*60,t.z||34,t.col||'#ffd166')});g.globalAlpha=1;
  drawFlash();if(PT)ptHUD();else drawHUD();
  if(bt>0&&scene!=='end'){bt-=scene==='fight'?dt:0;txt(banner,W/2,260,scene==='intro'?44:70,'#fff')}
  if(scene==='result'){drawRes();if(res&&res.pv){res.rt-=dt;if(res.rt<=0){if(!net)start(lvl);else if(net.host){res.rt=99;netBegin()}}}}}
 g.restore();requestAnimationFrame(frame)}
function finish(){
 if(rumOn){const win=P.hp>0;if(window.recordWrestlerResult)window.recordWrestlerResult(P.ch,win);res={rum:1,win,out:rumOut,n:rumN-1,line:pick(win?LINES.win:LINES.lose)};scene='result';return}
 if(pvp){if(window.recordWrestlerResult){window.recordWrestlerResult(P.ch,P.hp>0);window.recordWrestlerResult(E.ch,E.hp>0)}res={pv:1,w:P.hp<=0?1:0,line:pick(LINES.win),rt:5};scene='result';return}
 const L=LEVELS[lvl],win=E.hp<=0;if(window.recordWrestlerResult)window.recordWrestlerResult(P.ch,win);let ch=false;const c=L.ch;
 if(win){if(c.t==='win')ch=true;if(c.t==='time')ch=fightT<=c.v;if(c.t==='hits')ch=P.hitsTaken<=c.v;if(c.t==='combo')ch=maxCombo>=c.v;if(c.t==='slams')ch=slams>=c.v;
  if(ch)stars[lvl]=1;lsSet('ss_stars',JSON.stringify(stars))}
 res={win,ch,line:pick(win?LINES.win:LINES.lose)};scene='result'}

function tap(){if(net&&net.started){if(scene==='result'&&net.host)netBegin();return}if(scene==='menu')start(0>lvl?0:lvl);else if(scene==='result'){if(res.gmx){res.next();return}if(res.pv||res.rum){start(lvl);return}if(res.win){if(lvl<LEVELS.length-1)start(lvl+1);else{scene='menu';lvl=0}}else start(lvl)}}
cv.addEventListener('pointerdown',e=>{if(scene==='menu'){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
 if(y>=10&&y<36&&x>10&&x<160){togDiff();return}
 if(y>=40&&y<66&&x>10&&x<160){togGm();return}
 if(((y>=462&&y<491&&x>10&&x<70)||(y>=493&&y<515&&x>10&&x<115))){if(y<491)tog3();else if(mode3&&window.R3D&&R3D.togQ)R3D.togQ();return}
 if(y>=110&&y<146){if(x>W/2-220&&x<W/2-10&&pvp){pvp=false;document.body.classList.remove('pvp')}else if(x>W/2+10&&x<W/2+220&&!pvp){pvp=true;rumSel=false;pickTurn=0;document.body.classList.add('pvp')}else if(false){}else if(x>W/2+230&&x<W/2+380){tagSel=!tagSel;if(tagSel)rumSel=false}else if(x>W/2-380&&x<W/2-230){rumSel=!rumSel;if(rumSel){tagSel=false;pvp=false;document.body.classList.remove('pvp')}}return}
 for(let i=0;i<CHARS.length;i++){const pos=window.rosterGridPosition?window.rosterGridPosition(i):{x:120+(i%4)*240,y:185+Math.floor(i/4)*95},gx=pos.x,gy=pos.y;if(Math.abs(x-gx)<110&&Math.abs(y-gy)<(pos.compact?30:38)){if(pvp){if(pickTurn){sel2=i}else{sel=i}pickTurn=!pickTurn}else sel=i;return}}
 if(y>=458&&y<502){const i=Math.floor((x-250)/110);if(i>=0&&i<4)arenaSel=i<3?i:-1;return}if(y>=516)start(lvl)}else if(scene==='result')tap()});

document.addEventListener('visibilitychange',()=>{try{if(document.hidden){if(mus.audio)mus.audio.pause();if(ac&&ac.state==='running')ac.suspend()}else{if(ac&&ac.state==='suspended')ac.resume();if(mus.audio&&mus.on&&mus.own)mus.audio.play().catch(()=>{})}}catch(e){}});

// hit flash + dark vignette (screen space)
function drawFlash(dt){const w=cv.width/CS,h=cv.height/CS;g.setTransform(CS,0,0,CS,0,0);
 if(!u3&&(scene==='fight'||scene==='intro')){const gr=g.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.75);gr.addColorStop(0,'rgba(0,0,10,0)');gr.addColorStop(1,'rgba(0,0,10,.55)');g.fillStyle=gr;g.fillRect(0,0,w,h)}
 if(hitFl>0){g.fillStyle='rgba(255,30,30,'+Math.min(.35,hitFl*1.3)+')';g.fillRect(0,0,w,h);hitFl=Math.max(0,hitFl-(1/60))}
 if(P&&scene==='fight'&&P.hp/P.max<.25&&P.hp>0){const p=.12+.08*Math.sin(time*8);g.strokeStyle='rgba(255,0,0,'+p+')';g.lineWidth=26;g.strokeRect(0,0,w,h)}}
