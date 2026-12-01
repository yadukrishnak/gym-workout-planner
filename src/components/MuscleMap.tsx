import { MUSCLE_BY_ID } from '../data/muscles'
import type { MuscleId, MuscleShare } from '../types'

/**
 * A simplified anatomical map, front and back, shaded by how hard each region
 * works in a given exercise. Deliberately stylised rather than medically
 * detailed — the point is to answer "what am I actually training here" at a
 * glance, which a list of Latin names does not.
 */

type Region =
  // front
  | 'chestUpper' | 'chestMid' | 'chestLower' | 'serratus'
  | 'deltFront' | 'deltSide' | 'biceps' | 'forearm'
  | 'absUpper' | 'absLower' | 'obliques'
  | 'quads' | 'adductors' | 'shin'
  // back
  | 'trapsUpper' | 'trapsMid' | 'rhomboids' | 'lats'
  | 'deltRear' | 'triceps' | 'erectors'
  | 'glutes' | 'hamstrings' | 'calves'

const MUSCLE_TO_REGION: Partial<Record<MuscleId, Region>> = {
  pec_clavicular: 'chestUpper',
  pec_sternal: 'chestMid',
  pec_costal: 'chestLower',
  pec_minor: 'chestMid',
  serratus: 'serratus',
  delt_front: 'deltFront',
  delt_side: 'deltSide',
  delt_rear: 'deltRear',
  rotator_cuff: 'deltRear',
  biceps_long: 'biceps',
  biceps_short: 'biceps',
  brachialis: 'biceps',
  brachioradialis: 'forearm',
  forearm_flexors: 'forearm',
  forearm_extensors: 'forearm',
  triceps_long: 'triceps',
  triceps_lateral: 'triceps',
  triceps_medial: 'triceps',
  abs_upper: 'absUpper',
  abs_lower: 'absLower',
  transverse_abs: 'absLower',
  obliques_external: 'obliques',
  obliques_internal: 'obliques',
  lats: 'lats',
  teres_major: 'lats',
  traps_upper: 'trapsUpper',
  traps_mid: 'trapsMid',
  traps_lower: 'trapsMid',
  rhomboids: 'rhomboids',
  erectors: 'erectors',
  glute_max: 'glutes',
  glute_med: 'glutes',
  glute_min: 'glutes',
  rectus_femoris: 'quads',
  vastus_lateralis: 'quads',
  vastus_medialis: 'quads',
  vastus_intermedius: 'quads',
  hip_flexors: 'quads',
  adductors: 'adductors',
  bf_long: 'hamstrings',
  bf_short: 'hamstrings',
  semitendinosus: 'hamstrings',
  semimembranosus: 'hamstrings',
  gastrocnemius: 'calves',
  soleus: 'calves',
  tibialis_anterior: 'shin',
}

const BACK_REGIONS = new Set<Region>([
  'trapsUpper', 'trapsMid', 'rhomboids', 'lats', 'deltRear',
  'triceps', 'erectors', 'glutes', 'hamstrings', 'calves',
])

/** 0 = untouched, 1 = the main mover. */
function intensities(
  primary: MuscleShare[],
  secondary: MuscleId[],
): Map<Region, number> {
  const out = new Map<Region, number>()
  const add = (r: Region | undefined, v: number) => {
    if (!r) return
    out.set(r, Math.min(1, (out.get(r) ?? 0) + v))
  }
  for (const p of primary) add(MUSCLE_TO_REGION[p.muscle], p.share / 100)
  for (const s of secondary) add(MUSCLE_TO_REGION[s], 0.14)
  return out
}

function fill(v: number | undefined): string {
  if (!v || v < 0.04) return 'rgba(148,163,184,0.13)'
  // amber -> red as it gets harder
  if (v < 0.2) return 'rgba(56,189,248,0.45)'
  if (v < 0.4) return 'rgba(52,211,153,0.6)'
  if (v < 0.6) return 'rgba(251,191,36,0.75)'
  return 'rgba(244,63,94,0.88)'
}

export function MuscleMap({
  primary,
  secondary,
  className,
}: {
  primary: MuscleShare[]
  secondary: MuscleId[]
  className?: string
}) {
  const v = intensities(primary, secondary)
  const f = (r: Region) => fill(v.get(r))
  const worked = [...v.entries()]
    .filter(([, n]) => n >= 0.04)
    .sort((a, b) => b[1] - a[1])

  const hasBack = worked.some(([r]) => BACK_REGIONS.has(r))
  const hasFront = worked.some(([r]) => !BACK_REGIONS.has(r))

  const outline = {
    stroke: 'rgba(148,163,184,0.35)',
    strokeWidth: 0.8,
  }

  return (
    <div className={className}>
      <div className="flex items-start justify-center gap-3">
        {/* ------------------- FRONT ------------------- */}
        <figure className="flex-1">
          <svg viewBox="0 0 100 200" className="mx-auto h-auto w-full max-w-[130px]">
            {/* head + neck */}
            <ellipse cx="50" cy="16" rx="10" ry="12" fill="rgba(148,163,184,0.18)" {...outline} />
            <rect x="45" y="26" width="10" height="7" fill="rgba(148,163,184,0.18)" {...outline} />

            {/* traps front slope */}
            <path d="M34 36 Q50 30 66 36 L62 41 Q50 37 38 41 Z" fill={f('trapsUpper')} {...outline} />

            {/* delts */}
            <ellipse cx="29" cy="44" rx="8" ry="9" fill={f('deltFront')} {...outline} />
            <ellipse cx="71" cy="44" rx="8" ry="9" fill={f('deltFront')} {...outline} />
            <ellipse cx="24" cy="47" rx="5" ry="8" fill={f('deltSide')} {...outline} />
            <ellipse cx="76" cy="47" rx="5" ry="8" fill={f('deltSide')} {...outline} />

            {/* chest */}
            <path d="M36 41 Q50 38 64 41 L64 48 Q50 45 36 48 Z" fill={f('chestUpper')} {...outline} />
            <path d="M36 48 Q50 45 64 48 L64 56 Q50 54 36 56 Z" fill={f('chestMid')} {...outline} />
            <path d="M36 56 Q50 54 64 56 L62 63 Q50 61 38 63 Z" fill={f('chestLower')} {...outline} />

            {/* serratus */}
            <path d="M34 58 L38 64 L34 70 Z" fill={f('serratus')} {...outline} />
            <path d="M66 58 L62 64 L66 70 Z" fill={f('serratus')} {...outline} />

            {/* abs */}
            <rect x="41" y="64" width="18" height="14" rx="3" fill={f('absUpper')} {...outline} />
            <rect x="41" y="78" width="18" height="15" rx="3" fill={f('absLower')} {...outline} />
            {/* obliques */}
            <path d="M36 65 L40 65 L40 92 L37 88 Z" fill={f('obliques')} {...outline} />
            <path d="M64 65 L60 65 L60 92 L63 88 Z" fill={f('obliques')} {...outline} />

            {/* upper arms (biceps) */}
            <rect x="20" y="52" width="9" height="22" rx="4.5" fill={f('biceps')} {...outline} />
            <rect x="71" y="52" width="9" height="22" rx="4.5" fill={f('biceps')} {...outline} />
            {/* forearms */}
            <rect x="18" y="74" width="8" height="22" rx="4" fill={f('forearm')} {...outline} />
            <rect x="74" y="74" width="8" height="22" rx="4" fill={f('forearm')} {...outline} />

            {/* hips */}
            <path d="M39 93 Q50 97 61 93 L62 101 Q50 105 38 101 Z" fill="rgba(148,163,184,0.16)" {...outline} />

            {/* quads */}
            <path d="M39 101 L47 101 L46 136 L40 136 Z" fill={f('quads')} {...outline} />
            <path d="M61 101 L53 101 L54 136 L60 136 Z" fill={f('quads')} {...outline} />
            {/* adductors */}
            <path d="M47 101 L53 101 L52 124 L48 124 Z" fill={f('adductors')} {...outline} />

            {/* knees */}
            <rect x="40" y="136" width="6" height="6" rx="2" fill="rgba(148,163,184,0.16)" {...outline} />
            <rect x="54" y="136" width="6" height="6" rx="2" fill="rgba(148,163,184,0.16)" {...outline} />

            {/* shins */}
            <path d="M40 142 L46 142 L45 174 L41 174 Z" fill={f('shin')} {...outline} />
            <path d="M60 142 L54 142 L55 174 L59 174 Z" fill={f('shin')} {...outline} />

            {/* feet */}
            <path d="M39 174 L46 174 L48 180 L39 180 Z" fill="rgba(148,163,184,0.16)" {...outline} />
            <path d="M61 174 L54 174 L52 180 L61 180 Z" fill="rgba(148,163,184,0.16)" {...outline} />
          </svg>
          <figcaption className="mt-1 text-center text-[10px] uppercase tracking-wider text-slate-500">
            Front {hasFront ? '' : '· not worked'}
          </figcaption>
        </figure>

        {/* ------------------- BACK ------------------- */}
        <figure className="flex-1">
          <svg viewBox="0 0 100 200" className="mx-auto h-auto w-full max-w-[130px]">
            <ellipse cx="50" cy="16" rx="10" ry="12" fill="rgba(148,163,184,0.18)" {...outline} />
            <rect x="45" y="26" width="10" height="7" fill="rgba(148,163,184,0.18)" {...outline} />

            {/* upper traps */}
            <path d="M33 36 Q50 29 67 36 L60 48 Q50 44 40 48 Z" fill={f('trapsUpper')} {...outline} />
            {/* mid / lower traps */}
            <path d="M40 48 Q50 44 60 48 L57 70 L50 76 L43 70 Z" fill={f('trapsMid')} {...outline} />
            {/* rhomboids sit under the mid traps */}
            <path d="M43 49 L57 49 L55 60 L45 60 Z" fill={f('rhomboids')} {...outline} />

            {/* rear delts */}
            <ellipse cx="29" cy="44" rx="8" ry="9" fill={f('deltRear')} {...outline} />
            <ellipse cx="71" cy="44" rx="8" ry="9" fill={f('deltRear')} {...outline} />

            {/* lats */}
            <path d="M36 50 L43 62 L44 86 L34 76 Z" fill={f('lats')} {...outline} />
            <path d="M64 50 L57 62 L56 86 L66 76 Z" fill={f('lats')} {...outline} />

            {/* erectors */}
            <rect x="46" y="70" width="8" height="24" rx="3" fill={f('erectors')} {...outline} />

            {/* triceps */}
            <rect x="20" y="52" width="9" height="22" rx="4.5" fill={f('triceps')} {...outline} />
            <rect x="71" y="52" width="9" height="22" rx="4.5" fill={f('triceps')} {...outline} />
            {/* forearms */}
            <rect x="18" y="74" width="8" height="22" rx="4" fill={f('forearm')} {...outline} />
            <rect x="74" y="74" width="8" height="22" rx="4" fill={f('forearm')} {...outline} />

            {/* glutes */}
            <path d="M38 94 Q50 90 62 94 L63 110 Q50 116 37 110 Z" fill={f('glutes')} {...outline} />

            {/* hamstrings */}
            <path d="M39 110 L47 110 L46 136 L40 136 Z" fill={f('hamstrings')} {...outline} />
            <path d="M61 110 L53 110 L54 136 L60 136 Z" fill={f('hamstrings')} {...outline} />

            <rect x="40" y="136" width="6" height="6" rx="2" fill="rgba(148,163,184,0.16)" {...outline} />
            <rect x="54" y="136" width="6" height="6" rx="2" fill="rgba(148,163,184,0.16)" {...outline} />

            {/* calves */}
            <path d="M39 142 L47 142 L45 172 L41 172 Z" fill={f('calves')} {...outline} />
            <path d="M61 142 L53 142 L55 172 L59 172 Z" fill={f('calves')} {...outline} />

            <path d="M39 172 L46 172 L48 179 L39 179 Z" fill="rgba(148,163,184,0.16)" {...outline} />
            <path d="M61 172 L54 172 L52 179 L61 179 Z" fill="rgba(148,163,184,0.16)" {...outline} />
          </svg>
          <figcaption className="mt-1 text-center text-[10px] uppercase tracking-wider text-slate-500">
            Back {hasBack ? '' : '· not worked'}
          </figcaption>
        </figure>
      </div>

      {/* legend */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-[10px] text-slate-500">
        <span className="flex items-center gap-1">
          <i className="h-2.5 w-2.5 rounded-sm" style={{ background: fill(0.9) }} />
          Main mover
        </span>
        <span className="flex items-center gap-1">
          <i className="h-2.5 w-2.5 rounded-sm" style={{ background: fill(0.5) }} />
          Strong
        </span>
        <span className="flex items-center gap-1">
          <i className="h-2.5 w-2.5 rounded-sm" style={{ background: fill(0.3) }} />
          Moderate
        </span>
        <span className="flex items-center gap-1">
          <i className="h-2.5 w-2.5 rounded-sm" style={{ background: fill(0.1) }} />
          Assisting
        </span>
      </div>

      <p className="mt-2 text-center text-[10.5px] leading-snug text-slate-500">
        {worked
          .slice(0, 4)
          .map(([r]) => r.replace(/([A-Z])/g, ' $1').toLowerCase())
          .join(' · ')}
      </p>
    </div>
  )
}

export { MUSCLE_TO_REGION }
export type { Region }

/** Re-exported so callers can show a muscle's own description next to the map. */
export function muscleName(id: MuscleId): string {
  return MUSCLE_BY_ID[id]?.name ?? id
}
