import media from './movementMedia.json'

interface MovementMedia {
  poster?: string
  kind: string
  source: string
  url: string
  license: string
  terms: string
}

export const movementMedia: Readonly<Record<string, MovementMedia | undefined>> = media

export function previewLabel(id: string) {
  switch (movementMedia[id]?.kind) {
    case 'video': return 'Video loop'
    case 'gif': return 'Illustrated GIF'
    case 'still': return 'Pose illustration'
    default: return 'Original GIF'
  }
}
