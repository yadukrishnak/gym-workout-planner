import clips from './footage.json'

interface FootageCredit {
  file: string
  source: string
  author: string
  url: string
  license: string
  terms: string
  edited: boolean
}

export const footage: Readonly<Record<string, FootageCredit | undefined>> = clips
