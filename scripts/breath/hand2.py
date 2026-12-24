import re
COUNT=[(r'^table_empty|x_restaurant_table|cocktail_table|x_museum_buffet',0),(r'^x_gando_family',4),(r'^(gail_derek_table|x_gando_nuns|x_quay_two_old|x_museum_cocktail_pair|x_beach_sandcastle)',2),(r'^duo_',2),(r'^(derek_seated|gail_seated|yeray_|vasco_bed)',1)]
STRAIGHT=r'^$'   # the chest straight below the neck, whatever the painting's outline says
LINK=r'newspaper|old_man_chair|tourist|guidebook|net_mender|_read_|_heave_|_crank_|_pull_|_rub_|crate|lottery|clapper'
BIG=r'old_man_chair|german_tourist|guidebook|crate_carrier|_read_|candelaria|mercedes|pino|cathedral_priest|cathedral_tourist|lottery'
GUITAR=r'^$'
def GUITAR_ANG(k): return 45
BLUEBOOK=r'^$'
def fix(k,s):
    if re.match(r'yeray_(asleep|drunk)_table',k): return dict(kh=0)   # head on his arms, head on his hand
    if k.startswith('x_quay_crate_carrier'): return dict(kh=.3)
    if k.startswith('x_beach_old_man_chair'): return dict(K=[[.66,.34,.20,.17]])   # his newspaper
    return None
RUNS=r'_\d\d$'   # numbered frames of one motion
