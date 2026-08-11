import React, { useState, useRef, useEffect } from 'react'
import { assets, albumsData, songsData } from './assets/frontend-assets/assets.js'
import {
  fetchHealthStatus,
  fetchSongsFromApi,
  fetchAlbumsFromApi,
  fetchPlaylistsFromApi,
  createPlaylistApi,
  updatePlaylistApi,
  deletePlaylistApi,
  registerUserApi,
  loginUserApi
} from './services/api.js'

function App() {
  const [songsList, setSongsList] = useState(songsData)
  const [albumsList, setAlbumsList] = useState(albumsData)
  const [playlistsList, setPlaylistsList] = useState([])

  // Auth State
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) : null
  })
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authMode, setAuthMode] = useState('login') // 'login' | 'register'
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authError, setAuthError] = useState('')

  // Playlist Modals State
  const [isCreatingPlaylist, setIsCreatingPlaylist] = useState(false)
  const [playlistName, setPlaylistName] = useState('')
  const [playlistDesc, setPlaylistDesc] = useState('')
  const [editingPlaylist, setEditingPlaylist] = useState(null)

  // Audio Player State
  const [track, setTrack] = useState(songsData[0])
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.8)
  const [activeTab, setActiveTab] = useState('all')

  const audioRef = useRef(null)

  // Load playlists from Backend API
  const loadPlaylists = async () => {
    const apiPlaylists = await fetchPlaylistsFromApi()
    if (apiPlaylists) {
      setPlaylistsList(apiPlaylists)
    }
  }

  // Initial Data Fetch
  useEffect(() => {
    const loadBackendData = async () => {
      const isHealthy = await fetchHealthStatus()
      if (isHealthy) {
        const [apiSongs, apiAlbums] = await Promise.all([
          fetchSongsFromApi(),
          fetchAlbumsFromApi()
        ])

        if (apiSongs && apiSongs.length > 0) {
          setSongsList(apiSongs)
          setTrack(apiSongs[0])
        }

        if (apiAlbums && apiAlbums.length > 0) {
          setAlbumsList(apiAlbums)
        }

        await loadPlaylists()
      }
    }

    loadBackendData()
  }, [])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [volume])

  // Player Handlers
  const togglePlay = () => {
    if (!audioRef.current) return
    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      audioRef.current.play()
      setIsPlaying(true)
    }
  }

  const playWithSong = (song) => {
    setTrack(song)
    setIsPlaying(true)
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play()
      }
    }, 10)
  }

  const previousSong = () => {
    const currentIndex = songsList.findIndex((s) => s.id === track.id)
    if (currentIndex > 0) {
      playWithSong(songsList[currentIndex - 1])
    } else {
      playWithSong(songsList[songsList.length - 1])
    }
  }

  const nextSong = () => {
    const currentIndex = songsList.findIndex((s) => s.id === track.id)
    if (currentIndex < songsList.length - 1) {
      playWithSong(songsList[currentIndex + 1])
    } else {
      playWithSong(songsList[0])
    }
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

  // Auth Handlers
  const handleAuthSubmit = async (e) => {
    e.preventDefault()
    setAuthError('')

    let res
    if (authMode === 'register') {
      res = await registerUserApi(authName, authEmail, authPassword)
    } else {
      res = await loginUserApi(authEmail, authPassword)
    }

    if (res && res.success) {
      localStorage.setItem('token', res.token)
      localStorage.setItem('user', JSON.stringify(res.user))
      setUser(res.user)
      setAuthModalOpen(false)
      setAuthName('')
      setAuthEmail('')
      setAuthPassword('')
      await loadPlaylists()
    } else {
      setAuthError(res.message || 'Authentication failed')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    loadPlaylists()
  }

  // Playlist CRUD Handlers
  const handleSavePlaylist = async (e) => {
    e.preventDefault()
    if (!playlistName.trim()) return

    if (editingPlaylist) {
      // Update Playlist
      await updatePlaylistApi(editingPlaylist.id, playlistName, playlistDesc)
    } else {
      // Create Playlist
      await createPlaylistApi(playlistName, playlistDesc)
    }

    setPlaylistName('')
    setPlaylistDesc('')
    setIsCreatingPlaylist(false)
    setEditingPlaylist(null)
    await loadPlaylists()
  }

  const handleOpenEditPlaylist = (e, pl) => {
    e.stopPropagation()
    setEditingPlaylist(pl)
    setPlaylistName(pl.name)
    setPlaylistDesc(pl.desc || '')
    setIsCreatingPlaylist(true)
  }

  const handleDeletePlaylist = async (e, id) => {
    e.stopPropagation()
    if (window.confirm('Are you sure you want to delete this playlist?')) {
      await deletePlaylistApi(id)
      await loadPlaylists()
    }
  }

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00'
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-black text-white p-2 font-sans select-none overflow-hidden relative">
      {/* Audio Element */}
      <audio
        ref={audioRef}
        src={track.file}
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onTimeUpdate}
        onEnded={nextSong}
      />

      {/* Main Body Grid */}
      <div className="flex-1 flex gap-2 overflow-hidden mb-2">
        {/* Left Sidebar */}
        <div className="w-[24%] max-w-[280px] min-w-[200px] flex flex-col gap-2 hidden md:flex">
          {/* Navigation Box */}
          <div className="bg-[#121212] rounded-xl p-4 flex flex-col gap-5">
            <div className="flex items-center gap-2 cursor-pointer">
              <img src={assets.spotify_logo} className="w-8" alt="Spotify Logo" />
              <span className="font-bold text-lg tracking-wide">Spotify</span>
            </div>
            <div className="flex items-center gap-4 text-gray-300 hover:text-white cursor-pointer transition">
              <img src={assets.home_icon} className="w-6" alt="Home" />
              <span className="font-semibold text-sm">Home</span>
            </div>
            <div className="flex items-center gap-4 text-gray-400 hover:text-white cursor-pointer transition">
              <img src={assets.search_icon} className="w-6" alt="Search" />
              <span className="font-semibold text-sm">Search</span>
            </div>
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
                  onClick={() => {
                    setEditingPlaylist(null)
                    setPlaylistName('')
                    setPlaylistDesc('')
                    setIsCreatingPlaylist(true)
                  }}
                  className="w-4 hover:brightness-200 cursor-pointer"
                  title="Create Playlist"
                  alt="Add"
                />
              </div>
            </div>

            {/* User Playlists List with Edit & Delete */}
            {playlistsList.length > 0 ? (
              <div className="flex flex-col gap-2">
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Playlists</p>
                {playlistsList.map((pl) => (
                  <div
                    key={pl.id}
                    className="p-2.5 bg-[#181818] hover:bg-[#282828] rounded-md cursor-pointer transition flex items-center justify-between group"
                  >
                    <div className="truncate flex-1 pr-2">
                      <p className="font-bold text-xs text-white truncate">{pl.name}</p>
                      <p className="text-[11px] text-gray-400 truncate">{pl.desc || 'Custom Playlist'}</p>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition">
                      <button
                        onClick={(e) => handleOpenEditPlaylist(e, pl)}
                        className="text-xs text-gray-300 hover:text-white"
                        title="Edit Playlist"
                      >
                        ✎
                      </button>
                      <button
                        onClick={(e) => handleDeletePlaylist(e, pl.id)}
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
                  onClick={() => {
                    setEditingPlaylist(null)
                    setPlaylistName('')
                    setPlaylistDesc('')
                    setIsCreatingPlaylist(true)
                  }}
                  className="bg-white text-black font-semibold text-xs py-1.5 px-4 rounded-full mt-2 w-max hover:scale-105 transition"
                >
                  Create playlist
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Center Main View Area */}
        <div className="flex-1 bg-[#121212] rounded-xl overflow-y-auto flex flex-col">
          {/* Header Bar */}
          <div className="sticky top-0 bg-[#121212]/95 backdrop-blur-md z-20 flex items-center justify-between p-4 border-b border-[#222]">
            <div className="flex items-center gap-2">
              <div className="bg-black/60 p-2 rounded-full cursor-pointer hover:bg-black/90">
                <img src={assets.arrow_left} className="w-4" alt="Back" />
              </div>
              <div className="bg-black/60 p-2 rounded-full cursor-pointer hover:bg-black/90">
                <img src={assets.arrow_right} className="w-4" alt="Forward" />
              </div>
            </div>

            {/* Tabs & Authentication Actions */}
            <div className="flex items-center gap-3">
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('all')}
                  className={`text-xs px-3 py-1.5 rounded-full font-semibold ${
                    activeTab === 'all' ? 'bg-white text-black' : 'bg-[#242424] text-white hover:bg-[#333]'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setActiveTab('music')}
                  className={`text-xs px-3 py-1.5 rounded-full font-semibold ${
                    activeTab === 'music' ? 'bg-white text-black' : 'bg-[#242424] text-white hover:bg-[#333]'
                  }`}
                >
                  Music
                </button>
              </div>

              {/* User Login/Logout UI */}
              {user ? (
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-gray-200">Hi, {user.name}</span>
                  <button
                    onClick={handleLogout}
                    className="bg-[#242424] hover:bg-[#333] text-white text-xs font-semibold py-1.5 px-3 rounded-full border border-gray-600"
                  >
                    Logout
                  </button>
                  <div className="w-7 h-7 rounded-full bg-emerald-500 text-black font-bold text-xs flex items-center justify-center">
                    {user.name ? user.name[0].toUpperCase() : 'U'}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setAuthMode('register')
                      setAuthModalOpen(true)
                    }}
                    className="text-xs font-semibold text-gray-300 hover:text-white px-3 py-1.5"
                  >
                    Sign up
                  </button>
                  <button
                    onClick={() => {
                      setAuthMode('login')
                      setAuthModalOpen(true)
                    }}
                    className="bg-white text-black text-xs font-bold py-1.5 px-4 rounded-full hover:scale-105 transition"
                  >
                    Log in
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Scrollable Main Content */}
          <div className="p-5 space-y-6">
            {/* Albums Section */}
            <div>
              <h2 className="text-xl font-bold mb-4">Featured Charts</h2>
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
                {albumsList.map((album) => (
                  <div
                    key={album.id}
                    className="min-w-[160px] max-w-[180px] p-3 rounded-lg bg-[#181818] hover:bg-[#282828] cursor-pointer transition duration-200 group flex flex-col"
                  >
                    <div className="relative mb-3">
                      <img src={album.image} className="w-full h-36 object-cover rounded-md shadow-md" alt={album.name} />
                    </div>
                    <p className="font-bold text-sm truncate">{album.name}</p>
                    <p className="text-xs text-gray-400 mt-1 line-clamp-2">{album.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Songs Section */}
            <div>
              <h2 className="text-xl font-bold mb-4">Today's Biggest Hits</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {songsList.map((song) => (
                  <div
                    key={song.id}
                    onClick={() => playWithSong(song)}
                    className={`p-3 rounded-lg bg-[#181818] hover:bg-[#282828] cursor-pointer transition duration-200 group flex flex-col ${
                      track.id === song.id ? 'ring-1 ring-emerald-500 bg-[#222]' : ''
                    }`}
                  >
                    <div className="relative mb-3">
                      <img src={song.image} className="w-full h-32 object-cover rounded-md shadow-md" alt={song.name} />
                      <button className="absolute bottom-2 right-2 w-9 h-9 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 group-hover:translate-y-0 translate-y-2 transition duration-200">
                        <img
                          src={track.id === song.id && isPlaying ? assets.pause_icon : assets.play_icon}
                          className="w-4 h-4 ml-0.5"
                          alt="Play"
                        />
                      </button>
                    </div>
                    <p className="font-bold text-sm truncate">{song.name}</p>
                    <p className="text-xs text-gray-400 mt-1 truncate">{song.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Popular Tracks Table View */}
            <div>
              <h2 className="text-xl font-bold mb-3">Popular Songs</h2>
              <div className="bg-[#181818]/60 rounded-xl overflow-hidden">
                <div className="grid grid-cols-12 text-xs text-gray-400 border-b border-[#282828] px-4 py-2 font-semibold">
                  <span className="col-span-1">#</span>
                  <span className="col-span-6">Title</span>
                  <span className="col-span-3 hidden sm:block">Description</span>
                  <span className="col-span-2 text-right flex items-center justify-end">
                    <img src={assets.clock_icon} className="w-3.5" alt="Duration" />
                  </span>
                </div>

                {songsList.map((song, index) => (
                  <div
                    key={song.id}
                    onClick={() => playWithSong(song)}
                    className={`grid grid-cols-12 items-center px-4 py-2.5 hover:bg-[#282828] cursor-pointer text-sm transition ${
                      track.id === song.id ? 'text-emerald-400 font-semibold' : 'text-gray-200'
                    }`}
                  >
                    <span className="col-span-1 text-gray-400 text-xs">{index + 1}</span>
                    <div className="col-span-6 flex items-center gap-3">
                      <img src={song.image} className="w-9 h-9 rounded object-cover" alt="" />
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
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Music Player Bar */}
      <div className="h-[75px] bg-black border-t border-[#181818] px-4 flex items-center justify-between gap-4">
        {/* Track Details Left */}
        <div className="flex items-center gap-3 w-[25%] min-w-[160px]">
          <img src={track.image} className="w-12 h-12 rounded object-cover shadow" alt="" />
          <div className="truncate">
            <p className="font-semibold text-xs sm:text-sm text-white truncate">{track.name}</p>
            <p className="text-[11px] text-gray-400 truncate">{track.desc}</p>
          </div>
          <img src={assets.like_icon} className="w-4 h-4 cursor-pointer hover:scale-110 ml-2 hidden sm:block" alt="Like" />
        </div>

        {/* Player Controls Center */}
        <div className="flex flex-col items-center gap-1.5 w-[50%] max-w-[500px]">
          <div className="flex items-center gap-4">
            <img src={assets.shuffle_icon} className="w-3.5 cursor-pointer opacity-70 hover:opacity-100" alt="Shuffle" />
            <img src={assets.prev_icon} onClick={previousSong} className="w-3.5 cursor-pointer opacity-80 hover:opacity-100" alt="Previous" />
            <button
              onClick={togglePlay}
              className="w-8 h-8 rounded-full bg-white flex items-center justify-center hover:scale-105 transition"
            >
              <img
                src={isPlaying ? assets.pause_icon : assets.play_icon}
                className="w-3.5 h-3.5 invert"
                alt="Play/Pause"
              />
            </button>
            <img src={assets.next_icon} onClick={nextSong} className="w-3.5 cursor-pointer opacity-80 hover:opacity-100" alt="Next" />
            <img src={assets.loop_icon} className="w-3.5 cursor-pointer opacity-70 hover:opacity-100" alt="Loop" />
          </div>

          {/* Progress Seek Bar */}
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
      </div>

      {/* Create / Edit Playlist Modal */}
      {isCreatingPlaylist && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#181818] border border-[#282828] rounded-xl p-6 w-full max-w-md shadow-2xl flex flex-col gap-4">
            <h3 className="font-bold text-lg text-white">
              {editingPlaylist ? 'Edit Playlist' : 'Create New Playlist'}
            </h3>
            <form onSubmit={handleSavePlaylist} className="flex flex-col gap-3">
              <div>
                <label className="text-xs text-gray-300 mb-1 block">Playlist Name</label>
                <input
                  type="text"
                  required
                  placeholder="My Awesome Playlist"
                  value={playlistName}
                  onChange={(e) => setPlaylistName(e.target.value)}
                  className="w-full bg-[#282828] border border-[#383838] rounded p-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-300 mb-1 block">Description</label>
                <input
                  type="text"
                  placeholder="Songs for morning coding sessions"
                  value={playlistDesc}
                  onChange={(e) => setPlaylistDesc(e.target.value)}
                  className="w-full bg-[#282828] border border-[#383838] rounded p-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex items-center justify-end gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreatingPlaylist(false)
                    setEditingPlaylist(null)
                  }}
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
      )}

      {/* Auth (Login / Register) Modal */}
      {authModalOpen && (
        <div className="absolute inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#181818] border border-[#282828] rounded-xl p-6 w-full max-w-md shadow-2xl flex flex-col gap-4">
            <h3 className="font-bold text-lg text-white">
              {authMode === 'login' ? 'Log in to Spotify' : 'Sign up for free'}
            </h3>

            {authError && (
              <div className="bg-red-950/80 border border-red-800 text-red-300 text-xs p-2.5 rounded">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="flex flex-col gap-3">
              {authMode === 'register' && (
                <div>
                  <label className="text-xs text-gray-300 mb-1 block">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="w-full bg-[#282828] border border-[#383838] rounded p-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              )}
              <div>
                <label className="text-xs text-gray-300 mb-1 block">Email address</label>
                <input
                  type="email"
                  required
                  placeholder="name@domain.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full bg-[#282828] border border-[#383838] rounded p-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-300 mb-1 block">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full bg-[#282828] border border-[#383838] rounded p-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-between mt-3">
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(false)}
                  className="text-xs font-semibold text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full text-xs font-bold bg-emerald-500 text-black hover:bg-emerald-400 transition"
                >
                  {authMode === 'login' ? 'Log In' : 'Sign Up'}
                </button>
              </div>
            </form>

            <div className="text-center text-xs text-gray-400 mt-2">
              {authMode === 'login' ? (
                <p>
                  Don't have an account?{' '}
                  <span
                    onClick={() => {
                      setAuthError('')
                      setAuthMode('register')
                    }}
                    className="text-emerald-400 cursor-pointer underline"
                  >
                    Sign up
                  </span>
                </p>
              ) : (
                <p>
                  Already have an account?{' '}
                  <span
                    onClick={() => {
                      setAuthError('')
                      setAuthMode('login')
                    }}
                    className="text-emerald-400 cursor-pointer underline"
                  >
                    Log in
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
