"""Erzeugt public/totenglocke/gruft.wav, die Instrumente der Totenglocke.

Alle Klänge werden berechnet, es gibt keine fremden Aufnahmen. Das Skript
schreibt auch die Lage der Klänge zwischen die Marken in score.js.
Aufruf: python3 scripts/totenglocke-klang.py (benötigt numpy und scipy)
"""
from klangwerk import *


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
    # Eigene Stimmen der Spielmodi.
    "drehleier": lambda m: string(m, 1.05, lambda k: k**-0.5 * (0.35 + 0.65 * abs(np.sin(k * 0.7))), lambda k: 0.6 / k**0.15, 0, 26, knock=0.5, knock_hz=5000, detune=0.0024),
    "krypta": lambda m: modal(m, 1.05, [(0.5, 0.5, 0.6), (1, 1, 0.5), (2, 0.35, 0.3), (2.41, 0.4, 0.34), (5.12, 0.35, 0.1), (8.3, 0.15, 0.04)], 0.55, 3500, 0.0011, 0.34),
    "amboss": lambda m: modal(m, 0.9, [(1, 1, 0.3), (2.76, 0.6, 0.22), (5.4, 0.5, 0.16), (8.93, 0.35, 0.08)], 0.7, 10000, 0.0012, 0.2),
    "totenchor": lambda m: modal(m, 1.05, [(k, k**-0.7 * (0.05 + np.exp(-(((k * hz(m) - 520) / 260) ** 2)) + 0.6 * np.exp(-(((k * hz(m) - 1000) / 260) ** 2)) + 0.25 * np.exp(-(((k * hz(m) - 2700) / 500) ** 2))), 0.5) for k in range(1, 18)], 0.45, 3000, 0.0032, 0.34),
}
for name, make in leads.items():
    shots[name] = [(m, present(make(m))) for m in (58, 67)]
loops = {
    "streicher": [(m, *pad(m, 2.4, lambda k: k**-1.05 / (1 + (k * hz(m) / 2300) ** 2), 0.0075)) for m in (41, 53, 65)],
    "chor": [(m, *pad(m, 2.4, lambda k: k**-0.8, 0.009, [(420, 170, 1), (900, 190, 0.5), (2500, 420, 0.12)])) for m in (53, 65)],
    "orgel": [(m, *pad(m, 2.0, lambda k: {1: 1, 2: 0.8, 3: 0.35, 4: 0.5, 6: 0.22, 8: 0.25}.get(k, 0.02), 0.0016)) for m in (45, 57)],
    "bogen": [(m, *pad(m, 2.0, lambda k: k**-0.85 / (1 + (k * hz(m) / 3000) ** 2), 0.0028)) for m in (58, 67)],
}

save("totenglocke", "gruft.wav", shots, loops)
