import React from 'react'
import { assets } from '../assets/frontend-assets/assets.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function Navbar({
  canGoBack,
  canGoForward,
  onBack,
  onForward,
  currentPage,
  activeTab,
  onTabChange
}) {
  const { user, openAuthModal, logout } = useAuth()

  return (
    <header className="sticky top-0 bg-[#121212]/95 backdrop-blur-md z-20 flex items-center justify-between p-4 border-b border-[#222]">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          disabled={!canGoBack}
          className={`bg-black/60 p-2 rounded-full transition ${
            canGoBack ? 'cursor-pointer hover:bg-black/90' : 'opacity-40 cursor-not-allowed'
          }`}
          aria-label="Back"
        >
          <img src={assets.arrow_left} className="w-4" alt="Back" />
        </button>
        <button
          type="button"
          onClick={onForward}
          disabled={!canGoForward}
          className={`bg-black/60 p-2 rounded-full transition ${
            canGoForward ? 'cursor-pointer hover:bg-black/90' : 'opacity-40 cursor-not-allowed'
          }`}
          aria-label="Forward"
        >
          <img src={assets.arrow_right} className="w-4" alt="Forward" />
        </button>
      </div>

      <div className="flex items-center gap-3">
        {currentPage === 'home' && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onTabChange('all')}
              className={`text-xs px-3 py-1.5 rounded-full font-semibold ${
                activeTab === 'all'
                  ? 'bg-white text-black'
                  : 'bg-[#242424] text-white hover:bg-[#333]'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => onTabChange('music')}
              className={`text-xs px-3 py-1.5 rounded-full font-semibold ${
                activeTab === 'music'
                  ? 'bg-white text-black'
                  : 'bg-[#242424] text-white hover:bg-[#333]'
              }`}
            >
              Music
            </button>
          </div>
        )}

        {user ? (
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-gray-200">Hi, {user.name}</span>
            <button
              type="button"
              onClick={logout}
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
              type="button"
              onClick={() => openAuthModal('register')}
              className="text-xs font-semibold text-gray-300 hover:text-white px-3 py-1.5"
            >
              Sign up
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="bg-white text-black text-xs font-bold py-1.5 px-4 rounded-full hover:scale-105 transition"
            >
              Log in
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
