// ---- fallback transport: tiny MQTT-over-WebSocket client (QoS0) using public brokers, used only when direct WebRTC fails.
const MQB=['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const mqE=new TextEncoder(),mqD=new TextDecoder();
function mqStr(s){const b=mqE.encode(s);return [b.length>>8,b.length&255,...b]}
function mqLen(n){const o=[];do{let d=n%128;n=Math.floor(n/128);if(n>0)d|=128;o.push(d)}while(n>0);return o}
function mqPkt(h,body){return new Uint8Array([h,...mqLen(body.length),...body])}
class MQ{constructor(url,onmsg,onstate){this.url=url;this.onmsg=onmsg;this.onstate=onstate||(()=>{});this.ready=false;this.subs=[];this.buf=new Uint8Array(0);this.dead=false;this.connect()}
 connect(){let w;try{w=new WebSocket(this.url,'mqtt')}catch(e){this.onstate('down');return}this.ws=w;w.binaryType='arraybuffer';
  w.onopen=()=>{w.send(mqPkt(0x10,[...mqStr('MQTT'),4,2,0,30,...mqStr('sd'+Math.random().toString(36).slice(2,10))]))};
  w.onmessage=e=>this.feed(new Uint8Array(e.data));
  w.onclose=()=>{this.ready=false;clearInterval(this.pt);if(!this.dead)this.onstate('down')};w.onerror=()=>{};
  clearInterval(this.pt);this.pt=setInterval(()=>{if(this.ready)try{w.send(new Uint8Array([0xC0,0]))}catch(e){}},20000)}
 feed(d){const n=new Uint8Array(this.buf.length+d.length);n.set(this.buf);n.set(d,this.buf.length);this.buf=n;
  for(;;){const b=this.buf;if(b.length<2)return;let i=1,m=1,len=0,c;do{if(i>=b.length)return;c=b[i++];len+=(c&127)*m;m*=128}while(c&128);if(b.length<i+len)return;
   const type=b[0]>>4,body=b.slice(i,i+len);this.buf=b.slice(i+len);
   if(type===2){if(body[1]===0){this.ready=true;this.subs.forEach(t=>this.sendSub(t));this.onstate('up')}else this.onstate('down')}
   else if(type===3){const tl=(body[0]<<8)|body[1];this.onmsg(mqD.decode(body.slice(2,2+tl)),mqD.decode(body.slice(2+tl)))}}}
 sendSub(t){try{this.ws.send(mqPkt(0x82,[0,1,...mqStr(t),0]))}catch(e){}}
 sub(t){this.subs.push(t);if(this.ready)this.sendSub(t)}
 pub(t,s){if(!this.ready)return false;try{this.ws.send(mqPkt(0x30,[...mqStr(t),...mqE.encode(s)]));return true}catch(e){return false}}
 close(){this.dead=true;this.ready=false;clearInterval(this.pt);try{this.ws.close()}catch(e){}}}
// DataConnection look-alike on top of MQ (same interface net.js expects from PeerJS)
class MqConn{constructor(mq,out,wrap){this.mq=true;this.q=mq;this.out=out;this.wrap=wrap;this.open=false;this.h={};this.last=performance.now();
  this.hb=setInterval(()=>{if(!this.open)return;this.raw({t:'hb'});if(performance.now()-this.last>9000){this.close(true)}},2000)}
 on(e,f){this.h[e]=f}
 emit(e,a){try{this.h[e]&&this.h[e](a)}catch(x){}}
 raw(o){this.q.pub(this.out,JSON.stringify(this.wrap?{g:this.wrap,m:o}:o))}
 send(o){if(!this.open)throw new Error('closed');this.raw(o)}
 recv(o){this.last=performance.now();if(!this.open){this.open=true;this.emit('open')}if(o&&o.t==='hb')return;if(o&&o.t==='bye'){this.close(true);return}this.emit('data',o)}
 close(quiet){if(this.dead)return;this.dead=true;const was=this.open;if(was&&!quiet)try{this.raw({t:'bye'})}catch(e){}this.open=false;clearInterval(this.hb);this.emit('close')}}
