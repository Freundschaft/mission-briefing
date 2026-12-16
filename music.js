/* Generative background music, synthesised live with Web Audio: no recordings.
   Dark sci-fi in D minor: a slow chord loop (Dm, Bb, Gm, Am) under a low drone.
   'briefing' mood: pads and sparse bells. 'game' mood: adds a bass pulse and an arpeggio,
   and drums come in as MUSIC.intensity(0..1) rises. */
const MUSIC = (() => {
  const CH = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 48, 52]];
  const ARP = [0, 2, 4, 2, 1, 3, 5, 3, 0, 4, 2, 5, 1, 3, 2, 4];
  const BPM = 84, S16 = 60 / BPM / 4, BAR = 16, CHORD_BARS = 2;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let ac = null, master, bus, dly, noise, timer = null, mood = 'briefing', inten = 0, target = 0, step = 0, nextT = 0;

  function setup(ctx) {
    ac = ctx;
    master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    // a generated hall reverb
    const verb = ac.createConvolver(), len = ac.sampleRate * 3, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5); }
    verb.buffer = ir;
    const wet = ac.createGain(); wet.gain.value = .35; verb.connect(wet); wet.connect(master);
    bus = ac.createGain(); bus.connect(master); bus.connect(verb);
    // a dotted echo for the arpeggio and bells
    dly = ac.createDelay(1); dly.delayTime.value = S16 * 3;
    const fb = ac.createGain(), damp = ac.createBiquadFilter();
    fb.gain.value = .38; damp.type = 'lowpass'; damp.frequency.value = 2200;
    dly.connect(damp); damp.connect(fb); fb.connect(dly); damp.connect(bus);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }
  function env(g, t, a, peak, hold, r) {
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(.0001, t + a + hold + r);
  }
  function osc(type, m, t, end, dest, detune = 0) {
    const o = ac.createOscillator(); o.type = type; o.frequency.value = hz(m); o.detune.value = detune;
    o.connect(dest); o.start(t); o.stop(end); return o;
  }
  function pad(notes, t, dur) {
    const lp = ac.createBiquadFilter(), g = ac.createGain(), base = mood === 'game' ? 600 + inten * 1400 : 520;
    lp.type = 'lowpass'; lp.Q.value = 2;
    lp.frequency.setValueAtTime(base * .6, t); lp.frequency.linearRampToValueAtTime(base * 1.4, t + dur * .5); lp.frequency.linearRampToValueAtTime(base * .7, t + dur);
    env(g, t, dur * .3, .045, dur * .45, dur * .5); lp.connect(g); g.connect(bus);
    for (const n of notes) for (const d of [-7, 6]) osc('sawtooth', n, t, t + dur * 1.3, lp, d);
  }
  function drone(m, t, dur) { const g = ac.createGain(); env(g, t, 1.5, .09, dur - 1.5, 1.5); g.connect(master); osc('sine', m, t, t + dur + 1.6, g); }
  function bass(m, t, d, v) {
    const g = ac.createGain(), lp = ac.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(140, t + d);
    env(g, t, .005, v, d * .3, d * .7); lp.connect(g); g.connect(master); osc('sawtooth', m, t, t + d + .05, lp);
  }
  function pluck(m, t, v, type) { const g = ac.createGain(); env(g, t, .004, v, .02, .25); g.connect(bus); g.connect(dly); osc(type, m, t, t + .35, g); }
  function bell(m, t) {
    const g = ac.createGain(), h = ac.createGain(); env(g, t, .005, .05, .05, 2.5); h.gain.value = .3; h.connect(g); g.connect(bus); g.connect(dly);
    osc('sine', m, t, t + 3, g); const o = osc('sine', m, t, t + 3, h); o.frequency.value = hz(m) * 2.76;
  }
  function kick(t, v) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(38, t + .16);
    env(g, t, .002, v, .03, .2); o.connect(g); g.connect(master); o.start(t); o.stop(t + .3);
  }
  function hiss(t, v, hp, d) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; f.type = 'highpass'; f.frequency.value = hp; env(g, t, .001, v, .005, d);
    s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * .5); s.stop(t + d + .05);
  }
  function tick(t) {
    const bar = Math.floor(step / BAR), s = step % BAR, ch = CH[Math.floor(bar / CHORD_BARS) % CH.length];
    if (s === 0 && bar % CHORD_BARS === 0) { const dur = S16 * BAR * CHORD_BARS; pad(ch, t, dur); drone(ch[0] - 24, t, dur); }
    if (mood === 'briefing') {
      if (s % 4 === 0 && Math.random() < .18) bell(ch[Math.floor(Math.random() * 3)] + 24, t);
      if (s === 8 && Math.random() < .3) hiss(t, .012, 3000, 1.2);
      return;
    }
    const tones = [...ch, ...ch.map(n => n + 12)];
    if (inten > .15) pluck(tones[ARP[s]] + 12, t, .018 + inten * .03, inten > .6 ? 'square' : 'triangle');
    if (s % 2 === 0) bass(ch[0] - 12 + (s % 8 === 6 ? 12 : 0), t, S16 * 1.8, .035 + inten * .04);
    if (inten > .35 && s % 4 === 0) kick(t, .12 + inten * .1);
    if (inten > .55 && s % 4 === 2) hiss(t, .016 + inten * .02, 7000, .05);
    if (inten > .8 && (s === 4 || s === 12)) hiss(t, .05, 1500, .18);
  }
  function schedule() {
    inten += (target - inten) * .04;
    if (nextT < ac.currentTime - .2) nextT = ac.currentTime + .05;   // the tab was asleep: skip ahead instead of playing a pile-up
    while (nextT < ac.currentTime + .15) { tick(nextT); nextT += S16; step++; }
  }
  return {
    start(ctx, m) {
      if (!ac) setup(ctx);
      if (m) mood = m;
      if (timer) return;
      step = 0; nextT = ac.currentTime + .1;
      master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(.55, ac.currentTime, .8);
      timer = setInterval(schedule, 30);
    },
    stop() {
      if (!ac || !timer) return;
      clearInterval(timer); timer = null;
      master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(0, ac.currentTime, .25);
    },
    intensity(x) { target = Math.max(0, Math.min(1, x)); }
  };
})();
