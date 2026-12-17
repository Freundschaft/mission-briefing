/* Spoken lines: plays the pre-rendered voice files in voices/ (made by tools/voices.py).
   A line's file is named after a hash of speaker and text, so a line without a file stays silent
   (for example after its text was edited and the voices were not made again yet).
   Lines play through the page's AudioContext (VOICE.use(ac)), the same one as the music, so a
   context the briefing already unlocked keeps working in the game. */
const VOICE = (() => {
  let have = null, ac = null, cur = null, queue = [], barkS = null;
  const bufs = new Map();
  fetch('voices/index.json').then(r => r.ok ? r.json() : []).then(a => { have = new Set(a); }).catch(() => { have = new Set(); });
  // FNV-1a over UTF-16 code units, the same as tools/voices.py
  function key(who, text) {
    const s = who + '|' + text; let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(16).padStart(8, '0');
  }
  const duck = on => { if (typeof MUSIC !== 'undefined' && MUSIC.duck) MUSIC.duck(on); };
  const has = (who, text) => !!ac && !!have && have.has(key(who, text));
  function load(k) {
    if (!bufs.has(k)) bufs.set(k, fetch('voices/' + k + '.mp3').then(r => r.arrayBuffer())
      .then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).catch(() => null));
    return bufs.get(k);
  }
  // play one file; returns {duration: Promise<seconds>, done: Promise, stop()}
  function sound(who, text, vol) {
    let fin, src = null, stopped = false;
    const done = new Promise(r => { fin = r; }), b = load(key(who, text));
    b.then(buf => {
      if (!buf || stopped) { fin(); return; }
      const g = ac.createGain(); g.gain.value = vol;
      src = ac.createBufferSource(); src.buffer = buf; src.connect(g).connect(ac.destination);
      src.onended = () => fin(); src.start();
    });
    return {duration: b.then(buf => buf ? buf.duration : 0), done, stop() { stopped = true; if (src) try { src.stop(); } catch (e) {} fin(); }};
  }
  function start(who, text) {
    if (!has(who, text)) return {done: Promise.resolve(), duration: Promise.resolve(0)};
    const s = sound(who, text, 1); cur = s; duck(true);
    s.done.then(() => { if (cur === s) cur = null; duck(false); pump(); });
    return s;
  }
  function pump() {
    if (cur || !queue.length) return;
    const [who, text, onStart] = queue.shift(), r = start(who, text);
    if (onStart) r.duration.then(d => onStart(d));
  }
  return {
    has,
    busy: () => !!cur || queue.length > 0,
    use(ctx) { ac = ctx; },
    // the briefing: speak now, interrupting anything else; returns {done, duration}
    play(who, text) { this.stop(); return start(who, text); },
    // the game: radio messages wait their turn; returns false if there is no voice for it or the line is long
    say(who, text, onStart) {
      if (!has(who, text) || queue.length >= 2) return false;
      queue.push([who, text, onStart]); pump(); return true;
    },
    // the Rigger's short answers: one at a time, a new one cuts off the last, and the radio is not held up
    bark(who, text, onStart) {
      if (!has(who, text)) return false;
      if (barkS) barkS.stop();
      const s = sound(who, text, .85); barkS = s;
      if (onStart) s.duration.then(d => onStart(d || 1));
      s.done.then(() => { if (barkS === s) barkS = null; });
      return true;
    },
    stop() { queue = []; if (barkS) { barkS.stop(); barkS = null; } if (cur) { const s = cur; cur = null; s.stop(); } }
  };
})();
