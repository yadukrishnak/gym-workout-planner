import type { Block, Program } from '../types'

/**
 * Private programme. Deliberately NOT exported into the public PROGRAMS list —
 * it is reached only through the /yadu route.
 *
 * Built for: early intermediate, ~6 months consistent training, desk job,
 * evening sessions, no reported injuries. Trains 4 days reliably, 6 when the
 * week allows.
 *
 * Two constraints that shaped it:
 *  1. Every session must cover ALL heads of the muscle it targets, not just
 *     the easy middle. Chest gets clavicular, sternal and costal work on the
 *     same day; triceps gets long, lateral and medial; delts get all three.
 *  2. No Romanian deadlift. The hip-extension job of the hamstrings is picked
 *     up by the cable pull-through instead, which loads the same function with
 *     far less spinal compression.
 *
 * Exercise selection is restricted to equipment confirmed from the gym
 * photographs. Where a machine could not be confirmed, the note says so.
 */

const b = (
  exerciseId: string,
  sets: number,
  repsLow: number,
  repsHigh: number,
  rest: string,
  note?: string,
  isTime?: boolean,
): Block => ({ exerciseId, sets, repsLow, repsHigh, rest, note, isTime })

export const PERSONAL_PROGRAM: Program = {
  id: 'personal',
  name: 'Personal Plan',
  tagline: 'Every head of every muscle, four days a week. Six when there is time.',
  summary:
    'Four core days that cover the whole body, plus two optional add-on days. Each session is built so no head of the target muscle is skipped — upper, middle and lower chest on chest day; all three triceps heads; all four quadriceps; both calf muscles; front, side and rear delts. Core is trained three times a week across every region, not as an afterthought.',
  daysPerWeek: 6,
  level: 'intermediate',
  goals: ['muscle', 'fat-loss'],
  sessionMinutes: 65,
  bestFor:
    'You. Built around your gym, your four-reliable-days schedule, and the exercises you actually want to do.',
  tradeOff:
    'Legs are trained once a week, because both add-on days go to upper body. That is a real cost — if leg size becomes the priority, swap Day 5 for a second leg session. Sessions are also longer than a typical split, because covering every head of a muscle takes more exercises.',
  equipment: 'Your gym — machines, cables, Smith, barbells and dumbbells',
  days: [
    // =================================================================
    {
      id: 'y1',
      label: 'Day 1',
      title: 'Chest + Triceps',
      subtitle: 'All three chest heads, then all three triceps heads',
      kind: 'core',
      weekday: 'Monday',
      estMinutes: 65,
      blocks: [
        b('incline_press_machine', 4, 8, 12, '2 min', 'UPPER chest (clavicular head). First while you are freshest — this is the head most people under-train.'),
        b('machine_chest_press', 4, 8, 12, '2 min', 'MIDDLE chest (sternal head). The bulk of chest size.'),
        b('chest_dips', 3, 8, 12, '2 min', 'LOWER chest (costal head). Lean forward about 30 degrees. Use the dip/chin assist machine and reduce the assistance over time.'),
        b('pec_deck', 3, 12, 15, '90 sec', 'Mid-chest under stretch, with no triceps involvement to limit you.'),
        b('overhead_rope_extension', 4, 10, 12, '90 sec', 'Triceps LONG head. Only gets a full stretch overhead — pushdowns alone will never develop it.'),
        b('rope_pushdown', 3, 10, 15, '75 sec', 'Triceps LATERAL head. The horseshoe.'),
        b('triceps_machine', 3, 12, 15, '60 sec', 'Triceps MEDIAL head, which works hardest at full lockout and lighter loads.'),
      ],
    },
    // =================================================================
    {
      id: 'y2',
      label: 'Day 2',
      title: 'Back + Biceps',
      subtitle: 'Width, thickness, lower traps, then both biceps heads',
      kind: 'core',
      weekday: 'Tuesday',
      estMinutes: 70,
      blocks: [
        b('lat_pulldown', 4, 8, 12, '2 min', 'LATS — width. Pull the shoulder blades down first, then bend the elbows.'),
        b('seated_cable_row', 4, 8, 12, '2 min', 'MID TRAPS and RHOMBOIDS — thickness. The single most important row you do.'),
        b('chest_supported_row', 3, 10, 12, '90 sec', 'RHOMBOIDS again with the lower back removed entirely by the chest pad.'),
        b('straight_arm_pulldown', 3, 12, 15, '75 sec', 'LATS in isolation — the one back movement where your biceps cannot be the limiting factor.'),
        b('face_pull', 3, 15, 20, '60 sec', 'LOWER TRAPS and REAR DELTS. Also the best single exercise for undoing a day at a desk.'),
        b('incline_db_curl', 4, 10, 12, '90 sec', 'Biceps LONG head — the peak. Arms hang behind the body; that stretch is the whole point.'),
        b('preacher_machine', 3, 10, 12, '90 sec', 'Biceps SHORT head — arm width from the front. Deliberately paired with the exercise above.'),
        b('hammer_curl', 3, 10, 15, '60 sec', 'BRACHIALIS and BRACHIORADIALIS. The brachialis sits under the biceps — growing it pushes the biceps up.'),
      ],
    },
    // =================================================================
    {
      id: 'y3',
      label: 'Day 3',
      title: 'Legs',
      subtitle: 'All four quad heads, hamstrings at both joints, both calf muscles',
      kind: 'core',
      weekday: 'Wednesday',
      estMinutes: 75,
      blocks: [
        b('leg_press', 4, 8, 12, '2-3 min', 'Overall quads and glutes. Keep your hips flat against the pad — depth is limited by that, not by the machine.'),
        b('hack_squat', 3, 10, 12, '2 min', 'VASTUS LATERALIS and MEDIALIS — the outer sweep and the teardrop above the knee.'),
        b('leg_extension', 3, 12, 15, '90 sec', 'RECTUS FEMORIS. The only quad that crosses the hip, so this is the only exercise that fully reaches it.'),
        b('standing_leg_curl', 3, 10, 12, '90 sec', 'Hamstrings at the KNEE, one leg at a time. Your gym’s iso-lateral kneeling curl.'),
        b('seated_leg_curl', 3, 10, 15, '90 sec', 'Hamstrings again under more stretch. Reaches the SHORT head of biceps femoris, which no hinge can.'),
        b('cable_pull_through', 3, 12, 15, '90 sec', 'Hamstrings at the HIP, plus glutes. This replaces the Romanian deadlift — same job, far less load on the lower back.'),
        b('calf_press', 4, 12, 20, '75 sec', 'GASTROCNEMIUS. Legs near straight on the leg press. Full heel drop, one second pause at the top.'),
        b('seated_calf_raise', 3, 15, 20, '60 sec', 'SOLEUS — knees bent. Roughly half your calf size and almost nobody trains it. If there is no seated machine, do these on the leg press with the knees softly bent.'),
      ],
    },
    // =================================================================
    {
      id: 'y4',
      label: 'Day 4',
      title: 'Shoulders + Core',
      subtitle: 'All three delt heads, traps, then the full core block',
      kind: 'core',
      weekday: 'Thursday',
      estMinutes: 70,
      blocks: [
        b('machine_shoulder_press', 4, 8, 12, '2 min', 'FRONT delt. Keep your ribs down — if they flare off the pad, go lighter.'),
        b('lateral_raise', 4, 12, 20, '60 sec', 'SIDE delt. The single biggest contributor to looking broad. Light, and lower over 2-3 seconds.'),
        b('cable_lateral_raise', 3, 15, 20, '60 sec', 'SIDE delt from a second angle, with tension at the bottom where dumbbells give you nothing.'),
        b('reverse_pec_deck', 4, 12, 15, '60 sec', 'REAR delt — the most neglected muscle in most programmes.'),
        b('db_shrug', 3, 10, 15, '60 sec', 'UPPER TRAPS. Straight up, pause a full second, no rolling.'),
        b('cable_crunch', 4, 12, 15, '60 sec', 'UPPER abs. Curl the ribcage toward the pelvis. Add weight over time — abs respond to load like any other muscle.'),
        b('hanging_leg_raise', 4, 10, 15, '60 sec', 'LOWER abs. Raise the knees, then TUCK the pelvis at the top. Without that tuck it is only a hip-flexor exercise.'),
        b('pallof_press', 3, 10, 12, '45 sec', 'OBLIQUES, anti-rotation. Per side. Resist the twist — that is the entire exercise.'),
        b('plank', 3, 30, 50, '45 sec', 'TRANSVERSE ABDOMINIS. Reps are SECONDS. Stop when the hips sag, not when the timer ends.', true),
      ],
    },
    // =================================================================
    {
      id: 'y5',
      label: 'Day 5',
      title: 'Chest + Back',
      subtitle: 'Optional. Second weekly hit on the two biggest upper-body groups',
      kind: 'addon',
      weekday: 'Friday',
      estMinutes: 55,
      blocks: [
        b('incline_press_machine', 3, 10, 12, '90 sec', 'Upper chest again — the head worth the extra frequency.'),
        b('close_grip_pulldown', 3, 10, 12, '90 sec', 'Neutral grip, longer range, kinder on the elbows than the wide pulldown.'),
        b('cable_crossover', 3, 12, 15, '75 sec', 'Chest with constant tension and no triceps limit. Vary pulley height to shift between upper and lower.'),
        b('chest_supported_row', 3, 10, 12, '90 sec'),
        b('lateral_raise', 3, 15, 20, '60 sec', 'Side delts a second time this week. They tolerate the frequency and respond to it.'),
        b('reverse_pec_deck', 3, 15, 20, '60 sec', 'Rear delts a second time.'),
      ],
    },
    // =================================================================
    {
      id: 'y6',
      label: 'Day 6',
      title: 'Arms + Core',
      subtitle: 'Optional. Direct arm work and the second core session',
      kind: 'addon',
      weekday: 'Saturday',
      estMinutes: 55,
      blocks: [
        b('preacher_machine', 3, 10, 12, '75 sec', 'Superset with the triceps movement below to halve the time.'),
        b('overhead_rope_extension', 3, 10, 12, '75 sec'),
        b('incline_db_curl', 3, 10, 12, '75 sec'),
        b('triceps_dips', 3, 10, 12, '90 sec', 'Torso upright, elbows tucked, stop at 90 degrees.'),
        b('hammer_curl', 3, 10, 15, '60 sec'),
        b('wrist_curl', 3, 15, 20, '45 sec', 'FOREARM FLEXORS. Full range, light weight, high reps.'),
        b('side_plank', 3, 30, 45, '45 sec', 'OBLIQUES from the side. Reps are SECONDS, per side.', true),
        b('farmer_carry', 3, 30, 45, '60 sec', 'Grip, traps and deep core at once. Reps are SECONDS of walking.', true),
      ],
    },
  ],
}

/** Notes shown at the top of the personal page. */
export const PERSONAL_NOTES = [
  {
    title: 'Why there is no Romanian deadlift',
    body: 'Your hamstrings do two separate jobs: bending the knee, and extending the hip. Leg curls cover the knee. The cable pull-through on Day 3 covers the hip, which is the job RDLs would have done — same muscle function, far less compression on the lower back. Dropping both would have left half the muscle untrained.',
  },
  {
    title: 'Four days is the plan, not the minimum',
    body: 'Days 1 to 4 cover every muscle group and every head within it. Days 5 and 6 are genuinely optional — skipping them costs you a second weekly hit on chest, back and arms, and nothing else. Do not treat a four-day week as a failure.',
  },
  {
    title: 'Core is trained properly, not tacked on',
    body: 'Day 4 covers upper abs under load, lower abs with a pelvic tuck, obliques with anti-rotation, and the deep transverse abdominis with a braced hold. Day 6 adds lateral obliques and loaded carries. That is all five regions, twice a week, progressively loaded.',
  },
  {
    title: 'Legs once a week is a deliberate trade',
    body: 'Both add-on days go to upper body, which is what you asked for. The cost is that legs get one session. It is a reasonable choice, but it is a choice — if leg development stalls, swap Day 5 for a second leg day.',
  },
  {
    title: 'Equipment I could not confirm',
    body: 'A seated calf raise machine was not identifiable in your gym photographs. Day 3 assumes one exists; if it does not, do bent-knee calf presses on the leg press instead — the bent knee is what targets the soleus. Everything else is on equipment confirmed from the photos.',
  },
]
