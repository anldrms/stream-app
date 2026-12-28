import { Bookmark, Check, Play, Star, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Episode, MediaItem, WatchProgress } from '../types/media'
import { VideoPlayer } from './VideoPlayer'

interface DetailModalProps {
  item: MediaItem
  isWatchlisted: boolean
  progress?: WatchProgress
  dark: boolean
  onClose: () => void
  onToggleWatchlist: (id: string) => void
  onProgress: (itemId: string, currentTime: number, duration: number, episodeId?: string) => void
}

export function DetailModal({
  item,
  isWatchlisted,
  progress,
  dark,
  onClose,
  onToggleWatchlist,
  onProgress,
}: DetailModalProps) {
  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(() => {
    if (!item.episodes?.length) return null
    if (progress?.episodeId) {
      return item.episodes.find((ep) => ep.id === progress.episodeId) ?? item.episodes[0]
    }
    return item.episodes[0]
  })

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const streamUrl = activeEpisode ? activeEpisode.streamUrl : item.streamUrl
  const streamType = activeEpisode ? activeEpisode.streamType : item.streamType
  const playerTitle = activeEpisode
    ? `${item.title} · E${activeEpisode.number}: ${activeEpisode.title}`
    : item.title

  const resumeTime =
    progress && (!activeEpisode || progress.episodeId === activeEpisode.id)
      ? progress.currentTime
      : 0

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-xs sm:p-8"
      onClick={onClose}
    >
      <div
        className={`relative my-auto w-full max-w-4xl overflow-hidden rounded-xl border shadow-2xl ${
          dark
            ? 'border-neutral-800 bg-neutral-950 text-neutral-100'
            : 'border-neutral-200 bg-[#FCFCFB] text-neutral-900'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`flex items-center justify-between border-b px-5 py-3.5 ${
            dark ? 'border-neutral-800' : 'border-neutral-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs uppercase tracking-wider text-neutral-500">
              {item.kind}
            </span>
            <h2 className="text-base font-semibold">{item.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`rounded-md p-1.5 transition-colors ${
              dark ? 'text-neutral-400 hover:bg-neutral-800 hover:text-white' : 'text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <VideoPlayer
            src={streamUrl}
            streamType={streamType}
            title={playerTitle}
            startTime={resumeTime}
            onProgress={(currentTime, duration) =>
              onProgress(item.id, currentTime, duration, activeEpisode?.id)
            }
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
                <Star className="h-3.5 w-3.5 fill-current" />
                {item.rating.toFixed(1)}
              </span>
              <span className="text-neutral-500">·</span>
              <span>{item.year}</span>
              <span className="text-neutral-500">·</span>
              <span>{item.duration}</span>
              <span className="text-neutral-500">·</span>
              <span
                className={`rounded border px-1.5 py-0.5 text-[11px] ${
                  dark ? 'border-neutral-700 text-neutral-300' : 'border-neutral-300 text-neutral-700'
                }`}
              >
                {item.quality}
              </span>
              {item.genres.map((genre) => (
                <span
                  key={genre}
                  className={`rounded px-2 py-0.5 text-[11px] ${
                    dark ? 'bg-neutral-900 text-neutral-300' : 'bg-neutral-200/70 text-neutral-700'
                  }`}
                >
                  {genre}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onToggleWatchlist(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                isWatchlisted
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : dark
                    ? 'border-neutral-700 bg-neutral-900 text-neutral-200 hover:border-neutral-500'
                    : 'border-neutral-300 bg-white text-neutral-800 hover:border-neutral-500'
              }`}
            >
              {isWatchlisted ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
              {isWatchlisted ? 'In Watchlist' : 'Add to Watchlist'}
            </button>
          </div>

          <p className={`text-sm leading-relaxed ${dark ? 'text-neutral-300' : 'text-neutral-700'}`}>
            {item.synopsis}
          </p>

          <div
            className={`grid grid-cols-1 gap-3 rounded-lg border p-3.5 text-xs sm:grid-cols-2 ${
              dark ? 'border-neutral-800 bg-neutral-900/50' : 'border-neutral-200 bg-neutral-50'
            }`}
          >
            <div>
              <span className="font-mono uppercase tracking-wider text-neutral-500">Director</span>
              <p className="mt-0.5 font-medium">{item.director}</p>
            </div>
            <div>
              <span className="font-mono uppercase tracking-wider text-neutral-500">Credits</span>
              <p className="mt-0.5 font-medium">{item.cast.join(', ')}</p>
            </div>
          </div>

          {item.episodes && item.episodes.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Episodes ({item.episodes.length})
              </h3>
              <div className="divide-y divide-neutral-800/40 overflow-hidden rounded-lg border border-neutral-800/60">
                {item.episodes.map((ep) => {
                  const isActive = activeEpisode?.id === ep.id
                  return (
                    <button
                      key={ep.id}
                      type="button"
                      onClick={() => setActiveEpisode(ep)}
                      className={`flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors ${
                        isActive
                          ? dark
                            ? 'bg-neutral-800/90 text-white'
                            : 'bg-neutral-200/80 text-neutral-950'
                          : dark
                            ? 'bg-neutral-900/40 text-neutral-300 hover:bg-neutral-900'
                            : 'bg-white text-neutral-700 hover:bg-neutral-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-neutral-500">
                            E{String(ep.number).padStart(2, '0')}
                          </span>
                          <span className="truncate text-sm font-medium">{ep.title}</span>
                          <span className="rounded bg-neutral-800 px-1.5 py-0.5 font-mono text-[10px] uppercase text-neutral-300">
                            {ep.streamType}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-neutral-500">{ep.synopsis}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 font-mono text-xs text-neutral-500">
                        <span>{ep.duration}</span>
                        <Play className={`h-3.5 w-3.5 ${isActive ? 'text-emerald-500 fill-current' : ''}`} />
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
