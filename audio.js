// Frequency Oasis — delay engine.
// Real feedback loops (delay → tone filter → saturation → back in), stereo ping-pong routing,
// tape-style pitch glide when the time changes, wobble LFO, ducking, limiter. No clicks.

export const TYPES = {
  slapback: { n: "Slapback",  t: 110, fb: 12, damp: 0.35, wob: 5,  sat: 0,   rate: 0.8, note: "60–140 ms · one thick echo, rockabilly and vocal thickening" },
  tape:     { n: "Tape",      t: 340, fb: 42, damp: 0.62, wob: 45, sat: 1,   rate: 0.7, note: "Warm, wobbly, darker and softer on every repeat" },
  analog:   { n: "Analog",    t: 380, fb: 45, damp: 0.7,  wob: 30, sat: 0.5, rate: 1.3, note: "Bucket-brigade: dark, grainy, a little chorusy" },
  digital:  { n: "Digital",   t: 375, fb: 35, damp: 0.1,  wob: 0,  sat: 0,   rate: 0.8, note: "Perfectly clean repeats at exact times" },
  pingpong: { n: "Ping-pong", t: 402, fb: 45, damp: 0.3,  wob: 0,  sat: 0,   rate: 0.8, pp: 1, note: "Repeats bounce left ↔ right across the stereo field" },
  dotted:   { n: "Dotted ⅛",  t: 402, fb: 38, damp: 0.25, wob: 0,  sat: 0,   rate: 0.8, note: "Three-quarters of a beat: the classic groove delay" },
};
export const BPM = 112;
export const syncMs = (div) => (60000 / BPM) * { "¼": 1, "⅛": 0.5, "⅛.": 0.75, "1/16": 0.25 }[div];

const rnd = () => Math.random() * 2 - 1;
// 112 BPM, 16th grid. Holes are rests; values are semitones above A3.
const MEL = [12, , , 9, , , 7, , 4, , , 7, , 9, , , 12, , , 16, , , 14, , 12, , 9, , 7, , , , ];

export class Delay {
  constructor() {
    this.s = { type: "tape", time: 340, fb: 42, wet: 30, damp: 0.62, wob: 45, src: "sparse", duck: false, bypass: false };
    this.playing = false; this.hits = []; this.freq = new Uint8Array(512);
  }

  init() {
    if (this.ctx) return this.ctx;
    const c = (this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "interactive" }));
    const out = (this.out = c.createGain()); out.gain.value = 0.9;
    const lim = c.createDynamicsCompressor();
    Object.entries({ threshold: -8, knee: 10, ratio: 10, attack: 0.003, release: 0.2 }).forEach(([k, v]) => (lim[k].value = v));
    const an = (this.an = c.createAnalyser()); an.fftSize = 1024; an.smoothingTimeConstant = 0.78;
    out.connect(lim); lim.connect(an); an.connect(c.destination);

    this.bus = c.createGain(); this.bus.connect(out);          // dry
    this.send = c.createGain(); this.bus.connect(this.send);   // wet send
    this.mute = c.createGain(); this.duck = c.createGain();
    const hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 120;
    const wetSum = c.createGain(); wetSum.connect(hp); hp.connect(this.duck); this.duck.connect(this.mute); this.mute.connect(out);

    // two delay lines: L carries mono/stereo-left, R only sounds in ping-pong
    this.side = [0, 1].map(() => {
      const d = c.createDelay(2), lp = c.createBiquadFilter(), sh = c.createWaveShaper(), tap = c.createGain(), pan = c.createStereoPanner();
      lp.type = "lowpass"; lp.Q.value = 0.5; d.connect(lp); lp.connect(sh); sh.connect(tap); tap.connect(pan); pan.connect(wetSum);
      return { d, lp, sh, tap, pan };
    });
    const [L, R] = this.side;
    this.send.connect(L.d);
    this.ll = c.createGain(); this.lr = c.createGain(); this.rl = c.createGain(); // feedback routing
    L.tap.connect(this.ll); this.ll.connect(L.d); L.tap.connect(this.lr); this.lr.connect(R.d); R.tap.connect(this.rl); this.rl.connect(L.d);

    this.lfo = c.createOscillator(); this.lfo.frequency.value = 0.7; this.lfoG = c.createGain();
    this.lfo.connect(this.lfoG); this.lfoG.connect(L.d.delayTime); this.lfoG.connect(R.d.delayTime); this.lfo.start();

    this.nz = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const nd = this.nz.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = rnd();
    this._apply(["type", "time", "fb", "wet", "damp", "wob", "duck", "bypass"], true);
    return c;
  }

  set(p) { Object.assign(this.s, p); if (this.ctx) this._apply(Object.keys(p)); }

  _apply(ks, first = false) {
    const s = this.s, c = this.ctx, t = c.currentTime, has = (k) => ks.includes(k), T = TYPES[s.type], [L, R] = this.side;
    const g = (n, v, tc = 0.03) => n.gain.setTargetAtTime(v, t, tc), fb = Math.min(0.97, s.fb / 100);
    if (has("time")) for (const x of this.side) x.d.delayTime.setTargetAtTime(s.time / 1000, t, first ? 0.001 : 0.08); // slow glide = tape pitch bend
    if (has("fb") || has("type")) { g(this.ll, T.pp ? 0 : fb); g(this.lr, T.pp ? fb : 0); g(this.rl, T.pp ? fb : 0); }
    if (has("type")) {
      L.pan.pan.value = T.pp ? -1 : 0; R.pan.pan.value = 1; this.lfo.frequency.setTargetAtTime(T.rate, t, 0.1);
      for (const x of this.side) x.sh.curve = T.sat ? Float32Array.from({ length: 1024 }, (_, i) => Math.tanh((1 + T.sat * 3) * ((i / 511.5) - 1)) / Math.tanh(1 + T.sat * 3)) : null;
    }
    if (has("wet") || has("bypass")) g(this.send, s.bypass ? 0 : (s.wet / 100) * 1.4);
    if (has("bypass")) g(this.mute, s.bypass ? 0 : 1, 0.02);
    if (has("damp")) for (const x of this.side) x.lp.frequency.setTargetAtTime(1500 + (1 - s.damp) * 14500, t, 0.05);
    if (has("wob")) this.lfoG.gain.setTargetAtTime((s.wob / 100) * 0.004, t, 0.1);
    if (has("duck") && !s.duck) g(this.duck, 1, 0.05);
  }

  // ---- voices ----
  _env(g, t, a, d, pk) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pk, t + a); g.gain.exponentialRampToValueAtTime(0.0008, t + a + d); }
  _tone(type, f, t, a, d, v, f2) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * 0.4);
    this._env(g, t, a, d, v); o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + a + d + 0.05);
  }
  _noise(t, d, f, type, v) {
    const c = this.ctx, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.nz; fl.type = type; fl.frequency.value = f; fl.Q.value = 0.8;
    this._env(g, t, 0.002, d, v); s.connect(fl); fl.connect(g); g.connect(this.bus); s.start(t, Math.random() * 0.5, d + 0.05);
  }
  _hit(k, t, v) {
    this.hits.push({ t, v, k }); if (this.hits.length > 80) this.hits.shift();
    if (this.s.duck && k !== "hat") { // ducked delay: repeats stay out of the way until the note stops
      const g = this.duck.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.12, t, 0.006); g.setTargetAtTime(1, t + 0.25, 0.12);
    }
  }
  pluck(f, t, v) { this._tone("triangle", f, t, 0.008, 0.7, v); this._tone("sine", f * 2, t, 0.004, 0.4, v * 0.3); }

  _step(n, t) {
    const b = n % 16, src = this.s.src;
    if (src === "melody") {
      const m = MEL[n % 32];
      if (m != null) { this.pluck(220 * 2 ** (m / 12), t, 0.42); this._hit("pluck", t, 0.6); }
    } else if (src === "drums") {
      if (b % 4 === 0) { this._tone("sine", 150, t, 0.002, 0.3, 0.9, 45); this._hit("kick", t, 0.9); }
      if (b === 4 || b === 12) { this._noise(t, 0.2, 1800, "bandpass", 0.55); this._tone("triangle", 190, t, 0.002, 0.12, 0.3); this._hit("snare", t, 0.8); }
      if (b % 2 === 1) { this._noise(t, 0.05, 7000, "highpass", 0.15); this._hit("hat", t, 0.25); }
    } else if (b === 0) { // sparse: one note per bar so every repeat is audible
      this.pluck(n % 32 === 0 ? 440 : 659.25, t, 0.55); this._hit("pluck", t, 0.8);
    }
  }

  start() {
    this.init(); this.ctx.resume();
    if (this.timer) return;
    this.n = 0; this.next = this.ctx.currentTime + 0.08; this.playing = true;
    const tick = () => { while (this.next < this.ctx.currentTime + 0.2) { this._step(this.n++, this.next); this.next += 60 / BPM / 4; } };
    tick(); this.timer = setInterval(tick, 40);
  }
  stop() { clearInterval(this.timer); this.timer = 0; this.playing = false; } // repeats ring out

  ping() {
    this.init(); this.ctx.resume();
    const t = this.ctx.currentTime + 0.01;
    if (this.s.src === "drums") { this._noise(t, 0.2, 1800, "bandpass", 0.7); this._hit("snare", t, 0.9); }
    else { this.pluck(523.25, t, 0.6); this._hit("pluck", t, 0.9); }
  }

  analyse(m) {
    if (!this.an) { m.lo *= 0.9; m.mid *= 0.9; m.hi *= 0.9; return; }
    const f = this.freq; this.an.getByteFrequencyData(f);
    const avg = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += f[i]; return s / ((b - a) * 255); };
    m.lo += (avg(1, 6) - m.lo) * 0.4; m.mid += (avg(7, 40) - m.mid) * 0.4; m.hi += (avg(41, 200) - m.hi) * 0.4;
  }
}
