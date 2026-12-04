import React from 'react'
import { assets } from '../assets/frontend-assets/assets.js'
import { usePlayer, formatTime } from '../context/PlayerContext.jsx'

export default function PlayerBar() {
  const {
    audioRef,
    track,
    isPlaying,
    currentTime,
    duration,
    volume,
    setVolume,
    togglePlay,
    previousSong,
    nextSong,
    onTimeUpdate,
    handleSeek
  } = usePlayer()

  if (!track) return null

  return (
    <>
      <audio
        ref={audioRef}
        src={track.file}
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onTimeUpdate}
        onEnded={nextSong}
      />

      <footer className="h-[75px] bg-black border-t border-[#181818] px-4 flex items-center justify-between gap-4">
        {/* Track Details Left */}
        <div className="flex items-center gap-3 w-[25%] min-w-[160px]">
          <img src={track.image} className="w-12 h-12 rounded object-cover shadow" alt={track.name} />
          <div className="truncate">
            <p className="font-semibold text-xs sm:text-sm text-white truncate">{track.name}</p>
            <p className="text-[11px] text-gray-400 truncate">{track.desc}</p>
          </div>
          <img
            src={assets.like_icon}
            className="w-4 h-4 cursor-pointer hover:scale-110 ml-2 hidden sm:block"
            alt="Like"
          />
        </div>

        {/* Player Controls Center */}
        <div className="flex flex-col items-center gap-1.5 w-[50%] max-w-[500px]">
          <div className="flex items-center gap-4">
            <img
              src={assets.shuffle_icon}
              className="w-3.5 cursor-pointer opacity-70 hover:opacity-100"
              alt="Shuffle"
            />
            <img
              src={assets.prev_icon}
              onClick={previousSong}
              className="w-3.5 cursor-pointer opacity-80 hover:opacity-100"
              alt="Previous"
            />
            <button
              type="button"
              onClick={togglePlay}
              className="w-8 h-8 rounded-full bg-white flex items-center justify-center hover:scale-105 transition"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              <img
                src={isPlaying ? assets.pause_icon : assets.play_icon}
                className="w-3.5 h-3.5 invert"
                alt="Play/Pause"
              />
            </button>
            <img
              src={assets.next_icon}
              onClick={nextSong}
              className="w-3.5 cursor-pointer opacity-80 hover:opacity-100"
              alt="Next"
            />
            <img
              src={assets.loop_icon}
              className="w-3.5 cursor-pointer opacity-70 hover:opacity-100"
              alt="Loop"
            />
          </div>

          <div className="flex items-center gap-2 w-full text-[11px] text-gray-400 font-mono">
            <span>{formatTime(currentTime)}</span>
            <input
              type="range"
              min="0"
              max={duration || 100}
              value={currentTime}
              onChange={handleSeek}
              className="flex-1 h-1 accent-emerald-500 bg-[#333] rounded cursor-pointer"
            />
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Volume & Aux Icons Right */}
        <div className="flex items-center justify-end gap-3 w-[25%] min-w-[140px] text-gray-400">
          <img src={assets.plays_icon} className="w-3.5 cursor-pointer hover:opacity-100 hidden md:block" alt="" />
          <img src={assets.mic_icon} className="w-3.5 cursor-pointer hover:opacity-100 hidden md:block" alt="" />
          <img src={assets.queue_icon} className="w-3.5 cursor-pointer hover:opacity-100 hidden md:block" alt="" />
          <img src={assets.speaker_icon} className="w-3.5 cursor-pointer hover:opacity-100 hidden md:block" alt="" />
          <div className="flex items-center gap-1.5">
            <img src={assets.volume_icon} className="w-3.5 cursor-pointer" alt="Volume" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-16 sm:w-20 h-1 accent-emerald-500 bg-[#333] rounded cursor-pointer"
            />
          </div>
          <img src={assets.zoom_icon} className="w-3.5 cursor-pointer hover:opacity-100 hidden md:block" alt="" />
        </div>
      </footer>
    </>
  )
}
