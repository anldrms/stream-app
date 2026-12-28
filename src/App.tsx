import { Bookmark, Check, Film, Moon, Play, Search, Sun, Tv } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { DetailModal } from './components/DetailModal'
import { MediaCard } from './components/MediaCard'
import { OPEN_CATALOG } from './data/catalog'
import { loadCatalog } from './lib/tmdb'
import type { MediaItem, WatchProgress } from './types/media'

type NavTab = 'all' | 'movie' | 'series' | 'watchlist'
type SortKey = 'featured' | 'newest' | 'rating'

const WATCHLIST_KEY = 'kino_watchlist_v1'
const PROGRESS_KEY = 'kino_progress_v1'

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export default function App() {
  const [items, setItems] = useState<MediaItem[]>(OPEN_CATALOG)
  const [source, setSource] = useState<'open' | 'tmdb'>('open')
  const [tab, setTab] = useState<NavTab>('all')
  const [genre, setGenre] = useState<string>('All')
  const [sort, setSort] = useState<SortKey>('featured')
  const [query, setQuery] = useState('')
  const [dark, setDark] = useState(true)
  const [selected, setSelected] = useState<MediaItem | null>(null)
  const [watchlist, setWatchlist] = useState<string[]>(() => readStorage(WATCHLIST_KEY, []))
  const [progressMap, setProgressMap] = useState<Record<string, WatchProgress>>(() =>
    readStorage(PROGRESS_KEY, {})
  )

  useEffect(() => {
    let active = true
    loadCatalog().then((res) => {
      if (active) {
        setItems(res.items)
        setSource(res.source)
      }
    })
    return () => {
      active = false
    }
  }, [])

  const toggleWatchlist = (id: string) => {
    setWatchlist((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(next))
      return next
    })
  }

  const recordProgress = (
    itemId: string,
    currentTime: number,
    duration: number,
    episodeId?: string
  ) => {
    setProgressMap((prev) => {
      const existing = prev[itemId]
      if (existing && Math.abs(existing.currentTime - currentTime) < 2) {
        return prev
      }
      const next: Record<string, WatchProgress> = {
        ...prev,
        [itemId]: { itemId, episodeId, currentTime, duration, updatedAt: Date.now() },
      }
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(next))
      return next
    })
  }

  const genres = useMemo(() => {
    const set = new Set<string>()
    for (const item of items) {
      for (const g of item.genres) set.add(g)
    }
    return ['All', ...Array.from(set).sort()]
  }, [items])

  const featured = useMemo(() => items.find((item) => item.featured) ?? items[0], [items])

  const continueWatching = useMemo(() => {
    return Object.values(progressMap)
      .filter((p) => p.currentTime > 3 && p.duration > 0 && p.currentTime / p.duration < 0.95)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((p) => items.find((item) => item.id === p.itemId))
      .filter((item): item is MediaItem => Boolean(item))
  }, [progressMap, items])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = items.filter((item) => {
      if (tab === 'movie' && item.kind !== 'movie') return false
      if (tab === 'series' && item.kind !== 'series') return false
      if (tab === 'watchlist' && !watchlist.includes(item.id)) return false
      if (genre !== 'All' && !item.genres.includes(genre)) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.synopsis.toLowerCase().includes(q) ||
        item.genres.some((g) => g.toLowerCase().includes(q))
      )
    })

    if (sort === 'newest') {
      return [...list].sort((a, b) => b.year - a.year)
    }
    if (sort === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating)
    }
    return list
  }, [items, tab, watchlist, genre, query, sort])

  return (
    <div
      className={`min-h-screen transition-colors ${
        dark ? 'bg-[#0D0F12] text-neutral-100' : 'bg-[#FCFCFB] text-neutral-900'
      }`}
    >
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          dark
            ? 'border-neutral-800/80 bg-[#0D0F12]/90'
            : 'border-neutral-200 bg-[#FCFCFB]/90'
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => {
                setTab('all')
                setGenre('All')
                setQuery('')
              }}
              className="flex items-center gap-2 font-mono text-base font-semibold tracking-tight"
            >
              <span className="inline-block h-2.5 w-2.5 rounded-xs bg-emerald-500" />
              KINO
            </button>

            <nav className="flex items-center gap-1 text-sm">
              {(
                [
                  { id: 'all', label: 'Catalog' },
                  { id: 'movie', label: 'Movies', icon: Film },
                  { id: 'series', label: 'Series', icon: Tv },
                  { id: 'watchlist', label: `Watchlist (${watchlist.length})`, icon: Bookmark },
                ] as const
              ).map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setTab(entry.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    tab === entry.id
                      ? dark
                        ? 'bg-neutral-800 text-white'
                        : 'bg-neutral-900 text-white'
                      : dark
                        ? 'text-neutral-400 hover:bg-neutral-900 hover:text-neutral-100'
                        : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                  }`}
                >
                  {entry.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search titles or genres..."
                className={`w-48 rounded-md border py-1.5 pl-8 pr-3 text-xs outline-none transition-colors sm:w-64 ${
                  dark
                    ? 'border-neutral-800 bg-neutral-900 text-neutral-100 placeholder:text-neutral-500 focus:border-neutral-600'
                    : 'border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500'
                }`}
              />
            </div>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle color theme"
              className={`rounded-md border p-1.5 transition-colors ${
                dark
                  ? 'border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-neutral-600'
                  : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-500'
              }`}
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6">
        {tab === 'all' && !query && featured && (
          <section
            className={`relative overflow-hidden rounded-xl border p-6 sm:p-8 ${
              dark ? 'border-neutral-800' : 'border-neutral-200'
            }`}
            style={{ backgroundColor: featured.surface }}
          >
            <div className="max-w-2xl space-y-4 text-white">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-neutral-300">
                <span
                  className="rounded px-2 py-0.5 font-semibold uppercase"
                  style={{ backgroundColor: featured.accent }}
                >
                  Featured · {featured.streamType}
                </span>
                <span>{featured.year}</span>
                <span>·</span>
                <span>{featured.duration}</span>
                <span>·</span>
                <span>{featured.quality}</span>
                <span>·</span>
                <span>Source: {source === 'tmdb' ? 'TMDB API' : 'Open Media'}</span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{featured.title}</h1>
              <p className="text-sm leading-relaxed text-neutral-300 sm:text-base">
                {featured.synopsis}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setSelected(featured)}
                  className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-sm font-semibold text-neutral-950 transition-colors hover:bg-neutral-200"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Watch Now
                </button>
                <button
                  type="button"
                  onClick={() => toggleWatchlist(featured.id)}
                  className="inline-flex items-center gap-2 rounded-md border border-neutral-600 bg-black/30 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-neutral-400"
                >
                  {watchlist.includes(featured.id) ? (
                    <>
                      <Check className="h-4 w-4" />
                      In Watchlist
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-4 w-4" />
                      Save to Watchlist
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>
        )}

        {continueWatching.length > 0 && tab === 'all' && !query && (
          <section className="space-y-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Continue Watching
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {continueWatching.map((item) => (
                <MediaCard
                  key={`cw-${item.id}`}
                  item={item}
                  isWatchlisted={watchlist.includes(item.id)}
                  progress={progressMap[item.id]}
                  dark={dark}
                  onSelect={setSelected}
                  onToggleWatchlist={toggleWatchlist}
                />
              ))}
            </div>
          </section>
        )}

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {genres.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenre(g)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    genre === g
                      ? dark
                        ? 'border-neutral-100 bg-neutral-100 text-neutral-950'
                        : 'border-neutral-900 bg-neutral-900 text-white'
                      : dark
                        ? 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:border-neutral-600 hover:text-neutral-200'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 hover:text-neutral-900'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label="Sort catalog"
              className={`rounded-md border px-2.5 py-1.5 font-mono text-xs outline-none ${
                dark
                  ? 'border-neutral-800 bg-neutral-900 text-neutral-300'
                  : 'border-neutral-300 bg-white text-neutral-700'
              }`}
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="rating">Sort: Highest Rated</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <div
              className={`rounded-lg border p-12 text-center text-sm ${
                dark
                  ? 'border-neutral-800 bg-neutral-900/40 text-neutral-400'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-600'
              }`}
            >
              No matching titles found.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filtered.map((item) => (
                <MediaCard
                  key={item.id}
                  item={item}
                  isWatchlisted={watchlist.includes(item.id)}
                  progress={progressMap[item.id]}
                  dark={dark}
                  onSelect={setSelected}
                  onToggleWatchlist={toggleWatchlist}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {selected && (
        <DetailModal
          item={selected}
          isWatchlisted={watchlist.includes(selected.id)}
          progress={progressMap[selected.id]}
          dark={dark}
          onClose={() => setSelected(null)}
          onToggleWatchlist={toggleWatchlist}
          onProgress={recordProgress}
        />
      )}
    </div>
  )
}
