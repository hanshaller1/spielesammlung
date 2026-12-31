"""Erzeugt public/zuckerzauber/backstube.wav, die Instrumente von Zuckerzauber.

Alle Klänge werden berechnet, es gibt keine fremden Aufnahmen.
Aufruf: python3 scripts/zuckerzauber-klang.py (benötigt numpy und scipy)
"""
from klangwerk import *


def clap():
    # Drei Hände, die fast gleichzeitig klatschen.
    x = noise(0.3, 750, 6500, 0.04)
    for d, a in ((0.007, 0.8), (0.015, 0.9)):
        n = int(d * SR)
        x[n:] += a * noise(0.3, 900, 5200, 0.045)[: len(x) - n]
    return finish(room(np.tanh(1.3 * x), 0.22, 0.5, 5000))


def jingle():
    t = axis(0.22)
    x = sum(a * np.sin(TAU * f * t) for f, a in ((5230, 0.5), (6710, 0.6), (7930, 0.5), (9240, 0.35)))
    x = (x * 0.4 + rng.standard_normal(len(t)) * 0.7) * (np.exp(-t / 0.03) + 0.3 * np.exp(-t / 0.08))
    return finish(filt(x, "high", 3800))


def blown(m):
    # Pfeifton mit sofortigem Ansatz.
    t = axis(0.9)
    x = sum(a * np.sin(TAU * hz(m) * k * t + 0.05 * k * np.sin(TAU * 5 * t) * np.minimum(1, t * 4)) for k, a in ((1, 1), (2, 0.42), (3, 0.3), (4, 0.09)))
    x *= 0.62 * np.exp(-t / 0.5) + 0.5 * np.exp(-t / 0.09)
    x += 0.5 * filt(rng.standard_normal(len(t)), "low", 5000) * np.exp(-t / 0.012)
    return finish(room(x, 0.16), fade=0.15)


ukulele = lambda m: string(m, 0.6, lambda k: k**-1.15 * abs(np.sin(k * 0.62)) + 0.01, lambda k: 0.22 / k**0.4, 1e-4, 18, knock=0.4, knock_hz=3500, mix=0.12)
shots = {
    "bumm": [(0, drum(0.42, 165, 62, 0.022, 0.12, 0.5, 3200, 1.3, 0.1))],
    "topf": [(0, drum(0.32, 330, 215, 0.02, 0.09, 0.6, 5000, 1.2, 0.14))],
    "klatsch": [(0, clap())],
    "holz": [(0, finish(modal(86, 0.13, [(1, 1, 0.022), (2.42, 0.5, 0.012), (4.3, 0.25, 0.006)], 0.5, 8000, mix=0.05), fade=0.03))],
    "schelle": [(0, jingle())],
    "triangel": [(96, modal(96, 1.2, [(1, 1, 0.5), (1.51, 0.5, 0.35), (2.37, 0.5, 0.3), (3.6, 0.3, 0.2)], 0.2, 9000, mix=0.15))],
    "bass": [(m, string(m, 0.7, lambda k: k**-1.3, lambda k: 0.26 / k**0.45, 1e-4, 18, knock=0.3, knock_hz=1200, mix=0.05)) for m in (40,)],
    "ukulele": [(m, ukulele(m)) for m in (60, 69)],
}
leads = {
    # Eine Melodiestimme je Welt, dazu die Spieluhr des Menüs.
    "glockenspiel": ((79, 88), lambda m: modal(m, 1.0, [(1, 1, 0.5), (2, 0.3, 0.35), (2.76, 0.5, 0.2), (5.4, 0.25, 0.08)], 0.3, 10000, 0.0006, 0.18)),
    "marimba": ((67, 76), lambda m: modal(m, 0.8, [(1, 1, 0.26), (2, 0.18, 0.18), (3.95, 0.5, 0.08), (9.2, 0.2, 0.03)], 0.5, 5000, 0.0005, 0.14)),
    "xylofon": ((79, 88), lambda m: modal(m, 0.6, [(1, 1, 0.13), (3, 0.6, 0.06), (6.1, 0.3, 0.025)], 0.7, 9000, mix=0.14)),
    "spieluhr": ((79, 88), lambda m: modal(m, 1.0, [(1, 1, 0.42), (2, 0.6, 0.36), (3, 0.25, 0.25), (5.98, 0.4, 0.12)], 0.3, 9000, 0.0008, 0.2)),
    "panfloete": ((70, 79), blown),
    "drehorgel": ((70, 79), lambda m: modal(m, 0.8, [(1, 1, 0.45), (2, 0.8, 0.42), (3, 0.35, 0.35), (4, 0.45, 0.3), (6, 0.15, 0.2), (8, 0.15, 0.15)], 0.3, 7000, 0.0022, 0.14)),
    "kalimba": ((67, 76), lambda m: modal(m, 0.9, [(1, 1, 0.36), (2, 0.25, 0.28), (5.6, 0.45, 0.06), (8.9, 0.15, 0.03)], 0.6, 4500, 0.0004, 0.16)),
    "toypiano": ((74, 83), lambda m: modal(m, 0.9, [(1, 1, 0.34), (2.03, 0.55, 0.3), (3.1, 0.45, 0.22), (4.6, 0.3, 0.12), (6.9, 0.2, 0.06)], 0.6, 8000, 0.0009, 0.14)),
    "steeldrum": ((70, 79), lambda m: modal(m, 0.9, [(1, 1, 0.36), (2, 0.85, 0.28), (3.01, 0.45, 0.18), (4.1, 0.35, 0.12), (5.2, 0.15, 0.08)], 0.4, 6000, 0.0024, 0.2)),
    # Eigene Stimmen der Spielmodi.
    "banjo": ((67, 76), lambda m: string(m, 0.7, lambda k: k**-0.7 * abs(np.sin(k * 0.35)) + 0.02, lambda k: 0.17 / k**0.25, 1e-4, 24, knock=0.6, knock_hz=6000, mix=0.08)),
    "melodika": ((70, 79), lambda m: string(m, 0.8, lambda k: k**-0.75 * (1 if k % 2 else 0.55), lambda k: 0.5 / k**0.1, 0, 20, knock=0.25, knock_hz=5000, detune=0.0016, mix=0.12)),
    "pfeife": ((79, 88), lambda m: modal(m, 0.8, [(1, 1, 0.45), (2, 0.16, 0.3), (3, 0.05, 0.2)], 0.35, 9000, 0.0009, 0.2)),
    "klingel": ((79, 88), lambda m: modal(m, 1.0, [(1, 1, 0.5), (2.01, 0.7, 0.42), (3.98, 0.4, 0.24), (6.4, 0.2, 0.1)], 0.3, 10000, 0.0026, 0.2)),
    "katze": ((67, 76), lambda m: modal(m, 0.8, [(k, k**-0.6 * (0.06 + np.exp(-(((k * hz(m) - 820) / 300) ** 2)) + 0.7 * np.exp(-(((k * hz(m) - 1650) / 380) ** 2)) + 0.25 * np.exp(-(((k * hz(m) - 3000) / 500) ** 2))), 0.36) for k in range(1, 14)], 0.4, 4000, 0.0022, 0.16)),
}
for name, (zones, make) in leads.items():
    shots[name] = [(m, present(make(m))) for m in zones]
loops = {
    "akkordeon": [(m, *pad(m, 1.6, lambda k: k**-0.9 / (1 + (k * hz(m) / 2600) ** 2), 0.0035)) for m in (57, 67)],
    "miau": [(m, *pad(m, 1.8, lambda k: k**-0.75, 0.006, [(750, 220, 1), (1500, 300, 0.6), (2900, 420, 0.15)])) for m in (64, 74)],
    "floete": [(m, *pad(m, 1.6, lambda k: {1: 1, 2: 0.45, 3: 0.2, 4: 0.08}.get(k, 0.004), 0.002)) for m in (70, 79)],
}
save("zuckerzauber", "backstube.wav", shots, loops)
