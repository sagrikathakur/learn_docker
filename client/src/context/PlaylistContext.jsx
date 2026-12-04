import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import {
  fetchHealthStatus,
  fetchPlaylistsFromApi,
  createPlaylistApi,
  updatePlaylistApi,
  deletePlaylistApi
} from '../services/api.js'
import { useAuth } from './AuthContext.jsx'

const PlaylistContext = createContext(null)

export function PlaylistProvider({ children }) {
  const { user } = useAuth()
  const [playlistsList, setPlaylistsList] = useState([])
  const [isPlaylistModalOpen, setIsPlaylistModalOpen] = useState(false)
  const [editingPlaylist, setEditingPlaylist] = useState(null)

  const loadPlaylists = useCallback(async () => {
    const isHealthy = await fetchHealthStatus()
    if (!isHealthy) return
    const apiPlaylists = await fetchPlaylistsFromApi()
    if (apiPlaylists) {
      setPlaylistsList(apiPlaylists)
    }
  }, [])

  useEffect(() => {
    loadPlaylists()
  }, [user, loadPlaylists])

  const openCreatePlaylist = () => {
    setEditingPlaylist(null)
    setIsPlaylistModalOpen(true)
  }

  const openEditPlaylist = (playlist) => {
    setEditingPlaylist(playlist)
    setIsPlaylistModalOpen(true)
  }

  const closePlaylistModal = () => {
    setIsPlaylistModalOpen(false)
    setEditingPlaylist(null)
  }

  const savePlaylist = async (name, desc) => {
    if (!name.trim()) return
    if (editingPlaylist) {
      await updatePlaylistApi(editingPlaylist.id, name, desc)
    } else {
      await createPlaylistApi(name, desc)
    }
    closePlaylistModal()
    await loadPlaylists()
  }

  const deletePlaylist = async (id) => {
    if (window.confirm('Are you sure you want to delete this playlist?')) {
      await deletePlaylistApi(id)
      await loadPlaylists()
    }
  }

  return (
    <PlaylistContext.Provider
      value={{
        playlistsList,
        isPlaylistModalOpen,
        editingPlaylist,
        openCreatePlaylist,
        openEditPlaylist,
        closePlaylistModal,
        savePlaylist,
        deletePlaylist
      }}
    >
      {children}
    </PlaylistContext.Provider>
  )
}

export const usePlaylists = () => {
  const ctx = useContext(PlaylistContext)
  if (!ctx) {
    throw new Error('usePlaylists must be used within a PlaylistProvider')
  }
  return ctx
}
