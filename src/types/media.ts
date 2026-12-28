export type MediaKind = 'movie' | 'series'

export type StreamType = 'hls' | 'mp4'

export interface Episode {
  id: string
  number: number
  title: string
  duration: string
  synopsis: string
  streamUrl: string
  streamType: StreamType
}

export interface MediaItem {
  id: string
  title: string
  kind: MediaKind
  year: number
  duration: string
  rating: number
  quality: '4K' | '1080p' | 'HD'
  genres: string[]
  director: string
  cast: string[]
  synopsis: string
  streamUrl: string
  streamType: StreamType
  posterUrl?: string
  backdropUrl?: string
  accent: string
  surface: string
  featured?: boolean
  episodes?: Episode[]
}

export interface WatchProgress {
  itemId: string
  episodeId?: string
  currentTime: number
  duration: number
  updatedAt: number
}
