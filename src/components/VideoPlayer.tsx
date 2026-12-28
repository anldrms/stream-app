import Hls from 'hls.js'
import { AlertCircle, Radio } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { StreamType } from '../types/media'

interface VideoPlayerProps {
  src: string
  streamType: StreamType
  title: string
  startTime?: number
  onProgress?: (currentTime: number, duration: number) => void
}

export function VideoPlayer({ src, streamType, title, startTime = 0, onProgress }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [activeLevel, setActiveLevel] = useState<string>(streamType === 'hls' ? 'HLS Auto' : 'MP4 Direct')

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    setError(null)
    let hls: Hls | null = null

    const seekToStart = () => {
      if (startTime > 3 && Number.isFinite(video.duration) && startTime < video.duration - 5) {
        video.currentTime = startTime
      }
    }

    if (streamType === 'hls') {
      if (Hls.isSupported()) {
        hls = new Hls({ enableWorker: true })
        hls.loadSource(src)
        hls.attachMedia(video)

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          seekToStart()
        })

        hls.on(Hls.Events.LEVEL_SWITCHED, (_event, data) => {
          const level = hls?.levels[data.level]
          if (level?.height) {
            setActiveLevel(`HLS ${level.height}p`)
          }
        })

        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) {
            setError(`Stream playback error: ${data.details}`)
          }
        })
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = src
        setActiveLevel('HLS Native')
        video.addEventListener('loadedmetadata', seekToStart, { once: true })
      } else {
        setError('HLS playback is not supported in this browser.')
      }
    } else {
      video.src = src
      setActiveLevel('MP4 Direct')
      video.addEventListener('loadedmetadata', seekToStart, { once: true })
    }

    return () => {
      if (hls) {
        hls.destroy()
      }
    }
  }, [src, streamType, startTime])

  return (
    <div className="relative overflow-hidden rounded-lg border border-neutral-800 bg-black">
      <div className="flex items-center justify-between border-b border-neutral-800/80 bg-neutral-950 px-3 py-2 text-xs text-neutral-400">
        <span className="truncate font-medium text-neutral-200">{title}</span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wide text-neutral-400">
          <Radio className="h-3 w-3 text-emerald-500" />
          {activeLevel}
        </span>
      </div>

      {error ? (
        <div className="flex aspect-video flex-col items-center justify-center gap-2 bg-neutral-950 p-6 text-center text-sm text-neutral-400">
          <AlertCircle className="h-5 w-5 text-red-400" />
          <p>{error}</p>
        </div>
      ) : (
        <video
          ref={videoRef}
          controls
          playsInline
          className="aspect-video w-full bg-black"
          onTimeUpdate={(e) => {
            const target = e.currentTarget
            if (onProgress && Number.isFinite(target.duration) && target.duration > 0) {
              onProgress(target.currentTime, target.duration)
            }
          }}
        />
      )}
    </div>
  )
}
