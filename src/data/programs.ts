import type { Program } from '../types'

/**
 * Built for: Yadu Krishna — 23, 170 cm, 78 kg, ~3 months consistent training,
 * desk-based IT work, evening sessions, no reported injuries.
 * Goal: fat loss toward 70 kg while keeping and building muscle.
 *
 * Structure: 4 core days that form a complete week on their own, plus 2
 * add-on days. Drop days 5 and 6 in a busy week and nothing is lost.
 */
export const PROGRAM_6_DAY: Program = {
  id: 'split-6',
  name: '4 + 2 Day Split',
  summary:
    'Four core days cover the whole body. Two add-on days give chest, back and arms a second weekly session and patch the side and rear delts. Skip days 5 and 6 whenever the week gets busy.',
  days: [
    // ---------------------------------------------------------------
    {
      id: 'd1',
      label: 'Day 1',
      title: 'Chest + Triceps',
      subtitle: 'Upper chest priority, then all three triceps heads',
      kind: 'core',
      weekday: 'Monday',
      estMinutes: 55,
      blocks: [
        { exerciseId: 'incline_press_machine', sets: 3, repsLow: 8, repsHigh: 12, rest: '2 min', note: 'First while you are freshest — upper chest is the weak point to prioritise.' },
        { exerciseId: 'machine_chest_press', sets: 3, repsLow: 8, repsHigh: 12, rest: '2 min' },
        { exerciseId: 'pec_deck', sets: 3, repsLow: 12, repsHigh: 15, rest: '90 sec' },
        { exerciseId: 'overhead_rope_extension', sets: 3, repsLow: 10, repsHigh: 12, rest: '90 sec', note: 'Long head first, while the triceps are still fresh.' },
        { exerciseId: 'rope_pushdown', sets: 3, repsLow: 10, repsHigh: 15, rest: '60-90 sec' },
        { exerciseId: 'triceps_machine', sets: 2, repsLow: 12, repsHigh: 15, rest: '60 sec', note: 'Optional finisher. Drop it if you are short on time.' },
      ],
    },
    // ---------------------------------------------------------------
    {
      id: 'd2',
      label: 'Day 2',
      title: 'Back + Biceps',
      subtitle: 'Width, then thickness, then both biceps heads',
      kind: 'core',
      weekday: 'Tuesday',
      estMinutes: 55,
      blocks: [
        { exerciseId: 'lat_pulldown', sets: 3, repsLow: 8, repsHigh: 12, rest: '2 min' },
        { exerciseId: 'seated_cable_row', sets: 3, repsLow: 8, repsHigh: 12, rest: '2 min', note: 'Main thickness movement. This is what your old plan was short of.' },
        { exerciseId: 'chest_supported_row', sets: 3, repsLow: 10, repsHigh: 12, rest: '90 sec' },
        { exerciseId: 'incline_db_curl', sets: 3, repsLow: 10, repsHigh: 12, rest: '90 sec', note: 'Arms behind the body — long head / peak.' },
        { exerciseId: 'preacher_machine', sets: 3, repsLow: 10, repsHigh: 12, rest: '90 sec', note: 'Arms in front — short head / width. Deliberately paired with the above.' },
        { exerciseId: 'hammer_curl', sets: 2, repsLow: 10, repsHigh: 15, rest: '60-90 sec' },
      ],
    },
    // ---------------------------------------------------------------
    {
      id: 'd3',
      label: 'Day 3',
      title: 'Legs',
      subtitle: 'Quads, hamstrings at both joints, glutes and both calf muscles',
      kind: 'core',
      weekday: 'Wednesday',
      estMinutes: 65,
      blocks: [
        { exerciseId: 'leg_press', sets: 3, repsLow: 8, repsHigh: 12, rest: '2-3 min' },
        { exerciseId: 'rdl', sets: 3, repsLow: 8, repsHigh: 10, rest: '2 min', note: 'Hamstrings at the HIP. Stop when the lower back wants to round.' },
        { exerciseId: 'hack_squat', sets: 2, repsLow: 10, repsHigh: 12, rest: '2 min' },
        { exerciseId: 'seated_leg_curl', sets: 3, repsLow: 10, repsHigh: 15, rest: '90 sec', note: 'Hamstrings at the KNEE. Reaches the short head, which RDLs cannot.' },
        { exerciseId: 'leg_extension', sets: 2, repsLow: 12, repsHigh: 15, rest: '90 sec' },
        { exerciseId: 'standing_calf_raise', sets: 3, repsLow: 12, repsHigh: 20, rest: '60-90 sec', note: 'Knees STRAIGHT — gastrocnemius.' },
        { exerciseId: 'seated_calf_raise', sets: 2, repsLow: 15, repsHigh: 20, rest: '60 sec', note: 'Knees BENT — soleus. Different muscle, not a repeat.' },
      ],
    },
    // ---------------------------------------------------------------
    {
      id: 'd4',
      label: 'Day 4',
      title: 'Shoulders + Core + Forearms',
      subtitle: 'All three delt heads, both ab regions, grip',
      kind: 'core',
      weekday: 'Thursday',
      estMinutes: 55,
      blocks: [
        { exerciseId: 'machine_shoulder_press', sets: 3, repsLow: 8, repsHigh: 12, rest: '2 min' },
        { exerciseId: 'lateral_raise', sets: 3, repsLow: 12, repsHigh: 15, rest: '60-90 sec', note: 'Light and controlled. Lower over 2-3 seconds.' },
        { exerciseId: 'reverse_pec_deck', sets: 3, repsLow: 12, repsHigh: 15, rest: '60-90 sec' },
        { exerciseId: 'face_pull', sets: 2, repsLow: 15, repsHigh: 20, rest: '60 sec', note: 'Shoulder health and desk-posture work. Keep it light.' },
        { exerciseId: 'cable_crunch', sets: 3, repsLow: 12, repsHigh: 15, rest: '60 sec', note: 'Upper abs — curl the ribs down.' },
        { exerciseId: 'hanging_leg_raise', sets: 3, repsLow: 10, repsHigh: 15, rest: '60 sec', note: 'Lower abs — tuck the pelvis at the top.' },
        { exerciseId: 'farmer_carry', sets: 3, repsLow: 30, repsHigh: 45, rest: '60-90 sec', note: 'Reps here are SECONDS of walking.' },
      ],
    },
    // ---------------------------------------------------------------
    {
      id: 'd5',
      label: 'Day 5',
      title: 'Chest + Back',
      subtitle: 'Second weekly hit, plus the side and rear delt patch',
      kind: 'addon',
      weekday: 'Friday',
      estMinutes: 50,
      blocks: [
        { exerciseId: 'incline_press_machine', sets: 3, repsLow: 10, repsHigh: 12, rest: '90 sec' },
        { exerciseId: 'lat_pulldown', sets: 3, repsLow: 10, repsHigh: 12, rest: '90 sec' },
        { exerciseId: 'chest_dips', sets: 2, repsLow: 10, repsHigh: 12, rest: '90 sec', note: 'Lower chest — the one region your old plan never trained directly.' },
        { exerciseId: 'seated_cable_row', sets: 3, repsLow: 10, repsHigh: 12, rest: '90 sec' },
        { exerciseId: 'lateral_raise', sets: 3, repsLow: 12, repsHigh: 20, rest: '60 sec', note: 'Second weekly side-delt session. Go lighter than Day 4.' },
        { exerciseId: 'reverse_pec_deck', sets: 3, repsLow: 15, repsHigh: 20, rest: '60 sec', note: 'Second weekly rear-delt session.' },
      ],
    },
    // ---------------------------------------------------------------
    {
      id: 'd6',
      label: 'Day 6',
      title: 'Arms',
      subtitle: 'Biceps, triceps, brachialis and forearms',
      kind: 'addon',
      weekday: 'Saturday',
      estMinutes: 50,
      blocks: [
        { exerciseId: 'preacher_machine', sets: 3, repsLow: 10, repsHigh: 12, rest: '75 sec' },
        { exerciseId: 'overhead_rope_extension', sets: 3, repsLow: 10, repsHigh: 12, rest: '75 sec', note: 'Pair with the curl above as a superset to save time.' },
        { exerciseId: 'incline_db_curl', sets: 3, repsLow: 10, repsHigh: 12, rest: '75 sec' },
        { exerciseId: 'rope_pushdown', sets: 3, repsLow: 12, repsHigh: 15, rest: '60 sec' },
        { exerciseId: 'hammer_curl', sets: 3, repsLow: 10, repsHigh: 15, rest: '60 sec', note: 'Brachialis — grows arm thickness under the biceps.' },
        { exerciseId: 'triceps_dips', sets: 2, repsLow: 10, repsHigh: 12, rest: '90 sec' },
        { exerciseId: 'wrist_curl', sets: 2, repsLow: 15, repsHigh: 20, rest: '45 sec' },
      ],
    },
  ],
}

export const PROGRAMS: Program[] = [PROGRAM_6_DAY]

export const WEEK_ORDER = [
  { day: 'Mon', dayId: 'd1' },
  { day: 'Tue', dayId: 'd2' },
  { day: 'Wed', dayId: 'd3' },
  { day: 'Thu', dayId: 'd4' },
  { day: 'Fri', dayId: 'd5' },
  { day: 'Sat', dayId: 'd6' },
  { day: 'Sun', dayId: null },
]

export const TRAINING_RULES = [
  {
    title: 'Leave 2 reps in reserve',
    body: 'Finish most sets feeling you had about 2 more clean reps available. If you have to swing, cut the range short or change posture to hit the minimum reps, the weight is too heavy.',
  },
  {
    title: 'Double progression',
    body: 'Stay at the same weight until you hit the TOP of the rep range on every set with good form. Only then add the smallest increment available. If you drop below the bottom of the range, reduce the load.',
  },
  {
    title: 'Warm up properly',
    body: '5 to 8 minutes of easy walking or cycling, then 1 to 3 progressively heavier warm-up sets on the first main lift of the day. Warm-up sets never count as working sets.',
  },
  {
    title: 'Four days is a complete week',
    body: 'Days 1 to 4 cover every muscle group. Days 5 and 6 are a bonus. Hitting 4 days every week beats hitting 6 days for a fortnight and then stopping.',
  },
  {
    title: 'Track each exercise separately',
    body: 'Machine weight numbers are not comparable between machines. Log the actual machine or dumbbell weight you used, and note it if you used an alternative.',
  },
  {
    title: 'Pain is not soreness',
    body: 'Stop any exercise that causes sharp, radiating or joint pain, and do not push through it with an alternative. Ordinary muscle soreness a day later is normal and is not a measure of a good session.',
  },
]
