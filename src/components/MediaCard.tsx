import { Bookmark, Check, Play, Star } from 'lucide-react'
import type { MediaItem, WatchProgress } from '../types/media'

interface MediaCardProps {
  item: MediaItem
  isWatchlisted: boolean
  progress?: WatchProgress
  dark: boolean
  onSelect: (item: MediaItem) => void
  onToggleWatchlist: (id: string) => void
}

export function MediaCard({
  item,
  isWatchlisted,
  progress,
  dark,
  onSelect,
  onToggleWatchlist,
}: MediaCardProps) {
  const pct =
    progress && progress.duration > 0
      ? Math.min(100, Math.round((progress.currentTime / progress.duration) * 100))
      : 0

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-lg border transition-colors ${
        dark
          ? 'border-neutral-800 bg-neutral-900/70 hover:border-neutral-600'
          : 'border-neutral-200 bg-white hover:border-neutral-400'
      }`}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(item)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelect(item)
          }
        }}
        className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden"
        style={{ backgroundColor: item.surface }}
      >
        {item.posterUrl ? (
          <img
            src={item.posterUrl}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full flex-col justify-between p-4 text-white">
            <div className="flex items-center justify-between">
              <span
                className="rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
                style={{ backgroundColor: item.accent }}
              >
                {item.streamType}
              </span>
              <span className="font-mono text-[11px] text-neutral-300">{item.quality}</span>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                {item.kind} / {item.year}
              </p>
              <h3 className="mt-1 text-lg font-semibold leading-tight tracking-tight text-white">
                {item.title}
              </h3>
            </div>
          </div>
        )}

        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-neutral-950">
            <Play className="h-3.5 w-3.5 fill-current" />
            Play
          </span>
        </div>

        {pct > 2 && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-neutral-800">
            <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => onSelect(item)}
              className={`text-left text-sm font-semibold leading-snug hover:underline ${
                dark ? 'text-neutral-100' : 'text-neutral-900'
              }`}
            >
              {item.title}
            </button>
            <button
              type="button"
              onClick={() => onToggleWatchlist(item.id)}
              aria-label={isWatchlisted ? 'Remove from watchlist' : 'Add to watchlist'}
              className={`shrink-0 rounded p-1 transition-colors ${
                isWatchlisted
                  ? 'bg-emerald-600 text-white'
                  : dark
                    ? 'text-neutral-400 hover:bg-neutral-800 hover:text-neutral-100'
                    : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900'
              }`}
            >
              {isWatchlisted ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
            </button>
          </div>

          <p
            className={`mt-1.5 line-clamp-2 text-xs leading-relaxed ${
              dark ? 'text-neutral-400' : 'text-neutral-600'
            }`}
          >
            {item.synopsis}
          </p>
        </div>

        <div
          className={`mt-3 flex items-center justify-between border-t pt-2.5 font-mono text-[11px] ${
            dark ? 'border-neutral-800 text-neutral-400' : 'border-neutral-100 text-neutral-500'
          }`}
        >
          <span>
            {item.year} · {item.duration}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-amber-500">
            <Star className="h-3 w-3 fill-current" />
            {item.rating.toFixed(1)}
          </span>
        </div>
      </div>
    </article>
  )
}
