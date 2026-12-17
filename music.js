/* Generative background music, synthesised live with Web Audio: no recordings. OPTIMA's lounge band plays two pieces.
   'briefing': a slow, smoky noir blues in D minor. Walking upright bass, brushed ride cymbal, jazz piano chords,
     a vibraphone that improvises, and now and then a little robot voice that echoes it.
   'game': an up-tempo boogie-woogie in G, a work song for building. A rolling boogie bass line, honky-tonk piano,
     and a robot synth lead playing riffs that the piano answers. It speeds up and the drums come in as
     MUSIC.intensity(0..1) rises. */
const MUSIC = (() => {
  // chords as [bass root, voicing]; 12 bars: i i i i | iv iv | i i | bVI7 V7 | i V7
  const Dm7 = [38, [53, 57, 60, 64]], Gm7 = [43, [53, 58, 62, 65]], Bb7 = [46, [56, 58, 62, 65]], A7 = [45, [55, 61, 64, 67]], Dm6 = [38, [53, 57, 59, 62]];
  const FORM = [Dm7, Dm6, Dm7, Dm6, Gm7, Gm7, Dm7, Dm6, Bb7, A7, Dm7, A7];
  const BLUES = [0, 3, 5, 6, 7, 10];                       // D minor blues scale, from D
  const STEPS = 12;                                        // a bar is 4 beats of 3 swung triplet steps
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let ac = null, master, bus, dly, noise, timer = null, mood = 'briefing', inten = 0, target = 0, step = 0, nextT = 0;
  let phrase = [], rest = 4, last = 62, comp = [0, 5];

  function setup(ctx) {
    ac = ctx;
    master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    const verb = ac.createConvolver(), len = ac.sampleRate * 2.2, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb.buffer = ir;
    const wet = ac.createGain(); wet.gain.value = .28; verb.connect(wet); wet.connect(master);
    bus = ac.createGain(); bus.connect(master); bus.connect(verb);
    dly = ac.createDelay(1); dly.delayTime.value = .27;
    const fb = ac.createGain(), damp = ac.createBiquadFilter();
    fb.gain.value = .25; damp.type = 'lowpass'; damp.frequency.value = 1800;
    dly.connect(damp); damp.connect(fb); fb.connect(dly); damp.connect(bus);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }
  const bpm = () => mood === 'game' ? 128 + inten * 22 : 84;
  const stepLen = () => 60 / bpm() / 3;
  function env(g, t, a, peak, hold, r) {
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(.0001, t + a + hold + r);
  }
  function osc(type, f, t, end, dest) { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.connect(dest); o.start(t); o.stop(end); return o; }

  // upright bass: a round triangle with a thump at the start
  function bass(m, t, d, v) {
    const g = ac.createGain(), lp = ac.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(1100, t); lp.frequency.exponentialRampToValueAtTime(260, t + .12);
    env(g, t, .006, v, d * .25, d * .9); lp.connect(g); g.connect(master);
    osc('triangle', hz(m), t, t + d * 1.3, lp); osc('sine', hz(m - 12), t, t + d * 1.3, lp);
  }
  // electric-piano chord stab: sine pairs with a soft bell on top
  function piano(notes, t, v) {
    const g = ac.createGain(), lp = ac.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 2400; env(g, t, .008, v, .05, .7); lp.connect(g); g.connect(bus);
    for (const n of notes) { osc('sine', hz(n), t, t + 1, lp); const h = ac.createGain(); h.gain.value = .18; h.connect(lp); osc('sine', hz(n) * 4, t, t + .4, h); }
  }
  // vibraphone: sine with a gentle tremolo and a metallic overtone
  function vibes(m, t, d, v) {
    const g = ac.createGain(), trem = ac.createGain(), lfo = ac.createOscillator(), depth = ac.createGain();
    env(g, t, .004, v, d * .3, 1.1); trem.gain.value = 1; lfo.frequency.value = 5.5; depth.gain.value = .35;
    lfo.connect(depth); depth.connect(trem.gain); g.connect(trem); trem.connect(bus); trem.connect(dly);
    lfo.start(t); lfo.stop(t + d + 1.3);
    osc('sine', hz(m), t, t + d + 1.3, g);
    const h = ac.createGain(); h.gain.value = .22; h.connect(g); osc('sine', hz(m) * 4, t, t + .5, h);
  }
  // the robot: a short square blip, a little out of tune on purpose
  function robot(m, t, v) {
    const g = ac.createGain(), bp = ac.createBiquadFilter(), o = ac.createOscillator();
    bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 3; env(g, t, .002, v, .03, .06);
    o.type = 'square'; o.frequency.setValueAtTime(hz(m + 12) * 1.03, t); o.frequency.exponentialRampToValueAtTime(hz(m + 12), t + .05);
    o.connect(bp); bp.connect(g); g.connect(bus); o.start(t); o.stop(t + .15);
  }
  function hiss(t, v, type, f, d, q = 1) {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; fl.type = type; fl.frequency.value = f; fl.Q.value = q; env(g, t, .002, v, .005, d);
    s.connect(fl); fl.connect(g); g.connect(bus); s.start(t, Math.random() * .5); s.stop(t + d + .05);
  }
  function ride(t, v) { hiss(t, v, 'highpass', 6500, .28); const g = ac.createGain(); env(g, t, .001, v * .25, .01, .35); g.connect(bus); osc('square', 5200, t, t + .4, g); osc('square', 7400, t, t + .4, g); }
  function kick(t, v) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(45, t + .12); env(g, t, .002, v, .02, .16); o.connect(g); g.connect(master); o.start(t); o.stop(t + .25); }

  // the vibraphone makes up short phrases from the blues scale, with breaths in between
  function newPhrase() {
    const n = 3 + Math.floor(Math.random() * 4), out = [];
    let deg = Math.max(0, BLUES.findIndex(s => (last - 62 + 120) % 12 === s)), oct = last >= 74 ? 74 : 62;
    for (let i = 0; i < n; i++) {
      deg += [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)];
      if (deg < 0) { deg += 6; oct -= 12; } if (deg > 5) { deg -= 6; oct += 12; }
      oct = Math.max(62, Math.min(74, oct));
      out.push(oct + BLUES[deg]);
    }
    return out;
  }
  function noir(t) {
    const L = stepLen(), bar = Math.floor(step / STEPS), s = step % STEPS, beat = Math.floor(s / 3), sub = s % 3;
    const [root, voicing] = FORM[bar % FORM.length], next = FORM[(bar + 1) % FORM.length][0];
    const hot = .15;
    // walking bass, one note a beat: root, third or fifth, something on the way, then a step into the next chord
    if (sub === 0) {
      const third = root + (Math.random() < .5 ? 5 : 10), walk = [root, root + (Math.random() < .5 ? 3 : 7), third > 45 && Math.random() < .3 ? third - 12 : third, next + (Math.random() < .5 ? -1 : 1)];
      bass(walk[beat], t, L * 3, .16 + hot * .05);
    }
    // ride cymbal: ding, ding-da, ding, ding-da; hi-hat chick on 2 and 4
    if (sub === 0) ride(t, .02 + hot * .02);
    if (sub === 2 && (beat === 1 || beat === 3)) ride(t, .014 + hot * .015);
    if (sub === 0 && (beat === 1 || beat === 3)) hiss(t, .03 + hot * .02, 'bandpass', 3500, .05, 2);
    // piano comping: a new rhythm every bar
    if (s === 0) comp = [[0, 5], [2, 8], [3, 11], [5, 11], [5, 8], [2, 6, 11]][Math.floor(Math.random() * 6)];
    if (comp.includes(s)) piano(voicing, t, .028 + hot * .02);
    // the vibraphone improvises on the swung eighths
    if (sub === 0 || sub === 2) {
      if (!phrase.length) { if (rest > 0) rest--; else phrase = newPhrase(); }
      else {
        const m = phrase.shift(); last = m;
        vibes(m, t, phrase.length ? L * 2 : L * 5, .05 + hot * .02);
        if (Math.random() < .12) robot(m, t + L * 1.5, .022);
        if (!phrase.length) rest = 3 + Math.floor(Math.random() * 8);
      }
    }
  }
  // the boogie: G blues with a rolling left hand
  const G7 = [43, [59, 62, 65, 67]], C7 = [48, [58, 60, 64, 67]], D7 = [50, [57, 60, 62, 66]];
  const BOOGIE = [G7, G7, G7, G7, C7, C7, G7, G7, D7, C7, G7, D7];
  const ROLL = [0, 4, 7, 9, 10, 9, 7, 4];                  // root, third, fifth, sixth, flat seventh and back down
  const GBLUES = [0, 3, 5, 6, 7, 10, 12];
  let riff = [];
  function lead(m, t, d, v) {
    // the robot's synth: square and saw, a little vibrato, sliding up into each note
    const g = ac.createGain(), lp = ac.createBiquadFilter(), vib = ac.createOscillator(), vd = ac.createGain();
    lp.type = 'lowpass'; lp.Q.value = 4; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(2600 + inten * 1500, t + .04); lp.frequency.exponentialRampToValueAtTime(1100, t + d);
    env(g, t, .01, v, d * .6, .12); lp.connect(g); g.connect(bus); g.connect(dly);
    vib.frequency.value = 6; vd.gain.value = 9; vib.connect(vd); vib.start(t); vib.stop(t + d + .2);
    for (const [type, det] of [['square', 0], ['sawtooth', 7]]) {
      const o = ac.createOscillator(); o.type = type; o.detune.value = det;
      o.frequency.setValueAtTime(hz(m - 1), t); o.frequency.exponentialRampToValueAtTime(hz(m), t + .04);
      vd.connect(o.detune); o.connect(lp); o.start(t); o.stop(t + d + .2);
    }
  }
  function newRiff() {
    // one bar of swung eighths from the G blues scale, with gaps, ending on a held note
    const out = []; let d = Math.floor(Math.random() * 4);
    for (let i = 0; i < 8; i++) {
      if (i > 0 && Math.random() < .3) { out.push(null); continue; }
      d = Math.max(0, Math.min(GBLUES.length - 1, d + [-2, -1, 1, 1, 2, 0][Math.floor(Math.random() * 6)]));
      out.push(67 + GBLUES[d]);
    }
    out[6] = out[6] || 67 + GBLUES[d]; out[7] = null;
    return out;
  }
  function boogie(t) {
    const L = stepLen(), bar = Math.floor(step / STEPS), s = step % STEPS, beat = Math.floor(s / 3), sub = s % 3, k = bar % 12;
    const [root, voicing] = BOOGIE[k], eighth = beat * 2 + (sub === 2 ? 1 : 0), onEighth = sub === 0 || sub === 2;
    // left hand: the rolling boogie line, doubled an octave up on the piano
    if (onEighth) { const m = root + ROLL[eighth]; bass(m, t, L * 2, .13 + inten * .04); piano([m + 12], t, .014 + inten * .008); }
    // right hand: off-beat chord stabs, and a shake on the last bar at full tilt
    if ((sub === 2 && (beat === 1 || beat === 3)) || (s === 0 && k % 2 === 0)) piano(voicing, t, .024 + inten * .02);
    if (inten > .7 && k === 11 && onEighth) piano([voicing[1], voicing[3]], t, .02);
    // the robot plays a one-bar riff on even bars, the piano answers it an octave up on odd ones; a new riff every four bars
    if (s === 0 && k % 4 === 0) riff = newRiff();
    if (onEighth && riff.length && riff[eighth]) {
      const m = riff[eighth];
      if (bar % 2 === 0) { if (inten > .12 || k < 4) lead(m, t, eighth === 6 ? L * 5 : L * 1.8, .035 + inten * .02); }
      else if (Math.random() < .35 + inten * .4) piano([m + 12], t, .028);
    }
    // drums: a shuffle on the hi-hat, then kick and snare, then a crash at the top of the form
    if (onEighth) hiss(t, (sub === 0 ? .022 : .014) + inten * .015, 'highpass', 8000, .04);
    if (inten > .2 && sub === 0 && (beat === 0 || beat === 2)) kick(t, .11 + inten * .1);
    if (inten > .35 && sub === 0 && (beat === 1 || beat === 3)) hiss(t, .05 + inten * .04, 'bandpass', 1900, .14, .8);
    if (inten > .6 && s === 0 && k === 0) hiss(t, .05, 'highpass', 4000, 1.2);
  }
  function tick(t) { if (mood === 'game') boogie(t); else noir(t); }
  function schedule() {
    inten += (target - inten) * .03;
    // in a background tab the browser wakes timers only about once a second, so plan further ahead there
    const ahead = document.hidden ? 1.6 : .15;
    if (nextT < ac.currentTime - .2) nextT = ac.currentTime + .05;   // the tab was asleep: skip ahead instead of playing a pile-up
    while (nextT < ac.currentTime + ahead) { const L = stepLen(); tick(nextT); nextT += L; step++; }
  }
  return {
    start(ctx, m) {
      if (!ac) setup(ctx);
      if (m) mood = m;
      if (timer) return;
      step = 0; phrase = []; rest = 6; nextT = ac.currentTime + .1;
      master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(.6, ac.currentTime, .6);
      // the clock runs in a worker, which background tabs slow down far less than the page's own timers
      try {
        const w = new Worker(URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 30)'], {type: 'text/javascript'})));
        w.onmessage = schedule; timer = {stop: () => w.terminate()};
      } catch (e) { const id = setInterval(schedule, 30); timer = {stop: () => clearInterval(id)}; }
    },
    stop() {
      if (!ac || !timer) return;
      timer.stop(); timer = null;
      master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(0, ac.currentTime, .25);
    },
    intensity(x) { target = Math.max(0, Math.min(1, x)); },
    // quieter while someone speaks
    duck(on) { if (ac && timer) master.gain.setTargetAtTime(on ? .22 : .6, ac.currentTime, on ? .08 : .5); }
  };
})();
