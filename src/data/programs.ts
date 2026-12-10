import { TRAINING_TEMPLATES } from './trainingTemplates.ts'
import type { Block, Program } from '../types'

/** Shorthand so the day definitions stay readable. */
const b = (
  exerciseId: string,
  sets: number,
  repsLow: number,
  repsHigh: number,
  rest: string,
  note?: string,
  isTime?: boolean,
): Block => ({ exerciseId, sets, repsLow, repsHigh, rest, note, isTime })

// =====================================================================
// 3-DAY — PUSH / PULL / LEGS
// =====================================================================
export const PPL_3: Program = {
  id: 'ppl-3',
  name: '3-Day Push / Pull / Legs',
  tagline: 'Three focused sessions for a three-day training week.',
  summary:
    'Three sessions a week, each covering a third of the body. Push trains chest, shoulders and triceps; Pull trains back and biceps; Legs trains everything below the waist. Every muscle gets one focused session, and you have four rest days to recover.',
  daysPerWeek: 3,
  level: 'beginner',
  goals: ['muscle', 'general', 'fat-loss'],
  sessionMinutes: 55,
  bestFor:
    'Anyone starting out, or anyone whose week genuinely only has three gym slots in it. Consistency beats ambition.',
  tradeOff:
    'Each area gets one focused session. If those sessions become too long, distributing the same work across more days may suit you.',
  equipment: 'Full gym — machines, cables, barbells and dumbbells',
  days: [
    {
      id: 'p3-push',
      label: 'Day 1',
      title: 'Push',
      subtitle: 'Chest, shoulders and triceps',
      kind: 'core',
      weekday: 'Monday',
      estMinutes: 55,
      blocks: [
        b('machine_chest_press', 3, 8, 12, '2 min', 'Start with the big press while you are freshest.'),
        b('incline_db_press', 3, 8, 12, '2 min'),
        b('machine_shoulder_press', 3, 8, 12, '2 min'),
        b('pec_deck', 2, 12, 15, '90 sec'),
        b('lateral_raise', 3, 12, 20, '60 sec', 'Light and controlled. Lower over 2 to 3 seconds.'),
        b('overhead_rope_extension', 3, 10, 12, '75 sec', 'Overhead first — it reaches the long head, which pushdowns miss.'),
        b('rope_pushdown', 2, 12, 15, '60 sec'),
      ],
    },
    {
      id: 'p3-pull',
      label: 'Day 2',
      title: 'Pull',
      subtitle: 'Back, rear delts and biceps',
      kind: 'core',
      weekday: 'Wednesday',
      estMinutes: 55,
      blocks: [
        b('lat_pulldown', 3, 8, 12, '2 min', 'Width first.'),
        b('seated_cable_row', 3, 8, 12, '2 min', 'Then thickness. This is the most important row you will do.'),
        b('chest_supported_row', 2, 10, 12, '90 sec'),
        b('face_pull', 3, 15, 20, '60 sec', 'Rear delts and shoulder health. Keep it light.'),
        b('ez_curl', 3, 10, 12, '75 sec'),
        b('hammer_curl', 2, 10, 15, '60 sec', 'Brachialis — adds thickness under the biceps.'),
      ],
    },
    {
      id: 'p3-legs',
      label: 'Day 3',
      title: 'Legs',
      subtitle: 'Quads, hamstrings, glutes, calves and core',
      kind: 'core',
      weekday: 'Friday',
      estMinutes: 60,
      blocks: [
        b('leg_press', 3, 8, 12, '2-3 min'),
        b('rdl', 3, 8, 10, '2 min', 'Hamstrings at the HIP. Stop when the lower back wants to round.'),
        b('leg_extension', 3, 12, 15, '90 sec'),
        b('seated_leg_curl', 3, 10, 15, '90 sec', 'Hamstrings at the KNEE. Reaches the short head, which RDLs cannot.'),
        b('standing_calf_raise', 3, 12, 20, '60 sec', 'Knees STRAIGHT.'),
        b('seated_calf_raise', 2, 15, 20, '60 sec', 'Knees BENT. A different muscle, not a repeat.'),
        b('cable_crunch', 3, 12, 15, '60 sec'),
      ],
    },
  ],
}

// =====================================================================
// 4-DAY — UPPER / LOWER
// =====================================================================
export const UL_4: Program = {
  id: 'ul-4',
  name: '4-Day Upper / Lower',
  tagline: 'Alternate upper and lower sessions across four training days.',
  summary:
    'Two upper-body days and two lower-body days. Every muscle is trained twice a week, which is the frequency the research most consistently favours, while still leaving three rest days.',
  daysPerWeek: 4,
  level: 'intermediate',
  goals: ['muscle', 'strength', 'fat-loss'],
  sessionMinutes: 60,
  bestFor:
    'Anyone past their first six months who wants the most muscle per hour spent in the gym. This is the split most coaches would pick if they could only recommend one.',
  tradeOff:
    'Sessions are longer than a 5 or 6-day split because each one covers more ground. If you are short on time per session rather than days per week, PPL suits you better.',
  equipment: 'Full gym — machines, cables, barbells and dumbbells',
  days: [
    {
      id: 'ul-ua',
      label: 'Day 1',
      title: 'Upper A',
      subtitle: 'Horizontal push and pull emphasis',
      kind: 'core',
      weekday: 'Monday',
      estMinutes: 60,
      blocks: [
        b('barbell_bench', 4, 6, 10, '2-3 min', 'Heaviest press of the week. Use a spotter or safety pins.'),
        b('seated_cable_row', 4, 8, 12, '2 min'),
        b('incline_db_press', 3, 10, 12, '90 sec'),
        b('lat_pulldown', 3, 10, 12, '90 sec'),
        b('lateral_raise', 3, 12, 20, '60 sec'),
        b('ez_curl', 3, 10, 12, '60 sec'),
        b('rope_pushdown', 3, 10, 15, '60 sec'),
      ],
    },
    {
      id: 'ul-la',
      label: 'Day 2',
      title: 'Lower A',
      subtitle: 'Squat emphasis',
      kind: 'core',
      weekday: 'Tuesday',
      estMinutes: 60,
      blocks: [
        b('barbell_squat', 4, 6, 10, '3 min', 'Set the safety pins before you start.'),
        b('rdl', 3, 8, 10, '2 min'),
        b('leg_press', 3, 10, 15, '2 min'),
        b('seated_leg_curl', 3, 10, 15, '90 sec'),
        b('standing_calf_raise', 4, 12, 20, '60 sec'),
        b('plank', 3, 30, 45, '60 sec', 'Reps here are SECONDS.', true),
      ],
    },
    {
      id: 'ul-ub',
      label: 'Day 3',
      title: 'Upper B',
      subtitle: 'Vertical push and pull emphasis',
      kind: 'core',
      weekday: 'Thursday',
      estMinutes: 60,
      blocks: [
        b('machine_shoulder_press', 4, 8, 12, '2 min'),
        b('assisted_pull_up', 4, 6, 10, '2 min', 'Reduce the assistance over time — that is the progression.'),
        b('incline_press_machine', 3, 10, 12, '90 sec'),
        b('chest_supported_row', 3, 10, 12, '90 sec'),
        b('reverse_pec_deck', 3, 15, 20, '60 sec'),
        b('incline_db_curl', 3, 10, 12, '60 sec'),
        b('overhead_rope_extension', 3, 10, 12, '60 sec'),
      ],
    },
    {
      id: 'ul-lb',
      label: 'Day 4',
      title: 'Lower B',
      subtitle: 'Hinge and single-leg emphasis',
      kind: 'core',
      weekday: 'Friday',
      estMinutes: 60,
      blocks: [
        b('hip_thrust', 4, 8, 12, '2 min'),
        b('split_squat', 3, 8, 12, '2 min', 'Per leg. Hold a rack for balance if you need to.'),
        b('lying_leg_curl', 3, 10, 15, '90 sec'),
        b('leg_extension', 3, 12, 15, '90 sec'),
        b('seated_calf_raise', 4, 15, 20, '60 sec'),
        b('hanging_leg_raise', 3, 10, 15, '60 sec'),
      ],
    },
  ],
}

// =====================================================================
// 5-DAY — PUSH / PULL / LEGS / UPPER / LOWER
// =====================================================================
export const PPLUL_5: Program = {
  id: 'pplul-5',
  name: '5-Day Push / Pull / Legs + Upper / Lower',
  tagline: 'Hits every muscle roughly 1.7 times a week.',
  summary:
    'Three PPL days followed by an upper and a lower day. The hybrid means nothing is trained only once a week, and the extra upper/lower days let you attack whatever is lagging. Widely considered the best 5-day structure.',
  daysPerWeek: 5,
  level: 'intermediate',
  goals: ['muscle', 'strength'],
  sessionMinutes: 60,
  bestFor:
    'Someone with a year or more of steady training who can reliably get to the gym five times a week and recovers well.',
  tradeOff:
    'Five days only beats four if your sleep and food support it. If you are in a hard calorie deficit or sleeping badly, the fourth and fifth sessions start costing you more than they give.',
  equipment: 'Full gym — machines, cables, barbells and dumbbells',
  days: [
    {
      id: 'p5-push',
      label: 'Day 1',
      title: 'Push',
      subtitle: 'Chest, shoulders, triceps',
      kind: 'core',
      weekday: 'Monday',
      estMinutes: 60,
      blocks: [
        b('barbell_bench', 4, 6, 10, '2-3 min'),
        b('machine_shoulder_press', 3, 8, 12, '2 min'),
        b('incline_db_press', 3, 10, 12, '90 sec'),
        b('cable_crossover', 3, 12, 15, '75 sec'),
        b('lateral_raise', 3, 12, 20, '60 sec'),
        b('overhead_rope_extension', 3, 10, 12, '60 sec'),
        b('rope_pushdown', 2, 12, 15, '60 sec'),
      ],
    },
    {
      id: 'p5-pull',
      label: 'Day 2',
      title: 'Pull',
      subtitle: 'Back, rear delts, biceps',
      kind: 'core',
      weekday: 'Tuesday',
      estMinutes: 60,
      blocks: [
        b('assisted_pull_up', 4, 6, 10, '2 min'),
        b('seated_cable_row', 4, 8, 12, '2 min'),
        b('chest_supported_row', 3, 10, 12, '90 sec'),
        b('straight_arm_pulldown', 3, 12, 15, '60 sec', 'The one lat move the biceps cannot limit.'),
        b('face_pull', 3, 15, 20, '60 sec'),
        b('incline_db_curl', 3, 10, 12, '60 sec'),
        b('hammer_curl', 2, 10, 15, '60 sec'),
      ],
    },
    {
      id: 'p5-legs',
      label: 'Day 3',
      title: 'Legs',
      subtitle: 'Quads, hamstrings, glutes, calves',
      kind: 'core',
      weekday: 'Wednesday',
      estMinutes: 65,
      blocks: [
        b('barbell_squat', 4, 6, 10, '3 min'),
        b('rdl', 3, 8, 10, '2 min'),
        b('leg_press', 3, 10, 15, '2 min'),
        b('seated_leg_curl', 3, 10, 15, '90 sec'),
        b('leg_extension', 3, 12, 15, '90 sec'),
        b('standing_calf_raise', 4, 12, 20, '60 sec'),
      ],
    },
    {
      id: 'p5-upper',
      label: 'Day 4',
      title: 'Upper',
      subtitle: 'Second upper-body hit, lighter and higher rep',
      kind: 'core',
      weekday: 'Friday',
      estMinutes: 55,
      blocks: [
        b('incline_press_machine', 3, 10, 12, '90 sec'),
        b('lat_pulldown', 3, 10, 12, '90 sec'),
        b('db_shoulder_press', 3, 10, 12, '90 sec'),
        b('one_arm_db_row', 3, 10, 12, '75 sec', 'Per side.'),
        b('reverse_pec_deck', 3, 15, 20, '60 sec'),
        b('cable_curl', 3, 12, 15, '60 sec'),
        b('triceps_machine', 3, 12, 15, '60 sec'),
      ],
    },
    {
      id: 'p5-lower',
      label: 'Day 5',
      title: 'Lower',
      subtitle: 'Hinge, glutes, single leg and core',
      kind: 'core',
      weekday: 'Saturday',
      estMinutes: 55,
      blocks: [
        b('hip_thrust', 4, 8, 12, '2 min'),
        b('split_squat', 3, 8, 12, '90 sec', 'Per leg.'),
        b('lying_leg_curl', 3, 10, 15, '90 sec'),
        b('hack_squat', 3, 10, 12, '2 min'),
        b('seated_calf_raise', 4, 15, 20, '60 sec'),
        b('cable_crunch', 3, 12, 15, '60 sec'),
        b('pallof_press', 2, 10, 12, '45 sec', 'Per side.'),
      ],
    },
  ],
}

// =====================================================================
// 6-DAY — PUSH / PULL / LEGS, TWICE
// =====================================================================
export const PPL_6: Program = {
  id: 'ppl-6',
  name: '6-Day Push / Pull / Legs',
  tagline: 'PPL run twice a week. Maximum frequency.',
  summary:
    'The full PPL rotation twice over, with one rest day. Each muscle gets two sessions a week and each session is relatively short, because the work is spread across six days instead of three or four.',
  daysPerWeek: 6,
  level: 'advanced',
  goals: ['muscle'],
  sessionMinutes: 55,
  bestFor:
    'Experienced lifters who recover well, sleep properly and genuinely enjoy being in the gym most days.',
  tradeOff:
    'Research cited by several large fitness publishers suggests a 4-day split builds muscle about as well as a 6-day one, with more recovery. Six days is a lifestyle choice as much as a training one — it is not automatically better.',
  equipment: 'Full gym — machines, cables, barbells and dumbbells',
  days: [
    {
      id: 'p6-push-a',
      label: 'Day 1',
      title: 'Push A',
      subtitle: 'Heavy chest emphasis',
      kind: 'core',
      weekday: 'Monday',
      estMinutes: 55,
      blocks: [
        b('barbell_bench', 4, 6, 8, '2-3 min'),
        b('machine_shoulder_press', 3, 8, 12, '2 min'),
        b('incline_db_press', 3, 8, 12, '90 sec'),
        b('lateral_raise', 3, 12, 20, '60 sec'),
        b('overhead_rope_extension', 3, 10, 12, '60 sec'),
        b('rope_pushdown', 2, 12, 15, '60 sec'),
      ],
    },
    {
      id: 'p6-pull-a',
      label: 'Day 2',
      title: 'Pull A',
      subtitle: 'Vertical pull emphasis',
      kind: 'core',
      weekday: 'Tuesday',
      estMinutes: 55,
      blocks: [
        b('assisted_pull_up', 4, 6, 10, '2 min'),
        b('seated_cable_row', 3, 8, 12, '2 min'),
        b('lat_pulldown', 3, 10, 12, '90 sec'),
        b('face_pull', 3, 15, 20, '60 sec'),
        b('ez_curl', 3, 10, 12, '60 sec'),
        b('hammer_curl', 2, 10, 15, '60 sec'),
      ],
    },
    {
      id: 'p6-legs-a',
      label: 'Day 3',
      title: 'Legs A',
      subtitle: 'Squat emphasis',
      kind: 'core',
      weekday: 'Wednesday',
      estMinutes: 60,
      blocks: [
        b('barbell_squat', 4, 6, 10, '3 min'),
        b('rdl', 3, 8, 10, '2 min'),
        b('leg_extension', 3, 12, 15, '90 sec'),
        b('seated_leg_curl', 3, 10, 15, '90 sec'),
        b('standing_calf_raise', 4, 12, 20, '60 sec'),
      ],
    },
    {
      id: 'p6-push-b',
      label: 'Day 4',
      title: 'Push B',
      subtitle: 'Shoulder and upper chest emphasis',
      kind: 'core',
      weekday: 'Thursday',
      estMinutes: 55,
      blocks: [
        b('db_shoulder_press', 4, 8, 12, '2 min'),
        b('incline_press_machine', 3, 10, 12, '90 sec'),
        b('chest_dips', 3, 8, 12, '90 sec', 'Lower chest. Use the assist machine if needed.'),
        b('cable_lateral_raise', 3, 12, 20, '60 sec'),
        b('triceps_machine', 3, 10, 15, '60 sec'),
        b('triceps_kickback', 2, 12, 15, '45 sec'),
      ],
    },
    {
      id: 'p6-pull-b',
      label: 'Day 5',
      title: 'Pull B',
      subtitle: 'Horizontal pull emphasis',
      kind: 'core',
      weekday: 'Friday',
      estMinutes: 55,
      blocks: [
        b('chest_supported_row', 4, 8, 12, '2 min'),
        b('close_grip_pulldown', 3, 10, 12, '90 sec'),
        b('one_arm_db_row', 3, 10, 12, '75 sec', 'Per side.'),
        b('rear_delt_row', 3, 15, 20, '60 sec'),
        b('preacher_machine', 3, 10, 12, '60 sec'),
        b('cable_hammer_curl', 2, 12, 15, '60 sec'),
      ],
    },
    {
      id: 'p6-legs-b',
      label: 'Day 6',
      title: 'Legs B',
      subtitle: 'Hinge, glutes and single leg',
      kind: 'core',
      weekday: 'Saturday',
      estMinutes: 60,
      blocks: [
        b('hip_thrust', 4, 8, 12, '2 min'),
        b('split_squat', 3, 8, 12, '90 sec', 'Per leg.'),
        b('lying_leg_curl', 3, 10, 15, '90 sec'),
        b('hack_squat', 3, 10, 12, '2 min'),
        b('seated_calf_raise', 4, 15, 20, '60 sec'),
        b('hanging_leg_raise', 3, 10, 15, '60 sec'),
      ],
    },
  ],
}

// =====================================================================
// 4 + 2 — FOUR CORE DAYS PLUS TWO OPTIONAL ADD-ONS
// =====================================================================
export const SPLIT_4_2: Program = {
  id: 'split-4-2',
  name: '4 + 2 Day Split',
  tagline: 'Four days that work on their own, plus two optional extras.',
  summary:
    'Four core days cover the entire body. Two optional add-on days give chest, back and arms a second weekly session and bring the side and rear delts to twice weekly. If life gets busy you drop the add-ons and lose nothing.',
  daysPerWeek: 6,
  level: 'beginner',
  goals: ['muscle', 'fat-loss', 'general'],
  sessionMinutes: 55,
  bestFor:
    'Anyone whose schedule is unpredictable. Most splits fall apart when you miss a day; this one is designed so the first four days are always a complete week.',
  tradeOff:
    'Legs are trained once a week, which is the price of having a dedicated arms day and a second chest/back day. If leg development is your priority, swap Day 6 for a second leg day.',
  equipment: 'Full gym — machines, cables, barbells and dumbbells',
  days: [
    {
      id: 'd1',
      label: 'Day 1',
      title: 'Chest + Triceps',
      subtitle: 'Upper chest priority, then all three triceps heads',
      kind: 'core',
      weekday: 'Monday',
      estMinutes: 55,
      blocks: [
        b('incline_press_machine', 3, 8, 12, '2 min', 'First while you are freshest — upper chest is the usual weak point.'),
        b('machine_chest_press', 3, 8, 12, '2 min'),
        b('pec_deck', 3, 12, 15, '90 sec'),
        b('overhead_rope_extension', 3, 10, 12, '90 sec', 'Long head first, while the triceps are fresh.'),
        b('rope_pushdown', 3, 10, 15, '60-90 sec'),
        b('triceps_machine', 2, 12, 15, '60 sec', 'Optional finisher. Drop it if short on time.'),
      ],
    },
    {
      id: 'd2',
      label: 'Day 2',
      title: 'Back + Biceps',
      subtitle: 'Width, then thickness, then both biceps heads',
      kind: 'core',
      weekday: 'Tuesday',
      estMinutes: 55,
      blocks: [
        b('lat_pulldown', 3, 8, 12, '2 min'),
        b('seated_cable_row', 3, 8, 12, '2 min', 'The main thickness movement.'),
        b('chest_supported_row', 3, 10, 12, '90 sec'),
        b('incline_db_curl', 3, 10, 12, '90 sec', 'Arms behind the body — long head, the peak.'),
        b('preacher_machine', 3, 10, 12, '90 sec', 'Arms in front — short head, the width. Deliberately paired with the above.'),
        b('hammer_curl', 2, 10, 15, '60-90 sec'),
      ],
    },
    {
      id: 'd3',
      label: 'Day 3',
      title: 'Legs',
      subtitle: 'Quads, hamstrings at both joints, glutes and both calf muscles',
      kind: 'core',
      weekday: 'Wednesday',
      estMinutes: 65,
      blocks: [
        b('leg_press', 3, 8, 12, '2-3 min'),
        b('rdl', 3, 8, 10, '2 min', 'Hamstrings at the HIP.'),
        b('hack_squat', 2, 10, 12, '2 min'),
        b('seated_leg_curl', 3, 10, 15, '90 sec', 'Hamstrings at the KNEE. Reaches the short head, which RDLs cannot.'),
        b('leg_extension', 2, 12, 15, '90 sec'),
        b('standing_calf_raise', 3, 12, 20, '60-90 sec', 'Knees STRAIGHT — gastrocnemius.'),
        b('seated_calf_raise', 2, 15, 20, '60 sec', 'Knees BENT — soleus. A different muscle, not a repeat.'),
      ],
    },
    {
      id: 'd4',
      label: 'Day 4',
      title: 'Shoulders + Core + Forearms',
      subtitle: 'All three delt heads, both ab regions, grip',
      kind: 'core',
      weekday: 'Thursday',
      estMinutes: 55,
      blocks: [
        b('machine_shoulder_press', 3, 8, 12, '2 min'),
        b('lateral_raise', 3, 12, 15, '60-90 sec', 'Light and controlled. Lower over 2 to 3 seconds.'),
        b('reverse_pec_deck', 3, 12, 15, '60-90 sec'),
        b('face_pull', 2, 15, 20, '60 sec', 'Shoulder health and desk-posture work.'),
        b('cable_crunch', 3, 12, 15, '60 sec', 'Upper abs — curl the ribs down.'),
        b('hanging_leg_raise', 3, 10, 15, '60 sec', 'Lower abs — tuck the pelvis at the top.'),
        b('farmer_carry', 3, 30, 45, '60-90 sec', 'Reps here are SECONDS of walking.', true),
      ],
    },
    {
      id: 'd5',
      label: 'Day 5',
      title: 'Chest + Back',
      subtitle: 'Second weekly hit, plus the side and rear delt patch',
      kind: 'addon',
      weekday: 'Friday',
      estMinutes: 50,
      blocks: [
        b('incline_press_machine', 3, 10, 12, '90 sec'),
        b('lat_pulldown', 3, 10, 12, '90 sec'),
        b('chest_dips', 2, 10, 12, '90 sec', 'Lower chest, the region most programmes never train directly.'),
        b('seated_cable_row', 3, 10, 12, '90 sec'),
        b('lateral_raise', 3, 12, 20, '60 sec', 'Second weekly side-delt session. Go lighter than Day 4.'),
        b('reverse_pec_deck', 3, 15, 20, '60 sec', 'Second weekly rear-delt session.'),
      ],
    },
    {
      id: 'd6',
      label: 'Day 6',
      title: 'Arms',
      subtitle: 'Biceps, triceps, brachialis and forearms',
      kind: 'addon',
      weekday: 'Saturday',
      estMinutes: 50,
      blocks: [
        b('preacher_machine', 3, 10, 12, '75 sec'),
        b('overhead_rope_extension', 3, 10, 12, '75 sec', 'Superset with the curl above to save time.'),
        b('incline_db_curl', 3, 10, 12, '75 sec'),
        b('rope_pushdown', 3, 12, 15, '60 sec'),
        b('hammer_curl', 3, 10, 15, '60 sec', 'Brachialis — grows arm thickness under the biceps.'),
        b('triceps_dips', 2, 10, 12, '90 sec'),
        b('wrist_curl', 2, 15, 20, '45 sec'),
      ],
    },
  ],
}

export const PROGRAMS: Program[] = [PPL_3, UL_4, PPLUL_5, PPL_6, SPLIT_4_2, ...TRAINING_TEMPLATES]

export const PROGRAM_BY_ID: Record<string, Program> = Object.fromEntries(
  PROGRAMS.map((p) => [p.id, p]),
)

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
    body: '5 to 8 minutes of easy cardio, then 1 to 3 progressively heavier warm-up sets on the first main lift. Warm-up sets never count as working sets.',
  },
  {
    title: 'Rest matters as much as the sets',
    body: 'Take the prescribed rest. Compound lifts need 2 to 3 minutes; isolation work 45 to 90 seconds. Cutting rest short lowers the weight you can use, which is what actually drives growth.',
  },
  {
    title: 'Track every exercise separately',
    body: 'Machine weights are not comparable between machines, or even between gyms. Log what you actually used, and note it when you swap in an alternative.',
  },
  {
    title: 'Pain is not soreness',
    body: 'Stop any exercise that causes sharp, radiating or joint pain, and do not push through it with an alternative. Ordinary muscle soreness a day later is normal and is not a measure of a good session.',
  },
  {
    title: 'More days is not automatically better',
    body: 'Research suggests a 4-day split builds muscle about as well as a 6-day one, with better recovery. Pick the number of days you can hold for months, not the highest number you can manage for two weeks.',
  },
  {
    title: 'Training does not decide your weight',
    body: 'Lifting builds and keeps muscle. What the scale does is decided by how much you eat. If your goal is fat loss, the gym supports it but the kitchen determines it.',
  },
]
