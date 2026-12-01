import { MUSCLE_BY_ID } from '../data/muscles'
import type { Exercise } from '../types'

/**
 * Hand-drawn animated movement diagrams.
 *
 * Why these exist: the photo frames show a start and a finish position, but
 * they do not show the PATH between them, which is where most technique
 * errors live. These are side-view figures animated through the actual joint
 * rotations, so the arc of the movement is visible.
 *
 * Built with SMIL animateTransform rather than CSS, because nested rotations
 * compose correctly in SVG's own coordinate system — a forearm rotating about
 * the elbow inherits the upper arm's rotation for free, which is exactly how
 * a limb works. No transform-box quirks across browsers either.
 */

export type Motion =
  | 'press-horizontal'
  | 'press-vertical'
  | 'pull-horizontal'
  | 'pull-vertical'
  | 'squat'
  | 'hinge'
  | 'lunge'
  | 'curl'
  | 'extension'
  | 'raise'
  | 'fly'
  | 'calf'
  | 'leg-extension'
  | 'leg-curl'
  | 'crunch'
  | 'leg-raise'
  | 'carry'

interface Pose {
  /** Trunk lean at the hip. 0 = upright. */
  torso: number
  /** Upper arm about the shoulder. 0 = hanging down, + = forward/up. */
  shoulder: number
  /** Forearm about the elbow. 0 = straight. */
  elbow: number
  /** Thigh about the hip. 0 = standing. */
  hip: number
  /** Shin about the knee. 0 = straight. */
  knee: number
  /** Foot about the ankle. */
  ankle?: number
  /** What the hands are holding, if anything. */
  grip?: 'bar' | 'handle' | 'none'
}

/** [start, finish] for each motion. */
const POSES: Record<Motion, [Pose, Pose]> = {
  // Seated/lying press away from the chest.
  'press-horizontal': [
    { torso: 0, shoulder: 78, elbow: 95, hip: 88, knee: 88, grip: 'handle' },
    { torso: 0, shoulder: 84, elbow: 8, hip: 88, knee: 88, grip: 'handle' },
  ],
  // Press overhead.
  'press-vertical': [
    { torso: 0, shoulder: 104, elbow: 92, hip: 88, knee: 88, grip: 'bar' },
    { torso: 0, shoulder: 168, elbow: 8, hip: 88, knee: 88, grip: 'bar' },
  ],
  // Row toward the ribs.
  'pull-horizontal': [
    { torso: 12, shoulder: 76, elbow: 10, hip: 86, knee: 70, grip: 'handle' },
    { torso: 2, shoulder: 16, elbow: 98, hip: 86, knee: 70, grip: 'handle' },
  ],
  // Pulldown / pull-up.
  'pull-vertical': [
    { torso: 6, shoulder: 168, elbow: 6, hip: 88, knee: 88, grip: 'bar' },
    { torso: 14, shoulder: 104, elbow: 98, hip: 88, knee: 88, grip: 'bar' },
  ],
  squat: [
    { torso: 4, shoulder: 150, elbow: 128, hip: 2, knee: 4, grip: 'bar' },
    { torso: 32, shoulder: 150, elbow: 128, hip: 84, knee: 96, grip: 'bar' },
  ],
  hinge: [
    { torso: 2, shoulder: 4, elbow: 4, hip: 2, knee: 12, grip: 'bar' },
    { torso: 68, shoulder: 4, elbow: 4, hip: 66, knee: 18, grip: 'bar' },
  ],
  lunge: [
    { torso: 4, shoulder: 6, elbow: 6, hip: 4, knee: 6, grip: 'handle' },
    { torso: 10, shoulder: 6, elbow: 6, hip: 46, knee: 92, grip: 'handle' },
  ],
  // Elbow flexion — biceps.
  curl: [
    { torso: 0, shoulder: 6, elbow: 4, hip: 2, knee: 4, grip: 'bar' },
    { torso: 0, shoulder: 10, elbow: 132, hip: 2, knee: 4, grip: 'bar' },
  ],
  // Elbow extension — triceps.
  extension: [
    { torso: 0, shoulder: 12, elbow: 108, hip: 2, knee: 4, grip: 'handle' },
    { torso: 0, shoulder: 12, elbow: 4, hip: 2, knee: 4, grip: 'handle' },
  ],
  // Lateral / front raise.
  raise: [
    { torso: 0, shoulder: 8, elbow: 14, hip: 2, knee: 4, grip: 'handle' },
    { torso: 0, shoulder: 88, elbow: 14, hip: 2, knee: 4, grip: 'handle' },
  ],
  // Chest fly — arms sweep forward with a fixed elbow.
  fly: [
    { torso: 0, shoulder: 40, elbow: 24, hip: 88, knee: 88, grip: 'handle' },
    { torso: 0, shoulder: 92, elbow: 24, hip: 88, knee: 88, grip: 'handle' },
  ],
  calf: [
    { torso: 0, shoulder: 6, elbow: 6, hip: 2, knee: 4, ankle: 0, grip: 'none' },
    { torso: 0, shoulder: 6, elbow: 6, hip: 2, knee: 4, ankle: -34, grip: 'none' },
  ],
  'leg-extension': [
    { torso: 0, shoulder: 30, elbow: 70, hip: 88, knee: 92, grip: 'none' },
    { torso: 0, shoulder: 30, elbow: 70, hip: 88, knee: 4, grip: 'none' },
  ],
  'leg-curl': [
    { torso: 0, shoulder: 30, elbow: 70, hip: 88, knee: 10, grip: 'none' },
    { torso: 0, shoulder: 30, elbow: 70, hip: 88, knee: 104, grip: 'none' },
  ],
  // Trunk flexion.
  crunch: [
    { torso: 2, shoulder: 150, elbow: 100, hip: 86, knee: 92, grip: 'handle' },
    { torso: 46, shoulder: 150, elbow: 100, hip: 86, knee: 92, grip: 'handle' },
  ],
  // Knee/leg raise — hips move, trunk stays.
  'leg-raise': [
    { torso: 0, shoulder: 172, elbow: 6, hip: 8, knee: 16, grip: 'bar' },
    { torso: 0, shoulder: 172, elbow: 6, hip: 92, knee: 86, grip: 'bar' },
  ],
  carry: [
    { torso: 0, shoulder: 6, elbow: 6, hip: 18, knee: 16, grip: 'handle' },
    { torso: 0, shoulder: 6, elbow: 6, hip: -14, knee: 30, grip: 'handle' },
  ],
}

/** Works out which diagram fits an exercise from its pattern and muscles. */
export function motionFor(ex: Exercise): Motion {
  const topMuscle = [...ex.primary].sort((a, b) => b.share - a.share)[0]?.muscle
  const group = topMuscle ? MUSCLE_BY_ID[topMuscle]?.group : undefined

  switch (ex.pattern) {
    case 'horizontal-push':
      return 'press-horizontal'
    case 'vertical-push':
      return 'press-vertical'
    case 'horizontal-pull':
      return 'pull-horizontal'
    case 'vertical-pull':
      return 'pull-vertical'
    case 'squat':
      return 'squat'
    case 'hinge':
      return 'hinge'
    case 'lunge':
      return 'lunge'
    case 'carry':
      return 'carry'
    case 'core':
      return ex.id.includes('raise') || ex.id.includes('reverse_crunch')
        ? 'leg-raise'
        : 'crunch'
    case 'isolation':
    default:
      break
  }

  // Isolation work: pick from the muscle actually being trained.
  if (!topMuscle) return 'curl'
  if (
    topMuscle === 'gastrocnemius' ||
    topMuscle === 'soleus' ||
    topMuscle === 'tibialis_anterior'
  )
    return 'calf'
  if (topMuscle.startsWith('vastus') || topMuscle === 'rectus_femoris')
    return 'leg-extension'
  if (
    topMuscle.startsWith('bf_') ||
    topMuscle === 'semitendinosus' ||
    topMuscle === 'semimembranosus'
  )
    return 'leg-curl'
  if (topMuscle.startsWith('glute') || topMuscle === 'adductors') return 'hinge'
  if (topMuscle.startsWith('triceps')) return 'extension'
  if (
    topMuscle.startsWith('biceps_') ||
    topMuscle === 'brachialis' ||
    topMuscle === 'brachioradialis' ||
    topMuscle.startsWith('forearm')
  )
    return 'curl'
  if (topMuscle.startsWith('delt') || topMuscle === 'rotator_cuff')
    return 'raise'
  if (topMuscle.startsWith('pec')) return 'fly'
  if (group === 'back') return 'pull-vertical'
  if (group === 'core') return 'crunch'
  return 'curl'
}

const DUR = 2.6

function rot(from: number, to: number, cx: number, cy: number) {
  return (
    <animateTransform
      attributeName="transform"
      attributeType="XML"
      type="rotate"
      values={`${from} ${cx} ${cy}; ${to} ${cx} ${cy}; ${from} ${cx} ${cy}`}
      keyTimes="0;0.5;1"
      calcMode="spline"
      keySplines="0.45 0 0.25 1; 0.45 0 0.25 1"
      dur={`${DUR}s`}
      repeatCount="indefinite"
    />
  )
}

/** Joint coordinates in the figure's rest pose. */
const HIP = { x: 50, y: 60 }
const SHOULDER = { x: 50, y: 33 }
const ELBOW = { x: 50, y: 48 }
const KNEE = { x: 50, y: 79 }

export function MotionDiagram({
  exercise,
  className,
  label = true,
}: {
  exercise: Exercise
  className?: string
  label?: boolean
}) {
  const motion = motionFor(exercise)
  const [a, bPose] = POSES[motion]

  const limb = {
    stroke: 'currentColor',
    strokeWidth: 5.5,
    strokeLinecap: 'round' as const,
    fill: 'none',
  }

  return (
    <div
      className={`relative overflow-hidden rounded-lg border border-line bg-panel2 ${className ?? ''}`}
    >
      <svg
        viewBox="0 0 100 112"
        className="h-full w-full text-accent"
        role="img"
        aria-label={`Movement diagram for ${exercise.name}`}
      >
        {/* floor */}
        <line
          x1="8"
          y1="104"
          x2="92"
          y2="104"
          stroke="currentColor"
          strokeWidth="1.5"
          opacity="0.25"
        />

        {/* ---------- legs ---------- */}
        <g>
          {rot(a.hip, bPose.hip, HIP.x, HIP.y)}
          <line
            x1={HIP.x}
            y1={HIP.y}
            x2={KNEE.x}
            y2={KNEE.y}
            {...limb}
            opacity="0.85"
          />
          <g>
            {rot(a.knee, bPose.knee, KNEE.x, KNEE.y)}
            <line
              x1={KNEE.x}
              y1={KNEE.y}
              x2={KNEE.x}
              y2={KNEE.y + 21}
              {...limb}
              opacity="0.85"
            />
            <g>
              {rot(a.ankle ?? 0, bPose.ankle ?? 0, KNEE.x, KNEE.y + 21)}
              <line
                x1={KNEE.x}
                y1={KNEE.y + 21}
                x2={KNEE.x + 11}
                y2={KNEE.y + 21}
                {...limb}
                strokeWidth={4.5}
                opacity="0.85"
              />
            </g>
          </g>
        </g>

        {/* ---------- trunk, head and arm ---------- */}
        <g>
          {rot(a.torso, bPose.torso, HIP.x, HIP.y)}
          <line
            x1={HIP.x}
            y1={HIP.y}
            x2={SHOULDER.x}
            y2={SHOULDER.y}
            {...limb}
            strokeWidth={7}
          />
          <circle cx={SHOULDER.x} cy={SHOULDER.y - 10} r="6.5" fill="currentColor" />

          <g>
            {rot(a.shoulder, bPose.shoulder, SHOULDER.x, SHOULDER.y)}
            <line
              x1={SHOULDER.x}
              y1={SHOULDER.y}
              x2={ELBOW.x}
              y2={ELBOW.y}
              {...limb}
            />
            <g>
              {rot(a.elbow, bPose.elbow, ELBOW.x, ELBOW.y)}
              <line
                x1={ELBOW.x}
                y1={ELBOW.y}
                x2={ELBOW.x}
                y2={ELBOW.y + 15}
                {...limb}
              />
              {bPose.grip === 'bar' && (
                <line
                  x1={ELBOW.x - 9}
                  y1={ELBOW.y + 16}
                  x2={ELBOW.x + 9}
                  y2={ELBOW.y + 16}
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  opacity="0.95"
                />
              )}
              {bPose.grip === 'handle' && (
                <circle
                  cx={ELBOW.x}
                  cy={ELBOW.y + 17}
                  r="4"
                  fill="currentColor"
                  opacity="0.95"
                />
              )}
            </g>
          </g>
        </g>
      </svg>

      {label && (
        <span className="absolute bottom-1 left-1 rounded bg-black/55 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-slate-300">
          {motion.replace('-', ' ')}
        </span>
      )}
    </div>
  )
}
