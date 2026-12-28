import { OPEN_CATALOG } from '../data/catalog'
import type { MediaItem } from '../types/media'

const TMDB_BASE = 'https://api.themoviedb.org/3'
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p'

const GENRE_MAP: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  14: 'Fantasy',
  27: 'Horror',
  878: 'Sci-Fi',
  53: 'Thriller',
}

interface TmdbMovieResult {
  id: number
  title: string
  overview: string
  release_date?: string
  vote_average: number
  genre_ids: number[]
  poster_path?: string | null
  backdrop_path?: string | null
}

export function hasTmdbKey(): boolean {
  return Boolean(import.meta.env.VITE_TMDB_API_KEY)
}

export async function loadCatalog(): Promise<{ items: MediaItem[]; source: 'tmdb' | 'open' }> {
  const apiKey = import.meta.env.VITE_TMDB_API_KEY as string | undefined
  if (!apiKey) {
    return { items: OPEN_CATALOG, source: 'open' }
  }

  try {
    const res = await fetch(`${TMDB_BASE}/trending/movie/week?api_key=${encodeURIComponent(apiKey)}`)
    if (!res.ok) {
      return { items: OPEN_CATALOG, source: 'open' }
    }
    const data = (await res.json()) as { results?: TmdbMovieResult[] }
    const mapped: MediaItem[] = (data.results ?? []).slice(0, 12).map((movie, idx) => ({
      id: `tmdb-${movie.id}`,
      title: movie.title,
      kind: 'movie',
      year: movie.release_date ? Number(movie.release_date.slice(0, 4)) : 2025,
      duration: 'Demo Stream',
      rating: Number(movie.vote_average.toFixed(1)),
      quality: '1080p',
      genres: movie.genre_ids.map((id) => GENRE_MAP[id]).filter(Boolean).slice(0, 3),
      director: 'TMDB Catalog',
      cast: ['Metadata via TMDB'],
      synopsis: movie.overview || 'No synopsis available.',
      streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
      streamType: 'hls',
      posterUrl: movie.poster_path ? `${TMDB_IMAGE_BASE}/w500${movie.poster_path}` : undefined,
      backdropUrl: movie.backdrop_path ? `${TMDB_IMAGE_BASE}/w1280${movie.backdrop_path}` : undefined,
      accent: '#2D6A4F',
      surface: '#14171A',
      featured: idx === 0,
    }))

    if (mapped.length === 0) {
      return { items: OPEN_CATALOG, source: 'open' }
    }

    return { items: mapped, source: 'tmdb' }
  } catch {
    return { items: OPEN_CATALOG, source: 'open' }
  }
}
