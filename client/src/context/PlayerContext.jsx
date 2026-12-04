import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react'
import {
  fetchHealthStatus,
  fetchSongsFromApi,
  fetchAlbumsFromApi,
  fetchAlbumSongsFromApi,
  fetchItunesSongs,
  fetchItunesAlbums,
  fetchItunesAlbumSongs
} from '../services/api.js'

const PlayerContext = createContext(null)

export const formatTime = (time) => {
  if (!time || Number.isNaN(time)) return '0:00'
  const minutes = Math.floor(time / 60)
  const seconds = Math.floor(time % 60)
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`
}

export function PlayerProvider({ children }) {
  const [songsList, setSongsList] = useState([])
  const [albumsList, setAlbumsList] = useState([])
  const [track, setTrack] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.8)

  const audioRef = useRef(null)
  const backendHealthyRef = useRef(false)

  useEffect(() => {
    const loadCatalog = async () => {
      setIsLoading(true)
      setError('')

      const isHealthy = await fetchHealthStatus()
      backendHealthyRef.current = isHealthy

      let songs = null
      let albums = null

      if (isHealthy) {
        const [apiSongs, apiAlbums] = await Promise.all([
          fetchSongsFromApi(),
          fetchAlbumsFromApi()
        ])
        songs = apiSongs
        albums = apiAlbums
      }

      if (!songs || songs.length === 0) {
        songs = await fetchItunesSongs()
      }
      if (!albums || albums.length === 0) {
        albums = await fetchItunesAlbums()
      }

      if (songs && songs.length > 0) {
        setSongsList(songs)
        setTrack(songs[0])
      } else {
        setError('Unable to load songs from external music API.')
      }

      if (albums && albums.length > 0) {
        setAlbumsList(albums)
      }

      setIsLoading(false)
    }

    loadCatalog()
  }, [])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [volume])

  const searchMusic = useCallback(async (query) => {
    let songs = null
    let albums = null

    if (backendHealthyRef.current) {
      const [apiSongs, apiAlbums] = await Promise.all([
        fetchSongsFromApi(query),
        fetchAlbumsFromApi(query)
      ])
      songs = apiSongs
      albums = apiAlbums
    }

    if (!songs) {
      songs = await fetchItunesSongs(query)
    }
    if (!albums) {
      albums = await fetchItunesAlbums(query)
    }

    return {
      songs: songs || [],
      albums: albums || []
    }
  }, [])

  const getAlbumTracks = useCallback(async (albumId) => {
    let tracks = null
    if (backendHealthyRef.current) {
      tracks = await fetchAlbumSongsFromApi(albumId)
    }
    if (!tracks) {
      tracks = await fetchItunesAlbumSongs(albumId)
    }
    return tracks || []
  }, [])

  const playWithSong = (song) => {
    if (!song) return
    setTrack(song)
    setIsPlaying(true)
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play().catch(() => {})
      }
    }, 10)
  }

  const togglePlay = () => {
    if (!audioRef.current) return
    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      audioRef.current.play().catch(() => {})
      setIsPlaying(true)
    }
  }

  const previousSong = () => {
    if (songsList.length === 0) return
    const currentIndex = songsList.findIndex((s) => s.id === track?.id)
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : songsList.length - 1
    playWithSong(songsList[prevIndex])
  }

  const nextSong = () => {
    if (songsList.length === 0) return
    const currentIndex = songsList.findIndex((s) => s.id === track?.id)
    const nextIndex =
      currentIndex >= 0 && currentIndex < songsList.length - 1 ? currentIndex + 1 : 0
    playWithSong(songsList[nextIndex])
  }

  const onTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime)
      setDuration(audioRef.current.duration || 0)
    }
  }

  const handleSeek = (e) => {
    const newTime = parseFloat(e.target.value)
    if (audioRef.current) {
      audioRef.current.currentTime = newTime
      setCurrentTime(newTime)
    }
  }

  return (
    <PlayerContext.Provider
      value={{
        audioRef,
        songsList,
        albumsList,
        track,
        isLoading,
        error,
        isPlaying,
        currentTime,
        duration,
        volume,
        setVolume,
        playWithSong,
        togglePlay,
        previousSong,
        nextSong,
        onTimeUpdate,
        handleSeek,
        searchMusic,
        getAlbumTracks
      }}
    >
      {children}
    </PlayerContext.Provider>
  )
}

export const usePlayer = () => {
  const ctx = useContext(PlayerContext)
  if (!ctx) {
    throw new Error('usePlayer must be used within a PlayerProvider')
  }
  return ctx
}
