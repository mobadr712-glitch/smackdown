// ===== music
let MB,mus={step:0,next:0,timer:null,own:null,on:1,i:0};
function musBus(){if(!MB){MB=ac.createGain();MB.gain.value=.3;MB.connect(ac.destination)}return MB}
function duck(){try{if(MB&&mus.on){MB.gain.setTargetAtTime(.08,ac.currentTime,.05);setTimeout(()=>{if(MB&&mus.on)MB.gain.setTargetAtTime(.3,ac.currentTime,.3)},1900)}if(mus.audio&&mus.on){mus.audio.volume=.25;setTimeout(()=>{mus.audio.volume=.7},1900)}}catch(e){}}
function nzAt(t,d,type,f0,f1,v){const src=ac.createBufferSource();src.buffer=nb;src.loop=true;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+d);const gn=ac.createGain();gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.0001,t+d);src.connect(fl).connect(gn).connect(musBus());src.start(t);src.stop(t+d+.02)}
function toneAt(t,f,d,type,v,f2){const o=ac.createOscillator(),gn=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(gn).connect(musBus());o.start(t);o.stop(t+d+.02)}
const KICK=[0,3,6,8,11,14,16,19,22,24,27,30],SNR=[4,12,20,28],BASS=[0,0,null,0,null,null,1,null,0,null,null,0,null,7,null,null,0,null,0,null,null,null,1,null,0,null,4,null,1,null,0,null],
LEAD=[12,null,13,null,16,null,13,12,null,10,null,12,null,null,8,null,12,null,13,null,16,null,17,16,13,null,12,null,13,12,null,null];
function musTick(){if(!ac||!mus.on||mus.own)return;while(mus.next<ac.currentTime+.25){const t=mus.next,st=mus.step;
 if(KICK.includes(st))toneAt(t,160,.2,'sine',.9,40);
 if(SNR.includes(st)){nzAt(t,.14,'bandpass',1800,900,.5);toneAt(t,220,.08,'triangle',.25,120)}
 if(st%2==0)nzAt(t,.04,'highpass',7000,9000,.12);
 if(BASS[st]!=null)toneAt(t,73.4*Math.pow(2,BASS[st]/12),.2,'sawtooth',.28);
 if(LEAD[st]!=null){const f=293.66*Math.pow(2,LEAD[st]/12);toneAt(t,f,.22,'square',.07);toneAt(t+.01,f*1.005,.22,'sawtooth',.04)}
 mus.next+=60/104/4;mus.step=(mus.step+1)%32}}
function musStart(){if(mus.timer||!AC())return;musBus();mus.next=ac.currentTime+.1;mus.timer=setInterval(musTick,90)}
function $(id){return document.getElementById(id)}
$('t_mus').onclick=()=>{mus.on=!mus.on;if(!mus.on&&typeof ashmaStop==='function')ashmaStop();if(MB)MB.gain.value=mus.on?.3:0;if(mus.audio){mus.on?mus.audio.play():mus.audio.pause()}$('t_mus').textContent=mus.on?'موسيقى: شغالة':'موسيقى: مقفولة'};
$('t_own').onclick=()=>$('musfile').click();
$('musfile').onchange=e=>{const fl=[...e.target.files];if(!fl.length)return;if(mus.own)mus.own.forEach(u=>{try{URL.revokeObjectURL(u)}catch(e){}});mus.own=fl.map(f=>URL.createObjectURL(f));mus.i=0;mus.on=1;if(MB)MB.gain.value=0;const a=mus.audio||(mus.audio=new Audio());a.volume=.7;
 const play=()=>{a.src=mus.own[mus.i];a.onloadedmetadata=()=>{try{a.currentTime=Math.min((a.duration||0)*.25,60)}catch(e){}};a.play().catch(()=>{});clearTimeout(mus.tm);mus.tm=setTimeout(next,15000)};
 const next=()=>{mus.i=(mus.i+1)%mus.own.length;play()};a.onended=next;play();$('t_mus').textContent='موسيقى: شغالة'};
function addText(o){texts.push({x:o.x,y:o.y,t:0,s:o.s,c:'#fff'})}
$('t_home').onclick=()=>{runId++;scene='menu'};
$('t_exit').onclick=()=>{runId++;scene='menu';if(typeof ashmaStop==='function')ashmaStop();if(mus.audio)mus.audio.pause();if(MB)MB.gain.value=0;mus.on=0;$('t_mus').textContent='موسيقى: مقفولة'};
$('t_re').onclick=()=>{if(scene!=='menu'){if(net){if(net.host)netBegin()}else start(lvl)}};
