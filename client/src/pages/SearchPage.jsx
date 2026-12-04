import React, { useState, useEffect } from 'react'
import { assets } from '../assets/frontend-assets/assets.js'
import { usePlayer } from '../context/PlayerContext.jsx'
import AlbumCard from '../components/AlbumCard.jsx'
import SongCard from '../components/SongCard.jsx'

export default function SearchPage({ onSelectAlbum }) {
  const { songsList, albumsList, searchMusic } = usePlayer()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState({ songs: songsList, albums: albumsList })
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      setResults({ songs: songsList, albums: albumsList })
      setSearching(false)
      return
    }

    setSearching(true)
    const timer = setTimeout(async () => {
      const data = await searchMusic(trimmed)
      setResults(data)
      setSearching(false)
    }, 350)

    return () => clearTimeout(timer)
  }, [query, songsList, albumsList, searchMusic])

  const hasResults = results.songs.length > 0 || results.albums.length > 0

  return (
    <div className="p-5 space-y-6">
      <div className="relative max-w-md">
        <img
          src={assets.search_icon}
          className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-70"
          alt="Search"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search any artist, song, or album..."
          className="w-full bg-[#242424] text-sm text-white pl-10 pr-4 py-2.5 rounded-full border border-transparent focus:border-white/40 focus:outline-none"
        />
      </div>

      {searching ? (
        <div className="text-gray-400 text-sm py-6">Searching external catalog...</div>
      ) : !hasResults ? (
        <div className="text-center py-12 text-gray-400 text-sm">
          No results found for "{query}".
        </div>
      ) : (
        <>
          {results.songs.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-4">Songs</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {results.songs.map((song) => (
                  <SongCard key={song.id} song={song} />
                ))}
              </div>
            </section>
          )}

          {results.albums.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-4">Albums</h2>
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
                {results.albums.map((album) => (
                  <AlbumCard key={album.id} album={album} onSelect={onSelectAlbum} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
