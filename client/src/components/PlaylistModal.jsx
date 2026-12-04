import React, { useState, useEffect } from 'react'
import { usePlaylists } from '../context/PlaylistContext.jsx'

export default function PlaylistModal() {
  const {
    isPlaylistModalOpen,
    editingPlaylist,
    closePlaylistModal,
    savePlaylist
  } = usePlaylists()

  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')

  useEffect(() => {
    if (isPlaylistModalOpen) {
      setName(editingPlaylist?.name || '')
      setDesc(editingPlaylist?.desc || '')
    }
  }, [isPlaylistModalOpen, editingPlaylist])

  if (!isPlaylistModalOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    await savePlaylist(name, desc)
  }

  return (
    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#181818] border border-[#282828] rounded-xl p-6 w-full max-w-md shadow-2xl flex flex-col gap-4">
        <h3 className="font-bold text-lg text-white">
          {editingPlaylist ? 'Edit Playlist' : 'Create New Playlist'}
        </h3>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label className="text-xs text-gray-300 mb-1 block">Playlist Name</label>
            <input
              type="text"
              required
              placeholder="My Awesome Playlist"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#282828] border border-[#383838] rounded p-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="text-xs text-gray-300 mb-1 block">Description</label>
            <input
              type="text"
              placeholder="Songs for morning coding sessions"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full bg-[#282828] border border-[#383838] rounded p-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="flex items-center justify-end gap-3 mt-2">
            <button
              type="button"
              onClick={closePlaylistModal}
              className="px-4 py-2 rounded-full text-xs font-semibold text-gray-300 hover:text-white bg-[#282828] hover:bg-[#333]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-full text-xs font-semibold bg-emerald-500 text-black hover:bg-emerald-400"
            >
              {editingPlaylist ? 'Update Playlist' : 'Save Playlist'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
