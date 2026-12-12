# Stage 2 rig in COMPOSITE canvas coords (1247x1788, y down). Root origin = user's project root.
ROOT=(735,1730)
bones=[
 ("root",None,(735,1730),(735,1680),"core"),
 ("spine","root",(850,770),(845,640),"core"),
 ("chest","spine",(845,640),(840,420),"core"),
 ("neck","chest",(840,420),(820,300),"core"),
 ("head","neck",(820,300),(780,90),"core"),
 ("eyes","head",(770,165),(830,160),"face"),
 ("jaw","head",(800,215),(820,290),"face"),
 ("hair_1","head",(680,110),(600,180),"phys"),("hair_2","hair_1",(600,180),(500,250),"phys"),
 ("hair_3","hair_2",(500,250),(400,330),"phys"),("hair_4","hair_3",(400,330),(310,480),"phys"),
 ("braid_l1","head",(720,250),(760,340),"phys"),("braid_l2","braid_l1",(760,340),(800,430),"phys"),
 ("braid_l3","braid_l2",(800,430),(810,520),"phys"),("braid_l4","braid_l3",(810,520),(800,590),"phys"),
 ("braid_r1","head",(880,260),(910,340),"phys"),("braid_r2","braid_r1",(910,340),(940,420),"phys"),("braid_r3","braid_r2",(940,420),(975,500),"phys"),
 ("fur_l1","chest",(750,380),(600,360),"phys"),("fur_l2","fur_l1",(600,360),(460,470),"phys"),
 ("fur_r1","chest",(960,380),(1020,430),"phys"),("fur_r2","fur_r1",(1020,430),(1050,530),"phys"),
 ("cape_o1","chest",(470,500),(330,700),"cape"),("cape_o2","cape_o1",(330,700),(200,950),"cape"),("cape_o3","cape_o2",(200,950),(110,1220),"cape"),("cape_o4","cape_o3",(110,1220),(150,1520),"cape"),
 ("cape_m1","chest",(540,560),(450,760),"cape"),("cape_m2","cape_m1",(450,760),(370,1000),"cape"),("cape_m3","cape_m2",(370,1000),(300,1260),"cape"),("cape_m4","cape_m3",(300,1260),(270,1580),"cape"),
 ("cape_i1","chest",(590,620),(570,820),"cape"),("cape_i2","cape_i1",(570,820),(540,1060),"cape"),("cape_i3","cape_i2",(540,1060),(480,1300),"cape"),("cape_i4","cape_i3",(480,1300),(420,1600),"cape"),
 ("shoulder_l","chest",(690,450),(520,650),"arm"),("forearm_l","shoulder_l",(520,650),(500,830),"arm"),("hand_l","forearm_l",(500,830),(505,900),"arm"),
 ("hammer","hand_l",(470,905),(715,865),"prop"),
 ("shoulder_r","chest",(1010,470),(1060,700),"arm"),("forearm_r","shoulder_r",(1060,700),(1080,880),"arm"),("hand_r","forearm_r",(1080,880),(1100,990),"arm"),
 ("ik_hand_r","root",(1080,880),(1100,900),"arm"),
]
cape=["chest"]+[f"cape_{c}{i}" for c in "omi" for i in range(1,5)]
capeL=["chest"]+[f"cape_l{c}{i}" for c in "omi" for i in range(1,5)]
# file stem, slot name, kind, bones, budget, overrides
layers=[
 ("01_hair_back","hair_back","mesh",["head","hair_1","hair_2","hair_3","hair_4"],40,{"head":((700,80),(680,250))}),
 ("02_cape","cape","mesh",cape,72,{"chest":((470,480),(640,600))}),
 ("03_pauldron_R","pauldron_r","mesh",["chest","shoulder_r"],12,{"chest":((960,420),(990,520))}),
 ("04_bracer_back","bracer_back","region",["forearm_r"],0,{}),
 ("05_arm_r_upper","arm_r_upper","mesh",["chest","shoulder_r","forearm_r"],20,{"chest":((975,440),(988,468))}),
 ("06_hand_r","hand_r","region",["hand_r"],0,{}),
 ("07_bracer_R","bracer_r","region",["forearm_r"],0,{}),
 ("08_lower_static","lower_static","region",["root"],0,{}),
 ("09_neck","neck","mesh",["chest","neck"],12,{"chest":((760,430),(920,430))}),
 ("10_torso","torso","mesh",["root","spine","chest"],35,{"root":((640,790),(1020,790))}),
 ("11_fur_r","fur_r","mesh",["chest","fur_r1","fur_r2"],12,{"chest":((930,370),(965,395))}),
 ("13_back_hair_top","back_hair_top","region",["head"],0,{}),
 ("13_head","head","mesh",["neck","head","jaw"],28,{"jaw":((812,262),(825,300)),"neck":((800,330),(860,330))}),
 ("14_hair_back_1","hair_back_1","mesh",["head","hair_1","hair_2"],12,{}),
 ("15_bang_L","bang_l","region",["head"],0,{}),
 ("16_front_hair","front_hair","region",["head"],0,{}),
 ("17_top_hair","top_hair","mesh",["head","hair_1","hair_2"],18,{}),
 ("19_arm_l_upper","arm_l_upper","mesh",["chest","shoulder_l","forearm_l"],20,{"chest":((745,390),(765,440))}),
 ("20_fur_l","fur_l","mesh",["chest","fur_l1","fur_l2"],18,{"chest":((782,368),(792,380))}),
 ("21_back_arm","back_arm","region",["forearm_l"],0,{}),
 ("22_hammer_handle","hammer_handle","region",["hammer"],0,{}),
 ("24_hand_l","hand_l","region",["hand_l"],0,{}),
 ("25_bracer_l","bracer_l","region",["forearm_l"],0,{}),
 ("23_hammer_head","hammer_head","region",["hammer"],0,{}),   # hammer head in front of the wrist (hand + bracer), always
]
PHYS={ # chain prefix -> inertia, strength, damping, mass, gravity, mix
 "cape_":(0.7,70,0.9,2.5,0,None),
 "hair_":(0.5,120,0.85,1.5,20,None),"braid_":(0.5,140,0.8,1.8,30,0.8),"fur_":(0.3,220,0.7,0.6,0,0.5)}
