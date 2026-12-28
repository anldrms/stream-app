# Kino

Original streaming catalog and video player demo built with React, TypeScript, Tailwind CSS, and HLS.js.

## Features

- Adaptive HLS (`hls.js`) and progressive MP4 video playback using open-source sample streams (Mux test stream and Blender Foundation open movies)
- Movie and multi-episode series catalog with genre filtering, sorting, and live search
- LocalStorage-persisted watchlist and Continue Watching progress tracking
- Optional TMDB API metadata adapter via `VITE_TMDB_API_KEY`
- Dark and light theme toggle

## Local Development

```bash
npm install
npm run dev
```

## Optional TMDB Metadata

Copy `.env.example` to `.env.local` and set `VITE_TMDB_API_KEY` to pull trending movie metadata from TMDB while keeping the open-source HLS test player.
