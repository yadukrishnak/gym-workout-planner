"""Render Formline's original articulated exercise studies. Requires Python and Pillow."""
import argparse
import math
import re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public' / 'demos'
W, H, FRAMES = 384, 256, 32
S = 2
TAU = 2 * math.pi
sin, cos = math.sin, math.cos
rad = math.radians

# Profiles describe a setup and movement path, rather than inferring either
# from the target muscle. The pose functions below handle equipment variants.
PROFILES = {
    'chest_press':'machine_chest_press incline_press_machine decline_press_machine incline_cable_press',
    'bench':'barbell_bench incline_barbell_bench db_bench incline_db_press decline_db_press smith_bench machine_bench_press close_grip_bench',
    'fly':'pec_deck cable_crossover high_cable_crossover low_cable_crossover db_fly incline_db_fly',
    'dip':'chest_dips triceps_dips dip_machine',
    'pullover':'db_pullover',
    'pulldown':'lat_pulldown close_grip_pulldown underhand_pulldown v_bar_pulldown one_arm_pulldown',
    'pullup':'pull_up chin_up assisted_pull_up',
    'row':'seated_cable_row chest_supported_row leverage_high_row barbell_row reverse_grip_row one_arm_db_row two_db_row t_bar_row smith_row one_arm_cable_row',
    'straight_pull':'straight_arm_pulldown rope_straight_arm_pulldown',
    'hinge':'deadlift rack_pull rdl db_rdl smith_rdl good_morning cable_pull_through',
    'back_ext':'back_extension glute_ham_raise',
    'shrug':'barbell_shrug db_shrug cable_shrug',
    'overhead':'machine_shoulder_press db_shoulder_press barbell_ohp seated_barbell_press arnold_press smith_shoulder_press cable_shoulder_press',
    'raise':'lateral_raise cable_lateral_raise seated_lateral_raise incline_lateral_raise front_raise',
    'reverse_fly':'reverse_pec_deck cable_rear_delt_fly bent_over_reverse_fly',
    'facepull':'face_pull rear_delt_row',
    'curl':'barbell_curl ez_curl db_curl incline_db_curl preacher_machine preacher_curl spider_curl cable_curl machine_curl hammer_curl cable_hammer_curl cross_body_hammer_curl concentration_curl reverse_curl',
    'pushdown':'rope_pushdown bar_pushdown v_bar_pushdown reverse_grip_pushdown',
    'extension':'overhead_rope_extension db_overhead_extension skullcrusher triceps_machine triceps_kickback',
    'wrist':'wrist_curl reverse_wrist_curl cable_wrist_curl',
    'walk':'farmer_carry walk',
    'squat':'barbell_squat front_squat goblet_squat smith_squat hack_squat',
    'leg_press':'leg_press narrow_leg_press calf_press',
    'knee_ext':'leg_extension single_leg_extension',
    'lunge':'db_lunge walking_lunge split_squat step_up',
    'leg_curl':'seated_leg_curl lying_leg_curl standing_leg_curl',
    'bridge':'hip_thrust glute_bridge',
    'kickback':'cable_kickback',
    'hip_machine':'hip_abduction hip_adduction',
    'calf':'standing_calf_raise seated_calf_raise smith_calf_raise',
    'crunch':'cable_crunch ab_crunch_machine cable_seated_crunch decline_crunch',
    'hang_raise':'hanging_leg_raise captains_chair_raise',
    'floor_raise':'lying_leg_raise reverse_crunch',
    'plank':'plank side_plank',
    'pallof':'pallof_press',
    'twist':'russian_twist',
    'rollout':'ab_rollout',
    'dead_bug':'dead_bug',
    'bike':'bike',
    'cat':'cat_stretch quad_stretch',
    'clean':'kb_clean',
}
PROFILE = {key: family for family, keys in PROFILES.items() for key in keys.split()}

def add(a,b): return tuple(x+y for x,y in zip(a,b))
def sub(a,b): return tuple(x-y for x,y in zip(a,b))
def mul(a,k): return tuple(x*k for x in a)
def dot(a,b): return sum(x*y for x,y in zip(a,b))
def unit(a): return mul(a,1/max(.001,math.sqrt(dot(a,a))))
def mix(a,b,t): return add(a,mul(sub(b,a),t))
def at(a,x=0,y=0,z=0): return add(a,(x,y,z))

def bend(root, target, pole, l1, l2):
    """Solve a two-link chain toward its target with an anatomical bend plane."""
    delta=sub(target,root)
    axis=unit(delta)
    distance=max(abs(l1-l2)+.1,min(l1+l2-.03,math.sqrt(dot(delta,delta))))
    along=(distance**2+l1*l1-l2*l2)/(2*distance)
    side=unit(sub(pole,mul(axis,dot(pole,axis))))
    joint=add(at(root),add(mul(axis,along),mul(side,math.sqrt(max(0,l1*l1-along*along)))))
    return joint,add(root,mul(axis,distance))

def project(p):
    x,y,z=p
    return (.84*x+.54*z,-.97*y+.12*x-.18*z)

class Scene:
    def __init__(self): self.items=[]
    def line(self,a,b,r,c): self.items.append(('line',[a,b],r,c))
    def dot(self,p,r,c): self.line(p,p,r,c)
    def face(self,pts,c): self.items.append(('face',pts,0,c))
    def bench(self,a,b):
        for point in (a,b): self.line(at(point,y=-2),at(point,y=-point[1]+2),2.5,'#78857e')
        self.line(a,b,5,'#566960')
    def bar(self,a,b): self.line(a,b,1.7,'#51605b')
    def weights(self,a,b,r):
        self.bar(a,b)
        for u in (.09,.91): self.dot(mix(a,b,u),r,'#344a40')

def make_pose(e, family, gear, phase):
    sc=Scene()
    t=(1-cos(phase))/2
    hip=(0,93,0); angle=0
    foot=[(4,6,-10),(4,6,10)]
    bench=False
    seated=(family in ('pulldown','hip_machine','knee_ext','wrist') or
            e in ('seated_leg_curl','seated_lateral_raise','seated_calf_raise','incline_db_curl','preacher_curl','preacher_machine','machine_curl','concentration_curl','triceps_machine','dip_machine','ab_crunch_machine','cable_seated_crunch','pec_deck','reverse_pec_deck','chest_supported_row','leverage_high_row','machine_chest_press','incline_press_machine','decline_press_machine') or
            (family=='overhead' and e!='barbell_ohp'))
    if seated: hip=(0,50,0);foot=[(43,5,-13),(43,5,13)];bench=True
    if e in ('seated_cable_row','one_arm_cable_row'):hip=(0,28,0);foot=[(72,14,-12),(72,14,12)];bench=True
    if family in ('bench','pullover') or e in ('db_fly','incline_db_fly','skullcrusher','incline_db_curl'):
        hip=(0,49,0);angle=-60 if 'incline' in e else -99 if 'decline' in e else -90
        if e=='incline_db_curl':angle=-33
        foot=[(42,5,-17),(42,5,17)];bench=True
    if e in ('incline_press_machine','decline_press_machine'):angle=-24 if 'incline' in e else 8
    if e in ('preacher_curl','preacher_machine','machine_curl','concentration_curl'):angle=22
    if e=='spider_curl':angle=49;hip=(-15,75,0);sc.bench((-12,70,0),(20,105,0))
    if family=='row':
        if not bench:angle=54;hip=(-12,78,0)
        if e in ('chest_supported_row','leverage_high_row'):angle=18;sc.line((12,64,0),(18,95,0),5,'#566960')
        if e=='one_arm_db_row':sc.bench((5,49,-14),(59,49,-14));foot[0]=(-16,51,-14)
    if family in ('reverse_fly','straight_pull','pushdown'):angle=10
    if e in ('bent_over_reverse_fly','triceps_kickback'):hip=(-9,78,0);angle=60
    if e=='incline_lateral_raise':angle=-19;sc.bench((-17,45,0),(-35,98,0))
    if family in ('squat','hinge','clean'):
        u=t if family!='clean' else 1-t
        deep=family=='squat' or e in ('deadlift','kb_clean')
        hip=(-u*(24 if deep else 27),88-u*(35 if deep else 13),0)
        angle=u*(28 if family=='squat' else 67)
        if e=='rack_pull':angle=42*u
        if e=='hack_squat':angle=-20;hip=(8+u*18,89-u*36,0);foot=[(49,5,-12),(49,5,12)]
    if family=='lunge':
        hip=(0,84-31*t,0);angle=9
        foot=[(-36,8,-12),(33,5,12)]
        if e=='split_squat':foot[0]=(-42,35,-12);sc.bench((-53,29,-12),(-37,29,-12))
        if e=='step_up':
            hip=(10+18*t,79+30*t,0);foot=[(-15+40*t,6+30*t,-10),(40,36,10)];sc.bench((22,31,0),(60,31,0))
        if e in ('db_lunge','walking_lunge'):foot[1]=(8+28*t,5,12)
    if family=='leg_press':
        hip=(0,33,0);angle=-43;bench=True
    if family=='calf':
        hip=at(hip,y=7*t);foot=[at(f,y=6*t) for f in foot]
    if family=='walk':
        hip=(0,85+2*cos(phase*2),0)
        foot=[(28*sin(phase+s),5+12*max(0,cos(phase+s)),z) for s,z in [(0,-11),(math.pi,11)]]
        if e=='walk':sc.line((-49,0,0),(55,0,0),4,'#697770')
    if family=='bike':hip=(0,69,0);angle=24
    if family=='back_ext':
        if e=='back_extension':hip=(0,61,0);angle=44+52*t;foot=[(-44,9,-9),(-44,9,9)]
        else:hip=(0,59+21*t,0);angle=80-63*t;foot=[(-49,44,-9),(-49,44,9)]
        sc.bench((-50,39,0),(-24,40,0));sc.line((-2,4,0),(-2,55,0),6,'#65766a')
    if e=='lying_leg_curl':hip=(0,48,0);angle=85;bench=True
    if family=='bridge':
        hip=(0,14+(28 if e=='hip_thrust' else 21)*t,0);angle=-90-(0 if e=='hip_thrust' else 27)*t
        if e=='hip_thrust':hip=(0,24+24*t,0);angle=-68-24*t;sc.bench((-63,35,0),(-40,35,0))
        foot=[(52,5,-13),(52,5,13)]
    if family=='crunch':
        if e=='cable_crunch':hip=(0,51,0);angle=18+43*t;foot=[(-40,6,-9),(-40,6,9)]
        elif e=='decline_crunch':hip=(0,41,0);angle=-100+33*t;bench=True;foot=[(42,61,-9),(42,61,9)]
        else:angle=4+32*t
    if family in ('pullup','dip','hang_raise') and e!='dip_machine':
        hip=(0,107+(33*t if family=='pullup' else -22*t if family=='dip' else 0),0)
        angle=18 if e=='chest_dips' else 0
        foot=[at(hip,-16,-74,-10),at(hip,-16,-74,10)]
    if family in ('floor_raise','dead_bug','twist'):
        hip=(0,12+(7*t if e=='reverse_crunch' else 0),0);angle=-65 if family=='twist' else -90
    if family=='plank':
        hip=(0,(40 if e=='side_plank' else 29)+0.7*t,0);angle=84;foot=[(-81,8,-7),(-81,8,7)]
    if family=='cat':
        hip=(0,50,0);angle=86-8*t if e=='cat_stretch' else 83
        foot=[(-40,6,-11),(-40,6,11)]
    if family=='rollout':hip=(0,51-23*t,0);angle=16+57*t;foot=[(-47,6,-10),(-47,6,10)]
    if family=='kickback':angle=22
    trunk=(sin(rad(angle)),cos(rad(angle)),0)
    front=(cos(rad(angle)),-sin(rad(angle)),0)
    shoulder=add(hip,mul(trunk,49))
    if family=='shrug':shoulder=at(shoulder,y=6*t)
    if bench:
        sc.bench(at(hip,-15,-6),at(hip,19,-6))
        if abs(angle)>25 and family!='row':sc.line(at(hip,y=-6),at(shoulder,y=-6),5,'#566960')
    hands=[]
    limbs=[]
    for side in (-1,1):
        i=(side+1)//2
        sh=at(shoulder,z=side*15);pelvis=at(hip,z=side*8)
        if e=="side_plank":
            sh=at(shoulder,y=side*14);pelvis=at(hip,y=side*6)
        ankle=foot[i];knee,ankle=bend(pelvis,ankle,(1,0,0),44,44)
        if family=='leg_press':
            u=.90 if e=='calf_press' else t
            ankle=at(pelvis,42+27*u,24+23*u,side*(2 if e=='narrow_leg_press' else 7))
            knee,ankle=bend(pelvis,ankle,(-.4,1,0),44,44)
        if family in ('knee_ext','leg_curl'):
            knee=at(pelvis,43,-3);a=rad(7+78*t)
            ankle=at(knee,42*sin(a),-42*cos(a))
            if family=='leg_curl':
                if e=='seated_leg_curl':
                    a=rad(85-91*t);ankle=at(knee,42*sin(a),-42*cos(a))
                elif e=='lying_leg_curl':
                    knee=at(pelvis,-42,-1);a=rad(7+86*t);ankle=at(knee,-43*cos(a),43*sin(a))
                else:
                    knee=at(pelvis,1,-43);a=rad(85*t if side==1 else 0);ankle=at(knee,-42*sin(a),-42*cos(a))
            elif e=='single_leg_extension' and side==-1:ankle=at(knee,1,-43)
        if family=='hip_machine':
            spread=rad(12+35*(t if e=='hip_abduction' else 1-t))
            knee=at(pelvis,43*cos(spread),-3,side*43*sin(spread));ankle=at(knee,0,-42,0)
        if family=='kickback' and side==1:
            a=rad(33*t);knee=at(pelvis,-43*sin(a),-43*cos(a));ankle=at(knee,-42*sin(a+.12),-42*cos(a+.12))
        if family=='hang_raise':
            a=rad(75*t);knee=at(pelvis,44*sin(a),-44*cos(a));ankle=at(knee,-12,-40)
        if family=='floor_raise':
            a=rad(7+72*t);knee=at(pelvis,43*cos(a),43*sin(a));ankle=at(knee,43*cos(a-.08),43*sin(a-.08))
            if e=='reverse_crunch':knee=at(pelvis,18-32*t,39);ankle=at(knee,39,10)
        if family=='dead_bug':
            u=t if side==1 else 1-t
            knee=at(pelvis,42*sin(rad(67*u)),42*cos(rad(67*u)));ankle=at(knee,40,-6-6*u)
        if family=='cat' or family=='rollout':
            knee=(0,7,side*10);ankle=at(knee,-40,0)
            if e=='quad_stretch' and side==1:ankle=at(knee,-25,30+3*t)
        if family=='bike':
            a=phase+(0 if side==1 else math.pi)
            ankle=(20+17*cos(a),26+17*sin(a),side*9)
            knee,ankle=bend(pelvis,ankle,(1,0,0),42,42)
            sc.line((20,26,0),ankle,2,'#455b50')
        if family=='twist':
            knee=at(pelvis,30,27);ankle=at(knee,30,-28)
        # Palm target plus elbow bend direction for this setup.
        hand=at(sh,3,-56,side*2);pole=(-1,0,side*.2)
        if family in ('chest_press','bench','pallof'):
            spread=8 if e=='close_grip_bench' else 18
            hand=add(add(sh,mul(front,12+44*t)),mul(trunk,-9+7*t))
            hand=at(hand,z=side*(spread-15)*(1-t));pole=add(mul(trunk,-.7),(0,0,side))
            if family=='pallof':hand=at(sh,13+43*t,-9,-side*15)
        if family=='overhead':
            hand=at(sh,5-3*t,7+50*t,side*(9-8*t));pole=(0,-1,side)
        if family in ('fly','reverse_fly'):
            u=t if family=='fly' else 1-t
            a=rad(78-75*u)
            hand=add(sh,mul(front,53*cos(a)));hand=at(hand,z=side*49*sin(a)-side*12*u)
            if e=='high_cable_crossover':hand=at(hand,y=9-29*u)
            if e=='low_cable_crossover':hand=at(hand,y=-30+41*u)
            pole=add(mul(front,-.4),(0,-.3,side))
        if family in ('pulldown','pullup','hang_raise'):
            width=26 if e in ('lat_pulldown','pull_up','assisted_pull_up') else 11
            hand=(6,210 if family!='pulldown' else sh[1]+54-46*t,side*width);pole=(0,-1,side)
            if family=='hang_raise':hand=at(sh,3,56,side*1)
            if e=='captains_chair_raise':hand=at(sh,24,-27);pole=(-1,-1,0)
            if e=='one_arm_pulldown' and side==-1:hand=at(pelvis,20,0)
        if e=='arnold_press':
            hand=at(sh,21*(1-t),4+53*t,side*(15*t-13))
            pole=(.8*(1-t),-1,side*t)
        if family=='row':
            if angle>36:
                hand=at(sh,1-12*t,-55+32*t);pole=(-1,0,side*.25)
            else:
                hand=at(sh,55-43*t,-12-7*t+(18*(1-t) if e=='leverage_high_row' else 0));pole=(-1,-.2,side*.3)
            if e in ('one_arm_db_row','one_arm_cable_row') and side==-1:hand=at(sh,13,-53)
            if e=='t_bar_row':hand=at(hand,x=9*(1-t),z=-side*10)
            if e=='reverse_grip_row':hand=at(hand,z=-side*5,y=-3*t)
        if family=='facepull':
            hand=at(sh,53-48*t,(10 if e=='face_pull' else -6)*t,side*8*t);pole=(0,0,side)
        if family in ('straight_pull','pullover'):
            a=rad((108-103*t) if family=='straight_pull' else (175-85*t))
            hand=add(add(sh,mul(front,56*sin(a))),mul(trunk,-56*cos(a)))
            pole=(-1,-1,side*.2)
        if family=='curl':
            a=rad(8+115*t);upper=rad(39 if ('preacher' in e or e in ('machine_curl','concentration_curl')) else 8)
            el=at(sh,29*sin(upper),-29*cos(upper))
            hand=at(el,27*sin(a+upper),-27*cos(a+upper),-side*10*t if 'cross_body' in e else 0)
            pole=(-1,-.2,0)
            if e=='concentration_curl' and side==-1:hand=at(pelvis,30,0)
            if e=='reverse_curl':hand=at(hand,z=side*5,x=2*t)
            if e=='machine_curl':hand=at(hand,x=6,y=2)
        if family=='pushdown':
            el=at(sh,4,-29);a=rad(96-89*t);hand=at(el,27*sin(a),-27*cos(a))
        if family=='extension':
            if e=='triceps_kickback':el=at(sh,-25,-12);a=rad(3+76*t);hand=at(el,-28*sin(a),-28*cos(a));pole=(-1,1,0)
            elif e=='triceps_machine':el=at(sh,27,-8);a=rad(80-75*t);hand=at(el,28*cos(a),28*sin(a));pole=(0,-1,0)
            else:
                el=at(sh,-5,29);a=rad(-55+136*t);hand=at(el,-28*cos(a),28*sin(a));pole=(1,1,side*.1)
        if family=='wrist':
            el=at(sh,4,-29);hand=at(el,27,1+5*(t if e!='reverse_wrist_curl' else -t));pole=(0,-1,0)
        if family=='raise':
            a=rad(7+78*t)
            hand=at(sh,54*sin(a) if e=='front_raise' else 5,-54*cos(a),0 if e=='front_raise' else side*53*sin(a));pole=(0,-1,side)
            if e in ('cable_lateral_raise','incline_lateral_raise') and side==-1:hand=at(sh,7,-55)
        if family=='dip':
            hand=(3,87,side*19) if e!='dip_machine' else at(sh,3,-22-30*t,side*3)
        if family=='squat' or e=='good_morning' or e=='smith_calf_raise':
            hand=at(sh,-4,1,side*13)
            if e=='front_squat':hand=at(sh,5,1,side*2);pole=(1,0,0)
            if e=='goblet_squat':hand=at(sh,17,-8,-side*8)
        if family=='hinge' and e!='good_morning':hand=at(sh,-3,-56,side*2)
        if family=='clean':
            hand=mix(at(sh,-3,-54),at(sh,8,-1),t)
            if side==-1:hand=at(sh,8,-51)
        if family=='walk' and e=='walk':hand=at(sh,-19*sin(phase+math.pi*i)+5,-49)
        if family in ('knee_ext','leg_curl','leg_press','hip_machine','calf'):hand=at(pelvis,13,5,side*8) if bench else hand
        if family=='bridge':hand=at(hip,1,7,side*17)
        if family=='crunch':hand=at(sh,5,11,side*1)
        if family=='back_ext':hand=at(sh,11,-9,-side*19)
        if family in ('floor_raise','dead_bug'):
            hand=at(sh,52,-4) if family=='floor_raise' else at(sh,-52*(1-t if side==1 else t),55*cos(rad(76*(1-t if side==1 else t))))
        if family=='twist':hand=at(sh,34,-12,24*cos(phase)-side*15)
        if family=='plank':hand=at(sh,28,-30);pole=(0,-1,0)
        if family=='cat':hand=(58,4,side*12);pole=(-1,0,0)
        if e=='quad_stretch' and side==1:hand=ankle;pole=(-1,1,0)
        if family=='rollout':hand=(42+57*t,9,side*8)
        if family=='bike':hand=(58,76,side*12)
        if e=='side_plank':
            hand=at(sh,27,-29) if side==-1 else at(pelvis,7,5)
            pole=(0,-1,0) if side==-1 else (0,1,0)
        if e in ('rollout','ab_rollout','cable_crunch'):
            knee=(0,6,side*10);ankle=at(knee,-41,1)
        if e=='cat_stretch':
            sh=at(sh,y=3*t)
        if e=='assisted_pull_up':
            knee=at(pelvis,5,-42);ankle=at(knee,-41,7)
        if e in ('v_bar_pulldown','v_bar_pushdown'):hand=at(hand,z=-side*7)
        if e=='underhand_pulldown':hand=at(hand,x=-4*t,z=side*6)
        if e=='reverse_grip_pushdown':hand=at(hand,x=4*t,z=-side*5)
        if e in ('rope_pushdown','rope_straight_arm_pulldown','cable_hammer_curl'):hand=at(hand,z=side*(9*t-5))
        elbow,hand=bend(sh,hand,pole,29,29)
        limbs.append((sh,elbow,hand,pelvis,knee,ankle));hands.append(hand)


    # A moving knee platform distinguishes assisted pull-ups from free hangs.
    if e=='assisted_pull_up':
        sc.line((-23,2,-24),(-23,126,-24),3,'#85958b')
        for k in range(5):
            sc.line((-30,9+k*5,-24),(-14,9+k*5,-24),2,'#506357')
        knees=[part[4] for part in limbs]
        sc.line(at(knees[0],y=-6,z=-4),at(knees[1],y=-6,z=4),4,'#4c6455')
    # Apparatus is anchored independently of the moving figure.
    if family=='bike':
        for x in (-15,51):sc.dot((x,22,0),18,'#809088')
        sc.line((-15,22,0),(20,26,0),4,'#41544a');sc.line((20,26,0),(50,71,0),3,'#41544a')
        sc.line((-12,22,0),(0,64,0),3,'#41544a');sc.line((-11,64,0),(7,64,0),3,'#35483c')
        sc.bar((50,71,-15),(58,76,15))
    if family=='leg_press':
        sc.line((20,19,0),(119,91,0),3,'#7d8e82')
        sc.line(at(limbs[1][-1],-3,-6,-28),at(limbs[1][-1],4,4,8),4,'#53665a')
    if family in ('pullup','hang_raise') and e!='captains_chair_raise':
        y=210 if family=='pullup' else 212
        sc.bar((6,y,-39),(6,y,39));sc.line((6,2,-40),(6,y,-40),2,'#849187')
    if family=='dip' or e=='captains_chair_raise':
        for side in (-1,1):
            x,y,z=hands[(side+1)//2]
            sc.line((x-10,y,z),(x+12,y,z),2,'#53665a')
            sc.line((x-10,2,z),(x-10,y,z),2,'#849187')
    if family=='rollout':sc.dot(at(hands[1],z=-8),8,'#34483e')
    if family=='calf' and e!='seated_calf_raise':sc.line((11,1,-20),(11,1,20),4,'#6a7971')
    if e in ('preacher_machine','preacher_curl','machine_curl'):
        sc.bench((24,79,0),(36,58,0))
    if gear=='smith':
        x,y,z=hands[1];sc.line((x,1,-37),(x,max(120,y+16),-37),2,'#8c9990')
    if gear=='cable' or family=='pulldown':
        high=family in ('pulldown','pushdown','straight_pull','crunch') or e in ('high_cable_crossover','face_pull','rear_delt_row')
        for side in (-1,1):
            if 'one_arm' in e and side==-1:continue
            palm=hands[(side+1)//2]
            x=65;z=side*18;h=176 if high else 7
            if family=='row':h=62
            if family=='facepull':h=137
            if family=='fly':z=side*92;x=-18;h=146 if 'high' in e else 8 if 'low' in e else 99
            if family=='pallof':z=-78;x=12;h=116
            if family=='extension' or e in ('incline_cable_press','cable_pull_through'):x=-59
            if family=='kickback':palm=limbs[1][-1];h=8
            if family=='pulldown':x=9;h=176
            sc.bar((x,h,z),palm);sc.dot((x,h,z),3,'#53645a')
            if side==-1:sc.line((x,2,z),(x,h,z),2,'#909c92')
    if bench and abs(angle)<25 and family in ('chest_press','overhead','knee_ext','hip_machine','leg_curl'):
        sc.line((-10,44,0),(-14,95,0),4,'#64766a')

    def leg(part,far):
        sh,el,hand,pel,knee,ankle=part
        shorts='#344c44' if far else '#263e38';skin='#a4785e' if far else '#c59877'
        sc.line(pel,knee,6.6,skin);sc.line(pel,mix(pel,knee,.68),8.5,shorts)
        sc.line(knee,mix(knee,ankle,.43),5.5,skin);sc.line(mix(knee,ankle,.32),ankle,4.1,skin)
        sc.line(mix(knee,ankle,.80),ankle,4.7,'#e3e7db')
        toe=at(ankle,10,-2-(6*t if family=='calf' else 0))
        if e=='calf_press':
            a=rad(65-65*t)
            toe=at(ankle,13*cos(a),13*sin(a))
        sc.line(ankle,toe,4.5,'#303e38');sc.line(at(ankle,-2,-3),at(toe,2,-2),1.7,'#929e85')
    def arm(part,far):
        sh,el,hand,_,_,_=part
        skin='#a4785e' if far else '#c99b79'
        sc.line(sh,el,5.3,skin);sc.line(sh,mix(sh,el,.34),6.6,'#748847' if far else '#9cb658')
        sc.line(el,mix(el,hand,.43),4.1,skin);sc.line(mix(el,hand,.38),hand,3.4,skin);sc.dot(hand,4,skin)
    leg(limbs[0],True);arm(limbs[0],True)
    # A fitted shirt, shorts and profile head distinguish body segments
    # even when the two limbs overlap in projection.
    if e=='cat_stretch':
        middle=at(mix(hip,shoulder,.5),y=3+9*t)
        sc.line(hip,middle,10,'#94a955');sc.line(middle,shoulder,10,'#94a955')
    else:sc.line(hip,shoulder,10,'#94a955')
    left=limbs[0][0];right=limbs[1][0]
    sc.face([at(hip,z=-9),left,right,at(hip,z=9)],'#aabe69')
    sc.line(at(hip,z=8),mix(at(hip,z=8),right,.83),3,'#90a353')
    sc.line(at(hip,z=-8),at(hip,z=8),8,'#334840')
    neck=add(shoulder,mul(trunk,7));head=add(shoulder,mul(trunk,18))
    sc.line(shoulder,neck,5,'#c49776');sc.dot(head,9,'#c99c7a')
    sc.dot(add(head,mul(front,8)),2.3,'#bc8b6d')
    sc.line(add(head,mul(trunk,6)),add(add(head,mul(trunk,4)),mul(front,-5)),4.6,'#36413a')
    leg(limbs[1],False);arm(limbs[1],False)
    if e=='t_bar_row':
        anchor=(-64,5,0);middle=mix(hands[0],hands[1],.5);tip=at(middle,15,5)
        sc.bar(anchor,tip);sc.dot(tip,10,'#354a3e');sc.bar(*hands)
    elif e in ('ez_curl','preacher_curl'):
        a,b=hands
        points=[at(a,z=-18),a,at(mix(a,b,.27),y=3),at(mix(a,b,.73),y=3),b,at(b,z=18)]
        for start,end in zip(points,points[1:]):sc.bar(start,end)
        for point in (points[0],points[-1]):sc.dot(point,6,'#344a40')
    elif gear in ('barbell','smith') or e in ('ez_curl','preacher_curl','reverse_curl','barbell_ohp'):
        a,b=hands
        if e in ('hip_thrust','glute_bridge'):a,b=at(hip,y=5,z=-15),at(hip,y=5,z=15)
        sc.weights(at(a,z=-23),at(b,z=23),8 if family in ('curl','wrist','extension') else 12)
    elif gear=='dumbbell' or e in ('farmer_carry','goblet_squat'):
        for i,palm in enumerate(hands):
            if i==0 and e in ('one_arm_db_row','concentration_curl','incline_lateral_raise','triceps_kickback','db_pullover','db_overhead_extension','goblet_squat'):continue
            neutral=e in ('hammer_curl','cross_body_hammer_curl','farmer_carry','db_lunge','walking_lunge','step_up','db_rdl')
            axis=(8,0,0) if neutral else (0,0,8)
            if e in ('db_pullover','db_overhead_extension','goblet_squat'):axis=(0,8,0)
            sc.weights(sub(palm,axis),add(palm,axis),4.7)
    elif e=='kb_clean':sc.dot(at(hands[1],-4,-6),7,'#2d483c')
    elif gear=='machine' and family in ('chest_press','overhead','row','fly','reverse_fly','curl','extension'):
        for side,palm in zip((-1,1),hands):
            sc.line(at(hip,-14,20,side*24),palm,2,'#697a6f');sc.dot(palm,2.6,'#384c40')
    if family=='pulldown' or e in ('bar_pushdown','reverse_grip_pushdown','straight_arm_pulldown','cable_curl'):
        if e!='one_arm_pulldown':
            sc.bar(at(hands[0],z=-3),at(hands[1],z=3))
    if e in ('v_bar_pushdown','v_bar_pulldown','rope_pushdown','rope_straight_arm_pulldown','cable_hammer_curl'):
        apex=at(mix(hands[0],hands[1],.5),x=3,y=-10 if e=='cable_hammer_curl' else 10)
        for palm in hands:
            sc.line(apex,palm,2,'#3f5045')
            if 'rope' in e or 'hammer' in e:sc.dot(palm,3,'#283c30')
    if family in ('knee_ext','leg_curl'):
        sc.line(at(limbs[1][-1],y=5,z=-23),at(limbs[1][-1],y=5,z=4),4,'#52655c')
    return sc

def bounds(scenes):
    points=[(project(p),r) for sc in scenes for _,ps,r,_ in sc.items for p in ps]
    lo_x=min(x-r for (x,y),r in points);hi_x=max(x+r for (x,y),r in points)
    lo_y=min(y-r for (x,y),r in points);hi_y=max(y+r for (x,y),r in points)
    return (lo_x+hi_x)/2,(lo_y+hi_y)/2,min((W-42)/(hi_x-lo_x),(H-32)/(hi_y-lo_y))

def paint(scene,box):
    cx,cy,scale=box
    img=Image.new('RGB',(W*S,H*S),'#e5e9dd');draw=ImageDraw.Draw(img)
    def xy(p):
        x,y=project(p)
        return ((W/2+(x-cx)*scale)*S,(H/2+(y-cy)*scale)*S)
    floor=min(H-6,max(H*.68,xy((0,0,0))[1]/S))
    draw.ellipse(((W*.20)*S,(floor-3)*S,(W*.80)*S,(floor+4)*S),fill='#d5dccd')
    for kind,ps,r,color in scene.items:
        pts=[xy(p) for p in ps]
        if kind=='face':draw.polygon(pts,fill=color);continue
        radius=max(1,r*scale*S)
        draw.line(pts,fill=color,width=max(1,round(radius*2)))
        for x,y in pts:draw.ellipse((x-radius,y-radius,x+radius,y+radius),fill=color)
    return img.resize((W,H),Image.Resampling.LANCZOS)

DETAILED_CUES = {
    'cable_shoulder_press': 'Press both handles up from shoulder height.',
    'incline_lateral_raise': 'Lie side-on. Raise the dumbbell to shoulder height.',
    'rear_delt_row': 'Keep elbows high. Pull the rope toward your collarbones.',
    'cable_wrist_curl': 'Brace your forearms. Curl the handle at the wrists.',
    'smith_shoulder_press': 'Sit tall. Press the bar just in front of your face.',
    'reverse_curl': 'Keep an overhand grip and your wrists straight.',
    'spider_curl': 'Rest your chest on the bench. Keep your upper arms still.',
    'glute_ham_raise': 'Secure your feet. Lower with your trunk and thighs aligned.',
    'russian_twist': 'Keep the weight close as you turn your torso.',
}

def caption_pose(image, cue):
    canvas = Image.new('RGB', (W, H + 48), '#20352d')
    canvas.paste(image, (0, 0))
    draw = ImageDraw.Draw(canvas)
    draw.text((W / 2, H + 24), cue, fill='white',
              font=ImageFont.load_default(size=18), anchor='mm')
    return canvas

def main():
    rows=[]
    for path in sorted((ROOT/'src/data/exercises').glob('*.ts')):
        for match in re.finditer(r"\bid:\s*'([\w]+)'(?:(?!\bid:).)*?equipmentType:\s*'([\w]+)'",path.read_text(encoding='utf8'),re.S):
            rows.append(match.groups())
    ids={e for e,_ in rows}
    if ids!=set(PROFILE):raise ValueError((ids-set(PROFILE),set(PROFILE)-ids))
    OUT.mkdir(exist_ok=True)
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('exercises',nargs='*',help='Optional exercise IDs to render')
    parser.add_argument('--detailed', action='store_true', help='Render larger loops with an exercise-specific coaching cue')
    options = parser.parse_args()
    selected = set(options.exercises)
    global W, H, FRAMES
    if options.detailed:
        W, H, FRAMES = 576, 336, 48
        if not selected or selected - DETAILED_CUES.keys():
            parser.error('Detailed rendering requires exercises with authored cues')
    if selected-ids:parser.error('Unknown exercise ID: '+', '.join(sorted(selected-ids)))
    if selected:rows=[row for row in rows if row[0] in selected]
    for e,gear in rows:
        scenes=[make_pose(e,PROFILE[e],gear,TAU*i/FRAMES) for i in range(FRAMES)]
        box=bounds(scenes)
        images=[paint(sc,box) for sc in scenes]
        if options.detailed:
            images = [caption_pose(im, DETAILED_CUES[e]) for im in images]
        palette=images[0].quantize(colors=192 if options.detailed else 96)
        frames=[im.quantize(palette=palette,dither=Image.Dither.NONE) for im in images]
        frames[0].save(OUT/(e+'.png'),optimize=True)
        frames[0].save(OUT/(e+'.gif'),save_all=True,append_images=frames[1:],duration=60 if options.detailed else 80,loop=0,disposal=1,optimize=True)
    print(f'Rendered {len(rows)} exercise loops and matching stills.')
if __name__=='__main__':main()

