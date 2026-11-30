"""Setup-pose fix: lower the chin so Thor looks straight ahead instead of up.
Rotates bones in the setup pose (Spine y-up: negative = clockwise = chin down for a right-facing head)."""
import json, sys
PATH = sys.argv[1]
FIX = {"neck": -4.0, "head": -15.0}
d = json.load(open(PATH))
for b in d["bones"]:
    if b["name"] in FIX: b["rotation"] = round(b.get("rotation", 0) + FIX[b["name"]], 2)
json.dump(d, open(PATH, "w"), indent=1)
print("pose_fix", FIX)
