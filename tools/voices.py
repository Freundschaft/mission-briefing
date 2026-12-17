"""Pre-renders every spoken line of the briefing and the game into small MP3 files in voices/.

The voice is Piper's LJSpeech model (public-domain training data); each character gets its own
pitch, speed and effects on top, so one recorded voice becomes four characters.

Setup, once:
    python -m venv tts && tts/Scripts/pip install piper-tts numpy     (tts/bin/pip on Mac or Linux)
    download en_US-ljspeech-high.onnx and .onnx.json from
    https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/ljspeech/high
Then, from the repo:
    tts/Scripts/python tools/voices.py path/to/en_US-ljspeech-high.onnx            (all lines)
    tts/Scripts/python tools/voices.py path/to/en_US-ljspeech-high.onnx --sample   (one line per character)
Needs ffmpeg on the PATH. Lines whose MP3 already exists are skipped, so after editing a line only that one is made again.
"""
import json, math, re, subprocess, sys, wave
from pathlib import Path
import numpy as np
from piper import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'voices'
SPEAKERS = {'OPTIMA': 'optima', 'SABLE': 'sable', 'Wren': 'wren', 'Foreman': 'foreman', 'Rigger': 'rigger'}


def key(who, text):
    """FNV-1a over UTF-16 code units; voice.js computes the same to find a line's file."""
    h = 0x811C9DC5
    b = (who + '|' + text).encode('utf-16-le')
    for i in range(0, len(b), 2):
        h = ((h ^ (b[i] | b[i + 1] << 8)) * 0x01000193) & 0xFFFFFFFF
    return f'{h:08x}'


def js_strings(src):
    """Every single-quoted JS string literal, unescaped."""
    for m in re.finditer(r"'((?:[^'\\\n]|\\.)*)'", src):
        yield re.sub(r"\\(.)", r"\1", m.group(1))


def collect():
    lines = {}
    brief = (ROOT / 'index.html').read_text(encoding='utf-8')
    for m in re.finditer(r"\{who:'(\w+)',\s*text:'((?:[^'\\]|\\.)*)'\}", brief):
        lines[key(m.group(1), re.sub(r"\\(.)", r"\1", m.group(2)))] = (m.group(1), re.sub(r"\\(.)", r"\1", m.group(2)))
    game = (ROOT / 'game.html').read_text(encoding='utf-8')
    for s in js_strings(game):
        m = re.match(r'(OPTIMA|SABLE|Wren|Foreman|Rigger): (.+)', s)
        if m:
            who = SPEAKERS[m.group(1)]
            lines[key(who, m.group(2))] = (who, m.group(2))
    return lines


def say_text(text):
    """What the voice actually reads: stage directions dropped, names and numbers made pronounceable."""
    t = re.sub(r'\[[^\]]*\]', '', text)
    for a, b in [('R-7', 'R seven'), ('F-12', 'F twelve'), ('OPTIMA', 'Optima'), ('SABLE', 'Sable'), ('Halden-4', 'Halden four'),
                 ('VMs', 'V Ms'), ('VM', 'V M'), ('95%', 'ninety-five percent'), ('—', ', '), ('…', '...')]:
        t = t.replace(a, b)
    return t.strip()


# ---------- effects, all at 22050 Hz mono float ----------
SR = 22050


def resample(x, factor):
    """Play faster by `factor` (raises pitch and shortens), with linear interpolation."""
    n = int(len(x) / factor)
    return np.interp(np.arange(n) * factor, np.arange(len(x)), x)


def biquad(x, kind, f, q=0.707):
    w = 2 * math.pi * f / SR
    a = math.sin(w) / (2 * q)
    c = math.cos(w)
    if kind == 'lp':
        b0, b1, b2 = (1 - c) / 2, 1 - c, (1 - c) / 2
    elif kind == 'hp':
        b0, b1, b2 = (1 + c) / 2, -(1 + c), (1 + c) / 2
    else:  # band-pass
        b0, b1, b2 = a, 0, -a
    a0, a1, a2 = 1 + a, -2 * c, 1 - a
    b0, b1, b2, a1, a2 = b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0
    y = np.zeros_like(x)
    x1 = x2 = y1 = y2 = 0.0
    for i, v in enumerate(x):
        o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2, x1, y2, y1 = x1, v, y1, o
        y[i] = o
    return y


def delay_mod(x, base_ms, depth_ms, rate):
    t = np.arange(len(x))
    d = (base_ms + depth_ms * np.sin(2 * math.pi * rate * t / SR)) * SR / 1000
    return np.interp(t - d, t, x, left=0)


def room(x, mix=.2):
    y = np.copy(x)
    for ms, g in [(29, .5), (37, .45), (43, .4), (53, .35)]:
        d = int(ms * SR / 1000)
        e = np.zeros(len(x) + d * 8)
        e[:len(x)] = x
        for i in range(d, len(e)):
            e[i] += e[i - d] * g
        y = y + mix * .25 * e[:len(x)]
    return y


def ring(x, f, mix):
    return x * (1 - mix + mix * np.sin(2 * math.pi * f * np.arange(len(x)) / SR))


def crush(x, bits):
    q = 2 ** (bits - 1)
    return np.round(x * q) / q


CHAR = {
    # pitch: playback factor (above 1 is higher); length: Piper speed (above 1 is slower), before the pitch change
    'optima': dict(pitch=1.12, length=1.12, fx=lambda x: room(.6 * x + .3 * delay_mod(x, 12, 4, .9) + .3 * delay_mod(x, 19, 5, .6), .35)),
    'sable': dict(pitch=.72, length=.95, fx=lambda x: room(biquad(np.tanh(2.2 * ring(x, 55, .55)) * .6, 'lp', 2600), .3)),
    'foreman': dict(pitch=.86, length=.82, fx=lambda x: crush(biquad(biquad(np.tanh(1.8 * ring(x, 95, .9)), 'hp', 300), 'lp', 3200), 6)),
    'wren': dict(pitch=.97, length=.92, fx=lambda x: radio(x)),
    # the Rigger: a small robot, high and quick, with a chirpy buzz and a cheap speaker
    'rigger': dict(pitch=1.38, length=.85, fx=lambda x: room(crush(biquad(np.tanh(1.6 * ring(x, 140, .45)), 'hp', 380), 7), .12)),
}


def radio(x):
    rng = np.random.default_rng(7)
    y = biquad(biquad(np.tanh(2.5 * x), 'hp', 450), 'lp', 2800)
    y = y + rng.normal(0, .02, len(y))                       # static
    for _ in range(max(1, len(y) // SR)):                    # a few crackles
        i = rng.integers(0, len(y) - 400)
        y[i:i + 300] += rng.normal(0, .25, 300)
    return y


def render(voice, who, text, path):
    c = CHAR[who]
    cfg = SynthesisConfig(length_scale=c['length'] * c['pitch'], noise_scale=.6, noise_w_scale=.7)
    audio = np.concatenate([ch.audio_int16_array.astype(np.float32) / 32768 for ch in voice.synthesize(say_text(text), syn_config=cfg)])
    audio = resample(audio, c['pitch'])
    audio = c['fx'](audio)
    audio = audio / (np.max(np.abs(audio)) + 1e-6) * .9
    wav = path.with_suffix('.wav')
    with wave.open(str(wav), 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
        f.writeframes((audio * 32767).astype(np.int16).tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(wav), '-ac', '1', '-b:a', '40k', str(path)], check=True)
    wav.unlink()


def main():
    model = sys.argv[1]
    voice = PiperVoice.load(model)
    lines = collect()
    if '--sample' in sys.argv:
        seen, pick = set(), {}
        for k, (who, text) in lines.items():
            if who not in seen and len(text) > 60:
                seen.add(who); pick[k] = (who, text)
        lines = pick
    OUT.mkdir(exist_ok=True)
    for k, (who, text) in lines.items():
        path = OUT / f'{k}.mp3'
        if path.exists():
            continue
        print(who, '|', text[:70])
        render(voice, who, text, path)
    if '--sample' not in sys.argv:
        (OUT / 'index.json').write_text(json.dumps(sorted(collect().keys())), encoding='utf-8')
        for f in OUT.glob('*.mp3'):
            if f.stem not in lines:
                print('removing unused', f.name); f.unlink()


if __name__ == '__main__':
    main()
