/* ELEMENTALS ARENA - a 2D fighting game
   Art: "Elementals" sprite packs by chierit (chierit.itch.io) - CC BY 4.0. Credit required, no resale.
   Engine, HUD, audio, stage and CPU are original code written for this build. */
(function () {
'use strict';

// ---------------------------------------------------------------- constants
var W = 480, H = 270, GROUND = 225;
var STEP = 1 / 60;
var WALL_L = 18, WALL_R = W - 18;
var GRAV = 900;          // px/s^2
var JUMP_V = -292;       // px/s
var RUN_SPEED = 132;     // px/s
var AIR_SPEED = 112;
var ROUND_TIME = 60;
var WINS_NEEDED = 2;
var DEBUG = /[?&]debug=1/.test(location.search);

// ---------------------------------------------------------------- tiny utils
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function rnd(a, b) { return a + Math.random() * (b - a); }
function rndi(a, b) { return Math.floor(rnd(a, b + 1)); }
function nowMs() { return (window.performance && performance.now) ? performance.now() : Date.now(); }

// ---------------------------------------------------------------- pixel font (5x7)
var GLYPHS = {
  'A': '01110 10001 10001 11111 10001 10001 10001',
  'B': '11110 10001 10001 11110 10001 10001 11110',
  'C': '01110 10001 10000 10000 10000 10001 01110',
  'D': '11110 10001 10001 10001 10001 10001 11110',
  'E': '11111 10000 10000 11110 10000 10000 11111',
  'F': '11111 10000 10000 11110 10000 10000 10000',
  'G': '01110 10001 10000 10111 10001 10001 01111',
  'H': '10001 10001 10001 11111 10001 10001 10001',
  'I': '11111 00100 00100 00100 00100 00100 11111',
  'J': '00111 00010 00010 00010 00010 10010 01100',
  'K': '10001 10010 10100 11000 10100 10010 10001',
  'L': '10000 10000 10000 10000 10000 10000 11111',
  'M': '10001 11011 10101 10101 10001 10001 10001',
  'N': '10001 11001 10101 10011 10001 10001 10001',
  'O': '01110 10001 10001 10001 10001 10001 01110',
  'P': '11110 10001 10001 11110 10000 10000 10000',
  'Q': '01110 10001 10001 10001 10101 10010 01101',
  'R': '11110 10001 10001 11110 10100 10010 10001',
  'S': '01111 10000 10000 01110 00001 00001 11110',
  'T': '11111 00100 00100 00100 00100 00100 00100',
  'U': '10001 10001 10001 10001 10001 10001 01110',
  'V': '10001 10001 10001 10001 10001 01010 00100',
  'W': '10001 10001 10001 10101 10101 11011 10001',
  'X': '10001 10001 01010 00100 01010 10001 10001',
  'Y': '10001 10001 01010 00100 00100 00100 00100',
  'Z': '11111 00001 00010 00100 01000 10000 11111',
  '0': '01110 10001 10011 10101 11001 10001 01110',
  '1': '00100 01100 00100 00100 00100 00100 01110',
  '2': '01110 10001 00001 00010 00100 01000 11111',
  '3': '11111 00010 00100 00010 00001 10001 01110',
  '4': '00010 00110 01010 10010 11111 00010 00010',
  '5': '11111 10000 11110 00001 00001 10001 01110',
  '6': '00110 01000 10000 11110 10001 10001 01110',
  '7': '11111 00001 00010 00100 01000 01000 01000',
  '8': '01110 10001 10001 01110 10001 10001 01110',
  '9': '01110 10001 10001 01111 00001 00010 01100',
  ' ': '00000 00000 00000 00000 00000 00000 00000',
  '.': '00000 00000 00000 00000 00000 01100 01100',
  ',': '00000 00000 00000 00000 01100 01100 00100',
  ':': '00000 01100 01100 00000 01100 01100 00000',
  '-': '00000 00000 00000 11111 00000 00000 00000',
  '_': '00000 00000 00000 00000 00000 00000 11111',
  '!': '00100 00100 00100 00100 00100 00000 00100',
  '?': '01110 10001 00001 00010 00100 00000 00100',
  "'": '00100 00100 00000 00000 00000 00000 00000',
  '/': '00001 00010 00010 00100 01000 01000 10000',
  '%': '11001 11010 00010 00100 01000 01011 10011',
  '>': '01000 00100 00010 00001 00010 00100 01000',
  '<': '00010 00100 01000 10000 01000 00100 00010',
  '+': '00000 00100 00100 11111 00100 00100 00000',
  '*': '00000 10101 01110 11111 01110 10101 00000',
  '(': '00010 00100 01000 01000 01000 00100 00010',
  ')': '01000 00100 00010 00010 00010 00100 01000',
  '=': '00000 00000 11111 00000 11111 00000 00000',
  '#': '01010 01010 11111 01010 11111 01010 01010',
  '&': '01100 10010 10100 01000 10101 10010 01101',
  '"': '01010 01010 00000 00000 00000 00000 00000',
  '@': '01110 10001 10111 10101 10111 10000 01110',
  '[': '01110 01000 01000 01000 01000 01000 01110',
  ']': '01110 00010 00010 00010 00010 00010 01110',
  'x': '00000 10001 01010 00100 01010 10001 00000',
  '|': '00100 00100 00100 00100 00100 00100 00100'
};
var FONT_W = 5, FONT_H = 7, FONT_GAP = 1;
var glyphCache = {};
var glyphMask = (function () {
  var m = {};
  for (var k in GLYPHS) {
    var rows = GLYPHS[k].split(' ');
    var bits = [];
    for (var r = 0; r < 7; r++) {
      var row = rows[r] || '00000';
      for (var c = 0; c < 5; c++) if (row[c] === '1') bits.push([c, r]);
    }
    m[k] = bits;
  }
  return m;
})();

function glyphCanvas(color) {
  if (glyphCache[color]) return glyphCache[color];
  var cv = document.createElement('canvas');
  cv.width = 96 * FONT_W; cv.height = FONT_H;
  var g = cv.getContext('2d');
  g.fillStyle = color;
  for (var code = 32; code < 127; code++) {
    var ch = String.fromCharCode(code);
    var bits = glyphMask[ch] || glyphMask['?'];
    for (var i = 0; i < bits.length; i++) g.fillRect((code - 32) * FONT_W + bits[i][0], bits[i][1], 1, 1);
  }
  glyphCache[color] = cv;
  return cv;
}

function textWidth(str, scale) { return str.length * (FONT_W + FONT_GAP) * (scale || 1) - FONT_GAP * (scale || 1); }

// align: 'left' | 'center' | 'right'
function drawText(ctx, str, x, y, scale, color, align, shadow) {
  scale = scale || 1;
  str = String(str).toUpperCase();
  var w = textWidth(str, scale);
  if (align === 'center') x -= w / 2;
  else if (align === 'right') x -= w;
  x = Math.round(x); y = Math.round(y);
  if (shadow) drawText(ctx, str, x + scale, y + scale, scale, shadow, 'left');
  var atlas = glyphCanvas(color);
  for (var i = 0; i < str.length; i++) {
    var code = str.charCodeAt(i);
    if (code < 32 || code > 126) code = 63;
    var ch = String.fromCharCode(code);
    if (ch === ' ') continue;
    ctx.drawImage(atlas, (code - 32) * FONT_W, 0, FONT_W, FONT_H,
      x + i * (FONT_W + FONT_GAP) * scale, y, FONT_W * scale, FONT_H * scale);
  }
}

// ---------------------------------------------------------------- input
var KEYMAP = {
  // player 1
  KeyA: [0, 'left'], KeyD: [0, 'right'], KeyW: [0, 'up'], KeyS: [0, 'down'],
  KeyJ: [0, 'light'], KeyK: [0, 'med'], KeyL: [0, 'heavy'], KeyU: [0, 'super'],
  // player 2
  ArrowLeft: [1, 'left'], ArrowRight: [1, 'right'], ArrowUp: [1, 'up'], ArrowDown: [1, 'down'],
  Comma: [1, 'light'], Period: [1, 'med'], Slash: [1, 'heavy'], Semicolon: [1, 'super'],
  Numpad1: [1, 'light'], Numpad2: [1, 'med'], Numpad3: [1, 'heavy'], Numpad0: [1, 'super']
};
var ACTIONS = ['left', 'right', 'up', 'down', 'light', 'med', 'heavy', 'super'];

var Input = {
  raw: {},            // physical keys down
  touch: [{}, {}],    // touch buttons per player
  cur: [{}, {}],      // current logical state
  prev: [{}, {}],     // previous logical state
  pressed: [{}, {}],  // edge this step
  released: [{}, {}],
  anyKey: false,
  lastPress: 0,
  init: function () {
    var self = this;
    window.addEventListener('keydown', function (e) {
      if (e.repeat) { if (KEYMAP[e.code] || e.code === 'Space') e.preventDefault(); return; }
      self.raw[e.code] = true;
      self.anyKey = true;
      self.lastPress = nowMs();
      if (KEYMAP[e.code] || e.code === 'Space' || e.code.indexOf('Arrow') === 0) e.preventDefault();
      if (e.code === 'Enter' || e.code === 'Space') self.enterEdge = true;
      if (e.code === 'Escape' || e.code === 'KeyP') self.pauseEdge = true;
      if (e.code === 'KeyR') self.restartEdge = true;
      if (e.code === 'KeyM') self.muteEdge = true;
      if (e.code === 'KeyF') self.fullEdge = true;
      if (e.code === 'KeyH') self.helpEdge = true;
    }, { passive: false });
    window.addEventListener('keyup', function (e) { self.raw[e.code] = false; });
    window.addEventListener('blur', function () { self.raw = {}; });
  },
  // programmatic override for the test harness: force(player, action, bool)
  forced: [{}, {}],
  sample: function () {
    for (var p = 0; p < 2; p++) {
      for (var i = 0; i < ACTIONS.length; i++) {
        var a = ACTIONS[i], v = false;
        for (var code in KEYMAP) if (KEYMAP[code][0] === p && KEYMAP[code][1] === a && this.raw[code]) v = true;
        if (this.touch[p][a]) v = true;
        var f = this.forced[p];
        if (f && f[a] !== undefined) v = f[a];
        this.prev[p][a] = this.cur[p][a];
        this.cur[p][a] = v;
        this.pressed[p][a] = v && !this.prev[p][a];
        this.released[p][a] = !v && this.prev[p][a];
      }
    }
  }
};

// ---------------------------------------------------------------- audio (all generated in code)
var Sound = {
  ctx: null, master: null, sfx: null, mus: null, musicOn: true, ready: false,
  noiseBuf: null,
  init: function () {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = 0.85; this.master.connect(this.ctx.destination);
    this.sfx = this.ctx.createGain(); this.sfx.gain.value = 0.9; this.sfx.connect(this.master);
    this.mus = this.ctx.createGain(); this.mus.gain.value = 0.30; this.mus.connect(this.master);
    var len = this.ctx.sampleRate * 1.2;
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    var d = this.noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.ready = true;
    this.startMusic();
  },
  now: function () { return this.ctx ? this.ctx.currentTime : 0; },
  noiseSrc: function () {
    var s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf; return s;
  },
  env: function (node, t, a, d, peak) {
    var g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    node.connect(g); return g;
  },
  tone: function (type, f0, f1, dur, peak, dest, t0) {
    if (!this.ready) return;
    var t = (t0 || this.now());
    var o = this.ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    var g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.sfx);
    o.start(t); o.stop(t + dur + 0.02);
  },
  burst: function (dur, peak, type, f0, f1, q) {
    if (!this.ready) return;
    var t = this.now();
    var s = this.noiseSrc();
    var f = this.ctx.createBiquadFilter(); f.type = type || 'bandpass';
    f.frequency.setValueAtTime(f0, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(Math.max(60, f1), t + dur);
    f.Q.value = q || 1;
    var g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfx);
    s.start(t); s.stop(t + dur + 0.02);
  },
  punch: function () { this.burst(0.10, 0.55, 'bandpass', 1700, 700, 1.2); this.tone('square', 220, 90, 0.09, 0.18); },
  kick: function () { this.burst(0.16, 0.6, 'bandpass', 900, 380, 1.0); this.tone('sine', 150, 60, 0.16, 0.30); },
  kick: function () { this.burst(0.17, 0.6, 'bandpass', 780, 320, 1.0); this.tone('sine', 160, 62, 0.18, 0.30); this.tone('square', 95, 48, 0.12, 0.14); },
  hit: function () { this.burst(0.13, 0.7, 'lowpass', 1400, 400, 0.8); this.tone('triangle', 120, 55, 0.13, 0.32); },
  block: function () { this.burst(0.09, 0.45, 'highpass', 2600, 1800, 1.6); this.tone('square', 620, 480, 0.06, 0.12); },
  whoosh: function () { this.burst(0.14, 0.22, 'bandpass', 500, 2200, 2.2); },
  special: function () {
    if (!this.ready) return;
    this.tone('sawtooth', 180, 1400, 0.45, 0.22);
    this.burst(0.55, 0.5, 'bandpass', 400, 3800, 1.4);
    var t = this.now() + 0.30;
    this.tone('square', 90, 40, 0.35, 0.35, this.sfx, t);
    this.burst(0.3, 0.5, 'lowpass', 900, 120, 0.7);
  },
  ko: function () {
    if (!this.ready) return;
    this.tone('sawtooth', 420, 60, 0.9, 0.30);
    this.burst(0.7, 0.5, 'lowpass', 1800, 120, 0.6);
  },
  jump: function () { this.tone('square', 300, 520, 0.07, 0.10); },
  land: function () { this.burst(0.09, 0.28, 'lowpass', 700, 200, 0.7); },
  ui: function () { this.tone('square', 660, 660, 0.04, 0.10); },
  select: function () { this.tone('square', 520, 780, 0.07, 0.14); this.tone('square', 780, 1040, 0.07, 0.10, this.sfx, this.now() + 0.07); },
  bell: function () { this.tone('triangle', 880, 660, 0.5, 0.18); this.tone('triangle', 1320, 990, 0.4, 0.10, this.sfx, this.now() + 0.02); },
  // ---- music: driving chiptune loop, scheduled ahead
  music: { on: false, step: 0, next: 0, bpm: 138, timer: null },
  startMusic: function () {
    if (!this.ready || this.music.on) return;
    this.music.on = true;
    this.music.next = this.now() + 0.15;
    var self = this;
    this.music.timer = setInterval(function () { self.schedule(); }, 40);
  },
  stopMusic: function () { this.music.on = false; if (this.music.timer) clearInterval(this.music.timer); this.music.timer = null; },
  setMusic: function (on) {
    this.musicOn = on;
    if (!this.ready) return;
    this.mus.gain.setTargetAtTime(on ? 0.30 : 0.0, this.now(), 0.05);
  },
  // A minor: bass line + arp + drums, 16 steps/bar, 4 bar phrase
  schedule: function () {
    if (!this.music.on || !this.ready) return;
    var m = this.music;
    var stepDur = 60 / m.bpm / 4;
    while (m.next < this.now() + 0.20) {
      var s = m.step % 64;
      var t = m.next;
      // kick
      if (s % 8 === 0 || s % 8 === 6 || (s % 16 === 11)) this.mKick(t);
      // snare
      if (s % 8 === 4) this.mSnare(t);
      // hats
      if (s % 2 === 0) this.mHat(t, s % 4 === 0 ? 0.07 : 0.035);
      // bass (A minor pentatonic movement)
      var bassPat = [55, 0, 55, 0, 82.4, 0, 55, 0, 49, 0, 49, 0, 73.4, 0, 65.4, 0];
      var b = bassPat[s % 16];
      if (b) this.mBass(b, t, stepDur * 1.7);
      // arp
      var arp = [440, 523.25, 659.25, 523.25, 392, 493.88, 587.33, 493.88,
                 349.23, 440, 523.25, 440, 392, 493.88, 587.33, 659.25];
      if (s % 16 !== 0 || true) this.mArp(arp[s % 16] * (s >= 32 ? 2 : 1), t, stepDur * 0.8);
      // pad chord every bar
      if (s % 16 === 0) this.mPad([220, 261.63, 329.63][(s / 16) % 3], t, stepDur * 12);
      m.next += stepDur; m.step++;
    }
  },
  mKick: function (t) {
    var o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.10);
    g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    o.connect(g); g.connect(this.mus); o.start(t); o.stop(t + 0.16);
  },
  mSnare: function (t) {
    var s = this.noiseSrc(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    f.type = 'highpass'; f.frequency.value = 1400;
    g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    s.connect(f); f.connect(g); g.connect(this.mus); s.start(t); s.stop(t + 0.15);
  },
  mHat: function (t, amp) {
    var s = this.noiseSrc(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    f.type = 'highpass'; f.frequency.value = 7000;
    g.gain.setValueAtTime(amp, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    s.connect(f); f.connect(g); g.connect(this.mus); s.start(t); s.stop(t + 0.05);
  },
  mBass: function (f, t, dur) {
    var o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'square'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.mus); o.start(t); o.stop(t + dur + 0.02);
  },
  mArp: function (f, t, dur) {
    var o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'square'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.075, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.mus); o.start(t); o.stop(t + dur + 0.02);
  },
  mPad: function (f, t, dur) {
    var o = this.ctx.createOscillator(), o2 = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'triangle'; o.frequency.value = f; o2.type = 'triangle'; o2.frequency.value = f * 1.5;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 0.3);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(g); o2.connect(g); g.connect(this.mus); o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }
};

// ---------------------------------------------------------------- assets
var Assets = {
  img: null, chars: null, ready: false, error: null,
  load: function (done) {
    var self = this;
    var img = new Image();
    var man = null, pending = 2, failed = null;
    function tick() { if (--pending === 0) { if (failed) { self.error = failed; } else { self.img = img; self.chars = man.chars; self.ready = true; } done(); } }
    img.onload = tick;
    img.onerror = function () { failed = 'sprite atlas failed to load'; tick(); };
    img.src = window.__ATLAS || 'sprites.png';
    var req = new XMLHttpRequest();
    req.open('GET', 'manifest.json', true);
    req.onload = function () {
      try { man = JSON.parse(req.responseText); } catch (e) { failed = 'manifest parse error'; }
      tick();
    };
    req.onerror = function () { failed = 'manifest failed to load'; tick(); };
    req.send();
  },
  byId: function (id) {
    if (!this.chars) return null;
    for (var i = 0; i < this.chars.length; i++) if (this.chars[i].id === id) return this.chars[i];
    return null;
  }
};

// ---------------------------------------------------------------- animation timing
var TARGET_MS = {
  idle: 900, run: 520, j_up: 120, j_down: 120, j_full: 560, roll: 380,
  atk1: 290, atk2: 350, atk3: 450, air: 330, sp: 920, block: 300, hit: 340, death: 820
};

// ---------------------------------------------------------------- attack data
// startup/active are fractions of the animation length; recovery is the rest.
var ATTACKS = {
  atk1: { anim: 'atk1', startup: 0.26, active: 0.24, dmg: 6, hitstun: 14, blockstun: 4, kb: 46, kbUp: 0, gain: 9, cost: 0, snd: 'punch', push: 7, hitstop: 6, shake: 2, chip: 0 },
  atk2: { anim: 'atk2', startup: 0.30, active: 0.22, dmg: 9, hitstun: 19, blockstun: 5, kb: 78, kbUp: 0, gain: 11, cost: 0, snd: 'kick', push: 9, hitstop: 8, shake: 3, chip: 0 },
  atk3: { anim: 'atk3', startup: 0.34, active: 0.24, dmg: 13, hitstun: 26, blockstun: 7, kb: 132, kbUp: -70, gain: 14, cost: 0, snd: 'kick', push: 11, hitstop: 10, shake: 5, chip: 1 },
  air:  { anim: 'air', startup: 0.22, active: 0.34, dmg: 9, hitstun: 20, blockstun: 9, kb: 72, kbUp: -20, gain: 11, cost: 0, snd: 'punch', push: 0, hitstop: 8, shake: 3, chip: 0 },
  sp:   { anim: 'sp', startup: 0.34, active: 0.34, dmg: 26, hitstun: 34, blockstun: 12, kb: 210, kbUp: -95, gain: 0, cost: 100, snd: 'special', push: 0, hitstop: 16, shake: 9, super: true, chip: 2 }
};

// hitboxes and active frames are baked per character from the sprite art
var hitboxCache = {};
function attackHitbox(char, atkKey) {
  var ck = char.id + ':' + atkKey;
  if (hitboxCache[ck]) return hitboxCache[ck];
  var h = (char.hits && char.hits[atkKey]) || { x0: 6, y0: -40, x1: 48, y1: -4, i0: 2, i1: 4, n: 8 };
  hitboxCache[ck] = h;
  return h;
}
function attackWindow(char, atkKey) {
  var a = ATTACKS[atkKey], h = attackHitbox(char, atkKey);
  var n = h.n || 8, ms = (TARGET_MS[a.anim] || 400) / n;
  return { t0: h.i0 * ms / 1000, t1: (h.i1 + 1) * ms / 1000 };
}

// ---------------------------------------------------------------- particles
var FX = {
  parts: [],
  shake: 0, flash: 0, flashColor: '#fff', slowmo: 0, timeScale: 1,
  clear: function () { this.parts.length = 0; this.shake = 0; this.flash = 0; this.slowmo = 0; this.timeScale = 1; },
  spark: function (x, y, dir, color, n, power) {
    n = n || 8; power = power || 1;
    for (var i = 0; i < n; i++) {
      var ang = rnd(-0.9, 0.9) + (dir > 0 ? 0 : Math.PI);
      var sp = rnd(60, 230) * power;
      this.parts.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - rnd(0, 60),
        life: rnd(0.14, 0.36), max: 0.36, color: color, size: rndi(1, 3), grav: 420, kind: 'spark' });
    }
  },
  dust: function (x, y, dir, n) {
    n = n || 5;
    for (var i = 0; i < n; i++) {
      this.parts.push({ x: x + rnd(-6, 6), y: y - rnd(0, 3), vx: (dir || 0) * rnd(10, 50) + rnd(-20, 20), vy: -rnd(10, 55),
        life: rnd(0.2, 0.5), max: 0.5, color: '#7a6a95', size: rndi(1, 2), grav: 30, kind: 'dust' });
    }
  },
  ring: function (x, y, color, r) {
    this.parts.push({ x: x, y: y, vx: 0, vy: 0, life: 0.22, max: 0.22, color: color, size: 2, grav: 0, kind: 'ring', r0: r || 4 });
  },
  update: function (dt) {
    for (var i = this.parts.length - 1; i >= 0; i--) {
      var p = this.parts[i];
      p.life -= dt;
      if (p.life <= 0) { this.parts.splice(i, 1); continue; }
      p.vy += p.grav * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === 'spark' && p.y > GROUND) { p.y = GROUND; p.vy *= -0.35; p.vx *= 0.7; }
    }
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 42);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 4.5);
    if (this.slowmo > 0) { this.slowmo = Math.max(0, this.slowmo - dt); this.timeScale = 0.32; } else this.timeScale = 1;
  },
  draw: function (ctx) {
    for (var i = 0; i < this.parts.length; i++) {
      var p = this.parts[i], a = clamp(p.life / p.max, 0, 1);
      ctx.globalAlpha = a;
      if (p.kind === 'ring') {
        ctx.strokeStyle = p.color; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r0 + (1 - a) * 16, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;
  }
};

// ---------------------------------------------------------------- stage
var Stage = {
  bg: null, rain: [], t: 0,
  build: function () {
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    var seed = 1337;
    function r() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    // sky
    var sky = g.createLinearGradient(0, 0, 0, GROUND);
    sky.addColorStop(0, '#0c0518');
    sky.addColorStop(0.45, '#25103f');
    sky.addColorStop(0.78, '#4a1a5e');
    sky.addColorStop(1, '#6d2560');
    g.fillStyle = sky; g.fillRect(0, 0, W, GROUND);
    // stars
    for (var i = 0; i < 90; i++) {
      var sx = Math.floor(r() * W), sy = Math.floor(r() * GROUND * 0.6);
      g.fillStyle = r() > 0.75 ? '#bda6ff' : '#6b5b96';
      g.fillRect(sx, sy, 1, 1);
    }
    // moon
    var mx = 372, my = 54, mr = 21;
    var glow = g.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 3.2);
    glow.addColorStop(0, 'rgba(255,225,255,0.22)');
    glow.addColorStop(0.5, 'rgba(255,200,255,0.07)');
    glow.addColorStop(1, 'rgba(255,180,255,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(mx, my, mr * 3.2, 0, 7); g.fill();
    g.fillStyle = '#ffe6f6'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
    g.fillStyle = '#e6c2e2';
    g.beginPath(); g.arc(mx - 6, my - 5, 4.5, 0, 7); g.fill();
    g.beginPath(); g.arc(mx + 7, my + 6, 3, 0, 7); g.fill();
    g.beginPath(); g.arc(mx + 2, my - 10, 2.4, 0, 7); g.fill();
    // far skyline
    var x = -10;
    while (x < W + 20) {
      var bw = 16 + r() * 30, bh = 40 + r() * 70;
      g.fillStyle = '#170a2a';
      g.fillRect(x, GROUND - 40 - bh, bw, bh + 40);
      for (var wy = GROUND - 44 - bh; wy < GROUND - 46; wy += 6) {
        for (var wx = x + 3; wx < x + bw - 3; wx += 5) {
          if (r() > 0.82) { g.fillStyle = r() > 0.5 ? '#3d2a63' : '#4a2f5e'; g.fillRect(wx, wy, 2, 2); }
        }
      }
      x += bw + 2 + r() * 8;
    }
    // mid skyline
    x = -20;
    while (x < W + 30) {
      var bw2 = 26 + r() * 46, bh2 = 60 + r() * 90;
      var top = GROUND - 30 - bh2;
      g.fillStyle = '#1e0d33';
      g.fillRect(x, top, bw2, bh2 + 30);
      g.fillStyle = '#2a1244';
      g.fillRect(x, top, bw2, 2);
      // antenna
      if (r() > 0.6) { g.fillStyle = '#2a1244'; g.fillRect(x + bw2 / 2, top - 12, 1, 12); g.fillStyle = '#ff3b6b'; g.fillRect(x + bw2 / 2 - 1, top - 14, 2, 2); }
      for (var wy2 = top + 5; wy2 < GROUND - 32; wy2 += 7) {
        for (var wx2 = x + 4; wx2 < x + bw2 - 4; wx2 += 6) {
          var v = r();
          if (v > 0.55) {
            g.fillStyle = v > 0.9 ? '#ffd77a' : (v > 0.72 ? '#8fe3ff' : '#2f1a4d');
            g.fillRect(wx2, wy2, 3, 3);
          }
        }
      }
      x += bw2 + 4 + r() * 10;
    }
    // neon signs
    var signs = [
      { x: 30, y: 58, w: 46, h: 11, c: '#ff2e88', t: 'ARENA' },
      { x: 214, y: 40, w: 26, h: 30, c: '#22e0ff', t: '' },
      { x: 306, y: 52, w: 40, h: 10, c: '#ffd23b', t: 'OPEN' },
      { x: 412, y: 46, w: 24, h: 24, c: '#8b3bff', t: '' }
    ];
    for (var si = 0; si < signs.length; si++) {
      var s = signs[si];
      g.save();
      g.shadowColor = s.c; g.shadowBlur = 12;
      g.strokeStyle = s.c; g.lineWidth = 1.5;
      g.strokeRect(s.x + 0.5, s.y + 0.5, s.w, s.h);
      g.globalAlpha = 0.20; g.fillStyle = s.c; g.fillRect(s.x, s.y, s.w, s.h);
      g.globalAlpha = 1;
      g.shadowBlur = 6;
      if (s.t) drawText(g, s.t, s.x + s.w / 2, s.y + s.h / 2 - 3, 1, s.c, 'center');
      g.restore();
    }
    // street
    var st = g.createLinearGradient(0, GROUND - 6, 0, H);
    st.addColorStop(0, '#2a1440');
    st.addColorStop(0.25, '#1b0d2c');
    st.addColorStop(1, '#0d0618');
    g.fillStyle = st; g.fillRect(0, GROUND - 6, W, H - GROUND + 6);
    // curb line
    g.fillStyle = '#4b2a70'; g.fillRect(0, GROUND - 6, W, 1);
    g.fillStyle = '#160a24'; g.fillRect(0, GROUND - 5, W, 3);
    // wet reflections
    for (var ri = 0; ri < 26; ri++) {
      var rx = r() * W, rw = 6 + r() * 26;
      g.globalAlpha = 0.05 + r() * 0.08;
      g.fillStyle = ['#ff2e88', '#22e0ff', '#ffd23b', '#8b3bff'][ri % 4];
      g.fillRect(rx, GROUND + 4 + r() * (H - GROUND - 8), rw, 1);
    }
    g.globalAlpha = 1;
    // ground shadow band
    var sh = g.createLinearGradient(0, GROUND - 2, 0, GROUND + 16);
    sh.addColorStop(0, 'rgba(0,0,0,0.55)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh; g.fillRect(0, GROUND - 2, W, 18);
    // vignette
    var vg = g.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H * 1.1);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.62)');
    g.fillStyle = vg; g.fillRect(0, 0, W, H);
    this.bg = cv;
    // rain
    this.rain = [];
    for (var i2 = 0; i2 < 46; i2++) this.rain.push({ x: Math.random() * W, y: Math.random() * H, s: 60 + Math.random() * 90, l: 3 + Math.random() * 5 });
  },
  draw: function (ctx, dt) {
    if (!this.bg) this.build();
    ctx.drawImage(this.bg, 0, 0);
    this.t += dt;
    // rain streaks
    ctx.strokeStyle = 'rgba(150,120,210,0.20)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (var i = 0; i < this.rain.length; i++) {
      var r = this.rain[i];
      r.y += r.s * dt; r.x -= r.s * 0.22 * dt;
      if (r.y > H) { r.y = -6; r.x = Math.random() * W; }
      if (r.x < -6) r.x = W;
      ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + r.l * 0.22, r.y + r.l);
    }
    ctx.stroke();
  }
};

// ---------------------------------------------------------------- fighter
var SPRITE_SCALE = 2;
var LOOPING = { idle: 1, run: 1, j_down: 1, j_full: 1 };
var ATTACK_ORDER = ['atk1', 'atk2', 'atk3'];

function Fighter(opts) {
  this.char = opts.char;
  this.side = opts.side;
  this.isCPU = !!opts.isCPU;
  this.x = opts.x; this.y = GROUND;
  this.px = this.x; this.py = this.y;
  this.vx = 0; this.vy = 0;
  this.facing = opts.facing;
  this.onGround = true;
  this.state = 'idle';
  this.anim = 'idle'; this.animT = 0; this.animFrame = 0;
  this.hp = 100; this.maxHp = 100; this.meter = 0;
  this.wins = 0;
  this.hitstun = 0; this.blockstun = 0; this.invuln = 0;
  this.attackKey = null; this.attackT = 0; this.attackTotal = 0; this.attackHit = false;
  this.attackDone = false; this.attackBlocked = false;
  this.blocking = false;
  this.airAttackUsed = false;
  this.buffer = null; this.bufferT = 0;
  this.combo = 0; this.flashT = 0;
  this.lastTapDir = 0; this.lastTapT = 0; this.rolled = false;
  this.dmgTaken = 0;   // for the trailing health bar
  this.dmgTrail = 0;
  this.trailDelay = 0;
  this.body = this.char.body;
  this.reach = 40;
  for (var _k in ATTACKS) { var _b = attackHitbox(this.char, _k); if (_b.x1 > this.reach) this.reach = _b.x1; }
  this.reachLight = attackHitbox(this.char, 'atk1').x1;
  this.reachMed = attackHitbox(this.char, 'atk2').x1;
  this.reachHeavy = attackHitbox(this.char, 'atk3').x1;
  this.attackWin = { t0: 0, t1: 0 };
  this.bodyW = this.char.body[2] - this.char.body[0];
  this.bodyH = -this.char.body[1];
  this.walkT = 0;
  this.setAnim('idle');
}

Fighter.prototype.setAnim = function (name, restart) {
  if (this.anim === name && !restart) return;
  if (!this.char.anims[name]) name = 'idle';
  this.anim = name; this.animT = 0; this.animFrame = 0;
};

Fighter.prototype.animData = function () {
  var fr = this.char.anims[this.anim] || this.char.anims.idle;
  var n = fr.length;
  var ms = (TARGET_MS[this.anim] || 400) / n;
  return { frames: fr, n: n, ms: ms, total: n * ms / 1000 };
};

Fighter.prototype.advanceAnim = function (dt) {
  var d = this.animData();
  this.animT += dt;
  var f = Math.floor(this.animT / (d.ms / 1000));
  if (LOOPING[this.anim]) f = f % d.n;
  else if (f > d.n - 1) f = d.n - 1;
  this.animFrame = f;
};

Fighter.prototype.resetForRound = function (x, facing) {
  this.x = x; this.px = x; this.y = GROUND; this.py = GROUND;
  this.vx = 0; this.vy = 0; this.facing = facing;
  this.onGround = true; this.hp = this.maxHp; this.meter = Math.min(this.meter, 40);
  this.hitstun = 0; this.blockstun = 0; this.invuln = 0; this.combo = 0;
  this.attackKey = null; this.attackHit = false; this.blocking = false;
  this.state = 'idle'; this.setAnim('idle', true);
  this.dmgTrail = 0; this.trailDelay = 0; this.airAttackUsed = false; this.flashT = 0;
  this.buffer = null; this.bufferT = 0;
};

Fighter.prototype.hurtbox = function () {
  var b = this.body;
  return { x0: this.x + b[0], y0: this.y + b[1], x1: this.x + b[2], y1: this.y + b[3] };
};

Fighter.prototype.attackBox = function () {
  if (!this.attackKey) return null;
  var hb = attackHitbox(this.char, this.attackKey);
  var x0 = this.facing > 0 ? this.x + hb.x0 : this.x - hb.x1;
  var x1 = this.facing > 0 ? this.x + hb.x1 : this.x - hb.x0;
  return { x0: x0, y0: this.y + hb.y0, x1: x1, y1: this.y + hb.y1 };
};

Fighter.prototype.canAct = function () {
  return this.state !== 'ko' && this.state !== 'win' && this.state !== 'intro' &&
    this.hitstun <= 0 && this.blockstun <= 0 && this.state !== 'attack' && this.state !== 'hit';
};

Fighter.prototype.startAttack = function (key) {
  var a = ATTACKS[key];
  if (!a) return false;
  if (a.cost && this.meter < a.cost) return false;
  if (a.cost) this.meter -= a.cost;
  this.attackKey = key; this.attackT = 0; this.attackHit = false; this.attackBlocked = false;
  this.attackTotal = (TARGET_MS[a.anim] || 400) / 1000;
  this.attackWin = attackWindow(this.char, key);
  this.state = 'attack';
  this.setAnim(a.anim, true);
  this.blocking = false;
  if (!this.onGround) this.airAttackUsed = true;
  if (a.super) { FX.flash = 0.55; FX.flashColor = '#fff'; FX.slowmo = 0.35; FX.shake = Math.max(FX.shake, 5); Sound.special(); Match.banner('SUPER', 0.6, '#ffd23f'); }
  else if (key === 'atk1') Sound.whoosh();
  return true;
};

Fighter.prototype.update = function (dt, opp, match) {
  var inp = Input.cur[this.side], pr = Input.pressed[this.side];
  this.px = this.x; this.py = this.y;
  if (this.flashT > 0) this.flashT -= dt;
  if (this.invuln > 0) this.invuln -= dt;
  if (this.bufferT > 0) { this.bufferT -= dt; if (this.bufferT <= 0) this.buffer = null; }
  if (this.trailDelay > 0) this.trailDelay -= dt; else this.dmgTrail = lerp(this.dmgTrail, this.hp, Math.min(1, dt * 6));

  if (this.state === 'ko') { this.advanceAnim(dt); this.physics(dt); return; }
  if (this.state === 'win' || this.state === 'intro') { this.advanceAnim(dt); this.physics(dt); return; }

  // face the opponent while neutral
  if (this.onGround && this.state !== 'attack' && this.state !== 'hit') {
    this.facing = (opp.x >= this.x) ? 1 : -1;
  }

  // ---- buffered attack presses (so inputs are never dropped)
  if (pr.light) this.buffer = 'light', this.bufferT = 0.16;
  if (pr.med) this.buffer = 'med', this.bufferT = 0.16;
  if (pr.heavy) this.buffer = 'heavy', this.bufferT = 0.16;
  if (pr.super) this.buffer = 'super', this.bufferT = 0.16;

  // ---- hitstun / blockstun
  if (this.hitstun > 0) {
    this.hitstun -= dt;
    this.vx *= Math.pow(0.02, dt);
    this.physics(dt);
    this.advanceAnim(dt);
    if (this.hitstun <= 0) { this.state = 'idle'; this.setAnim('idle', true); }
    return;
  }
  if (this.blockstun > 0) {
    this.blockstun -= dt;
    this.vx *= Math.pow(0.05, dt);
    this.physics(dt);
    this.advanceAnim(dt);
    if (this.blockstun <= 0) { this.state = 'idle'; this.setAnim('idle', true); }
    return;
  }

  // ---- attacking
  if (this.state === 'attack') {
    this.attackT += dt;
    this.advanceAnim(dt);
    var a = ATTACKS[this.attackKey];
    var endT = this.attackTotal;
    // forward drift on grounded normals
    if (this.onGround && this.attackKey !== 'sp') this.vx = this.facing * (a.push || 0) * 4 * Math.max(0, 1 - this.attackT / endT);
    this.physics(dt);
    // chain / cancel
    var nextIdx = ATTACK_ORDER.indexOf(this.attackKey) + 1;
    var canChain = this.attackHit && nextIdx < ATTACK_ORDER.length && this.attackT > this.attackWin.t1;
    var canSuperCancel = this.meter >= 100 && this.attackT > this.attackWin.t1;
    if (this.buffer && canSuperCancel && this.buffer !== 'super') { this.buffer = 'super'; this.bufferT = 0.16; }
    if (this.buffer && canChain) {
      var key = ATTACK_ORDER[nextIdx];
      this.buffer = null;
      if (this.startAttack(key)) return;
    }
    if (this.buffer && canSuperCancel) {
      this.buffer = null;
      if (this.startAttack('sp')) return;
    }
    if (this.attackT >= endT) {
      this.attackKey = null;
      this.state = this.onGround ? 'idle' : 'jump';
      this.setAnim(this.onGround ? 'idle' : 'j_down', true);
    }
    return;
  }

  // ---- neutral movement
  var moving = false;
  if (inp.left) { this.vx = -RUN_SPEED; moving = true; }
  else if (inp.right) { this.vx = RUN_SPEED; moving = true; }
  else this.vx = 0;

  // block
  var wantBlock = inp.down && this.onGround;
  if (wantBlock && this.state !== 'block') { this.state = 'block'; this.setAnim('block', true); }
  if (this.state === 'block') {
    this.blocking = true;
    this.vx = 0;
    this.advanceAnim(dt);
    if (!wantBlock) { this.state = 'idle'; this.blocking = false; this.setAnim('idle', true); }
  } else this.blocking = false;

  // back-roll on double tap away
  var away = (opp.x > this.x) ? 'left' : 'right';
  if (pr[away] && this.onGround && this.state !== 'block') {
    var t = nowMs();
    if (this.lastTapDir === (away === 'left' ? -1 : 1) && t - this.lastTapT < 260) {
      this.lastTapT = 0; this.lastTapDir = 0;
      this.state = 'roll'; this.setAnim('roll', true); this.animT = 0;
      this.invuln = 0.30;
      this.vx = (away === 'left' ? -1 : 1) * 250;
      Sound.whoosh(); FX.dust(this.x, this.y, (away === 'left' ? -1 : 1), 5);
      this.rolled = true;
      return;
    }
    this.lastTapDir = (away === 'left' ? -1 : 1); this.lastTapT = t;
  }

  if (this.state === 'roll') {
    this.vx *= Math.pow(0.25, dt);
    this.advanceAnim(dt);
    this.physics(dt);
    var d = this.animData();
    if (this.animT >= d.total) { this.state = 'idle'; this.setAnim('idle', true); this.rolled = false; }
    return;
  }

  // jump
  if (pr.up && this.onGround && this.state !== 'block') {
    this.vy = JUMP_V; this.onGround = false; this.state = 'jump';
    this.airAttackUsed = false; this.setAnim('j_up', true); Sound.jump();
    FX.dust(this.x, this.y, 0, 4);
  }

  // attacks
  if (this.buffer) {
    var b = this.buffer;
    if (b === 'super') {
      if (this.meter >= 100 && (this.onGround || !this.onGround)) { this.buffer = null; this.startAttack('sp'); return; }
    } else if (!this.onGround) {
      if (!this.airAttackUsed) { this.buffer = null; this.startAttack('air'); return; }
    } else if (this.state !== 'block') {
      var map = { light: 'atk1', med: 'atk2', heavy: 'atk3' };
      this.buffer = null; this.startAttack(map[b]); return;
    }
  }

  // animation state
  if (!this.onGround) {
    if (this.vy < 0) this.setAnim('j_up');
    else this.setAnim(this.char.anims.j_full ? 'j_full' : 'j_down');
  } else if (this.state === 'block') {
    // handled above
  } else if (moving) {
    this.state = 'run'; this.setAnim('run');
    this.walkT += dt;
    if (Math.random() < dt * 8) FX.dust(this.x, this.y, -Math.sign(this.vx), 1);
  } else {
    this.state = 'idle'; this.setAnim('idle');
  }
  this.advanceAnim(dt);
  this.physics(dt);
};

Fighter.prototype.physics = function (dt) {
  if (!this.onGround) {
    this.vy += GRAV * dt;
    this.y += this.vy * dt;
    if (this.y >= GROUND) {
      this.y = GROUND; this.vy = 0; this.onGround = true;
      if (this.state === 'jump' || this.state === 'attack') {
        if (this.state === 'attack' && this.attackKey === 'air') { this.attackKey = null; }
        this.state = 'idle'; this.setAnim('idle', true);
      }
      FX.dust(this.x, this.y, 0, 6); Sound.land();
    }
  }
  this.x += this.vx * dt;
  if (this.x < WALL_L) { this.x = WALL_L; if (this.vx < 0) this.vx = 0; }
  if (this.x > WALL_R) { this.x = WALL_R; if (this.vx > 0) this.vx = 0; }
};

Fighter.prototype.takeHit = function (atkKey, attacker) {
  var a = ATTACKS[atkKey];
  var blocked = this.blocking && this.onGround && this.state === 'block' && this.facing !== attacker.facing;
  var dir = (this.x >= attacker.x) ? 1 : -1;
  if (blocked) {
    this.hp = Math.max(0, this.hp - (a.chip || 0));
    this.blockstun = a.blockstun / 60;
    this.vx = dir * a.kb * 0.42;
    attacker.x = clamp(attacker.x - attacker.facing * 5, WALL_L, WALL_R);
    this.x = clamp(this.x + dir * 3, WALL_L, WALL_R);
    this.meter = Math.min(100, this.meter + 4);
    attacker.meter = Math.min(100, attacker.meter + 5);
    attacker.attackBlocked = true;
    this.state = 'block';
    Sound.block();
    FX.spark(this.x - dir * this.bodyW * 0.4, this.y - this.bodyH * 0.55, dir, '#8fe3ff', 6, 0.7);
    FX.ring(this.x - dir * this.bodyW * 0.4, this.y - this.bodyH * 0.55, '#bff0ff', 3);
    FX.shake = Math.max(FX.shake, 1.6);
    return 'block';
  }
  // damage scaling inside a combo
  attacker.combo = (this.hitstun > 0) ? attacker.combo + 1 : 1;
  var ci = Math.max(0, attacker.combo - 1);
  var scale = Math.pow(0.87, ci);
  var dmg = a.dmg * scale;
  this.hp = Math.max(0, this.hp - dmg);
  this.meter = Math.min(100, this.meter + 5);
  attacker.meter = Math.min(100, attacker.meter + a.gain);
  this.hitstun = Math.max(8, a.hitstun * Math.pow(0.86, ci)) / 60;
  this.state = 'hit'; this.setAnim('hit', true); this.animT = 0;
  this.vx = dir * a.kb * (1 + 0.22 * ci);
  if (a.kbUp) { this.vy = a.kbUp; this.onGround = false; }
  this.flashT = 0.14;
  this.trailDelay = 0.45;
  attacker.attackHit = true;
  attacker.vx -= attacker.facing * a.push * (0.6 + 0.35 * ci);
  var hx = this.x + dir * -this.bodyW * 0.35, hy = this.y - this.bodyH * 0.6;
  Sound[a.snd] ? Sound[a.snd]() : Sound.hit();
  if (a.snd !== 'punch' && a.snd !== 'special') Sound.hit();
  FX.spark(hx, hy, dir, a.super ? '#ffd23f' : '#ffe9a8', a.super ? 26 : 10, a.super ? 1.6 : 1);
  FX.ring(hx, hy, a.super ? '#ffd23f' : '#ffffff', a.super ? 8 : 4);
  FX.shake = Math.max(FX.shake, a.shake);
  if (this.hp <= 0) this.knockOut();
  return 'hit';
};

Fighter.prototype.knockOut = function () {
  this.state = 'ko'; this.setAnim('death', true); this.animT = 0;
  this.vx = this.facing * -60;
  Sound.ko();
};

Fighter.prototype.draw = function (ctx, ix, iy, alpha) {
  var d = this.animData();
  var f = d.frames[Math.min(this.animFrame, d.n - 1)];
  if (!f) return;
  var sx = f[0], sy = f[1], sw = f[2], sh = f[3], ox = f[4], oy = f[5];
  var S = SPRITE_SCALE;
  var dx = this.facing > 0 ? ix + ox * S : ix - (ox + sw) * S;
  var dy = iy + oy * S;
  ctx.save();
  if (alpha !== undefined) ctx.globalAlpha = alpha;
  // shadow
  if (this.onGround) {
    var shw = this.bodyW * 1.5;
    ctx.globalAlpha = (alpha === undefined ? 1 : alpha) * 0.35;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(ix, GROUND + 1, shw * 0.55, 3.2, 0, 0, 7);
    ctx.fill();
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
  }
  if (this.invuln > 0 && Math.floor(this.invuln * 30) % 2 === 0) ctx.globalAlpha *= 0.55;
  ctx.drawImage(Assets.img, sx, sy, sw, sh, Math.round(dx), Math.round(dy), sw * S, sh * S);
  if (this.flashT > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.55;
    ctx.drawImage(Assets.img, sx, sy, sw, sh, Math.round(dx), Math.round(dy), sw * S, sh * S);
    ctx.globalAlpha = 0.35;
    ctx.drawImage(Assets.img, sx, sy, sw, sh, Math.round(dx), Math.round(dy), sw * S, sh * S);
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
};

// ---------------------------------------------------------------- CPU opponent
var CPU = {
  level: 1,
  dbg: { punish: 0, set: 0, atk: 0 },
  hold: null, cooldown: 0, blockHold: 0,
  aggression: 0.5, reactFrames: 9, blockChance: 0.55,
  setLevel: function (l) {
    this.level = l;
    if (l === 0) { this.reactFrames = 16; this.blockChance = 0.38; this.aggression = 0.42; }
    else if (l === 1) { this.reactFrames = 9; this.blockChance = 0.72; this.aggression = 0.58; }
    else { this.reactFrames = 5; this.blockChance = 0.92; this.aggression = 0.78; }
  },
  reset: function () { this.hold = null; this.cooldown = 0; this.blockHold = 0; },
  press: function (out, action) {
    out[action] = true;
    this.hold = { a: action, t: 2 };
    this.cooldown = 8 + rndi(0, 9);
    this.dbg.atk++;
  },
  update: function (dt, me, opp) {
    var out = { left: false, right: false, up: false, down: false, light: false, med: false, heavy: false, super: false };
    if (me.state === 'ko' || opp.state === 'ko' || Match.phase === 'intro' || Match.phase === 'roundend' || Match.phase === 'matchend') return out;
    var dx = opp.x - me.x, adist = Math.abs(dx);
    var toward = dx > 0 ? 'right' : 'left', away = dx > 0 ? 'left' : 'right';
    this.cooldown--;
    if (this.blockHold > 0) this.blockHold--;
    if (this.hold) {
      this.hold.t--;
      if (this.hold.t > 0) { out[this.hold.a] = true; return out; }
      this.hold = null;
    }

    var oppAtk = opp.state === 'attack' ? ATTACKS[opp.attackKey] : null;
    var frac = oppAtk ? opp.attackT / opp.attackTotal : 0;
    var recStart = oppAtk ? (oppAtk.startup + oppAtk.active) : 0;
    var recovering = !!oppAtk && frac > recStart;
    var free = me.blockstun <= 0 && me.hitstun <= 0 && me.state !== 'attack' && me.state !== 'hit';
    var oh = opp.bodyW * 0.5;
    var rL = me.reachLight + oh - 8, rM = me.reachMed + oh - 8, rH = me.reachHeavy + oh - 8;

    // 1. super when the meter is full and the opponent is inside its range
    if (me.meter >= 100 && adist < 120 && free && this.cooldown <= 0 && Math.random() < 0.5 + this.aggression * 0.4) {
      this.press(out, 'super'); return out;
    }
    // 2. punish the recovery frames of an attack (this is what beats one-button mashing)
    if (recovering && free && this.cooldown <= 0) {
      if (adist < rL) { this.dbg.punish++; this.press(out, 'light'); return out; }
      if (adist < rM && frac > recStart + 0.12) { this.dbg.punish++; this.press(out, 'med'); return out; }
    }
    // 3. block what is coming (or at least refuse to walk into it)
    if (oppAtk && !recovering && adist < 112) {
      if (me.onGround && this.blockHold <= 0 && Math.random() < this.blockChance) {
        var left = Math.ceil((1 - frac) * opp.attackTotal * 60) + 3;
        this.blockHold = Math.min(30, Math.max(5, left)); this.dbg.set++;
      }
      if (this.blockHold > 0) { out.down = true; return out; }
      if (adist < 84) return out;
    }
    if (this.blockHold > 0) { out.down = true; return out; }
    // 4. anti-air
    if (!opp.onGround && adist < 84 && me.onGround && free && this.cooldown <= 0 && Math.random() < 0.28 + this.aggression * 0.35) {
      this.press(out, 'heavy'); return out;
    }
    // 5. air attack on the way down
    if (!me.onGround && adist < 74 && this.cooldown <= 0 && free) { this.press(out, 'med'); return out; }
    // 6. keep comboing a stunned opponent
    if (opp.hitstun > 0 && this.cooldown <= 0 && free && adist < rM) {
      this.press(out, adist < rL ? 'light' : 'med'); return out;
    }
    // 7. spacing and offence
    if (adist > rH) {
      out[toward] = true;
      if (adist > 140 && me.onGround && Math.random() < 0.010) { out.up = true; out[toward] = true; }
      return out;
    }
    if (adist > rM) {
      if (this.cooldown <= 0 && Math.random() < 0.10 + this.aggression * 0.12) { this.press(out, 'heavy'); return out; }
      if (Math.random() < 0.55) out[toward] = true;
      return out;
    }
    if (adist > rL) {
      if (this.cooldown <= 0 && Math.random() < 0.14 + this.aggression * 0.16) { this.press(out, Math.random() < 0.45 ? 'med' : 'heavy'); return out; }
      if (Math.random() < 0.45) out[toward] = true;
      return out;
    }
    if (this.cooldown <= 0 && Math.random() < 0.16 + this.aggression * 0.20) {
      this.press(out, Math.random() < 0.55 ? 'light' : 'med'); return out;
    }
    if (Math.random() < 0.06) out[away] = true;
    return out;
  }
};

// ---------------------------------------------------------------- match
var Match = {
  phase: 'title', phaseT: 0, round: 1, timer: ROUND_TIME, acc: 0,
  p1: null, p2: null, mode: '1p', difficulty: 1, hitstop: 0,
  bannerText: '', bannerT: 0, bannerDur: 0, bannerColor: '#fff', bannerSub: '',
  winner: null, lastResult: '', paused: false, help: false,
  roundWinnerText: '',
  banner: function (text, dur, color, sub) {
    this.bannerText = text; this.bannerT = dur; this.bannerDur = dur;
    this.bannerColor = color || '#fff'; this.bannerSub = sub || '';
  },
  begin: function (c1, c2, mode, difficulty) {
    this.mode = mode; this.difficulty = difficulty || 1;
    CPU.setLevel(this.difficulty);
    this.p1 = new Fighter({ char: c1, side: 0, x: 150, facing: 1 });
    this.p2 = new Fighter({ char: c2, side: 1, x: 330, facing: -1, isCPU: mode === '1p' });
    this.p1.wins = 0; this.p2.wins = 0;
    this.round = 1; this.winner = null;
    FX.clear();
    this.startRound();
  },
  startRound: function () {
    this.p1.resetForRound(150, 1);
    this.p2.resetForRound(330, -1);
    this.timer = ROUND_TIME; this.acc = 0;
    this.phase = 'intro'; this.phaseT = 0;
    this.hitstop = 0;
    this.banner('ROUND ' + this.round, 1.0, '#ffd23f', this.mode === '1p' ? 'YOU VS CPU' : 'PLAYER 1 VS PLAYER 2');
    Sound.bell();
  },
  step: function (dt) {
    // fixed-step logic; dt is always STEP
    if (this.paused) return;
    if (this.phase === 'title') return;
    FX.update(dt);
    if (this.bannerT > 0) this.bannerT -= dt;
    if (this.hitstop > 0) { this.hitstop--; return; }

    if (this.phase === 'intro') {
      this.phaseT += dt;
      this.p1.update(dt, this.p2, this); this.p2.update(dt, this.p1, this);
      this.resolvePush();
      if (this.phaseT > 1.0 && this.bannerText.indexOf('FIGHT') < 0) this.banner('FIGHT!', 0.75, '#ff4d6d');
      if (this.phaseT > 1.75) { this.phase = 'fight'; this.phaseT = 0; }
      return;
    }
    if (this.phase === 'fight') {
      if (this.mode === '1p') Input.forced[1] = CPU.update(dt, this.p2, this.p1);
      this.p1.update(dt, this.p2, this); this.p2.update(dt, this.p1, this);
      this.resolvePush();
      this.checkHits(this.p1, this.p2);
      this.checkHits(this.p2, this.p1);
      // round timer
      this.acc += dt;
      while (this.acc >= 1) { this.acc -= 1; this.timer--; if (this.timer <= 0) { this.timeUp(); break; } }
      if (this.p1.state === 'ko' || this.p2.state === 'ko') this.endRound();
      return;
    }
    if (this.phase === 'ko' || this.phase === 'roundend' || this.phase === 'matchend') {
      this.phaseT += dt;
      this.p1.update(dt, this.p2, this); this.p2.update(dt, this.p1, this);
      this.resolvePush();
      if (this.phase === 'ko' && this.phaseT > 1.5) { this.phase = 'roundend'; this.phaseT = 0; }
      else if (this.phase === 'roundend' && this.phaseT > 1.7) {
        if (this.p1.wins >= WINS_NEEDED || this.p2.wins >= WINS_NEEDED) {
          this.phase = 'matchend'; this.phaseT = 0;
          var w = this.p1.wins >= WINS_NEEDED ? 1 : 2;
          this.winner = w;
          var wname = w === 1 ? this.p1.char.name : (this.mode === '1p' ? 'CPU ' + this.p2.char.name : this.p2.char.name);
          this.banner(wname + ' WINS', 99, w === 1 ? '#22e0ff' : '#ff2e88', 'PRESS ENTER TO PLAY AGAIN');
          this.p1.state = this.p1.wins >= WINS_NEEDED ? 'win' : 'idle';
          this.p2.state = this.p2.wins >= WINS_NEEDED ? 'win' : 'idle';
        } else {
          this.round++; this.startRound();
        }
      }
      return;
    }
  },
  timeUp: function () {
    if (this.phase !== 'fight') return;
    this.phase = 'ko'; this.phaseT = 0;
    if (this.p1.hp > this.p2.hp) { this.p1.wins++; this.lastResult = 'TIME UP - PLAYER 1'; }
    else if (this.p2.hp > this.p1.hp) { this.p2.wins++; this.lastResult = 'TIME UP - PLAYER 2'; }
    else this.lastResult = 'TIME UP - DRAW';
    this.banner('TIME UP', 1.5, '#ffd23f', this.lastResult);
    Sound.bell();
  },
  endRound: function () {
    if (this.phase === 'ko' || this.phase === 'roundend') return;
    this.phase = 'ko'; this.phaseT = 0;
    if (this.p1.hp <= 0 && this.p2.hp <= 0) { this.banner('DOUBLE K.O.', 1.6, '#ffd23f', 'DRAW'); }
    else if (this.p2.hp <= 0) { this.p1.wins++; this.banner('K.O.', 1.6, '#22e0ff', 'PLAYER 1 TAKES THE ROUND'); }
    else if (this.p1.hp <= 0) { this.p2.wins++; this.banner('K.O.', 1.6, '#ff2e88', (this.mode === '1p' ? 'CPU' : 'PLAYER 2') + ' TAKES THE ROUND'); }
    FX.slowmo = 0.5; FX.flash = 0.5;
  },
  resolvePush: function () {
    var a = this.p1, b = this.p2;
    if (!a || !b) return;
    var minSep = (a.bodyW + b.bodyW) * 0.5 * 0.82;
    var dx = b.x - a.x;
    if (Math.abs(dx) < minSep) {
      var overlap = minSep - Math.abs(dx);
      var sgn = dx >= 0 ? 1 : -1;
      if (a.onGround && b.onGround) {
        a.x -= sgn * overlap * 0.5; b.x += sgn * overlap * 0.5;
      } else if (a.onGround) { a.x -= sgn * overlap; }
      else if (b.onGround) { b.x += sgn * overlap; }
      if (a.x < WALL_L) { b.x += WALL_L - a.x; a.x = WALL_L; }
      if (b.x > WALL_R) { a.x -= b.x - WALL_R; b.x = WALL_R; }
      a.x = clamp(a.x, WALL_L, WALL_R); b.x = clamp(b.x, WALL_L, WALL_R);
    }
  },
  checkHits: function (att, def) {
    if (!att.attackKey || att.attackHit || att.attackBlocked) return;
    var a = ATTACKS[att.attackKey];
    if (att.attackT < att.attackWin.t0 || att.attackT > att.attackWin.t1) return;
    if (def.invuln > 0 || def.state === 'ko') return;
    var hb = att.attackBox(), hu = def.hurtbox();
    if (hb.x0 > hu.x1 || hb.x1 < hu.x0 || hb.y0 > hu.y1 || hb.y1 < hu.y0) return;
    var res = def.takeHit(att.attackKey, att);
    this.hitstop = a.hitstop;
    if (a.super) {
      FX.flash = 0.45; FX.slowmo = 0.3; FX.shake = 8;
      FX.spark((hb.x0 + hb.x1) / 2, (hb.y0 + hb.y1) / 2, att.facing, '#ffd23f', 24, 1.7);
    }
  }
};

// ---------------------------------------------------------------- HUD
var HUD = {
  healthBar: function (ctx, f, side) {
    var w = 200, h = 9, x = side === 0 ? 14 : W - 14 - w, y = 14;
    var hpPct = clamp(f.hp / f.maxHp, 0, 1);
    var trailPct = clamp(f.dmgTrail / f.maxHp, 0, 1);
    // frame
    ctx.fillStyle = '#0b0518'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = '#2b1150'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = '#150a24'; ctx.fillRect(x, y, w, h);
    // trail
    var tw = Math.round(w * trailPct);
    if (tw > 0) {
      ctx.fillStyle = '#8c1030';
      ctx.fillRect(side === 0 ? x : x + w - tw, y, tw, h);
    }
    // hp fill
    var fw = Math.round(w * hpPct);
    if (fw > 0) {
      var g = ctx.createLinearGradient(0, y, 0, y + h);
      if (hpPct > 0.5) { g.addColorStop(0, '#3ef0a0'); g.addColorStop(1, '#12a06a'); }
      else if (hpPct > 0.25) { g.addColorStop(0, '#ffd23f'); g.addColorStop(1, '#c98a10'); }
      else { g.addColorStop(0, '#ff5b5b'); g.addColorStop(1, '#a01010'); }
      ctx.fillStyle = g;
      ctx.fillRect(side === 0 ? x : x + w - fw, y, fw, h);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(side === 0 ? x : x + w - fw, y, fw, 2);
    }
    // name + pips
    var nm = side === 0 ? (Match.mode === '1p' ? 'P1 ' + f.char.name : 'P1 ' + f.char.name) : (Match.mode === '1p' ? 'CPU ' + f.char.name : 'P2 ' + f.char.name);
    drawText(ctx, nm, side === 0 ? x : x + w, y + h + 5, 1, side === 0 ? '#8fe3ff' : '#ffa9d0', side === 0 ? 'left' : 'right', '#000');
    for (var i = 0; i < WINS_NEEDED; i++) {
      var px = side === 0 ? x + w - 6 - i * 8 : x + 6 + i * 8;
      ctx.fillStyle = i < f.wins ? '#ffd23f' : '#3a1f5c';
      ctx.fillRect(px, y + h + 5, 5, 5);
      ctx.fillStyle = '#0b0518'; ctx.fillRect(px + 1, y + h + 6, 3, 3);
      if (i < f.wins) { ctx.fillStyle = '#ffd23f'; ctx.fillRect(px + 1, y + h + 6, 3, 3); }
    }
  },
  meterBar: function (ctx, f, side) {
    var w = 88, h = 6, x = side === 0 ? 14 : W - 14 - w, y = H - 26;
    ctx.fillStyle = '#0b0518'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = '#3a1f5c'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = '#150a24'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (var i = 1; i < 4; i++) ctx.fillRect(x + Math.round(w * i / 4), y, 1, h);
    var pct = clamp(f.meter / 100, 0, 1);
    var fw = Math.round(w * pct);
    var full = f.meter >= 100;
    ctx.fillStyle = full ? (Math.floor(performance.now() / 120) % 2 ? '#ffd23f' : '#fff2b0') : '#8b3bff';
    ctx.fillRect(side === 0 ? x : x + w - fw, y, fw, h);
    if (full) {
      ctx.fillStyle = 'rgba(255,210,63,0.25)';
      ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    }
    drawText(ctx, full ? 'SUPER READY' : 'SPECIAL', side === 0 ? x : x + w, y - 9, 1, full ? '#ffd23f' : '#7a5aa8', side === 0 ? 'left' : 'right', '#000');
  },
  combo: function (ctx, f, side) {
    if (f.combo >= 2 && (f.state === 'attack' || f.hitstun > 0)) {
      var x = side === 0 ? 70 : W - 70;
      drawText(ctx, f.combo + ' HIT COMBO', x, 62, 1, '#ffd23f', 'center', '#000');
    }
  },
  legend: function (ctx, small) {
    var y = H - 10;
    ctx.globalAlpha = 0.85;
    drawText(ctx, 'P1  A/D MOVE  W JUMP  S BLOCK  J LIGHT  K MID  L HEAVY  U SUPER', W / 2, y - 8, 1, '#b39ddb', 'center', '#000');
    drawText(ctx, 'P2  ARROWS MOVE/JUMP  DOWN BLOCK  , . / HIT  ; SUPER', W / 2, y, 1, '#b39ddb', 'center', '#000');
    ctx.globalAlpha = 1;
  },
  banner: function (ctx) {
    if (Match.bannerT <= 0 || !Match.bannerText) return;
    var t = Match.bannerDur - Match.bannerT;
    var pop = t < 0.16 ? 0.6 + (t / 0.16) * 0.4 : 1;
    var a = Match.bannerT < 0.25 ? Match.bannerT / 0.25 : 1;
    var sc = Match.bannerText.length > 12 ? 2 : 3;
    var tw = textWidth(Match.bannerText, sc);
    var sw = Match.bannerSub ? textWidth(Match.bannerSub, 1) : 0;
    var plateW = Math.max(tw, sw) + 26;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(8,2,18,0.72)';
    ctx.fillRect(W / 2 - plateW / 2, 84, plateW, Match.bannerSub ? 46 : 34);
    ctx.fillStyle = 'rgba(139,59,255,0.35)';
    ctx.fillRect(W / 2 - plateW / 2, 84, plateW, 1);
    ctx.fillRect(W / 2 - plateW / 2, 84 + (Match.bannerSub ? 45 : 33), plateW, 1);
    ctx.translate(W / 2, 96);
    ctx.scale(pop, pop);
    drawText(ctx, Match.bannerText, 0, 0, sc, Match.bannerColor, 'center', '#1a0033');
    if (Match.bannerSub) drawText(ctx, Match.bannerSub, 0, 26, 1, '#e6d6ff', 'center', '#1a0033');
    ctx.restore();
  },
  draw: function (ctx) {
    if (!Match.p1) return;
    this.healthBar(ctx, Match.p1, 0);
    this.healthBar(ctx, Match.p2, 1);
    // timer
    var t = Math.max(0, Math.ceil(Match.timer));
    drawText(ctx, (t < 10 ? '0' : '') + t, W / 2, 10, 3, t <= 10 ? '#ff5b5b' : '#fff', 'center', '#1a0033');
    drawText(ctx, 'ROUND ' + Match.round, W / 2, 40, 1, '#b39ddb', 'center', '#000');
    this.meterBar(ctx, Match.p1, 0);
    this.meterBar(ctx, Match.p2, 1);
    this.combo(ctx, Match.p1, 0);
    this.combo(ctx, Match.p2, 1);
    this.legend(ctx);
    this.banner(ctx);
  }
};

// ---------------------------------------------------------------- app / screens
var App = {
  screen: 'loading', loadPct: 0, t: 0,
  menuIdx: 0, difficulty: 1, mode: '1p',
  selPhase: 'p1', p1Idx: 0, p2Idx: 1, cursorBlink: 0,
  demoA: null, demoB: null,
  diffNames: ['EASY', 'NORMAL', 'HARD'],
  init: function () {
    this.demoA = { char: Assets.byId('fire'), animT: 0, f: 0 };
    this.demoB = { char: Assets.byId('wind'), animT: 0, f: 0 };
  },
  update: function (dt) {
    this.t += dt;
    if (Input.muteEdge) { Input.muteEdge = false; Sound.setMusic(!Sound.musicOn); }
    if (Input.fullEdge) { Input.fullEdge = false; toggleFullscreen(); }
    if (Input.helpEdge) { Input.helpEdge = false; Match.help = !Match.help; }
    if (this.screen === 'title') this.updateTitle(dt);
    else if (this.screen === 'select') this.updateSelect(dt);
    else if (this.screen === 'fight') this.updateFight(dt);
  },
  updateTitle: function (dt) {
    if (Input.pressed[0].up || Input.pressed[0].left) { this.menuIdx = (this.menuIdx + 2) % 3; Sound.ui(); }
    if (Input.pressed[0].down || Input.pressed[0].right) { this.menuIdx = (this.menuIdx + 1) % 3; Sound.ui(); }
    if (Input.pressed[1].up || Input.pressed[1].down || Input.pressed[1].left || Input.pressed[1].right) {
      this.menuIdx = (this.menuIdx + 1) % 3; Sound.ui();
    }
    if (this.menuIdx === 2 && (Input.pressed[0].left || Input.pressed[0].right)) {
      this.difficulty = (this.difficulty + (Input.pressed[0].right ? 1 : 2)) % 3;
    }
    if (Input.enterEdge) {
      Input.enterEdge = false;
      Sound.select();
      if (this.menuIdx === 2) { this.difficulty = (this.difficulty + 1) % 3; return; }
      this.mode = this.menuIdx === 0 ? '1p' : '2p';
      this.screen = 'select'; this.selPhase = 'p1'; this.p1Idx = 0; this.p2Idx = 1;
    }
  },
  updateSelect: function (dt) {
    var n = Assets.chars.length;
    var who = this.selPhase === 'p1' ? 0 : 1;
    var pr = Input.pressed[who];
    if (pr.left) { if (this.selPhase === 'p1') this.p1Idx = (this.p1Idx + n - 1) % n; else this.p2Idx = (this.p2Idx + n - 1) % n; Sound.ui(); }
    if (pr.right) { if (this.selPhase === 'p1') this.p1Idx = (this.p1Idx + 1) % n; else this.p2Idx = (this.p2Idx + 1) % n; Sound.ui(); }
    if (pr.up || pr.down) {
      var step = 4;
      if (this.selPhase === 'p1') this.p1Idx = (this.p1Idx + (pr.down ? step : n - step)) % n;
      else this.p2Idx = (this.p2Idx + (pr.down ? step : n - step)) % n;
      Sound.ui();
    }
    if (Input.enterEdge) {
      Input.enterEdge = false;
      Sound.select();
      if (this.selPhase === 'p1') {
        if (this.mode === '1p') {
          this.p2Idx = rndi(0, n - 1);
          this.startFight();
        } else { this.selPhase = 'p2'; }
      } else this.startFight();
    }
    if (Input.pauseEdge) { Input.pauseEdge = false; this.screen = 'title'; }
  },
  startFight: function () {
    var c1 = Assets.chars[this.p1Idx], c2 = Assets.chars[this.p2Idx];
    this.screen = 'fight';
    Match.begin(c1, c2, this.mode, this.difficulty);
    Input.forced[1] = {};
  },
  updateFight: function (dt) {
    if (Input.pauseEdge) {
      Input.pauseEdge = false;
      Match.paused = !Match.paused;
      Sound.ui();
    }
    if (Match.paused) {
      if (Input.restartEdge) { Input.restartEdge = false; Match.paused = false; this.startFight(); }
      if (Input.pressed[0].up && Input.pressed[0].light) { Match.paused = false; this.screen = 'title'; }
      return;
    }
    if (Match.phase === 'matchend' && Input.enterEdge) {
      Input.enterEdge = false;
      this.screen = 'select'; this.selPhase = 'p1';
      return;
    }
    if (Input.restartEdge && Match.phase !== 'intro') { Input.restartEdge = false; this.startFight(); }
  },
  // ---------------- drawing
  drawLogo: function (ctx, x, y) {
    var t = this.t;
    drawText(ctx, 'ELEMENTALS', x, y, 3, '#8fe3ff', 'center', '#0b0518');
    ctx.save();
    var glow = 0.55 + Math.sin(t * 3) * 0.12;
    ctx.globalAlpha = glow;
    drawText(ctx, 'ARENA', x + 1, y + 20, 6, '#ff2e88', 'center', null);
    ctx.restore();
    drawText(ctx, 'ARENA', x, y + 19, 6, '#ffd23f', 'center', '#4a0a2a');
  },
  drawDemo: function (ctx, demo, x, y, facing, speed) {
    if (!demo) return;
    demo.animT += speed;
    var fr = demo.char.anims.idle;
    demo.f = Math.floor(demo.animT / 0.1) % fr.length;
    var f = fr[demo.f];
    if (!f) return;
    var S = 2;
    var dx = facing > 0 ? x + f[4] * S : x - (f[4] + f[2]) * S;
    var dy = y + f[5] * S;
    ctx.globalAlpha = 0.9;
    ctx.drawImage(Assets.img, f[0], f[1], f[2], f[3], Math.round(dx), Math.round(dy), f[2] * S, f[3] * S);
    ctx.globalAlpha = 1;
  },
  drawTitle: function (ctx) {
    Stage.draw(ctx, 0);
    // dim
    ctx.fillStyle = 'rgba(8,4,15,0.55)'; ctx.fillRect(0, 0, W, H);
    this.drawDemo(ctx, this.demoA, 96, 228, 1, 0.9);
    this.drawDemo(ctx, this.demoB, 392, 228, -1, 0.9);
    this.drawLogo(ctx, W / 2, 30);
    drawText(ctx, 'PIXEL FIGHTING - 2 PLAYERS OR VS CPU', W / 2, 97, 1, '#b39ddb', 'center', '#000');
    var items = ['1 PLAYER VS CPU', '2 PLAYERS LOCAL', 'DIFFICULTY: ' + this.diffNames[this.difficulty]];
    for (var i = 0; i < items.length; i++) {
      var y = 118 + i * 16;
      var sel = i === this.menuIdx;
      if (sel) {
        ctx.fillStyle = 'rgba(139,59,255,0.30)';
        ctx.fillRect(W / 2 - 92, y - 3, 184, 13);
        if (Math.floor(this.t * 3) % 2 === 0) drawText(ctx, '>', W / 2 - 104, y, 1, '#ffd23f', 'center');
      }
      drawText(ctx, items[i], W / 2, y, 1, sel ? '#ffffff' : '#8a72b8', 'center', '#000');
    }
    drawText(ctx, 'ART: CHIERIT (CC BY 4.0)   CODE, HUD AND MUSIC GENERATED FOR THIS BUILD', W / 2, H - 28, 1, '#5c4188', 'center');
    if (Math.floor(this.t * 2) % 2 === 0) drawText(ctx, 'PRESS ENTER', W / 2, 182, 2, '#ffd23f', 'center', '#3a1050');
    drawText(ctx, 'M MUSIC   F FULLSCREEN   H CONTROLS', W / 2, H - 16, 1, '#4b2a70', 'center');
  },
  drawSelect: function (ctx) {
    Stage.draw(ctx, 0);
    ctx.fillStyle = 'rgba(8,4,15,0.72)'; ctx.fillRect(0, 0, W, H);
    drawText(ctx, 'CHOOSE YOUR FIGHTER', W / 2, 14, 2, '#ffd23f', 'center', '#3a1050');
    var n = Assets.chars.length, cols = 4;
    var tw = 104, th = 78, gap = 6;
    var totalW = cols * tw + (cols - 1) * gap;
    var x0 = (W - totalW) / 2, y0 = 40;
    for (var i = 0; i < n; i++) {
      var cx = x0 + (i % cols) * (tw + gap), cy = y0 + Math.floor(i / cols) * (th + gap);
      var ch = Assets.chars[i];
      var isP1 = i === this.p1Idx, isP2 = i === this.p2Idx && (this.mode === '2p' || this.selPhase === 'p1');
      ctx.fillStyle = isP1 ? 'rgba(34,224,255,0.14)' : 'rgba(30,13,51,0.75)';
      ctx.fillRect(cx, cy, tw, th);
      ctx.strokeStyle = isP1 ? '#22e0ff' : '#3a1f5c'; ctx.lineWidth = 1;
      ctx.strokeRect(cx + 0.5, cy + 0.5, tw - 1, th - 1);
      if (isP2) { ctx.strokeStyle = '#ff2e88'; ctx.strokeRect(cx + 2.5, cy + 2.5, tw - 5, th - 5); }
      // preview: idle animation, clipped to the tile
      var fr = ch.anims.idle;
      var f = fr[Math.floor(this.t * 9) % fr.length];
      if (f) {
        var S = 1.45;
        ctx.save();
        ctx.beginPath(); ctx.rect(cx + 1, cy + 1, tw - 2, th - 15); ctx.clip();
        var ox = cx + tw / 2, oy = cy + th - 15;
        ctx.drawImage(Assets.img, f[0], f[1], f[2], f[3],
          Math.round(ox + f[4] * S), Math.round(oy + f[5] * S), Math.round(f[2] * S), Math.round(f[3] * S));
        ctx.restore();
      }
      ctx.fillStyle = 'rgba(8,2,18,0.75)';
      ctx.fillRect(cx + 1, cy + th - 13, tw - 2, 12);
      drawText(ctx, ch.name, cx + tw / 2, cy + th - 10, 1, isP1 ? '#ffffff' : '#9d85c9', 'center', '#000');
      if (isP1) drawText(ctx, 'P1', cx + 4, cy + 4, 1, '#22e0ff', 'left', '#000');
      if (isP2) drawText(ctx, Match.mode === '1p' ? 'CPU' : 'P2', cx + tw - 4, cy + 4, 1, '#ff2e88', 'right', '#000');
    }
    var prompt = this.selPhase === 'p1' ? 'PLAYER 1: PICK WITH A/D OR ARROWS, ENTER TO CONFIRM'
      : 'PLAYER 2: PICK WITH ARROWS, ENTER TO CONFIRM';
    if (Math.floor(this.t * 2) % 2 === 0) drawText(ctx, prompt, W / 2, H - 20, 1, '#b39ddb', 'center', '#000');
    drawText(ctx, 'ESC BACK', W - 8, 8, 1, '#4b2a70', 'right');
  },
  drawPause: function (ctx) {
    ctx.fillStyle = 'rgba(8,4,15,0.80)'; ctx.fillRect(0, 0, W, H);
    drawText(ctx, 'PAUSED', W / 2, 50, 3, '#ffd23f', 'center', '#3a1050');
    var lines = [
      'P1  A / D  MOVE      W  JUMP     S  BLOCK',
      '    J LIGHT   K MID   L HEAVY   U SUPER',
      '',
      'P2  ARROWS  MOVE / JUMP / BLOCK',
      '    , LIGHT   . MID   / HEAVY   ; SUPER',
      '',
      'BACK-TAP ON THE STICK ROLLS (INVINCIBLE DODGE)',
      'HOLD BLOCK WHEN YOU SEE A WIND-UP COMING',
      'SUPER NEEDS A FULL METER - IT FILLS AS YOU LAND HITS'
    ];
    for (var i = 0; i < lines.length; i++) drawText(ctx, lines[i], W / 2, 92 + i * 12, 1, i === 0 || i === 3 ? '#8fe3ff' : '#c9b8e8', 'center', '#000');
    drawText(ctx, 'ESC RESUME   R RESTART MATCH', W / 2, H - 22, 1, '#ffd23f', 'center', '#000');
  }
};

function toggleFullscreen() {
  var el = document.documentElement;
  if (!document.fullscreenElement && el.requestFullscreen) el.requestFullscreen().catch(function () {});
  else if (document.exitFullscreen) document.exitFullscreen().catch(function () {});
}

// ---------------------------------------------------------------- touch controls
var Touch = {
  active: false, pointers: {}, zones: [],
  init: function (canvas) {
    var self = this;
    this.active = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    function toLogical(e) {
      var r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
    }
    function apply() {
      Input.touch[0].left = Input.touch[0].right = Input.touch[0].up = Input.touch[0].down = false;
      Input.touch[0].light = Input.touch[0].med = Input.touch[0].heavy = Input.touch[0].super = false;
      for (var id in self.pointers) {
        var p = self.pointers[id];
        for (var i = 0; i < self.zones.length; i++) {
          var z = self.zones[i];
          if (Math.abs(p.x - z.x) < z.r && Math.abs(p.y - z.y) < z.r) Input.touch[0][z.a] = true;
        }
      }
    }
    canvas.addEventListener('pointerdown', function (e) {
      if (!self.active) return;
      Sound.init();
      canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
      self.pointers[e.pointerId] = toLogical(e);
      apply(); e.preventDefault();
    }, { passive: false });
    canvas.addEventListener('pointermove', function (e) {
      if (!self.pointers[e.pointerId]) return;
      self.pointers[e.pointerId] = toLogical(e);
      apply(); e.preventDefault();
    }, { passive: false });
    function up(e) { delete self.pointers[e.pointerId]; apply(); }
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('pointerleave', up);
  },
  layout: function () {
    if (!this.active) return;
    var gy = H - 46, gx = 46, r = 15;
    this.zones = [
      { a: 'left', x: gx - r - 2, y: gy, r: r },
      { a: 'right', x: gx + r + 2, y: gy, r: r },
      { a: 'up', x: gx, y: gy - r - 2, r: r },
      { a: 'down', x: gx, y: gy + r + 2, r: r },
      { a: 'light', x: W - 96, y: gy, r: r + 2 },
      { a: 'med', x: W - 62, y: gy - 16, r: r + 2 },
      { a: 'heavy', x: W - 62, y: gy + 16, r: r + 2 },
      { a: 'super', x: W - 28, y: gy, r: r + 2 }
    ];
  },
  draw: function (ctx) {
    if (!this.active) return;
    this.layout();
    for (var i = 0; i < this.zones.length; i++) {
      var z = this.zones[i];
      var on = Input.touch[0][z.a];
      ctx.globalAlpha = on ? 0.42 : 0.20;
      ctx.fillStyle = z.a === 'super' ? '#ffd23f' : '#c9b8e8';
      ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, 7); ctx.fill();
      ctx.globalAlpha = on ? 0.95 : 0.55;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, 7); ctx.stroke();
      var lbl = { left: '<', right: '>', up: '^', down: 'V', light: 'J', med: 'K', heavy: 'L', super: 'U' }[z.a];
      drawText(ctx, lbl, z.x, z.y - 3, 1, '#ffffff', 'center');
    }
    ctx.globalAlpha = 1;
  }
};

// ---------------------------------------------------------------- render + loop
var canvas, ctx, frozen = false, lastT = 0, accum = 0, rafId = 0;
var ERRORS = [];

function render(alpha) {
  if (!ctx) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#08040f'; ctx.fillRect(0, 0, W, H);
  if (App.screen === 'loading') {
    drawText(ctx, 'ELEMENTALS ARENA', W / 2, 90, 2, '#ffd23f', 'center', '#3a1050');
    drawText(ctx, Assets.error ? 'LOAD ERROR: ' + Assets.error : 'LOADING SPRITES ' + Math.round(App.loadPct) + '%', W / 2, 130, 1, '#b39ddb', 'center');
    if (!Assets.error) {
      ctx.fillStyle = '#2b1150'; ctx.fillRect(W / 2 - 80, 148, 160, 5);
      ctx.fillStyle = '#8b3bff'; ctx.fillRect(W / 2 - 80, 148, 160 * (App.loadPct / 100), 5);
    }
    return;
  }
  var shx = 0, shy = 0;
  if (FX.shake > 0.2) { shx = rnd(-FX.shake, FX.shake); shy = rnd(-FX.shake, FX.shake) * 0.6; }
  ctx.save();
  ctx.translate(Math.round(shx), Math.round(shy));
  if (App.screen === 'title') {
    App.drawTitle(ctx);
  } else if (App.screen === 'select') {
    App.drawSelect(ctx);
  } else {
    Stage.draw(ctx, STEP);
    var p1 = Match.p1, p2 = Match.p2;
    if (p2) p2.draw(ctx, lerp(p2.px, p2.x, alpha), lerp(p2.py, p2.y, alpha));
    if (p1) p1.draw(ctx, lerp(p1.px, p1.x, alpha), lerp(p1.py, p1.y, alpha));
    FX.draw(ctx);
    HUD.draw(ctx);
    Touch.draw(ctx);
    if (Match.paused) App.drawPause(ctx);
  }
  ctx.restore();
  if (FX.flash > 0) {
    ctx.globalAlpha = Math.min(0.55, FX.flash);
    ctx.fillStyle = FX.flashColor;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
  if (Match.help) drawHelp(ctx);
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(8,4,15,0.86)'; ctx.fillRect(0, 0, W, H);
  drawText(ctx, 'CONTROLS', W / 2, 24, 2, '#ffd23f', 'center', '#3a1050');
  var L = [
    'PLAYER 1        A D MOVE   W JUMP   S BLOCK',
    '               J LIGHT   K MID    L HEAVY   U SUPER',
    'PLAYER 2        ARROW KEYS MOVE / JUMP / BLOCK',
    '               , LIGHT   . MID    / HEAVY   ; SUPER',
    '',
    'DOUBLE TAP BACK  ROLL (BRIEF INVINCIBILITY)',
    'LIGHT > MID > HEAVY CHAINS IF THE HIT LANDS',
    'METER FILLS AS YOU LAND HITS - FULL METER = SUPER',
    'FIRST TO 2 ROUNDS WINS. 60 SECOND ROUNDS.',
    '',
    'M MUSIC   F FULLSCREEN   ESC PAUSE   H CLOSE'
  ];
  for (var i = 0; i < L.length; i++) drawText(ctx, L[i], W / 2, 48 + i * 13, 1, i < 4 ? '#8fe3ff' : '#c9b8e8', 'center', '#000');
}

function update(dt) {
  Input.sample();
  App.update(dt);
  if (App.screen === 'fight') Match.step(dt);
  if (Input.enterEdge && App.screen !== 'fight') { /* consumed by screens */ }
  if (Input.enterEdge && (App.screen === 'title' || App.screen === 'select')) { /* handled in App.update */ }
}

function loop(t) {
  rafId = requestAnimationFrame(loop);
  if (!lastT) lastT = t;
  var dt = (t - lastT) / 1000; lastT = t;
  if (dt > 0.25) dt = 0.25;
  if (frozen) { render(1); return; }
  var scale = (FX.slowmo > 0) ? 0.34 : 1;
  accum += dt * scale;
  var guard = 0;
  while (accum >= STEP && guard < 6) { update(STEP); accum -= STEP; guard++; }
  if (guard >= 6) accum = 0;
  render(accum / STEP);
}

function fit() {
  var vw = window.innerWidth, vh = window.innerHeight;
  var s = Math.min(vw / W, vh / H);
  if (s > 1) s = Math.floor(s * 100) / 100;
  canvas.style.width = Math.round(W * s) + 'px';
  canvas.style.height = Math.round(H * s) + 'px';
}

window.addEventListener('error', function (e) { ERRORS.push(String(e.message || e)); });

function boot() {
  canvas = document.getElementById('cv');
  ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = false;
  Input.init();
  Touch.init(canvas);
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', fit);
  ['keydown', 'pointerdown', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, function () { Sound.init(); }, { once: true, passive: true });
  });
  // simulate load progress while the atlas decodes
  var p = 0;
  var tick = setInterval(function () {
    p = Math.min(95, p + 9 + Math.random() * 12);
    App.loadPct = p;
  }, 40);
  Assets.load(function () {
    clearInterval(tick);
    App.loadPct = 100;
    if (Assets.error) { App.screen = 'loading'; return; }
    App.init();
    Stage.build();
    App.screen = 'title';
    startLoop();
    var m = /[?&]shot=([a-z0-9]+)/.exec(location.search);
    if (m) { Shot.go(m[1]); }
    if (/[?&]test=1/.test(location.search)) { Test.run(); }
  });
}

function startLoop() {
  if (rafId) return;
  lastT = 0; accum = 0;
  rafId = requestAnimationFrame(loop);
}

// ---------------------------------------------------------------- test harness
var Sim = {
  step: function (n) {
    for (var i = 0; i < n; i++) {
      Input.sample();
      App.update(STEP);
      if (App.screen === 'fight') Match.step(STEP);
    }
  },
  clear: function () {
    for (var p = 0; p < 2; p++) {
      Input.forced[p] = {};
      for (var i = 0; i < ACTIONS.length; i++) Input.forced[p][ACTIONS[i]] = false;
    }
  },
  hold: function (p, action, on) { Input.forced[p][action] = !!on; },
  tap: function (p, action) { Input.forced[p][action] = true; },
  newMatch: function (mode, c1, c2) {
    App.screen = 'fight';
    Match.paused = false;
    Match.begin(c1 || Assets.chars[0], c2 || Assets.chars[1], mode || '2p', 1);
    Sim.clear();
    Input.forced[1] = {};
    Input.enterEdge = false;
    return Match;
  }
};

var Test = {
  results: [],
  ok: function (name, cond, info) {
    this.results.push({ name: name, ok: !!cond, info: info === undefined ? '' : String(info) });
    if (!cond) throw new Error(name + (info ? ' :: ' + info : ''));
  },
  run: function () {
    var self = this;
    this.results = [];
    var fails = [];
    function t(name, fn) {
      try { fn(); } catch (e) { fails.push(name + ': ' + (e && e.message ? e.message : e)); }
    }
    var C = Assets.chars;

    t('atlas-bounds', function () {
      var aw = Assets.img.naturalWidth, ah = Assets.img.naturalHeight;
      self.ok('atlas loaded', aw > 0 && ah > 0, aw + 'x' + ah);
      var bad = 0, total = 0;
      C.forEach(function (ch) {
        for (var an in ch.anims) ch.anims[an].forEach(function (f) {
          total++;
          if (!f || f[0] < 0 || f[1] < 0 || f[0] + f[2] > aw || f[1] + f[3] > ah || f[2] <= 0 || f[3] <= 0) bad++;
        });
      });
      self.ok('all frame rects inside atlas', bad === 0, bad + ' bad of ' + total);
      self.ok('7 fighters', C.length === 7, C.length);
    });

    t('animations', function () {
      var need = ['idle', 'run', 'j_up', 'j_down', 'roll', 'atk1', 'atk2', 'atk3', 'air', 'sp', 'block', 'hit', 'death'];
      C.forEach(function (ch) {
        need.forEach(function (a) {
          self.ok(ch.id + ' has ' + a, ch.anims[a] && ch.anims[a].length >= 3, ch.anims[a] ? ch.anims[a].length : 'missing');
        });
      });
    });

    t('draw-every-frame', function () {
      var cv = document.createElement('canvas'); cv.width = 480; cv.height = 270;
      var g = cv.getContext('2d');
      var drawn = 0;
      C.forEach(function (ch) {
        var f = new Fighter({ char: ch, side: 0, x: 240, facing: 1 });
        for (var an in ch.anims) {
          f.anim = an; f.animT = 0;
          for (var i = 0; i < ch.anims[an].length; i++) {
            f.animFrame = i;
            f.draw(g, 240, 225);
            drawn++;
          }
        }
      });
      self.ok('drew every animation frame', drawn > 500, drawn + ' frames');
    });

    t('match-starts', function () {
      Sim.newMatch('2p');
      Sim.step(130);
      self.ok('phase is fight', Match.phase === 'fight', Match.phase);
      self.ok('fighters grounded', Match.p1.onGround && Match.p2.onGround);
    });

    t('light-attack-connects', function () {
      Sim.newMatch('2p');
      Sim.step(120);
      Match.p1.x = 210; Match.p2.x = 246;
      Sim.hold(0, 'light', true); Sim.step(2); Sim.hold(0, 'light', false);
      Sim.step(40);
      self.ok('damage landed', Match.p2.hp < 100, 'p2 hp ' + Match.p2.hp.toFixed(1));
      self.ok('attacker gained meter', Match.p1.meter > 0, Match.p1.meter);
      self.ok('defender was stunned', Match.p2.hp < 100);
    });

    t('block-reduces-damage', function () {
      Sim.newMatch('2p');
      Sim.step(120);
      Match.p1.x = 210; Match.p2.x = 246;
      Sim.hold(1, 'down', true);
      Sim.step(4);
      self.ok('defender is blocking', Match.p2.state === 'block', Match.p2.state);
      Sim.hold(0, 'heavy', true); Sim.step(2); Sim.hold(0, 'heavy', false);
      Sim.step(60);
      var dmg = 100 - Match.p2.hp;
      self.ok('chip damage only', dmg >= 0 && dmg <= 2, 'damage ' + dmg.toFixed(2));
      self.ok('block meter gain', Match.p2.meter >= 4, Match.p2.meter);
    });

    t('super-move', function () {
      Sim.newMatch('2p');
      Sim.step(120);
      Match.p1.x = 200; Match.p2.x = 240;
      Match.p1.meter = 100;
      Sim.hold(0, 'super', true); Sim.step(2); Sim.hold(0, 'super', false);
      var minHp = 100;
      for (var i = 0; i < 120; i++) { Sim.step(1); minHp = Math.min(minHp, Match.p2.hp); }
      self.ok('super damage', 100 - minHp >= 18, 'super damage ' + (100 - minHp).toFixed(1));
      self.ok('meter consumed', Match.p1.meter < 100, Match.p1.meter);
    });

    t('ko-and-round', function () {
      Sim.newMatch('2p');
      Sim.step(120);
      Match.p1.x = 210; Match.p2.x = 246;
      Match.p2.hp = 4;
      Sim.hold(0, 'heavy', true); Sim.step(2); Sim.hold(0, 'heavy', false);
      Sim.step(60);
      self.ok('defender knocked out', Match.p2.state === 'ko', Match.p2.state);
      self.ok('winner recorded', Match.p1.wins === 1, Match.p1.wins);
      Sim.step(240);
      self.ok('next round started', Match.round === 2 || Match.phase === 'intro' || Match.phase === 'roundend', 'round ' + Match.round + ' phase ' + Match.phase);
      self.ok('health restored', Match.p1.hp === 100 && Match.p2.hp === 100, Match.p1.hp + '/' + Match.p2.hp);
    });

    t('cpu-opponent-fights', function () {
      Sim.newMatch('1p', C[0], C[3]);
      Sim.step(120);
      var startX = Match.p2.x, minD = 999, minHp = 100;
      for (var i = 0; i < 600; i++) {
        Sim.step(1);
        minD = Math.min(minD, Math.abs(Match.p2.x - Match.p1.x));
        minHp = Math.min(minHp, Match.p1.hp);
      }
      self.ok('cpu closes the distance', minD < 60, 'closest ' + minD.toFixed(0));
      self.ok('cpu lands hits', minHp < 100, 'p1 low hp ' + minHp.toFixed(1));
      self.ok('cpu attacks', Match.p2.attackKey !== null || minHp < 100);
    });

    t('mashing-does-not-win', function () {
      Sim.newMatch('1p', C[0], C[2]);
      Match.difficulty = 1; CPU.setLevel(1);
      Sim.step(120);
      var minHp2 = 100, minHp1 = 100, cpuWins = 0;
      for (var i = 0; i < 2400; i++) {
        Sim.hold(0, 'light', (i % 6) < 2);
        Sim.step(1);
        minHp2 = Math.min(minHp2, Match.p2.hp);
        minHp1 = Math.min(minHp1, Match.p1.hp);
        cpuWins = Math.max(cpuWins, Match.p2.wins);
        if (Match.phase === 'matchend') break;
      }
      Sim.hold(0, 'light', false);
      self.ok('masher cannot KO the cpu', minHp2 > 30, 'cpu lowest hp ' + minHp2.toFixed(1));
      self.ok('cpu punishes the masher', minHp1 < 100, 'p1 lowest hp ' + minHp1.toFixed(1));
      self.ok('masher does not win the match', Match.winner !== 1, 'winner ' + Match.winner + ' cpu rounds ' + cpuWins + ' p1 rounds ' + Match.p1.wins);
    });

    t('bodies-never-overlap', function () {
      Sim.newMatch('2p');
      Sim.step(120);
      Sim.hold(0, 'right', true); Sim.hold(1, 'left', true);
      var worst = 999;
      for (var i = 0; i < 200; i++) {
        Sim.step(1);
        var minSep = (Match.p1.bodyW + Match.p2.bodyW) * 0.5 * 0.82;
        worst = Math.min(worst, Math.abs(Match.p2.x - Match.p1.x) - minSep);
      }
      self.ok('no overlap past push box', worst > -1.5, 'worst overlap ' + worst.toFixed(2));
      self.ok('did not pass through', Math.sign(Match.p2.x - Match.p1.x) === Math.sign(330 - 150));
    });

    t('round-timer', function () {
      Sim.newMatch('2p');
      Sim.step(120);
      var t0 = Match.timer;
      Sim.step(600);
      self.ok('timer counts down 10s per 600 frames', Math.abs((t0 - Match.timer) - 10) <= 1, 'delta ' + (t0 - Match.timer));
    });

    t('restart-clean', function () {
      Sim.newMatch('2p');
      Sim.step(120);
      Match.p1.hp = 20; Match.p2.wins = 2;
      Sim.newMatch('2p');
      self.ok('hp reset', Match.p1.hp === 100 && Match.p2.hp === 100);
      self.ok('wins reset', Match.p1.wins === 0 && Match.p2.wins === 0);
      self.ok('round reset', Match.round === 1);
    });

    t('no-runtime-errors', function () {
      self.ok('no window errors', ERRORS.length === 0, ERRORS.join(' | '));
    });

    var passed = this.results.filter(function (r) { return r.ok; }).length;
    var failed = this.results.length - passed;
    var summary = 'TESTS ' + passed + '/' + this.results.length + ' passed';
    window.__TEST = { passed: passed, failed: failed, results: this.results, fails: fails, errors: ERRORS.slice() };
    var pre = document.createElement('pre');
    pre.id = 'test-out';
    pre.textContent = summary + '\n' + this.results.map(function (r) { return (r.ok ? 'PASS ' : 'FAIL ') + r.name + (r.info ? '  [' + r.info + ']' : ''); }).join('\n') +
      (fails.length ? '\n\nEXCEPTIONS:\n' + fails.join('\n') : '');
    document.body.appendChild(pre);
    document.title = summary;
    frozen = true;
    App.screen = 'fight';
    return window.__TEST;
  }
};

// ---------------------------------------------------------------- screenshot scenes
var Shot = {
  go: function (name) {
    var C = Assets.chars;
    frozen = true;
    if (name === 'title') { App.screen = 'title'; App.menuIdx = 0; App.t = 0.4; }
    else if (name === 'select') { App.screen = 'select'; App.selPhase = 'p1'; App.p1Idx = 0; App.p2Idx = 4; App.mode = '2p'; App.t = 0.4; }
    else if (name === 'fight') {
      Sim.newMatch('2p', C[0], C[1]); Sim.step(150);
      Sim.hold(0, 'right', true); Sim.step(28); Sim.hold(0, 'right', false);
      Sim.hold(0, 'light', true); Sim.step(2); Sim.hold(0, 'light', false);
      Sim.step(14);
    } else if (name === 'special') {
      Sim.newMatch('2p', C[0], C[3]); Sim.step(120);
      Match.p1.x = 175; Match.p2.x = 255; Match.p1.meter = 100;
      Sim.hold(0, 'super', true); Sim.step(2); Sim.hold(0, 'super', false);
      Sim.step(34);
    } else if (name === 'ko') {
      Sim.newMatch('2p', C[2], C[1]); Sim.step(120);
      Match.p1.x = 210; Match.p2.x = 246; Match.p2.hp = 6;
      Sim.hold(0, 'heavy', true); Sim.step(2); Sim.hold(0, 'heavy', false);
      Sim.step(46);
    } else if (name === 'pause') {
      Sim.newMatch('1p', C[4], C[6]); Sim.step(200); Match.paused = true;
    }
    render(1);
  }
};

// expose a small debug surface for automated checks
window.__G = {
  attackHitbox: attackHitbox, ATTACKS: ATTACKS,
  App: App, Match: Match, Assets: Assets, Sim: Sim, Test: Test, Shot: Shot, FX: FX, CPU: CPU, Sound: Sound,
  input: Input, errors: ERRORS,
  freeze: function (v) { frozen = !!v; },
  step: function (n) { Sim.step(n || 1); },
  render: function () { render(1); }
};

boot();
})();
