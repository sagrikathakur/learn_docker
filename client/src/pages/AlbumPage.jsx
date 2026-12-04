import React, { useState, useEffect } from 'react'
import { assets } from '../assets/frontend-assets/assets.js'
import { usePlayer } from '../context/PlayerContext.jsx'
import SongTable from '../components/SongTable.jsx'

export default function AlbumPage({ album }) {
  const { getAlbumTracks, playWithSong } = usePlayer()
  const [tracks, setTracks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!album?.id) return
    let cancelled = false

    const loadTracks = async () => {
      setLoading(true)
      const fetched = await getAlbumTracks(album.id)
      if (!cancelled) {
        setTracks(fetched)
        setLoading(false)
      }
    }

    loadTracks()
    return () => {
      cancelled = true
    }
  }, [album?.id, getAlbumTracks])

  if (!album) return null

  return (
    <div className="flex flex-col">
      <div
        className="p-6 flex flex-col sm:flex-row sm:items-end gap-6"
        style={{
          background: album.bgColor
            ? `linear-gradient(180deg, ${album.bgColor} 0%, #121212 100%)`
            : undefined
        }}
      >
        <img
          src={album.image}
          alt={album.name}
          className="w-44 h-44 rounded-lg shadow-2xl object-cover"
        />
        <div className="flex flex-col gap-2">
          <span className="text-xs uppercase font-bold tracking-wider text-gray-200">
            Album
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white">{album.name}</h1>
          <p className="text-sm text-gray-200">{album.desc}</p>
          <div className="flex items-center gap-3 mt-2">
            <button
              type="button"
              disabled={tracks.length === 0}
              onClick={() => tracks[0] && playWithSong(tracks[0])}
              className="w-11 h-11 rounded-full bg-emerald-500 hover:bg-emerald-400 hover:scale-105 transition flex items-center justify-center shadow-lg disabled:opacity-40"
              aria-label={`Play ${album.name}`}
            >
              <img src={assets.play_icon} className="w-4 h-4 ml-0.5" alt="Play" />
            </button>
            <span className="text-xs text-gray-300">{tracks.length} songs</span>
          </div>
        </div>
      </div>

      <div className="p-5">
        {loading ? (
          <div className="text-sm text-gray-400 py-6">Loading album tracks...</div>
        ) : tracks.length > 0 ? (
          <SongTable songs={tracks} title="" />
        ) : (
          <div className="text-sm text-gray-400 py-6">No playable preview tracks found for this album.</div>
        )}
      </div>
    </div>
  )
}
