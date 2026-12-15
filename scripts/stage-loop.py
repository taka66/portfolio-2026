"""Render a measured phrase from an original recording. Requires NumPy and ffmpeg.
Usage: python3 scripts/stage-loop.py asa ~/Music/LastCall-Asa-*/asa-glass.flac
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

# BPM, bars, latest permitted end (before the recorded break or fade).
phrases = {"asa": (106.44, 16, 42), "ten": (102.69, 16, 46), "kawa": (130.26, 24, 46.5)}
track, source = sys.argv[1:]
bpm, bars, end = phrases[track]
rate = 44100
pcm = ["-f", "f32le", "-ar", str(rate), "-ac", "2"]
ff = ["ffmpeg", "-v", "error"]
x = np.frombuffer(subprocess.check_output(ff + ["-i", source, *pcm, "-"]), "<f4").reshape(-1, 2)
length = round(rate * bars * 240 / bpm)
# Overlap the lead-in and tail over half a beat. Match both timbre and
# dynamics around the cut without removing any samples from the phrase.
fade = round(rate * 30 / bpm)
hop = 441
mono = x.mean(axis=1)
def features(y):
    windows = np.lib.stride_tricks.sliding_window_view(y, 1764)[::hop]
    amplitude = np.abs(np.fft.rfft(windows * np.hanning(1764)))
    return np.log1p(amplitude[:, :480].reshape(len(windows), 60, 8).mean(2))

limit = min(len(x), round(rate * end)) - length
if limit < 4 * fade:
    sys.exit("Recording too short for the specified loop")
left, right = features(mono[:limit]), features(mono[length:length + limit])
cost = ((left - right) ** 2).mean(1)
# Don't choose a quiet gap simply because its spectrum matches.
cost += np.maximum(0, 0.24 - np.minimum(left.mean(1), right.mean(1))) ** 2 * 6
span = round(fade / hop)
scores = np.convolve(cost, np.hanning(3 * span), mode="valid")
# Keep both edges away from drum attacks and long rests.
for index in range(len(scores)):
    i = (index + 2 * span) * hop
    rms = np.sqrt(np.mean(x[i - 6 * 2205:i + 6 * 2205].reshape(12, -1) ** 2, axis=1))
    scores[index] += 100 * np.maximum(0, .033 - rms).sum()
    scores[index] += 15 * np.max(np.abs(x[i] - x[i - 1]))
start = (np.argmin(scores) + 2 * span) * hop
loop = x[start:start + length].copy()
angle = np.linspace(0, np.pi / 2, fade)[:, None]
loop[-fade:] = loop[-fade:] * np.cos(angle) + x[start - fade:start] * np.sin(angle)
dest = Path(__file__).resolve().parents[1] / "public" / "arcade" / (track + ".mp3")
print(track, "start", start / rate, "seconds", length / rate)
subprocess.run(ff + ["-y", *pcm, "-i", "-", "-af", "loudnorm=I=-18:TP=-2:LRA=8",
                     "-ar", str(rate), "-b:a", "192k", str(dest)],
               input=loop.astype("<f4").tobytes(), check=True)
