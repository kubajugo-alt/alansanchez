#!/usr/bin/env python3
"""The voices ahead in the passages under the Carmo (js/story/passages.js): recorded clean, made distant here, because the
engine has no filter for a single voice.      python3 scripts/deep_voices.py <folder with the clean *_deep_*.mp3>
Writes audio/voice/<id>.mp3 (in place of the clean one, which stays where it was). First room: mostly echo, dull; second:
distant but clear; third: close, a little of the vault on it. Each room rises a little towards its far end."""
import re, subprocess, sys, os
src = sys.argv[1]
#        low-pass, high-pass, dry, echoes (delay ms | decay), level (LUFS)
ROOM = {1: (950, 220, .55, '130|290|520|860|1300', '.62|.50|.40|.28|.18', -29.5),
        2: (2500, 160, .8, '110|240|430|700', '.40|.30|.20|.12', -26),
        3: (6500, 90, 1., '90|190|340', '.20|.13|.07', -22.5)}
LINES = {1: ['ines_deep_1', 'lacerda_deep_1'], 2: ['ines_deep_2', 'lacerda_deep_2', 'ines_deep_3', 'lacerda_deep_3', 'ines_deep_4', 'lacerda_deep_4'],
         3: ['ines_deep_5', 'lacerda_deep_5', 'ines_deep_6', 'lacerda_deep_6', 'lacerda_deep_7']}
for room, ids in LINES.items():
    lp, hp, dry, dl, dc, lufs = ROOM[room]
    for i, id_ in enumerate(ids):
        f = os.path.join(src, id_ + '.mp3')
        if not os.path.exists(f): print('missing', f); continue
        if os.path.abspath(f) == os.path.abspath(f'audio/voice/{id_}.mp3'): sys.exit('give the folder of the clean takes, not audio/voice itself')
        up = 2.0 * i / max(1, len(ids) - 1)
        af = f'apad=pad_dur={1.5 if room < 3 else .5},highpass=f={hp},lowpass=f={lp},lowpass=f={lp * 1.6:.0f},aecho={dry}:0.9:{dl}:{dc}'
        # measured, then brought to its level by one gain (loudnorm guesses wrong on a line of a second or two)
        m = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', af + ',ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
        gain = lufs + up - float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1])
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f'{af},volume={gain:.2f}dB,alimiter=limit=0.7:level=0', '-ac', '1', '-ar', '44100', '-b:a', '64k', f'audio/voice/{id_}.mp3'], check=True); print(id_, room)
