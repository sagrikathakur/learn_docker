import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

export default function AuthModal() {
  const { authModalOpen, authMode, setAuthMode, closeAuthModal, submitAuth } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (authModalOpen) {
      setError('')
    } else {
      setName('')
      setEmail('')
      setPassword('')
      setError('')
    }
  }, [authModalOpen])

  if (!authModalOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const result = await submitAuth({ mode: authMode, name, email, password })
    if (!result.success) {
      setError(result.message)
    }
  }

  const switchMode = (nextMode) => {
    setError('')
    setAuthMode(nextMode)
  }

  return (
    <div className="absolute inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#181818] border border-[#282828] rounded-xl p-6 w-full max-w-md shadow-2xl flex flex-col gap-4">
        <h3 className="font-bold text-lg text-white">
          {authMode === 'login' ? 'Log in to Spotify' : 'Sign up for free'}
        </h3>

        {error && (
          <div className="bg-red-950/80 border border-red-800 text-red-300 text-xs p-2.5 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {authMode === 'register' && (
            <div>
              <label className="text-xs text-gray-300 mb-1 block">Full Name</label>
              <input
                type="text"
                required
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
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
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#282828] border border-[#383838] rounded p-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="text-xs text-gray-300 mb-1 block">Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#282828] border border-[#383838] rounded p-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between mt-3">
            <button
              type="button"
              onClick={closeAuthModal}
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
                onClick={() => switchMode('register')}
                className="text-emerald-400 cursor-pointer underline"
              >
                Sign up
              </span>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <span
                onClick={() => switchMode('login')}
                className="text-emerald-400 cursor-pointer underline"
              >
                Log in
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
