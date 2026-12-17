/* Spoken lines: plays the pre-rendered voice files in voices/ (made by tools/voices.py).
   A line's file is named after a hash of speaker and text, so a line without a file stays silent
   (for example after its text was edited and the voices were not made again yet). */
const VOICE = (() => {
  let have = null, cur = null, queue = [];
  fetch('voices/index.json').then(r => r.ok ? r.json() : []).then(a => { have = new Set(a); }).catch(() => { have = new Set(); });
  // FNV-1a over UTF-16 code units, the same as tools/voices.py
  function key(who, text) {
    const s = who + '|' + text; let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(16).padStart(8, '0');
  }
  const duck = on => { if (typeof MUSIC !== 'undefined' && MUSIC.duck) MUSIC.duck(on); };
  const has = (who, text) => !!have && have.has(key(who, text));
  function start(who, text) {
    let fin; const done = new Promise(r => { fin = r; });
    const res = {done, duration: Promise.resolve(0)};
    if (!has(who, text)) { fin(); return res; }
    const a = new Audio('voices/' + key(who, text) + '.mp3'); cur = a;
    a.__end = () => { if (cur === a) cur = null; duck(false); fin(); pump(); };
    a.addEventListener('ended', a.__end, {once: true});
    a.addEventListener('error', a.__end, {once: true});
    res.duration = new Promise(r => {
      a.addEventListener('loadedmetadata', () => r(a.duration || 0), {once: true});
      a.addEventListener('error', () => r(0), {once: true});
      setTimeout(() => r(0), 2500);
    });
    a.play().then(() => duck(true), a.__end);
    return res;
  }
  function pump() {
    if (cur || !queue.length) return;
    const [who, text, onStart] = queue.shift(), r = start(who, text);
    if (onStart) r.duration.then(d => onStart(d));
  }
  return {
    has,
    // the briefing: speak now, interrupting anything else; returns {done, duration}
    play(who, text) { this.stop(); return start(who, text); },
    // the game: radio messages wait their turn; returns false if there is no voice for it or the line is long
    say(who, text, onStart) {
      if (!has(who, text) || queue.length >= 2) return false;
      queue.push([who, text, onStart]); pump(); return true;
    },
    stop() { queue = []; if (cur) { const a = cur; cur = null; a.pause(); a.__end(); } }
  };
})();
