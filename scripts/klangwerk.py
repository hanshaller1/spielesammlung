"""Gemeinsame Klangbausteine für totenglocke-klang.py und zuckerzauber-klang.py."""
import json, re, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 24000
rng = np.random.default_rng(1313)
PUBLIC = Path(__file__).resolve().parent.parent / "public"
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


def present(x, level=0.21):
    # Alle Melodiestimmen gleich laut, gemessen im hörbaren Bereich.
    y = filt(x, "high", 250)[: int(0.28 * SR)]
    return finish(np.tanh(x * level / np.sqrt((y**2).mean())), peak=0.92)


def save(game, bank, shots, loops):
    """Schreibt die Klangdatei und ihre Tabelle zwischen die Marken in score.js."""
    pieces, table, at = [], {}, 0.0

    def put(x):
        nonlocal at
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
    with wave.open(str(PUBLIC / game / bank), "wb") as out:
        out.setparams((1, 2, SR, 0, "NONE", ""))
        out.writeframes((np.clip(data, -1, 1) * 32600).astype("<i2").tobytes())
    rows = "".join("  " + k + ": " + json.dumps(v) + ",\n" for k, v in table.items())
    score = PUBLIC / game / "score.js"
    code = score.read_text(encoding="utf8")
    block = "const instruments = {\n" + rows + "};\n"
    code = re.sub(r"(// <instrumente>\n).*?(// </instrumente>)", lambda m: m[1] + block + m[2], code, flags=re.S)
    score.write_text(code, encoding="utf8")
    print(bank, round(len(data) / SR, 1), "s", round(len(data) * 2 / 1e6, 2), "MB")
