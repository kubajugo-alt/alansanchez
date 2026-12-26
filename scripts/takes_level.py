#!/usr/bin/env python3
"""The takes of one effect brought to one loudness (VOI-014, docs/SOUND.md). They had been levelled by their peak, so a take
with one sharp tick was up to 11 dB weaker to the ear than the next: one step in four jumped out or vanished. Measured by
the loudest 50 ms; a sharp tick is rounded off (soft limit) rather than left to hold the rest down. Footsteps, besides:
one step per file (whatever of the next step was left at the end of a take made every fourth step a double one), let go
with a short fade, and every floor at the same level.

  python3 scripts/takes_level.py [--measure]     (run once on the originals: git has them)
"""
import glob, os, re, subprocess, sys
import numpy as np

SR = 44100
DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'audio/sfx')
STEPS = {'step_wood': -19, 'step_stone': -19, 'step_cobble': -19.5, 'step_tile': -19, 'step_wet': -20.5, 'step_deck': -18.5}
OTHERS = ['cabin_drip', 'pigeons', 'trowel_scrape', 'quay_slap', 'drip_echo', 'dial_click', 'water_rise', 'pour', 'ladder_creak']


def load(f):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()


def save(a, f):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-codec:a', 'libmp3lame', '-q:a', '3', f], input=a.astype(np.float32).tobytes(), check=True)


def env(a, s):
    n = max(1, int(SR * s)); return np.sqrt(np.maximum(np.convolve(a * a, np.ones(n) / n, 'same'), 0))


loud = lambda a: 20 * np.log10(env(a, 0.05).max() + 1e-9)
takes = lambda n: sorted(f for f in glob.glob(f'{DIR}/{n}*.mp3') if re.fullmatch(n + r'(_\d+)?\.mp3', os.path.basename(f)))


def limit(a, top=0.7):
    """over top the wave is rounded, never cut"""
    k = top * 0.6; b = np.abs(a); o = b > k
    r = a.copy(); r[o] = np.sign(a[o]) * (k + (top - k) * np.tanh((b[o] - k) / (top - k))); return r


def to(a, db):
    for _ in range(8): a = limit(a * 10 ** ((db - loud(a)) / 20))
    return a


def one_step(a):
    e = env(a, 0.008); i = int(np.argmax(e[:int(SR * 0.09)])); g = i + int(SR * 0.1)
    # the next hit: a rise again, 100 ms on or later
    end = len(a)
    if len(e) > g:
        low = np.minimum.accumulate(e[i:])
        for j in range(g, len(e)):
            if e[j] > e[i] * 0.13 and e[j] > low[j - i] * 1.7:
                end = i + int(np.argmin(e[i:j])); break
    a = a[:max(end, int(SR * 0.09))].copy(); o = min(len(a) // 2, int(SR * 0.05)); a[-o:] *= np.linspace(1, 0, o) ** 1.5
    return a


if __name__ == '__main__':
    do = '--measure' not in sys.argv
    for n in list(STEPS) + OTHERS:
        fs = takes(n); A = [load(f) for f in fs]; was = [loud(a) for a in A]
        if do:
            if n in STEPS: A = [to(one_step(a), STEPS[n]) for a in A]
            else: m = float(np.median(was)); A = [to(a, m + np.clip(w - m, -1.2, 1.2)) for a, w in zip(A, was)]
            for a, f in zip(A, fs): save(a, f)
        now = [loud(load(f)) for f in fs]
        print(n.ljust(14), 'spread %4.1f -> %4.1f dB ' % (max(was) - min(was), max(now) - min(now)), ' '.join('%.0f>%.0f' % x for x in zip(was, now)), 'ms ' + ' '.join('%d' % (len(a) / SR * 1000) for a in A))
