import type { Exercise } from '../types'

/**
 * Every exercise here is performable with equipment confirmed from the gym
 * photographs taken 30 Nov 2026. `equipment` names the actual unit on the floor.
 *
 * `primary` shares are coaching estimates of where the work lands, not
 * measured EMG values. They are there to show emphasis, not to be exact.
 */
export const EXERCISES: Exercise[] = [
  // =====================================================================
  // CHEST
  // =====================================================================
  {
    id: 'machine_chest_press',
    name: 'Seated Chest Press (Machine)',
    equipment: 'Chest Press machine (selectorised)',
    dbId: 'Leverage_Chest_Press',
    primary: [
      { muscle: 'pec_sternal', share: 55 },
      { muscle: 'pec_costal', share: 20 },
      { muscle: 'pec_clavicular', share: 15 },
      { muscle: 'triceps_lateral', share: 10 },
    ],
    secondary: ['delt_front', 'triceps_medial', 'serratus', 'pec_minor'],
    cues: [
      'Set the seat so the handles sit level with the middle of your chest, not your collarbone.',
      'Pull your shoulder blades back and down into the pad and keep them there for the whole set.',
      'Press forward and slightly inward; stop just short of locking the elbows.',
      'Lower over about 2 seconds until your hands are level with your chest.',
    ],
    mistake:
      'Letting the shoulders roll forward and up at the end of each press. This shifts load off the chest and onto the front delt and shoulder joint.',
    alternatives: [
      { name: 'Flat Dumbbell Bench Press', equipment: 'Dumbbells + adjustable bench', why: 'Bigger range of motion and each side works independently, so a strong side cannot carry a weak one.', dbId: 'Dumbbell_Bench_Press' },
      { name: 'Smith Machine Bench Press', equipment: 'Smith machine + bench', why: 'Fixed bar path, so you can push closer to failure safely without a spotter.', dbId: 'Smith_Machine_Bench_Press' },
      { name: 'Standing Cable Chest Press', equipment: 'Functional trainer (dual pulleys)', why: 'Constant tension through the whole range and no queue for the machine.', dbId: 'Standing_Cable_Chest_Press' },
    ],
  },
  {
    id: 'incline_press_machine',
    name: 'Incline Chest Press (Machine)',
    equipment: 'Chest / Incline Press machine',
    dbId: 'Leverage_Incline_Chest_Press',
    primary: [
      { muscle: 'pec_clavicular', share: 60 },
      { muscle: 'pec_sternal', share: 22 },
      { muscle: 'delt_front', share: 12 },
      { muscle: 'triceps_lateral', share: 6 },
    ],
    secondary: ['triceps_long', 'serratus'],
    cues: [
      'Use a modest incline, roughly 30 degrees. Steeper than 45 turns this into a shoulder press.',
      'Keep your elbows at roughly 45 degrees from your body, not flared straight out.',
      'Drive the handles up and together, thinking about squeezing the top of the chest.',
    ],
    mistake:
      'Setting the incline too high. Above about 45 degrees the front delt takes over and the upper chest gets very little.',
    alternatives: [
      { name: 'Incline Dumbbell Press', equipment: 'Dumbbells + adjustable bench', why: 'You can set the exact incline you want and get a deeper stretch at the bottom.', dbId: 'Incline_Dumbbell_Press' },
      { name: 'Plate-Loaded Iso-Lateral Incline Press', equipment: 'Red Crest Fitness plate-loaded unit', why: 'Each arm moves on its own path, which evens out side-to-side differences.', dbId: 'Leverage_Incline_Chest_Press' },
      { name: 'Incline Cable Chest Press', equipment: 'Functional trainer + adjustable bench', why: 'Tension stays constant at the top where the machine normally gets easy.', dbId: 'Incline_Cable_Chest_Press' },
    ],
    note: 'Upper chest is the area most people under-train. Keep this early in the session while you are fresh.',
  },
  {
    id: 'pec_deck',
    name: 'Pec Deck Fly (Butterfly)',
    equipment: 'Pectoral Fly / Rear Deltoid machine',
    dbId: 'Butterfly',
    primary: [
      { muscle: 'pec_sternal', share: 60 },
      { muscle: 'pec_clavicular', share: 20 },
      { muscle: 'pec_costal', share: 15 },
      { muscle: 'delt_front', share: 5 },
    ],
    secondary: ['pec_minor', 'serratus'],
    cues: [
      'Set the seat so the handles are level with your chest and your upper arms are parallel to the floor.',
      'Keep a soft, fixed bend in the elbow. The elbow angle should not change during the rep.',
      'Squeeze the handles together and hold for a beat before letting them open.',
    ],
    mistake:
      'Forcing the arms far behind the body for a bigger stretch. That stresses the front of the shoulder capsule and adds nothing to chest growth.',
    alternatives: [
      { name: 'Cable Crossover', equipment: 'Functional trainer (dual pulleys)', why: 'Lets you change the angle to bias upper or lower chest.', dbId: 'Cable_Crossover' },
      { name: 'Flat Bench Cable Flyes', equipment: 'Functional trainer + bench', why: 'Supported back and constant tension; good when the pec deck is occupied.', dbId: 'Flat_Bench_Cable_Flyes' },
      { name: 'Dumbbell Flyes', equipment: 'Dumbbells + flat bench', why: 'Simple and always available; use a lighter weight than you expect.', dbId: 'Dumbbell_Flyes' },
    ],
  },
  {
    id: 'chest_dips',
    name: 'Chest Dips (Assisted)',
    equipment: 'Dip / Chin Assist machine',
    dbId: 'Dips_-_Chest_Version',
    primary: [
      { muscle: 'pec_costal', share: 45 },
      { muscle: 'pec_sternal', share: 25 },
      { muscle: 'triceps_lateral', share: 18 },
      { muscle: 'delt_front', share: 12 },
    ],
    secondary: ['triceps_long', 'triceps_medial', 'pec_minor', 'serratus'],
    cues: [
      'Set the assist weight so you can complete all reps with 2 left in the tank. More assist weight means easier.',
      'Lean your torso forward about 30 degrees and let the elbows travel slightly out. This is what makes it a chest exercise.',
      'Lower until your upper arms are roughly parallel to the floor, then press back up.',
    ],
    mistake:
      'Staying bolt upright, which turns it into a triceps dip, or dropping far deeper than shoulder comfort allows.',
    alternatives: [
      { name: 'Decline Chest Press (Machine)', equipment: 'Chest Press machine, seat set high', why: 'Same lower-chest emphasis with no shoulder loading at the bottom.', dbId: 'Leverage_Decline_Chest_Press' },
      { name: 'High-to-Low Cable Crossover', equipment: 'Functional trainer, pulleys set high', why: 'Hits the lower chest fibres without any bodyweight requirement.', dbId: 'Cable_Crossover' },
      { name: 'Bench Dips', equipment: 'Two flat benches', why: 'No machine needed, though it is harder on the shoulder so keep the range modest.', dbId: 'Bench_Dips' },
    ],
    note: 'The lower chest is the one region your old plan never trained directly. This fixes it.',
  },

  // =====================================================================
  // BACK
  // =====================================================================
  {
    id: 'lat_pulldown',
    name: 'Wide-Grip Lat Pulldown',
    equipment: 'Pulldown machine',
    dbId: 'Wide-Grip_Lat_Pulldown',
    primary: [
      { muscle: 'lats', share: 55 },
      { muscle: 'teres_major', share: 15 },
      { muscle: 'traps_mid', share: 12 },
      { muscle: 'biceps_long', share: 10 },
      { muscle: 'rhomboids', share: 8 },
    ],
    secondary: ['traps_lower', 'brachialis', 'erectors', 'delt_rear'],
    cues: [
      'Grip slightly wider than your shoulders. Wider is not better and just shortens the range.',
      'Start by pulling your shoulder blades DOWN, then bend the elbows. Lead with the elbows, not the hands.',
      'Pull the bar to your upper chest with your torso leaning back no more than about 15 degrees.',
      'Let the bar rise all the way up and feel the lats stretch before the next rep.',
    ],
    mistake:
      'Rocking the whole torso back and forth to move the weight. If you are swinging, the weight is too heavy.',
    alternatives: [
      { name: 'Assisted Chin-Up', equipment: 'Dip / Chin Assist machine', why: 'Closer to a real pull-up and builds toward doing them unassisted.', dbId: 'Chin-Up' },
      { name: 'Close-Grip Front Lat Pulldown', equipment: 'Pulldown machine + V-handle', why: 'Longer range of motion and a stronger stretch on the lat.', dbId: 'Close-Grip_Front_Lat_Pulldown' },
      { name: 'One Arm Lat Pulldown', equipment: 'Functional trainer, single handle', why: 'Evens out left-right differences and lets you really feel the lat working.', dbId: 'One_Arm_Lat_Pulldown' },
    ],
  },
  {
    id: 'seated_cable_row',
    name: 'Seated Cable Row (Low Row)',
    equipment: 'Low Row machine',
    dbId: 'Seated_Cable_Rows',
    primary: [
      { muscle: 'traps_mid', share: 28 },
      { muscle: 'rhomboids', share: 25 },
      { muscle: 'lats', share: 25 },
      { muscle: 'delt_rear', share: 12 },
      { muscle: 'biceps_short', share: 10 },
    ],
    secondary: ['traps_lower', 'erectors', 'brachialis', 'forearm_flexors'],
    cues: [
      'Sit tall with a slight forward lean at the start and your chest up.',
      'Pull the handle to your lower ribs, driving the elbows straight back past your sides.',
      'Squeeze the shoulder blades together for a count of one at the end of each rep.',
      'Control the return and let the shoulder blades travel forward without rounding your lower back.',
    ],
    mistake:
      'Heaving backward with the lower back and using momentum. Your torso angle should barely change.',
    alternatives: [
      { name: 'Chest-Supported Row', equipment: 'Lateral Rowing machine', why: 'Chest on the pad removes the lower back entirely, so the mid-back does all the work.', dbId: 'Leverage_Iso_Row' },
      { name: 'Smith Machine Row', equipment: 'Smith machine', why: 'Fixed bar path lets you load it heavier than a free barbell row.', dbId: 'Smith_Machine_Bent_Over_Row' },
      { name: 'Bent Over Two-Dumbbell Row', equipment: 'Dumbbells', why: 'Each side works independently and you can vary the angle freely.', dbId: 'Bent_Over_Two-Dumbbell_Row' },
    ],
    note: 'This is the main back-thickness movement, and it is the exact thing your old plan was short of.',
  },
  {
    id: 'chest_supported_row',
    name: 'Chest-Supported Row (Machine)',
    equipment: 'Lateral Rowing machine',
    dbId: 'Leverage_Iso_Row',
    primary: [
      { muscle: 'rhomboids', share: 30 },
      { muscle: 'traps_mid', share: 28 },
      { muscle: 'lats', share: 22 },
      { muscle: 'delt_rear', share: 12 },
      { muscle: 'biceps_short', share: 8 },
    ],
    secondary: ['traps_lower', 'teres_major', 'brachialis'],
    cues: [
      'Set the chest pad so your arms can fully extend without your shoulders being pulled off the pad.',
      'Keep your chest glued to the pad for the whole set.',
      'Drive the elbows back and down, and squeeze at the end.',
    ],
    mistake:
      'Pushing the chest off the pad to get extra range. That turns it into a lower-back exercise and defeats the point of the pad.',
    alternatives: [
      { name: 'Seated Cable Row', equipment: 'Low Row machine', why: 'Very similar pattern with a slightly longer range.', dbId: 'Seated_Cable_Rows' },
      { name: 'Leverage High Row', equipment: 'Pulldown / Row combo station', why: 'Pulls from a higher angle, which shifts emphasis toward the upper lat.', dbId: 'Leverage_High_Row' },
      { name: 'Dumbbell Incline Row', equipment: 'Dumbbells + incline bench', why: 'Same chest-supported benefit using free weights.', dbId: 'Dumbbell_Incline_Row' },
    ],
  },
  {
    id: 'straight_arm_pulldown',
    name: 'Straight-Arm Pulldown',
    equipment: 'Functional trainer (rope or bar)',
    dbId: 'Straight-Arm_Pulldown',
    primary: [
      { muscle: 'lats', share: 70 },
      { muscle: 'teres_major', share: 15 },
      { muscle: 'triceps_long', share: 10 },
      { muscle: 'abs_upper', share: 5 },
    ],
    secondary: ['traps_lower', 'rhomboids', 'pec_costal'],
    cues: [
      'Stand a step back from the pulley with a slight hinge at the hips.',
      'Keep the elbows almost straight with just a fixed soft bend.',
      'Sweep the bar down in an arc to your thighs, feeling the lat shorten.',
    ],
    mistake:
      'Bending the elbows and turning it into a triceps pushdown. The elbow angle must stay constant.',
    alternatives: [
      { name: 'Rope Straight-Arm Pulldown', equipment: 'Functional trainer + rope', why: 'The rope lets the hands separate at the bottom for a stronger lat squeeze.', dbId: 'Rope_Straight-Arm_Pulldown' },
      { name: 'Straight-Arm Dumbbell Pullover', equipment: 'Dumbbell + flat bench', why: 'Adds a big stretch at the top that cables cannot match.', dbId: 'Straight-Arm_Dumbbell_Pullover' },
      { name: 'One Arm Lat Pulldown', equipment: 'Functional trainer, single handle', why: 'Lets you focus on one lat at a time.', dbId: 'One_Arm_Lat_Pulldown' },
    ],
    note: 'This is the only movement that isolates the lat without the biceps limiting you. Useful when your arms fatigue before your back.',
  },
  {
    id: 'assisted_chin',
    name: 'Assisted Chin-Up',
    equipment: 'Dip / Chin Assist machine',
    dbId: 'Chin-Up',
    primary: [
      { muscle: 'lats', share: 48 },
      { muscle: 'biceps_short', share: 18 },
      { muscle: 'biceps_long', share: 14 },
      { muscle: 'teres_major', share: 12 },
      { muscle: 'traps_lower', share: 8 },
    ],
    secondary: ['rhomboids', 'brachialis', 'abs_upper', 'forearm_flexors'],
    cues: [
      'Underhand grip, hands about shoulder-width.',
      'Set the assistance so your last rep is hard but clean.',
      'Pull your chest toward the bar rather than just getting your chin over it.',
      'Lower all the way down under control; do not drop.',
    ],
    mistake:
      'Using so much assistance that it becomes easy. Reduce the assist weight over time — that is the progression here.',
    alternatives: [
      { name: 'Underhand Cable Pulldown', equipment: 'Pulldown machine, underhand grip', why: 'Same muscles and easier to load in small increments.', dbId: 'Underhand_Cable_Pulldowns' },
      { name: 'Close-Grip Front Lat Pulldown', equipment: 'Pulldown machine + V-handle', why: 'Neutral grip is gentler on the elbows and wrists.', dbId: 'Close-Grip_Front_Lat_Pulldown' },
      { name: 'Wide-Grip Lat Pulldown', equipment: 'Pulldown machine', why: 'Less biceps involvement, so the lats are the limiting factor.', dbId: 'Wide-Grip_Lat_Pulldown' },
    ],
    note: 'Progression here is reducing the assist weight, not adding it. Lower number equals harder.',
  },
  {
    id: 'face_pull',
    name: 'Face Pull',
    equipment: 'Functional trainer + rope, set at face height',
    dbId: 'Face_Pull',
    primary: [
      { muscle: 'delt_rear', share: 40 },
      { muscle: 'traps_mid', share: 22 },
      { muscle: 'rotator_cuff', share: 20 },
      { muscle: 'traps_lower', share: 18 },
    ],
    secondary: ['rhomboids', 'traps_upper'],
    cues: [
      'Set the pulley at roughly eye level and take a step back.',
      'Pull the rope toward your forehead, separating your hands as you go.',
      'Finish with your knuckles beside your ears and your elbows high.',
      'Use a light weight. This is a health movement, not a strength one.',
    ],
    mistake:
      'Going too heavy and turning it into a high row with the arms dropping low. The elbows must stay at or above shoulder height.',
    alternatives: [
      { name: 'Cable Rope Rear-Delt Rows', equipment: 'Functional trainer + rope', why: 'Slightly more rear delt and less cuff; good if the shoulder feels tight.', dbId: 'Cable_Rope_Rear-Delt_Rows' },
      { name: 'Reverse Pec Deck', equipment: 'Pectoral Fly / Rear Deltoid machine', why: 'Chest supported, so you cannot cheat with the torso.', dbId: 'Reverse_Machine_Flyes' },
      { name: 'Bent-Over Dumbbell Reverse Fly', equipment: 'Dumbbells', why: 'No machine needed; keep the weight genuinely light.', dbId: 'Reverse_Flyes' },
    ],
    note: 'Best single exercise for undoing eight hours a day at a desk. Worth doing even on days it is not programmed.',
  },

  // =====================================================================
  // SHOULDERS
  // =====================================================================
  {
    id: 'machine_shoulder_press',
    name: 'Seated Shoulder Press (Machine)',
    equipment: 'Shoulder Press machine',
    dbId: 'Machine_Shoulder_Military_Press',
    primary: [
      { muscle: 'delt_front', share: 50 },
      { muscle: 'delt_side', share: 25 },
      { muscle: 'triceps_lateral', share: 15 },
      { muscle: 'traps_upper', share: 10 },
    ],
    secondary: ['triceps_long', 'triceps_medial', 'serratus', 'pec_clavicular'],
    cues: [
      'Set the seat so the handles start at about shoulder height, not above your head.',
      'Keep your back flat against the pad and your ribs down.',
      'Press up smoothly and stop just short of locking out.',
    ],
    mistake:
      'Arching the lower back hard to press more weight. If your ribs flare up off the pad, drop the weight.',
    alternatives: [
      { name: 'Seated Dumbbell Shoulder Press', equipment: 'Dumbbells + adjustable bench', why: 'Each arm works independently and the shoulder can move on its natural path.', dbId: 'Dumbbell_Shoulder_Press' },
      { name: 'Smith Machine Overhead Press', equipment: 'Smith machine + bench', why: 'Fixed path means you can push hard without balance being the limit.', dbId: 'Smith_Machine_Overhead_Shoulder_Press' },
      { name: 'Seated Cable Shoulder Press', equipment: 'Functional trainer + bench', why: 'Constant tension and a gentler feel on the shoulder joint.', dbId: 'Seated_Cable_Shoulder_Press' },
    ],
  },
  {
    id: 'lateral_raise',
    name: 'Dumbbell Lateral Raise',
    equipment: 'Dumbbells',
    dbId: 'Side_Lateral_Raise',
    primary: [
      { muscle: 'delt_side', share: 72 },
      { muscle: 'delt_front', share: 14 },
      { muscle: 'traps_upper', share: 14 },
    ],
    secondary: ['rotator_cuff', 'delt_rear'],
    cues: [
      'Use a weight far lighter than you think. This muscle is small and responds to control, not load.',
      'Keep a soft bend in the elbow and lead the movement with your elbow, not your hand.',
      'Raise to shoulder height only. Higher brings the traps in.',
      'Lower over 2 to 3 seconds. The lowering is where most of the growth comes from.',
    ],
    mistake:
      'Swinging the weights up with a hip bounce. If the dumbbells fly up, you are training momentum, not your side delts.',
    alternatives: [
      { name: 'Cable Lateral Raise', equipment: 'Functional trainer, pulley set low', why: 'Tension stays constant at the bottom where dumbbells go slack. Arguably the better version.', dbId: 'Cable_Seated_Lateral_Raise' },
      { name: 'Seated Side Lateral Raise', equipment: 'Dumbbells + upright bench', why: 'Sitting down removes all leg drive, so you cannot cheat.', dbId: 'Seated_Side_Lateral_Raise' },
      { name: 'One-Arm Incline Lateral Raise', equipment: 'Dumbbell + incline bench', why: 'The incline puts the side delt under stretch, which is a strong growth stimulus.', dbId: 'One-Arm_Incline_Lateral_Raise' },
    ],
    note: 'Side delts are the single biggest contributor to looking broad. They tolerate frequent training, which is why they appear on more than one day.',
  },
  {
    id: 'reverse_pec_deck',
    name: 'Reverse Pec Deck Fly',
    equipment: 'Pectoral Fly / Rear Deltoid machine (reverse setting)',
    dbId: 'Reverse_Machine_Flyes',
    primary: [
      { muscle: 'delt_rear', share: 55 },
      { muscle: 'traps_mid', share: 20 },
      { muscle: 'rhomboids', share: 15 },
      { muscle: 'rotator_cuff', share: 10 },
    ],
    secondary: ['traps_lower', 'teres_major'],
    cues: [
      'Face the pad with your chest against it and the handles at shoulder height.',
      'Keep the elbows slightly bent and fixed.',
      'Open the arms out and back, leading with the elbows.',
      'Do not shrug. If your shoulders rise toward your ears, lighten the weight.',
    ],
    mistake:
      'Going too heavy and recruiting the mid traps to do the work. The rear delt is small — treat it accordingly.',
    alternatives: [
      { name: 'Face Pull', equipment: 'Functional trainer + rope', why: 'Adds rotator cuff work, which the fly does not give you.', dbId: 'Face_Pull' },
      { name: 'Cable Rear Delt Fly', equipment: 'Functional trainer, cables crossed', why: 'Constant tension and a longer path than the machine.', dbId: 'Cable_Rear_Delt_Fly' },
      { name: 'Bent-Over Dumbbell Reverse Fly', equipment: 'Dumbbells', why: 'Always available; brace your chest on an incline bench to stop cheating.', dbId: 'Reverse_Flyes' },
    ],
    note: 'Your gym plate reads "Pectoral Fly / Rear Deltoid" — the same unit does both. Just reverse the seat position.',
  },
  {
    id: 'db_shrug',
    name: 'Dumbbell Shrug',
    equipment: 'Dumbbells',
    dbId: 'Dumbbell_Shrug',
    primary: [
      { muscle: 'traps_upper', share: 80 },
      { muscle: 'traps_mid', share: 12 },
      { muscle: 'forearm_flexors', share: 8 },
    ],
    secondary: ['rhomboids', 'erectors'],
    cues: [
      'Stand tall with dumbbells at your sides and arms straight.',
      'Shrug straight UP toward your ears, not in a rolling circle.',
      'Pause at the top for a full second, then lower slowly.',
    ],
    mistake:
      'Rolling the shoulders backward in a circle. It adds nothing and grinds the shoulder joint.',
    alternatives: [
      { name: 'Barbell Shrug', equipment: 'Barbell', why: 'Lets you handle more total load than dumbbells.', dbId: 'Barbell_Shrug' },
      { name: 'Cable Shrugs', equipment: 'Functional trainer', why: 'Constant tension and easier on the grip.', dbId: 'Cable_Shrugs' },
      { name: 'Smith Machine Shrug', equipment: 'Smith machine', why: 'Fixed path means all effort goes into the traps, none into balance.', dbId: 'Smith_Machine_Behind_the_Back_Shrug' },
    ],
  },

  // =====================================================================
  // TRICEPS
  // =====================================================================
  {
    id: 'triceps_machine',
    name: 'Triceps Press (Machine)',
    equipment: 'Triceps Press machine',
    dbId: 'Machine_Triceps_Extension',
    primary: [
      { muscle: 'triceps_lateral', share: 40 },
      { muscle: 'triceps_medial', share: 32 },
      { muscle: 'triceps_long', share: 28 },
    ],
    secondary: ['delt_front', 'forearm_extensors'],
    cues: [
      'Set the seat so your elbows line up with the machine pivot.',
      'Keep your upper arms planted on the pad throughout.',
      'Extend fully, pause briefly, and return under control.',
    ],
    mistake:
      'Letting the elbows lift off the pad at the end of the set to squeeze out extra reps.',
    alternatives: [
      { name: 'Rope Triceps Pushdown', equipment: 'Functional trainer + rope', why: 'Spreading the rope at the bottom gets a stronger contraction.', dbId: 'Triceps_Pushdown_-_Rope_Attachment' },
      { name: 'Assisted Triceps Dip', equipment: 'Dip / Chin Assist machine', why: 'A compound movement, so you can load it much heavier.', dbId: 'Dips_-_Triceps_Version' },
      { name: 'Lying EZ-Bar Triceps Extension', equipment: 'EZ-bar + flat bench', why: 'Stretches the long head, which the machine mostly misses.', dbId: 'Lying_Close-Grip_Barbell_Triceps_Extension_Behind_The_Head' },
    ],
  },
  {
    id: 'rope_pushdown',
    name: 'Rope Triceps Pushdown',
    equipment: 'Functional trainer + rope',
    dbId: 'Triceps_Pushdown_-_Rope_Attachment',
    primary: [
      { muscle: 'triceps_lateral', share: 45 },
      { muscle: 'triceps_medial', share: 35 },
      { muscle: 'triceps_long', share: 20 },
    ],
    secondary: ['forearm_extensors', 'delt_rear'],
    cues: [
      'Pin your upper arms to your sides and keep them there.',
      'Push down and then pull the two rope ends apart at the bottom.',
      'Hold the fully straight position for a beat each rep.',
    ],
    mistake:
      'Leaning forward over the weight and pressing with the chest and shoulders. Only the elbow should move.',
    alternatives: [
      { name: 'Straight-Bar Pushdown', equipment: 'Functional trainer + straight bar', why: 'Lets you handle heavier loads than the rope.', dbId: 'Triceps_Pushdown' },
      { name: 'V-Bar Pushdown', equipment: 'Functional trainer + V-bar', why: 'A middle ground between rope and straight bar; comfortable on the wrists.', dbId: 'Triceps_Pushdown_-_V-Bar_Attachment' },
      { name: 'Reverse-Grip Pushdown', equipment: 'Functional trainer + straight bar', why: 'Underhand grip shifts emphasis onto the medial head. Start light.', dbId: 'Reverse_Grip_Triceps_Pushdown' },
    ],
  },
  {
    id: 'overhead_rope_extension',
    name: 'Overhead Rope Triceps Extension',
    equipment: 'Functional trainer + rope, pulley set low',
    dbId: 'Cable_Rope_Overhead_Triceps_Extension',
    primary: [
      { muscle: 'triceps_long', share: 60 },
      { muscle: 'triceps_medial', share: 22 },
      { muscle: 'triceps_lateral', share: 18 },
    ],
    secondary: ['delt_front', 'serratus', 'abs_upper'],
    cues: [
      'Face away from the pulley with the rope behind your head and elbows pointing forward.',
      'Let the rope stretch the triceps behind your head before extending.',
      'Keep the upper arms still and beside your ears; only the forearms move.',
    ],
    mistake:
      'Letting the elbows flare out wide, which takes the stretch off the long head and strains the elbow.',
    alternatives: [
      { name: 'Overhead Dumbbell Extension', equipment: 'Single dumbbell, two hands', why: 'No cable queue and gives a very similar stretch.', dbId: 'Dumbbell_One-Arm_Triceps_Extension' },
      { name: 'EZ-Bar Overhead Extension', equipment: 'EZ-bar', why: 'Easier on the wrists than a straight bar and loads heavier than a rope.', dbId: 'Incline_Barbell_Triceps_Extension' },
      { name: 'Kneeling Cable Triceps Extension', equipment: 'Functional trainer + rope', why: 'Kneeling locks your torso so you cannot use body English.', dbId: 'Kneeling_Cable_Triceps_Extension' },
    ],
    note: 'The long head is the largest part of the triceps and it ONLY gets a full stretch overhead. Pushdowns alone will never fully develop it.',
  },
  {
    id: 'triceps_dips',
    name: 'Triceps Dips (Assisted)',
    equipment: 'Dip / Chin Assist machine',
    dbId: 'Dips_-_Triceps_Version',
    primary: [
      { muscle: 'triceps_lateral', share: 38 },
      { muscle: 'triceps_medial', share: 30 },
      { muscle: 'triceps_long', share: 20 },
      { muscle: 'pec_costal', share: 12 },
    ],
    secondary: ['delt_front', 'serratus'],
    cues: [
      'Keep your torso as upright as possible — this is what makes it triceps rather than chest.',
      'Keep elbows tucked close to your body, pointing straight back.',
      'Lower to about 90 degrees at the elbow, no deeper.',
    ],
    mistake:
      'Dropping too deep. Going below 90 degrees loads the shoulder capsule hard for no extra triceps benefit.',
    alternatives: [
      { name: 'Close-Grip Smith Press', equipment: 'Smith machine + bench', why: 'Same movement pattern with a fixed path and easy loading.', dbId: 'Close-Grip_Barbell_Bench_Press' },
      { name: 'Machine Triceps Extension', equipment: 'Triceps Press machine', why: 'Isolates the triceps with zero shoulder involvement.', dbId: 'Machine_Triceps_Extension' },
      { name: 'Bench Dips', equipment: 'Two flat benches', why: 'Needs no machine at all; keep the range conservative.', dbId: 'Bench_Dips' },
    ],
  },

  // =====================================================================
  // BICEPS & FOREARMS
  // =====================================================================
  {
    id: 'preacher_machine',
    name: 'Preacher Curl (Bicep Trainer)',
    equipment: 'Bicep Trainer machine',
    dbId: 'Machine_Preacher_Curls',
    primary: [
      { muscle: 'biceps_short', share: 52 },
      { muscle: 'biceps_long', share: 20 },
      { muscle: 'brachialis', share: 20 },
      { muscle: 'brachioradialis', share: 8 },
    ],
    secondary: ['forearm_flexors'],
    cues: [
      'Set the seat so your armpits rest on the top of the pad, not halfway up your arms.',
      'Keep your upper arms flat on the pad for every rep.',
      'Lower until the arm is almost straight, but stop just before a hard lockout.',
    ],
    mistake:
      'Dropping the weight fast at the bottom and bouncing out of a locked elbow. That is how preacher curls injure elbows.',
    alternatives: [
      { name: 'EZ-Bar Preacher Curl', equipment: 'EZ-bar + preacher bench', why: 'Free weight version with the same arm-forward position.', dbId: 'Preacher_Curl' },
      { name: 'Cable Preacher Curl', equipment: 'Functional trainer + preacher bench', why: 'Tension stays constant at the top where the machine eases off.', dbId: 'Cable_Preacher_Curl' },
      { name: 'Machine Bicep Curl', equipment: 'Bicep Trainer machine, standard setting', why: 'Simplest option if the preacher pad position is uncomfortable.', dbId: 'Machine_Bicep_Curl' },
    ],
    note: 'Arms forward emphasises the SHORT head, which builds arm width viewed from the front.',
  },
  {
    id: 'incline_db_curl',
    name: 'Incline Dumbbell Curl',
    equipment: 'Dumbbells + adjustable bench (45 to 60 degrees)',
    dbId: 'Incline_Dumbbell_Curl',
    primary: [
      { muscle: 'biceps_long', share: 58 },
      { muscle: 'biceps_short', share: 22 },
      { muscle: 'brachialis', share: 14 },
      { muscle: 'brachioradialis', share: 6 },
    ],
    secondary: ['forearm_flexors', 'delt_front'],
    cues: [
      'Set the bench to about 45 to 60 degrees and sit back fully.',
      'Let your arms hang straight down behind your torso. That hang is the whole point of this exercise.',
      'Curl without letting the elbows drift forward.',
      'Lower all the way until the arms hang fully again.',
    ],
    mistake:
      'Letting the elbows swing forward on the way up, which removes the stretch that makes this exercise worth doing.',
    alternatives: [
      { name: 'Behind-Body Cable Curl', equipment: 'Functional trainer, pulley low, standing forward of it', why: 'Same arm-behind-body stretch with constant cable tension.', dbId: 'Cable_Curl' },
      { name: 'Dumbbell Prone Incline Curl', equipment: 'Dumbbells + incline bench, face down', why: 'Chest supported so there is zero swinging.', dbId: 'Dumbbell_Prone_Incline_Curl' },
      { name: 'Alternate Incline Dumbbell Curl', equipment: 'Dumbbells + incline bench', why: 'One arm at a time lets you concentrate and use a bit more weight per side.', dbId: 'Alternate_Incline_Dumbbell_Curl' },
    ],
    note: 'Arms behind the body emphasises the LONG head, which builds the biceps peak. This and the preacher curl are deliberately paired.',
  },
  {
    id: 'hammer_curl',
    name: 'Dumbbell Hammer Curl',
    equipment: 'Dumbbells',
    dbId: 'Hammer_Curls',
    primary: [
      { muscle: 'brachialis', share: 40 },
      { muscle: 'brachioradialis', share: 32 },
      { muscle: 'biceps_long', share: 20 },
      { muscle: 'biceps_short', share: 8 },
    ],
    secondary: ['forearm_flexors', 'forearm_extensors'],
    cues: [
      'Hold the dumbbells with palms facing each other, like holding two hammers.',
      'Keep that neutral grip the entire way up — do not rotate.',
      'Keep elbows pinned at your sides and torso still.',
    ],
    mistake:
      'Leaning back and swinging the dumbbells. Hammer curls let you use more weight, which tempts cheating.',
    alternatives: [
      { name: 'Cable Rope Hammer Curl', equipment: 'Functional trainer + rope', why: 'Constant tension and the rope naturally keeps the grip neutral.', dbId: 'Cable_Hammer_Curls_-_Rope_Attachment' },
      { name: 'Cross Body Hammer Curl', equipment: 'Dumbbells', why: 'Curling across the body targets the brachialis even harder.', dbId: 'Cross_Body_Hammer_Curl' },
      { name: 'Reverse Barbell Curl', equipment: 'EZ-bar, overhand grip', why: 'Shifts more work to the forearm extensors and builds elbow resilience.', dbId: 'Reverse_Barbell_Curl' },
    ],
    note: 'The brachialis sits UNDER the biceps. Growing it physically pushes the biceps upward, making the arm look bigger.',
  },
  {
    id: 'wrist_curl',
    name: 'Barbell Wrist Curl',
    equipment: 'EZ-bar or straight bar + flat bench',
    dbId: 'Palms-Up_Barbell_Wrist_Curl_Over_A_Bench',
    primary: [
      { muscle: 'forearm_flexors', share: 85 },
      { muscle: 'brachioradialis', share: 15 },
    ],
    secondary: ['forearm_extensors'],
    cues: [
      'Rest your forearms on the bench with your wrists hanging just off the edge, palms up.',
      'Let the bar roll down to your fingertips, then curl it back up.',
      'Use a light weight and a full range.',
    ],
    mistake:
      'Loading it heavy and using a tiny range of motion. The forearms respond to full range and higher reps.',
    alternatives: [
      { name: 'Cable Wrist Curl', equipment: 'Functional trainer, pulley low', why: 'Smooth constant tension with no bar to balance.', dbId: 'Cable_Wrist_Curl' },
      { name: 'Farmer Carry', equipment: 'Heavy dumbbells', why: 'Trains grip and the whole trunk at once; more useful day to day.', dbId: 'Farmers_Walk' },
      { name: 'Dumbbell Wrist Curl', equipment: 'Dumbbells + bench', why: 'Each wrist works independently, which evens out imbalances.', dbId: 'Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench' },
    ],
  },
  {
    id: 'farmer_carry',
    name: "Farmer's Carry",
    equipment: 'Heavy dumbbells',
    dbId: 'Farmers_Walk',
    primary: [
      { muscle: 'forearm_flexors', share: 35 },
      { muscle: 'traps_upper', share: 25 },
      { muscle: 'transverse_abs', share: 20 },
      { muscle: 'obliques_external', share: 20 },
    ],
    secondary: ['erectors', 'glute_med', 'obliques_internal', 'delt_side'],
    cues: [
      'Pick up two heavy dumbbells, stand tall, shoulders back and down.',
      'Walk at a steady pace with level shoulders and a braced trunk.',
      'Breathe normally. Do not hold your breath for the whole walk.',
    ],
    mistake:
      'Leaning to one side or letting the shoulders round forward as the grip fatigues. Stop the set when posture breaks.',
    alternatives: [
      { name: 'Heavy Dumbbell Static Hold', equipment: 'Heavy dumbbells', why: 'Same grip benefit when there is no clear floor space to walk.', dbId: 'Farmers_Walk' },
      { name: 'Suitcase Carry (one side)', equipment: 'Single heavy dumbbell', why: 'Loading one side forces the obliques to resist side-bending.', dbId: 'One-Arm_Side_Deadlift' },
      { name: 'Plate Pinch Hold', equipment: 'Weight plates', why: 'Targets finger and thumb grip specifically.', dbId: 'Farmers_Walk' },
    ],
  },

  // =====================================================================
  // LEGS
  // =====================================================================
  {
    id: 'leg_press',
    name: 'Leg Press',
    equipment: 'Linear Leg Press',
    dbId: 'Leg_Press',
    primary: [
      { muscle: 'vastus_lateralis', share: 28 },
      { muscle: 'glute_max', share: 24 },
      { muscle: 'vastus_medialis', share: 20 },
      { muscle: 'vastus_intermedius', share: 16 },
      { muscle: 'adductors', share: 12 },
    ],
    secondary: ['rectus_femoris', 'bf_long', 'semitendinosus', 'soleus'],
    cues: [
      'Feet about shoulder-width, mid-foot on the platform, toes turned out slightly.',
      'Keep your lower back and hips flat against the pad at all times.',
      'Lower until your knees reach roughly 90 degrees, or until your hips start to lift.',
      'Press back without snapping the knees straight.',
    ],
    mistake:
      'Going too deep so the pelvis rolls off the pad and the lower back rounds. Depth is limited by your hips staying down, not by the machine.',
    alternatives: [
      { name: 'Hack Squat', equipment: 'Hack squat machine', why: 'More quad-dominant and trains a more upright squat pattern.', dbId: 'Hack_Squat' },
      { name: 'Smith Machine Squat', equipment: 'Smith machine', why: 'Closest thing to a real squat with a fixed, safe bar path.', dbId: 'Smith_Machine_Squat' },
      { name: 'Goblet Squat', equipment: 'Single dumbbell', why: 'Teaches squat technique well and needs almost no setup.', dbId: 'Dumbbell_Squat' },
    ],
    note: 'A wider stance brings in more adductor and glute. A narrower stance shifts work to the outer quad. Vary it over time.',
  },
  {
    id: 'hack_squat',
    name: 'Hack Squat',
    equipment: 'Hack squat / V-squat machine',
    dbId: 'Hack_Squat',
    primary: [
      { muscle: 'vastus_lateralis', share: 30 },
      { muscle: 'vastus_medialis', share: 24 },
      { muscle: 'vastus_intermedius', share: 20 },
      { muscle: 'glute_max', share: 16 },
      { muscle: 'rectus_femoris', share: 10 },
    ],
    secondary: ['adductors', 'soleus', 'erectors'],
    cues: [
      'Place your feet in the middle of the platform, about shoulder-width.',
      'Keep your whole back flat against the pad.',
      'Descend under control until your thighs are roughly parallel.',
      'Drive through the whole foot, not just the toes.',
    ],
    mistake:
      'Letting the knees cave inward on the way up. Think about pushing the knees out over the middle of your feet.',
    alternatives: [
      { name: 'Leg Press', equipment: 'Linear Leg Press', why: 'Less demanding on the lower back and easier to load heavily.', dbId: 'Leg_Press' },
      { name: 'Smith Machine Squat', equipment: 'Smith machine', why: 'Similar pattern, more freedom in foot placement.', dbId: 'Smith_Machine_Squat' },
      { name: 'Supported Split Squat', equipment: 'Dumbbells + rack for balance', why: 'Single leg, which exposes and fixes side-to-side differences.', dbId: 'Dumbbell_Rear_Lunge' },
    ],
  },
  {
    id: 'rdl',
    name: 'Dumbbell Romanian Deadlift',
    equipment: 'Dumbbells (or barbell)',
    dbId: 'Romanian_Deadlift',
    primary: [
      { muscle: 'bf_long', share: 28 },
      { muscle: 'glute_max', share: 26 },
      { muscle: 'semitendinosus', share: 18 },
      { muscle: 'semimembranosus', share: 16 },
      { muscle: 'erectors', share: 12 },
    ],
    secondary: ['traps_mid', 'forearm_flexors', 'adductors', 'glute_med'],
    cues: [
      'Stand tall with a soft, fixed bend in the knees. The knees do not move during the rep.',
      'Push your hips straight back and let your torso tip forward. This is a hinge, not a squat.',
      'Keep the dumbbells sliding close to your thighs and shins.',
      'Stop lowering the moment your lower back wants to round — usually around mid-shin.',
    ],
    mistake:
      'Turning it into a squat by bending the knees, or rounding the lower back to reach lower. Range is limited by your hamstring flexibility, not by touching the floor.',
    alternatives: [
      { name: 'Barbell Romanian Deadlift', equipment: 'Barbell', why: 'Allows heavier loading once the pattern is solid.', dbId: 'Romanian_Deadlift' },
      { name: 'Smith Machine Stiff-Legged Deadlift', equipment: 'Smith machine', why: 'Fixed path makes it easier to focus purely on the hinge.', dbId: 'Smith_Machine_Stiff-Legged_Deadlift' },
      { name: 'Cable Pull-Through', equipment: 'Functional trainer + rope, pulley low', why: 'Teaches the hip hinge with almost no spinal loading. Best if your back is sensitive.', dbId: 'Cable_Deadlifts' },
    ],
    note: 'RDLs train the hamstrings at the HIP. They do not reach the short head of the biceps femoris — that is why leg curls are also programmed.',
  },
  {
    id: 'leg_extension',
    name: 'Leg Extension',
    equipment: 'Leg Extension machine',
    dbId: 'Leg_Extensions',
    primary: [
      { muscle: 'rectus_femoris', share: 30 },
      { muscle: 'vastus_lateralis', share: 26 },
      { muscle: 'vastus_medialis', share: 24 },
      { muscle: 'vastus_intermedius', share: 20 },
    ],
    secondary: ['hip_flexors', 'tibialis_anterior'],
    cues: [
      'Line the machine pivot up with your knee joint, and set the ankle pad just above your shoes.',
      'Extend smoothly and pause for a beat at the top.',
      'Lower over 2 to 3 seconds rather than letting the stack drop.',
    ],
    mistake:
      'Kicking the weight up explosively and slamming it back down. The knee joint does not enjoy that and you lose most of the stimulus.',
    alternatives: [
      { name: 'Single-Leg Leg Extension', equipment: 'Leg Extension machine, one leg', why: 'Finds and fixes a strength difference between legs.', dbId: 'Single-Leg_Leg_Extension' },
      { name: 'Heel-Elevated Goblet Squat', equipment: 'Dumbbell + small plates under heels', why: 'Quad-dominant and trains the full squat pattern at the same time.', dbId: 'Dumbbell_Squat' },
      { name: 'Supported Split Squat', equipment: 'Dumbbells + rack', why: 'Single-leg quad work with a big stretch at the bottom.', dbId: 'Dumbbell_Rear_Lunge' },
    ],
    note: 'This is the only exercise that fully reaches the rectus femoris, because it is the one quad that crosses the hip.',
  },
  {
    id: 'seated_leg_curl',
    name: 'Seated Leg Curl',
    equipment: 'Leg Curl machine (seated)',
    dbId: 'Seated_Leg_Curl',
    primary: [
      { muscle: 'bf_short', share: 30 },
      { muscle: 'bf_long', share: 26 },
      { muscle: 'semitendinosus', share: 24 },
      { muscle: 'semimembranosus', share: 20 },
    ],
    secondary: ['gastrocnemius', 'glute_max'],
    cues: [
      'Align your knees with the machine pivot and clamp the thigh pad down firmly.',
      'Curl your heels down and under the seat as far as the machine allows.',
      'Control the return — do not let the weight pull your legs straight.',
    ],
    mistake:
      'Lifting the hips off the seat to help the weight down. If your hips rise, go lighter.',
    alternatives: [
      { name: 'Lying Leg Curl', equipment: 'Leg Curl machine (lying)', why: 'Hip straight rather than bent, which changes the hamstring stretch.', dbId: 'Lying_Leg_Curls' },
      { name: 'Iso-Lateral Kneeling Leg Curl', equipment: 'Iso-Lateral Kneeling Leg Curl machine', why: 'One leg at a time, and your gym has a dedicated unit for it.', dbId: 'Standing_Leg_Curl' },
      { name: 'Standing Single-Leg Curl', equipment: 'Functional trainer + ankle strap', why: 'Useful single-leg option if both curl machines are busy.', dbId: 'Standing_Leg_Curl' },
    ],
    note: 'The seated version puts the hamstring under more stretch than the lying version, and research generally favours it slightly for growth.',
  },
  {
    id: 'kneeling_leg_curl',
    name: 'Iso-Lateral Kneeling Leg Curl',
    equipment: 'Iso-Lateral Kneeling Leg Curl machine',
    dbId: 'Standing_Leg_Curl',
    primary: [
      { muscle: 'bf_long', share: 30 },
      { muscle: 'bf_short', share: 26 },
      { muscle: 'semitendinosus', share: 22 },
      { muscle: 'glute_max', share: 22 },
    ],
    secondary: ['semimembranosus', 'gastrocnemius', 'erectors'],
    cues: [
      'Kneel on the pad with your chest supported and hands on the grips.',
      'Curl one heel toward your glute, keeping the hip still.',
      'Lower slowly and complete all reps on one side before switching.',
    ],
    mistake:
      'Swinging the hip to start the curl. Only the knee should bend.',
    alternatives: [
      { name: 'Seated Leg Curl', equipment: 'Leg Curl machine (seated)', why: 'Both legs at once, so it is faster.', dbId: 'Seated_Leg_Curl' },
      { name: 'Lying Leg Curl', equipment: 'Leg Curl machine (lying)', why: 'A different hip angle, which varies the stimulus.', dbId: 'Lying_Leg_Curls' },
      { name: 'Dumbbell Romanian Deadlift', equipment: 'Dumbbells', why: 'Trains the hamstrings at the hip instead of the knee.', dbId: 'Romanian_Deadlift' },
    ],
    note: 'Your gym plate for this machine reads "Gluteus Maximus, Biceps Femoris" — it genuinely does hit both.',
  },
  {
    id: 'standing_calf_raise',
    name: 'Standing Calf Raise',
    equipment: 'Smith machine or leg press (see note)',
    dbId: 'Standing_Calf_Raises',
    primary: [
      { muscle: 'gastrocnemius', share: 72 },
      { muscle: 'soleus', share: 28 },
    ],
    secondary: ['tibialis_anterior'],
    cues: [
      'Balls of the feet on a raised surface with the heels free to drop.',
      'Keep the knees STRAIGHT — this is what targets the gastrocnemius.',
      'Drop the heels for a full stretch, pause, then rise as high as you can.',
      'Pause one second at the top of every rep.',
    ],
    mistake:
      'Bouncing through short, fast reps. The calf is built for repeated bouncing, so only a slow full range challenges it.',
    alternatives: [
      { name: 'Calf Press on the Leg Press', equipment: 'Linear Leg Press', why: 'Heavy loading with no balance needed at all.', dbId: 'Calf_Press_On_The_Leg_Press_Machine' },
      { name: 'Smith Machine Calf Raise', equipment: 'Smith machine + a plate to stand on', why: 'Fixed path and easy to load heavy.', dbId: 'Smith_Machine_Calf_Raise' },
      { name: 'Dumbbell Single-Leg Calf Raise', equipment: 'Dumbbell + step', why: 'Bodyweight on one leg is already a solid load.', dbId: 'Calf_Raise_On_A_Dumbbell' },
    ],
    note: 'I could not confirm a dedicated standing calf machine from your photographs. Use the Smith machine or leg press until you tell me otherwise.',
  },
  {
    id: 'seated_calf_raise',
    name: 'Seated Calf Raise',
    equipment: 'Seated calf raise machine (or Smith, seated)',
    dbId: 'Seated_Calf_Raise',
    primary: [
      { muscle: 'soleus', share: 78 },
      { muscle: 'gastrocnemius', share: 22 },
    ],
    secondary: ['tibialis_anterior'],
    cues: [
      'Pad across the lower thighs, balls of the feet on the platform.',
      'Knees BENT to roughly 90 degrees — this is what targets the soleus.',
      'Full stretch at the bottom, full squeeze at the top, one second pause.',
    ],
    mistake:
      'Skipping this because standing raises feel harder. Bent-knee raises are the only way to properly reach the soleus.',
    alternatives: [
      { name: 'Smith Machine Seated Calf Raise', equipment: 'Smith machine + bench + plate', why: 'Works well if there is no dedicated seated calf machine.', dbId: 'Seated_Calf_Raise' },
      { name: 'Barbell Seated Calf Raise', equipment: 'Barbell + bench + plate', why: 'Simple free-weight version of the same thing.', dbId: 'Barbell_Seated_Calf_Raise' },
      { name: 'Bent-Knee Calf Press', equipment: 'Linear Leg Press, knees softly bent', why: 'Approximates the seated position on equipment you definitely have.', dbId: 'Calf_Press_On_The_Leg_Press_Machine' },
    ],
    note: 'The soleus is roughly half your calf size and most people never train it. This is the exercise that does.',
  },

  // =====================================================================
  // CORE
  // =====================================================================
  {
    id: 'cable_crunch',
    name: 'Kneeling Cable Crunch',
    equipment: 'Functional trainer + rope, pulley high',
    dbId: 'Cable_Crunch',
    primary: [
      { muscle: 'abs_upper', share: 58 },
      { muscle: 'abs_lower', share: 22 },
      { muscle: 'obliques_external', share: 12 },
      { muscle: 'transverse_abs', share: 8 },
    ],
    secondary: ['obliques_internal', 'hip_flexors'],
    cues: [
      'Kneel facing the machine with the rope beside your head.',
      'Curl your RIBCAGE toward your pelvis — think about shortening the distance between sternum and belt.',
      'Keep your hips fixed. The movement is spinal flexion, not a hip bend.',
      'Return slowly until you feel the abs stretch.',
    ],
    mistake:
      'Hinging at the hips and simply bowing forward. If your hips move backward, you are using hip flexors, not abs.',
    alternatives: [
      { name: 'Ab Crunch Machine', equipment: 'Ab crunch machine', why: 'Same spinal flexion with a back pad guiding the path.', dbId: 'Ab_Crunch_Machine' },
      { name: 'Cable Seated Crunch', equipment: 'Functional trainer + bench', why: 'Seated position is more stable if kneeling bothers your knees.', dbId: 'Cable_Seated_Crunch' },
      { name: 'Decline Crunch', equipment: 'Decline bench', why: 'Bodyweight option; add a plate on your chest to progress.', dbId: 'Decline_Crunch' },
    ],
    note: 'Abs respond to added weight just like any other muscle. Progress the load here, do not just add reps.',
  },
  {
    id: 'hanging_leg_raise',
    name: 'Hanging Knee / Leg Raise',
    equipment: 'Pull-up bar or Dip / Chin Assist station',
    dbId: 'Hanging_Leg_Raise',
    primary: [
      { muscle: 'abs_lower', share: 45 },
      { muscle: 'hip_flexors', share: 28 },
      { muscle: 'abs_upper', share: 15 },
      { muscle: 'obliques_external', share: 12 },
    ],
    secondary: ['forearm_flexors', 'lats', 'transverse_abs'],
    cues: [
      'Hang with the shoulders active, not completely loose.',
      'Raise the knees and then TUCK the pelvis up at the top. That tuck is what makes it an ab exercise.',
      'Lower slowly with no swinging. Stop the set when you start to swing.',
      'Start with bent knees; move to straight legs only when you can control it.',
    ],
    mistake:
      'Just lifting the knees and letting the pelvis stay neutral. Without the pelvic tuck this is almost purely a hip-flexor exercise.',
    alternatives: [
      { name: 'Captain’s Chair Knee Raise', equipment: 'Dip / Chin Assist station, forearms on pads', why: 'Back support removes the swinging entirely.', dbId: 'Hanging_Leg_Raise' },
      { name: 'Cable Reverse Crunch', equipment: 'Functional trainer + ankle straps', why: 'Adds progressive load to lower abs, which bodyweight cannot.', dbId: 'Cable_Reverse_Crunch' },
      { name: 'Flat Bench Lying Leg Raise', equipment: 'Flat bench', why: 'Easiest regression if hanging is too hard right now.', dbId: 'Flat_Bench_Lying_Leg_Raise' },
    ],
  },
  {
    id: 'pallof_press',
    name: 'Pallof Press',
    equipment: 'Functional trainer, pulley at chest height',
    dbId: 'Pallof_Press',
    primary: [
      { muscle: 'obliques_external', share: 35 },
      { muscle: 'obliques_internal', share: 30 },
      { muscle: 'transverse_abs', share: 25 },
      { muscle: 'abs_upper', share: 10 },
    ],
    secondary: ['glute_med', 'erectors', 'delt_front'],
    cues: [
      'Stand side-on to the cable with the handle at your chest in both hands.',
      'Press the handle straight out in front of you and resist the pull that tries to twist you.',
      'Hold for 2 to 3 seconds at full extension, then bring it back in.',
      'Keep your hips and shoulders square the whole time.',
    ],
    mistake:
      'Letting the torso rotate toward the machine. The entire exercise is about NOT rotating.',
    alternatives: [
      { name: 'Side Plank', equipment: 'Mat', why: 'Trains the same side-trunk muscles with no equipment.', dbId: 'Side_Bridge' },
      { name: 'Farmer Carry (one side)', equipment: 'Single heavy dumbbell', why: 'Anti-side-bend loading, and it trains grip at the same time.', dbId: 'Farmers_Walk' },
      { name: 'Russian Twist', equipment: 'Weight plate or dumbbell', why: 'Rotational rather than anti-rotational; keep it slow and controlled.', dbId: 'Russian_Twist' },
    ],
    note: 'Anti-rotation work protects the lower back far better than endless crunches. Important given your desk job.',
  },
  {
    id: 'plank',
    name: 'Forearm Plank',
    equipment: 'Mat',
    dbId: 'Plank',
    primary: [
      { muscle: 'transverse_abs', share: 40 },
      { muscle: 'abs_upper', share: 25 },
      { muscle: 'abs_lower', share: 20 },
      { muscle: 'obliques_external', share: 15 },
    ],
    secondary: ['erectors', 'glute_max', 'delt_front', 'serratus'],
    cues: [
      'Elbows directly under the shoulders, feet about hip-width.',
      'Squeeze your glutes and tuck the pelvis slightly so the lower back flattens.',
      'Keep breathing normally throughout the hold.',
      'Stop the set when the hips start to sag, not when the timer ends.',
    ],
    mistake:
      'Holding for long times with sagging hips. Thirty good seconds beats two sloppy minutes.',
    alternatives: [
      { name: 'Ab Wheel Rollout (on knees)', equipment: 'Ab roller', why: 'A progressive, much harder version of the same bracing demand.', dbId: 'Barbell_Ab_Rollout_-_On_Knees' },
      { name: 'Dead Bug', equipment: 'Mat', why: 'Same bracing skill lying on your back; good if the shoulders complain.', dbId: 'Plank' },
      { name: 'Pallof Press', equipment: 'Functional trainer', why: 'Adds progressive load, which a plank cannot easily do.', dbId: 'Pallof_Press' },
    ],
  },
]

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(
  EXERCISES.map((e) => [e.id, e]),
)

/**
 * Sources for the public-domain free-exercise-db image frames.
 * jsDelivr is tried first because it is faster, but it occasionally returns
 * 403 for an individual file that GitHub serves fine, so the raw GitHub host
 * is kept as a per-image fallback.
 */
export const IMG_BASES = [
  'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises',
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises',
] as const

export function frameUrls(
  dbId?: string,
  baseIndex = 0,
): [string, string] | null {
  if (!dbId) return null
  const base = IMG_BASES[baseIndex]
  if (!base) return null
  return [`${base}/${dbId}/0.jpg`, `${base}/${dbId}/1.jpg`]
}

export function youtubeSearch(name: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(
    name + ' proper form technique',
  )}`
}
