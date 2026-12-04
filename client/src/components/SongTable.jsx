import React from 'react'
import { assets } from '../assets/frontend-assets/assets.js'
import { usePlayer } from '../context/PlayerContext.jsx'

export default function SongTable({ songs, title = 'Popular Songs' }) {
  const { track, playWithSong } = usePlayer()

  return (
    <section>
      {title && <h2 className="text-xl font-bold mb-3">{title}</h2>}
      <div className="bg-[#181818]/60 rounded-xl overflow-hidden">
        <div className="grid grid-cols-12 text-xs text-gray-400 border-b border-[#282828] px-4 py-2 font-semibold">
          <span className="col-span-1">#</span>
          <span className="col-span-6">Title</span>
          <span className="col-span-3 hidden sm:block">Description</span>
          <span className="col-span-2 text-right flex items-center justify-end">
            <img src={assets.clock_icon} className="w-3.5" alt="Duration" />
          </span>
        </div>

        {songs.map((song, index) => {
          const isCurrentTrack = track?.id === song.id
          return (
            <div
              key={song.id}
              onClick={() => playWithSong(song)}
              className={`grid grid-cols-12 items-center px-4 py-2.5 hover:bg-[#282828] cursor-pointer text-sm transition ${
                isCurrentTrack ? 'text-emerald-400 font-semibold' : 'text-gray-200'
              }`}
            >
              <span className="col-span-1 text-gray-400 text-xs">{index + 1}</span>
              <div className="col-span-6 flex items-center gap-3">
                <img src={song.image} className="w-9 h-9 rounded object-cover" alt={song.name} />
                <div className="truncate">
                  <p className="font-medium text-sm truncate">{song.name}</p>
                  <p className="text-xs text-gray-400 truncate">{song.desc}</p>
                </div>
              </div>
              <span className="col-span-3 text-xs text-gray-400 truncate hidden sm:block">
                {song.desc}
              </span>
              <span className="col-span-2 text-right text-xs text-gray-400 font-mono">
                {song.duration}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
