import type { Muscle, MuscleGroupId, MuscleId } from '../types'

export const GROUPS: { id: MuscleGroupId; name: string; color: string }[] = [
  { id: 'chest', name: 'Chest', color: '#f472b6' },
  { id: 'back', name: 'Back', color: '#38bdf8' },
  { id: 'shoulders', name: 'Shoulders', color: '#fbbf24' },
  { id: 'arms', name: 'Arms', color: '#a78bfa' },
  { id: 'legs', name: 'Legs', color: '#34d399' },
  { id: 'core', name: 'Core', color: '#fb923c' },
]

export const MUSCLES: Muscle[] = [
  // ---------------- CHEST ----------------
  {
    id: 'pec_clavicular',
    name: 'Pectoralis major — clavicular head',
    short: 'Upper chest',
    group: 'chest',
    role: 'The upper slab of the chest, running from the collarbone. Worked by pressing upward and inward on an incline. This is the head that gives the chest a full, shelf-like top.',
  },
  {
    id: 'pec_sternal',
    name: 'Pectoralis major — sternal head',
    short: 'Mid chest',
    group: 'chest',
    role: 'The large middle mass of the chest. Worked by flat pressing and flyes. It is the bulk of chest size.',
  },
  {
    id: 'pec_costal',
    name: 'Pectoralis major — costal head',
    short: 'Lower chest',
    group: 'chest',
    role: 'The lower fibres near the bottom of the sternum. Worked by decline pressing and dips. Gives the chest its defined lower border.',
  },
  {
    id: 'pec_minor',
    name: 'Pectoralis minor',
    short: 'Pec minor',
    group: 'chest',
    role: 'A small muscle under the pec major that pulls the shoulder blade forward and down. Trained indirectly and rarely needs direct work.',
  },
  {
    id: 'serratus',
    name: 'Serratus anterior',
    short: 'Serratus',
    group: 'chest',
    role: 'The finger-like muscle along the ribs. Holds the shoulder blade flat against the ribcage. Worked by pressing and overhead reaching.',
  },

  // ---------------- BACK ----------------
  {
    id: 'lats',
    name: 'Latissimus dorsi',
    short: 'Lats',
    group: 'back',
    role: 'The big fan-shaped muscle of the back. Pulls the arm down and back. This is the muscle that creates back width and the V-taper.',
  },
  {
    id: 'traps_upper',
    name: 'Trapezius — upper fibres',
    short: 'Upper traps',
    group: 'back',
    role: 'Runs from neck to shoulder and shrugs the shoulder blade upward. Already works hard in daily life and during carries.',
  },
  {
    id: 'traps_mid',
    name: 'Trapezius — middle fibres',
    short: 'Mid traps',
    group: 'back',
    role: 'Pulls the shoulder blades together. Key for back thickness and for undoing desk posture.',
  },
  {
    id: 'traps_lower',
    name: 'Trapezius — lower fibres',
    short: 'Lower traps',
    group: 'back',
    role: 'Pulls the shoulder blades down. Important for healthy overhead pressing and usually weak in desk workers.',
  },
  {
    id: 'rhomboids',
    name: 'Rhomboids',
    short: 'Rhomboids',
    group: 'back',
    role: 'Sit under the mid traps and retract the shoulder blades. Worked by all rowing. Directly counters a rounded desk posture.',
  },
  {
    id: 'teres_major',
    name: 'Teres major',
    short: 'Teres major',
    group: 'back',
    role: 'A small muscle beside the lat, often called the helper of the lat. Worked by all pulldowns and rows.',
  },
  {
    id: 'erectors',
    name: 'Erector spinae',
    short: 'Lower back',
    group: 'back',
    role: 'The column of muscle either side of the spine. Keeps your back straight under load. Worked by RDLs and by holding posture on rows.',
  },

  // ---------------- SHOULDERS ----------------
  {
    id: 'delt_front',
    name: 'Anterior deltoid',
    short: 'Front delt',
    group: 'shoulders',
    role: 'The front of the shoulder. Raises the arm forward. Gets heavy work from every chest press, so it rarely needs much direct volume.',
  },
  {
    id: 'delt_side',
    name: 'Lateral deltoid',
    short: 'Side delt',
    group: 'shoulders',
    role: 'The outer cap of the shoulder. Raises the arm out to the side. This single muscle contributes more to looking broad than any other.',
  },
  {
    id: 'delt_rear',
    name: 'Posterior deltoid',
    short: 'Rear delt',
    group: 'shoulders',
    role: 'The back of the shoulder. Pulls the arm backward. The most commonly neglected muscle in the body, and important for shoulder health.',
  },
  {
    id: 'rotator_cuff',
    name: 'Rotator cuff',
    short: 'Rotator cuff',
    group: 'shoulders',
    role: 'Four small deep muscles that hold the shoulder joint centred. Trained by face pulls and controlled reverse flyes rather than heavy work.',
  },

  // ---------------- ARMS ----------------
  {
    id: 'biceps_long',
    name: 'Biceps brachii — long head',
    short: 'Biceps long head',
    group: 'arms',
    role: 'The outer head of the biceps, which creates the peak. Best worked with the arm behind the body, as in incline curls.',
  },
  {
    id: 'biceps_short',
    name: 'Biceps brachii — short head',
    short: 'Biceps short head',
    group: 'arms',
    role: 'The inner head of the biceps, which creates arm width seen from the front. Best worked with the arm in front, as in preacher curls.',
  },
  {
    id: 'brachialis',
    name: 'Brachialis',
    short: 'Brachialis',
    group: 'arms',
    role: 'Sits underneath the biceps. Developing it pushes the biceps up and makes the arm look thicker. Worked by hammer and reverse curls.',
  },
  {
    id: 'brachioradialis',
    name: 'Brachioradialis',
    short: 'Brachioradialis',
    group: 'arms',
    role: 'The large forearm muscle near the elbow. Worked by hammer and reverse-grip curls. Contributes a lot to forearm size.',
  },
  {
    id: 'triceps_long',
    name: 'Triceps — long head',
    short: 'Triceps long head',
    group: 'arms',
    role: 'The biggest of the three triceps heads, on the inner-rear arm. Only fully stretched when the elbow is overhead, so overhead extensions are essential.',
  },
  {
    id: 'triceps_lateral',
    name: 'Triceps — lateral head',
    short: 'Triceps lateral head',
    group: 'arms',
    role: 'The outer head, which gives the arm its horseshoe shape. Worked hard by pushdowns and heavy pressing.',
  },
  {
    id: 'triceps_medial',
    name: 'Triceps — medial head',
    short: 'Triceps medial head',
    group: 'arms',
    role: 'The deep head underneath. Active in every triceps movement, especially at lighter loads and at full lockout.',
  },
  {
    id: 'forearm_flexors',
    name: 'Forearm flexors',
    short: 'Forearm flexors',
    group: 'arms',
    role: 'The inside of the forearm. Closes the hand and drives grip strength. Worked by carries, holds and wrist curls.',
  },
  {
    id: 'forearm_extensors',
    name: 'Forearm extensors',
    short: 'Forearm extensors',
    group: 'arms',
    role: 'The outside of the forearm. Opens the hand. Trained by reverse curls and reverse wrist curls, and keeps the elbow healthy.',
  },

  // ---------------- LEGS ----------------
  {
    id: 'rectus_femoris',
    name: 'Rectus femoris',
    short: 'Rectus femoris',
    group: 'legs',
    role: 'The central quad muscle, and the only one that crosses the hip. It works hardest when the hip is straight, so leg extensions reach it best.',
  },
  {
    id: 'vastus_lateralis',
    name: 'Vastus lateralis',
    short: 'Outer quad',
    group: 'legs',
    role: 'The outer quad, the largest of the four. Creates the sweep on the outside of the thigh. Worked hard by leg press and squats.',
  },
  {
    id: 'vastus_medialis',
    name: 'Vastus medialis',
    short: 'Inner quad (teardrop)',
    group: 'legs',
    role: 'The teardrop above the inner knee. Worked throughout the squat and especially at full extension. Important for knee tracking.',
  },
  {
    id: 'vastus_intermedius',
    name: 'Vastus intermedius',
    short: 'Deep quad',
    group: 'legs',
    role: 'Sits underneath the other quads. You cannot see it, but it adds to overall thigh size. Worked by all knee extension.',
  },
  {
    id: 'bf_long',
    name: 'Biceps femoris — long head',
    short: 'Hamstring outer (long)',
    group: 'legs',
    role: 'The outer hamstring, crossing both hip and knee. Worked by both hip hinges such as the RDL and by knee curls.',
  },
  {
    id: 'bf_short',
    name: 'Biceps femoris — short head',
    short: 'Hamstring outer (short)',
    group: 'legs',
    role: 'Crosses only the knee, so it is reached by leg curls but NOT by RDLs. This is exactly why you need both movements.',
  },
  {
    id: 'semitendinosus',
    name: 'Semitendinosus',
    short: 'Hamstring inner',
    group: 'legs',
    role: 'An inner hamstring. Bends the knee and extends the hip. Worked by both curls and hinges.',
  },
  {
    id: 'semimembranosus',
    name: 'Semimembranosus',
    short: 'Hamstring deep inner',
    group: 'legs',
    role: 'The deep inner hamstring. Works alongside the semitendinosus on every hinge and curl.',
  },
  {
    id: 'glute_max',
    name: 'Gluteus maximus',
    short: 'Glute max',
    group: 'legs',
    role: 'The largest muscle in the body. Drives hip extension, which is standing up out of a squat or thrusting the hips forward.',
  },
  {
    id: 'glute_med',
    name: 'Gluteus medius',
    short: 'Glute med',
    group: 'legs',
    role: 'On the side of the hip. Stops the knee caving inward and keeps the pelvis level when you walk. Weakness here often shows up as knee pain.',
  },
  {
    id: 'glute_min',
    name: 'Gluteus minimus',
    short: 'Glute min',
    group: 'legs',
    role: 'The deepest glute, under the medius. Assists in stabilising the hip on single-leg work.',
  },
  {
    id: 'adductors',
    name: 'Hip adductors',
    short: 'Inner thigh',
    group: 'legs',
    role: 'The inner thigh group. Pulls the leg inward and contributes heavily to deep squats and wide-stance leg press.',
  },
  {
    id: 'hip_flexors',
    name: 'Hip flexors (iliopsoas)',
    short: 'Hip flexors',
    group: 'legs',
    role: 'Lift the knee toward the chest. Chronically shortened by desk work, and heavily involved in leg raises.',
  },
  {
    id: 'gastrocnemius',
    name: 'Gastrocnemius',
    short: 'Calf (upper)',
    group: 'legs',
    role: 'The visible diamond-shaped calf. Crosses the knee, so it works best with the leg STRAIGHT, as in standing calf raises.',
  },
  {
    id: 'soleus',
    name: 'Soleus',
    short: 'Calf (deep/lower)',
    group: 'legs',
    role: 'The flat muscle underneath the gastroc. Works best with the knee BENT, as in seated calf raises. Skipping these is why many calves stall.',
  },
  {
    id: 'tibialis_anterior',
    name: 'Tibialis anterior',
    short: 'Shin',
    group: 'legs',
    role: 'The muscle on the front of the shin. Lifts the foot. Rarely trained, but helps ankle health and balance.',
  },

  // ---------------- CORE ----------------
  {
    id: 'abs_upper',
    name: 'Rectus abdominis — upper',
    short: 'Upper abs',
    group: 'core',
    role: 'The upper portion of the six-pack sheet. Worked when you curl the ribcage down toward the pelvis, as in crunches.',
  },
  {
    id: 'abs_lower',
    name: 'Rectus abdominis — lower',
    short: 'Lower abs',
    group: 'core',
    role: 'The lower portion of the same sheet. Worked when you curl the pelvis up toward the ribs, as in leg and knee raises.',
  },
  {
    id: 'obliques_external',
    name: 'External obliques',
    short: 'Outer obliques',
    group: 'core',
    role: 'The outer side-waist muscles. Rotate and side-bend the trunk, and resist rotation during carries.',
  },
  {
    id: 'obliques_internal',
    name: 'Internal obliques',
    short: 'Inner obliques',
    group: 'core',
    role: 'Sit underneath the external obliques and work with them on every twist and anti-rotation hold.',
  },
  {
    id: 'transverse_abs',
    name: 'Transverse abdominis',
    short: 'Deep core (TVA)',
    group: 'core',
    role: 'The deepest layer, wrapping the trunk like a belt. Braces the spine under load. Trained by planks and heavy carries.',
  },
]

export const MUSCLE_BY_ID: Record<MuscleId, Muscle> = Object.fromEntries(
  MUSCLES.map((m) => [m.id, m]),
) as Record<MuscleId, Muscle>

export const GROUP_COLOR: Record<MuscleGroupId, string> = Object.fromEntries(
  GROUPS.map((g) => [g.id, g.color]),
) as Record<MuscleGroupId, string>
