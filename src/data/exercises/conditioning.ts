import type { Exercise } from '../../types'

export const CONDITIONING: Exercise[] = [
  {
    id:'bike', name:'Stationary cycling', equipment:'Stationary bike', equipmentType:'machine', pattern:'cardio', level:'beginner', dbId:'Bicycling_Stationary',
    primary:[{muscle:'vastus_lateralis',share:40},{muscle:'rectus_femoris',share:30},{muscle:'glute_max',share:30}], secondary:['soleus'],
    note:'A seated, low-impact conditioning interval. Adjust resistance to sustain a steady cadence.',
    cues:['Adjust the saddle so your knee stays slightly bent at the bottom.','Begin at low resistance and pedal smoothly.','Ease the pace down before stepping off.'],
    mistake:'A seat that is too low crowds the knees. Adjust it before increasing resistance.', altIds:['walk'],
  },
  {
    id:'walk', name:'Treadmill walking', equipment:'Treadmill', equipmentType:'machine', pattern:'cardio',level:'beginner',dbId:'Walking_Treadmill',
    primary:[{muscle:'glute_max',share:40},{muscle:'soleus',share:35},{muscle:'vastus_lateralis',share:25}],secondary:['gastrocnemius'],
    note:'Steady walking with adjustable speed and incline.',cues:['Attach the safety clip and start the belt slowly.','Take comfortable steps with your eyes forward.','Reduce speed and let the belt stop before stepping off.'],
    mistake:'Holding up your bodyweight on the rails can signal an excessive incline or speed.',altIds:['bike'],
  },
  {
    id:'cat_stretch',name:'Quadruped cat stretch',equipment:'Mat',equipmentType:'bodyweight',pattern:'mobility',level:'beginner',dbId:'Cat_Stretch',
    primary:[{muscle:'erectors',share:100}],secondary:['transverse_abs'],note:'A gentle spinal mobility drill on hands and knees.',
    cues:['Place your hands under your shoulders and knees under your hips.','Exhale and gently round your back.','Return slowly to a comfortable neutral position.'],mistake:'Forcing the end range can irritate the back. Use a comfortable range.',altIds:[],
  },
  {
    id:'quad_stretch',name:'All-fours quadriceps stretch',equipment:'Mat',equipmentType:'bodyweight',pattern:'mobility',level:'intermediate',dbId:'All_Fours_Quad_Stretch',
    primary:[{muscle:'rectus_femoris',share:65},{muscle:'vastus_lateralis',share:35}],secondary:['hip_flexors'],note:'A supported thigh stretch. Hold the position on each side.',
    cues:['Start on hands and knees with padding under your knees.','Bend one knee and gently reach back for the foot if comfortable.','Breathe evenly, release slowly and change sides.'],mistake:'Pulling hard on the ankle can strain the knee. Use only gentle tension.',altIds:[],
  },
  {
    id:'kb_clean',name:'Single-arm kettlebell dead clean',equipment:'Kettlebell',equipmentType:'other',pattern:'hinge',level:'advanced',dbId:'Kettlebell_Dead_Clean',
    primary:[{muscle:'glute_max',share:50},{muscle:'bf_long',share:30},{muscle:'traps_upper',share:20}],secondary:['forearm_flexors','transverse_abs'],
    note:'Drive a kettlebell from the floor to a stable front rack. Practise each side with a manageable load.',
    cues:['Set the bell between your feet and hinge to grip the handle.','Drive through your feet and guide the bell close.','Slide your hand into the rack softly, then reset on the floor.'],mistake:'Letting the bell swing away can make it strike the forearm.',altIds:['deadlift','farmer_carry'],
  },
]

