import React, { useState } from 'react'
import { AuthProvider } from './context/AuthContext.jsx'
import { PlaylistProvider } from './context/PlaylistContext.jsx'
import { PlayerProvider } from './context/PlayerContext.jsx'
import Sidebar from './components/Sidebar.jsx'
import Navbar from './components/Navbar.jsx'
import PlayerBar from './components/PlayerBar.jsx'
import PlaylistModal from './components/PlaylistModal.jsx'
import AuthModal from './components/AuthModal.jsx'
import HomePage from './pages/HomePage.jsx'
import SearchPage from './pages/SearchPage.jsx'
import AlbumPage from './pages/AlbumPage.jsx'

function AppShell() {
  const [history, setHistory] = useState([{ page: 'home' }])
  const [historyIndex, setHistoryIndex] = useState(0)
  const [activeTab, setActiveTab] = useState('all')

  const currentRoute = history[historyIndex]

  const navigate = (nextRoute) => {
    const isSameRoute =
      currentRoute.page === nextRoute.page &&
      currentRoute.album?.id === nextRoute.album?.id
    if (isSameRoute) return

    const updated = [...history.slice(0, historyIndex + 1), nextRoute]
    setHistory(updated)
    setHistoryIndex(updated.length - 1)
  }

  const canGoBack = historyIndex > 0
  const canGoForward = historyIndex < history.length - 1

  const handleSelectAlbum = (album) => navigate({ page: 'album', album })

  const renderPage = () => {
    switch (currentRoute.page) {
      case 'search':
        return <SearchPage onSelectAlbum={handleSelectAlbum} />
      case 'album':
        return <AlbumPage album={currentRoute.album} />
      case 'home':
      default:
        return <HomePage activeTab={activeTab} onSelectAlbum={handleSelectAlbum} />
    }
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-black text-white p-2 font-sans select-none overflow-hidden relative">
      <div className="flex-1 flex gap-2 overflow-hidden mb-2">
        <Sidebar currentPage={currentRoute.page} onNavigate={navigate} />

        <main className="flex-1 bg-[#121212] rounded-xl overflow-y-auto flex flex-col">
          <Navbar
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            onBack={() => canGoBack && setHistoryIndex((i) => i - 1)}
            onForward={() => canGoForward && setHistoryIndex((i) => i + 1)}
            currentPage={currentRoute.page}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
          {renderPage()}
        </main>
      </div>

      <PlayerBar />
      <PlaylistModal />
      <AuthModal />
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <PlaylistProvider>
        <PlayerProvider>
          <AppShell />
        </PlayerProvider>
      </PlaylistProvider>
    </AuthProvider>
  )
}

export default App
