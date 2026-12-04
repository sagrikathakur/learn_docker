import React from 'react'
import { usePlayer } from '../context/PlayerContext.jsx'
import AlbumCard from '../components/AlbumCard.jsx'
import SongCard from '../components/SongCard.jsx'
import SongTable from '../components/SongTable.jsx'

export default function HomePage({ activeTab, onSelectAlbum }) {
  const { albumsList, songsList, isLoading, error } = usePlayer()

  if (isLoading) {
    return (
      <div className="p-5 space-y-6">
        <div className="h-6 w-40 bg-[#242424] rounded animate-pulse" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="min-w-[160px] h-52 bg-[#181818] rounded-lg animate-pulse" />
          ))}
        </div>
        <div className="h-6 w-48 bg-[#242424] rounded animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-48 bg-[#181818] rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  if (error && songsList.length === 0) {
    return (
      <div className="p-8 text-center text-gray-400 text-sm">
        {error}
      </div>
    )
  }

  return (
    <div className="p-5 space-y-6">
      {activeTab === 'all' && albumsList.length > 0 && (
        <section>
          <h2 className="text-xl font-bold mb-4">Featured Charts</h2>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
            {albumsList.map((album) => (
              <AlbumCard key={album.id} album={album} onSelect={onSelectAlbum} />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-xl font-bold mb-4">Today's Biggest Hits</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {songsList.map((song) => (
            <SongCard key={song.id} song={song} />
          ))}
        </div>
      </section>

      <SongTable songs={songsList} title="Popular Songs" />
    </div>
  )
}
