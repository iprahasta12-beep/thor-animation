# v6: idles back (track 0) + FX loops from your art (hammer GIF on track 1, eye GIF on track 2).
from spine_anim import wave
EVENTS = ["sfx_grip"]
LIMITS = {"spine": 1.5, "head": 4}
D = 4.0; P = D / 2
def breath(d): return {"chest": {"scale": [(0, 1, 1), (d * 0.43, 1.015, 1), (d, 1, 1)], "translate": [(0, 0, 0), (d * 0.43, 1.5, 0), (d, 0, 0)]},
                       "spine": {"rotate": [(0, 0), (d * 0.43, -0.6), (d, 0)]}}
def cape(k=1.0):   # flag wave: down each chain (0.2 s, x1.28 per bone) and across the cape
    out = {}
    for chain, base, off in (("o", 2.0, 0.0), ("m", 2.4, 0.05), ("i", 1.9, 0.25)):
        for seg in range(1, 5):
            out[f"cape_{chain}{seg}"] = {"rotate": wave(round(base * k * 1.28 ** (seg - 1), 3), P, D, 0.25 + off + 0.2 * (seg - 1))}
    return out
def free_arm(k=1.0, ph=0.0):
    return {"shoulder_r": {"rotate": wave(0.7 * k, D, D, 0.9 + ph)}, "forearm_r": {"rotate": wave(1.1 * k, D, D, 1.15 + ph)}, "hand_r": {"rotate": wave(1.6 * k, D, D, 1.4 + ph)}}
def blink(*times):
    ks = [(0, "13_head")]
    for t in times: ks += [(t, "13_head_blink"), (round(t + 0.1, 3), "13_head")]
    return {"head": {"attachment": ks}}
ANIMS = {
 "idle_breath": {"duration": D, "loop": True, "slots": blink(2.6), "bones": {**breath(D), **cape(), **free_arm(),
   "neck": {"rotate": [(0, 0), (1.85, 0.8), (D, 0)]}, "head": {"rotate": [(0, 0), (2.0, 0.4), (D, 0)]},
   "shoulder_l": {"rotate": [(0, 0), (1.7, -1.0), (3.0, 1.0), (D, 0)]}, "hammer": {"rotate": [(0, 0), (2.0, 0.6), (3.3, -0.8), (D, 0)]}}},
 "idle_look": {"duration": D, "loop": True, "slots": blink(0.6, 3.5), "bones": {**breath(D), **cape(), **free_arm(0.8, 0.3),
   "head": {"rotate": [(0, 0), (1.0, -1.8), (2.4, -1.8), (3.6, 0), (D, 0)]}, "neck": {"rotate": [(0, 0), (0.9, -0.6), (2.3, -0.6), (3.5, 0), (D, 0)]},
   "jaw": {"rotate": [(0, 0), (1.2, -1), (3.2, 0), (D, 0)]}}},
 "idle_grip": {"duration": D, "loop": True, "events": [(0.5, "sfx_grip")], "slots": blink(3.0), "bones": {**cape(1.1), **free_arm(1.2),
   "hand_l": {"scale": [(0, 1, 1), (0.5, 0.97, 0.97), (1.0, 1, 1), (D, 1, 1)]},
   "hammer": {"rotate": [(0, 0), (0.4, -1), (1.2, 6), (2.0, -1.5), (2.8, 0), (D, 0)]},
   "shoulder_l": {"rotate": [(0, 0), (0.4, 1.2), (1.2, -2), (2.0, 0.5), (2.8, 0), (D, 0)]},
   "chest": {"translate": [(0, 0, 0), (0.4, -2, 0), (1.0, 0, 0), (D, 0, 0)], "scale": [(0, 1, 1), (1.7, 1.012, 1), (D, 1, 1)]},
   "spine": {"rotate": [(0, 0), (0.4, 0.4), (1.2, -0.5), (2.4, 0), (D, 0)]}}},
 # FX loops: never key a body bone
 "fx_hammer": {"duration": 7.0, "loop": True,                         # your hammer GIF: 22 frames @ 20 fps once, then rest -> every 7 s
   "slots": {"fx_hammer": {"attachment": [(0, "dome"), (1.1, None), (7.0, None)]}},
   "sequences": {"fx_hammer": {"dome": [(0, "once", 0, 0.05)]}}},
 "fx_eyes": {"duration": 9.0, "loop": True,                           # your eye GIF: one burst cycle, 20 frames @ 25 fps, then rest -> every 9 s
   "slots": {"fx_eye_l": {"attachment": [(0, "burst"), (0.8, None)]},
             "fx_eye_r": {"attachment": [(0.04, "burst"), (0.84, None), (9.0, None)]}},
   "sequences": {"fx_eye_l": {"burst": [(0, "once", 0, 0.04)]}, "fx_eye_r": {"burst": [(0.04, "once", 0, 0.04)]}}},
}

# ---------- v56 reactions (track 3, played ADDITIVE over the idle: every value is an offset from the current pose) ----------
def _face(*keys): return {"head": {"attachment": [(0, "13_head")] + list(keys)}}
def _cape(k, t, d):
    out = {}
    for chain, sgn in (("o", 1), ("m", 1), ("i", .7)):
        for seg in range(1, 5):
            a = round(1.1 * k * sgn * seg, 2); tt = round(t + .04 * seg, 3)
            out[f"cape_{chain}{seg}"] = {"rotate": [(0, 0), (tt, a), (round(min(d - .05, tt + .2), 3), -a * .35), (d, 0)]}
    return out
def _hair(k, t, d):
    out = {}
    for n, s in (("hair_1", 1), ("hair_2", 1.3), ("hair_3", 1.6), ("hair_4", 2), ("braid_l2", 1.2), ("braid_l3", 1.6), ("braid_r2", 1.2), ("braid_r3", 1.6)):
        a = round(1.2 * k * s, 2); out[n] = {"rotate": [(0, 0), (round(t + .05, 3), -a), (round(t + .25, 3), a * .5), (d, 0)]}
    return out
def _hit(k, d, shout):
    t1, t2 = .08, round(d * .4, 3)
    b = {"hammer": {"rotate": [(0, 0), (t1, round(6 * k, 2)), (t2, round(1.5 * k, 2)), (d, 0)]},
         "shoulder_l": {"rotate": [(0, 0), (t1, round(-2 * k, 2)), (t2, round(-.5 * k, 2)), (d, 0)]},
         "forearm_l": {"rotate": [(0, 0), (t1, round(-1.5 * k, 2)), (d, 0)]},
         "chest": {"scale": [(0, 1, 1), (t1, round(1 + .01 * k, 4), round(1 + .008 * k, 4)), (d, 1, 1)]},
         "spine": {"rotate": [(0, 0), (t1, round(.5 * k, 2)), (d, 0)]},
         "hand_r": {"scale": [(0, 1, 1), (t1, round(1 - .015 * k, 4), round(1 - .015 * k, 4)), (d, 1, 1)]},
         "head": {"rotate": [(0, 0), (t1, round(1.4 * k, 2)), (round(d * .7, 3), round(.6 * k, 2)), (d, 0)]} if shout else
                 {"rotate": [(0, 0), (.1, round(-1.2 * k, 2)), (t2, round(.6 * k, 2)), (d, 0)]},
         **_cape(k, t1, d), **_hair(k, t1, d)}
    A = {"duration": d, "bones": b}
    if shout: A["slots"] = _face((.05, "13_head_shout"), (round(d * .75, 3), "13_head"))
    return A
ANIMS["hit_s"] = _hit(1.0, .45, False)      # attack hammer impact, power 1-2
ANIMS["hit_m"] = _hit(1.7, .6, False)       # power 3-5
ANIMS["hit_l"] = _hit(2.5, .8, True)        # power 6+ / carried power: chin up + shout
ANIMS["win_s"] = {"duration": 1.0, "slots": _face((.12, "13_head_shout"), (.6, "13_head")), "bones": {
    "hammer": {"rotate": [(0, 0), (.25, 10), (.6, 8), (1.0, 0)]}, "shoulder_l": {"rotate": [(0, 0), (.25, -3), (.6, -2), (1.0, 0)]},
    "hand_l": {"scale": [(0, 1, 1), (.2, .97, .97), (.5, 1, 1)]},
    "head": {"rotate": [(0, 0), (.2, -2.5), (.45, 2), (.75, -.8), (1.0, 0)]}, "chest": {"scale": [(0, 1, 1), (.3, 1.018, 1.012), (1.0, 1, 1)]},
    "shoulder_r": {"rotate": [(0, 0), (.3, 6), (.7, 3), (1.0, 0)]}, "forearm_r": {"rotate": [(0, 0), (.3, -10), (.7, -5), (1.0, 0)]},
    **_cape(1.3, .2, 1.0), **_hair(1.2, .2, 1.0)}}
# big win: v56 pose (hammer 22°), hammer head drawn in front of wrist (hand + bracer).
# in (0.6 s, shout) → hold loop (2.4 s, pose P with energy pulses) → out (0.5 s). P = end pose of "in".
P = {"hammer": 22, "shoulder_l": -8, "forearm_l": -4, "shoulder_r": 12, "forearm_r": -22, "head": 3.5, "spine": -1.2}
def _pose(t_in, d, k=1.0): return {n: {"rotate": [(0, 0), (t_in, round(v * 1.12, 2)), (d, v)]} for n, v in P.items()}
ANIMS["win_big_in"] = {"duration": .6, "slots": _face((.08, "13_head_shout")), "bones": {**_pose(.4, .6),
    "chest": {"scale": [(0, 1, 1), (.35, 1.035, 1.025), (.6, 1.03, 1.02)]}, "hand_r": {"scale": [(0, 1, 1), (.3, .96, .96), (.6, .97, .97)]},
    **{f"cape_{c}{s}": {"rotate": [(0, 0), (round(.25 + .04 * s, 3), round(2.2 * s, 2)), (.6, round(1.6 * s, 2))]} for c in "om" for s in range(1, 5)}}}
ANIMS["win_big_hold"] = {"duration": 2.4, "loop": True, "bones": {
    **{n: {"rotate": [(0, v), (.6, v + (1.5 if n == "hammer" else .4 if n != "head" else .3)), (1.2, v), (1.8, v + (1.5 if n == "hammer" else .4 if n != "head" else .3)), (2.4, v)]} for n, v in P.items()},
    "hand_l": {"rotate": [(0, 0), (.15, .8), (.3, -.6), (.45, .6), (.6, 0), (2.4, 0)]},                 # hammer trembles with energy
    "chest": {"scale": [(0, 1.03, 1.02), (1.2, 1.04, 1.028), (2.4, 1.03, 1.02)]}, "hand_r": {"scale": [(0, .97, .97), (2.4, .97, .97)]},
    **{f"cape_{c}{s}": {"rotate": [(0, round(1.6 * s, 2)), (1.2, round(2.4 * s, 2)), (2.4, round(1.6 * s, 2))]} for c in "om" for s in range(1, 5)}}}
ANIMS["win_out"] = {"duration": .5, "bones": {**{n: {"rotate": [(0, v), (.5, 0)]} for n, v in P.items()},
    "chest": {"scale": [(0, 1.03, 1.02), (.5, 1, 1)]}, "hand_r": {"scale": [(0, .97, .97), (.5, 1, 1)]},
    **{f"cape_{c}{s}": {"rotate": [(0, round(1.6 * s, 2)), (.5, 0)]} for c in "om" for s in range(1, 5)}}}


# ---------- v65 reaction alternatives (additive, track 3) ----------
# HIT styles: hit_1 grip pulse · hit_2 hammer charge · hit_3 chest pump · hit_4 jab · hit_5 head roar · hit_6 recoil · hit_mix_big (6 + 5)
# WIN styles (in / hold loop / out): win1 = win_big_* (v56) · win2 storm · win3 power stance · win4 victory shout · win5 charge & release · win6 thunder lord
def R(*k): return {"rotate": [tuple(x) for x in k]}
def S(*k): return {"scale": [tuple(x) for x in k]}
def _imp(k, t, d): return {**_cape(k, t, d), **_hair(k, t, d)}
ANIMS["hit_1"] = _hit(1.8, .6, False)
ANIMS["hit_2"] = {"duration": .7, "bones": {        # wind-up (hammer lifts) -> snap down toward the board
    "hammer": R((0, 0), (.15, 12), (.27, -7), (.45, -2), (.7, 0)), "shoulder_l": R((0, 0), (.15, -3), (.27, 2.5), (.7, 0)),
    "forearm_l": R((0, 0), (.15, -3), (.27, 2), (.7, 0)), "spine": R((0, 0), (.15, .8), (.28, -1.2), (.7, 0)),
    "head": R((0, 0), (.15, 1), (.28, -2), (.7, 0)), "chest": S((0, 1, 1), (.15, 1.02, 1.015), (.3, .99, 1), (.7, 1, 1)),
    "hand_r": S((0, 1, 1), (.27, .96, .96), (.7, 1, 1)), **_imp(2.2, .27, .7)}}
ANIMS["hit_3"] = {"duration": .75, "bones": {       # chest out, shoulders back, chin up, right fist clench
    "chest": S((0, 1, 1), (.2, 1.045, 1.03), (.45, 1.035, 1.025), (.75, 1, 1)), "spine": R((0, 0), (.2, 1.2), (.75, 0)),
    "shoulder_l": R((0, 0), (.2, 2.5), (.75, 0)), "shoulder_r": R((0, 0), (.2, -4), (.75, 0)), "forearm_r": R((0, 0), (.2, -6), (.75, 0)),
    "head": R((0, 0), (.2, 1.7), (.5, 1.2), (.75, 0)), "hand_r": S((0, 1, 1), (.15, .94, .94), (.6, .97, .97), (.75, 1, 1)),
    "hammer": R((0, 0), (.2, 3), (.75, 0)), **_imp(1.4, .2, .75)}}
ANIMS["hit_4"] = {"duration": .6, "bones": {        # right fist jabs toward the board
    "shoulder_r": R((0, 0), (.12, 26), (.3, 20), (.6, 0)), "forearm_r": R((0, 0), (.12, 14), (.3, 8), (.6, 0)),
    "hand_r": S((0, 1, 1), (.1, .95, .95), (.6, 1, 1)), "spine": R((0, 0), (.12, -1.3), (.6, 0)), "chest": R((0, 0), (.12, -2.5), (.6, 0)),
    "head": R((0, 0), (.12, 1.5), (.6, 0)), "hammer": R((0, 0), (.12, -3), (.6, 0)), **_imp(1.6, .12, .6)}}
ANIMS["hit_5"] = {"duration": .6, "slots": _face((.05, "13_head_shout"), (.45, "13_head")), "bones": {   # head snaps toward the board + roar
    "head": R((0, 0), (.07, 3.8), (.35, 3), (.6, 0)), "neck": R((0, 0), (.07, 2.5), (.35, 2), (.6, 0)),
    "chest": S((0, 1, 1), (.1, 1.025, 1.02), (.6, 1, 1)), "spine": R((0, 0), (.08, .6), (.6, 0)), "hand_r": S((0, 1, 1), (.08, .95, .95), (.6, 1, 1)),
    **_hair(2, .07, .6)}}
ANIMS["hit_6"] = {"duration": .8, "bones": {        # whole upper body kicks back from the impact, cape + hair whip
    "spine": R((0, 0), (.06, 1.5), (.3, -.6), (.8, 0)), "chest": R((0, 0), (.06, 4), (.3, -1.5), (.55, .5), (.8, 0)),
    "head": R((0, 0), (.06, -2.5), (.22, 2.5), (.5, -.5), (.8, 0)), "shoulder_l": R((0, 0), (.06, -5), (.3, 1.5), (.8, 0)),
    "hammer": R((0, 0), (.06, 9), (.3, -3), (.8, 0)), "shoulder_r": R((0, 0), (.06, 5), (.3, -2), (.8, 0)),
    "hand_r": S((0, 1, 1), (.06, .95, .95), (.8, 1, 1)), **_imp(3.2, .06, .8)}}
ANIMS["hit_mix_big"] = {"duration": .8, "slots": _face((.05, "13_head_shout"), (.55, "13_head")), "bones": {**ANIMS["hit_6"]["bones"],
    "head": R((0, 0), (.06, -2), (.2, 3.8), (.45, 3), (.8, 0)), "neck": R((0, 0), (.2, 2.5), (.45, 2), (.8, 0))}}

def _win(name, pose, t_in, hold_d, hold, extra_in=None, face_in=None, out_d=.5, over=1.1, pre=None):
    """in: (optional pre keys) -> pose with overshoot; hold: loop around pose (hold = {bone: [(t, delta)]} added); out: pose -> 0."""
    ib = {}
    for n, v in pose.items():
        L = LIMITS.get(n, 999); k = [(0, 0)] + (pre.get(n, []) if pre else []) + [(round(t_in * .7, 3), round(max(-L, min(L, v * over)), 2)), (t_in, v)]
        ib[n] = R(*k)
    if extra_in: ib.update(extra_in)
    A = {"duration": t_in, "bones": ib}
    if face_in: A["slots"] = _face(*face_in)
    ANIMS[name + "_in"] = A
    hb = {n: R((0, v), (hold_d, v)) for n, v in pose.items()}
    for n, ks in hold.items():
        if isinstance(ks, dict): continue
        base = pose.get(n, 0); hb[n] = R(*[(t, round(base + d, 2)) for t, d in ks])
    hb.update({k: v for k, v in hold.items() if isinstance(v, dict)})
    H = {"duration": hold_d, "loop": True, "bones": hb}
    if face_in: H["slots"] = {"head": {"attachment": [(0, face_in[-1][1])]}}
    ANIMS[name + "_hold"] = H
    ANIMS[name + "_out"] = {"duration": out_d, "bones": {n: R((0, v), (out_d, 0)) for n, v in pose.items()}, "slots": _face()}
def _cape_pose(k): return {f"cape_{c}{s}": round(k * s * (1 if c != "i" else .6), 2) for c in "om" "i" for s in range(1, 5)}
# W2 storm: hammer arm up (head above fist), looks up, roar; hold trembles
P2 = {"hammer": 48, "shoulder_l": -14, "forearm_l": -8, "shoulder_r": 10, "forearm_r": -16, "head": 3.8, "spine": -1.2, **_cape_pose(1.8)}
_win("win2", P2, .7, 2.4, {"hammer": [(0, 0), (.3, 1.5), (.6, -1), (.9, 1.2), (1.2, 0), (1.5, 1.5), (1.8, -1), (2.1, 1), (2.4, 0)],
     "head": [(0, 0), (1.2, -.4), (2.4, 0)], "chest": {"scale": [(0, 1.03, 1.02), (1.2, 1.045, 1.03), (2.4, 1.03, 1.02)]}},
     extra_in={"chest": S((0, 1, 1), (.5, 1.04, 1.03), (.7, 1.03, 1.02))}, face_in=[(.1, "13_head_shout")])
# W3 power stance: shoulders squared, fists tense, slow breath, chin up (white eyes + ground flare in code)
P3 = {"shoulder_l": -3, "shoulder_r": -4, "forearm_r": -5, "head": 2.8, "spine": -1, "hammer": 6, **_cape_pose(1.2)}
_win("win3", P3, 1.0, 3.0, {"head": [(0, 0), (1.5, .6), (3.0, 0)], "spine": [(0, 0), (1.5, -.3), (3.0, 0)],
     "chest": {"scale": [(0, 1.03, 1.02), (1.5, 1.06, 1.04), (3.0, 1.03, 1.02)]}, "hand_r": {"scale": [(0, .95, .95), (3.0, .95, .95)]}},
     extra_in={"chest": S((0, 1, 1), (1.0, 1.03, 1.02)), "hand_r": S((0, 1, 1), (.4, .95, .95))}, over=1.0)
# W4 victory shout: head back + shout held, chest heaves, right fist pumps twice per loop
P4 = {"head": 3.9, "neck": 3, "spine": -1.3, "shoulder_r": 14, "forearm_r": -30, "hammer": 10, "shoulder_l": -3, **_cape_pose(1.5)}
_win("win4", P4, .5, 1.6, {"shoulder_r": [(0, 0), (.2, 14), (.4, 0), (.8, 0), (1.0, 14), (1.2, 0), (1.6, 0)],
     "forearm_r": [(0, 0), (.2, -18), (.4, 0), (.8, 0), (1.0, -18), (1.2, 0), (1.6, 0)],
     "chest": {"scale": [(0, 1.03, 1.02), (.2, 1.05, 1.035), (.5, 1.03, 1.02), (1.0, 1.05, 1.035), (1.3, 1.03, 1.02), (1.6, 1.03, 1.02)]},
     "hand_r": {"scale": [(0, .95, .95), (1.6, .95, .95)]}},
     extra_in={"chest": S((0, 1, 1), (.5, 1.03, 1.02))}, face_in=[(.06, "13_head_shout")])
# W5 charge & release: hunch + head down (0-0.65 s), explode into the W2 storm pose with roar; hold/out = W2
_win("win5", P2, 1.05, 2.4, {}, face_in=[(.66, "13_head_shout")], over=1.15,
     pre={"head": [(.6, -3.5)], "spine": [(.6, 1.3)], "shoulder_l": [(.6, 4)], "shoulder_r": [(.6, -6)], "hammer": [(.6, -8)], "forearm_l": [(.6, 3)]},
     extra_in={"chest": S((0, 1, 1), (.6, .975, .985), (.85, 1.05, 1.035), (1.05, 1.03, 1.02)), "hand_r": S((0, 1, 1), (.6, .93, .93), (1.05, .97, .97))})
del ANIMS["win5_hold"], ANIMS["win5_out"]
# W6 thunder lord: slow majestic rise, hammer high, held almost still
P6 = {"hammer": 62, "shoulder_l": -18, "forearm_l": -10, "shoulder_r": 8, "forearm_r": -12, "head": 3.5, "spine": -1.4, **_cape_pose(2.2)}
_win("win6", P6, 1.4, 3.0, {"hammer": [(0, 0), (.1, .6), (.2, -.5), (.3, .4), (.4, 0), (3.0, 0)], "head": [(0, 0), (1.5, .3), (3.0, 0)],
     "chest": {"scale": [(0, 1.035, 1.025), (1.5, 1.05, 1.035), (3.0, 1.035, 1.025)]}},
     extra_in={"chest": S((0, 1, 1), (1.4, 1.035, 1.025))}, over=1.03)
del ANIMS["win_s"]

# ---------- v66: only H3 (hit) + W5 (win) kept ----------
# W5 pose fixed: hammer stays one clean piece (head beside the fist, never over the forearm): arm swings out + up, hammer near level
P5 = {"hammer": 5, "shoulder_l": -17, "forearm_l": -12, "shoulder_r": 8, "forearm_r": -13,   # v77: win arm swing reduced ~22 %
       "head": 3.8, "spine": -1.2, **_cape_pose(1.8)}
_win("w5", P5, 1.05, 2.4, {"hammer": [(0, 0), (.3, 1.2), (.6, -.8), (.9, 1), (1.2, 0), (1.5, 1.2), (1.8, -.8), (2.1, .8), (2.4, 0)],
     "head": [(0, 0), (1.2, -.4), (2.4, 0)], "chest": {"scale": [(0, 1.03, 1.02), (1.2, 1.045, 1.03), (2.4, 1.03, 1.02)]}},
     face_in=[(.66, "13_head_shout")], over=1.08,
     pre={"head": [(.6, -3.5)], "spine": [(.6, 1.3)], "shoulder_l": [(.6, 4)], "shoulder_r": [(.6, -6)], "hammer": [(.6, -8)], "forearm_l": [(.6, 3)]},
     extra_in={"chest": S((0, 1, 1), (.6, .975, .985), (.85, 1.05, 1.035), (1.05, 1.03, 1.02)), "hand_r": S((0, 1, 1), (.6, .93, .93), (1.05, .97, .97))})
ANIMS["hit"] = ANIMS["hit_3"]
ANIMS["win_in"], ANIMS["win_hold"], ANIMS["win_out"] = ANIMS["w5_in"], ANIMS["w5_hold"], ANIMS["w5_out"]
for _k in [k for k in ANIMS if (k.startswith(("hit_", "win", "w5_")) and k not in ("win_in", "win_hold", "win_out"))]: del ANIMS[_k]


