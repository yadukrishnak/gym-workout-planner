import type { Program, Day, Block } from '../types'

function session(weekday:string,title:string,blocks:Block[]): Day {
  return {id:weekday.toLowerCase(),label:weekday,title,weekday,subtitle:'',kind:'core',estMinutes:45,blocks}
}
function lift(exerciseId:string,sets=2,repsLow=8,repsHigh=12,rest='90 sec'):Block {
  return {exerciseId,sets,repsLow,repsHigh,rest}
}
const fullA=session('Monday','Full body A',[lift('goblet_squat'),lift('db_bench'),lift('one_arm_db_row'),lift('dead_bug')])
const fullB=session('Thursday','Full body B',[lift('db_lunge'),lift('db_shoulder_press'),lift('two_db_row'),lift('glute_bridge')])
const heavy=(id:string)=>lift(id,3,4,6,'3 min')
const growth=(id:string)=>lift(id,3,8,12,'2 min')
type Template = Pick<Program,'id'|'name'|'level'|'goals'|'equipment'|'bestFor'|'tradeOff'|'days'>
function programme(t:Template):Program {
  return {...t,tagline:t.bestFor,summary:t.bestFor,daysPerWeek:t.days.length,sessionMinutes:45}
}
export const TRAINING_TEMPLATES = [
  programme({id:'full-body-2',name:'Full Body Foundations',level:'beginner',goals:['general','muscle'],equipment:'Dumbbells, bench and mat',
    bestFor:'Two full-body sessions with space between them to recover.',tradeOff:'A shorter week leaves fewer slots for isolation work.',days:[fullA,fullB]}),
  programme({id:'strength-3',name:'Three-Day Strength',level:'intermediate',goals:['strength'],equipment:'Barbell, rack, bench and cable station',
    bestFor:'Practise the main barbell lifts with longer rests and repeatable sets.',tradeOff:'Heavier work calls for sound technique and a suitable rack or spotter.',
    days:[session('Monday','Squat & bench',[heavy('barbell_squat'),heavy('barbell_bench'),lift('seated_cable_row')]),
    session('Wednesday','Hinge & overhead',[heavy('deadlift'),heavy('seated_barbell_press'),lift('lat_pulldown')]),
    session('Friday','Squat & pull',[heavy('front_squat'),heavy('barbell_row'),lift('incline_barbell_bench')])]}),
  programme({id:'hypertrophy-4',name:'Upper / Lower Hypertrophy',level:'intermediate',goals:['muscle'],equipment:'Full gym',
    bestFor:'Distribute muscle-building work across two upper and two lower sessions.',tradeOff:'Four sessions take more weekly time. Reduce sets when recovery is limited.',
    days:[session('Monday','Upper A',['db_bench','seated_cable_row','lat_pulldown','lateral_raise','rope_pushdown'].map(growth)),
    session('Tuesday','Lower A',['leg_press','rdl','standing_calf_raise','cable_crunch'].map(growth)),
    session('Thursday','Upper B',['incline_db_press','chest_supported_row','db_shoulder_press','ez_curl'].map(growth)),
    session('Friday','Lower B',['front_squat','seated_leg_curl','glute_bridge','seated_calf_raise'].map(growth))]}),
  programme({id:'bro-5',name:'Five-Day Body-Part Split',level:'advanced',goals:['muscle'],equipment:'Full gym',
    bestFor:'A bro split for lifters who enjoy concentrating each session on one area.',tradeOff:'Missing one day can leave a body part untrained that week.',
    days:[session('Monday','Chest',['barbell_bench','incline_db_press','pec_deck'].map(growth)),
    session('Tuesday','Back',['lat_pulldown','barbell_row','seated_cable_row'].map(growth)),
    session('Wednesday','Legs',['barbell_squat','rdl','seated_leg_curl','standing_calf_raise'].map(growth)),
    session('Thursday','Shoulders',['db_shoulder_press','lateral_raise','reverse_pec_deck'].map(growth)),
    session('Friday','Arms',['ez_curl','rope_pushdown','hammer_curl','overhead_rope_extension'].map(growth))]}),
]

