"""Erzeugt public/totenglocke/gruft.wav, die Instrumente der Totenglocke.

Alle Klänge werden berechnet, es gibt keine fremden Aufnahmen. Das Skript
schreibt auch die Lage der Klänge zwischen die Marken in score.js.
Aufruf: python3 scripts/totenglocke-klang.py (benötigt numpy und scipy)
"""
import json, re, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 24000
rng = np.random.default_rng(1313)
WEB = Path(__file__).resolve().parent.parent / "public" / "totenglocke"
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
axis = lambda s: np.arange(int(s * SR)) / SR


def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x)


def finish(x, peak=0.9, fade=0.06, attack=0.0008):
    x = x - x.mean() * 0
    n, a = int(fade * SR), max(2, int(attack * SR))
    x[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2
    x[:a] *= np.linspace(0, 1, a)
    return x * peak / np.abs(x).max()


def room(x, mix, seconds=1.1, dark=2600):
    t = axis(seconds)
    ir = filt(rng.standard_normal(len(t)) * np.exp(-5.5 * t / seconds), "low", dark)
    ir[: int(0.011 * SR)] = 0
    ir /= np.sqrt((ir**2).sum())
    return x + mix * fftconvolve(x, ir)[: len(x)]


def modal(m, seconds, parts, knock=0.0, knock_hz=2500, detune=0.0, mix=0.16):
    """parts: Frequenzverhältnis, Lautstärke, Abklingzeit."""
    t, f = axis(seconds), hz(m)
    x = np.zeros(len(t))
    for r, a, d in parts:
        for s in (-detune, detune) if detune else (0,):
            if f * r * (1 + s) < SR * 0.45:
                x += a * np.sin(TAU * f * r * (1 + s) * t + (0 if s <= 0 else 0.7)) * np.exp(-t / d)
    if knock:
        x += knock * np.abs(x[: SR // 10]).max() * filt(rng.standard_normal(len(t)), "low", knock_hz) * np.exp(-t / 0.006)
    return finish(room(x, mix))


TAU = 2 * np.pi


def string(m, seconds, amp, decay, stiff=0.0, partials=34, **kw):
    ks = range(1, partials)
    return modal(m, seconds, [(k * np.sqrt(1 + stiff * k * k), amp(k), decay(k)) for k in ks], **kw)


def pad(m, seconds, amp, spread, formants=None):
    """Nahtlose Schleife: verbreiterte Obertöne mit zufälliger Phase."""
    n = int(seconds * SR)
    f = np.fft.rfftfreq(n, 1 / SR)
    spec = np.zeros(len(f))
    k = 1
    while hz(m) * k < SR * 0.42:
        c, w = hz(m) * k, hz(m) * k * spread + 0.4
        spec += amp(k) * np.exp(-(((f - c) / w) ** 2)) / np.sqrt(w)
        k += 1
    if formants:
        spec *= 0.04 + sum(a * np.exp(-(((f - c) / w) ** 2)) for c, w, a in formants)
    x = np.fft.irfft(spec * np.exp(1j * TAU * rng.random(len(f))), n)
    x = x / (np.sqrt((x**2).mean()) * 5.2)
    x = np.tanh(x * 1.1) / 1.1
    guard = int(0.03 * SR)
    return np.concatenate([x[-guard:], x, x[:guard]]), (0.03, 0.03 + n / SR)


def noise(seconds, lo, hi, d):
    t = axis(seconds)
    return filt(filt(rng.standard_normal(len(t)), "high", lo), "low", hi) * np.exp(-t / d)


def drum(seconds, top, low, sweep, d, skin, skin_hz, grit=1.6, mix=0.2):
    t = axis(seconds)
    phase = TAU * (low * t + (top - low) * sweep * (1 - np.exp(-t / sweep)))
    x = np.sin(phase) * np.exp(-t / d) + 0.33 * np.sin(phase * 1.58) * np.exp(-t / (d * 0.45))
    x += skin * noise(seconds, 180, skin_hz, 0.022)
    return finish(room(np.tanh(x * grit), mix, 0.7, 1500))


def rim():
    # Kettenschlag: heller, kurzer Schlag auf zwei und vier.
    x = 0.9 * noise(0.42, 700, 7500, 0.045)
    t = axis(0.42)
    for f, a, d in [(331, 0.9, 0.05), (518, 0.6, 0.06), (1173, 0.3, 0.09), (1871, 0.24, 0.11), (2917, 0.15, 0.08)]:
        x += a * np.sin(TAU * f * t) * np.exp(-t / d)
    return finish(room(np.tanh(1.4 * x), 0.25, 0.6, 3500))


bell_parts = [(0.5, 0.55, 2.4), (1, 0.8, 1.7), (1.19, 0.65, 1.3), (1.5, 0.35, 1.0), (2, 0.75, 0.95), (2.51, 0.3, 0.6),
              (2.66, 0.22, 0.5), (3.01, 0.28, 0.42), (4.17, 0.2, 0.28), (5.43, 0.14, 0.17), (6.8, 0.1, 0.1)]
shots = {
    "pauke": [(0, drum(0.85, 128, 49, 0.035, 0.24, 0.7, 2600))],
    "trommel": [(0, drum(0.5, 210, 92, 0.025, 0.13, 0.8, 3400))],
    "kette": [(0, rim())],
    "knochen": [(0, finish(modal(91, 0.09, [(1, 1, 0.012), (2.3, 0.6, 0.008), (4.1, 0.3, 0.005)], 0.7, 8000, mix=0), fade=0.02))],
    "sand": [(0, finish(noise(0.1, 4200, 10500, 0.018), fade=0.03))],
    "glocke": [(50, modal(50, 3.4, bell_parts, 0.4, 5000, 0.0007, 0.3))],
    "gong": [(38, modal(38, 3.0, [(1, 1, 1.6), (1.47, 0.7, 1.2), (2.09, 0.6, 1), (2.56, 0.5, 0.8), (3.4, 0.4, 0.6), (4.6, 0.3, 0.4)], 0.5, 900, 0.002, 0.5))],
    "bass": [(m, string(m, 1.3, lambda k: k**-1.15 * (1 if k > 1 else 0.8), lambda k: 0.55 / k**0.4, 1e-4, 26, knock=0.25, knock_hz=900, mix=0.08)) for m in (33,)],
    "cello": [(m, string(m, 0.42, lambda k: k**-0.95 / (1 + (k / 13) ** 4), lambda k: 0.13 / k**0.2, 0, 30, knock=0.22, knock_hz=1800, detune=0.0014, mix=0.22)) for m in (40, 50)],
}
leads = {
    # Neun Melodiestimmen, eine je Kapitel. Jeder Anschlag ist sofort da.
    "hackbrett": lambda m: string(m, 1.05, lambda k: k**-0.75 * abs(np.sin(k * 0.41)) + 0.02, lambda k: 0.42 / k**0.45, 3e-4, 26, knock=0.5, knock_hz=6000, detune=0.0012),
    "wasser": lambda m: modal(m, 1.05, [(1, 1, 0.42), (2, 0.35, 0.3), (3.93, 0.55, 0.16), (9.1, 0.25, 0.05)], 0.5, 3500, 0.001, 0.3),
    "spieluhr": lambda m: modal(m, 1.05, [(1, 0.8, 0.5), (2, 0.8, 0.42), (3, 0.2, 0.3), (5.98, 0.5, 0.2), (11.6, 0.25, 0.07)], 0.4, 8000, 0.0006, 0.2),
    "glas": lambda m: modal(m, 1.05, [(1, 1, 0.55), (2.01, 0.5, 0.45), (2.76, 0.4, 0.4), (5.4, 0.4, 0.22), (8.9, 0.22, 0.1)], 0.3, 9000, 0.0009, 0.34),
    "harfe": lambda m: string(m, 1.05, lambda k: k**-1.1 * abs(np.sin(k * 0.8)) + 0.01, lambda k: 0.45 / k**0.55, 1e-4, 20, knock=0.45, knock_hz=3000, mix=0.22),
    "cembalo": lambda m: string(m, 1.05, lambda k: k**-0.42 * (0.5 + 0.5 * abs(np.cos(k * 0.9))), lambda k: 0.4 / k**0.32, 1e-4, 34, knock=0.35, knock_hz=9000, detune=0.0006),
    "laute": lambda m: string(m, 1.05, lambda k: k**-0.8 * abs(np.sin(k * 0.55)) * np.exp(-((k - 3) / 9) ** 2) + 0.01, lambda k: 0.24 / k**0.35, 2e-4, 26, knock=0.8, knock_hz=2600, detune=0.0016),
    "klavier": lambda m: string(m, 1.05, lambda k: k**-1.25 * abs(np.sin(k * 0.39)) + 0.004, lambda k: 0.55 / k**0.5, 4e-4, 22, knock=0.55, knock_hz=1800, detune=0.0005, mix=0.24),
    "turmspiel": lambda m: modal(m, 1.05, [(0.5, 0.35, 0.6), (1, 1, 0.55), (1.19, 0.3, 0.4), (2, 0.85, 0.42), (3, 0.4, 0.25), (4, 0.4, 0.2), (6.1, 0.2, 0.09)], 0.5, 8000, 0.0008, 0.26),
}


def present(x, level=0.21):
    # Alle Melodiestimmen gleich laut, gemessen im hörbaren Bereich.
    y = filt(x, "high", 250)[: int(0.28 * SR)]
    return finish(np.tanh(x * level / np.sqrt((y**2).mean())), peak=0.92)


for name, make in leads.items():
    shots[name] = [(m, present(make(m))) for m in (58, 67)]
loops = {
    "streicher": [(m, *pad(m, 2.4, lambda k: k**-1.05 / (1 + (k * hz(m) / 2300) ** 2), 0.0075)) for m in (41, 53, 65)],
    "chor": [(m, *pad(m, 2.4, lambda k: k**-0.8, 0.009, [(420, 170, 1), (900, 190, 0.5), (2500, 420, 0.12)])) for m in (53, 65)],
    "orgel": [(m, *pad(m, 2.0, lambda k: {1: 1, 2: 0.8, 3: 0.35, 4: 0.5, 6: 0.22, 8: 0.25}.get(k, 0.02), 0.0016)) for m in (45, 57)],
    "bogen": [(m, *pad(m, 2.0, lambda k: k**-0.85 / (1 + (k * hz(m) / 3000) ** 2), 0.0028)) for m in (58, 67)],
}

pieces, table, at = [], {}, 0.0


def put(x):
    global at
    start = at
    gap = np.zeros(int(0.02 * SR))
    pieces.extend([x, gap])
    at += (len(x) + len(gap)) / SR
    return start


for name, zones in shots.items():
    table[name] = [[m, round(put(x), 5), round(len(x) / SR, 4)] for m, x in zones]
for name, zones in loops.items():
    table[name] = []
    for m, x, (a, b) in zones:
        start = put(x)
        table[name].append([m, round(start, 5), round(len(x) / SR, 4), round(start + a, 5), round(start + b, 5)])

data = np.concatenate(pieces)
with wave.open(str(WEB / "gruft.wav"), "wb") as out:
    out.setparams((1, 2, SR, 0, "NONE", ""))
    out.writeframes((np.clip(data, -1, 1) * 32600).astype("<i2").tobytes())
rows = "".join("  " + k + ": " + json.dumps(v) + ",\n" for k, v in table.items())
score = WEB / "score.js"
code = score.read_text(encoding="utf8")
code = re.sub(r"(// <instrumente>\n).*?(// </instrumente>)", lambda m: m[1] + "const instruments = {\n" + rows + "};\n" + m[2], code, flags=re.S)
score.write_text(code, encoding="utf8")
print("gruft.wav", round(len(data) / SR, 1), "s", round(len(data) * 2 / 1e6, 2), "MB")
