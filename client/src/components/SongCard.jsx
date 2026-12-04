import React from 'react'
import { assets } from '../assets/frontend-assets/assets.js'
import { usePlayer } from '../context/PlayerContext.jsx'

export default function SongCard({ song }) {
  const { track, isPlaying, playWithSong } = usePlayer()
  const isCurrentTrack = track?.id === song.id

  return (
    <div
      onClick={() => playWithSong(song)}
      className={`p-3 rounded-lg bg-[#181818] hover:bg-[#282828] cursor-pointer transition duration-200 group flex flex-col ${
        isCurrentTrack ? 'ring-1 ring-emerald-500 bg-[#222]' : ''
      }`}
    >
      <div className="relative mb-3">
        <img
          src={song.image}
          className="w-full h-32 object-cover rounded-md shadow-md"
          alt={song.name}
        />
        <button
          type="button"
          aria-label={`Play ${song.name}`}
          className="absolute bottom-2 right-2 w-9 h-9 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 group-hover:translate-y-0 translate-y-2 transition duration-200"
        >
          <img
            src={isCurrentTrack && isPlaying ? assets.pause_icon : assets.play_icon}
            className="w-4 h-4 ml-0.5"
            alt="Play"
          />
        </button>
      </div>
      <p className="font-bold text-sm truncate">{song.name}</p>
      <p className="text-xs text-gray-400 mt-1 truncate">{song.desc}</p>
    </div>
  )
}
