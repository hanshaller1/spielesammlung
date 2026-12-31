"""Komponiert die Tonspur der beiden Introfilme (9 s) und mischt sie ein.

Nutzt nur die Instrumente aus gruft.wav. Akzente des Films: 3 s Schwung,
5 s Glocke, 6 s Titel. Das Motiv H-Fis-G-Fis setzt das Titelmenü fort.
Aufruf: python3 scripts/totenglocke-intro.py (benötigt numpy, scipy, ffmpeg)
"""
import json, re, subprocess, tempfile, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly

WEB = Path(__file__).resolve().parent.parent / "public" / "totenglocke"
SR, LONG = 24000, 9
rng = np.random.default_rng(666)
table = (WEB / "score.js").read_text(encoding="utf8").split("// <instrumente>")[1].split("// </instrumente>")[0]
kit = {m[1]: json.loads(m[2]) for m in re.finditer(r"  (\w+): (\[\[.*\]\]),\n", table)}
with wave.open(str(WEB / "gruft.wav")) as f:
    bank = np.frombuffer(f.readframes(f.getnframes()), "<i2") / 32768
mix = np.zeros((SR * (LONG + 4), 2))
filt = lambda x, kind, f, axis=0: sosfilt(butter(2, f, kind, fs=SR, output="sos"), x, axis=axis)


def play(name, at, midi, volume, pan=0.0, length=0.0, attack=0.0, release=0.8, backwards=False):
    zone = min(kit[name], key=lambda z: abs(z[0] - midi))
    rate = 2 ** ((midi - zone[0]) / 12) if midi else 1
    if len(zone) > 3:
        t = np.arange(int((length + release) * SR)) / SR
        p = zone[3] + (t * rate) % (zone[4] - zone[3])
        env = np.minimum(1, t / max(attack, 0.005)) ** 1.5 * np.clip((length + release - t) / release, 0, 1)
    else:
        t = np.arange(int(zone[2] / rate * SR)) / SR
        p, env = zone[1] + t * rate, 1
    x = np.interp(p * SR, np.arange(len(bank)), bank) * env * volume
    if backwards:
        x, at = x[::-1], at - len(x) / SR
    i = max(0, int(at * SR))
    x = x[max(0, -int(at * SR)):][: len(mix) - i]
    side = (pan + 1) * np.pi / 4
    mix[i : i + len(x)] += np.outer(x, (np.cos(side), np.sin(side)))


def chord(at, length, notes, volume, attack):
    for j, m in enumerate(notes):
        for name, share in (("chor", 1), ("streicher", 0.8)):
            play(name, at, m, volume * share, (j - 1.5) * 0.45, length, attack, 1.0)


H = 35
# Aus der Tiefe: ein Orgelton, darüber H und C gleichzeitig.
play("orgel", 0, H, 0.55, 0, 5.4, 2.2)
chord(0, 2.7, (H + 12, H + 13, H + 18), 0.3, 2.6)
for t, v in ((0.0, 0.4), (0.3, 0.22), (1.0, 0.5), (1.3, 0.28), (2.0, 0.62), (2.3, 0.36)):
    play("pauke", t, 0, v)
for t, m in ((0.5, H + 36), (1.0, H + 31), (1.5, H + 32), (2.0, H + 31), (2.5, H + 25)):
    play("krypta", t, m, 0.34, -0.25)
play("gong", 3.0, H + 3, 0.5, backwards=True)
play("glocke", 3.0, H + 12, 0.4, 0.3, backwards=True)
# Der Schwung: schwere Schläge im halben Tempo, der Bass sinkt.
chord(3, 1.7, (H + 12, H + 15, H + 19, H + 24), 0.42, 0.04)
chord(5, 0.8, (H + 6, H + 13, H + 17, H + 24), 0.5, 0.03)
chord(6, 2.2, (H + 12, H + 15, H + 19, H + 24), 0.52, 0.03)
play("orgel", 6, H, 0.7, 0, 2.2, 0.05)
for t, m in ((3, H), (4, H - 2 + 12), (5, H + 6), (5.5, H + 1), (6, H)):
    play("bass", t, m, 0.9)
    play("cello", t, m + 12, 0.7, -0.3)
for t, m, v in ((3, H + 12, 0.95), (5, H + 13, 0.8), (6, H + 12, 1.0)):
    play("glocke", t, m, v)
    play("gong", t, H, 0.75)
for t, v in ((3, 1), (3.75, 0.45), (4, 0.75), (4.75, 0.45), (5, 1), (5.25, 0.5), (5.5, 0.8), (5.75, 0.6), (6, 1.1), (7, 0.7), (7.75, 0.35), (8, 0.6)):
    play("pauke", t, 0, v)
for t in (3.5, 4.5, 5.5, 6.5, 7.5):
    play("kette", t, 0, 0.42, 0.2)
# Das Totenmotiv, von Chorstimme und Gruftglocke gemeinsam.
for t, m in ((3, H + 24), (3.5, H + 27), (4, H + 26), (4.5, H + 24), (5, H + 25), (5.5, H + 30), (6, H + 36), (6.67, H + 31), (7, H + 32), (7.5, H + 31), (8, H + 24)):
    play("totenchor", t, m, 0.5, 0.15)
    play("krypta", t, m - 12, 0.4, -0.15)

t = np.arange(len(mix)) / SR
wind = filt(rng.standard_normal((len(mix), 2)), "low", 420) * (0.05 + 0.35 * np.clip(t / 3, 0, 1) ** 3 * (t < 3))[:, None]
hall = np.exp(-t[: 3 * SR] / 0.75)
tail = [fftconvolve(mix[:, k], filt(rng.standard_normal(3 * SR), "low", 1500) * hall)[: len(mix)] for k in (0, 1)]
tail = np.stack(tail, 1)
x = mix + wind + tail * 0.42 * np.sqrt((mix**2).mean() / (tail**2).mean())
x = filt(filt(x, "low", 5200), "high", 28)
x = np.tanh(x * 0.62 / np.sqrt((x[: LONG * SR] ** 2).mean()) * 0.35)[: LONG * SR]
x *= (np.clip((LONG - t[: LONG * SR]) / 0.8, 0, 1) ** 1.3)[:, None]
x = resample_poly(x, 2, 1)
x *= 0.89 / np.abs(x).max()
with tempfile.TemporaryDirectory() as tmp:
    sound = Path(tmp) / "intro.wav"
    with wave.open(str(sound), "wb") as f:
        f.setparams((2, 2, 2 * SR, 0, "NONE", ""))
        f.writeframes((x * 32767).astype("<i2").tobytes())
    for film in ("intro.mp4", "hoch.mp4"):
        new = Path(tmp) / film
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(WEB / film), "-i", str(sound), "-map", "0:v", "-map", "1:a",
                        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", str(LONG), "-movflags", "+faststart", str(new)], check=True)
        (WEB / film).write_bytes(new.read_bytes())
