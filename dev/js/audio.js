// ---- audio
let ac,nb;function AC(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}}catch(e){}return ac}
['pointerdown','keydown','touchstart'].forEach(n=>addEventListener(n,()=>{AC();if(!VB.length)loadVO();musStart()},{passive:true}));
function snd(f,d,type,v){try{AC();const o=ac.createOscillator(),gn=ac.createGain();o.type=type||'square';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.4,ac.currentTime+d);gn.gain.value=v||.06;gn.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(gn).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
function noise(d,type,f0,f1,v,at){try{AC();const t=ac.currentTime,src=ac.createBufferSource();src.buffer=nb;src.loop=true;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+d);const gn=ac.createGain();gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(v,t+(at||.005));gn.gain.exponentialRampToValueAtTime(.0001,t+d);src.connect(fl).connect(gn).connect(ac.destination);src.start(t);src.stop(t+d+.05)}catch(e){}}
function thump(f,d,v){try{AC();const t=ac.currentTime,o=ac.createOscillator(),gn=ac.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(25,f*.25),t+d);gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(gn).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
function sfx(k){switch(k){
 case 'whoosh':noise(.16,'bandpass',500,2200,.12,.06);break;
 case 'punch':thump(170,.16,.9);noise(.09,'lowpass',2500,300,.8);break;
 case 'kick':thump(130,.22,1);noise(.13,'lowpass',2000,200,.9);thump(300,.06,.4);break;
 case 'slam':thump(80,.5,1);noise(.4,'lowpass',1800,80,1);thump(160,.2,.8);cheer(.7);break;
 case 'block':noise(.07,'highpass',3000,5000,.4);snd(700,.08,'triangle',.08);break;
 case 'ko':thump(60,.7,1);noise(.5,'lowpass',900,60,.9);cheer(1);break;
 case 'whistle':snd(2600,.35,'sine',.1);setTimeout(()=>snd(2800,.35,'sine',.1),380);break;
 case 'count':snd(520,.12,'square',.07);break;
 case 'grab':noise(.12,'bandpass',300,900,.3,.02);thump(110,.1,.5);break;
 case 'bell':snd(1200,.8,'triangle',.12);setTimeout(()=>snd(1200,.8,'triangle',.1),250);break}}
function cheer(v){noise(.9,'bandpass',700,1400,.22*v,.25);noise(.7,'highpass',2500,4000,.07*v,.2)}
function quack(){try{AC();const t0=ac.currentTime;[0,.19].forEach((d,i)=>{const t=t0+d,o=ac.createOscillator(),f=ac.createBiquadFilter(),f2=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(i?330:380,t);o.frequency.exponentialRampToValueAtTime(i?190:230,t+.17);f.type='bandpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(1500,t+.1);f.Q.value=3;f2.type='lowpass';f2.frequency.value=3200;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.55,t+.02);g.gain.setValueAtTime(.55,t+.1);g.gain.exponentialRampToValueAtTime(.001,t+.19);o.connect(f);f.connect(f2);f2.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.2)})}catch(e){}}
let sndA={},ashmaT=0;
function ashmaLoop(dt){if(scene!=='fight'||!P||!E){ashmaT=0;return}
 const ks=[...new Set([P.ch.snd,E.ch.snd].filter(Boolean))];if(!ks.length)return;
 if(!mus.on)return;
 ashmaT-=dt;if(ashmaT>0)return;ashmaT=10;
 try{ks.forEach(k=>{if(k==='quack'){quack();return}if(!sndA[k]&&DATA.s&&DATA.s[k]){sndA[k]=new Audio(DATA.s[k]);sndA[k].volume=.85}
  if(sndA[k]){sndA[k].currentTime=0;sndA[k].play().catch(()=>{})}});duck()}catch(e){}}
function ashmaStop(){try{Object.values(sndA).forEach(a=>a.pause())}catch(e){}}
