import React from 'react'
import { assets } from '../assets/frontend-assets/assets.js'
import { usePlaylists } from '../context/PlaylistContext.jsx'

export default function Sidebar({ currentPage, onNavigate }) {
  const {
    playlistsList,
    openCreatePlaylist,
    openEditPlaylist,
    deletePlaylist
  } = usePlaylists()

  return (
    <aside className="w-[24%] max-w-[280px] min-w-[200px] flex-col gap-2 hidden md:flex">
      {/* Navigation Box */}
      <div className="bg-[#121212] rounded-xl p-4 flex flex-col gap-5">
        <div
          onClick={() => onNavigate({ page: 'home' })}
          className="flex items-center gap-2 cursor-pointer"
        >
          <img src={assets.spotify_logo} className="w-8" alt="Spotify Logo" />
          <span className="font-bold text-lg tracking-wide">Spotify</span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate({ page: 'home' })}
          className={`flex items-center gap-4 cursor-pointer transition text-left ${
            currentPage === 'home' ? 'text-white' : 'text-gray-400 hover:text-white'
          }`}
        >
          <img src={assets.home_icon} className="w-6" alt="Home" />
          <span className="font-semibold text-sm">Home</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ page: 'search' })}
          className={`flex items-center gap-4 cursor-pointer transition text-left ${
            currentPage === 'search' ? 'text-white' : 'text-gray-400 hover:text-white'
          }`}
        >
          <img src={assets.search_icon} className="w-6" alt="Search" />
          <span className="font-semibold text-sm">Search</span>
        </button>
      </div>

      {/* Library Box */}
      <div className="bg-[#121212] rounded-xl p-4 flex-1 flex flex-col gap-4 overflow-y-auto">
        <div className="flex items-center justify-between text-gray-400">
          <div className="flex items-center gap-3 hover:text-white cursor-pointer">
            <img src={assets.stack_icon} className="w-6" alt="Library" />
            <span className="font-semibold text-sm">Your Library</span>
          </div>
          <div className="flex items-center gap-3">
            <img
              src={assets.plus_icon}
              onClick={openCreatePlaylist}
              className="w-4 hover:brightness-200 cursor-pointer"
              title="Create Playlist"
              alt="Add"
            />
          </div>
        </div>

        {playlistsList.length > 0 ? (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">
              Playlists
            </p>
            {playlistsList.map((pl) => (
              <div
                key={pl.id}
                className="p-2.5 bg-[#181818] hover:bg-[#282828] rounded-md cursor-pointer transition flex items-center justify-between group"
              >
                <div className="truncate flex-1 pr-2">
                  <p className="font-bold text-xs text-white truncate">{pl.name}</p>
                  <p className="text-[11px] text-gray-400 truncate">
                    {pl.desc || 'Custom Playlist'}
                  </p>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      openEditPlaylist(pl)
                    }}
                    className="text-xs text-gray-300 hover:text-white"
                    title="Edit Playlist"
                  >
                    ✎
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      deletePlaylist(pl.id)
                    }}
                    className="text-xs text-red-400 hover:text-red-300"
                    title="Delete Playlist"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-[#242424] p-4 rounded-lg flex flex-col gap-2">
            <p className="font-bold text-sm">Create your first playlist</p>
            <p className="text-xs text-gray-300">It's easy, we'll help you</p>
            <button
              type="button"
              onClick={openCreatePlaylist}
              className="bg-white text-black font-semibold text-xs py-1.5 px-4 rounded-full mt-2 w-max hover:scale-105 transition"
            >
              Create playlist
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
