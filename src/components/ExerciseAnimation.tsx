import { useEffect, useRef, useState } from 'react'
import { frameUrls, IMG_BASES } from '../data/exercises'

interface Props {
  dbId?: string
  name: string
  /** ms per frame */
  speed?: number
  className?: string
  /**
   * Render as a play/pause button. Set false when this sits inside another
   * clickable element — nested buttons are invalid HTML and React warns.
   */
  interactive?: boolean
}

/**
 * The free-exercise-db ships a start frame (0.jpg) and an end frame (1.jpg)
 * for each movement. Cross-fading between them shows the actual rep.
 * Both images are stacked; only opacity changes, so there is no reflow.
 */
export function ExerciseAnimation({
  dbId,
  name,
  speed = 900,
  className,
  interactive = true,
}: Props) {
  const [baseIndex, setBaseIndex] = useState(0)
  const urls = frameUrls(dbId, baseIndex)
  const [frame, setFrame] = useState(0)
  const [loaded, setLoaded] = useState(0)
  const [failed, setFailed] = useState(false)
  const [playing, setPlaying] = useState(true)
  const timer = useRef<number | null>(null)

  /** Try the next host before giving up on the image entirely. */
  function handleError() {
    if (baseIndex < IMG_BASES.length - 1) {
      setBaseIndex((i) => i + 1)
      setLoaded(0)
    } else {
      setFailed(true)
    }
  }

  useEffect(() => {
    if (!urls || failed || !playing) return
    timer.current = window.setInterval(() => {
      setFrame((f) => (f === 0 ? 1 : 0))
    }, speed)
    return () => {
      if (timer.current) window.clearInterval(timer.current)
    }
  }, [urls, failed, playing, speed])

  if (!urls || failed) {
    return (
      <div
        className={`flex items-center justify-center rounded-lg bg-panel2 border border-line text-center p-4 ${className ?? ''}`}
      >
        <div>
          <div className="text-3xl mb-1" aria-hidden="true">
            🏋️
          </div>
          <p className="text-xs text-slate-400 leading-snug">
            No demo image for
            <br />
            <span className="text-slate-300">{name}</span>
          </p>
        </div>
      </div>
    )
  }

  const Wrapper = interactive ? 'button' : 'div'
  const wrapperProps = interactive
    ? {
        type: 'button' as const,
        onClick: () => setPlaying((p) => !p),
        title: playing ? 'Pause demonstration' : 'Play demonstration',
      }
    : {}

  return (
    <Wrapper
      {...wrapperProps}
      className={`group relative overflow-hidden rounded-lg border border-line bg-white ${className ?? ''}`}
    >
      {urls.map((u, i) => (
        <img
          key={u}
          src={u}
          alt={
            i === 0
              ? `${name} — starting position`
              : `${name} — finishing position`
          }
          loading="lazy"
          onLoad={() => setLoaded((n) => n + 1)}
          onError={handleError}
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300"
          style={{ opacity: frame === i ? 1 : 0 }}
        />
      ))}

      {loaded < 2 && (
        <div className="absolute inset-0 grid place-items-center bg-panel2">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-accent" />
        </div>
      )}

      {interactive && (
        <span className="absolute bottom-1 right-1 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
          {playing ? 'Pause' : 'Play'}
        </span>
      )}

      <span className="absolute left-1 top-1 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-medium text-white">
        {frame === 0 ? 'Start' : 'Finish'}
      </span>
    </Wrapper>
  )
}
