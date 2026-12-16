/* Character portraits shared by the briefing and the game: vector faces, rendered small and dithered into pixel art.
   PORTRAITS.build(who) resolves to five frames: mouth closed to open, then a blink. */
const PORTRAITS = (() => {
const DEFS = `      <radialGradient id="skinV" cx=".36" cy=".34" r=".75"><stop offset="0" stop-color="#d4a88c"/><stop offset=".5" stop-color="#a27358"/><stop offset="1" stop-color="#3e261b"/></radialGradient>
      <radialGradient id="skinO" cx=".36" cy=".34" r=".75"><stop offset="0" stop-color="#8f5e44"/><stop offset=".5" stop-color="#5c3826"/><stop offset="1" stop-color="#1e110b"/></radialGradient>
      <radialGradient id="skinM" cx=".36" cy=".34" r=".75"><stop offset="0" stop-color="#e2c2aa"/><stop offset=".5" stop-color="#b48c74"/><stop offset="1" stop-color="#4a3226"/></radialGradient>
      <linearGradient id="shade" x1="0" y1="0" x2="1" y2=".25"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></linearGradient>
      <linearGradient id="jawsh" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>
      <linearGradient id="armor" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#7c8a90"/><stop offset=".45" stop-color="#3b464c"/><stop offset="1" stop-color="#11161a"/></linearGradient>
      <linearGradient id="uni" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34404a"/><stop offset="1" stop-color="#11171b"/></linearGradient>
      <linearGradient id="ulight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6ef08c" stop-opacity="0"/><stop offset="1" stop-color="#6ef08c" stop-opacity=".16"/></linearGradient>
      <radialGradient id="bgP" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#2e4148"/><stop offset="1" stop-color="#070b0d"/></radialGradient>
      <radialGradient id="pvig" cx=".5" cy=".45" r=".7"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>
      <radialGradient id="aiGlow" cx=".5" cy=".45" r=".5"><stop offset="0" stop-color="#bff4ff" stop-opacity=".55"/><stop offset=".45" stop-color="#3fd2ff" stop-opacity=".22"/><stop offset="1" stop-color="#3fd2ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="robo" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#e0c25a"/><stop offset=".5" stop-color="#9a7620"/><stop offset="1" stop-color="#3a2c0c"/></linearGradient>
      <linearGradient id="hood" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#3a3a44"/><stop offset="1" stop-color="#121216"/></linearGradient>
      <filter id="soft"><feGaussianBlur stdDeviation=".3"/></filter>
      <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 .45"/></feComponentTransfer></filter>
`;
const head = o => {
  const f = `M42 36Q42 18 60 16Q78 18 78 36L77 46Q${76 - o.jaw} 56 66 62Q60 65 54 62Q${44 + o.jaw} 56 43 46Z`;
  return `
    <path d="M41.5 37Q37 37 37.6 43.5Q38.4 50 43 50.5Z" fill="url(#${o.skin})"/>
    <path d="M78.5 37Q83 37 82.4 43.5Q81.6 50 77 50.5Z" fill="url(#${o.skin})"/>
    <path d="M78.5 37Q83 37 82.4 43.5Q81.6 50 77 50.5Z" fill="rgba(0,0,0,.45)"/>
    <path d="${f}" fill="url(#${o.skin})"/>
    <path d="${f}" fill="url(#shade)"/>
    <path d="${f}" fill="url(#jawsh)"/>
    ${o.under || ''}
    <g fill="rgba(35,16,10,.38)"><ellipse cx="52" cy="37.6" rx="5.6" ry="3.3"/><ellipse cx="68" cy="37.6" rx="5.6" ry="3.3"/></g>
    <g class="eyes">
      <path d="M48 38Q52 35.8 56 38Q52 39.6 48 38Z M64 38Q68 35.8 72 38Q68 39.6 64 38Z" fill="rgba(215,210,198,.72)"/>
      <g fill="${o.iris}"><circle cx="52.3" cy="37.9" r="1.35"/><circle cx="68.3" cy="37.9" r="1.35"/></g>
      <g fill="#050404"><circle cx="52.3" cy="37.9" r=".6"/><circle cx="68.3" cy="37.9" r=".6"/></g>
      <g fill="rgba(255,255,255,.8)"><circle cx="51.8" cy="37.4" r=".32"/><circle cx="67.8" cy="37.4" r=".32"/></g>
      <path d="M47.6 38Q52 35.4 56.4 37.8M63.6 37.8Q68 35.4 72.4 38" fill="none" stroke="rgba(15,6,4,.85)" stroke-width=".8"/>
    </g>
    <path d="M46 33.8Q51 31.4 57 33.4Q51 33.2 46 35Z M74 33.8Q69 31.4 63 33.4Q69 33.2 74 35Z" fill="${o.brow}"/>
    <path d="M60 36.5Q58.4 43 56.8 47Q60 49.6 63.2 47Q61.6 43 60 36.5Z" fill="rgba(40,18,10,.22)"/>
    <path d="M59.2 38.5L58.5 45.5" stroke="rgba(255,236,220,.28)" stroke-width=".8"/>
    <circle cx="59.4" cy="46" r="1" fill="rgba(255,236,220,.2)"/>
    <g fill="rgba(18,7,4,.6)"><ellipse cx="57.8" cy="47.4" rx="1" ry=".5"/><ellipse cx="62.2" cy="47.4" rx="1" ry=".5"/></g>
    <path d="M56 48.5Q53.4 51 54 55.5M64 48.5Q66.6 51 66 55.5" fill="none" stroke="rgba(40,16,8,.33)" stroke-width=".75"/>
    <ellipse class="mouth" cx="60" cy="54.4" rx="4" ry="1.4" fill="#110705"/>
    <path d="M54.5 54Q57 52.6 60 53.3Q63 52.6 65.5 54Q60 54.5 54.5 54Z" fill="${o.lip}"/>
    <path d="M55 54.5Q60 57.2 65 54.5Q60 55.3 55 54.5Z" fill="${o.lip}" opacity=".85"/>
    <path d="M57 58.6Q60 59.6 63 58.6" fill="none" stroke="rgba(30,12,6,.3)" stroke-width=".7"/>
    <path d="M43 46L42 36Q42 18 60 16" fill="none" stroke="rgba(150,215,235,.35)" stroke-width=".9"/>`;
};
const backdrop = `<rect width="120" height="100" fill="url(#bgP)"/>
  <g fill="rgba(120,190,200,.07)"><rect x="6" y="8" width="14" height="40"/><rect x="100" y="10" width="12" height="34"/><rect x="24" y="12" width="3" height="30"/></g>`;
const fx = `<rect width="120" height="100" filter="url(#grain)" opacity=".55"/>
  <rect width="120" height="100" fill="url(#pvig)"/>`;
const faces = {
  optima: `<svg viewBox="18 8 84 68" preserveAspectRatio="xMidYMid slice">
    <rect width="120" height="100" fill="#04070b"/>
    <g fill="rgba(63,210,255,.07)"><rect x="20" y="12" width="2" height="60"/><rect x="26" y="20" width="2" height="40"/><rect x="96" y="14" width="2" height="56"/><rect x="90" y="24" width="2" height="36"/></g>
    <circle cx="60" cy="42" r="34" fill="url(#aiGlow)"/>
    <g fill="none" stroke="#3fd2ff"><circle cx="60" cy="42" r="31" stroke-opacity=".14" stroke-width="3"/><circle cx="60" cy="42" r="26" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="7 3"/><circle cx="60" cy="42" r="22.5" stroke-opacity=".2" stroke-width=".8"/></g>
    <g fill="#bff4ff" opacity=".7"><circle cx="60" cy="16" r="1"/><circle cx="86" cy="42" r="1"/><circle cx="34" cy="42" r="1"/><circle cx="78.4" cy="23.6" r=".8"/><circle cx="41.6" cy="23.6" r=".8"/><circle cx="78.4" cy="60.4" r=".8"/><circle cx="41.6" cy="60.4" r=".8"/></g>
    <path d="M60 21L75 28L78 44L69 59L51 59L42 44L45 28Z" fill="#0b1820" stroke="#9fe8ff" stroke-width=".9"/>
    <path d="M60 21L60 31M45 28L51 34M75 28L69 34M42 44L48 46M78 44L72 46M51 59L55 52M69 59L65 52" stroke="#3fd2ff" stroke-width=".5" opacity=".7"/>
    <path d="M47 33L73 33L70 43L50 43Z" fill="#102a36"/>
    <g class="eyes"><rect x="49" y="36.4" width="8" height="3" fill="#e8fbff"/><rect x="63" y="36.4" width="8" height="3" fill="#e8fbff"/><rect x="48" y="35.4" width="10" height="5" fill="#7fe6ff" opacity=".25"/><rect x="62" y="35.4" width="10" height="5" fill="#7fe6ff" opacity=".25"/></g>
    <rect x="50" y="52.8" width="20" height="3.2" fill="#0a141a"/>
    <ellipse class="mouth" cx="60" cy="54.4" rx="8" ry="1.8" fill="#9fe8ff"/>
    <path d="M52 54.4H68" stroke="#e8fbff" stroke-width=".4" opacity=".8"/>
    <rect width="120" height="100" filter="url(#grain)" opacity=".35"/><rect width="120" height="100" fill="url(#pvig)"/></svg>`,
  foreman: `<svg viewBox="18 8 84 68" preserveAspectRatio="xMidYMid slice">${backdrop}
    <g filter="url(#soft)">
    <path d="M4 100L8 76Q20 67 40 67H80Q100 67 112 76L116 100Z" fill="url(#armor)"/>
    <path d="M8 76Q20 67 40 67H80Q100 67 112 76" fill="none" stroke="rgba(210,230,240,.4)" stroke-width="1"/>
    <g fill="#d9b227"><path d="M30 82L36 82L32 92L26 92Z"/><path d="M42 82L48 82L44 92L38 92Z"/><path d="M78 82L84 82L80 92L74 92Z" opacity=".7"/><path d="M90 82L96 82L92 92L86 92Z" opacity=".7"/></g>
    <rect x="51" y="57" width="18" height="12" fill="#22272b"/><path d="M53 59V68M57 59V68M63 59V68M67 59V68" stroke="#3a4146" stroke-width="1.2"/>
    <rect x="34" y="33" width="7" height="16" rx="1.5" fill="#4a4f54"/><rect x="79" y="33" width="7" height="16" rx="1.5" fill="#2c3034"/>
    <rect x="40" y="19" width="40" height="40" rx="5" fill="url(#robo)"/>
    <rect x="40" y="19" width="40" height="40" rx="5" fill="url(#shade)"/>
    <path d="M42 22H78" stroke="rgba(255,240,190,.45)" stroke-width=".8"/>
    <path d="M44 48L49 46M72 24L76 27M66 52L70 54" stroke="#3a2c0c" stroke-width=".6" opacity=".7"/>
    <text x="44.5" y="27.6" font-size="4.2" font-family="monospace" font-weight="bold" fill="#3a2c0c">F-12</text>
    <rect x="43" y="31" width="34" height="13.5" rx="3" fill="#0f1418"/>
    <g class="eyes"><circle cx="52.5" cy="37.9" r="4.2" fill="#3a1e08"/><circle cx="67.5" cy="37.9" r="4.2" fill="#3a1e08"/><circle cx="52.5" cy="37.9" r="2.8" fill="#ffb84a"/><circle cx="67.5" cy="37.9" r="2.8" fill="#ffb84a"/><circle cx="51.6" cy="37" r=".9" fill="#fff2c0"/><circle cx="66.6" cy="37" r=".9" fill="#fff2c0"/></g>
    <path d="M65 34.5L68.5 38L67 41.5" fill="none" stroke="#0f1418" stroke-width=".7"/>
    <rect x="49" y="50" width="22" height="8.5" rx="1.5" fill="#1a1d20"/>
    <ellipse class="mouth" cx="60" cy="54.4" rx="9" ry="2.6" fill="#ff9a3a" opacity=".7"/>
    <path d="M50 51.5H70M50 53.5H70M50 55.5H70M50 57.5H70" stroke="#2c3034" stroke-width=".9"/>
    <path d="M73 19L77 9" stroke="#55585c" stroke-width="1.4"/><circle cx="77" cy="8.6" r="1.4" fill="#ff3b2f"/>
    <g fill="#5a4a20"><circle cx="43" cy="56" r=".9"/><circle cx="77" cy="56" r=".9"/><circle cx="43" cy="29" r=".9"/></g>
    </g>${fx}</svg>`,
  sable: `<svg viewBox="18 8 84 68" preserveAspectRatio="xMidYMid slice">
    <defs><radialGradient id="sbGlow" cx=".5" cy=".42" r=".5"><stop offset="0" stop-color="#ff5a4a" stop-opacity=".35"/><stop offset=".5" stop-color="#8a0a0a" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <linearGradient id="sbFace" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a0c0e"/><stop offset=".5" stop-color="#140507"/><stop offset="1" stop-color="#070203"/></linearGradient></defs>
    <rect width="120" height="100" fill="#060203"/>
    <g fill="rgba(255,40,40,.07)"><rect x="22" y="8" width="1" height="70"/><rect x="30" y="8" width="1" height="70"/><rect x="90" y="8" width="1" height="70"/><rect x="98" y="8" width="1" height="70"/><rect x="18" y="66" width="84" height="1"/><rect x="18" y="18" width="84" height="1"/></g>
    <circle cx="60" cy="40" r="34" fill="url(#sbGlow)"/>
    <path d="M60 10L86 40L60 74L34 40Z" fill="url(#sbFace)" stroke="#8a1a1a" stroke-width=".9"/>
    <path d="M60 10L60 30M34 40L46 38M86 40L74 38M60 74L60 60M47 24L54 33M73 24L66 33" stroke="#5a1010" stroke-width=".5"/>
    <path d="M60 18L76 40L60 64L44 40Z" fill="none" stroke="#ff3a2a" stroke-opacity=".18" stroke-width=".6"/>
    <rect x="38" y="34.9" width="44" height="6" fill="#ff2a2a" opacity=".16"/>
    <g class="eyes"><rect x="42" y="36.6" width="36" height="2.6" fill="#ff2a2a"/><rect x="55" y="36.6" width="10" height="2.6" fill="#ffc0b0"/></g>
    <rect class="mouth" x="53" y="53.8" width="14" height="1.2" fill="#ff4a3a" opacity=".85"/>
    <rect width="120" height="100" filter="url(#grain)" opacity=".4"/><rect width="120" height="100" fill="url(#pvig)"/></svg>`,
  wren: `<svg viewBox="18 8 84 68" preserveAspectRatio="xMidYMid slice"><rect width="120" height="100" fill="#0a0d0c"/>
    <g fill="rgba(110,240,140,.06)"><rect x="8" y="20" width="10" height="44"/><rect x="100" y="16" width="10" height="40"/></g>
    <g filter="url(#soft)">
    <path d="M26 100Q26 72 36 54Q32 12 60 9Q88 12 84 54Q94 72 94 100Z" fill="url(#hood)"/>
    <path d="M51 54L51 70Q60 74 69 70L69 54Z" fill="url(#skinM)"/><path d="M51 60Q60 68 69 60L69 66Q60 72 51 66Z" fill="rgba(0,0,0,.45)"/>
    <path d="M40 64Q60 76 80 64L83 76Q60 88 37 76Z" fill="#5a3a2a"/><path d="M42 70Q60 80 78 70" fill="none" stroke="#3a2418" stroke-width="1"/>
    ${head({skin:'skinM', jaw:2, iris:'#3a5a44', brow:'#2a1a12', lip:'#7a4c40'})}
    <path d="M36 54Q33 14 60 11Q87 14 84 54Q82 30 74 22Q60 15 46 22Q38 30 36 54Z" fill="#2c2c34"/>
    <path d="M46 22Q60 15 74 22" fill="none" stroke="rgba(150,160,175,.3)" stroke-width=".8"/>
    <g fill="#1c2124" stroke="#4a5258" stroke-width=".8"><circle cx="52" cy="26.5" r="4"/><circle cx="68" cy="26.5" r="4"/></g>
    <g fill="rgba(110,240,140,.25)"><circle cx="52" cy="26.5" r="2.6"/><circle cx="68" cy="26.5" r="2.6"/></g>
    <path d="M56 26.5H64" stroke="#4a5258" stroke-width="1"/>
    <path d="M40 46Q42 57 53 57" fill="none" stroke="#2d3337" stroke-width="1.3"/><ellipse cx="54" cy="57" rx="1.6" ry="1.2" fill="#41484d"/>
    <rect x="37" y="41" width="5" height="8" rx="1.5" fill="#2a3034"/><circle cx="39.5" cy="43" r=".7" fill="#6ef08c"/>
    <rect y="68" width="120" height="32" fill="url(#ulight)"/>
    </g>
    <g opacity=".55"><rect x="18" y="30" width="84" height="1.5" fill="#ff4ad5"/><rect x="18" y="47" width="84" height="1" fill="#3fd2ff"/><rect x="60" y="60" width="42" height="2" fill="#ff4ad5" opacity=".6"/></g>
    ${fx}</svg>`
};

/* pixel-art pipeline: render vector art small, dither to a limited palette, scale up hard-edged */
const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function pixelate(x, w, h, lv, tint, cut, str = 1) {
  const d = x.getImageData(0, 0, w, h), a = d.data, st = 255 / (lv - 1);
  for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) {
    const i = (y * w + X) * 4, t = (BAYER[(y & 3) * 4 + (X & 3)] / 16 - .47) * st * str;
    for (let c = 0; c < 3; c++) a[i + c] = Math.max(0, Math.min(255, Math.round((a[i + c] * tint[c] + t) / st) * st));
    a[i + 3] = cut ? (a[i + 3] > 110 ? 255 : 0) : 255;
  }
  x.putImageData(d, 0, 0);
}
function svgImg(str) {
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(str); });
}
const PW = 64, PH = 52;
function variant(src, k, blink) {
  let v = src.replace(/<svg ([^>]*)>/, (m, at) => `<svg xmlns="http://www.w3.org/2000/svg" width="${PW * 4}" height="${PH * 4}" ${at}><defs>${DEFS}</defs>`)
    .replace('class="mouth"', `class="mouth" transform="translate(0 54.4) scale(1 ${k}) translate(0 -54.4)"`);
  if (blink) v = v.replace('class="eyes"', 'class="eyes" transform="translate(0 37.9) scale(1 .1) translate(0 -37.9)"');
  return v;
}
async function build(who) {
  const fr = [];
  for (const [k, b] of [[.12, 0], [.45, 0], [.75, 0], [1, 0], [.12, 1]]) {
    const im = await svgImg(variant(faces[who], k, b));
    const c = document.createElement('canvas'); c.width = PW; c.height = PH;
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    x.drawImage(im, 0, 0, PW, PH);
    pixelate(x, PW, PH, 9, [.84, .98, 1.1], false, .75);
    fr.push(c);
  }
  return fr;
}
return {faces, build, pixelate, svgImg, PW, PH, DEFS};
})();
