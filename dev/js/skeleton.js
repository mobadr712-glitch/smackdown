// ---- skeleton rendering
function target(f){const t=f.t,T=time;let p={lean:0,head:0,s0:.55,s1:.95,e0:1.7,e1:1.6,h0:.22,h1:-.2,k0:.35,k1:.3,cr:0,hop:0};
 const br=Math.sin(T*5+f.x)*.04;p.lean=.08+br;p.cr=Math.sin(T*5+f.x)*2;
 switch(f.st){
 case 'walk':{const w=Math.sin(T*14);p.h0=w*.7;p.h1=-w*.7;p.k0=.3+Math.max(0,-w)*.5;p.k1=.3+Math.max(0,w)*.5;p.hop=Math.abs(w)*-3;break}
 case 'punch':{const q=Math.sin(Math.PI*Math.min(1,t/ATK.punch.d));p.s0=.55+q*1.0;p.e0=1.7-q*1.7;p.lean=.15+q*.35;p.h0=.4*q;p.k0=.5;break}
 case 'kick':{const q=Math.sin(Math.PI*Math.min(1,t/ATK.kick.d));p.h0=.2+q*1.3;p.k0=.4-q*.3;p.lean=-.05-q*.3;p.s0=.2;p.s1=.2;p.e0=1;p.e1=1;p.h1=-.1;p.k1=.3;break}
 case 'slam':{const u=Math.min(1,t/ATK.slam.d);const up=u<.45?u/.45:1-(u-.45)/.55*1;p.s0=p.s1=up*2.9+(1-up)*.5;p.e0=p.e1=.3+(1-up)*1.2;p.lean=u<.45?-.25*up:-.25+ (u-.45)*1.4;p.cr=u>.4&&u<.8?10:0;p.k0=p.k1=.5;break}
 case 'upper':{const q=Math.sin(Math.PI*Math.min(1,t/ATK.upper.d));p.s0=-.4+q*3;p.e0=.5;p.lean=-.1-q*.2;p.cr=q*10;p.k0=.7;p.k1=.7;p.h0=.4;p.h1=-.3;break}
 case 'hb':{const q=Math.sin(Math.PI*Math.min(1,t/ATK.hb.d));p.lean=.1+q*.85;p.head=q*.35;p.s0=-.6;p.s1=-.6;p.e0=.4;p.e1=.4;p.h0=.5*q;p.k0=.5;break}
 case 'fly':{const u=Math.min(1,t/ATK.fly.d);p.hop=-Math.sin(Math.PI*u)*55;p.h0=1.5;p.k0=.1;p.h1=.6;p.k1=.4;p.lean=-.35;p.s0=.2;p.s1=-.4;p.e0=.5;p.e1=.5;break}
 case 'grab':{const q=Math.sin(Math.PI*Math.min(1,t/ATK.grab.d));p.s0=p.s1=1.1+q*.5;p.e0=p.e1=.3;p.lean=.25+q*.3;p.k0=p.k1=.6;p.h0=.3;break}
 case 'cline':{const q=Math.sin(Math.PI*Math.min(1,t/ATK.cline.d)),w=Math.sin(T*20);p.lean=.5;p.s0=1.55;p.e0=.1;p.s1=.6;p.h0=w*.9;p.h1=-w*.9;p.k0=.5;p.k1=.5;break}
 case 'wpn':{const u=Math.min(1,t/ATK.wpn.d);p.s0=2.7-3.0*seg(u,.1,.6);p.e0=.2;p.lean=.15+.3*seg(u,.2,.6);p.k0=.5;break}
 case 'lock':case 'locked':p.s0=p.s1=1.25;p.e0=p.e1=.7;p.lean=.38;p.cr=6;p.k0=p.k1=.55;p.h0=.25;p.h1=-.2;break;
 case 'gm':{const G=f.g,u=G&&G.D?Math.min(1,G.t/G.D.dur):0,up=Math.min(1,-(G&&G.d?G.d.oy:0)/150);p.s0=p.s1=.9+up*2.0;p.e0=p.e1=.4;p.lean=.2-up*.45+(G&&G.hit?.5:0);p.cr=G&&G.hit?14:0;p.k0=p.k1=.5;
  if(G&&G.k==='ddt'){p.cr=18*seg(u,.2,.55);p.lean=.3+.7*seg(u,.2,.55);p.s0=p.s1=1.3;p.e0=p.e1=.5}if(G&&G.k==='suplex'){p.lean=.3-.9*seg(u,.1,.4)+.9*seg(u,.7,1)}break}
 case 'gd':p.s0=-.5;p.s1=-.7;p.e0=p.e1=.3;p.h0=.5;p.k0=.5;p.h1=-.3;p.k1=.4;p.lean=0;break;
 case 'pin':p.cr=34;p.lean=.85;p.s0=p.s1=1.3;p.e0=p.e1=.3;p.h0=1.0;p.k0=1.6;p.h1=-.4;p.k1=-1.2;break;
 case 'gh':p.cr=30;p.lean=.7;p.s0=p.s1=1.5;p.e0=p.e1=.5+Math.sin(T*10)*.2;p.h0=1.0;p.k0=1.5;p.h1=-.3;p.k1=-1.0;break;
 case 'down':case 'held':case 'pinned':p.s0=-.8+(f.st==='pinned'?Math.sin(T*25)*.5:0);p.s1=-.6;p.e0=p.e1=.3;p.h0=.1;p.h1=.1+(f.st==='held'?Math.sin(T*12)*.2:0);break;
 case 'taunt':p.s0=p.s1=2.3+Math.sin(T*14)*.15;p.e0=p.e1=-.7;p.hop=-Math.abs(Math.sin(T*8))*8;p.lean=-.1;p.cr=0;break;
 case 'block':p.s0=p.s1=.9;p.e0=p.e1=2.3;p.lean=.25;p.cr=8;p.k0=p.k1=.6;p.h0=.3;p.h1=-.1;break;
 case 'hit':if(f.air>0)p.hop=-Math.sin(Math.PI*(1-f.air/.45))*38;p.lean=-.45;p.head=-.4;p.s0=-.5;p.s1=-.3;p.e0=.5;p.e1=.5;p.h0=-.2;p.h1=.3;p.k0=.5;p.k1=.4;break;
 case 'ko':p.s0=-.8;p.s1=-.6;p.e0=.3;p.e1=.3;p.h0=.1;p.h1=.1;break;
 case 'win':p.s0=p.s1=2.8+Math.sin(T*10)*.2;p.e0=p.e1=.3;p.hop=-Math.abs(Math.sin(T*6))*14;p.lean=0;break}
 return p}
function updPose(f,dt){const t=target(f);if(!f.pose){f.pose=t;return}const k=1-Math.pow(.0005,dt);for(const key in t)f.pose[key]+= (t[key]-f.pose[key])*((ATK[f.st]||inGS(f))?Math.min(1,k*2):k);
 const ly=f.st==='down'||f.st==='held'||f.st==='pinned';const rt=f.st==='ko'?Math.min(1,f.t*2.5):(ly?1:0);f.rot+=(rt-f.rot)*Math.min(1,dt*(ly?14:18));if(f.st!=='gd'){f.oy=0;f.rt=0}}
let HS=[];
function limb(x1,y1,a,len,w,c){const x2=x1+Math.sin(a)*len,y2=y1+Math.cos(a)*len;g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();return[x2,y2]}
function limb2(x,y,a1,a2,l1,l2,w,c){const x1=x+Math.sin(a1)*l1,y1=y+Math.cos(a1)*l1,x2=x1+Math.sin(a2)*l2,y2=y1+Math.cos(a2)*l2;
 g.lineCap='round';g.lineJoin='round';g.strokeStyle='#0b0b12';g.lineWidth=w+8;g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.lineTo(x2,y2);g.stroke();
 g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.lineTo(x2,y2);g.stroke();return[x2,y2]}
function shade(c,k){const n=parseInt(c.slice(1),16);const r=Math.min(255,(n>>16)*k)|0,gg=Math.min(255,((n>>8)&255)*k)|0,b=Math.min(255,(n&255)*k)|0;return'rgb('+r+','+gg+','+b+')'}
function drawF(f){const p=f.pose;if(!p)return;const ch=f.ch;
 g.fillStyle='#0007';g.beginPath();g.ellipse(f.x,GROUND+6,56-(p.hop<-5?p.hop*-.3:0),12,0,0,7);g.fill();
 g.save();g.translate(f.x,GROUND);g.scale(f.face,1);
 if(f.oy||f.rt){g.translate(0,f.oy-60);g.rotate(f.rt);g.translate(0,60)}
 if(f.rot){const sg=f.fd?-1:1;g.translate(-20*f.rot*sg,0);g.rotate(-1.45*f.rot*sg);g.translate(0,f.rot*-20)}
 const hipY=-84+p.cr+p.hop,sk=ch.skin,skd=shade(sk,.78);
 // legs (muscular) + boots
 for(const[hA,kA,c]of[[p.h1,p.k1,skd],[p.h0,p.k0,sk]]){const[fx2,fy]=limb2(0,hipY,hA,hA-kA,42,42,25,c);g.fillStyle='#111';g.beginPath();g.roundRect(fx2-10,fy-6,30,17,5);g.fill();g.fillStyle=ch.color;g.fillRect(fx2-10,fy-6,30,5)}
 g.save();g.translate(0,hipY);g.rotate(p.lean);
 // back arm
 const arms=[[p.s1,p.e1,skd],[p.s0,p.e0,sk]];
 const drawArm=(a)=>{const[sa,ea,c]=a;const[hx,hy]=limb2(0,-50,sa,sa+ea,36,34,21,c);g.fillStyle='#0b0b12';g.beginPath();g.arc(hx,hy,17,0,7);g.fill();g.fillStyle='#c1121f';g.beginPath();g.arc(hx,hy,13,0,7);g.fill();g.fillStyle='#fff5';g.fillRect(hx-8,hy-9,6,5);if(a===arms[1])drawWp(f,hx,hy)};
 drawArm(arms[0]);
 // torso: V-taper bare chest + trunks
 g.fillStyle='#0b0b12';g.beginPath();g.moveTo(-31,-66);g.lineTo(31,-66);g.lineTo(21,10);g.lineTo(-21,10);g.closePath();g.fill();
 g.fillStyle=sk;g.beginPath();g.moveTo(-27,-62);g.lineTo(27,-62);g.lineTo(18,6);g.lineTo(-18,6);g.closePath();g.fill();
 g.fillStyle=skd;g.fillRect(-2,-52,4,44);[ -40,-26,-12].forEach(y=>g.fillRect(-12,y+10,24,3));
 g.fillRect(-24,-54,22,3);g.fillRect(3,-54,22,3);
 g.fillStyle=ch.color;g.beginPath();g.roundRect(-22,-4,44,26,6);g.fill();g.fillStyle='#fffc';g.fillRect(-22,-1,44,4);g.fillStyle='#0003';g.fillRect(-22,14,44,8);
 drawArm(arms[1]);
 // neck + head anchor
 g.translate(4,-66);g.rotate(p.head+(f.st==='hit'?-.2:0));
 g.fillStyle=sk;g.fillRect(-9,-6,18,14);
 g.translate(0,-40);HS.push({m:g.getTransform(),f:f});
 g.restore();g.restore()}
function drawHead(it){const f=it.f,ch=f.ch,im=ch.img,m=it.m;if(!(im&&im.complete&&im.naturalWidth))return;
 const hh=100,ww=hh*im.naturalWidth/im.naturalHeight,iw=im.naturalWidth,ih=im.naturalHeight;
 const att=ATK[f.st]?.5:0,tk=f.st==='hit'||f.st==='ko'||f.st==='gd'||f.st==='held'||f.st==='pinned'?1:(f.talk>0?Math.abs(Math.sin(time*20)):att);
 const jaw=tk*hh*.1,bre=1+Math.sin(time*5+f.x)*.03,sp=ih*.6;
 g.save();g.transform(2*m.a,2*m.b,2*m.c,2*m.d,2*m.e,2*m.f);g.scale(bre,2-bre);if(f.st==='hit')g.rotate(Math.sin(time*50)*.08);
 g.shadowColor='#000';g.shadowBlur=0;
 g.drawImage(im,0,0,iw,sp,-ww/2,-hh/2,ww,hh*.6);g.drawImage(im,0,sp,iw,ih-sp,-ww/2,-hh/2+hh*.6,ww,hh*.4+jaw);
 if(f.st==='hit'){g.globalAlpha=.25;g.fillStyle='#f00';g.beginPath();g.ellipse(0,0,ww*.45,hh*.47,0,0,7);g.fill();g.globalAlpha=1}
 if(f.st==='ko'||f.st==='hit'&&f.hp<f.max*.3){g.fillStyle='#ffd166';for(let i=0;i<4;i++){const aa=time*6+i*1.6;g.beginPath();g.arc(Math.cos(aa)*ww*.45,-hh*.55+Math.sin(aa)*7,5,0,7);g.fill()}}
 g.restore()}
