import { useEffect, useRef, useState } from 'react'

import { hostedDemos } from '../data/hostedDemos'
import { footage } from '../data/footage'

import { movementMedia } from '../data/movementMedia'

interface Props {
  exerciseId: string
  name: string
  className?: string
  showPlayer?: boolean
  animate?: boolean
}

export function ExerciseAnimation(props: Props) {
  const hosted = hostedDemos[props.exerciseId]
  if (!hosted) return <LocalAnimation {...props}/>
  const title = props.name + (hosted.variant ? ' · seated variation' : ' demonstration')
  if (props.animate === undefined && !props.showPlayer) {
    return <a className={'exercise-media hosted-demo ' + (props.className ?? '')}
        aria-label={'Watch ' + title} href={'#/exercise/' + props.exerciseId}>
      <img loading="lazy" alt="" src={'https://i.ytimg.com/vi/' + hosted.videoId + '/hqdefault.jpg'}/>
    </a>
  }
  return <div className={'exercise-media hosted-demo ' + (props.className ?? '')}>
    {props.animate !== undefined
      ? <img loading="lazy" alt={title} src={'https://i.ytimg.com/vi/' + hosted.videoId + '/hqdefault.jpg'}/>
      : <iframe loading="lazy" title={title} allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
          allow="encrypted-media; picture-in-picture; fullscreen"
          src={'https://www.youtube-nocookie.com/embed/' + hosted.videoId}/>}
  </div>
}

function LocalAnimation({ exerciseId, name, className = '', animate }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const media = movementMedia[exerciseId]
  const filmed = footage[exerciseId]
  const clip = filmed?.file ?? (media?.kind === 'video' ? exerciseId : '')
  const directory = filmed ? '/filmed-preview/' : '/movement-media/'
  const [failedImage, setFailedImage] = useState('')
  const [failedClip,setFailedClip] = useState('')
  const useClip = !!clip && failedClip !== clip
  const element = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const node = element.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (animate !== undefined) return
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setPlaying(!query.matches)
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [animate])
  const running = visible && (animate ?? playing)
  useEffect(() => {
    const player=video.current
    if (!player || !useClip) return
    if (running) void player.play().catch(() => {})
    else player.pause()
  }, [running, useClip, clip])
  const sourcedImage = media && media.kind !== 'video' && failedImage !== exerciseId
  const imageUrl = sourcedImage
    ? '/movement-media/' + exerciseId + (running && media.kind === 'gif' ? '.gif' : '.' + (media.poster ?? 'webp'))
    : '/demos/' + exerciseId + (running ? '.gif' : '.png')
  return <div ref={element} className={'exercise-media ' + className}>
    {useClip ? <video key={clip} ref={video} muted loop playsInline preload="none"
      aria-label={name+' demonstration'} poster={directory+clip+'.jpg'}
      src={visible?directory+clip+'.mp4':undefined}
      onError={()=>setFailedClip(clip)}/> : <img width={384} height={256} loading="lazy" src={imageUrl} onError={sourcedImage ? () => setFailedImage(exerciseId) : undefined} alt={name + ' movement demonstration'}/>}
    {animate === undefined && media?.kind !== 'still' && <button type="button" className="demo-toggle" onClick={() => setPlaying(!playing)} aria-label={(playing ? 'Pause ' : 'Play ') + name + ' demonstration'}>{playing ? 'Pause' : 'Play'}</button>}
  </div>
}
