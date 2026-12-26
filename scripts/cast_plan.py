# What each of the cast's Ludo runs becomes (scripts/cast_fit.py): n frames kept for each stretch between its paintings,
# fps, and what it is wired to. Left out, a run is the way between its paintings (inbetween 'a>b'), played backwards for
# the way back. wire(*stretches of frames) gives the character's wiring, or a list of (character, wiring).
# loop: True samples the run evenly in time; span limits it to some of Ludo's frames; char overrides the run's own.
def ib(fps, *keys):       # each stretch to its key; a tuple of keys shares the stretch
    return lambda *s: {'inbetween': {k: list(x) for ks, x in zip(keys, s) for k in ((ks,) if isinstance(ks, str) else ks)},
                       'ibFps': {k: fps for ks in keys for k in ((ks,) if isinstance(ks, str) else ks)}}
def loop(name, fps, base): return lambda a: {'loops': {name: {'frames': a, 'fps': fps, 'from': base}}}
def both(*fs): 
    def w(*s):
        o = {}
        for f in fs:
            for k, v in f(*s).items(): o[k] = {**o.get(k, {}), **v} if isinstance(v, dict) else v
        return o
    return w
def to(ch, f): return lambda *s: [(ch, f(*s))]

PLAN = {
 # Inês
 # (the run's first frames swing her further the wrong way before she comes round: from the fifth on only)
 'ines_turn_front': dict(n=9, wire=lambda a: {'viewTurn': {'front': a[4:]}, 'turnLR': a[4::2] + [k + '~' for k in a[:3:-2]], 'turnFps': 22}),
 'ines_talk_a': dict(off=True, n=8, wire=ib(20, 'ines>ines_talk')),   # turns her head away from the listener first: the way back (b, then a, reversed) serves both ways
 'ines_talk_b': dict(n=[7, 8], wire=lambda a, b: ib(20, 'ines_talk>ines_talk2', 'ines_talk2>ines', 'ines>ines_talk')(a, b, b[:1:-1] + a[2::-1])),
 'ines_talk_c': dict(n=[7, 8], wire=ib(20, 'ines_talk>ines_talk4', 'ines_talk4>ines')),
 'ines_idles': dict(n=[8, 8], wire=ib(15, 'ines_idle2>ines', 'ines>ines_idle4')),
 'ines_eyeroll': dict(n=8, wire=ib(18, 'ines>ines_eyeroll')),
 'ines_ropes_fall': dict(n=12, wire=ib(16, 'ines_tied>ines_free')),
 # Rui
 'rui_talk_hand': dict(n=[6, 6], wire=ib(20, 'rui>rui_talk', 'rui_talk>rui_talk2')),
 'rui_sip': dict(n=9, wire=lambda a: both(ib(18, 'rui>rui_idle2'), lambda a: {'inbetween': {'rui_idle2>rui_talk': a[::-2] + ['rui'], 'rui_idle2>rui_talk2': a[::-2] + ['rui']}, 'ibFps': {'rui_idle2>rui_talk': 20, 'rui_idle2>rui_talk2': 20}})(a)),
 'rui_eyes': dict(n=9, wire=lambda a: both(ib(16, 'rui>rui_idle3'), lambda a: {'inbetween': {'rui_idle3>rui_talk': a[::-2] + ['rui'], 'rui_idle3>rui_talk2': a[::-2] + ['rui']}, 'ibFps': {'rui_idle3>rui_talk': 20, 'rui_idle3>rui_talk2': 20}})(a)),
 # Teixeira
 'cop_visit_neck': dict(n=9, wire=ib(18, 'cop_visit>cop_visit_talk')),
 'cop_key_offer': dict(n=9, wire=ib(16, 'cop_visit>cop_visit_key')),
 'cop_door_shock': dict(n=7, wire=ib(24, 'npc_phone_door1>npc_phone_door_shock')),
 'cop_door_watch': dict(n=8, wire=ib(16, 'npc_phone_door1>npc_phone_door3')),
 'cop_door_blush_run': dict(char='npc_phone', n=9, wire=ib(16, 'npc_phone_door1>npc_phone_door_blush')),
 # Vasco
 'vasco_kneel_down_run': dict(n=[7, 7], wire=lambda a, b: {'inbetween': {k + '>vasco_kneel_down': a + b for k in ('vasco', 'vasco_idle2', 'vasco_tender', 'vasco_fluster', 'vasco_delight', 'vasco_deflate')}, 'ibFps': {k + '>vasco_kneel_down': 20 for k in ('vasco', 'vasco_idle2', 'vasco_tender', 'vasco_fluster', 'vasco_delight', 'vasco_deflate')}}),
 'vasco_clapper_give_run': dict(n=8, wire=ib(18, ('vasco_clapper_hold>vasco_clapper_give', 'vasco_clapper_talk>vasco_clapper_give'))),
 'vasco_clapper_lift_run': dict(n=10, wire=ib(16, 'vasco_clapper_lift>vasco_clapper_hold')),
 'vasco_stand_hand_out': dict(n=9, wire=lambda a: ib(16, 'vasco_stand_up>vasco_hand_out')(a[:6])),
 'vasco_coffee_sip_run': dict(n=9, wire=ib(15, 'vasco_coffee>vasco_coffee_sip')),
 'vasco_climb_out': dict(n=[10, 9], rim=[(.619, .544), (.544, .03)],   # (how deep the pit's rim cuts him, S.climbOut)
    wire=lambda a, b: {'climbA': a, 'climbB': b}),
 'vasco_climb_up': dict(n=8, wire=lambda a: {'climbC': a}),
 # Duarte
 'du_play_loop': dict(loop=True, n=16, wire=loop('play', 11, 'npc_guitar')),
 'du_visit_gesture': dict(off=True, n=7, span=(0, 20), wire=lambda a: {'inbetween': {'guitar_visit>' + a[-1]: a[:-1]}, 'ibFps': {'guitar_visit>' + a[-1]: 18}, 'talk': [a[-1], 'guitar_visit']}),
 'du_talk_hand': dict(n=8, wire=ib(20, ('npc_guitar>npc_guitar_talk1', 'npc_guitar>npc_guitar_talk2', 'npc_guitar>npc_guitar_talk3', 'npc_guitar>npc_guitar_wink'))),
 'du_fado_arm': dict(n=9, wire=ib(18, 'npc_guitar>duarte_play2')),
 # Amália
 'am_talk_gesture': dict(n=8, wire=ib(22, 'amalia_idle2>amalia_talk')),
 'am_talk_start': dict(n=8, wire=ib(22, 'amalia>amalia_talk')),
 'am_idle_shift': dict(n=9, wire=ib(13, 'amalia>amalia_idle2')),
 'am_sing_loop': dict(loop=True, n=16, wire=lambda a: {'poses': {'sing4': {'frames': ['amalia_sing4'] + a, 'fps': 9, 'loop': 1}}}),
 'am_sing_clutch': dict(n=10, wire=ib(14, 'amalia_sing4>amalia_sing5')),
 'am_toast_raise': dict(n=9, wire=ib(15, 'amalia_idle2>amalia_toast')),
 # Lino
 'lino_pour_offer': dict(n=[8, 8], wire=lambda a, b: ib(15, 'npc_lino>npc_lino_b', 'npc_lino_b>npc_lino_talkr')(a, b[:6]) | {}),   # (the last two raise the glass on the wrong side)
 'lino_wipe': dict(loop=True, n=16, wire=lambda a: {'idle': ['npc_lino', a + a, 'npc_lino_b']}),
 'lino_unhook': dict(n=[8, 12], wire=lambda a, b: {'poses': {'unhook': {'frames': ['lino_reach'] + a + ['lino_reach2'] + b + ['lino_carry1'], 'fps': 12}, 'hang': {'frames': ['lino_carry1'] + b[::-1] + ['lino_reach2'] + a[::-1] + ['lino_reach'], 'fps': 12}}}),
 'lino_carry_to_play': dict(n=10, wire=lambda a: {'poses': {'settle': {'frames': a + ['lino_bass1'], 'fps': 14}}}),
 'lino_bass_play': dict(loop=True, n=20, wire=lambda a: {'poses': {'bass': {'frames': ['lino_bass1'] + a, 'fps': 10, 'loop': 1}}}),
 # Celeste
 'celeste_talk_arms': dict(n=[8, 8], wire=ib(22, 'celeste_talk>celeste', 'celeste>celeste_talk2')),
 'celeste_arms_fold': dict(n=9, wire=ib(16, 'celeste>celeste_idle2')),
 'celeste_wring_loop': dict(loop=True, n=18, wire=loop('wring', 9, 'celeste_wring_full')),
 'celeste_basket_talk_run': dict(n=8, wire=ib(20, 'celeste_basket>celeste_basket_talk')),
 'celeste_sheet_down': dict(off=True, n=10, wire=ib(15, 'celeste_wring_full>celeste')),
 'pair_wring_twist': dict(n=[8, 8], wire=lambda a, b: {'pairRun': {'pair_wring_1>pair_wring_3': a + ['pair_wring_2'] + b}, 'pairRunFps': {'pair_wring_1>pair_wring_3': 14}}),
 # Zé
 'ze_talk_open': dict(stand=True, n=7, wire=ib(22, 'ze>ze_talk')),
 'ze_burst_stand': dict(n=9, wire=ib(18, 'ze_burst>ze_talk')),
 'ze_give_knife': dict(n=9, wire=lambda a: {'poses': {'give': {'frames': a + ['ze_give'], 'fps': 18}}}),
 'ze_toss_sardine': dict(n=[8, 7], wire=lambda a, b: {'poses': {'toss': {'frames': a[:6] + ['ze_toss'] + b + ['ze_talk'], 'fps': 20}}}),
 # Lacerda
 'lac_robe_surge': dict(n=7, wire=lambda a: ib(22, 'robe_command>robe_surge')(a[3:])),   # (the first three twist him to the front)
 'lac_robe_command': dict(n=9, wire=lambda a: ib(20, ('robe_idle>robe_command', 'robe_idle2>robe_command'))(a[3:4])),   # (the others turn his head and raise the wrong hand)
 'lac_robe_lunge': dict(n=9, wire=lambda a: {'poses': {'lungeRun': {'frames': a + ['robe_grab'], 'fps': 20}}}),
 'lac_tug_loop': dict(loop=True, n=16, wire=lambda a: {'poses': {'tug': {'frames': ['pair_lacerda_grab'] + a, 'fps': 11, 'loop': 1}}}),
 # 'lac_talk_hand': the face turns to the front and loses its moustache on the way
 # Tomás
 'to_sweep': dict(n=[6, 6], wire=lambda a, b: {'loops': {'sweep': {'frames': ['tomas_sweepL'] + a + ['tomas_sweep'] + b + ['tomas_sweepR'] + b[::-1] + ['tomas_sweep'] + a[::-1], 'fps': 10, 'from': 'tomas_sweepL'}}}),
 'to_sweep_stop': dict(n=[4, 6], wire=lambda a, b: {'inbetween': {'tomas_sweepL>tomas': a + b, 'tomas_sweep>tomas': b}, 'ibFps': {'tomas_sweepL>tomas': 16, 'tomas_sweep>tomas': 16}}),
 'to_talk': dict(n=7, wire=ib(20, 'tomas>tomas_talk')),
 'to_kneel_run': dict(n=16, wire=ib(12, 'tomas_night_empty>tomas_kneel')),
 'to_night_talk_run': dict(n=7, wire=ib(17, 'tomas_night>tomas_night_talk2')),
 # Abílio
 'ab_shout_wide': dict(stand=True, n=7, wire=ib(22, 'abilio_idle2>abilio_shout1')),
 'ab_shout_swap': dict(n=7, wire=ib(22, 'abilio_shout1>abilio_shout2')),
 'ab_ear_cup': dict(n=8, wire=ib(18, 'abilio_idle2>abilio')),
 'ab_take_read': dict(n=12, wire=ib(16, 'abilio_idle2>abilio_read_pad')),
 'ab_point_up': dict(n=9, wire=ib(22, 'abilio_idle2>abilio_point')),
 # the cat
 'pessoa_wake_sit': dict(n=9, wire=ib(12, ('pessoa_sleep>pessoa_sit', 'pessoa_sleep2>pessoa_sit'))),
 'pessoa_spring': dict(n=6, wire=ib(16, 'pessoa_sit>pessoa_jump')),
 # the rooms' own figures
 'w1_scrub': dict(loop=True, n=14, wire=lambda a: {'inbetween': {'npc_washer1>npc_washer1_scrub2': a + a}, 'ibFps': {'npc_washer1>npc_washer1_scrub2': 10}}),
 'w2_scrub': dict(loop=True, n=14, wire=lambda a: {'inbetween': {'npc_washer2>npc_washer2_scrub2': a + a}, 'ibFps': {'npc_washer2>npc_washer2_scrub2': 10}}),
 'w1_slap': dict(n=[9, 7], wire=lambda a, b: {'inbetween': {'npc_washer1>npc_washer1_wring': a + ['npc_washer1_b'] + b, 'npc_washer1_wring>npc_washer1': []}, 'ibFps': {'npc_washer1>npc_washer1_wring': 14}}),
 'w1_shock_run': dict(n=6, wire=ib(18, 'npc_washer1>npc_washer1_shock')),
 'laundry_shirt_to_arm': dict(n=9, wire=ib(16, tuple(f'{a}>npc_laundry_{b}' for a in ('npc_laundry', 'npc_laundry_peg') for b in ('talk1', 'talk2', 'talk3', 'glance')))),
 'rosa_call_run': dict(n=8, wire=ib(18, 'npc_fish>npc_fish_b')),
 'mender1_mend': dict(off=True, loop=True, n=16, wire=lambda a: {'idle': ['npc_mender1', a + a, a + a, 'npc_mender1_b']}),
 'mender2_net_up': dict(n=9, wire=ib(14, 'npc_mender2>npc_mender2_b')),
 'nun_kneel': dict(n=12, wire=ib(12, 'npc_nun>npc_nun_b')),
 'armando_wake': dict(n=7, wire=ib(18, 'npc_bench>npc_bench_b')),
 'cards_turn_to_listen': dict(off=True, n=10, wire=ib(14, 'npc_cards>cards_listen_b')),
 # Alan
 'write_loop': dict(loop=True, n=14, wire=lambda a: {'writeLoop': a}),
 'ring_strike': dict(n=6, wire=ib(24, 'alan_ring>alan_strike')),
 'ring_ready_up': dict(n=8, wire=ib(18, 'alan_ring_ready>alan_ring')),
 'vasco_card_in': dict(n=9, wire=lambda a: {'pairRunIn': {'pair_vasco_card': a}, 'pairRunFps': {'in:pair_vasco_card': 18}}),
 'vasco_fragment_in': dict(n=9, wire=lambda a: {'pairRunIn': {'pair_vasco_fragment': a}, 'pairRunFps': {'in:pair_vasco_fragment': 18}}),
 # the walks: one whole stride (cycle: frames a full cycle keeps; their ground is measured on the art)
 # (his first walk was painted with his feet going left and his face looking right: he walked backwards either way)
 'rui_walk': dict(off=True, loop=True, cycle=True, n=12, wire=lambda a: {'walk': a}),
 'rui_side_walk': dict(char='rui', loop=True, cycle=True, n=14, step=.051, wire=lambda a: {'walk': a}),
 'pessoa_walk': dict(loop=True, cycle=True, n=10, wire=lambda a: {'walk': a}),
 'lino_walk_cycle': dict(off=True, loop=True, cycle=True, n=12, wire=lambda a: {'walkRun': a}),
 'lino_carry_cycle': dict(off=True, loop=True, cycle=True, n=12, wire=lambda a: {'carryRun': a}),
}
