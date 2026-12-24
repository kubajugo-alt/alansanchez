import re
# how many people a painting holds, where it isn't one (or two in a `rigid` painting); 0: nobody (a tram)
COUNT=[(r'^(npc_cards|cards_listen|npc_couple|npc_tourists)',2),(r'^prop_tram|^alan_bn_boxers|^pessoa_(jump|eat|walk|lu_pessoa_(walk|spring))',0)]
STRAIGHT=r'^alan_swim'   # the chest straight below the neck, whatever the painting's outline says
LINK=r'tomas_(sweep|talk)|^tomas$|to_sweep|to_talk|clapper|wring|untie|mallet|strike|ring|npc_washer|basket|npc_mender|ladder|_book|sieve|read|lacerda_grab|celeste_lu'
BIG=r'clapper|abilio.*read|_read|robe_(read|kneel)|basket|pair_duarte_book|sieve|strike|mallet|ring_ready|carry|npc_lino_lu_lino_unhook'
GUITAR=r'^npc_guitar(?!_walk)|^duarte_play|^pair_guitar_lesson|^lino_(bass|carry)|lino_reach2|pair_ib_guitar_lesson'
def GUITAR_ANG(k): return 88 if 'carry' in k else 25 if 'reach2' in k else 32 if 'lino_bass' in k else 46
BLUEBOOK=r'^ines'
def cat(x,y,rx,ry): return dict(P=[[x,y,1,x,y]],cat=1)
def fix(k,s):
    w,h=s['w'],s['hh']
    if k.startswith('npc_tourists'):
        return dict(kh=0,k=[1,0]) if k=='npc_tourists' else dict(kh=0,k=[1,0])
    # the cat: no head movement, his flank rises and falls
    if re.match(r'pessoa_sleep',k): return dict(P=[[.62*w,.62*h,.42*h]],kh=0,cat=[.38*w,.42*h,.30*w,.30*h])
    if re.match(r'pessoa_(sit|lu_pessoa_wake)',k): return dict(P=[[.62*w,.2*h,.30*h]],kh=0,cat=[.45*w,.58*h,.26*w,.18*h])
    if k.startswith('npc_bench'): return dict(dx=.12,ry=.42)
    if k=='maria_sleep': return dict(kh=0)            # her head lies on her hands
    if k.startswith('alan_asleep'): return dict(kh=0)  # and his on his arms
    if re.match(r'npc_couple$',k): return dict(kh=.4)
    if re.match(r'npc_(washer1_(howl|lift)|laundry_peg)',k): return dict(kh=.6)
    if re.match(r'guitar_floor\d',k): # bare-chested: the guitar is the colour of his skin, so it is placed by hand (from his head, in head heights)
        b=[-.16,1.55]
        return dict(nohands=1,KH=[[b[0],b[1],.68,.62]]+[[b[0]+.71*t,b[1]-.71*t,.16,.16] for t in(.8,1.05,1.3,1.55,1.8,2.05,2.3)]+[[-.55,1.35,.3,.3]])
    return None
RUNS=r'_lu_|^alan_bt_|^ze_(dr|un)\d|_w24_|walk[67]_|_bn_tw'   # numbered frames of one motion
